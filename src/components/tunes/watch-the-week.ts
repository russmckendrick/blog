interface Player {
  loadVideoById(id: string): void
  destroy(): void
}

interface YouTube {
  ready(callback: () => void): void
  Player: new (mount: HTMLElement, options: {
    host: string
    playerVars: Record<string, string | number>
    events: {
      onReady(): void
      onStateChange(event: { data: number }): void
      onError(event: { data: number }): void
      onAutoplayBlocked(): void
    }
  }) => Player
}

function loadYouTube(): Promise<YouTube> {
  // Share the API with lite-youtube without replacing its global callbacks.
  const yt = () => (window as Window & { YT?: YouTube }).YT
  return new Promise((resolve, reject) => {
    const ready = () => {
      const api = yt()
      if (api) api.ready(() => resolve(api))
      else reject()
    }
    if (yt()?.ready) return ready()
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onload = ready
    script.onerror = () => reject()
    document.head.append(script)
  })
}

class WatchTheWeek extends HTMLElement {
  private cleanup?: () => void

  connectedCallback() {
    const find = (selector: string) => this.querySelector<HTMLElement>(selector)!
    const stage = find('.stage')
    const video = find('.video')
    const notice = find('.notice')
    const links = Array.from(this.querySelectorAll<HTMLAnchorElement>('a[data-video]'))
    const play = find('.play')
    const skipped = new Set<number>()
    let current = 0
    let player: Player | undefined
    let ready = false
    let started = false
    let tracked = false
    let run = 0
    let timeout: number

    function update(index: number) {
      links[current].removeAttribute('aria-current')
      current = index
      const link = links[index]
      link.setAttribute('aria-current', 'true')
      find('.credit strong').textContent = link.querySelector('strong')!.textContent
      find('.artist').textContent = link.querySelector('small')!.firstChild!.textContent
      find('.album').textContent = ' · ' + link.dataset.album
    }

    const dock = (mini: boolean) => {
      if (mini === this.hasAttribute('data-mini')) return
      stage.style.height = mini ? stage.offsetHeight + 'px' : ''
      this.toggleAttribute('data-mini', mini)
    }

    const observer = new IntersectionObserver(([entry]) => {
      dock(started && !entry.isIntersecting)
    })
    const stop = () => {
      run++
      clearTimeout(timeout)
      observer.disconnect()
      dock(false)
      started = ready = false
      player?.destroy()
      player = undefined
      video.replaceChildren()
      this.removeAttribute('data-active')
      notice.textContent = ''
      update(0)
    }
    const fail = () => {
      stop()
      this.setAttribute('data-failed', '')
      notice.textContent = 'The player is unavailable. Open a song below to watch it on YouTube.'
    }
    const advance = (step: number, wrap: boolean) => {
      for (let n = 1; n <= links.length; n++) {
        const next = current + step * n
        if (!wrap && next >= links.length) break
        const index = (next + links.length) % links.length
        if (!skipped.has(index)) {
          select(index)
          return
        }
      }
      stop()
      notice.textContent = 'End of playlist.'
    }
    const select = async (index: number) => {
      update(index)
      if (this.hasAttribute('data-active')) {
        if (ready) player?.loadVideoById(links[current].dataset.video!)
        return
      }

      this.setAttribute('data-active', '')
      notice.textContent = 'Loading YouTube…'
      const token = ++run
      timeout = window.setTimeout(fail, 15000)
      try {
        const api = await loadYouTube()
        if (run !== token) return
        const mount = document.createElement('div')
        video.append(mount)
        player = new api.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          playerVars: { origin: location.origin, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              if (run !== token) return
              clearTimeout(timeout)
              ready = true
              notice.textContent = ''
              player?.loadVideoById(links[current].dataset.video!)
            },
            onStateChange: ({ data }) => {
              if (run !== token) return
              if (data === 0) advance(1, false)
              if (data !== 1) return
              notice.textContent = ''
              if (!started) {
                started = true
                observer.observe(stage)
              }
              if (!tracked) {
                tracked = true
                window.plausible?.('Video Play', { props: { provider: 'YouTube' } })
              }
            },
            onAutoplayBlocked: () => {
              if (run === token) notice.textContent = 'Press play in the YouTube player to continue.'
            },
            onError: ({ data }) => {
              if (run !== token) return
              if (![2, 5, 100, 101, 150].includes(data)) return fail()
              const link = links[current]
              const { backup, backupTitle } = link.dataset
              if (backup && backupTitle) {
                delete link.dataset.backup
                link.dataset.video = backup
                link.href = 'https://www.youtube.com/watch?v=' + backup
                link.querySelector('strong')!.textContent = backupTitle
                notice.textContent = 'Trying another video from this album.'
                select(current)
                return
              }
              skipped.add(current)
              link.setAttribute('data-skipped', '')
              link.querySelector('small')!.append(' · Open on YouTube ↗')
              if (skipped.size === links.length) return fail()
              notice.textContent = 'Skipping an unavailable video.'
              advance(1, false)
            }
          }
        })
      } catch {
        if (run === token) fail()
      }
    }

    const events = new AbortController()
    this.addEventListener('click', event => {
      const button = (event.target as Element).closest('button, a[data-video]')
      if (!button) return
      if (button.matches('.more')) {
        button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'))
      } else if (this.hasAttribute('data-failed')) {
        return
      } else if (button.matches('.close')) {
        const mini = this.hasAttribute('data-mini')
        stop()
        if (!mini) play.focus({ preventScroll: true })
      } else if (button.matches('.back')) {
        this.scrollIntoView({ block: 'start' })
        find('.close').focus({ preventScroll: true })
      } else if (button.matches('[data-prev]')) {
        advance(-1, true)
      } else if (button.matches('[data-next]')) {
        advance(1, true)
      } else if (button.matches('.play')) {
        select(links.findIndex((_, i) => !skipped.has(i)))
        find('.close').focus({ preventScroll: true })
      } else {
        const index = links.indexOf(button as HTMLAnchorElement)
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || skipped.has(index)) return
        event.preventDefault()
        select(index)
        if (!this.hasAttribute('data-mini')) stage.scrollIntoView({ block: 'nearest' })
      }
    }, { signal: events.signal })
    this.cleanup = () => {
      events.abort()
      stop()
    }
  }

  disconnectedCallback() {
    this.cleanup?.()
  }
}

if (!customElements.get('watch-the-week')) customElements.define('watch-the-week', WatchTheWeek)
