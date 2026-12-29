import { adapt, record } from './chronicle.js'
import { encounter, visit } from './detours.js'
import { pick, itinerary } from './trials.mjs'
import { wheels } from './engine.js'
import { enchant, starter } from './hand.js'
import { voyage, embark, conclude } from './expedition.js'
import { loot, claim } from './roads.js'
for (const rank of process.env.RANK ? [Number(process.env.RANK)] : [0, 5, 10])
  for (const style of ['balance', 'plain']) {
    let wins = 0,
      count = 0,
      casts = 0,
      turns = 0,
      passed = 0
    for (let hero = 0; hero < 5; hero++)
      for (let seed = 1; seed <= Number(process.argv[2] || 10); seed++) {
        let t = voyage(
          wheels[(seed - 1) % 3],
          ['swap', 'jump'],
          seed,
          false,
          true,
          rank,
        )
        const profile = {
          hero,
          deck: starter(),
          level: 1,
          xp: 0,
          amber: 0,
          packs: 0,
        }
        if (process.env.ADAPT) {
          t.build = { hero, deck: profile.deck }
          adapt(t, profile, true)
        }
        if (hero === 1) {
          t.hp -= 4
          t.max -= 4
        }
        while (t.phase === 'camp') {
          if (t.prize) t = claim(t, loot(t).options[0])
          const option =
            process.env.ADAPT && encounter(t)?.options.find((o) => !o.disabled)
          const n = t.trail.length
          if (option) t = visit(t, n, option.id)
          const [place, service] = itinerary(t, false)
          t = embark(t, option?.id === 'pact' ? 'orion' : place, service)
          let s = enchant(t.fight.base, { profile: { hero, deck: starter() } })
          while (!s.result) {
            const a = pick(s, style)
            if (a.spell != null) casts++
            turns++
            if (t.adaptive) record({ profile }, t, s, a.next, [], profile)
            s = a.next
          }
          t.fight.base = s
          t = conclude(t)
        }
        count++
        passed += t.trail.filter((x) => x.won).length
        if (t.phase === 'won') {
          wins++
          if (hero === 0) console.log('Chevalier', rank, style, seed)
        }
      }
    console.log({ rank, style, wins, count, casts, turns, passed })
  }
