import { Tool } from '@langchain/core/tools'
import OpenAI from 'openai'

// The Agent API's closest match for the retired `sonar-pro` chat model
const DEFAULT_EFFORT = 'fast'

/**
 * LangChain Tool wrapper for Perplexity's Agent API
 * Returns a written, web-searched answer about a music topic, and throws if the search
 * fails so the content generator can report it
 */
export class PerplexityMusicSearchTool extends Tool {
  constructor(apiKey, config = null) {
    super()
    this.config = config
    this.focusAreas = null // Set dynamically by content generator

    this.name = 'perplexity_music_search'

    // Use description from config or default
    const configDesc = config?.tools?.perplexity?.description
    this.description = configDesc || `Searches for comprehensive information about music albums using Perplexity AI.
    This tool combines web search with AI analysis to provide detailed, factual information about albums, artists, recording history, and cultural impact.
    Input should be a query about an album or artist (e.g., "Around the World in a Day by Prince recording history and critical reception").
    Returns a comprehensive research summary from multiple sources.`

    // An effort level bundles the model, search settings and limits, so none are set here
    this.effort = config?.tools?.perplexity?.effort || DEFAULT_EFFORT

    // The Agent API speaks the OpenAI Responses format
    this.client = new OpenAI({
      apiKey,
      baseURL: 'https://api.perplexity.ai/v1'
    })
  }

  /**
   * Set focus areas based on album classification
   * Called by content generator before research
   */
  setFocusAreas(focusAreas) {
    this.focusAreas = focusAreas
  }

  async _call(query) {
    // Build prompt from config template or use default
    const promptTemplate = this.config?.tools?.perplexity?.research_prompt
    let researchPrompt

    if (promptTemplate) {
      // Use config-driven prompt with focus areas
      researchPrompt = promptTemplate
        .replace('{query}', query)
        .replace('{focus_areas}', this.focusAreas || 'General album background and critical reception')
    } else {
      // Default prompt (backwards compatible)
      researchPrompt = `Research the following music topic and provide comprehensive, factual information from authoritative music sources:

${query}

${this.focusAreas ? `Focus areas based on album classification:\n${this.focusAreas}\n\n` : ''}Focus on:
- Album/artist background and recording history
- Critical reception and reviews from music journalism
- Musical style, innovations, and cultural context
- Legacy and influence on other artists
- Interesting facts and anecdotes

Provide detailed, well-organized information suitable for writing an engaging music blog post. Include specific facts like release dates, producers, studios, chart performance, and critical quotes when available.`
    }

    const response = await this.client.responses.create({
      effort: this.effort,
      input: researchPrompt
    })

    if (response.status === 'failed') {
      throw new Error(response.error?.message || 'Perplexity reported a failed response')
    }

    const answer = response.output_text?.trim()
    if (!answer) {
      const reason = response.incomplete_details?.reason || response.status || 'unknown'
      throw new Error(`Perplexity returned no answer (${reason})`)
    }

    return answer
  }
}
