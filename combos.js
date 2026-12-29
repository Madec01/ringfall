import { create, resolve, intent } from './rules.js'
import { weapons } from './data.js'
import { glyphURL } from './wheel.js'

const techniques = [
  [
    'Raz-de-marée',
    'Marteau',
    'Eau',
    'Double',
    'Préparez une décharge en blessant la cible.',
  ],
  [
    'Brise-glace',
    'Marteau',
    'Glace',
    'Double',
    'Sur une cible déjà gelée, la fracture ajoute 7 puis la blessure renouvelle le gel.',
  ],
  [
    'Tempête ardente',
    'Épée',
    'Feu',
    'Zone',
    'La brûlure renforce aussi les dégâts de zone.',
  ],
  [
    'Trait céleste',
    'Arc',
    'Foudre',
    'Percée',
    'Tirez avant les armes de mêlée et traversez la garde.',
  ],
  [
    'Forteresse',
    'Bouclier',
    'Terre',
    'Double',
    'Accumulez 20 de protection et préparez une riposte.',
  ],
  [
    'Lame vampirique',
    'Épée',
    'Ombre',
    'Drain',
    'Volez jusqu’à 5 PV avec une blessure.',
  ],
  [
    'Pluie de givre',
    'Arc',
    'Glace',
    'Zone',
    'La cible blessée gèle. Son allié reçoit 60 % de la puissance.',
  ],
]
export const comboNames = techniques.map((t) => t[0])
export function comboName({ action, element, property }) {
  return (
    techniques.find(
      ([, a, e, p]) => a === action && e === element && p === property,
    )?.[0] || ''
  )
}
const books = [
  {
    Épée: '10 de base. +3 après une autre arme.',
    Marteau: '11 de base. Brise jusqu’à 8 de garde avant la frappe.',
    Arc: '9 de base. Tire après les boucliers et avant la mêlée.',
    Bouclier:
      '10 de garde. Renvoie la moitié des dégâts bloqués, jusqu’à 6 par coup.',
    Soin: 'Rend 11 PV. Deux doses au départ pour le héros.',
    Vide: 'Le combattant passe son tour. Un ennemi gagne +4 s’il attaque au tour suivant.',
  },
  {
    Eau: 'Mouille la cible blessée.',
    Feu: 'Ajoute 2 de puissance aux attaques.',
    Glace: 'Une blessure gèle la cible et réduit son attaque de 3.',
    Terre: 'Ajoute 5 de protection au bouclier.',
    Ombre: 'Une attaque vole jusqu’à 2 PV.',
    Foudre:
      'Sur cible mouillée, ajoute 6 en attaque et frappe son allié pour 5.',
  },
  {
    Simple: 'Conserve la puissance de base.',
    Double: 'Ajoute 50 % de la base, arrondis vers le bas.',
    Percée: 'Ignore la protection de la cible.',
    Zone: 'Transmet 60 % de la puissance à l’autre ennemi, sans réaction secondaire.',
    Drain: 'Une attaque vole jusqu’à 3 PV.',
    Écho: 'Ajoute 8 si vous répétez la même action. La fatigue de l’arme s’applique aussi.',
  },
]
const axis = ['Action', 'Élément', 'Propriété']
const reactions = [
  [
    'Eau',
    'Foudre',
    'Décharge',
    'Blessez avec Eau puis frappez avec Foudre. +6 contre la cible et 5 contre son allié.',
  ],
  [
    'Glace',
    'Marteau',
    'Fracture',
    'Gelez la cible avant le coup de marteau pour ajouter 7 de puissance.',
  ],
  [
    'Bouclier',
    'Épée',
    'Riposte',
    'Après un bouclier, attaquez au tour suivant avec une arme. +8 pour le chevalier, +5 sinon, plus jusqu’à 6 de garde restante.',
  ],
  [
    'Ombre',
    'Drain',
    'Siphon',
    'Associez ces glyphes à une arme. Un seul coup peut rendre 5 PV, sans dépasser les dégâts infligés.',
  ],
]
const display = (v) => (v === 'Double' ? 'Force' : v)
const glyph = (v) => `<img src="${glyphURL(v)}" alt="">`
const modes = ['Neutre', 'Mouillé', 'Gelé', 'Garde 12']
const history = ['Aucun', 'Répétition', 'Riposte']
// Isolated training targets let the combat engine handle all rounding and reactions.
export function simulate(trio, condition = 0, previous = 0) {
  const s = create(0, 0, {}, 0)
  s.seed = 0
  const [hero, target, other] = s.units
  hero.hp = 30
  s.rings[0][target.slot] = s.rings[0][other.slot] = 'Vide'
  trio.forEach((v, i) => (s.rings[i][hero.slot] = v))
  if (condition === 1) target.wet = 1
  if (condition === 2) target.frozen = 1
  if (condition === 3) target.shield = 12
  if (previous === 1) hero.last = trio[0]
  if (previous === 2) {
    hero.last = 'Bouclier'
    s.riposte = 8
  }
  const event = resolve(s).events.find((e) => e.actor === 0)
  const [h, t, o] = event.units
  const effect = weapons[event.action]
    ? target.hp - t.hp + ' dégâts'
    : event.action === 'Bouclier'
      ? h.shield + ' de garde'
      : event.action === 'Soin'
        ? '+' + (h.hp - hero.hp) + ' PV'
        : 'Tour passé'
  return {
    effect,
    detail: event.detail.replaceAll('double', 'force'),
    secondary: other.hp - o.hp,
    technique: comboName(event),
  }
}
export function openCombos(p, s, modal) {
  const known = new Set([...(p.combos || []), ...(s?.combos || [])])
  const current = s && intent(s, 0)
  let values = current
    ? [current.action, current.element, current.property]
    : techniques[0].slice(1, 4)
  let section = 0,
    condition = 0,
    previous = 0,
    book = 0
  modal('Combinaisons', '<div id="combos"></div>')
  const root = document.querySelector('#combos')
  const group = (list, active, attr) =>
    `<div class="cb-tabs">${list.map((name, i) => `<button data-${attr}="${i}" aria-pressed="${active === i}">${name}</button>`).join('')}</div>`
  function draw() {
    const t = simulate(values, condition, previous)
    const entry = techniques.find(([name]) => name === t.technique)
    const chosen = values
      .map(
        (v, i) =>
          `<label><span>${axis[i]}</span>${glyph(v)}<select data-axis="${i}">${Object.keys(
            books[i],
          )
            .map(
              (name) =>
                `<option value="${name}" ${name === v ? 'selected' : ''}>${display(name)}</option>`,
            )
            .join('')}</select></label>`,
      )
      .join('')
    const pages = [
      `<div class="cb-choice">${chosen}</div>
 <div class="cb-result" aria-live="polite">
 ${entry ? `<b>${entry[0]}</b>` : ''}
 <strong>${t.effect}${t.secondary ? ' · ' + t.secondary + ' sur l’allié' : ''}</strong>
 <div>${t.detail}</div>
 ${entry ? '<small>' + entry[4] + '</small>' : ''}
 </div>
 <div class="cb-heading">Cible</div>${group(modes, condition, 'target')}
 <div class="cb-heading">Tour précédent</div>${group(history, previous, 'last')}
 <p>Chevalier à 30 PV · Deux cibles immobiles · Sans coût en PA.${previous === 2 ? ' Riposte avec garde épuisée.' : ''}</p>`,
      `<p>${known.size} / 7 découverts en combat. Touchez une formule pour l’essayer.</p>${techniques.map(([name, a, e, prop], i) => `<button class="cb-row" data-try="${i}"><span>${[a, e, prop].map(glyph).join('')}</span><span><b>${known.has(name) ? '✓ ' : ''}${name}</b><br>${a} · ${e} · ${display(prop)}</span><i>›</i></button>`).join('')}`,
      `<p>Les réactions peuvent se préparer sur deux tours. Les dégâts secondaires ne déclenchent pas de réaction.</p>${reactions.map(([a, b, title, desc]) => `<div class="cb-info"><span>${glyph(a)}${title === 'Siphon' ? '+' : '→'}${glyph(b)}</span><div><b>${title}</b><br>${desc}</div></div>`).join('')}`,
      `${group(axis, book, 'book')}${Object.entries(books[book])
        .map(
          ([v, desc]) =>
            `<div class="cb-info">${glyph(v)}<div><b>${display(v)}</b><br>${desc}</div></div>`,
        )
        .join('')}`,
    ]
    root.innerHTML =
      group(['Essai', 'Combos', 'Réactions', 'Glyphes'], section, 'page') +
      pages[section]
    root.querySelectorAll('select').forEach(
      (el) =>
        (el.onchange = () => {
          values[+el.dataset.axis] = el.value
          draw()
        }),
    )
    root.querySelectorAll('button').forEach(
      (el) =>
        (el.onclick = () => {
          const d = el.dataset
          if ('page' in d) section = +d.page
          if ('book' in d) book = +d.book
          if ('target' in d) condition = +d.target
          if ('last' in d) previous = +d.last
          if ('try' in d) {
            values = techniques[+d.try].slice(1, 4)
            condition = previous = section = 0
          }
          draw()
          if ('page' in d || 'try' in d) root.closest('dialog').scrollTop = 0
        }),
    )
  }
  draw()
}
