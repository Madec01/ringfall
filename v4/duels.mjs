import { create, wheels } from './engine.js'
import { enchant, starter } from './hand.js'
import { awaken, hunts } from './instinct.js'
import { pick } from './trials.mjs'
for (let index = 0; index < 8; index++) {
  for (const policy of ['balance', 'rush', 'plain']) {
    let win = 0,
      total = 0,
      n = 0,
      perfect = 0,
      damage = 0
    for (let hero = 0; hero < 5; hero++)
      for (let w = 0; w < 3; w++)
        for (let seed = 0; seed < 8; seed++) {
          let s = enchant(
            awaken(
              create(wheels[w], hunts[index - 4]?.mode ?? index, seed, seed),
              index,
            ),
            { profile: { hero, deck: starter() } },
          )
          let clean = true
          while (!s.result) {
            const a = pick(s, policy)
            if (a.next.units[0].hp < s.units[0].hp) clean = false
            s = a.next
          }
          damage += s.units[0].max - s.units[0].hp
          if (s.result === 'Victoire') {
            win++
            if (clean) perfect++
          }
          total += s.turn
          n++
        }
    console.log(
      index + 1,
      policy,
      win,
      n,
      'intact',
      perfect,
      'tours',
      (total / n).toFixed(1),
      'pertes',
      (damage / n).toFixed(1),
    )
  }
}
