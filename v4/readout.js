import { stones98 } from './journey98.js'
import { party } from './company90.js'
import { styleOf } from './techniques.js'
import { cards, resolve } from './engine.js'
import { heroes, spells, affinity } from './magic.js'
import { runes } from './runes.js'
import { recipes } from './reactions.js'
import { sign, modal } from './cards.js'
import { draft } from './tactics.js'
import { glyphs } from './boards.js'
const signed = (n) => (n < 0 ? '−' + Math.abs(n) : '+' + n)

// The engine emits running values before contact and actual changes on each hit.
export function forecastAction(s, target) {
  const terms = []
  let total = 0
  const result = resolve(s, target, (kind, n, delta = false) => {
    if (!Number.isFinite(n)) return
    const change = delta ? n : n - total
    if (change || kind === 'base') terms.push({ kind, value: change })
    total += change
  })
  const action = result.events[0]
  if (action?.power == null) return result
  const victim = s.units[action.target]
  const cast = [s.spell, s.second]
    .filter((id) => id != null)
    .map((id) => spells[id].name)
    .join(' + ')
  const label = {
    base: cards[action.card].name,
    level: 'Niveau de la dalle',
    engrave: s.k97 ? 'Provenance et gravure' : 'Gravure ou surcharge',
    convert: 'Conversion · ' + cast,
    spell: cast || 'Sort',
    class: heroes[s.heroClass ?? 0].name,
    shock: 'Décharge',
    floor: 'Minimum de zéro',
    perk: 'Relique',
    kit: 'Équipement',
    road: 'Talents et préparation',
    ally: party[s.ash?.ally90?.id]?.name,
    weapon: s.crystal ? styleOf(s, 0)[0] : 'Arme',
    ultimate: 'Capacité ultime',
    ring: s.inner
      ? 'Centre · ' + glyphs[s.inner[s.units[0].slot]][0]
      : 'Effet du siège',
    rune: s.k97
      ? 'Runes · ' +
        (s.k97.gems || [])
          .filter((g) => g.on)
          .map((g) => stones98[g.id][0])
          .join(' + ')
      : 'Rune · ' +
        runes[s.core?.id]?.name +
        (s.partner ? ' + ' + runes[s.partner.id].name : ''),
    reaction: recipes[action.reaction]?.name,
    fort: 'Siège fortifié',
    armor: 'Armure',
    shield: 'Garde absorbée',
    limit: 'Dégâts au-delà des PV',
    repeat: 'Deuxième frappe',
    burn: 'Brûlure',
  }
  for (const t of terms)
    t.label =
      t.kind === 'affinity'
        ? t.value > 0
          ? 'Faiblesse · ' + affinity(victim).weak
          : 'Résistance · ' + affinity(victim).strong
        : label[t.kind]
  if (action.reaction === 'leech')
    terms.splice(
      0,
      terms.length,
      { kind: 'reaction', label: label.reaction, value: 3 },
      ...terms.filter((t) =>
        ['shield', 'limit', 'fort', 'armor', 'repeat', 'burn'].includes(t.kind),
      ),
    )
  return {
    ...result,
    breakdown: {
      terms,
      total,
      victim: victim.name,
      hp: victim.hp,
      after: action.units[action.target].hp,
    },
  }
}
const icons = {
  base: 'M4 20L19 5M13 5H19V11M4 14L10 20',
  spell: 'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z',
  shield: 'M4 4L12 2L20 4V10Q20 18 12 22Q4 18 4 10Z',
  affinity: 'M3 12H21M12 3V21M5 12A7 7 0 1 1 19 12A7 7 0 1 1 5 12',
  rune: 'M12 2L20 12L12 22L4 12ZM12 8V16',
  other: 'M3 12L12 3L21 12L12 21Z',
}
const icon = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' +
  (icons[k] || icons.other) +
  '"/></svg>'
export function arithmetic(b) {
  if (!b) return ''
  return (
    '<section class="arithmetic sums"><h3>Votre attaque</h3>' +
    b.terms
      .map(
        (t, i) =>
          '<div><span>' +
          icon(t.kind) +
          t.label +
          '</span><b class="' +
          (t.value < 0 ? 'minus' : '') +
          '">' +
          (i ? signed(t.value) : t.value) +
          '</b></div>',
      )
      .join('') +
    '<div><span>Dégâts sur ' +
    b.victim +
    '</span><b>' +
    b.total +
    '</b></div><p>Après votre action · ' +
    b.hp +
    ' → ' +
    b.after +
    ' PV</p></section>'
  )
}
export function compact(b, show) {
  const terms = b.terms.map((t) => ({ ...t }))
  const k = terms.findIndex((t) => t.kind === 'class' && t.value === -1)
  if (k > 0 && terms[k - 1].kind === 'spell' && terms[k - 1].value > 0) {
    terms[k - 1].value--
    terms.splice(k, 1)
  }
  const detail = show && terms.length > 1 && terms.length <= 4
  return (
    (detail
      ? '<span class="equation">' +
        terms.map((t, i) => (i ? signed(t.value) : t.value)).join(' ') +
        ' =</span>'
      : '') +
    '<b>' +
    b.total +
    ' dégâts</b>'
  )
}
export function compare(run) {
  const state = draft(run)
  const cost = state.jam ? 2 : 1,
    span = Math.floor(state.points / cost)
  const rows = []
  for (let n = -span; n <= span; n++) {
    const s = draft(run, n)
    const { next, events } = resolve(s, run.target)
    let taken = 0,
      inflicted = 0,
      prev = s.units
    for (const event of events) {
      const after = event.units
      taken += Math.max(0, prev[0].hp - after[0].hp)
      for (let i = 1; i < (s.encounter === 3 ? 2 : after.length); i++)
        inflicted += Math.max(
          0,
          prev[i].hp - (after[i].stunned && !prev[i].stunned ? 0 : after[i].hp),
        )
      prev = after
    }
    rows.push({
      n,
      points: s.points,
      card: s.ids[s.units[0].slot],
      state: s,
      inflicted,
      taken,
      hp: next.units[0].hp,
      shield: next.units[0].shield,
      result: next.result,
      paused: events[0]?.paused,
      lost:
        (state.spell != null && s.spell !== state.spell) ||
        (state.second != null && s.second !== state.second),
    })
  }
  return rows
}
export function compareSheet(run, onChoose) {
  const rows = compare(run)
  const rowsHTML = rows
    .map(
      ({
        n,
        card,
        state,
        inflicted,
        taken,
        hp,
        shield,
        paused,
        lost,
        result,
      }) =>
        '<button data-rotate="' +
        n +
        '" ' +
        (n ? '' : 'aria-current="true"') +
        '><strong>' +
        (n ? (n > 0 ? '↻ ' : '↺ ') + Math.abs(n) : 'Actuel') +
        '</strong><span>' +
        (paused ? 'Repos' : sign(card, state)) +
        (lost ? ' *' : '') +
        '</span><b>' +
        inflicted +
        '</b><b>' +
        taken +
        '</b><span>' +
        hp +
        (shield ? ' ◈' + shield : '') +
        '</span>' +
        (result ? '<small>' + result + '</small>' : '') +
        '</button>',
    )
    .join('')
  const d = modal(
    'Comparer la roue',
    '<p>' +
      (rows.length === 1
        ? 'Aucun cran disponible. Annulez une manœuvre pour retrouver des choix.'
        : 'Touchez une ligne pour préparer la rotation. Le tour reste à valider.') +
      '</p><div class="rotationGrid"><div><span>Crans</span><span>Dalle</span><span>Infligés</span><span>Subis</span><span>Vos PV</span></div>' +
      rowsHTML +
      '</div><p>Tour entier · PV perdus par les deux camps. La dernière colonne inclut vos soins et votre garde ◈.</p>' +
      (rows.some((r) => r.lost)
        ? '<p>* Un sort sélectionné devient incompatible.</p>'
        : ''),
    'rotations',
  )
  for (const button of d.querySelectorAll('[data-rotate]'))
    button.onclick = () => {
      d.close()
      onChoose(Number(button.dataset.rotate))
    }
  return d
}
