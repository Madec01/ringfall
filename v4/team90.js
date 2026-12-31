import { bonds, bond } from './life93.js'
import {
  line90,
  party,
  active,
  joined,
  recruitable,
  order,
  support,
  look90,
} from './company90.js'
import { openStudio } from './studio81.js'
export function team(w, sound, commit) {
  let id = active(w) || 'maelle'
  const fit = {
    team: true,
    type: party[id].type,
    mount(box, update) {
      box.classList.add('team90')
      box.querySelector('#back81').hidden = true
      box.querySelector('p').remove()
      const nav = document.createElement('nav'),
        body = document.createElement('section')
      box.querySelector('h2').after(nav)
      box.append(body)
      function draw(ask = false) {
        const a = party[id],
          current = active(w) === id,
          member = joined(w, id),
          kit = support(w, id).kit
        nav.innerHTML = Object.entries(party)
          .map(
            ([k, p]) =>
              '<button data-ally="' +
              k +
              '" aria-pressed="' +
              (k === id) +
              '">' +
              (active(w) === k ? '◆ ' : '') +
              p.name +
              '</button>',
          )
          .join('')
        const buy = !w.company90?.[id]?.paid
        body.innerHTML = `<small>${a.role} · ${current ? 'À vos côtés' : member ? 'En réserve' : 'À recruter'}</small>
 <blockquote>« ${line90(w, id)} »</blockquote>
 ${a.kits.map(([name, desc], i) => `<button data-kit="${i}" aria-pressed="${i === kit}" ${!member || i === kit || (i && buy && w.gold < 5) ? 'disabled' : ''}><b>${i === kit ? '✓ ' : ''}${name}${i && buy ? ' · 5 or' : ''}</b><span>${desc}</span></button>`).join('')}
 ${ask ? `<p>Dépenser 5 or pour équiper ${a.name} ?</p><nav><button id="no90">Annuler</button><button class="primary" id="yes90">Acheter</button></nav>` : member || recruitable(w, id) ? `<button class="primary" id="take90">${current ? 'Voyager seul' : (member ? 'Partir avec ' : 'Recruter ') + a.name}</button>` : `<p>${id === 'nox' && w.keyUsed === 2 ? 'Indisponible dans cette aventure.' : a.need}</p>`}
 ${member ? '<small>Affinité ' + bond(w.life93?.friends[id] || {}) + '/3 · ' + bonds[id][3] + ' · Quête au camp</small><br>' : ''}
 <small>${w.gold} or · Un seul allié actif · Relève gratuite</small>`
        function apply(op) {
          if (order(w, id, op)) {
            commit()
            sound.cue(a.voice)
            update(look90(support(w, id)))
            draw()
          }
        }
        nav.querySelectorAll('button').forEach(
          (b) =>
            (b.onclick = () => {
              if (id === b.dataset.ally) return
              id = b.dataset.ally
              fit.type = party[id].type
              update(look90(support(w, id)), true)
              sound.cue(party[id].voice)
              draw()
            }),
        )
        body
          .querySelectorAll('[data-kit]')
          .forEach(
            (b) =>
              (b.onclick = () =>
                +b.dataset.kit && buy ? draw(true) : apply(+b.dataset.kit)),
          )
        if (ask) {
          body.querySelector('#yes90').onclick = () => apply(1)
          body.querySelector('#no90').onclick = () => draw()
        }
        const take = body.querySelector('#take90')
        if (take) take.onclick = () => apply(current ? 'rest' : 'take')
      }
      draw()
    },
  }
  openStudio(look90(support(w, id)), () => {}, fit)
}
