import { ChatOpenAI } from '@langchain/openai'
import { ChatAnthropic } from '@langchain/anthropic'
import { promises as fs } from 'fs'
import path from 'path'
import { normalizeForFilename, lookupArtistData, lookupAlbumData, escapeQuotes } from './text-utils.js'
import { SearchCache } from './search-cache.js'
import { ReleaseDetails, formatReleaseDetails } from './release-details.js'
import { ExaMusicSearchTool } from './exa-tool.js'
import { PerplexityMusicSearchTool } from './perplexity-tool.js'
import { AlbumClassifier } from './album-classifier.js'
import { QuestionComposer } from './question-composer.js'

// Sent to the writer in place of results, so an error is never mistaken for research
const SEARCH_FAILED_MESSAGE = `The search failed and returned no information. Do not search again.
Write only from the release details, any earlier search results and facts you are certain of, and do not mention the failed search.`

/**
 * Warn about an album written without its full research. In GitHub Actions this becomes an
 * annotation on the run's summary page.
 */
function reportFailedSearches(artist, album, errors, total) {
  const reasons = [...new Set(errors)].join('; ')
  const message = `${album} by ${artist}: ${errors.length} of ${total} searches failed (${reasons}). Check this section before publishing.`

  if (process.env.GITHUB_ACTIONS === 'true') {
    // Workflow commands end at a newline, so these characters have to be escaped
    const escaped = message.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
    console.log(`::warning title=Album research failed::${escaped}`)
  } else {
    console.warn(`    ⚠ ${message}`)
  }
}

export class ContentGenerator {
  constructor(config = null) {
    this.config = config
    this.searchCache = new SearchCache()
    this.releaseDetails = new ReleaseDetails()

    // Use whichever API key is available (prefer OpenAI if both are set)
    if (process.env.OPENAI_API_KEY) {
      const modelName = process.env.OPENAI_MODEL || 'gpt-5.4'
      const temperature = parseFloat(process.env.OPENAI_TEMPERATURE || '1')
      this.llm = new ChatOpenAI({
        modelName,
        temperature,
      })
      console.log(`Using OpenAI ${modelName} (temperature: ${temperature}) for content generation`)
    } else if (process.env.ANTHROPIC_API_KEY) {
      const modelName = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022'
      const temperature = parseFloat(process.env.ANTHROPIC_TEMPERATURE || '0.7')
      this.llm = new ChatAnthropic({
        modelName,
        temperature,
      })
      console.log(`Using Anthropic ${modelName} (temperature: ${temperature}) for content generation`)
    } else {
      throw new Error('Either ANTHROPIC_API_KEY or OPENAI_API_KEY must be set')
    }

    // Initialize classifier and question composer for dynamic questions
    if (config) {
      this.classifier = new AlbumClassifier(this.llm, config.config || config)
      this.questionComposer = new QuestionComposer(config.config || config)
    }

    // Initialize search tools for agent (priority: Perplexity > Exa > Tavily)
    this.tools = []
    this.searchProvider = 'none'
    this.perplexityTool = null

    if (process.env.PERPLEXITY_API_KEY) {
      this.perplexityTool = new PerplexityMusicSearchTool(
        process.env.PERPLEXITY_API_KEY,
        config?.config || config
      )
      this.tools.push(this.perplexityTool)
      this.searchProvider = 'Perplexity AI (search + LLM)'
      console.log('Using Perplexity AI - search-augmented LLM for research')
    } else if (process.env.EXA_API_KEY) {
      this.tools.push(new ExaMusicSearchTool(
        process.env.EXA_API_KEY,
        config?.config || config
      ))
      this.searchProvider = 'Exa AI (semantic search)'
      console.log('Using Exa AI with LangChain agent architecture')
    } else if (process.env.TAVILY_API_KEY) {
      import('@langchain/community/tools/tavily_search')
        .then(({ TavilySearchResults }) => {
          this.tools.push(new TavilySearchResults({ maxResults: 5 }))
          this.searchProvider = 'Tavily (agent-based)'
          console.log('Using Tavily with LangChain agent architecture')
        })
        .catch(() => {
          console.log('Tavily search not available')
        })
    } else {
      console.log('No search API configured (set PERPLEXITY_API_KEY, EXA_API_KEY or TAVILY_API_KEY)')
    }
  }

  async generateTitleAndSummary(dateStr, weekNumber, topArtists, topAlbums) {
    const artistNames = topArtists.map(([name]) => name).join(', ')
    const albumNames = topAlbums.map(([[_artist, album]]) => album).join(', ')
    const recentTitles = await this.getRecentTunesTitles(12, dateStr)

    const context = {
      artists: artistNames,
      albums: albumNames,
      week_number: weekNumber,
      date_str: dateStr,
      recent_titles: recentTitles.length > 0 ? recentTitles.join('\n') : 'None'
    }

    const baseTitlePrompt = this.config
      ? this.config.getTitlePrompt(context)
      : this.getDefaultTitlePrompt(context)
    const titlePrompt = `${baseTitlePrompt}\n\n${this.getTitleDiversityGuard(recentTitles)}`

    const summaryPrompt = this.config
      ? this.config.getSummaryPrompt(context)
      : this.getDefaultSummaryPrompt(context)

    try {
      const [titleResponse, summaryResponse] = await Promise.all([
        this.llm.invoke(titlePrompt),
        this.llm.invoke(summaryPrompt)
      ])

      let title = this.sanitizeOutput(titleResponse.content)
      const summary = this.sanitizeOutput(summaryResponse.content)

      if (!this.isTitleDiverse(title, recentTitles)) {
        console.log('Generated title failed diversity checks, retrying...')
        title = await this.regenerateTitleWithDiversityGuard(titlePrompt, recentTitles, title)
      }

      console.log(`Generated title: ${title}`)
      console.log(`Generated summary: ${summary}`)

      return [title, summary]
    } catch (error) {
      console.error('Error generating title and summary:', error.message)
      return [
        'Weekly Music Roundup',
        'A weekly exploration of music highlights and discoveries.'
      ]
    }
  }

  async researchAlbums(topAlbums, collectionInfo, dateStr) {
    const sections = []

    for (const [[artist, album]] of topAlbums) {
      console.log(`  Researching: ${album} by ${artist}...`)
      try {
        // Get collection metadata for this album
        const albumData = lookupAlbumData(artist, album, collectionInfo)
        const artistData = lookupArtistData(artist, collectionInfo)

        // Fetch the detailed release JSON for its tracklist. Best-effort: a null detail
        // just means the block falls back to what collection.json already knows.
        const detail = await this.releaseDetails.fetch(albumData?.detail_url)

        // Build collection context for classification and for the writer's prompt
        const collectionContext = {
          genres: albumData?.genres || [],
          release_year: albumData?.release_year || null,
          biography: artistData?.biography || null,
          release_details: formatReleaseDetails(albumData, detail)
        }

        const section = await this.researchAlbum(artist, album, collectionContext)
        const enrichedSection = this.addImagesAndLinks(section, artist, album, collectionInfo, dateStr)
        sections.push(enrichedSection)
      } catch (error) {
        console.error(`  Error researching ${album}: ${error.message}`)
        const fallback = this.generateFallbackSection(artist, album)
        const enrichedFallback = this.addImagesAndLinks(fallback, artist, album, collectionInfo, dateStr)
        sections.push(enrichedFallback)
      }
    }

    return sections.join('\n\n')
  }

  // The model occasionally emits a heading with the marker doubled up, e.g.
  // "### ### A bruising recording journey 🎛️". Collapse any run of leading "#" groups on a
  // line down to the first one so it renders as a single, correctly-levelled heading.
  normalizeHeadings(section) {
    return section.replace(/^(#{1,6})[ \t]+(?:#{1,6}[ \t]+)+/gm, '$1 ')
  }

  addImagesAndLinks(section, artist, album, collectionInfo, dateStr) {
    // Clean up any doubled heading markers before we parse headings below.
    section = this.normalizeHeadings(section)

    // Get album and artist data
    const albumData = lookupAlbumData(artist, album, collectionInfo)
    const artistData = lookupArtistData(artist, collectionInfo)

    // Split section into lines
    const lines = section.split('\n')
    const enrichedLines = []
    let headerFound = false
    for (let i = 0; i < lines.length; i++) {
      enrichedLines.push(lines[i])

      // After the H2 header (## Album Title), add LightGallery component with album and artist images
      if (!headerFound && lines[i].startsWith('## ')) {
        headerFound = true

        const galleryImages = []

        // Add album image if available
        if (albumData?.image) {
          const albumImagePath = `/assets/${dateStr}-listened-to-this-week/albums/${normalizeForFilename(album)}.jpg`
          const altText = escapeQuotes(`${album} by ${artist}`)
          galleryImages.push(`{ src: "${albumImagePath}", alt: "${altText}" }`)
        }

        // Add artist image if available
        if (artistData?.image) {
          const artistImagePath = `/assets/${dateStr}-listened-to-this-week/artists/${normalizeForFilename(artist)}.jpg`
          const altText = escapeQuotes(artist)
          galleryImages.push(`{ src: "${artistImagePath}", alt: "${altText}" }`)
        }

        // Insert LightGallery component if we have images
        if (galleryImages.length > 0) {
          enrichedLines.push('')
          enrichedLines.push('<LightGallery')
          enrichedLines.push('    layout={{')
          enrichedLines.push('        imgs: [')

          // Add images with commas
          for (let j = 0; j < galleryImages.length; j++) {
            enrichedLines.push(`            ${galleryImages[j]}${j < galleryImages.length - 1 ? ',' : ''}`)
          }

          enrichedLines.push('        ]')
          enrichedLines.push('    }}')
          enrichedLines.push('/>')
          enrichedLines.push('')
        }
      }
    }

    // Add russ.fm links at the end
    const links = []
    if (albumData?.link) {
      links.push(`- View ${album} on [russ.fm](${albumData.link})`)
    }
    if (artistData?.link) {
      links.push(`- View ${artist} on [russ.fm](${artistData.link})`)
    }

    if (links.length > 0) {
      enrichedLines.push('')
      enrichedLines.push(...links)
    }

    return enrichedLines.join('\n')
  }

  async researchAlbum(artist, album, collectionContext = {}) {
    // Initialize cache if not done yet
    await this.searchCache.init()

    // Check cache first
    // Bumped to v2 when the release-details block (labels, formats, country, tracklist with
    // per-track performers) was added to the prompt - v1 entries were written without it.
    const cacheKey = `${this.searchProvider}-tool-v2`
    const cachedResearch = await this.searchCache.get(artist, album, cacheKey)
    if (cachedResearch) {
      console.log(`    ✓ Using cached research for ${album}`)
      return cachedResearch
    }

    // If no tools available, use fallback
    if (this.tools.length === 0) {
      console.log(`    No search tools available, using fallback`)
      return this.generateFallbackSection(artist, album)
    }

    try {
      // ========================================
      // PHASE 1: Classify the album
      // ========================================
      let classification = null
      let formattedQuestions = ''
      let focusAreas = ''

      if (this.classifier && this.questionComposer) {
        classification = await this.classifier.classify(artist, album, collectionContext)

        // PHASE 2: Compose dynamic questions based on classification
        const questions = this.questionComposer.composeQuestions(classification)
        formattedQuestions = this.questionComposer.formatQuestionsForPrompt(questions)
        focusAreas = this.questionComposer.getFocusAreas(classification)

        console.log(`    Generated ${questions.length} contextual questions`)

        // Set focus areas for search tools
        if (this.perplexityTool) {
          this.perplexityTool.setFocusAreas(focusAreas)
        }
      }

      // ========================================
      // PHASE 3: Research with dynamic context
      // ========================================
      console.log(`    Agent researching ${album} by ${artist}...`)

      // Build system prompt from config or use default
      // Always a string - ConfigLoader.interpolate leaves unknown placeholders literal
      const releaseDetails = collectionContext.release_details || 'None available'
      const systemPrompt = this.buildSystemPrompt(artist, album, classification, formattedQuestions, releaseDetails)
      const userMessage = this.buildUserMessage(artist, album, formattedQuestions, releaseDetails)

      // Bind tools to LLM for tool-calling
      const llmWithTools = this.llm.bindTools(this.tools)

      // Initial message to trigger tool use
      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]

      let searchCount = 0
      const searchErrors = []

      // First call - LLM should call the tool
      let response = await llmWithTools.invoke(messages)

      // Process tool calls if any
      while (response.tool_calls && response.tool_calls.length > 0) {
        console.log(`    Agent using search tool...`)

        // Add AI response to messages
        messages.push(response)

        // Execute tool calls
        for (const toolCall of response.tool_calls) {
          console.log(`    → Tool: ${toolCall.name}`)
          console.log(`    → Query: ${toolCall.args.query || toolCall.args.input || '(no query)'}`)

          const tool = this.tools.find(t => t.name === toolCall.name)
          if (tool) {
            searchCount += 1
            let toolResult
            try {
              toolResult = await tool._call(toolCall.args.query || toolCall.args.input || '')
              console.log(`    → Search returned ${toolResult.length} characters`)
            } catch (error) {
              searchErrors.push(error.message)
              console.error(`    ✗ Search failed: ${error.message}`)
              toolResult = SEARCH_FAILED_MESSAGE
            }

            messages.push({
              role: 'tool',
              content: toolResult,
              tool_call_id: toolCall.id
            })
          }
        }

        // Get next response from LLM (should write the section now)
        console.log(`    Agent processing results...`)
        response = await llmWithTools.invoke(messages)
      }

      console.log(`    ✓ Agent completed research and writing`)

      const finalContent = this.sanitizeOutput(response.content)

      if (searchErrors.length > 0) {
        // Left uncached so the next run researches the album again
        reportFailedSearches(artist, album, searchErrors, searchCount)
      } else if (finalContent) {
        await this.searchCache.set(artist, album, finalContent, cacheKey)
      }

      return finalContent
    } catch (error) {
      console.log(`    Research error for ${album}: ${error.message}`)
      console.log(`    Error details:`, error)
      return this.generateFallbackSection(artist, album)
    }
  }

  /**
   * Build system prompt from config template or use default
   */
  buildSystemPrompt(artist, album, classification, formattedQuestions, releaseDetails = '') {
    // Try to use config-based prompt
    if (this.config && classification) {
      const context = {
        release_details: releaseDetails,
        artist,
        album,
        genre_primary: classification.genre?.primary || 'unknown',
        genre_secondary: (classification.genre?.secondary || []).join(', ') || 'none',
        era_decade: classification.era?.decade || 'unknown',
        era_label: classification.era?.era_label || 'unknown',
        album_type: classification.type?.format || 'studio',
        artist_category: classification.artist_type?.category || 'band',
        significance_label: this.getSignificanceLabel(classification),
        research_questions: formattedQuestions
      }

      const configPrompt = this.config.getAgentSystemPrompt
        ? this.config.getAgentSystemPrompt(context)
        : null

      if (configPrompt) {
        return configPrompt
      }
    }

    // Default system prompt (backwards compatible)
    return `## Your Role: Music Research Agent

You are an expert Music Blogger writing sections of a weekly music blog post. You have:
- A passion for music of all genres
- Expertise in music history, recording techniques, and cultural context
- A talent for making complex music topics accessible and engaging
- Enthusiasm for sharing interesting facts and stories with readers

${classification ? `## Album Context
You are researching: "${album}" by ${artist}
Classification: ${classification.genre?.primary || 'unknown'} / ${classification.era?.decade || 'unknown'}
` : ''}
${releaseDetails ? `## Release Details (from my record collection)
These facts describe the exact pressing I own. Treat them as authoritative and prefer them
over anything the search results say about a different edition.

${releaseDetails}
` : ''}
${formattedQuestions ? `## Research Questions
Focus your research on answering these contextual questions:

${formattedQuestions}
` : ''}
## Tools Available
You have access to a music search tool that researches albums using authoritative sources.
Use this tool to research albums before writing about them.

## Your Task
1. **FIRST**: Use the search tool to research "${album}" by ${artist}
   - Search for: album reviews, critical analysis, recording details, legacy, cultural impact
   - Read the search results carefully

2. **THEN**: Write a well-structured blog section (350-450 words) with:
   - H2 header: Album title by Artist (with emoji)
   - 3-4 H3 subsections that address the research questions
   - Interesting facts, stories, and context throughout
   - Markdown format with emojis in headers
   - NOT using H1 headers (only H2 and H3)

## Voice and Style
Write as if you're a knowledgeable friend excitedly telling someone about a great album.

DO write like this:
- "Released in 1975, Wish You Were Here explores themes of absence and longing..."
- "The recording journey was marked by innovation and experimentation..."
- "What makes this album stand out is its fusion of..."

DON'T write like this:
- "Sources indicate that critics note..." (too academic)
- "The supplied research shows..." (too meta)
- Brief summaries (too shallow)

Remember: FIRST use the search tool to research, THEN write your section based on what you found.`
  }

  /**
   * Build user message from config template or use default
   */
  buildUserMessage(artist, album, formattedQuestions, releaseDetails = '') {
    // Try to use config-based message
    if (this.config && formattedQuestions) {
      const context = {
        artist,
        album,
        research_questions: formattedQuestions,
        release_details: releaseDetails
      }

      const configMessage = this.config.getAgentUserMessage
        ? this.config.getAgentUserMessage(context)
        : null

      if (configMessage) {
        return configMessage
      }
    }

    // Default user message
    return `Research and write a comprehensive blog section about "${album}" by ${artist}. Start by using the search tool to gather information.${formattedQuestions ? `\n\nFocus on these questions:\n${formattedQuestions}` : ''}`
  }

  /**
   * Get a human-readable significance label from classification
   */
  getSignificanceLabel(classification) {
    const parts = []
    if (classification.type?.is_debut) parts.push('debut')
    if (classification.type?.is_farewell) parts.push('farewell')
    if (classification.type?.is_comeback) parts.push('comeback')
    if (classification.type?.is_concept) parts.push('concept')
    if (classification.significance?.cultural_impact === 'landmark') parts.push('landmark')
    if (classification.significance?.cultural_impact === 'influential') parts.push('influential')
    return parts.length > 0 ? parts.join(', ') : 'notable release'
  }

  async getRecentTunesTitles(limit = 12, currentDateStr = null) {
    const tunesDir = path.join(process.cwd(), 'src', 'content', 'tunes')

    try {
      const files = await fs.readdir(tunesDir)
      const weeklyFiles = files
        .filter(file => file.endsWith('-listened-to-this-week.mdx'))
        .sort((a, b) => b.localeCompare(a))

      const titles = []
      for (const file of weeklyFiles) {
        if (currentDateStr && file.startsWith(currentDateStr)) {
          continue
        }

        const content = await fs.readFile(path.join(tunesDir, file), 'utf8')
        const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/m)
        if (!frontmatterMatch) {
          continue
        }

        const titleMatch = frontmatterMatch[1].match(/^title:\s*["']?(.+?)["']?\s*$/m)
        if (titleMatch && titleMatch[1]) {
          titles.push(titleMatch[1].trim())
        }

        if (titles.length >= limit) {
          break
        }
      }

      return titles
    } catch (error) {
      console.log(`Could not load recent tunes titles: ${error.message}`)
      return []
    }
  }

  getTitleDiversityGuard(recentTitles) {
    const recentTitlesList = recentTitles.length > 0
      ? recentTitles.map(title => `- ${title}`).join('\n')
      : '- None available'

    return `Diversity requirements (strict):
- Never use these phrases: "a musical journey", "musical odyssey", "journey through", "melodies unbound", "exploring soundscapes"
- Never use the pattern "From X to Y" or "From [artist] to [artist]"
- Do not start with "A", "An", "The", or "This Week"
- Do not reuse the first two words from any recent title
- Keep the structure fresh and specific to this week's artists/albums
- Maximum 70 characters
- Return ONLY the title

Recent titles to avoid:
${recentTitlesList}`
  }

  normalizeTitleForComparison(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  getTitleOpening(title, wordCount = 2) {
    const words = this.normalizeTitleForComparison(title).split(' ').filter(Boolean)
    return words.slice(0, wordCount).join(' ')
  }

  calculateTokenOverlapRatio(titleA, titleB) {
    const tokensA = new Set(this.normalizeTitleForComparison(titleA).split(' ').filter(token => token.length > 2))
    const tokensB = new Set(this.normalizeTitleForComparison(titleB).split(' ').filter(token => token.length > 2))

    if (tokensA.size === 0 || tokensB.size === 0) {
      return 0
    }

    let overlap = 0
    for (const token of tokensA) {
      if (tokensB.has(token)) {
        overlap += 1
      }
    }

    return overlap / Math.min(tokensA.size, tokensB.size)
  }

  isTitleDiverse(title, recentTitles = []) {
    if (!title) {
      return false
    }

    const cleanedTitle = title.trim()
    const normalized = this.normalizeTitleForComparison(cleanedTitle)
    const forbiddenPhrases = [
      'a musical journey',
      'musical odyssey',
      'journey through',
      'melodies unbound',
      'exploring soundscapes'
    ]

    if (cleanedTitle.length > 70) {
      return false
    }

    if (/^from\s.+\sto\s.+/i.test(cleanedTitle)) {
      return false
    }

    if (/^(a|an|the|this week)\b/i.test(cleanedTitle)) {
      return false
    }

    if (forbiddenPhrases.some(phrase => normalized.includes(phrase))) {
      return false
    }

    const opening = this.getTitleOpening(cleanedTitle, 2)
    return !recentTitles.some(previousTitle => {
      const previousOpening = this.getTitleOpening(previousTitle, 2)
      if (opening && previousOpening && opening === previousOpening) {
        return true
      }

      return this.calculateTokenOverlapRatio(cleanedTitle, previousTitle) >= 0.8
    })
  }

  async regenerateTitleWithDiversityGuard(basePrompt, recentTitles, previousTitle) {
    let candidate = previousTitle

    for (let i = 0; i < 2; i++) {
      const retryPrompt = `${basePrompt}

Previous title failed diversity checks: ${candidate}

Generate a title with a different opening words and structure from the failed title and recent titles.
Return ONLY the title.`

      const retryResponse = await this.llm.invoke(retryPrompt)
      candidate = this.sanitizeOutput(retryResponse.content)

      if (this.isTitleDiverse(candidate, recentTitles)) {
        return candidate
      }
    }

    return candidate
  }

  getDefaultTitlePrompt(context) {
    return `Create a creative, varied title for a weekly music blog post.
Artists: ${context.artists}
Albums: ${context.albums}
Maximum 70 characters, avoid special characters.
Return ONLY the title.`
  }

  getDefaultSummaryPrompt(context) {
    return `Create a summary for week ${context.week_number}.
Artists: ${context.artists}
Albums: ${context.albums}
Maximum 180 characters.
Return ONLY the summary.`
  }

  getDefaultAlbumPrompt(context) {
    return `Research and write about "${context.album}" by ${context.artist}.
${context.web_context}
Use H2 for title, H3 for sections, include emojis.
Return ONLY the blog section.`
  }

  generateFallbackSection(artist, album) {
    // Try to use config-based fallback
    if (this.config) {
      const context = { artist, album }
      const configFallback = this.config.getFallbackSection
        ? this.config.getFallbackSection(context)
        : null

      if (configFallback) {
        return configFallback
      }
    }

    // Default fallback
    return `## ${album} by ${artist} 🎵

### A Musical Journey 🎸

${album} by ${artist} represents an important moment in their musical journey. This album showcases the artist's evolution and continues to resonate with listeners.

### Legacy 🌟

The impact of this work can still be felt in contemporary music, influencing new generations of artists and fans alike.`
  }

  sanitizeOutput(text) {
    if (typeof text !== 'string') {
      text = String(text)
    }
    // Remove quotes and clean up the text
    return text.replace(/['"]/g, '').trim()
  }
}
