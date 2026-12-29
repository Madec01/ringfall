import { pick } from './trials.mjs'
import { wheels, maneuver } from './engine.js'
import { embark, conclude, startTrip } from './expedition.js'
// Compare la survie d'une roue sans défense, avec et sans intervention.
function run(seed, relics) {
  let t = startTrip(wheels[1], ['jump', 'swap'], seed)
  for (const site of ['gate', 'frost', 'tide', 'stars', 'janus']) {
    t = embark(t, site, { kind: site === 'gate' ? 'march' : 'rest' })
    while (!t.fight.base.result) {
      const s = t.fight.base
      let best = pick(s)
      if (relics)
        for (const type of t.gear) {
          if (s.used.includes(type)) continue
          for (let n = 0; n < 8; n++) {
            const q = maneuver(s, { type, n })
            if (!q) continue
            const option = pick(q)
            option.score -= 1
            if (option.score > best.score) best = option
          }
        }
      t.fight.base = best.next
    }
    t = conclude(t)
    if (t.phase === 'lost') break
  }
  return t.trail.filter((s) => s.won).length
}
for (const relics of [false, true]) {
  const scores = [0, 0, 0, 0, 0, 0]
  for (let seed = 0; seed < 32; seed++) scores[run(seed, relics)]++
  console.log({ relics, scores })
}
