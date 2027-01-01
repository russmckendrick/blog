# Tunes Blog Post Generator

Automatically generates weekly music blog posts based on Last.fm listening data, with AI-powered album research and content generation.

## Features

- **Last.fm Integration**: Fetches weekly listening statistics (top artists and albums)
- **[Watch the week](#watch-the-week)** builds a video playlist from the featured albums.
- **Collection Metadata**: Pulls album/artist images and links from russ.fm
- **AI Content Generation**: Uses LangChain with OpenAI or Anthropic to:
  - Generate engaging titles and summaries
  - Research albums and write detailed sections
  - Optional web search for factual information
- **Image Management**: Downloads and organizes artist/album artwork
- **MDX Output**: Generates properly formatted MDX files with Astro compatibility

## Setup

1. **Install Dependencies**
   ```bash
   pnpm install
   ```

2. **Configure Environment Variables**

   Copy `.env.example` to `.env` and fill in your credentials:

   ```bash
   # Required
   LASTFM_USER=your-lastfm-username
   LASTFM_API_KEY=your-lastfm-api-key
   COLLECTION_URL=https://www.russ.fm

   # AI Provider (choose one)
   OPENAI_API_KEY=your-openai-api-key
   # OR
   ANTHROPIC_API_KEY=your-anthropic-api-key

   # Optional: Enhanced album research
   TAVILY_API_KEY=your-tavily-api-key

   # Required for AI-generated tunes covers
   FAL_KEY=your-fal-ai-api-key
   ```

3. **Get API Keys**
   - **Last.fm**: https://www.last.fm/api/account/create
   - **OpenAI**: https://platform.openai.com/api-keys
   - **Anthropic**: https://console.anthropic.com/
   - **Tavily** (optional): https://tavily.com/
   - **FAL.ai** (optional): https://fal.ai/dashboard

## Usage

### Generate Weekly Post

```bash
pnpm run tunes
```

This generates a post for the previous week (7 days ago to now).

### Custom Week

```bash
pnpm run tunes -- --week_start=2025-09-25
```

### Optional Image Steers

The pipeline is fully non-interactive. If a run needs preconfigured guidance, pass it up front to the relevant art-director stage:

```bash
pnpm run tunes -- --cover-hint="lean abstract"
pnpm run tunes -- --artist-hint="candid backstage"
```

### Debug Mode (Single Album)

```bash
pnpm run tunes -- --debug
```

### Testing Mode

Redirects all output to an `output/` folder (gitignored) instead of the normal `src/` and `public/` paths, useful for reviewing generated content without affecting the site:

```bash
# Testing with 5 items
pnpm run tunes -- --testing --take=5

# Testing with 10 items
pnpm run tunes -- --testing --take=10

# Combine with other flags
pnpm run tunes -- --testing --take=3 --debug
```

Output structure in testing mode:
```
output/YYYY-MM-DD-listened-to-this-week/
  ├── YYYY-MM-DD-listened-to-this-week.mdx
  ├── albums/
  ├── artists/
  ├── tunes-cover-YYYY-MM-DD-listened-to-this-week.png
  └── tunes-cover-YYYY-MM-DD-listened-to-this-week-small.png
```

### Take Count

Control how many items (artists/albums) to process, overriding both the config default and debug mode:

```bash
pnpm run tunes -- --take=5
```

## Output Structure

Posts are created in:
- **Content**: `src/content/tunes/YYYY-MM-DD-listened-to-this-week.mdx`
- **Downloaded album/artist images**: `public/assets/YYYY-MM-DD-listened-to-this-week/`
- **Generated cover images**: `src/assets/YYYY-MM-DD-listened-to-this-week/`

### Generated Post Includes

- ✅ Frontmatter with title, description, date, hero image
- ✅ AI-generated album research sections with:
  - Album cover image (after H2 header)
  - Artist image (after first H3 subsection)
  - Emojis and markdown formatting
  - Links to russ.fm for album and artist
- ✅ Top artists list with play counts
- ✅ Top albums list with play counts

## How It Works

1. **Fetch Data**: Retrieves weekly charts from Last.fm API
2. **Get Metadata**: Downloads collection data from russ.fm (images, links, genres, release years, styles, labels, formats, country)
3. **Get Release Details**: For each album, fetches the per-release JSON behind `json_detailed_release` for its tracklist - see [Release Details](#release-details)
4. **AI Research**: For each album (two-phase approach):
   - **Phase 1 - Classification**: Classifies the album by genre, era, type, artist type, and significance
     - Uses collection metadata (genres, release year, biography, release details) when confident
     - Falls back to LLM classification when metadata is insufficient
   - **Phase 2 - Dynamic Questions**: Generates contextual research questions based on classification
     - Base questions (all albums) + era-specific + genre-specific + type-specific + significance questions
   - **Phase 3 - Research**: Uses search tools with contextual focus areas to gather information
   - AI generates engaging blog section (350-450 words) tailored to the album's characteristics
5. **Download Images**: Fetches high-res artist/album artwork
6. **Generate Cover**: Creates paired full-size and `-small` AI cover images by summarising the ranked album artwork and asking an AI art director to choose the complete visual direction from those findings
7. **Generate Artist Portrait**: Benches artists cast in the last six weeks, then creates a photorealistic group portrait from the remaining artist photos (best-effort) and embeds it in the post body above the Top Artists/Albums lists — see [Artist Group Portrait](#artist-group-portrait) and [Artist Reuse Rule](#artist-reuse-rule)
8. **Render MDX**: Creates formatted blog post with galleries and links

## Watch the week

Weekly posts get a player between the byline and the album reviews. No MDX tag or extra frontmatter is needed. Keep the usual `YYYY-MM-DD-listened-to-this-week` filename or directory and the **Top Albums** list in the order you want to hear the records. The heading supplies the week number. Annual posts and weeks without matches have no player.

The indexer writes `src/data/tunes-playlists.json` alongside the artist and album index. Commit the playlists with the weekly post. The saved queues let the dev server render the player offline and keep the archive working if the TV catalogue fails to load.

### Choosing videos

- Each album’s russ.fm path identifies its pressing in `/tv.json`. When that fails, a normalised artist and title must identify a single release. One video per record enters the queue. A second video from the same performer on that record can stand in if the first fails. No YouTube ID appears twice in the week.
- The weekly generator checks up to six candidates per matched album with YouTube oEmbed. It favours matching artist and VEVO channel names, then record labels, then titles marked as official videos. It drops recognised Topic, official audio and visualiser uploads. Channel names and credits are clues, so the player never displays a verification badge.
- Within those groups, the indexer favours TheAudioDB and Wikidata artist picks, then music video tags, the week’s Last.fm plays and songs quoted in the post. Known lengths over 12 minutes are excluded. Other uploads need song evidence such as a matching tracklist entry. Compilations use the individual performer’s credit when available.
- The generator reads dated Last.fm plays for the same interval as the charts. It saves a preference for selected tracks and discards the listening history. Routine builds reuse those preferences and the channel results. They need no Last.fm credentials or YouTube key.

### Refreshing the playlist

Run `pnpm run build-tunes-index` after editing an existing album list. This also runs before site builds. To refresh the YouTube channel checks for a specific post, supply its publication date.

```bash
node scripts/build-tunes-index.js --check-channels=2026-12-07
```

The default source is `https://www.russ.fm/tv.json` or the site specified by `COLLECTION_URL`. With a russ.fm checkout, set `RUSS_FM_PUBLIC_DIR` to check historical picks against local artist records and release tracklists. The local command below needs no network. Adding `--check-channels` contacts YouTube for that week only. Label matching reads `collection.json` from the project root or the local public directory.

```bash
RUSS_FM_PUBLIC_DIR=../russ-fm/public node scripts/build-tunes-index.js
```

Preview at `http://localhost:4321` with the port printed by Astro. Some music videos return error 150 on a numeric loopback address. The player tries one alternative if available, then skips to the next record. Unavailable tracks still link to YouTube.

## Backfilling Older Posts

Older weekly tunes posts were created before album/artist galleries were consistently embedded. Use the sidecar backfill script to repair those posts from the local `collection.json` file:

```bash
# Preview the default older-post backfill
pnpm run backfill-tunes-images --dry-run --older

# Preview one post and check exactly which links/images would be repaired
pnpm run backfill-tunes-images --dry-run --file=src/content/tunes/2023-06-26-listened-to-this-week.mdx

# Apply the older-post backfill
pnpm run backfill-tunes-images --older
```

Default behaviour:
- Image and generated-gallery backfill targets weekly posts without existing `LightGallery` blocks.
- Link repair scans all weekly tunes posts and updates resolvable `Top Artists` and `Top Albums` russ.fm links.
- Generated galleries are image-only `LightGallery` blocks wrapped in stable markers so reruns replace them cleanly.
- Album galleries are inserted near the top of older posts, and artist galleries are appended near the bottom.
- The script reads local `collection.json`; it does not refresh the russ.fm collection cache.

Useful flags:
- `--links-only` repairs resolvable list links without downloading images.
- `--assets-only` downloads missing album/artist images without editing MDX.
- `--all` checks assets across every weekly tunes post.
- `--from=YYYY-MM-DD` and `--to=YYYY-MM-DD` limit the selected date range.
- `--no-link-repair` skips list link repair while still backfilling older galleries/assets.

## Architecture

For the full `scripts/` inventory, including helper modules, templates, and maintenance utilities, see [Scripts Reference](../reference/scripts.md).

### Core Components

- `generate-tunes-post.js` - Main orchestrator
- `lib/tunes-playlist.js` selects videos and checks channel metadata for Watch the week.
- `lib/lastfm-client.js` - Last.fm API client
- `lib/collection-manager.js` - russ.fm data fetcher/processor (genres, release years, biographies, styles, labels, formats, country, per-release detail URLs)
- `lib/release-details.js` - Fetches and formats the per-release JSON (tracklist, labels, country, Discogs link) into the prompt's Release Details block; disk-cached in `scripts/.release-cache/`
- `lib/content-generator.js` - AI content generation with two-phase classification/research
- `lib/album-classifier.js` - Hybrid metadata/LLM album classification
- `lib/question-composer.js` - Dynamic question composition from classification
- `lib/config-loader.js` - YAML configuration loader
- `lib/image-handler.js` - Image downloading
- `lib/blog-post-renderer.js` - MDX template renderer
- `lib/perplexity-tool.js` - Perplexity Agent API search tool (config-driven); returns a written, web-searched answer
- `lib/exa-tool.js` - Exa AI search tool (config-driven)
- `fal-tunes-cover.js` - Source-blended AI tunes cover generator; selects artwork, orchestrates summary and art-direction passes, and delegates image calls to configurable backends (`lib/image-backends/`)
- `fal-tunes-artists.js` - Group-portrait generator that selects photos, orchestrates factual summary and source-location-grounded casting/art-direction passes, and delegates the final photorealistic image call to the same configurable backends
- `lib/tunes-cover-art-direction.js` - Two-stage cover intelligence: factual per-image summaries followed by freeform AI art direction and final prompt construction
- `lib/tunes-artist-art-direction.js` - Two-stage artist intelligence: factual appearance and setting summaries followed by strongest-location selection, anchored casting, photographic art direction, and location/identity-preserving prompt guardrails
- `lib/tunes-post-context.js` - Parses ranked artist/album lists only for the manual regeneration harness to reproduce source ordering; its findings are not sent to cover art direction
- `lib/tunes-image-history.js` - Rolling committed history of weekly image runs (`scripts/.tunes-image-history.json`) plus per-run `.json` sidecars; feeds do-not-repeat concepts back to the art director, ordered and capped by date
- `rebuild-tunes-image-history.js` - Rebuilds that history in date order from the committed sidecars when it drifts (`pnpm run rebuild-image-history`)
- `lib/tunes-artist-usage.js` - Committed per-week record of who was cast in each artist portrait (`scripts/.tunes-artist-usage.json`); enforces the artist reuse rule before casting
- `rebuild-tunes-artist-usage.js` - Rebuilds that record from the committed portrait sidecars when it drifts (`pnpm run rebuild-artist-usage`)
- `check-tunes-artist-reuse.js` - Audits the record against the reuse rule and reports any week repeating an artist inside the window (`pnpm run check-artist-reuse`)
- `sync-tunes-portrait-alt.js` - Rewrites weekly posts' portrait alt text from the sidecar cast after a regeneration (`pnpm run sync-portrait-alt`)
- `lib/image-backends/` - Generic, swappable multi-reference compose backends shared by both generators (`nano-banana`, `nano-banana-pro`, `nano-banana-3`, `gpt-image-2`, `gpt-image-2-5`, `gpt-image-2-6`)
- `regenerate-tunes-cover.js` - Manual test harness for regenerating one older weekly image (header or artist) without changing MDX; supports an optional `--hint` for either image type

### AI Models Used

- **Content generation**: OpenAI GPT-5.4 (default) or Anthropic Claude 3.5 Sonnet (fallback), with humaniser anti-pattern guidelines to produce natural UK English output
- **Cover summary pass**: OpenAI GPT-5.4 via Responses API, using vision to record factual non-text observations for every selected album cover
- **Cover art-direction pass**: OpenAI GPT-5.4 via Responses API, choosing the medium, scene, composition, lighting, palette, and final prompt from the factual image summaries alone
- **Artist summary pass**: OpenAI GPT-5.4 via Responses API, recording factual appearance, physical setting, setting strength, and photographic observations for every candidate photo
- **Artist art-direction pass**: OpenAI GPT-5.4 via Responses API, comparing the summaries and original candidate photos, selecting the strongest visible uploaded location, then choosing the cast, composition, lens, lighting, colour treatment, and final prompt around that location
- **Image composition**: a swappable multi-reference backend (`scripts/lib/image-backends/`) — Google `google/nano-banana-3/edit`, FAL.ai `nano-banana-2/edit`, FAL.ai `nano-banana-pro/edit`, OpenAI `gpt-image-2/edit`, OpenAI `gpt-image-2.5/sunburst/edit`, or OpenAI `gpt-image-2.6/sunburst/edit` — selected by `settings.cover_backend` / `settings.artist_portrait_backend` in `scripts/tunes-config.yaml`
- **Web search**: Perplexity's Agent API, Exa, or Tavily (optional, for factual album research). The first one with an API key is used, in that order. See [Album Research](#album-research)

## Cover Image Generation

The weekly Tunes workflow generates one original AI header from the week's album covers. Creative-direction lanes and post-content dependencies are no longer used. A factual vision pass describes the non-text contents of each selected cover; a separate art-director pass receives only those summaries, optional preconfigured author guidance, recent do-not-repeat concepts, and the media used on recent covers. It then chooses the medium, scene, composition, lighting, palette, and final image prompt freely.

**File**: `scripts/fal-tunes-cover.js`

### AI-Selected Creative Direction

The art director has no preset medium catalogue, but it does have a default: photographic realism, matching the main-post cover lane. It is asked for one physically plausible place or built set that a camera could capture, with the album motifs present as real objects, surfaces, weather, and light, and the sleeve portraits carried into it as they are. Painting, printmaking, illustration, textiles, sculpture, and mixed media remain available, but only when the week's cover research makes a strong case for them, and the `creativeDirection` sentence has to say what that case is. Week-to-week variety is expected to come from the scene, staging, light, and photographic treatment rather than from the medium.

**The setting rotates: exterior, interior, studio, night.** Two earlier rules pulled in opposite directions. Once photography became the default the art director reached for night and dusk: the covers from 7 to 28 Sep 2026 were a stormy dusk, a dark flooded hall, a night railway siding, and a drained pool at dusk, all murky and mostly staged on a wet floor reflecting coloured lights. The fix made bright light the default and forced daylight after any low-light cover, and it overcorrected: all fourteen covers from 17 Aug to 16 Nov 2026 were recorded as "daylight location photography", ten of them outdoors, ending in a top-down view of a sunlit concrete yard. Nothing is the default now. Each run records a `setting` - `exterior`, `interior`, `studio`, or `night` - beside its `lighting` (at most six words: time of day and main light source). `refusedSettings` in `scripts/lib/tunes-cover-art-direction.js` refuses a family that was used on the last two covers or on three of the last five (`SETTING_WINDOW`), and refuses `night` straight after a night cover, which keeps the old protection against a dark run. `buildSettingBlock` defines the four families, lists the recent ones, names what is refused, and points out the families not used recently. The definitions are deliberately bare, with no example places. The first version followed each family with a list ("a bar, kitchen, rehearsal room ...", "a seamless or painted backdrop") and the lighting block listed matching set-ups, and the director treated them as a menu: three renders of 16 Nov came back as a bar at night under "warm bar lamps", a white seamless studio, and the same bar again. That is the preset catalogue this pipeline has removed more than once, so the setting block, the lighting block, the media refusal, and the framing list now carry no example locations, and the brief says the place has to be invented from what the sleeves show. History written before the field existed is read from its lighting phrase by `settingFamily`. A refused setting is one of the problems that sends the brief back once; a second miss logs a warning and ships. Wet or glossy reflective floors, fog, and haze are still ruled out unless a sleeve shows them, and the exposure constraint now asks for well-lit faces and shadows that hold detail rather than a bright image, so a night or interior cover is lit like an editorial photograph instead of left murky.

**Recent lighting is refused, like recent media.** The daylight rule fixed the darkness and immediately found the next rut: four of the six covers rerun under it on 28 Sep 2026 (10 Aug to 28 Sep) came back as "bright overcast afternoon". `buildLightingBlock` now also lists the last `LIGHTING_REPEAT_WINDOW` (4) recorded lighting set-ups, collapsed so one repeated phrase cannot fill the list, and tells the art director to change the time of day, main light source, or weather rather than just the wording, working the new set-up out from the week's sleeves. Until 16 Nov 2026 the block ended with a menu of bright set-ups and said bright light was still the default; the menu is gone (see the note on example lists below). The window is deliberately shorter than `settings.cover_history_size`, because there are fewer distinct lighting set-ups than media. An exact repeat of a refused set-up logs a warning.

**No incidental plants, no sleeve murals, and a recorded composition.** With concept, medium, and lighting all rotating, two habits made the covers from 17 Aug to 9 Nov 2026 look alike anyway. First, plants: ten of those thirteen covers had flowers, foliage, lawns, or hedges filling the edges or the floor, and the 9 Nov prompt never mentioned a plant - gpt-image dresses any bright, saturated daylight scene with greenery on its own. The art director is now told not to dress scenes with flowers, plants, vines, hedges, lawns, or gardens (and to avoid garden, park, courtyard, and meadow locations) unless a sleeve shows them, and the code-appended hard constraints carry a `GREENERY_CONSTRAINT` because the plants never came from the director's prompt. Second, the composition never moved: every cover was a wide, slightly elevated, symmetrical tableau with six to eight sleeves arranged around a central set-piece, and the "no framed thumbnails" rule was routinely sidestepped by painting sleeves onto murals and banners. `buildCompositionBlock` now always refuses that tableau, offers distinct framings as camera positions only (an eye-level three-quarter-length environmental portrait, a flat face-on view, a close crop, long-lens compression, a low angle, an off-centre subject beside open space; top-down and wide distant views only when nobody is cast), and lists the last `COMPOSITION_REPEAT_WINDOW` (4) recorded compositions as refused. Each run records a `composition` field (at most eight words: camera position and framing) in the sidecar and history. The brief also caps the lead sources at two or three; the rest contribute palette, material, texture, weather, or a single prop rather than another figure or installation. The thumbnail hard constraint now names murals, banners, posters, billboards, tapestries, wall panels, screens, and floor graphics.

**Non-photographic media are refused separately from concept.** Concepts describe settings, so the do-not-repeat list only ever steered *where* a cover was set - and left unconstrained on medium, the art director chose a paper/collage diorama 38 weeks running. Each run names its `medium` in at most eight words, that field is saved to the sidecar and the history, and the recent media are fed back as an explicit refusal alongside the concepts (`settings.cover_history_size` governs both). Photographic media are exempt from that refusal (`isPhotographicMedium` in `scripts/lib/tunes-cover-art-direction.js`), because a rolling ban on the medium and a photographic default cannot coexist. The first version of this guard proved it: with photography refusable, "do not default to photorealism" in the instructions, and a suggested-media list that was almost entirely paint and print, the four covers that followed (31 Aug to 21 Sep 2026) were ceramic, oil, lithograph, and pastel. Entries predating the `medium` field are ignored rather than falling back to their `creativeDirection` sentence, since those sentences all described dioramas "photographed like a stage set" and put the word photographed on the banned list. Repeated media collapse so one cannot fill the whole refusal list. It is explicitly asked to use a visual hierarchy: one or two motifs can lead while the remaining sources contribute through supporting objects, forms, palette, texture, atmosphere, or environmental detail. This avoids both equal-weight visual clutter and a recurring house formula.

The generated creative prompt is passed to the image backend with only fixed defect and safety guards appended: one cohesive 16:9 composition, no grid/contact-sheet/raw-cover layout, no text or branding, safe reinterpretation of sensitive imagery, adults only, and a clean exposure - well-lit faces and shadows that hold detail - with no murky underexposure, crushed blacks, heavy film grain, noise, or dust-and-scratches texture. When a source includes a person, the generator is instructed to closely match their visible appearance and likeness to the reference, including recognisable facial features, hair, skin tone, clothing, and styling, to keep them in the pose, expression, and gaze the sleeve shows, and to keep every identifiable face sharp, lit, unobscured, and in focus. The art director is told the same thing in creative terms - stage the sleeve's portrait inside the world, change only where the person is and what surrounds them - because the first photographic run under the new default re-posed Kate Bush asleep on a bench, turned the Adore figure mid-motion under long-exposure blur, and leaned the Hackers cast over a footbridge, and the image model invented new faces for all of them. Photographic treatments belong to the environment; people are the fixed points, so long exposure and other face-softening treatments are no longer offered as suggestions. Each identifiable reference person may appear only once across the entire composition—not again as a reflection, poster, billboard, screen, portrait, silhouette, or background figure—unless repeated likenesses are visibly intrinsic to one source cover. The original album images remain attached as numbered references, so the factual summaries guide the prompt without replacing the visual evidence.

**People are tied to their numbered reference.** Describing a person by appearance ("a voluminous-haired woman reclining with two dogs") is enough for the image model to draw *a* woman rather than the one on the sleeve, and that is how faces were still drifting even once poses were held. The factual pass now records a `people` field per source (a count and short visual description, or `none`, never a name), the art director is told to name every person in its prompt as "the woman from reference image 8" rather than by looks, and `buildReferenceMap` appends a code-generated map to the final prompt listing every source that shows a person and instructing the model to copy each face directly from that numbered image. References are also prepared with more face pixels: plain sleeve borders are trimmed with `sharp.trim()` (accepted only when it removes between 2% and 65% of the area, so a flat-colour sleeve cannot collapse to its one small mark) and the crop is uploaded at 1280px (`TUNES_COVER_REFERENCE_SIZE`) instead of 900px. Hounds of Love, for instance, loses its wide white border and Kate Bush's face doubles in size. `xhigh` quality was the last piece and is now the backend default for both weekly images; `GPT_IMAGE_2_5_QUALITY=max` is the one remaining knob above it.

**Image backends:** the actual image call is delegated to a pluggable multi-reference backend in `scripts/lib/image-backends/`: **Nano Banana 3** (`google/nano-banana-3/edit`, the current default since 8 Dec 2026), **GPT Image 2.6** (`openai/gpt-image-2.6/sunburst/edit`), **GPT Image 2.5** (`openai/gpt-image-2.5/sunburst/edit`), **GPT Image 2** (`openai/gpt-image-2/edit`), or **Nano Banana** (`fal-ai/nano-banana-2/edit`). The primary comes from `settings.cover_backend`; content-policy refusals try alternate input sets and then `settings.cover_fallback_backend` / `TUNES_COVER_FALLBACK_BACKEND`. The composed image ships as-is; there is no second image-to-image pass. Per-backend overrides include `NANO_BANANA_3_MODEL` / `NANO_BANANA_3_FALLBACK_MODEL` / `NANO_BANANA_3_RESOLUTION` / `NANO_BANANA_3_SAFETY_TOLERANCE` / `NANO_BANANA_3_THINKING_LEVEL`, `NANO_BANANA_MODEL`, `GPT_IMAGE_2_MODEL`, `GPT_IMAGE_2_5_MODEL` / `GPT_IMAGE_2_5_SIZE` / `GPT_IMAGE_2_5_QUALITY`, and `GPT_IMAGE_2_6_MODEL` / `GPT_IMAGE_2_6_SIZE` / `GPT_IMAGE_2_6_QUALITY` / `GPT_IMAGE_2_6_REASONING_EFFORT`. Nano Banana 3 runs at 2K, 16:9 PNG with safety tolerance 5, `thinking_level: "high"`, `limit_generations: true`, and web/image search disabled by default; `NANO_BANANA_3_THINKING_LEVEL` (`minimal`/`medium`/`high`) overrides the thinking level. GPT Image 2.6 keeps 2.5's request shape and quality scale (defaulting to `xhigh`, carried over from 2.5) on the full-size Sunburst channel rather than the faster Flare one; its new `reasoning_effort` (`low`/`medium`/`high`) is left at the endpoint default (`high`) unless the env var sets it. GPT Image 2.5 shares GPT Image 2's request shape (no seed, no aspect ratio - an explicit 2560×1440 `image_size` keeps the header 16:9 rather than inheriting the square album artwork) and adds `xhigh` and `max` above `high` on the quality scale. The backend defaults to `xhigh` for both the cover and the artist portrait (since 21 Sep 2026: with pose, reference map, and trimmed references already in place, `xhigh` was what finally made the Hounds of Love likeness land); `GPT_IMAGE_2_5_QUALITY` overrides it.

### Run History and Do-Not-Repeat Memory

Every run writes a `.json` sidecar next to the PNGs with per-cover summaries, chosen creative direction, source-element plan, scene, palette, exact prompt, backend, model, and input files. The weekly generator also appends each run to `scripts/.tunes-image-history.json` — a **committed**, capped rolling file (the GitHub Action runs on a fresh checkout, so it must ride along in the repo). The most recent concepts from that file are fed back to the art director as explicit do-not-repeat instructions (`settings.cover_history_size`, default 8), along with the recent non-photographic media, the last four covers' `lighting` and `composition`, and the recent `setting` families. Manual runs stay out of the history unless passed `--record`.

A weekly run only looks back from its own week: every history reader takes a `before` date, and the cover and portrait generators pass the week being made. Until 16 Nov 2026 they read the newest entries in the file whatever the target week, so regenerating 19 Oct to 9 Nov after 16 Nov existed made all four treat the 16 Nov cover as "the previous one" (night was refused on every run) and put later weeks, and each week's own old entry, on its do-not-repeat list. Year in Music covers still read their whole window, because a batch of years runs in any order and has to vary against itself.

The window is ordered and capped by each entry's own `date`, never by its position in the file, and there is one entry per type per week — re-recording a week replaces it. This matters: a backfill once appended older weeks after newer ones, and because both the window and the cap read from the end of the file, the art director was handed six-month-old concepts while genuinely recent weeks were hidden and then silently evicted. A conservatory cover recurred two weeks after the previous one for exactly that reason. Run `pnpm run rebuild-image-history` to rebuild the file in date order from the committed sidecars if it drifts again.

### Outputs

Each run saves two PNGs:

- Full generated image: `src/assets/YYYY-MM-DD-listened-to-this-week/tunes-cover-YYYY-MM-DD-listened-to-this-week.png`
- Small site-sized image: `src/assets/YYYY-MM-DD-listened-to-this-week/tunes-cover-YYYY-MM-DD-listened-to-this-week-small.png`

The small image defaults to `1400x800`. The MDX `heroImage` path continues to point at the non-`small` file.

### Reading the Covers, Then Designing the Prompt

The process uses two separate OpenAI calls. The first is deliberately factual and low-temperature: it looks at every candidate cover (up to `TUNES_COVER_SUMMARY_CANDIDATES`, default 14) and records a description, signature non-text motif, original medium, a 1-5 `strength` rating of how much there is to photograph once the lettering is ignored, the `place` it is set in (or `none`), who is visibly present as a person (or `none`), how many people, whether any is a child (`minors`), where the people and each face are, and palette. It is forbidden from inventing a combined scene or offering art direction.

The second call receives those summaries rather than the images, keeping observation and invention separate. It receives no post title, description, body, artist list, or album-ranking context; the cover research must carry the visual idea. An optional preconfigured `--hint` and recent concepts that must not be repeated are the only additional guidance. It returns a short history concept, a medium, a setting, a lighting choice, a composition, a named creative direction, scene, per-source contribution plan, palette, mood, and the complete creative image prompt. The raw covers are then attached again when that prompt is sent to the image backend.

### Cover Blocklist

Some sleeves consistently spoil the header — most often covers dominated by large lettering (e.g. Prince's *1999*) whose text leaks into the result. List these in `scripts/tunes-cover-blocklist.js` and they are kept out of the cover source images while still appearing in the post itself (gallery and top-albums list).

```js
export const COVER_BLOCKLIST = [
  { artist: 'Prince', album: '1999', reason: 'large "PRINCE 1999" lettering leaks into the cover as text' },
  { artist: 'They Might Be Giants', album: 'Flood', reason: 'central band-name lettering was copied into a generated cover' }
]
```

Matching is on the album name only and is loose (case, spacing, and punctuation are ignored), so use the album title roughly as it appears in the `albums/` folder. `artist` and `reason` are human notes and are not used for matching. If every cover for a week happens to be blocklisted, the filter is skipped so a cover can still be generated.

**One moment, at most two cast sleeves.** The first GPT Image 2.6 test of the 9 Nov 2026 cover was clean, plant-free, and well framed, but it still read as a cut-out montage. Four sleeves' people each got their own station in an underpass, and the band kept its sleeve's black-and-white backlit studio look. The lead-source cap alone didn't stop it, because the brief still pushed every sleeve and every sleeve person into the frame. The art director now puts cohesion first. It decides what is happening in one photographable moment before choosing what goes in it, and it may let sources contribute only colour, light, or material, or nothing at all. It also returns a `cast` of at most `MAX_CAST` (2) source numbers whose people appear. `buildReferenceMap` names only the cast and adds an explicit line that nobody from the other people-sleeves appears. If the prompt still describes people from an uncast source (`findUncastPeople`), the director is asked once more with those sources named (alongside any flat copies), and a second miss logs a warning. A hard constraint now also requires every person to be photographed in the scene's own light, in full colour, rather than carrying over the sleeve's backdrop, studio lighting, flare, or monochrome. The cast is recorded in the sidecar and history.

**Passages are one rut, not four settings.** Once the tableau was refused, four test renders of 19 Oct to 9 Nov 2026 all looked down a passage: an underpass, a hangar door, a backstage corridor, and a school hallway. The framing list had offered "a view through a doorway", and the director treats corridor, tunnel, and loading bay as different places. The list now leans to open and face-on spaces and names the deep passage as a rut. `isPassage` also checks the last `PASSAGE_REPEAT_WINDOW` (3) recorded compositions, and when one was a passage, this cover may not be set in or framed through a corridor, hallway, tunnel, underpass, alley, lane, aisle, doorway, or loading bay.

**Trial batches can chain their history.** `TUNES_IMAGE_HISTORY_PATH` points the history at another file. To trial several weeks as they would run for real, copy `scripts/.tunes-image-history.json` to a scratch path, set the variable, and run `regenerate-tunes-cover.js --record` oldest week first. Each run then sees the previous run's concept, setting, lighting, and composition without touching the committed file, and nothing from the weeks after it. Unchained trial runs all start from the same history, which is how the four corridor renders happened.

**Flat copies of sleeves are caught before sending.** The rule against copying a sleeve onto a mural or banner sat in the hard constraints but never held, because the art director wrote the copies into its own prompt and argued its way round the rule. The chained test renders of 19 Oct to 9 Nov 2026 asked for "a painted wall mural", "a freestanding painted green circular backdrop", and "a real painted panel ... adapted as venue decor rather than a copied album cover". Graphic and abstract sleeves are the usual cause, because they have no object to borrow. The brief now bans every flat form (mural, painted wall or floor, court marking, backdrop, banner, flag, poster, sign, emblem, plaque, tile, decal, framed picture, painted panel), and tells the director to turn graphic sleeves into real objects, materials, colour, or light, or to let them contribute palette alone. `findFlatCopies` flags any numbered reference sitting within `FLAT_COPY_WINDOW` (12) words of a surface word in the same clause. Any problems it finds are combined with the over-casting check into a single resend. A second miss logs a warning and ships.

**Faces on screens, looming cast, and camera height are caught too.** The 27 Jul to 12 Oct 2026 backfill found three gaps. On 5 Oct the art director put the *Man-Machine* sleeve on a computer monitor ("its screen showing four stylized yellow-green heads") and a portrait on a hanging profile-shaped sign. Neither sat near a reference number, so `findFlatCopies` missed both. `findPicturedFigures` now flags any sentence that puts faces, heads, figures, profiles, or silhouettes within a few words of a screen, monitor, television, sign, cut-out, poster, or carving, whichever sleeve it came from. On 7 Sep it put Jim Morrison "in the extreme right foreground, shoulders-up … strongly tinted by real red light" in front of a distant desert, which read as two pictures stuck together. `findLoomingCast` flags a cast person at the frame's extreme edge or washed in coloured light. The brief and the hard constraints now say cast people stand at the scale of the space and in its light. Both checks join the single combined resend. Separately, nine of the twelve backfilled compositions started "low angle": exact compositions were refused, but camera height was not. `cameraHeight` sorts a composition into low or high. When two of the last three share one (`CAMERA_HEIGHT_WINDOW`), the composition block refuses that height outright. A cap on how many sleeves the prompt may name was tried and dropped, because the art director names sleeves just to borrow their palette. Seven of the twelve backfill prompts named more than four, including the best ones.

**Faces are checked before anything is sent.** The 9 Nov 2026 test renders were cohesive, but the cast came back as generic strangers. The Pet Shop Boys' heads take up about a tenth of their sleeve, and the man on Sweet Inspiration is a small blue-tinted figure. The same prompt and images sent to GPT Image 2.5 gave an equally weak likeness, so the cause was the references, not the model. The factual summary pass now also returns `peopleBox` (fractions of the image enclosing the heads and shoulders of everyone shown) and `faceHeight` (the largest face's height as a fraction of the image). Before generating, a sleeve whose faces are below `MIN_CASTABLE_FACE` (10%; 4% until 16 Nov 2026) is marked not castable: the director is told so, and `normalizeCast` refuses it. Each cast sleeve whose faces are below `CLOSE_UP_BELOW` (25%) gets padded crops, enlarged to 1024px from the same trimmed reference the summariser measured. They are attached after the sleeves, so the sleeve numbering is unchanged, and the reference map tells the image model to take those faces from the close-ups. Close-ups are recorded in the sidecar as `closeUps`. The likeness constraint also now requires each person to keep their apparent age from the sleeve: a 19 Oct test turned a uniformed adult band into teenagers.

**Sleeves are chosen by what is in them, and the cast by what can be copied.** The 16 Nov 2026 cover went wrong at every stage, and none of it was the image model's fault. The eight sleeves were picked before anything had looked at them, on saturation, contrast, and text-like edge density: that threw away *The Sound Of McAlmont & Butler*, the one sleeve with two large clean faces, and kept the near-black *Metallica* square. From what was left the director cast a compilation sleeve of four full-length figures (faces at 8%, which the old 4% floor allowed) and the child from *Beautiful Freak*, then shot them from directly above. The figures came back as four near-identical strangers and the girl as a different child, because the hard constraints say adults only and no blank eyes. *The Bends* was restaged as a mannequin on a gurney under a constraint banning medical imagery, and two graphic sleeves became an oil drum and a tangle of tubing. Five changes followed:

- **Selection.** The factual pass reads every candidate once, before selection, and `contentScore` ranks them: the `strength` rating first, then a bonus for castable faces that grows with face size, with play rank and the old pixel score left to separate near-ties. The top `TUNES_COVER_MAX_INPUTS` (8) go forward. Content-policy retries reuse the same summaries with a different slice of the ranking instead of paying for the pass again. `TUNES_COVER_PRIMARY_INPUTS` is no longer read.
- **Castability.** `uncastableReason` refuses a sleeve that shows a child (`minors`), a face under 10%, or a group of `LARGE_GROUP` (4) or more whose largest face is under `MIN_GROUP_FACE` (15%). The director sees "Castable: yes - largest face is 40% of the sleeve height" or the reason it is not, and is told to prefer the largest faces and fewest people, to build the picture around the week's best portrait, and that a cover with nobody in it beats two groups of strangers.
- **One close-up per face.** A single crop of a group still leaves each face small. When the factual pass located every face of a cast of up to `MAX_FACE_CLOSE_UPS` (3), `closeUpBoxes` returns one head-and-shoulders crop per face, left to right, and the reference map says so. Otherwise it falls back to the group crop.
- **Camera.** `isDistantCast` sends the brief back when people are cast and the composition or the prompt's opening sentence is top-down, overhead, aerial, high-vantage, or distant. A cast also adds a hard constraint: eye level, three-quarter length or closer, near or middle ground.
- **Sensitive motifs.** The director is told what the image model is told to avoid (gore, medical or anatomical imagery, blank eyes, weapons, and so on) and that a sleeve built on such a motif contributes colour only.
- **Lead, support, colour.** The sleeves contribute unequally rather than equally or not at all. Every element the director returns carries a `role`: `lead` (at most `MAX_LEADS`, 2) is what the picture is built around; `support` (`MIN_SUPPORTS` to `MAX_SUPPORTS`, 2 to 4) is one real, recognisable thing from that sleeve, smaller and quieter than the lead and placed where it would plausibly be; `colour` lends only palette, material, or light. `findHierarchyProblems` sends the brief back when nothing leads, too many lead, there are too few supports, or too many. Supports are counted by sleeve, not by element, and a lead sleeve's extra details do not count: the first render under the rule met its quota with three things from the sleeve that was already a lead. The first version of this fix made every non-lead sleeve colour-only, and the redo of 16 Nov was the Shane MacGowan sleeve restaged with nothing else recognisable in it. Graphic sleeves whose motif is already a thing (a snake, a flame, a bird) make good supports; ones that are only a shape, an emblem, or lettering take the colour role.
- **A leading sleeve rests for eight covers.** The archive shows nine weeks to a page, and Maggot Brain was cast on both 10 Aug and 14 Sep 2026, so the same screaming head appeared twice in one screenful. A sleeve that was cast or took the `lead` role on any of the previous `LEAD_REST_COVERS` (8) weekly covers is marked `ledOn` by `markRestingSleeves` before ranking. A resting sleeve is not castable (`uncastableReason`), loses 15 points in `contentScore` so it does not take a slot from a sleeve that can lead, and is shown to the director as "Resting": it may be a `support` or lend `colour`, but not be cast, be the location, or lead. `findRestedLeads` sends the brief back if it does. The look-back comes from `recentEntries` (whole history entries, read through `leadSleevesOf`) and uses the same `before` scope as the other history checks, so a regenerated week only rests what led before it. When every sleeve in a week is resting the rest is lifted, so the cover still has a subject. Year in Music covers are exempt. Sleeves are matched by file name plus artist (`isSameSleeve`): files are named after the album alone, so two artists' "Greatest Hits" share a name. The callers now pass `albumArtists` (file name to artist) and it is recorded on each sleeve summary; history written before that has no artist and matches on file name only. The artist is attached after the factual pass, which is still not told whose sleeve it is looking at.

**People and place are separate.** A sleeve whose people cannot be cast often has the best location of the week. The 16 Nov 2026 runs marked *Definitely Maybe* "do not cast" (five small faces) and then used it for one guitar. The factual pass now also returns a `place` per sleeve: the real location it is set in, described as if empty of people, or `none` for backdrops, graphics, and tight crops. The director sees it as a "Place" line, and an uncastable sleeve with a place is marked "its place is fully available as the location". The brief says to rebuild that room, street, or landscape as a real place without the sleeve's own people, stage the week's cast there, take the location from one sleeve only, and count that sleeve as a `lead`.

**Sleeve graphics may go on the walls; sleeve people may not.** The flat-copy rule used to refuse any sleeve painted onto a surface. Since 16 Nov 2026 a sleeve's abstract shapes, patterns, and colours may be painted across a wall, door, floor, or object as the place's own decoration, with no lettering, and `findFlatCopies` only sends a brief back when the sleeve in question has people on it. Framed thumbnails, posters, record covers, and sleeves on screens are still out, and so is any picture of a sleeve's faces or figures (`findPicturedFigures` is unchanged).

**Nobody appears except the cast.** The 26 Oct 2026 redo drew a drummer behind the cast. He is on the sleeve, but half hidden behind his kit, so the image model finished him with a face of its own. Two hard constraints now cover it: with a cast, the only people are the reference people whose faces are clearly visible, with no extras, background figures, or stray limbs, and nobody hidden, cropped, or turned away is "completed"; with an empty cast, the image has no people at all. The brief tells the director to say which people on a cast sleeve it means and to write nobody else in, and `findExtraPeople` sends back a prompt that adds a bartender, drummer, crowd, passer-by, or similar outside a reference.

Wording was not enough: the next render of that week drew the drummer again, larger, because the whole sleeve is attached and the model copies what it sees. Two mechanical steps now back the constraints. First, the factual pass only boxes faces that are fully visible and recognisable, so a sleeve can have a higher `peopleCount` than it has `faceBoxes`; when a cast sleeve does (`hasHiddenPeople`), `castCropBox` crops its reference to the clear-faced people - about a face-width either side, everything below - and that crop is sent in place of the whole sleeve (`castCrops` in the sidecar), with the reference map saying so. Second, `countPeopleInImage` counts the people in the finished render with a vision call and compares it with `expectedPeople` (the cast's clear faces, or 0 for an empty cast). One over is an invented person: the image is generated once more with the miscount spelled out, and a second miss ships with a warning. The result is recorded as `peopleAudit`.

**Lettering in the brief is caught too.** The no-text rule sits in the hard constraints, but the director can write lettering into its own prompt. One 16 Nov 2026 render turned the *Sublime* back tattoo into "black tattoo-style lettering painted across a bare plaster panel", and the image model drew a slab of blackletter. `findLettering` flags any sentence of the prompt that asks for lettering, calligraphy, inscriptions, graffiti, or similar (sentences that only rule it out are ignored), and it joins the single combined resend. Year in Music covers are exempt because their digits are lettering by design.

**Sleeves likely to be refused are dropped automatically.** The blocklist is for sleeves that spoil the result; sleeves that get the request *refused* are caught by looking at what's in them. The factual summary pass returns a `moderationRisk` for each sleeve: `"none"`, or a short reason when the image shows something a strict image-model safety filter is likely to refuse (explicit nudity, lingerie or revealing clothing worn in a sexualised way, suggestive posing, gore, violence in progress, drug taking, hate symbols, or a child shown nude or harmed). The brief deliberately lists what is *not* a risk - shirtless men, bare shoulders or midriffs, cigarettes, ordinary children, gothic imagery - and says to answer `"none"` when unsure. The first version over-flagged: the 27 Jul to 12 Oct 2026 backfill dropped half of 14 Sep's sleeves and Bowie's *ChangesTwoBowie* for a cigarette, without a single refusal to show for it. `dropModerationRisks` in `scripts/lib/tunes-cover-art-direction.js` removes flagged sleeves before the content ranking, and each attempt renumbers its sleeves so the source numbers still match the order the images are attached in. It never takes a set below the two-sleeve minimum. In that case the sleeves stay and the usual alternate-input retries and fallback backend handle any refusal. The run logs each dropped sleeve with its reason. This was added after ZZ Top's *Greatest Hits* (models in lingerie-style outfits posed around a film camera) sank the first two attempts of the 9 Nov 2026 cover on both GPT Image 2.5 and 2.6. Each refusal had cost a full summary, art-direction, and generation round trip. Matching on the filename couldn't have caught it, because `Greatest-Hits.jpg` is shared by dozens of unrelated albums.

### How Cover Direction Works

1. Ranks album inputs from the week's top albums first.
2. Drops any albums listed in the cover blocklist (`scripts/tunes-cover-blocklist.js`).
3. Uploads the candidate covers to FAL storage as source material (all of them on a normal week; the local colour and text-density score only trims a longer list to `TUNES_COVER_SUMMARY_CANDIDATES`).
4. Uses OpenAI vision to create structured factual summaries for every candidate, then drops any flagged as likely to be refused.
5. Ranks the candidates by content (`contentScore`: visual strength, castable face size, then play rank) and keeps the top 8 (`TUNES_COVER_MAX_INPUTS`).
6. Gives those summaries, an optional preconfigured author hint, and the recent do-not-repeat concepts, media, settings, lighting, and compositions to a separate AI art-director call; no post content is required or read.
7. Appends only the fixed defect/safety constraints to the returned creative prompt and composes the image with the configured multi-reference backend while retaining the original covers as references.
8. Saves the full generated output, the `-small` derivative, and a version-2 `.json` sidecar containing the summaries and creative direction; the weekly flow also appends the run to the history file.

If `OPENAI_API_KEY` is not available, filename-based summaries and a deterministic freeform prompt preserve the generation path, although the result has less source-specific art direction. `FAL_KEY` is required because there is no local image-generation fallback.

### Artist Group Portrait

Alongside the album-cover header there is a second image type: a **literal group portrait of the week's artists**, built from the artist photos already downloaded to `public/assets/YYYY-MM-DD-listened-to-this-week/artists/`. It reuses the same two-stage approach as the cover, but is tuned for real people instead of album art.

**Files**: `scripts/fal-tunes-artists.js` (orchestration) and `scripts/lib/tunes-artist-art-direction.js` (factual summaries, face measurement and castability, strongest-location selection, anchored casting/art direction, normalization, fallbacks, and prompt guardrails).

**Image backend switch:** the portrait uses **Nano Banana 3** (`google/nano-banana-3/edit`) since 8 Dec 2026, following the cover (previously **GPT Image 2.6** since 9 Nov 2026, and GPT Image 2.5 before it). Pick `nano-banana-3`, `gpt-image-2-6`, `gpt-image-2-5`, `nano-banana-pro`, `gpt-image-2`, or `nano-banana` with `settings.artist_portrait_backend` in `scripts/tunes-config.yaml`; an unknown or missing value falls back to `nano-banana-pro`. On a content-policy refusal the generator first retries with a smaller cast, then drops to `settings.artist_portrait_fallback_backend` (env `TUNES_ARTIST_PORTRAIT_FALLBACK_BACKEND`, `none` to disable) rather than failing the whole weekly post - portraits are real-person likenesses, which the GPT backends moderate hardest. When unset it defaults to `nano-banana-pro` while another backend is primary, and is disabled when it would equal the primary. The sidecar's `composeBackend` records whichever backend actually produced the portrait. The backends are generic, reusable modules in `scripts/lib/image-backends/` (`nano-banana-3.js`, `nano-banana-pro.js`, `nano-banana.js`, `gpt-image-2.js`, `gpt-image-2-5.js`, `gpt-image-2-6.js`, plus the `index.js` registry) and all run through FAL with `FAL_KEY`. Nano Banana 3 uses 2K, 16:9 PNG output, safety tolerance 5, `limit_generations: true`, and web/image search disabled by default; override it with `NANO_BANANA_3_MODEL`, `NANO_BANANA_3_FALLBACK_MODEL`, `NANO_BANANA_3_RESOLUTION`, `NANO_BANANA_3_SAFETY_TOLERANCE`, or `NANO_BANANA_3_THINKING_LEVEL`. Nano Banana Pro uses 2K, 16:9 PNG output and safety tolerance 5 by default; override it with `NANO_BANANA_PRO_MODEL`, `NANO_BANANA_PRO_FALLBACK_MODEL`, or `NANO_BANANA_PRO_SAFETY_TOLERANCE`. The other per-backend overrides are `NANO_BANANA_MODEL` / `NANO_BANANA_FALLBACK_MODEL`, `GPT_IMAGE_2_MODEL` / `GPT_IMAGE_2_SIZE` / `GPT_IMAGE_2_QUALITY`, `GPT_IMAGE_2_5_MODEL` / `GPT_IMAGE_2_5_SIZE` / `GPT_IMAGE_2_5_QUALITY`, and `GPT_IMAGE_2_6_MODEL` / `GPT_IMAGE_2_6_SIZE` / `GPT_IMAGE_2_6_QUALITY` / `GPT_IMAGE_2_6_REASONING_EFFORT`.

The flow mirrors the cover pipeline:

- **Casts from a wider pool, minus anyone used recently.** The [artist reuse rule](#artist-reuse-rule) drops artists cast in the last six weeks first, then it uploads the top `settings.artist_portrait_candidates` of what remains (`scripts/tunes-config.yaml`; defaults to 12 when unset, env `TUNES_ARTIST_PORTRAIT_CANDIDATES`) in play-rank order as casting options. A factual vision call records the visible adults, primary subject, facial and physical features, wardrobe, pose, physical setting, setting strength, and original photographic treatment for every candidate without casting or inventing a scene. It also measures the primary adult's face (`faceHeight`, as a fraction of the image height) and locates them in the frame (`subjectBox`).
- The factual pass uses low reasoning effort, strict Structured Outputs, and a 6,000-token output allowance. An incomplete or empty response is retried once with 10,000 tokens; response status, incomplete reasons, and refusals are surfaced in the error instead of being disguised as a JSON parsing failure. Every expected source must have a complete summary.
- A separate art-director call receives those factual summaries, the original candidate photos again, an optional preconfigured hint, and recent do-not-repeat concepts. It selects the photo with the strongest visible physical location as a setting-only reference, then separately selects up to `settings.artist_portrait_inputs` cast sources (set to **6** in config since 15 Nov 2026; code default 4), capped to the number of candidate photos available. The cast only grows past `settings.artist_portrait_min_inputs` (**4**, env `TUNES_ARTIST_PORTRAIT_MIN_INPUTS`) when the week has enough artists who are both off the reuse bench and photographed with a usable face: a week with five gets a cast of five, and a thin week shrinks towards four rather than re-admitting benched artists or tiny faces to fill six places. The location photo does not have to supply a cast member. Behaviour, viewpoint, lens, composition, depth, colour treatment, styling, mood, and final prompt are chosen around that existing location; there is no seeded shoot-style or colour-treatment catalogue.
- **The place and the people are chosen separately.** Until 15 Nov 2026 the location photo also had to supply the first cast member, and the photos with the strongest locations are usually wide shots with tiny faces: the 9 Nov portrait took its lead from an aerial band shot of Ride whose faces were about 2% of the frame, so the image model invented one, and the wide vantage carried over and kept everyone else small too. Now a photo whose primary face is below `MIN_CASTABLE_FACE` (10% of the image height; the vision pass over-reads tiny faces and measured that Ride photo at 5.5% and 8% on separate runs, so the floor sits above both) is marked not castable and can only be the location photo; a thin week tops the pool back up, largest face first, rather than casting short. The location anchor also tells the model to take the place from the photo but not its camera distance.
- **Band members are sent as a crop.** When the cast member shares their photo with other people, or is alone but fills less than 40% of it, the reference sent to the image model is a padded crop of `subjectBox` cut from the original file and enlarged to 1024px, so that face arrives at full size instead of sharing the frame with the rest of the band. The cast member from a multi-person photo is always the summary's primary adult, because that is who the crop shows. Crops smaller than 96px are skipped and the whole photo is sent. The sidecar's `closeUps` records which inputs were cropped and where.
- The cast references are attached to the final image call first, in selection order, followed by the location photo, always whole and always last (`locationReference`). A hard location anchor identifies that last reference as the sole setting authority and says nobody visible in it appears unless separately cast: the generator must recreate its recognisable environment and may only extend what plausibly continues immediately outside the frame. It must not invent, replace, genericise, blend, or relocate the setting. The cast was held at four while whole band photos were being attached, because with more reference faces the model split its attention and likenesses drifted. With every cast member arriving as a large face or a close crop, five- and six-person trials of the 9 Nov week on GPT Image 2.6 kept all likenesses and medium-close framing, so the ceiling is now six. Where a selected source is a band, the factual primary-subject description tells the generator which single adult to feature.
- Candidates are uploaded for analysis scaled to fit inside 1024px (no centre-crop, so heads are not sliced off).
- **One photograph, but the faces are locked.** Two failures on 15 Nov 2026 bracket this. The first six-person trials kept every likeness but looked pasted together: each person arrived carrying their own reference's light and colour cast (Prince still under purple stage light) and nobody shared the scene. Telling the model to give everyone a new pose, expression, and eyeline for a shared activity fixed the collage and lost the people: regenerating 19 Oct to 2 Nov that way drew George Michael and Michael Hutchence laughing over a toast and Kurt Cobain grinning in a huddle, none of them recognisable. It is the same lesson the cover learned - the image model stops drawing a recognisable person the moment it is asked for a new expression. So the hard constraints now open with a **face lock**: each face is copied as photographed, with the same expression, mouth, eyes, and head angle to within a few degrees, and no invented smile, laugh, open mouth, or head tilt. The scene is unified around the locked faces instead: one light (the location's) on everyone, one colour grade, grain, perspective, and depth of field, and bodies placed shoulder to shoulder, overlapping, leaning on each other or the same surface, turned so the gaze each reference already has lands on the camera or another person. The art director is told not to script laughter, toasts, conversation, or anything that needs a face to change, and to choose a moment that suits the faces as photographed. The portrait is always rendered in full natural colour, because a black-and-white location photo (James, 26 Oct) otherwise turned the whole image monochrome.
- The final AI-authored photography prompt receives fixed guardrails: exactly one adult from each attached cast reference and none from the setting reference, an explicit total headcount, every selected person shown exactly once, no reflections/posters/screens/background copies, no extra people, no averaging, beautifying, de-ageing, substituting, merging, or distorting faces, close framing, faithful likenesses, and no grid or montage. Natural source-grounded lettering and logos on clothing, screens, signs, labels, instruments, and props are allowed; added captions, titles, credits, borders, and watermarks are not.
- Every run writes a version-2 `.json` sidecar containing the factual summaries, selection, cast plan, creative direction, scene, `locationSource`, `locationSetting`, `locationEvidence`, `locationReference`, `locationInput`, palette, mood, exact prompt, backend, model, cast `inputs` (the location photo is recorded separately as `locationInput`), `closeUps`, and the reuse-rule audit (`reuseWeeks`, `reuseBlocked`, `reuseRelaxed`). It is mirrored into `src/assets/<week>/` rather than next to the portrait because `public/` deploys verbatim; the weekly flow also appends to `scripts/.tunes-image-history.json`.
- Artist research fails closed by default: a missing `OPENAI_API_KEY`, refusal, or second incomplete/empty response stops portrait generation rather than silently sending placeholder summaries to art direction. Set `TUNES_ARTIST_ALLOW_DEGRADED_SUMMARIES=1` only when an explicit filename-based degraded fallback is preferred.
- Outputs `tunes-artists-YYYY-MM-DD-listened-to-this-week.png` (+ `-small`, 1400×800) into `public/assets/YYYY-MM-DD-listened-to-this-week/` — it is a **body** image referenced by a `/assets/...` public path, unlike the hero cover which lives in `src/assets/`.

**In the post:** the weekly `pnpm run tunes` flow generates the portrait after downloading the artist photos and embeds it in the post body — after the album write-ups and above the Top Artists / Top Albums lists — as a bare full-width `<Img>` (16:9, click-to-zoom, no caption, no heading so it stays out of the table of contents). Generation is **best-effort**: if it fails or no artist photos are available, the post is rendered with no portrait (the `{{artistPortrait}}` placeholder collapses to nothing) rather than failing. The placement seam is the `{{artistPortrait}}` placeholder in `scripts/tunes-template.mdx`, filled by `scripts/lib/blog-post-renderer.js`. The regenerate harness (`--type=artist`) writes to the same `public/assets/{week}/` location, so re-running it refreshes the in-post image.

### Artist Reuse Rule

Casting from play rank alone kept handing the art director the same heavy rotation. Across the 35 weeks of 2026, Tears for Fears and Pink Floyd each fronted five portraits, Crowded House and Tori Amos four apiece, and 18 of 137 cast slots repeated an artist who had already appeared within the previous six weeks.

The reuse rule fixes that at the source: **an artist cast in a portrait is benched for the next six weeks**. The filter runs before the candidate slice, so a benched artist does not even occupy a casting slot, and the art director never sees them.

**Tracking**: `scripts/.tunes-artist-usage.json` maps each week date to the artists actually cast that week. It is **committed** for the same reason as `.tunes-image-history.json` — the weekly GitHub Action runs on a fresh checkout, so a gitignored cache would be empty every run. Unlike that append-only history this is a map keyed by week, so regenerating a week replaces its entry instead of stacking duplicates, and reruns stay idempotent.

```json
{
  "version": 1,
  "weeks": {
    "2026-08-24": ["Save Ferris", "Killing Joke", "Courtney Barnett", "LCD Soundsystem"],
    "2026-08-31": ["The Rolling Stones", "Fleetwood Mac", "XTC", "Led Zeppelin"]
  }
}
```

**The window is date-based**, not "the last N recorded weeks": a gap in the archive should not quietly reach further back in time than six weeks. A week never blocks itself, so regenerating a week is safe. Artists match across the spellings the pipeline uses — `Tears-for-Fears.jpg`, `Tears for Fears`, and `Tears For Fears` are one artist.

**Thin weeks relax the rule rather than failing.** Some weeks have very few artist photos at all (2026-06-08 has two). If fewer than `settings.artist_portrait_min_inputs` artists survive the filter (four; the rule relaxes only to reach that floor, never to fill the full cast of `settings.artist_portrait_inputs`), the pool is topped back up from the benched set, **least recently used first**, until there are enough to cast. Relaxed artists are appended after the unused ones so fresh faces still lead the candidate list, and the run warns:

```
⚠ Only 1 unused artist(s) available; relaxing the rule for the least recently used: Pink Floyd (2026-04-27)
```

Each run's sidecar records `reuseWeeks`, `reuseBlocked` (benched and left out) and `reuseRelaxed` (benched but let back in), so any portrait can be audited after the fact.

**Configuration**: `settings.artist_portrait_reuse_weeks` in `scripts/tunes-config.yaml` (default 6), overridden by `TUNES_ARTIST_REUSE_WEEKS` or `--reuse-weeks=<n>`. Set it to `0` to disable the rule.

**When the record is written**: usage tracking follows the image, not the `--record` flag. Any run that writes the week's real portrait under `public/assets/<week>/` updates the record, including `regenerate-tunes-cover.js --type=artist`; runs sent elsewhere with `--output` and testing-mode runs leave it alone. That way the tracked cast always matches what is actually committed.

**Repairing drift**: if the file gets out of step with the archive — a hand-edit, a merge conflict, a portrait replaced by hand — rebuild it from the committed per-week sidecars, which record the cast that was actually rendered:

```bash
pnpm run rebuild-artist-usage --dry-run   # print what would be written
pnpm run rebuild-artist-usage             # rewrite the file
```

**Auditing**: `pnpm run check-artist-reuse` walks the record and reports any week whose cast repeats an artist inside the window, exiting non-zero if it finds one. Run it after regenerating a stretch of weeks — a violation usually means portraits were regenerated out of date order, which gives a week a stale view of the six before it. Relaxed casts on thin weeks show up here too, so check the week's sidecar `reuseRelaxed` field before treating a hit as a failure.

```bash
pnpm run check-artist-reuse
pnpm run check-artist-reuse --from=2026-01-01 --weeks=4
```

**Regenerating a stretch of weeks**: always go **oldest first, serially**. Each run records its cast, and the next week reads that record; out of order or in parallel, every week sees a stale window and the rule stops holding.

**Alt text follows the cast.** The portrait's `alt` names the artists actually in the picture, not the week's top artists — under this rule those can be different sets, and naming a benched artist would describe exactly the person who was excluded. The weekly generator does this automatically; after regenerating existing weeks, run `pnpm run sync-portrait-alt` to bring their posts back in line.

### Commands

```bash
# Future weekly posts use the cover path automatically
pnpm run tunes

# Regenerate a past week's image without touching its MDX
# (prompts for header vs artist, then the week, when flags are omitted)
node scripts/regenerate-tunes-cover.js

# --week can target any archived Tunes folder; only the interactive picker is
# limited to the 20 most recent weeks

# Regenerate the album-cover header for a specific week
node scripts/regenerate-tunes-cover.js --type=header --week=2026-04-20 --debug

# Give the header art director a one-off steer
node scripts/regenerate-tunes-cover.js --type=header --week=2026-04-20 --hint="lean abstract" --debug

# Regenerate the artist group portrait for a specific week
node scripts/regenerate-tunes-cover.js --type=artist --week=2026-04-20 --debug

# Give the artist art director a one-off steer
node scripts/regenerate-tunes-cover.js --type=artist --week=2026-04-20 --hint="candid backstage" --debug

# Regenerate a portrait ignoring the six-week artist reuse rule
TUNES_ARTIST_REUSE_WEEKS=0 node scripts/regenerate-tunes-cover.js --type=artist --week=2026-04-20 --debug

# Rebuild the artist reuse record from the committed portrait sidecars
pnpm run rebuild-artist-usage --dry-run

# After regenerating portraits, point each post's alt text at the new cast
pnpm run sync-portrait-alt --dry-run
pnpm run sync-portrait-alt

# Testing mode keeps all generated files under output/
pnpm run tunes -- --testing --take=5

# Send a one-off test image somewhere else
node scripts/regenerate-tunes-cover.js --week=2026-04-20 --output=/tmp/tunes-test.png

# Regenerate a Year in Music header (see Year in Music Cover)
node scripts/regenerate-tunes-cover.js --year=2025 --record --debug

# Direct low-level generator usage
node scripts/fal-tunes-cover.js --input=public/assets/2026-04-20-listened-to-this-week/albums --output=/tmp/tunes-cover.png --debug
node scripts/fal-tunes-artists.js --input=public/assets/2026-04-20-listened-to-this-week/artists --output=/tmp/tunes-artists.png --debug
```

The interactive regeneration picker lists the most recent 20 weekly posts.

### Error Handling

- Validates `FAL_KEY` before making image-generation calls.
- Retries incomplete or empty artist-photo research once with a larger output budget, then fails clearly unless `TUNES_ARTIST_ALLOW_DEGRADED_SUMMARIES=1` explicitly enables filename-based fallback summaries.
- Drops sleeves the summary pass flags as likely to be refused (`moderationRisk`) before generating, then retries with alternate album input sets on content-policy failures, then drops to the fallback compose backend (env `TUNES_COVER_FALLBACK_BACKEND` / `settings.cover_fallback_backend`).
- Fails clearly rather than falling back to a local cover compositor.

## Customization

### Configuration File

Edit `scripts/tunes-config.yaml` to customize all aspects of content generation:

```yaml
# General Settings
settings:
  number_of_items: 20              # Number of top items (artists/albums)
  cover_image_min: 1               # Cover image range
  cover_image_max: 23
  classification_cache_days: 90    # How long to cache album classifications
  cover_history_size: 8            # Do-not-repeat concepts fed to the art director
  artist_portrait_candidates: 12   # Artist photos uploaded as casting options
  artist_portrait_inputs: 6        # Most artists featured in the portrait
  artist_portrait_min_inputs: 4    # Size a thin week shrinks towards
  artist_portrait_reuse_weeks: 6   # Weeks an artist is benched for after being cast

# Classification Configuration (for dynamic questions)
classification:
  metadata_patterns:               # Keywords to detect album types
    compilation_keywords: ["greatest hits", "best of", ...]
    live_keywords: ["live", "in concert", "unplugged", ...]
    soundtrack_keywords: ["soundtrack", "ost", ...]
  system_prompt: "..."             # LLM prompt for classification
  instruction: "..."               # Classification instructions

# Dynamic Question Templates
questions:
  base:                            # Questions for ALL albums
    - "What is the recording history and creation process?"
    - "What is the musical style and what makes it distinctive?"
    - "What was the critical and commercial reception?"
    - "What is the lasting legacy and influence?"

  era:                             # Era-specific questions
    "1960s": ["How did this relate to the cultural revolution?", ...]
    "1980s": ["How did synthesizers influence this album?", ...]
    "1990s": ["How did this relate to alternative rock explosion?", ...]
    # ... more decades

  genre:                           # Genre-specific questions
    rock: ["How does the guitar work define the sound?", ...]
    electronic: ["What synthesizers and techniques are notable?", ...]
    jazz: ["What improvisation techniques are evident?", ...]
    # ... 20+ genres

  type:                            # Album type questions
    studio: ["What was the studio environment like?", ...]
    live: ["What makes this live recording significant?", ...]
    compilation: ["What narrative does the track selection create?", ...]

  artist_type:                     # Artist type questions
    solo: ["How does this reflect the artist's personal vision?", ...]
    band: ["How did band dynamics shape the album?", ...]

  significance:                    # Significance questions
    debut: ["How did this debut announce a new voice?", ...]
    landmark: ["Why is this considered a landmark album?", ...]
    cult: ["What makes this a cult favorite?", ...]

# Agent Configuration (replaces hardcoded system prompts)
agent:
  system_prompt: |
    ## Your Role: Music Research Agent
    You are researching: "{album}" by {artist}
    Classification: {genre_primary} / {era_decade}
    ## Research Questions
    {research_questions}
    ...

  voice_guidelines: |
    Write as a knowledgeable friend sharing album insights.
    DO: "Released in 1975, this explores themes of..."
    DON'T: "Sources indicate..." (too academic)

  humaniser_guidelines: |
    UK English only. Avoid AI vocabulary (delve, pivotal, vibrant, testament...),
    inflated significance, promotional language, em dash overuse, rule of three,
    negative parallelisms, vague attribution. Use concrete details and direct language.

  user_message: |
    Research and write about "{album}" by {artist}.
    Focus on: {research_questions}

# Tool Configuration
tools:
  perplexity:
    effort: fast  # fast, low, medium, high, xhigh or ultra
    description: "Searches for music album information..."
    research_prompt: "Research {query}. Focus areas: {focus_areas}"
  exa:
    description: "Searches music journalism sites..."
    domains: [pitchfork.com, allmusic.com, rollingstone.com, ...]

# Title and Summary Prompts
prompts:
  title:
    system: "You are a creative music journalist..."
    instruction: "Create an engaging title for {artists}, {albums}..."
  summary:
    system: "You are a music curator..."
    instruction: "Create a summary for week {week_number}..."

# Fallback Content (when research fails)
fallback:
  section: |
    ## {album} by {artist} 🎵
    ### A Musical Journey 🎶
    ...
```

### Dynamic Question System

The generator now uses a two-phase approach for better content:

1. **Classification Phase**: Each album is classified by:
   - **Genre**: rock, electronic, jazz, pop, hip-hop, metal, folk, etc. (20+ genres)
   - **Era**: 1950s through 2020s with era labels (classic-rock, punk-era, grunge-era, etc.)
   - **Type**: studio, live, compilation, soundtrack, EP, box-set
   - **Artist Type**: solo, band, collaboration, supergroup, various-artists
   - **Significance**: debut, farewell, comeback, concept, landmark, influential, cult

2. **Question Composition**: Based on classification, 6-8 contextual questions are selected:
   - 4 base questions (all albums)
   - Era-specific questions (e.g., "How did it relate to grunge movement?" for 1990s)
   - Genre-specific questions (e.g., "What guitar tones define the sound?" for metal)
   - Type-specific questions (e.g., "What makes this live recording significant?")
   - Significance questions (e.g., "Why is this considered a landmark album?")

**Example**: For "Nevermind" by Nirvana (rock/1990s/studio/band/landmark):
```
1. What is the recording history and creation process?
2. What is the musical style and what makes it distinctive?
3. What was the critical and commercial reception?
4. What is the lasting legacy and influence?
5. How did this album relate to the alternative rock explosion? (era: 1990s)
6. How does the guitar work define the album's sound? (genre: rock)
7. Why is this considered a landmark album? (significance: landmark)
```

### Classification Sources

The classifier uses a hybrid approach:
- **Collection Metadata** (russ.fm): genres, release year, artist biography, release details
- **Album Name Patterns**: detects "Best Of", "Live at", "Soundtrack", etc.
- **Various Artists**: any spelling of the credit (`Various`, `Various Artists`, `VA`, and the `Various Artitsts` typo) sets `artist_type.category` to `various-artists` and reclassifies a `studio` release as a `compilation`
- **LLM Fallback**: when metadata confidence is below 70%

Classifications are cached for 90 days (configurable) since album metadata rarely changes.

### Release Details

Every album section is written with a **Release Details** block describing the exact pressing
in the collection. It is injected into the classification prompt, the agent system prompt and
the agent user message through the `{release_details}` placeholder in `scripts/tunes-config.yaml`.

The block combines the flat fields from `collection.json` (labels, country, formats, genres,
styles, release year, date added) with the per-release JSON behind `json_detailed_release`,
which is the only source of the **tracklist**:

```
- Release: Now That's What I Call An Era Disco 1973 > 1980
- Credited artist: Various
- Labels: Sony Music, EMI
- Country: UK
- Released: 2025-11-07
- Formats: Vinyl, All Media
- Discogs: https://www.discogs.com/release/35690722-...
- Tracklist:
  A1. Chic - Le Freak
  A2. Sister Sledge - We Are Family
```

Behaviour worth knowing:

- **Per-track performers** appear only when the release has them, which in practice means
  compilations. Single-artist releases have an empty per-track `artists` array, so their lines
  are just `A1. Deadwing (9:46)` with no repeated artist name.
- **Tracklists are capped** at 40 tracks or ~2000 characters, then summarised as
  `...and N more tracks`, so a box set cannot swamp the prompt.
- **Best-effort**: if the detail fetch fails the block falls back to the `collection.json`
  fields alone and post generation continues.
- **Cached** in `scripts/.release-cache/` for 30 days (gitignored). Set
  `ENABLE_RELEASE_CACHE=false` to bypass it.

Because this block changed what the writer sees, the research cache key is `-tool-v2` and the
classification cache key is `classification-v2`. Sections and classifications cached under the
old keys are ignored rather than reused.

### Album Research

Perplexity is called through its [Agent API](https://docs.perplexity.ai/docs/agent-api/quickstart.md),
using the `openai` package pointed at `https://api.perplexity.ai/v1`. It replaced the `sonar-pro`
chat model, which Perplexity stopped supporting on 27 September 2026.

- **Effort level**: `tools.perplexity.effort` in `scripts/tunes-config.yaml` picks the model, search
  settings and limits together, so none of those are set separately. `fast` is Perplexity's suggested
  match for `sonar-pro`. Higher levels research more deeply, and cost more and take longer.
- **Failed searches**: when a search fails, whichever provider is in use, the writer is told there are
  no results rather than being handed the error text. The section is still written, and the log names
  the album and the reason. In GitHub Actions this is also a warning on the run's summary page, though
  not in the pull request. Check those sections before publishing.
- **Caching**: finished sections are cached in `scripts/.research-cache/` for 30 days. A section with
  any failed search is not cached, so the next run researches it again. Set
  `ENABLE_SEARCH_CACHE=false` to bypass the cache.

### Compilations and "Various Artists"

Compilations are included in the post, but they are not treated as an artist.

Last.fm scrobbles a compilation's artist as **"Various Artists"** while the collection stores
it as **"Various"**. `lookupAlbumData` in `scripts/lib/text-utils.js` folds every spelling of
the credit onto itself so the release resolves; without that the sleeve, the russ.fm link and
the cover input were all silently lost.

**Last.fm reports compilations two different ways**, depending on how the scrobbled tracks
were tagged:

1. One album row credited `Various Artists`
2. One album row **per track artist**, all sharing the album name with a single play each -
   14 rows for *Empire Records - The Soundtrack*

Shape 2 is the dangerous one: the split-album dominance test in `processAlbumData` can never
merge it (no artist holds 70% of one play each), so without handling it the week would get a
separate written section for every track. `processAlbumData` folds both shapes into a single
`Various Artists` entry with the plays summed.

Folding is deliberately conservative. A row is only folded when the album resolves as a
`Various` release in the collection **and** that row's own artist does not own an album of the
same name. So when a compilation shares its title with a real record - the collection holds both
a Various *Electronic* and *Electronic* by Electronic - the artist's own record is left alone and
only the unmatched rows fold. Titles in the `commonTitles` list (`Greatest Hits`, `Collection`,
and similar) are never folded, and with no collection data available the old behaviour applies.

What a compilation gets:

- A full written section, with the tracklist in its Release Details block, and compilation-specific
  research questions (who shares the sleeve, what the selection captures, how the running order paces)
- Its sleeve downloaded to `public/assets/{week}/albums/`, shown in a **single-image** `<LightGallery>`
- Its sleeve in the source pool for the AI header cover, ranked by plays like any other album
- A `View ... on russ.fm` bullet for the **album** only
- A Top Albums line with the album linked and the artist left as plain text

What it deliberately does not get:

- **No artist image.** `lookupArtistData` returns `null` for any Various credit. The collection's
  `/artist/various/` entry exists but its biography describes an unrelated dubstep duo, so using
  it would put a wrong bio and a placeholder portrait into the post.
- **No entry in the Top Artists list**, and no place in the artist group portrait - there is
  nobody to photograph. This filter is in `scripts/generate-tunes-post.js`; it applies to the
  artists list only, never to `topAlbums`.

A compilation's track artists also appear in the weekly *artist* chart, normally with a single
play each. Those plays belong to the compilation's own section rather than a top-artist slot, so
`processArtistData` subtracts whatever was folded and drops any artist left with nothing. An
artist played on their own account keeps that part of their count and stays in the list - if you
played four tracks from Cracker's own LP and one from the soundtrack, Cracker appears with four
plays. Without this, a quiet week's Top Artists list and portrait cast fill up with one-play
soundtrack names.

Known wrinkle: `scripts/build-tunes-index.js` does not filter the credit, so a `various-artists`
pseudo-artist exists in `src/data/tunes-index.json` and renders a thin `/tunes/artist/various-artists/`
page. Removing it needs its own change, because `src/pages/tunes/album/[album].astro` links every
album to its artist page.

### Humaniser Guidelines

The content generation system prompt includes anti-pattern guidelines based on [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) to produce natural-sounding UK English output. These are defined in the `humaniser_guidelines` field under `agent:` in `scripts/tunes-config.yaml` and injected into the system prompt via the `{humaniser_guidelines}` placeholder.

The guidelines instruct the LLM to:
- Write in **UK English** throughout (colour, favourite, recognise, -ise/-isation endings)
- Avoid AI-overused vocabulary (delve, pivotal, vibrant, testament, showcase, tapestry, landscape, etc.)
- Avoid inflated significance ("serves as a testament to", "setting the stage for", "indelible mark")
- Avoid promotional language ("boasts", "nestled", "breathtaking", "renowned")
- Use simple copulas ("is/are/has") instead of elaborate substitutes ("serves as/stands as/features")
- Avoid superficial `-ing` padding, negative parallelisms, rule of three, em dash overuse
- Use concrete details and specific facts over vague attribution and excessive hedging

Edit the `humaniser_guidelines` field in `scripts/tunes-config.yaml` to adjust these rules.

### Template File

Edit `scripts/tunes-template.mdx` to change the MDX layout:

```mdx
---
title: "{{title}}"
description: "{{description}}"
pubDate: {{pubDate}}
heroImage: "../../assets/{{pubDate}}-listened-to-this-week/tunes-cover-{{pubDate}}-listened-to-this-week.png"
showToc: true
draft: false
tags: []
---

{{albumSections}}

<!-- Customize layout here -->
```

The Tunes contents rail moves heading emojis to the front of each label. Weekly Top Artists and Top Albums labels default to 🎤 and 📀 when the heading has no emoji. Weekly H2s use the same formatting at display time. The source MDX and heading links stay unchanged.

### Available Template Variables

- `{{title}}` - Generated title
- `{{description}}` - Generated summary
- `{{pubDate}}` - Publication date
- `{{coverImage}}` - Random cover number
- `{{albumSections}}` - AI-generated album content with integrated images and links
- `{{weekNumber}}` - Week number
- `{{topArtists}}` - Top artists list with links
- `{{topAlbums}}` - Top albums list with links

**Note**: Album sections automatically include:
- Album cover image (using `<Img>` component) after H2 header
- Artist image (using `<Img>` component) after first H3 subsection
- Links to russ.fm at the bottom of each section

## Troubleshooting

### No images downloading
- Check that `COLLECTION_URL` is correct
- Verify russ.fm collection.json is accessible
- Images are cached locally in `collection.json` for 1 hour
- For older posts, run `pnpm run backfill-tunes-images --dry-run --older` to preview missing local artwork and unresolved collection matches

### AI generation fails
- Ensure either `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is set
- Check API key validity and rate limits
- Web search is optional - without a search key, albums get the generic fallback section

### "searches failed" warning
- The named album was written without all of its research, so check its facts before publishing
- The reason is in the warning: a `401` points to the search provider's API key, a `429` to its rate limit or credit
- Run the generator again once it is fixed - see [Album Research](#album-research)

### Compilation has no sleeve or link
- Confirm the release exists in the collection under the `Various` credit
- `lookupArtistData` returning `null` for a Various credit is deliberate, not a fault - see [Compilations and "Various Artists"](#compilations-and-various-artists)

### Missing album links
- Some albums may not be in your russ.fm collection
- The script uses fuzzy matching - check console output for warnings
- Run `pnpm run backfill-tunes-images --links-only --dry-run` to preview resolvable missing russ.fm links across weekly tunes posts

## GitHub Actions Integration

The script is designed to run via GitHub Actions. Example workflow:

```yaml
name: Generate Weekly Tunes
on:
  schedule:
    - cron: '0 0 * * 1' # Every Monday at midnight
  workflow_dispatch:

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run tunes
        env:
          LASTFM_USER: ${{ secrets.LASTFM_USER }}
          LASTFM_API_KEY: ${{ secrets.LASTFM_API_KEY }}
          COLLECTION_URL: ${{ secrets.COLLECTION_URL }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          TAVILY_API_KEY: ${{ secrets.TAVILY_API_KEY }}
      - uses: stefanzweifel/git-auto-commit-action@v4
        with:
          commit_message: "🎵 Add weekly tunes post"
```

## Year Wrapped Generator

Generate comprehensive year-end "Wrapped" posts inspired by [Spotify Wrapped](https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/), using Last.fm data and AI content generation.

### Quick Start

```bash
# Generate wrapped for current year
pnpm run wrapped

# Generate for specific year
pnpm run wrapped -- --year=2025

# Quick preview (skip AI research)
pnpm run wrapped -- --year=2025 --skip-research

# Debug mode (1 featured album only)
pnpm run wrapped -- --year=2025 --debug

# Use cached Last.fm data (faster for re-runs)
pnpm run wrapped -- --year=2025 --use-cache

# Cover only - no post (e.g. the year in progress)
pnpm run wrapped -- --year=2026 --cover-only
```

`--cover-only` fetches (and caches) the year's Last.fm data, downloads just the top 20 album sleeves to `public/assets/<yyyy>-year-in-music/albums/`, generates `src/assets/<yyyy>-year-in-music/wrapped-cover-<yyyy>.png` (plus `-small` and the `.json` sidecar, recorded under the `wrapped` history type), and stops: no artist images, no research, no MDX. The individual `/tunes/year/<yyyy>/` page picks up the cover via `src/utils/year-in-music.ts` and shows it unlinked until the review exists. The parent directory links to each year with cover art, week counts and review availability. Running the full `pnpm run wrapped` at year end regenerates the cover and replaces the history entry; pass `--use-cache` only if the cached data is already complete for the year.

### Features (Inspired by Spotify Wrapped)

**Statistics Dashboard:**
- Total scrobbles, hours listened, unique artists/albums
- Days of music, average plays per day
- Peak listening month

**Year-End Awards:**
- Artist of the Year with play counts and dominant months
- Album of the Year with detailed statistics
- Top 25 Artists and Top 50 Albums with russ.fm links

**Insights:**
- **Monthly Breakdown**: Visual activity chart showing listening patterns per month
- **Listening Age**: Which decade resonates most, and the average age of the albums (based on the years they first came out)
- **Genre Breakdown**: Top 10 genres from collection metadata with percentages
- **Hidden Gems**: Albums that "overperformed" - high play counts relative to their ranking
- **New Discoveries**: Up to ten albums that first came out in the target year, most played first. They must be in the top 100, or level with the 100th album. Reissues pressed that year don't count.

**Featured Albums (Deep Dives):**
- The first five albums get detailed sections by default
- Same content generation pipeline as weekly posts
- LightGallery integration for album/artist artwork
- Links to russ.fm collection

### Output Structure

```
src/content/tunes/
  2025-year-in-music.mdx          # Main MDX post

public/assets/2025-year-in-music/
  albums/                          # Album artwork
  artists/                         # Artist photos

src/assets/2025-year-in-music/
  wrapped-cover-2025.png          # AI-generated wrapped cover (hero)
  wrapped-cover-2025-small.png    # 1400x800 copy
  wrapped-cover-2025.json         # run sidecar (summaries, direction, year treatment, prompt)
```

### How It Works

1. **Fetch Every Scrobble**: Pages through the individual plays from 1 January to 31 December, in the local time zone
   - Artist, album and monthly counts all come from this one set of plays. An artist's count is their scrobbles. An album's count is the number of different days it was played.
   - Last.fm's weekly charts are not used. They run Sunday to Sunday, so they bring in plays from the neighbouring years, miss the last days of December until that week's chart is published, and can only place a whole week in one month.
   - A page that fails is tried three times. The run stops with an error if any plays are still missing, rather than publishing rankings from a partial year.
   - A year in progress is counted up to the moment of the run.

2. **Calculate Statistics**:
   - Total scrobbles, unique artists/albums
   - Estimated listening hours (3.5 min avg per track)
   - Monthly breakdown with peak/quiet months
   - Quarterly analysis

3. **Generate Insights**: Spotify Wrapped-style calculations
   - Artist/Album of the Year with dominant months
   - Listening Age and New Discoveries from `year_original` in the russ.fm collection. `date_release_year` is the year of the pressing, which can be decades later. If the original year is later than the pressing, the pressing year is used.
   - Hidden Gems using overperformance scoring
   - Genre breakdown from collection metadata

4. **Download Artwork**: Fetches from russ.fm collection
   - Start with 20 album covers for the hero, 12 artist portraits and the images for features, hidden gems and discoveries.
   - For the full rankings, reuse annual files and weekly images from `src/data/tunes-index.json` before fetching missing sleeves or portraits. Album matches include the artist. A missing image leaves a text entry, and a missing collection URL leaves a plain label. No sibling checkout is required.

5. **AI Research**: Uses existing ContentGenerator
   - Same two-phase classification + research pipeline
   - Albums are classified by the year they first came out, not by the pressing in the collection
   - Doubled heading markers are cleaned up, as in weekly posts
   - Search caching for efficiency
   - Fallback sections if research fails

6. **Generate Cover**: Runs the weekly header pipeline in Year in Music mode with the year built into the scene - see [Year in Music Cover](#year-in-music-cover)

7. **Render MDX**: Comprehensive year-end post
   - The annual MDX imports `YearInMusic.astro` inside the usual Tunes article. Each review links to the other published reviews and shows previous chart positions for its winners.
   - Start each H2 with an emoji followed by a nonbreaking space. This keeps the emoji with the first word in the article and “On this page” without adding a leading hyphen to the heading link.
   - The monthly table, genre list and ranked Markdown lists supply the graphs. Select a month to see its count. A comparison is available when the previous review covers the same months. Static SVG files from earlier runs are no longer needed for rendering.
   - The first ten artists and albums are visible initially. Expand each list for the remaining ranks. Hidden gems and new releases pair names, artwork and russ.fm links. Featured albums keep their full text and galleries.

### Architecture

**New Components:**

- `scripts/generate-year-wrapped.js` - Main orchestrator
- `scripts/lib/lastfm-year-client.js` - Extended Last.fm client
  - `getTopArtists(period, limit)` / `getTopAlbums(period, limit)` - Period-based queries
  - `getUserInfo()` - Total scrobbles, registration date
  - `getYearScrobbles(year)` - Every scrobble in the calendar year, or an error if any are missing
  - `countArtists(scrobbles)` / `countAlbums(scrobbles)` - Yearly and monthly counts from those scrobbles
  - `getYearWrappedData(year)` - Comprehensive year-end data
- `scripts/lib/year-stats-calculator.js` - Insights calculator
  - `getBasicStats()` - Total scrobbles, hours, averages
  - `getArtistOfTheYear()` / `getAlbumOfTheYear()` - Top items with analysis
  - `getListeningPatterns()` - Monthly/quarterly breakdown
  - `getListeningAge()` - Decade analysis from original release years
  - `getHiddenGems()` - Overperforming albums
  - `getGenreBreakdown()` - Genre statistics
  - `getNewDiscoveries()` - Albums released in target year
- `scripts/year-wrapped-template.mdx` - MDX template
- `scripts/lib/wrapped-media.js` - annual and weekly artwork lookup, links, ranked lists and album shelves
- `src/components/tunes/YearInMusic.astro` and `ListeningMonths.astro` - review layout and interactive monthly chart
- `src/utils/music-review.ts` - reads earlier rankings and monthly counts from the Tunes collection

**Reused Components:**
- `ContentGenerator` - AI album research
- `ImageHandler` - Image downloads
- `CollectionManager` - russ.fm metadata
- `createFALTunesCover()` (`scripts/fal-tunes-cover.js`) - the weekly header pipeline, called with `year`

### Year in Music Cover

The year cover is the weekly header pipeline run with a `year` option (`createFALTunesCover(..., { year })`), so it inherits everything described in [Cover Image Generation](#cover-image-generation): blocklist, content-ranked input selection from the top 20 downloaded sleeves (trimmed to 14 by the pixel score before the factual summary pass), the photographic-by-default art director, the likeness and reference-map guards, setting-rotation and lighting-repeat rules, the configured backend and fallback, and a `.json` sidecar beside the PNG. It replaced `scripts/wrapped-cover-generator.js`, which had not moved since January 2026: one GPT pass writing a "double-exposure movie poster" prompt from twelve sleeves, Nano Banana at 2K, and the year stamped on as large centred text with a glow.

What the year adds:

- **The year is part of the scene.** `buildYearBlock` tells the art director that the four digits must physically exist in the photographed world - freestanding letters on a hillside, hedge or topiary, mown into a field, painted on a track or car park seen from above, stacked flight cases or vinyl crates, a marquee, a stadium or departure board, a cast shadow, a card stunt in the stands - chosen to fit the world it is building and never over a face. Title overlays, captions, floating 3D type, and glowing graphics are ruled out. The art director names its choice in a `yearTreatment` field (at most ten words).
- **The year leads.** On a weekly cover one or two album motifs lead; here the year is the lead subject and the sleeves are its supporting cast. The first 2025 cover under this pipeline painted the digits on a rooftop floor, where they came out small, foreshortened, and tucked along the bottom edge. The brief now asks for digits spanning at least half the frame width, placed high or centred, read face-on (or from high enough above that a ground treatment reads flat), with the viewpoint chosen for the year first and the art director's prompt opening with it. `buildGenerationPrompt` restates the scale and placement in code.
- **One exception to the no-text rule.** `buildHardConstraints({ year })` swaps the blanket text ban for one that allows exactly those four digits, spelled out, once, and still bans every other word, number, date, logo, and label. `buildGenerationPrompt` also restates the year and its treatment in code, so the digits survive an art-director prompt that buries them.
- **Its own history.** Runs record under the `wrapped` type in `scripts/.tunes-image-history.json` (dated `<year>-12-31`), so concepts, media, lighting, compositions, and year treatments are refused across years without touching the weekly window. Re-recording a year replaces its entry. `pnpm run wrapped` always records; `regenerate-tunes-cover.js --year` opts in with `--record`.

Regenerate an existing year's cover without touching the post:

```bash
node scripts/regenerate-tunes-cover.js --year=2025 --record --debug
```

### Data Caching

The script caches the year's counts to avoid paging through every scrobble again. A cache made before January 2027 holds artist and monthly counts from the weekly charts, so fetch those years afresh:

```bash
# Cache file location
scripts/.year-wrapped-cache-2025.json

# Use cached data (much faster)
pnpm run wrapped -- --year=2025 --use-cache

# Force fresh fetch (delete cache)
rm scripts/.year-wrapped-cache-2025.json
pnpm run wrapped -- --year=2025
```

### Configuration

The year wrapped generator uses the same environment variables as the weekly generator:

```bash
# Required
LASTFM_USER=your-username
LASTFM_API_KEY=your-api-key
COLLECTION_URL=https://www.russ.fm

# AI Provider (choose one)
OPENAI_API_KEY=your-key
# OR
ANTHROPIC_API_KEY=your-key

# Optional: Web search for album research
PERPLEXITY_API_KEY=your-key
# OR
EXA_API_KEY=your-key
# OR
TAVILY_API_KEY=your-key
```

### Customization

**Adjust counts** in `scripts/generate-year-wrapped.js`:

```javascript
const CONFIG = {
  featuredAlbums: 5,         // Albums to get AI deep dives
  topArtistsToShow: 25,      // Top artists in list
  topAlbumsToShow: 50,       // Top albums in list
  hiddenGemsToShow: 6,       // Hidden gems to highlight
  newDiscoveriesToShow: 10   // New releases to show
}
```

Edit section order and copy in `scripts/year-wrapped-template.mdx`. Keep the `year-*` section classes, rank markers and month table columns in sync with `src/utils/music-review.ts` and `src/components/tunes/arrange-review.ts`. Change shared presentation in `src/components/tunes/year-in-music.css` to update past years without regenerating them.

### Troubleshooting

**Script takes too long:**
- Use `--use-cache` to reuse Last.fm data
- Use `--skip-research` to skip AI content generation
- Use `--debug` to process only 1 featured album

**Missing monthly data:**
- Last.fm API may not have complete data for current year
- December data may be incomplete if run before month ends

**No collection metadata:**
- Some albums may not be in russ.fm collection
- Genre/release year data only available for collection items

## Migration from Python

This is a JavaScript port of the original Python/CrewAI implementation. Key changes:

- ✅ CrewAI → LangChain.js
- ✅ Jinja2 → JavaScript template literals
- ✅ Hugo shortcodes → MDX components (LightGallery)
- ✅ `content/tunes/` → `src/content/tunes/`
- ✅ Fuzzy matching with fuzzball (fuzzywuzzy equivalent)
