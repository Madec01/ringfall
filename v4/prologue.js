import { startUpdates } from '../application.js'

export function welcome(sound, opts) {
  const cover = document.querySelector('#prologue')
  const menu = document.querySelector('#menu')
  const phase = document.querySelector('#phase')
  const title = document.querySelector('#prepare')
  const reduced =
    opts.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches
  let resume = false
  try {
    resume = Date.now() - Number(sessionStorage.getItem('rf.update')) < 60000
    sessionStorage.removeItem('rf.update')
  } catch {}
  cover.classList.toggle('reduced', reduced)
  let visible = false,
    busy = true,
    ready = false,
    timer,
    stalled = false
  function refresh() {
    clearTimeout(timer)
    ready = false
    cover.classList.remove('ready')
    title.textContent = 'Le jeu se prépare…'
    cover.setAttribute(
      'aria-label',
      title.textContent + ' ' + phase.textContent,
    )
    if (visible && (!busy || stalled))
      timer = setTimeout(
        () => {
          ready = true
          cover.classList.add('ready')
          title.textContent = 'Appuyez sur l’écran pour entrer'
          cover.setAttribute('aria-label', title.textContent)
        },
        reduced ? 320 : 1150,
      )
  }
  const timeout = setTimeout(() => {
    if (!busy) return
    stalled = true
    phase.textContent = 'Connexion lente · Continuer avec cette version'
    refresh()
  }, 30000)
  cover.onclick = () => {
    if (!ready) return
    clearTimeout(timeout)
    cover.remove()
    menu.inert = false
    sound.place(menu.hidden ? 'lab' : 'menu')
    sound.cue('blade')
  }
  sound.prelude()
  setTimeout(
    () => {
      cover.classList.add('preparing')
      visible = true
      refresh()
    },
    resume ? 0 : reduced ? 750 : 2750,
  )
  startUpdates((waiting, text) => {
    if (!cover.isConnected) return
    if (!waiting) stalled = false
    if (busy === waiting && text === phase.textContent) return
    busy = waiting
    phase.textContent = text
    refresh()
  })
}
