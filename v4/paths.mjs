import { pick, itinerary } from './trials.mjs'
import { wheels } from './engine.js'
import { voyage, embark, conclude } from './expedition.js'
import { claim, loot } from './roads.js'
import { pathToFileURL } from 'node:url'

export function travelTest(w, seed, risk, omens = false, oath = false) {
  let t = voyage(wheels[w], ['swap', 'jump'], seed, oath)
  while (t.phase === 'camp') {
    if (t.prize) {
      const q = loot(t)
      t = claim(t, omens && q.enabled ? 'omen' : q.options[0])
    }
    t = embark(t, ...itinerary(t, risk))
    while (!t.fight.base.result) t.fight.base = pick(t.fight.base).next
    t = conclude(t)
  }
  return t
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const count = Number(process.argv[2] || 32)
  for (const risk of [false, true])
    for (const omens of [false, true]) {
      let total = 0,
        sum = 0,
        turns = 0,
        passed = [0, 0, 0, 0, 0]
      const bosses = {},
        maps = new Set(),
        wonByWheel = []
      for (let i = 0; i < wheels.length; i++) {
        let wins = 0
        for (let j = 0; j < count; j++) {
          let t = travelTest(i, j, risk, omens, !!process.env.OATH)
          total++
          maps.add(t.map.flat().join())
          if (t.trail.length === 5) {
            const r = (bosses[t.site] ??= { wins: 0, met: 0, turns: 0 })
            r.met++
            r.turns += t.trail[4].turn
            if (t.phase === 'won') r.wins++
          }
          if (t.phase === 'won') {
            wins++
            sum++
            turns += t.trail.reduce((s, v) => s + v.turn, 0)
          }
          t.trail.forEach((v, n) => {
            if (v.won) passed[n]++
          })
        }
        wonByWheel.push(wins)
      }
      console.log(
        JSON.stringify({
          risk,
          omens,
          total,
          sum,
          turns: turns / sum,
          maps: maps.size,
          passed,
          bosses,
          wonByWheel,
        }),
      )
    }
}
