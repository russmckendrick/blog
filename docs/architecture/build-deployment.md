# Build & Deployment

This project uses [GitHub Actions](https://github.com/features/actions) for CI/CD, handling both the production deployment of the blog and the automated generation of weekly music posts.

## Production Deployment

**Workflow File**: `.github/workflows/deploy.yml`

This workflow handles building the Astro site and deploying it to Cloudflare Workers.

### Triggers
- **Push** to the `main` branch.
- **Pull Request** targeting the `main` branch.
- **Schedule**: Daily at 05:17 UTC (`17 5 * * *`). The reading list is fetched from Instapaper during the build and saving an article there triggers nothing in this repo, so this run is what publishes new articles on days without a push. It also picks up the weekly link preview commit, whose `GITHUB_TOKEN` push doesn't start a deploy.
- **Manual**: Can be triggered manually via `workflow_dispatch`, for example to publish a newly saved article straight away.

The `paths-ignore` filters apply only to pushes and pull requests.

### Process
1.  **Setup**: Check out code, setup PNPM, and setup Node.js v24.
2.  **Dependencies**: Install dependencies using `pnpm install --frozen-lockfile`.
3.  **Audit**: Run `pnpm audit` to check for security vulnerabilities. Any advisory fails the deploy, with one exception: a daily scheduled run only warns if its `pnpm-lock.yaml` matches the last successful `main` deploy, because those dependencies are already live. A push the audit blocked still can't go out on the next scheduled run, and the next push fails until the advisory is dealt with. The only ignored advisories are listed under `auditConfig.ignoreGhsas` in `pnpm-workspace.yaml`. Use that list only for advisories with no patched release that this site can't reach, give each entry a comment, and remove it once a fix ships. Anything with a fix should get a pinned `overrides` entry instead.
4.  **Cache**: Restore `node_modules/.cache`, which holds the rendered OpenGraph cards (`og-images`, ~2.5 GB for ~2,000 cards at roughly a second each to render) plus the small hero-colour and link-preview caches. Restore and save are separate steps (`actions/cache/restore` before the build, `actions/cache/save` with `if: always()` after it) keyed on `og-cache-{os}-{run_id}`: the key never matches exactly, so restore falls through to the newest entry via `restore-keys` and save always writes a fresh one. A single `actions/cache` step keyed on a content hash only saves on a miss, which is how the Takumi migration (which re-salted every card) left CI hitting a stale cache and re-rendering all cards on every deploy - 28 minutes of a 30 minute run. Expect one slow run after any cache-invalidating change; the next run picks up the saved renders.
5.  **Reading list images**: Fetch the reading list and download preview images for new articles (see [Reading List Image Refresh](#reading-list-image-refresh)). Neither step can fail the deploy.
6.  **Build**: Run `pnpm run build` which includes:
    - `prebuild` extracts hero colours, caches LinkPreview images, fetches the reading list and rebuilds the Tunes directories and [weekly video playlists](../guides/tunes-generator.md#watch-the-week). A failed TV catalogue fetch leaves the checked-in playlists in place.
    - `astro build`: Generate static assets and worker script
    - `scripts/generate-llms-markdown.js` (postbuild): Emit per-post markdown twins and `/llms.txt`
7.  **Worker**: `worker/index.js` (entry in `wrangler.jsonc` `main`) serves static assets via the `ASSETS` binding, 301s the apex `russ.cloud` to `www.russ.cloud` (see [seo-implementation.md](seo-implementation.md#canonical-host)), adds `charset=utf-8` to HTML responses, handles `Accept: text/markdown` content negotiation for the Markdown-for-Agents check, and proxies Plausible first-party at `/js/pa.js` and `/api/event` (see [seo-implementation.md](seo-implementation.md#plausible-analytics)). `run_worker_first: true` in `wrangler.jsonc` is what lets it claim those routes ahead of the asset lookup.

    Test the Worker locally with `pnpm run preview:worker` (`astro build && wrangler dev`). `pnpm run dev` and `pnpm run preview` do **not** run the Worker, so the markdown negotiation and the analytics proxy are absent there.
8.  **Deploy**:
    - Uses `cloudflare/wrangler-action`.
    - Deploys to Cloudflare Workers using the API token and Account ID secrets.
9.  **Notification**: If triggered by a PR, it posts a comment with the build summary.

### Secrets Required
- `CLOUDFLARE_API_TOKEN`: Token for authenticating with Cloudflare.
- `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare Account ID.
- `INSTAPAPER_CONSUMER_KEY` / `INSTAPAPER_CONSUMER_SECRET` / `INSTAPAPER_USERNAME` / `INSTAPAPER_PASSWORD`: For fetching the reading list during `prebuild`, in CI as well as locally. If the key, secret or username is missing, the fetch is skipped and a fresh checkout builds with an empty list.

---

## Weekly Tunes Generation

**Workflow File**: `.github/workflows/weekly-tunes.yml`

This workflow automates the creation of the "Weekly Listened To" blog posts by aggregating data from Last.fm and other sources.

### Triggers
- **Schedule**: Mondays at 02:00 UTC (`00 02 * * 1`).
- **Manual**: Can be triggered manually via standard `workflow_dispatch`.

### Process
1.  **Setup**: Check out code, setup PNPM, and setup Node.js v22.
2.  **Cache**: Restore `scripts/.research-cache` to reuse AI research results for albums (saving API costs).
3.  **Generation**:
    - Runs `pnpm run tunes`.
    - Queries Last.fm for the previous week's top albums.
    - Uses Perplexity/Exa/Tavily/OpenAI to fetch album descriptions, genres, and context. A failed search adds a warning to the run's summary page but does not stop the job.
    - Generates a new MDX blog post and refreshes the Tunes index and playlists. Last.fm plays and public YouTube metadata help choose one video per album. Include `src/data/tunes-playlists.json` in the weekly PR.
4.  **Optimization**: Runs `pnpm run optimize` on the generated images for the week.
5.  **Pull Request**:
    - Creates a new branch `weekly-listened-to-blog-post`.
    - Generates a PR summary with stats (artist/album count) and a list of top albums.
    - Opens a PR for review and merging.

### Secrets Required
- `LASTFM_USER` / `LASTFM_API_KEY`: For fetching listening history.
- `OPENAI_API_KEY`: For generating content.
- `PERPLEXITY_API_KEY` / `EXA_API_KEY` / `TAVILY_API_KEY`: For researching album details.
- `FAL_KEY`: For generating or processing images (if applicable).
- `COLLECTION_URL`: (Optional) For linking to a personal collection.

---

## Link Preview Image Refresh

**Workflow File**: `.github/workflows/refresh-link-previews.yml`

This workflow refreshes cached Open Graph images for `<LinkPreview>` components to ensure they stay up to date.

### Triggers
- **Schedule**: Sundays at 06:00 UTC (`0 6 * * 0`).
- **Manual**: Can be triggered manually via `workflow_dispatch` with optional `force` parameter.

### Process
1.  **Setup**: Check out code, setup PNPM, and setup Node.js v22.
2.  **Dependencies**: Install dependencies using `pnpm install --frozen-lockfile`.
3.  **Refresh**:
    - Runs `node scripts/cache-link-preview-images.js --refresh-stale`.
    - Re-downloads OG images older than 7 days.
    - If `force` input is true, re-downloads all images.
4.  **Commit**: If changes detected, commits updated images and manifest to `main`.

### Files Updated
- `public/assets/link-previews/*.jpg` - Cached OG images
- `src/data/link-preview-cache.json` - URL-to-path manifest

### Notes
- Images are committed to the repo, not stored in Actions cache
- This ensures images are always available during builds without network dependency
- Manual trigger with `force: true` re-downloads all images regardless of age

---

## Reading List Image Refresh

Reading list cards use the images and manifest committed to the repo, topped up by the deploy workflow for articles that have none yet.

### During Deploys
Before the build, `deploy.yml` fetches the reading list and runs `cache-reading-images.js --force --limit 10` with a 5 minute limit:
- Committed images are never re-fetched or overwritten.
- Downloaded images aren't committed. They are kept in `node_modules/.cache/reading-previews/`, with their metadata in `node_modules/.cache/reading-image-cache.json`, so later deploys reuse them. If that cache is lost, they are downloaded again.
- The step has no `INSTAPAPER_*` secrets on purpose, so it can't delete 404'd bookmarks.
- An article whose image can't be fetched shows its publisher card. Medium and other protected sites may block GitHub's runners; use the local workflow for those.

### Local Workflow
Optional: use it to fill in images the deploy couldn't fetch, or to commit images permanently.
1.  Fetch latest bookmarks: `node scripts/fetch-reading-list.js`
2.  Cache images: `node scripts/cache-reading-images.js --force` (or `pnpm reading-images`, which runs both steps with `--force --limit 10`)
3.  Commit and push the updated images and cache JSON

### Script Features
- Only processes articles the site shows, using the cutoff date in `src/data/reading-config.json` that `reading-filtered.ts` also reads. The older Instapaper archive is left alone; `--only <url>` can still reach it
- Uses headless Chrome (Puppeteer) for 403s and Cloudflare JS challenges (Medium-affiliated domains and others). It launches Puppeteer's own Chrome if installed, otherwise the system Google Chrome (`channel: 'chrome'`), or `PUPPETEER_EXECUTABLE_PATH`; if none launches it stops trying after the first failure
- Reads `og:image` (and its `secure_url`/`url` variants), falling back to `twitter:image`; relative image paths are resolved against the page URL
- Medium posts that are hard-blocked even in headless Chrome (Cloudflare "Attention Required") fall back to a read-only Medium mirror (Freedium, `https://freedium-mirror.cfd` by default, override with `MEDIUM_MIRROR`) for the title, subtitle and cover-image id; the image itself is downloaded from Medium's CDN (`miro.medium.com`). The mirror renders on demand, so it has a 90s timeout
- Sniffs downloaded bytes with `sharp` rather than trusting `Content-Type` (HTML responses are rejected), and rejects images narrower than 300px — favicons and logos standing in for an og:image — so the card shows the publisher domain and a blue bookmark
- Retries with exponential backoff on 429/5xx errors (non-Medium URLs only)
- Automatically deletes 404'd bookmarks from `reading.json`, and from Instapaper when the `INSTAPAPER_*` variables are set
- Saves cache after each batch so progress survives cancellation
- `--force`: re-fetches entries missing title, description, or image (skips complete ones). An entry that still isn't complete after 3 attempts is given up on (`attempts` and `lastError` are recorded in the manifest)
- `--force --force-really-no-cache`: re-downloads everything from scratch
- `--only <url>`: (re)processes one URL from `reading.json` whatever its cached state
- `--refresh-stale`: re-downloads entries older than 7 days
- `--limit N`: processes the next N URLs that need work under the active mode, newest first (the same check the main loop uses, so it never re-picks complete entries); `--limit 0` is a dry run that lists them without fetching

### Files Updated
- `public/assets/reading-previews/*.jpg` - Cached OG images
- `src/data/reading-image-cache.json` - URL-to-path manifest (includes `localImage`, `originalImage`, `imageType`, `title`, `description`, `imageAlt`, and `fetchedAt` per entry, plus `attempts` and `lastError` on incomplete entries)

### GitHub Workflow (Disabled)
**Workflow File**: `.github/workflows/refresh-reading-images.yml`

The scheduled weekly run has been disabled. The workflow can still be triggered manually via `workflow_dispatch` but is not recommended - it lacks headless Chrome and will produce degraded results for Medium URLs.
