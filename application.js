const $ = (selector) => document.querySelector(selector)
const localFile =
  location.protocol === 'file:' || !document.querySelector('link[rel=manifest]')
const supported =
  !localFile && window.isSecureContext && 'serviceWorker' in navigator
const installed = () =>
  navigator.standalone ||
  matchMedia(
    '(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)',
  ).matches
const publicUrl = 'https://madec01.github.io/ringfall/'
let promptEvent,
  registration,
  checking,
  downloading = false,
  pending = false,
  reloading = false
let message = '',
  installedHere = false
const version = RINGFALL_VERSION

let report,
  installing = false
function paint() {
  report?.(
    pending || downloading || !!checking,
    pending || installing
      ? 'Installation de la mise à jour…'
      : downloading
        ? navigator.serviceWorker.controller
          ? 'Téléchargement de la mise à jour…'
          : 'Téléchargement du jeu hors connexion…'
        : checking
          ? 'Recherche de mises à jour…'
          : !navigator.onLine
            ? 'Mode hors connexion'
            : /impossible|interrompu/.test(message)
              ? 'Mise à jour indisponible · Version ' + version
              : 'Jeu à jour · ' + version,
  )

  const status = $('#updateState')
  if (status)
    status.textContent = pending
      ? 'Nouvelle version prête. Votre partie est enregistrée.'
      : downloading
        ? 'Téléchargement et vérification…'
        : checking
          ? 'Recherche en cours…'
          : message ||
            'Recherche automatique au lancement, au retour et toutes les 15 minutes.'
  const check = $('#updateGame')
  if (check) {
    check.disabled = !pending && !!(checking || downloading)
    check.textContent = pending
      ? 'Mettre à jour maintenant'
      : 'Vérifier les mises à jour'
  }
  for (const button of document.querySelectorAll('[data-install]'))
    button.hidden = installedHere || installed()
  for (const button of document.querySelectorAll('#settings,#prefs'))
    button.classList.toggle('updateReady', pending)
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  promptEvent = event
  paint()
})
window.addEventListener('appinstalled', () => {
  installedHere = true
  promptEvent = null
  paint()
  const label = $('#installState')
  if (label) label.textContent = 'Installation confirmée.'
})
export async function install(modal) {
  if (promptEvent) {
    const event = promptEvent
    promptEvent = null
    try {
      await event.prompt()
      await event.userChoice
      return
    } catch {
      /* The browser may have withdrawn the installation offer. */
    }
  }
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const instructions = apple
    ? 'Dans Safari, touchez <b>Partager</b>, puis <b>Sur l’écran d’accueil</b> et <b>Ajouter</b>.'
    : 'Sur Android, ouvrez le jeu dans Chrome. Dans le menu <b>⋮</b>, choisissez <b>Ajouter à l’écran d’accueil</b> puis <b>Installer</b>. Sur ordinateur, utilisez l’icône d’installation dans la barre d’adresse de Chrome ou Edge.'
  modal(
    'Installer Ringfall',
    `<p>${instructions}</p><p>Si le jeu est déjà installé, ouvrez-le depuis son icône. Dans un navigateur intégré, ouvrez d’abord la page dans votre navigateur habituel.</p><a href="${publicUrl}" target="_blank" rel="noopener">Ouvrir la version en ligne</a>`,
  )
}

function reload() {
  if (reloading) return
  reloading = true
  if ($('#prologue')) {
    try {
      sessionStorage.setItem('rf.update', Date.now())
    } catch {}
  }
  location.reload()
}
export function atMenu() {
  paint()
  if (
    pending &&
    !document.hidden &&
    $('#menu:not([hidden])') &&
    !$('dialog[open],.rf-workshop')
  )
    reload()
}
export function applicationSettings(modal) {
  const panel = $('#appOptions')
  panel.innerHTML = `<h3>Ringfall · ${version}</h3>
 <button data-install id="installGame">Installer le jeu</button><span id="installState"></span>
 ${supported ? '<button id="updateGame">Vérifier les mises à jour</button><p id="updateState" role="status"></p>' : '<p>Les mises à jour nécessitent la <a href="' + publicUrl + '">version en ligne</a>.</p>'}`
  $('#installGame').onclick = () => install(modal)
  if (supported)
    $('#updateGame').onclick = () => (pending ? reload() : check(true))
  paint()
}
function watch(worker) {
  if (!worker) return
  downloading = true
  paint()
  const change = () => {
    installing = ['installed', 'activating'].includes(worker.state)
    paint()
    if (worker.state === 'redundant' || worker.state === 'activated') {
      downloading = false
      message =
        worker.state === 'redundant'
          ? 'Téléchargement interrompu. Réessayez en ligne.'
          : 'Jeu disponible hors connexion.'
      paint()
    }
  }
  worker.addEventListener('statechange', change)
  change()
}
async function check(manual = false) {
  if (!supported || checking || downloading || pending) return
  if (!navigator.onLine) {
    message = 'Hors connexion. Nouvelle tentative au retour du réseau.'
    paint()
    return
  }
  checking = true
  paint()
  try {
    if (manual) {
      // The browser can reuse a recent worker check even after the connection drops.
      const response = await fetch('./sw.js', {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) throw new Error('Serveur inaccessible')
    }
    if (!registration) {
      registration = await navigator.serviceWorker.register('./sw.js', {
        updateViaCache: 'none',
      })
      registration.addEventListener('updatefound', () =>
        watch(registration.installing),
      )
      watch(registration.installing)
    }
    if (!registration.installing && !downloading) {
      await registration.update()
      message = manual
        ? 'Ringfall est à jour.'
        : 'Dernière vérification à ' +
          new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          }) +
          '.'
    }
  } catch {
    message = 'Vérification impossible. Vérifiez la connexion et réessayez.'
  } finally {
    checking = false
    paint()
  }
}
export function startUpdates(notify) {
  if (!supported) return notify?.(false, 'Version locale · ' + version)
  report = notify
  let controlled = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) {
      pending = true
      atMenu()
    }
    controlled = true
  })
  window.addEventListener('online', () => check())
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      atMenu()
      check()
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      atMenu()
      check()
    }
  })
  $('dialog').addEventListener('close', () => {
    if (!reloading) atMenu()
  })
  setInterval(
    () => {
      if (!document.hidden) check()
    },
    15 * 60 * 1000,
  )
  check()
}
