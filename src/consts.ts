// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = "Russ McKendrick";
// The site's own name — og:site_name and the WebSite schema name, which is
// what Google shows as the site name in results. SITE_TITLE (the author's
// name) stays the <title> suffix and the WebSite alternateName.
export const SITE_NAME = "Russ.Cloud";
export const SITE_LANG = "en-GB";
// The homepage <title> and its sr-only <h1>. The bare site title is only 15
// characters, which reads as a thin, ambiguous SERP entry for the site's most
// linked page; this states the brand and what the site is. It contains
// SITE_TITLE, so BaseLayout leaves it unsuffixed.
export const HOME_TITLE = "Russ.Cloud — The personal blog of Russ McKendrick";
export const SITE_DESCRIPTION =
  "Russ McKendrick's blog on DevOps, AI coding tools, Rust CLIs, macOS and Linux, plus a weekly write-up of the records on his turntable. Writing since 2013.";
export const SITE_LONG_DESCRIPTION =
  "The ramblings of a nerd about random things that interest me.";
export const SITE_KEYWORDS = [
  "Blog",
  "Technical",
  "Automation",
  "DevOps",
  "Cloud",
];

export const AUTHOR_NAME = "Russ McKendrick";
export const AUTHOR_EMAIL = "r@russ.email";
export const AUTHOR_GITHUB = "@russmckendrick";
export const AUTHOR_LOCATION = "Nottingham, UK";
export const AUTHOR_HOMEPAGE = "https://www.russ.cloud/about/";
// Programmatic author hub - Person schema lives here, used for `BlogPosting.author.url`
// in JSON-LD where a stable canonical author entity is preferable to the about page.
export const AUTHOR_PAGE = "https://www.russ.cloud/author/russ-mckendrick/";
export const AUTHOR_SLUG = "russ-mckendrick";

export const SOCIAL_LINKS = [
  { name: "github", url: "https://github.com/russmckendrick" },
  { name: "mastodon", url: "https://social.mckendrick.io/@russ" },
  { name: "twitter", url: "https://twitter.com/russmckendrick/" },
  { name: "linkedin", url: "https://www.linkedin.com/in/russmckendrick/" },
  { name: "amazon", url: "https://www.amazon.com/author/russmckendrick" },
  { name: "docker", url: "https://hub.docker.com/u/russmckendrick/" },
  { name: "instagram", url: "https://www.instagram.com/russmckendrick/" },
  { name: "medium", url: "https://russmckendrick.medium.com/" },
  { name: "instapaper", url: "https://www.instapaper.com/p/russmckendrick" },
  { name: "reddit", url: "https://www.reddit.com/user/russmckendrick/" },
  {
    name: "discogs",
    url: "https://www.discogs.com/user/russmck/collection?header=1",
  },
  { name: "applemusic", url: "https://music.apple.com/profile/russmckendrick" },
  { name: "spotify", url: "https://open.spotify.com/user/russmckendrick" },
  { name: "lastfm", url: "https://www.last.fm/user/RussMckendrick" },
];

// Writing and Tunes start with a lead and six tiles, then show nine tiles per page.
export const HOME_PAGE_SIZE = 7;
export const PAGINATION_PAGE_SIZE = 9;

// About page "Things I've built". Each tile links to the post that introduced
// the project (`post` is the blog collection id); `repo` is the source.
export const PROJECTS = [
  {
    name: "tokenuse",
    tag: "Rust",
    description: "A local-first dashboard for what Claude Code, Codex, Cursor, Copilot and Gemini CLI cost you.",
    post: "2026-07-19-token-use-coach-mode-and-a-week-of-releases",
    repo: "https://github.com/russmckendrick/tokenuse",
  },
  {
    name: "terminal-svg",
    tag: "Rust",
    description: "Pixel-perfect terminal screenshots as SVG, for docs and blog posts.",
    post: "2026-07-12-a-catch-up-terminal-svg-and-token-use-v1",
    repo: "https://github.com/russmckendrick/terminal-svg",
  },
  {
    name: "aicommit",
    tag: "Rust",
    description: "Commit messages, PR drafts and diff reviews from your staged changes.",
    post: "2026-04-11-introducing-ai-commit",
    repo: "https://github.com/russmckendrick/aicommit",
  },
  {
    name: "hostsbutler",
    tag: "Rust",
    description: "A terminal UI for /etc/hosts, so you stop hand-editing it and hoping.",
    post: "2026-04-05-introducing-hosts-butler",
    repo: "https://github.com/russmckendrick/hostsbutler",
  },
  {
    name: "ssl-toolkit",
    tag: "Rust",
    description: "SSL/TLS diagnostics that replaced my ever-growing doc of certificate-checking notes.",
    post: "2026-02-01-introducing-ssl-toolkit",
    repo: "https://github.com/russmckendrick/ssl-toolkit",
  },
  {
    name: "dotfiles",
    tag: "Starship",
    description: "My Starship prompt, with blocks that only appear when they matter.",
    post: "2026-08-09-my-starship-prompt-revisited-making-blocks-vanish-cleanly",
    repo: "https://github.com/russmckendrick/dotfiles",
  },
];

// Primary sections shared by every masthead.
export const MASTHEAD_ITEMS = [
  { name: 'Writing', url: '/', icon: 'ph:pen-nib-duotone' },
  { name: 'Tunes', url: '/tunes/', icon: 'ph:vinyl-record-duotone' },
  { name: 'Tags', url: '/tags/', icon: 'ph:tag-duotone' },
  { name: 'Reading list', url: '/reading/', icon: 'ph:bookmark-simple-duotone' },
  { name: 'Books', url: '/books/', icon: 'ph:books-duotone' },
  { name: 'Archive', url: '/archives/', icon: 'ph:archive-duotone' },
] as const

// Display labels for SOCIAL_LINKS names (footer icon aria-labels/tooltips).
export const SOCIAL_LABELS: Record<string, string> = {
  github: "GitHub",
  mastodon: "Mastodon",
  twitter: "Twitter",
  linkedin: "LinkedIn",
  amazon: "Amazon author page",
  docker: "Docker Hub",
  instagram: "Instagram",
  medium: "Medium",
  instapaper: "Instapaper",
  reddit: "Reddit",
  discogs: "Discogs",
  applemusic: "Apple Music",
  spotify: "Spotify",
  lastfm: "Last.fm",
};

export const EDIT_POST = {
  url: "https://github.com/russmckendrick/blog/blob/main",
  text: "Suggest Changes",
  appendFilePath: true,
};

// Google "preferred sources" deeplink - the same URL Google's own button opens,
// minus their publisher.js. Bare domain rather than www. so it matches what the
// preferences tool lists.
export const PREFERRED_SOURCE = {
  url: "https://www.google.com/preferences/source?q=russ.cloud",
  text: "Follow on Google",
  title: "Add russ.cloud as a preferred source on Google",
};

export const ERROR_404 = {
  title: "Page not found",
  description: "The page you are looking for does not exist",
  heading: "Signal Lost",
  message: "The page you're searching for has vanished into the digital void",
  submessage: "It may have been deleted, moved, or never existed",
  buttonText: "Return Home",
};

export const AI_AUTHOR = {
  name: "AI Generated",
  avatar: "/images/avatars/anon.svg",
  avatarFallback: "/images/avatar-192x192.png",
};

// Tag metadata extracted from Hugo tag index files
// Provides consistent display names, emojis, descriptions, and colors for all tags
// `intro` is an optional 1-2 paragraph block rendered at the top of the tag page
// (purely additive - keep `description` short for meta tags).
export interface TagMetadata {
  title: string;
  description: string;
  colorLight: string;
  colorDark: string;
  intro?: string;
  aliases?: string[]
}

export const TAG_METADATA: Record<string, TagMetadata> = {
  ai: {
    aliases: ['artificial intelligence'],
    title: "AI 🤖",
    description: "All my posts about AI",
    colorLight:
      "bg-purple-50 text-purple-700 inset-ring inset-ring-purple-600/10",
    colorDark:
      "dark:bg-purple-400/10 dark:text-purple-400 dark:inset-ring-purple-400/20",
    intro:
      "AI posts covering local models, image generation, coding assistants, agents, and the practical places these tools fit into an everyday technical workflow. I am more interested in what survives contact with terminals, editors, blogs, and real projects than in the hype cycle around the next shiny demo.",
  },
  ansible: {
    title: "Ansible 👨‍💻",
    description: "All my posts about Ansible",
    colorLight: "bg-red-50 text-red-700 inset-ring inset-ring-red-600/10",
    colorDark:
      "dark:bg-red-400/10 dark:text-red-400 dark:inset-ring-red-400/20",
    intro:
      "Walk-throughs and field notes on Ansible - playbooks, roles, dynamic inventories, and using it to drive provisioning across cloud and on-prem fleets. Most of these posts come from production-shaped problems I hit while writing or reviewing my Ansible books, so they lean towards 'here is what actually worked' rather than greenfield demos.",
  },
  author: {
    title: "Author 📚",
    description: "All the posts about the books I have written.",
    colorLight: "bg-amber-50 text-amber-700 inset-ring inset-ring-amber-600/10",
    colorDark:
      "dark:bg-amber-400/10 dark:text-amber-400 dark:inset-ring-amber-400/20",
    intro:
      "Posts from the author side of things - book announcements, edition updates, preorder notes, release-day write-ups, and the occasional reflection on what it takes to turn a pile of technical notes into something someone else can actually use. Mostly Docker, Kubernetes, Ansible, and infrastructure books, with the odd lesson learned the hard way.",
  },
  automation: {
    title: "Automation 🤖",
    description: "All my posts about Automation",
    colorLight:
      "bg-indigo-50 text-indigo-700 inset-ring inset-ring-indigo-700/10",
    colorDark:
      "dark:bg-indigo-400/10 dark:text-indigo-400 dark:inset-ring-indigo-400/30",
    intro:
      "Automation posts from the long road between shell scripts and fully managed platforms - Puppet, SaltStack, Cobbler, Ansible, Packer, CI/CD, Logic Apps, and the glue that keeps repetitive work from becoming a career. The common thread is simple: make the machine do the boring bit, then check that it did it properly.",
  },
  aws: {
    title: "AWS ☁️",
    description: "All my posts about Amazon Web Services",
    colorLight:
      "bg-orange-50 text-orange-700 inset-ring inset-ring-orange-600/10",
    colorDark:
      "dark:bg-orange-400/10 dark:text-orange-400 dark:inset-ring-orange-400/20",
    intro:
      "AWS posts collected over years of running workloads on Amazon Web Services - EC2, ECS, EKS, IAM, S3, Lambda, networking, and the bits of CDK and CloudFormation that show up alongside them. Expect a mix of hands-on tutorials, deeper architecture notes, and post-mortems where things did not go to plan.",
  },
  azure: {
    title: "Azure ☁️",
    description: "All my posts about Microsoft Azure",
    colorLight: "bg-blue-50 text-blue-700 inset-ring inset-ring-blue-700/10",
    colorDark:
      "dark:bg-blue-400/10 dark:text-blue-400 dark:inset-ring-blue-400/30",
    intro:
      "Microsoft Azure posts spanning AKS, App Service, networking, identity, Bicep and ARM templates, and a fair amount of Terraform-on-Azure. A lot of it lines up with my Azure books - so the focus is on getting useful things running end-to-end rather than feature-by-feature reference reading.",
  },
  blog: {
    title: "Blog 🤷‍♂️",
    description: "Some general Posts",
    colorLight: "bg-gray-50 text-gray-700 inset-ring inset-ring-gray-500/10",
    colorDark:
      "dark:bg-gray-400/10 dark:text-gray-400 dark:inset-ring-gray-400/20",
    intro:
      "Meta posts about this site, the publishing workflow behind it, and the experiments that end up shaping how Russ.Cloud works. Expect migration notes, design changes, background-image rabbit holes, agent-readiness experiments, and the occasional reading-list or housekeeping post that did not fit neatly anywhere else.",
  },
  book: {
    title: "Book 📚",
    description: "All the posts about the books I have written and am reading.",
    colorLight:
      "bg-emerald-50 text-emerald-700 inset-ring inset-ring-emerald-600/20",
    colorDark:
      "dark:bg-emerald-400/10 dark:text-emerald-400 dark:inset-ring-emerald-500/20",
    intro:
      "Book-related posts, mainly around the technical titles I have written or helped into the world - release notes, preorder links, new editions, ebook updates, and the bits of context that do not fit on a publisher page. A small shelf of announcements, process notes, and reminders of what I was working on at the time.",
  },
  cloud: {
    title: "Cloud ⛅️",
    description: "All my posts about various Cloud technologies",
    colorLight: "bg-sky-50 text-sky-700 inset-ring inset-ring-sky-600/10",
    colorDark:
      "dark:bg-sky-400/10 dark:text-sky-400 dark:inset-ring-sky-400/20",
    intro:
      "Cloud posts that sit across providers and eras - AWS, Azure, DigitalOcean, OpenShift, Rancher, hosted Kubernetes, migration jobs, cost control, and the operational habits that follow you from one platform to the next. Less brand loyalty, more notes from keeping useful things running somewhere that is not under the desk.",
  },
  code: {
    title: "Code 🐛",
    description: "All my posts about various bits of code and projects",
    colorLight: "bg-green-50 text-green-700 inset-ring inset-ring-green-600/20",
    colorDark:
      "dark:bg-green-400/10 dark:text-green-400 dark:inset-ring-green-500/20",
    intro:
      "Code posts about small tools, shell functions, Python helpers, AI-assisted experiments, and project write-ups where the interesting bit is how the pieces fit together. These are usually practical notes from building something for myself first, then tidying up the trail enough for someone else to follow.",
  },
  conference: {
    title: "Conference 📢",
    description: "All my posts about attending conferences",
    colorLight:
      "bg-violet-50 text-violet-700 inset-ring inset-ring-violet-600/10",
    colorDark:
      "dark:bg-violet-400/10 dark:text-violet-400 dark:inset-ring-violet-400/20",
    intro:
      "Conference posts and event notes from days spent away from the normal keyboard routine - talks, vendor announcements, hallway conversations, and the ideas that were worth writing down afterwards. These are snapshots of what felt interesting at the time, before the slides and swag disappeared into a folder.",
  },
  containers: {
    title: "Containers 🐳",
    description:
      "All my posts about Containers, which don't necessarily fit into the Docker posts.",
    colorLight: "bg-cyan-50 text-cyan-700 inset-ring inset-ring-cyan-600/10",
    colorDark:
      "dark:bg-cyan-400/10 dark:text-cyan-400 dark:inset-ring-cyan-400/20",
    intro:
      "Container posts that do not sit squarely in the Docker bucket - Podman, Docker Desktop alternatives, immutable infrastructure, local development environments, and the wider ecosystem around packaging and running applications. Useful when the question is about containers as a pattern rather than one specific tool.",
  },
  devops: {
    title: "DevOps 🦾",
    description: "All my posts about DevOps",
    colorLight: "bg-teal-50 text-teal-700 inset-ring inset-ring-teal-600/10",
    colorDark:
      "dark:bg-teal-400/10 dark:text-teal-400 dark:inset-ring-teal-400/20",
    intro:
      "DevOps posts covering the practices and tooling that hold modern software delivery together - pipelines, containers, infrastructure as code, observability, and the cultural side that decides whether any of it actually lands. Drawn from a couple of decades of running and shipping platforms, with the warts.",
  },
  docker: {
    title: "Docker 🐳",
    description: "All my posts about Docker",
    colorLight: "bg-blue-50 text-blue-700 inset-ring inset-ring-blue-700/10",
    colorDark:
      "dark:bg-blue-400/10 dark:text-blue-400 dark:inset-ring-blue-400/30",
    intro:
      "Docker tutorials, image-building patterns, Compose recipes, and the operational details that come with running containers in anger. Several of these posts started life as research for the Docker books I have written, then grew up as the ecosystem changed.",
  },
  github: {
    title: "GitHub 👨‍💻",
    description: "All my posts about GitHub related services and technologies",
    colorLight: "bg-slate-50 text-slate-700 inset-ring inset-ring-slate-600/10",
    colorDark:
      "dark:bg-slate-400/10 dark:text-slate-400 dark:inset-ring-slate-400/20",
    intro:
      "GitHub posts covering the bits around source control, automation, package publishing, container registries, Codespaces, and supply-chain surprises. Some are simple workflow notes, others are reminders that the place where the code lives is also part of the production system.",
  },
  "infrastructure-as-code": {
    title: "Infrastructure as Code 🤖",
    description: "All my posts about Infrastructure as Code",
    colorLight:
      "bg-purple-50 text-purple-700 inset-ring inset-ring-purple-700/10",
    colorDark:
      "dark:bg-purple-400/10 dark:text-purple-400 dark:inset-ring-purple-400/30",
    intro:
      "Infrastructure-as-Code posts - choosing a tool, structuring modules, dealing with state, integrating with CI, and the team patterns that decide whether an IaC effort sticks. Covers Terraform, Bicep, ARM, Pulumi, and Ansible flavours of the same problem.",
  },
  kubernetes: {
    aliases: ['k8s'],
    title: "Kubernetes 🐳",
    description: "All my posts about Kubernetes",
    colorLight: "bg-blue-50 text-blue-700 inset-ring inset-ring-blue-600/10",
    colorDark:
      "dark:bg-blue-400/10 dark:text-blue-400 dark:inset-ring-blue-400/20",
    intro:
      "Kubernetes posts ranging from getting a cluster up the first time to the hard bits - networking, storage, ingress, autoscaling, and the failure modes you only meet at 2am. Mostly grounded in real workloads on AKS, EKS, and self-managed clusters.",
  },
  life: {
    title: "Life 👨‍🏫",
    description: "Some general Posts",
    colorLight: "bg-pink-50 text-pink-700 inset-ring inset-ring-pink-700/10",
    colorDark:
      "dark:bg-pink-400/10 dark:text-pink-400 dark:inset-ring-pink-400/20",
    intro:
      "The personal side of the archive - site updates, music posts, book milestones, day-to-day tools, and the occasional look back at what has changed since the last checkpoint. Still mostly technical around the edges, but with more of the person left in.",
  },
  linux: {
    title: "Linux 🐧",
    description: "All my posts about various Linux technologies",
    colorLight:
      "bg-yellow-50 text-yellow-800 inset-ring inset-ring-yellow-600/20",
    colorDark:
      "dark:bg-yellow-400/10 dark:text-yellow-500 dark:inset-ring-yellow-400/20",
    intro:
      "Linux posts covering distributions, init systems, networking, hardening, packaging, and the small day-to-day tools that make a sysadmin's life less painful. Two-plus decades of running Linux in production, distilled into things I actually use.",
  },
  listened: {
    title: "Listened 🎧",
    description:
      "What did I listen to in a week? For more information, see [here](https://www.russ.fm/)",
    colorLight:
      "bg-fuchsia-50 text-fuchsia-700 inset-ring inset-ring-fuchsia-600/10",
    colorDark:
      "dark:bg-fuchsia-400/10 dark:text-fuchsia-400 dark:inset-ring-fuchsia-400/20",
    intro:
      "Listening posts and music roundups, mostly pulled from the overlap between this site and Russ.fm. The archive leans into weekly listening habits, end-of-year summaries, albums that stuck around, and the little patterns you only notice once the records have been spinning for a while.",
  },
  macos: {
    aliases: ['mac os', 'os x'],
    title: "macOS 🍏",
    description: "All my posts about various macOS technologies",
    colorLight: "bg-gray-50 text-gray-700 inset-ring inset-ring-gray-600/10",
    colorDark:
      "dark:bg-gray-400/10 dark:text-gray-400 dark:inset-ring-gray-400/20",
    intro:
      "macOS posts from using Apple machines as a daily platform for automation, containers, development, music workflows, and local AI experiments. Expect Homebrew, shell setup, Docker and Podman on Macs, Python environments, dotfiles, and the occasional note from rebuilding the toolbox after another OS upgrade.",
  },
  packer: {
    title: "Packer 📦",
    description: "All my posts about Packer",
    colorLight: "bg-amber-50 text-amber-700 inset-ring inset-ring-amber-600/10",
    colorDark:
      "dark:bg-amber-400/10 dark:text-amber-400 dark:inset-ring-amber-400/20",
    intro:
      "Packer posts about baking repeatable machine images, from early Vagrant box workflows through to cloud-ready templates. The theme is the same one that keeps turning up in automation work: build it once, build it the same way again, and make the result easy to hand to the next tool in the chain.",
  },
  podman: {
    title: "Podman 🦭",
    description: "All my posts about Podman",
    colorLight:
      "bg-purple-50 text-purple-700 inset-ring inset-ring-purple-600/10",
    colorDark:
      "dark:bg-purple-400/10 dark:text-purple-400 dark:inset-ring-purple-400/20",
    intro:
      "Podman posts tracking life outside the Docker Desktop default - getting Podman running on macOS, checking how the CLI and Compose-style workflows hold up, and seeing where daemonless containers make day-to-day development simpler or more awkward. Practical notes first, container philosophy second.",
  },
  python: {
    title: "Python 🐍",
    description: "All my posts about Python",
    colorLight:
      "bg-yellow-50 text-yellow-700 inset-ring inset-ring-yellow-600/10",
    colorDark:
      "dark:bg-yellow-400/10 dark:text-yellow-500 dark:inset-ring-yellow-400/20",
    intro:
      "Python posts - automation scripts, small CLIs, glue code that talks to clouds and APIs, and the occasional larger project. Skewed toward operations and platform work rather than data science.",
  },
  security: {
    title: "Security 🔐",
    description: "All my posts about security",
    colorLight: "bg-red-50 text-red-700 inset-ring inset-ring-red-600/10",
    colorDark:
      "dark:bg-red-400/10 dark:text-red-400 dark:inset-ring-red-400/20",
    intro:
      "Practical security posts - hardening, secrets handling, audit trails, network segmentation, and reviewing infrastructure for the obvious mistakes before someone else does. No FUD, no checklists for their own sake.",
  },
  terraform: {
    title: "Terraform 👨‍💻",
    description: "All my posts about Terraform",
    colorLight:
      "bg-violet-50 text-violet-700 inset-ring inset-ring-violet-600/10",
    colorDark:
      "dark:bg-violet-400/10 dark:text-violet-400 dark:inset-ring-violet-400/20",
    intro:
      "Terraform posts on writing modules that survive contact with reality - workspace patterns, remote state, providers across AWS and Azure, drift, and the messy middle of moving an organisation onto infrastructure as code. Heavily informed by writing the Terraform book and reviewing other people's terror-form.",
  },
  tools: {
    title: "Tools 🧰",
    description: "All my posts about various tools",
    colorLight:
      "bg-orange-50 text-orange-700 inset-ring inset-ring-orange-600/10",
    colorDark:
      "dark:bg-orange-400/10 dark:text-orange-400 dark:inset-ring-orange-400/20",
    intro:
      "Tooling posts from the messy, useful layer between idea and shipped thing - editors, command-line utilities, local services, helper apps, developer workflows, and the periodic day-to-day toolbox refresh. These are the notes I wish I had already written when setting something up for the second or third time.",
  },
  vinyl: {
    title: "Vinyl 🎧",
    description: "All my posts about Vinyl records I am listening to",
    colorLight: "bg-rose-50 text-rose-700 inset-ring inset-ring-rose-600/10",
    colorDark:
      "dark:bg-rose-400/10 dark:text-rose-400 dark:inset-ring-rose-400/20",
    intro:
      "Vinyl posts about records, listening habits, album lists, music documentaries, scrobbling, and the small rituals around keeping a collection alive. Some posts are straightforward top-tens or weekly notes; others wander into the tooling I use to connect shelves, turntables, and websites together.",
  },
  web: {
    title: "Web 🌍",
    description: "All my posts about this and other web sites",
    colorLight:
      "bg-emerald-50 text-emerald-700 inset-ring inset-ring-emerald-600/10",
    colorDark:
      "dark:bg-emerald-400/10 dark:text-emerald-400 dark:inset-ring-emerald-400/20",
    intro:
      "Web posts about running, tuning, and occasionally rebuilding sites - NGINX, performance, hosting decisions, publishing workflows, and the little operational details that sit between a page rendering locally and a site behaving properly in public. Usually practical, occasionally nostalgic.",
  },
  yearend: {
    title: "Year End 🎉",
    description: "All the posts about my year in listening to vinyl",
    colorLight: "bg-rose-50 text-rose-700 inset-ring inset-ring-rose-600/10",
    colorDark:
      "dark:bg-rose-400/10 dark:text-rose-400 dark:inset-ring-rose-400/20",
    intro:
      "Year-end music posts collecting the albums, artists, and listening stats that shaped each December look back. These are part diary, part record-shelf audit: what got played, what kept resurfacing, and which albums earned a place in the annual list.",
  },
};

// Avatars to exclude from random selection (e.g., special purpose avatars)
// Add any avatar filenames here that you don't want to appear in random selection
export const EXCLUDED_AVATARS = [
  "anon.svg",
  "glitch.svg",
  "ai.svg",
  "jobs.svg",
  "arms-folded-02.svg",
  "dark-mode.svg",
  "hipster.svg",
  "matrix.svg",
  "laptop-01.svg",
  "noir.svg",
  "record-02.svg",
];

// Topic pages use the primary portrait. Each post tag contributes one
// byline option, using the first matching title variant when available.
type TagAvatars = {
  primary: string
  variants?: [topic: RegExp, portrait: string][]
}

export const TAG_AVATAR_MAP: Record<string, TagAvatars> = {
  ai: {
    primary: 'ai',
    variants: [
      [/doom|gaming/i, 'pixil'],
      [/vinyl|album cover/i, 'record-03'],
      [/cost|tokens?/i, 'nerd'],
      [/memory|model|llm|flux|context/i, 'ai-02'],
      [/blog|workflows?|n8n/i, 'ai-coffee']
    ]
  },
  ansible: {
    primary: 'ansible',
    variants: [[/network|vnet/i, 'network-02'], [/quirk|troubleshoot/i, 'arms-folded-02']]
  },
  author: { primary: 'book' },
  automation: { primary: 'devops', variants: [[/security/i, 'hoodie-up']] },
  aws: { primary: 'cloud', variants: [[/summit|conference/i, 'pass']] },
  azure: {
    primary: 'azure',
    variants: [
      [/deploy/i, '3am'],
      [/firewall|network/i, 'network'],
      [/kql|analytics/i, 'data'],
      [/money|cost/i, 'suit'],
      [/recover|delete/i, 'arms-folded']
    ]
  },
  blog: {
    primary: 'coffee-02',
    variants: [[/year|anniversary/i, 'avatar'], [/release|launch/i, 'thumbs-up']]
  },
  book: { primary: 'book', variants: [[/offer|off today|sale/i, 'thumbs-up']] },
  cloud: { primary: 'cloud', variants: [[/tools/i, 'cables']] },
  code: {
    primary: 'terminal',
    variants: [[/hacker|security/i, 'noir'], [/documentation/i, 'tablet'], [/logging/i, 'data']]
  },
  conference: { primary: 'speaker' },
  containers: { primary: 'docker' },
  devops: { primary: 'devops', variants: [[/deploy|release/i, '3am']] },
  docker: {
    primary: 'docker',
    variants: [
      [/network|load balanc/i, 'network'],
      [/connect|prox(y|ies)/i, 'network-02'],
      [/deploy/i, '3am'],
      [/monitoring|beats/i, 'data'],
      [/bootcamp|conference/i, 'pass'],
      [/github/i, 'github'],
      [/unix|shell/i, 'matrix']
    ]
  },
  github: { primary: 'github' },
  'infrastructure-as-code': { primary: 'founder' },
  kubernetes: { primary: 'docker', variants: [[/cluster|managed/i, 'cloud']] },
  life: {
    primary: 'watch',
    variants: [
      [/documentar|rush/i, 'band-01'],
      [/pink floyd|top 20/i, 'band-03'],
      [/motörhead|top ten/i, 'band-04'],
      [/ipod|playlist/i, 'band-05'],
      [/headphones/i, 'headphones'],
      [/hi-fi/i, 'hipster'],
      [/deck|turntable/i, 'record-01'],
      [/behind the scenes|background/i, 'snug'],
      [/walk|travel/i, 'phone'],
      [/book/i, 'book']
    ]
  },
  linux: {
    primary: 'linux',
    variants: [
      [/kernel/i, 'dark-mode'],
      [/fail2ban|falco/i, 'hacker'],
      [/sysdig/i, 'data'],
      [/jenkins/i, 'devops'],
      [/operating system/i, 'arms-to-side']
    ]
  },
  listened: { primary: 'headphones', variants: [[/playlist/i, 'band-05']] },
  macos: {
    primary: 'laptop-02',
    variants: [
      [/bug|error/i, 'glitch'],
      [/desktop|wallpaper/i, 'jobs'],
      [/zsh|dotfiles/i, 'keyboard'],
      [/starship|prompt/i, 'dark-mode'],
      [/python/i, 'python'],
      [/install|upgrade/i, 'laptop-01'],
      [/backup/i, 'coffee']
    ]
  },
  packer: { primary: 'hoodie-down' },
  podman: { primary: 'docker' },
  python: { primary: 'python' },
  security: { primary: 'hacker', variants: [[/privacy|secrets?|anonymous/i, 'anon']] },
  terraform: {
    primary: 'terminal',
    variants: [[/quirk|problem/i, 'thumbs-down'], [/pipeline/i, 'devops']]
  },
  tools: {
    primary: 'cables',
    variants: [
      [/pixel|terminal-svg/i, 'pixil'],
      [/on-device/i, 'phone'],
      [/apple|native/i, 'jobs'],
      [/token/i, 'data'],
      [/ssl|certificate/i, 'hoodie-up'],
      [/git/i, 'github'],
      [/packer/i, 'hoodie-down'],
      [/ai commit/i, 'ai-coffee']
    ]
  },
  vinyl: {
    primary: 'record-01',
    variants: [
      [/zeppelin|ones .*twos/i, 'record-02'],
      [/metallica|top ten/i, 'band-02'],
      [/shop|digging/i, 'record-03'],
      [/roundup|top 20/i, 'headphones-off']
    ]
  },
  web: { primary: 'keyboard', variants: [[/reading/i, 'tablet']] },
  yearend: { primary: 'headphones-off' }
}

// Cloudflare Image Transformation Presets
// Single source of truth for all image quality and size settings
export const CF_IMAGE_PRESETS = {
  // Default quality for all images
  default: {
    quality: 60,
  },

  // Hero images for blog posts
  hero: {
    quality: 60,
    format: "avif" as const,
    fit: "cover" as const,
    widths: [640, 720, 1024, 1536, 2048],
  },

  // PostCard thumbnails (vertical layout, priority/high quality for LCP)
  thumbnailPriority: {
    quality: 28,
    format: "avif" as const,
    fit: "cover" as const,
    // Add 320 (small/low-DPR phones) and 1000 so high-DPR mobile (Lighthouse DPR 2.625)
    // picks 1000w instead of 1200w (~31% fewer pixels); keep 1200 for retina desktop.
    widths: [320, 480, 640, 800, 1000, 1200],
  },

  // PostCard thumbnails (vertical layout)
  thumbnail: {
    quality: 25,
    format: "avif" as const,
    fit: "cover" as const,
    widths: [256, 320, 400, 600, 800, 1200], // Mobile-first: smaller widths
  },

  // Square album sleeves and round artist portraits
  tunesDirectory: {
    quality: 30,
    format: "avif" as const,
    fit: "cover" as const,
    widths: [160, 240, 320, 400, 480, 640],
  },

  // Gallery/lightbox images (high quality)
  gallery: {
    quality: 60,
    format: "avif" as const,
    fit: "scale-down" as const,
    // 640/720 cover the ~680px prose column on 1x/1.75x-DPR phones;
    // larger steps serve retina desktop and the lightbox srcset
    widths: [640, 720, 1024, 1536, 2048, 2560],
  },

  // Avatar images
  avatar: {
    quality: 60,
    format: "auto" as const,
    fit: "cover" as const,
    widths: [40, 48, 80, 96, 160, 192],
  },

  // LQIP (Low Quality Image Placeholder) - tiny blurred preview
  lqip: {
    quality: 20,
    width: 32,
    format: "avif" as const,
    fit: "cover" as const,
  },

  // Link preview OG images
  linkPreview: {
    quality: 60,
    format: "avif" as const,
    fit: "cover" as const,
    widths: [300, 600, 800, 1200],
  },

  // Favicon fallback for link previews
  favicon: {
    quality: 85,
    format: "auto" as const,
    fit: "contain" as const,
    widths: [64, 96, 128],
  },
};
