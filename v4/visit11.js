import { modal } from './cards.js'
import { local, offer, accept, places } from './districts11.js'
import { stage } from './stage11.js'
import { remaining, supplies } from './travel76.js'
const digits = ['I', 'II', 'III', 'IV']
export function record11(w) {
  const logs = Object.entries(w.saga?.walks || {})
  return !logs.length
    ? ''
    : '<details class="need10"><summary>Quartiers et souterrains · ' +
        logs.length +
        '/4</summary>' +
        logs
          .map(([key, path]) => {
            const l = places[key]
            return (
              '<p>' +
              l.title +
              ' · ' +
              path.length +
              '/3<br>' +
              path.map((i) => l.rooms[i][2]).join(' › ') +
              '</p>'
            )
          })
          .join('') +
        '</details>'
}
export function explore11(w, opts, sound, commit, back) {
  const l = local(w)
  if (!l) return
  const d = modal(
    '',
    '<h2>' +
      l.title +
      '</h2><div class="stage11"><canvas></canvas>' +
      l.rooms
        .map(
          ([name], i) =>
            '<button data-pin="' +
            i +
            '" aria-label="' +
            name +
            '">' +
            digits[i] +
            '</button>',
        )
        .join('') +
      '</div><div class="meter11"></div><div class="body11"></div>',
    'ashSheet tour11',
  )
  const c = d.querySelector('canvas'),
    pins = [...d.querySelectorAll('[data-pin]')],
    body = d.querySelector('.body11')
  let view
  try {
    view = stage(
      c,
      l,
      w,
      opts.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches,
      pins,
    )
  } catch (e) {
    c.parentNode.hidden = true
    console.warn('Visite en mode texte', e)
  }
  document.body.classList.add('inTour11')
  const cleanup = () => {
    document.body.classList.remove('inTour11')
    view?.dispose()
    view = null
    d.removeEventListener('close', cleanup)
  }
  d.addEventListener('close', cleanup)
  function show(i) {
    const o = offer(w, i)
    const { path } = local(w)
    d.scrollTop = 0
    view?.show(i)
    d.querySelector('.meter11').textContent =
      remaining(w) +
      ' h · ' +
      w.gold +
      ' or · ' +
      w.k97.copper +
      ' cuivre · ' +
      supplies(w) +
      ' vivres'
    pins.forEach((p, j) => {
      p.hidden = !!o
      p.dataset.done = path.includes(j) ? 'yes' : 'no'
      p.dataset.ready = offer(w, j).locked ? 'no' : 'yes'
      p.onclick = () => show(j)
    })
    if (!o) {
      body.innerHTML =
        '<small>' +
        (path.length === 3
          ? 'Parcours terminé · +10 XP'
          : path.length === 0
            ? 'Touchez I pour rencontrer ' + l.guide.split(' · ')[0]
            : path.length === 1
              ? 'Deux voies · Une seule peut être retenue'
              : 'La dernière étape est ouverte') +
        '</small>' +
        l.rooms
          .map(([name], j) => {
            const a = offer(w, j)
            return (
              '<button data-room="' +
              j +
              '" ' +
              (!a.locked ? 'class="open11"' : '') +
              '><b>' +
              digits[j] +
              '</b>' +
              name +
              '<small>' +
              (a.visited
                ? '✓'
                : a.locked
                  ? 'Voir'
                  : a.hours
                    ? '1 h'
                    : 'Libre') +
              '</small></button>'
            )
          })
          .join('') +
        '<button id="leave11">Retour · ' +
        w.cells[w.pos].site.name +
        '</button>'
      body
        .querySelectorAll('[data-room]')
        .forEach((b, j) => (b.onclick = () => show(j)))
      body.querySelector('#leave11').onclick = () => {
        cleanup()
        back()
      }
    } else {
      sound.cue(l.enemy ? 'traveller' : 'merchant')
      body.innerHTML =
        '<h3>' +
        o.name +
        '</h3><small>' +
        l.guide +
        '</small><p>« ' +
        o.line +
        ' »</p><div class="gain11">' +
        (o.visited ? '✓ ' : '') +
        (o.gain || 'Accès aux deux voies') +
        (i === 3 ? ' · 10 XP' : '') +
        '</div>' +
        (o.branch && !o.locked
          ? '<small>Ferme l’autre voie pour cette vie.</small>'
          : '') +
        (o.locked
          ? '<p>' + o.locked + '</p>'
          : '<button class="primary" id="accept11">' +
            o.label +
            (o.hours ? ' · 1 h' : '') +
            (o.night ? ' · −1 PV' : '') +
            '</button>') +
        '<button id="again11">Voir le plan</button>'
      body.querySelector('#again11').onclick = () => show()
      const b = body.querySelector('#accept11')
      if (b)
        b.onclick = () => {
          if (accept(w, i)) {
            commit()
            sound.play('card')
            show()
          }
        }
    }
  }
  show()
}
