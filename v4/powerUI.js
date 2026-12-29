import { arts, charge } from './valor.js'
import { modal } from './cards.js'
import { resolve, cards } from './engine.js'
import { draft } from './tactics.js'
const $ = (q) => document.querySelector(q)
function preview(s, target, type, current) {
  const plan = draft({ base: s, target, history: [{ type, n: target }] })
  const { next, events } = resolve(plan, target)
  const effect = next.units
    .map((u, i) => {
      const delta = u.hp - current.units[i].hp
      if (!delta || (s.encounter === 3 && i === 2)) return ''
      return (
        (i ? u.name : 'Vous') + ' ' + (delta > 0 ? '+' : '') + delta + ' PV'
      )
    })
    .filter(Boolean)
    .join(' · ')
  const active = events[0]?.ultimate != null
  return {
    active,
    text:
      (type === 'mirror' || s.heroClass === 3
        ? cards[plan.ids[plan.units[0].slot]].name + ' · '
        : '') + (effect || events[0]?.label || 'Aucun changement de PV'),
  }
}
export function paintPower(s, next, events, target, apply, blocked) {
  $('#ultimate')?.remove()
  if (!s.odyssey || !s.magic || s.result) return
  const k = s.heroClass,
    [name, condition, desc, path, ink] = arts[k],
    n = charge(s),
    ready = n === 4
  const mirror = s.passives?.includes('mirror56') && !s.reflected
  const prepared = !!s.unleash
  const fired = events[0]?.ultimate != null || (k === 3 && prepared)
  const button = document.createElement('button')
  button.id = 'ultimate'
  button.className = (ready ? 'lit ' : '') + (prepared ? 'primed' : '')
  button.setAttribute(
    'aria-label',
    name + ' · ' + n + ' sur 4' + (mirror ? ' et Miroir du destin' : ''),
  )
  button.style.setProperty('--ink', ink)
  button.style.setProperty('--arc', n * 90 + 'deg')
  const crest =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>'
  button.innerHTML =
    '<i>' +
    crest +
    '</i><b>' +
    (prepared
      ? fired
        ? 'Activé ✓'
        : 'En attente'
      : ready
        ? 'Ultime'
        : 'Élan ' + n + '/4') +
    '</b>' +
    (mirror ? '<span>◈</span>' : '')
  $('#stage').append(button)
  button.onclick = () => {
    if (blocked()) return
    const q = ready && !prepared ? preview(s, target, 'ultimate', next) : null
    const d = modal(
      '',
      `<section class="powerSheet" style="--ink:${ink}">${crest}<small>${s.units[0].name} · Élan ${n}/4</small><h2>${name}</h2><p>${desc}</p>
 ${ready ? (prepared ? '<p>' + (fired ? 'Préparé. Résolvez le tour pour confirmer.' : 'Cette dalle ne permet pas l’ultime. Changez de dalle ou gardez votre élan.') + '</p>' : q.active ? '<p class="difference">Écart avec l’ultime · ' + q.text + '</p><button class="primary" id="prime">Préparer sans PM</button>' : '<p>Alignez ' + ([1, 2, 4].includes(k) ? 'une attaque' : 'une dalle active') + ' pour préparer ce pouvoir.</p>') : '<p>+1 par tour. ' + condition + ' pour gagner 1 point de plus.</p><p class="difference">Après ce tour · ' + charge(next) + '/4</p>'}
 ${mirror ? '<hr><h3>Miroir du destin</h3><p>Une fois par combat, échangez votre place avec ' + s.units[target].name + '.</p><p class="difference">' + preview(s, target, 'mirror', next).text + '</p><button id="reflect">Échanger les places</button>' : ''}
 <small>Annuler revient sur le dernier geste.</small></section>`,
    )
    for (const [id, type] of [
      ['#prime', 'ultimate'],
      ['#reflect', 'mirror'],
    ])
      if ($(id))
        $(id).onclick = () => {
          d.close()
          apply(type, target)
        }
  }
}
