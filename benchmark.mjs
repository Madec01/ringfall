import { battle, profile, cycle } from './journey.js'
import { move, aim, resolve, card } from './rules.js'
function* plans(s, r = 0) {
  if (r === 3) {
    yield s
    return
  }
  yield* plans(s, r + 1)
  for (const d of [-1, 1]) {
    let q = s
    while ((q = move(q, r, d))) yield* plans(q, r + 1)
  }
}
export function duel(board, v, style = 'mix', seed = 711) {
  let s = battle(profile(), null, v, board, seed),
    stats = { guard: 0, heal: 0, cards: 0, events: 0 }
  if (process.env.TUNE) s.tuning = JSON.parse(process.env.TUNE)
  while (!s.result && s.turn <= 32) {
    let best = -Infinity,
      chosen
    for (let t of [1, 2]) {
      const a = aim(s, t)
      if (!a) continue
      const starts = [a]
      if (style === 'cards')
        for (let id of a.deck.slice(0, 4))
          for (let k of [1, 2, 0]) {
            const q = card(a, id, k)
            if (q) starts.push(q)
          }
      for (const start of starts)
        for (const q of plans(start)) {
          const { next: n, events } = resolve(q),
            [h, x, y] = n.units
          const score =
            h.hp * (style === 'rush' ? 0.18 : style === 'guard' ? 1.5 : 1) -
            x.hp -
            y.hp -
            (x.shield + y.shield) / 4 +
            (style === 'guard' ? (n.riposte || 0) * 0.9 : 0) +
            (n.result === 'Victoire' ? 500 : n.result === 'Défaite' ? -500 : 0)
          if (score > best) {
            best = score
            chosen = { q, n, action: events.find((e) => e.actor === 0)?.action }
          }
        }
    }
    let { q, n, action } = chosen
    stats.guard += Number(action === 'Bouclier')
    stats.heal += Number(action === 'Soin')
    stats.cards += Number(q.used != null)
    stats.events += Number(n.lastEvent?.turn === q.turn)
    cycle(q, n)
    s = n
  }
  return {
    ...stats,
    turn: s.turn,
    hp: s.units[0].hp,
    win: Number(s.result === 'Victoire'),
  }
}
for (const style of process.argv.slice(2)) {
  const results = Array.from({ length: 15 }, (_, i) =>
    duel(Math.floor(i / 3), i % 3, style, 711 + i),
  )
  const sum = (k) => results.reduce((a, x) => a + x[k], 0)
  console.log(
    style,
    JSON.stringify({
      wins: sum('win'),
      turns: +(sum('turn') / 15).toFixed(2),
      hp: +(sum('hp') / 15).toFixed(1),
      guard: sum('guard'),
      heal: sum('heal'),
      cards: sum('cards'),
      events: sum('events'),
    }),
  )
}
