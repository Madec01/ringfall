import { usable } from './magic.js'
import { resolve, maneuver, wheels, wheelNames, cards } from './engine.js'
import { startTrip, embark, conclude, service } from './expedition.js'
import { pathToFileURL } from 'node:url'
export function pick(s, style = 'balance') {
  let best
  const tried = new Set()
  function visit(q, ops) {
    const key = q.units[0].slot + '|' + q.ids[0]
    if (tried.has(key)) return
    tried.add(key)
    for (const [target, u] of q.units.entries()) {
      if (!target || !u.hp) continue
      for (const spell of [
        null,
        ...(q.book && style !== 'plain'
          ? q.book.hand.filter((id) => usable(q, id, target))
          : []),
      ]) {
        const { next } = resolve(spell == null ? q : { ...q, spell }, target)
        const hp = next.units[0].hp
        const price = next.units
          .slice(1)
          .reduce(
            (sum, v, i) =>
              sum +
              (v.hp ? 3 + v.hp + v.shield * 0.15 : 0) *
                (s.hunt && s.hunt !== i + 1
                  ? 0.1
                  : s.encounter === 3
                    ? 0.5
                    : 1),
            0,
          )
        const score =
          (next.result === 'Victoire' ? 1e4 : next.result ? -1e4 : 0) +
          hp * (style === 'rush' ? 0.25 : 0.8) -
          price -
          ops.length * 0.01
        if (!best || score > best.score)
          best = { score, ops, target, next, spell }
      }
    }
    if (!q.points) return
    for (const n of [-1, 1]) {
      for (const op of [
        { type: 'move', n: (q.units[0].slot + n + 8) % 8 },
        { type: 'turn', n },
      ]) {
        const r = maneuver(q, op)
        if (r) visit(r, [...ops, op])
      }
    }
  }
  visit(s, [])
  return best
}
export function itinerary(t, risk) {
  const n = t.trail.length
  const site = t.map
    ? t.map[n][risk ? t.map[n].length - 1 : 0]
    : [
        'gate',
        risk ? 'coals' : 'frost',
        'tide',
        risk ? 'elite' : 'stars',
        'janus',
      ][n]
  const a = t.ids.findIndex(
    (id) => cards[id].kind === 'attack' && !t.marks.includes(id),
  )
  const action = {
    kind: [
      'march',
      'forge',
      risk ? 'fang' : 'rest',
      risk ? 'pact' : 'forge',
      'rest',
    ][n],
    a,
  }
  return [site, service(t, action) ? action : { kind: 'rest' }]
}
export function trial(i, seed, risk, style) {
  let t = startTrip(wheels[i], ['swap', 'jump'], seed)
  while (t.phase === 'camp') {
    t = embark(t, ...itinerary(t, risk))
    while (!t.fight.base.result) t.fight.base = pick(t.fight.base, style).next
    t = conclude(t)
  }
  return t
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const count = Number(process.argv[2] || 32)
  for (const style of ['balance', 'rush'])
    for (const risk of [false, true]) {
      let total = 0,
        sum = 0,
        turns = 0,
        passed = [0, 0, 0, 0, 0]
      for (let i = 0; i < wheels.length; i++) {
        let wins = 0
        for (let j = 0; j < count; j++) {
          let t = trial(i, j, risk, style)
          total++
          if (t.phase === 'won') {
            wins++
            sum++
            turns += t.trail.reduce((s, v) => s + v.turn, 0)
          }
          t.trail.forEach((v, n) => {
            if (v.won) passed[n]++
          })
        }
        console.log(wheelNames[i], wins + '/' + count)
      }
      console.log(
        style,
        risk ? 'élite' : 'normal',
        sum + '/' + total,
        passed,
        (turns / sum).toFixed(1),
      )
    }
}
