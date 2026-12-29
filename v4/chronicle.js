import { art, atlasArt, sign } from './cards.js'
import { cards } from './engine.js'
import { recipes } from './reactions.js'

export function adapt(t, p, choice) {
  t.adaptive = choice ?? true
  t.rating = p.perf || 0
  t.tally = { xp: 0, amber: 0, packs: 0, counts: {}, best: null, casts: 0 }
  return t
}
export function challengeChoice(t) {
  if (!t.tally) return ''
  const hint =
    t.rating >= 2
      ? 'Premier adversaire · 3 de garde au départ. Victoire +2 ambre.'
      : t.rating <= -2
        ? 'Premier tour · 1 PM offert.'
        : 'Départ normal.'
  return (
    '<label class="balance"><input type="checkbox" id="challengeMode" ' +
    (t.adaptive ? 'checked' : '') +
    '> Difficulté adaptative</label><small>Après deux victoires à mi-vie ou plus, garde adverse et prime. Après deux défaites, aide au départ. ' +
    (t.adaptive ? hint : '') +
    '</small>'
  )
}
export function applyDifficulty(s, t) {
  if (!t.adaptive) return
  if (t.rating >= 2) {
    const enemy = s.units[1]
    enemy.shield = (enemy.shield || 0) + 3
    enemy.owner = 1
    s.bounty = 2
  } else if (t.rating <= -2) s.points = Math.min(3, s.points + 1)
}
export function record(data, t, s, next, events, wallet) {
  if (!s.alchemy) return 0
  const p = data.profile,
    tally = t?.tally
  const e = events[0]
  if (e?.actor === 0 && !e.blast) {
    if (e.reaction && recipes[e.reaction]) {
      for (const log of [(p.discoveries ??= {}), tally?.counts])
        if (log) log[e.reaction] = (log[e.reaction] || 0) + 1
    }
    if (tally) {
      tally.casts += Number(s.spell != null) + Number(s.second != null)
      const victim = s.units[e.target]
      if (e.target && victim) {
        const hit = victim.hp - e.units[e.target].hp
        if (hit > (tally.best?.hit || 0))
          tally.best = { hit, card: e.card, victim: victim.name }
      }
    }
  }
  if (!tally || !next.result) return 0
  const won = next.result === 'Victoire'
  const bonus = won ? s.bounty || 0 : 0
  p.amber += bonus
  if (t.adaptive) {
    const u = next.units[0]
    p.perf = t.rating = !won
      ? Math.max(-2, Math.min(0, t.rating) - 1)
      : u.hp * 2 >= u.max
        ? Math.min(2, Math.max(0, t.rating) + 1)
        : 0
  }
  tally.xp += (p.level - wallet.level) * 100 + p.xp - wallet.xp
  tally.amber += p.amber - wallet.amber
  tally.packs += p.packs - wallet.packs
  return bonus
}
export function recap(t, data) {
  const z = t.tally
  if (!z) return ''
  const list = Object.entries(z.counts).map(
    ([id, n]) => recipes[id].name + ' ×' + n,
  )
  return `<section class="epilogue"><div class="finalRing ${data.opts?.reduced ? '' : 'unfold'}">${t.ids.map((id, i) => `<div style="--a:${i * 45}deg" class="${t.marks.includes(id) ? 'marked' : ''}" title="${cards[id].name}">${art(id)}${sign(id, t)}</div>`).join('')}<b>${z.casts}<small> sorts</small></b></div>
 ${z.best ? '<b>Meilleur coup · ' + z.best.hit + ' PV</b><br>' + cards[z.best.card].name + ' sur ' + z.best.victim : ''}
 <p>${list.join(' · ') || 'Aucune synergie déclenchée'}</p><strong>Combats · +${z.xp} XP · +${z.amber} ambre · ${z.packs} coffret(s)</strong></section>`
}
export function recipeGrid(p, only) {
  const log = p.discoveries || {}
  return `<section class="recipes">${only ? '' : '<h3>' + Object.keys(recipes).filter((k) => log[k]).length + ' / ' + Object.keys(recipes).length + ' synergies découvertes</h3><p>Touchez une formule pour apprendre à la réaliser. Seules vos réactions confirmées sont comptées.</p>'}${Object.entries(
    recipes,
  )
    .filter(([id]) => !only || only === id)
    .map(
      ([id, r]) =>
        `<details ${only ? 'open' : ''}><summary>${atlasArt(r.art)}<span><b>${r.name}</b><br>${r.formula}</span><strong>${log[id] ? '×' + log[id] : '◇'}</strong></summary><p>${r.desc}</p><p>${r.tip}</p></details>`,
    )
    .join('')}</section>`
}
