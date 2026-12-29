import { battle } from './journey.js'
import { ringNames, announcement } from './events.js'
import { rings } from './data.js'
export function forge(run, p, screen, back, commit, cost, r = 0, slot = 4) {
  const step = run.step + 1,
    sample = battle(p, { ...run, step }, (run.code + step) % 3)
  const row = sample.rings[r],
    other = (slot + 1) % 8
  const choices = [...new Set(rings[r])]
  const current = row[slot]
  function draw(i, j) {
    forge(run, p, screen, back, commit, cost, i, j)
  }
  screen(
    'Forge des anneaux',
    `<p>Choisissez une modification pour toute l’expédition. ${cost ? cost + ' or.' : 'Gratuit.'} Un ennemi peut profiter de chaque amélioration après rotation.</p>
 <p><b>Prochain combat</b> · ${announcement(sample)}</p>
 <div class="tabs">${ringNames.map((n, i) => `<button data-row="${i}" class="${i === r ? 'chosen' : ''}">${n}</button>`).join('')}</div>
 <div class="roles">${row.map((v, j) => `<button data-sector="${j}" class="${slot === j ? 'chosen' : ''}">${j + 1} · ${v.replace('Double', 'Force')}${sample.marks?.[r][j] ? ' ✦' : ''}<small>${sample.units.find((u) => u.slot === j)?.name || 'Libre'}</small></button>`).join('')}</div>
 <h3>Case ${slot + 1} · ${current.replace('Double', 'Force')}</h3>
 <div class="roles">
 <button id="mark" ${sample.marks?.[r][slot] ? 'disabled' : ''}>Gravure ✦<small>+3 de puissance pour son occupant, hors Vide. Suit la rotation du secteur.</small></button>
 <button id="exchange" ${current === row[other] ? 'disabled' : ''}>Échanger avec ${other + 1}<small>${current.replace('Double', 'Force')} ↔ ${row[other].replace('Double', 'Force')}</small></button>
 <button id="shift" ${run.passives.delay ? 'disabled' : ''}>Engrenage lent<small>Premier événement retardé d’un tour à chaque combat. Ne se cumule pas.</small></button></div>
 <h3>Remplacer le glyphe</h3><div class="roles">${choices
   .filter((v) => v !== current)
   .map(
     (v) =>
       `<button data-rune="${v}">${current.replace('Double', 'Force')} → ${v.replace('Double', 'Force')}</button>`,
   )
   .join('')}</div>`,
    back,
  )
  const listen = (q, fn) =>
    document
      .querySelectorAll(q)
      .forEach((el) => (el.onclick = () => fn(el.dataset)))
  listen('[data-row]', (d) => draw(+d.row, slot))
  listen('[data-sector]', (d) => draw(r, +d.sector))
  listen('#mark', () =>
    commit([r, slot, 'mark'], ringNames[r] + ' ' + (slot + 1) + ' ✦'),
  )
  listen('#exchange', () =>
    commit(
      [r, slot, 'swap'],
      ringNames[r] + ' ' + (slot + 1) + ' ↔ ' + (other + 1),
    ),
  )
  listen('#shift', () => {
    run.passives.delay = 1
    commit(null, 'Engrenage lent')
  })
  listen('[data-rune]', (d) =>
    commit(
      [r, slot, d.rune],
      ringNames[r] +
        ' ' +
        (slot + 1) +
        ' · ' +
        d.rune.replace('Double', 'Force'),
    ),
  )
}
