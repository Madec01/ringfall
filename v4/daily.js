import { wheels, create, cards, resolve, maneuver } from './engine.js'

// A short, reproducible challenge. The target is a real winning line found
// without relics, not an assertion that this is the shortest possible win.
function line(start) {
  let s = start
  const path = []
  while (!s.result) {
    let best
    function visit(q, ops) {
      for (let i = 1; i < q.units.length; i++) {
        if (!q.units[i].hp) continue
        const { next } = resolve(q, i)
        const [hero, ...foes] = next.units
        const score =
          (next.result === 'Victoire' ? 1000 : 0) -
          (hero.hp ? 0 : 1000) +
          hero.hp * 0.35 -
          foes.reduce(
            (sum, u) => sum + u.hp + (u.hp ? 4 : 0) + u.shield * 0.25,
            0,
          )
        if (!best || score > best.score) best = { score, next, target: i, ops }
      }
      if (!q.points) return
      for (const n of [-1, 1]) {
        for (const op of [
          { type: 'move', n: (q.units[0].slot + n + 8) % 8 },
          { type: 'turn', n },
        ]) {
          if (
            ops.length &&
            ((ops[0].type === 'turn' && op.type === 'move') ||
              (op.type === 'turn' &&
                ops[0].type === 'turn' &&
                ops[0].n !== n) ||
              (op.type === 'move' && op.n === s.units[0].slot))
          )
            continue
          const t = maneuver(q, op)
          if (t) visit(t, [...ops, op])
        }
      }
    }
    visit(s, [])
    path.push({ ops: best.ops, target: best.target })
    s = best.next
    if (path.length > 6) return null
  }
  return s.result === 'Victoire' ? path : null
}
export function daily(day = Math.floor(Date.now() / 86400000)) {
  let x = Math.imul(day, 2654435761) >>> 0
  const rand = (n) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return Math.floor((n * x) / 4294967296)
  }
  for (let j = 0; j < 20; j++) {
    const ids = wheels[[0, 1, 2, 4, 6, 8, 10, 11, 12, 13][rand(10)]].slice()
    for (let i = 7; i > 0; i--) {
      const k = rand(i + 1)
      ;[ids[k], ids[i]] = [ids[i], ids[k]]
    }
    for (const seat of [1, 7]) {
      if (cards[ids[seat]].kind === 'attack') continue
      const k = ids.findIndex(
        (id, i) => i !== 1 && i !== 7 && cards[id].kind === 'attack',
      )
      ;[ids[k], ids[seat]] = [ids[seat], ids[k]]
    }
    const base = create(ids, 1, x)
    const path = line(base)
    if (path && path.length >= 3 && path.length <= 5) return { day, base, path }
  }
  const base = create([4, 11, 3, 18, 0, 6, 1, 22], 1, 2748932008)
  return { day, base, path: line(base) }
}
