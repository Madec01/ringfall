import { hearts } from './convergence.js'
import assert from 'node:assert/strict'
import { newWorld, act } from './ashes.js'
import { ashRun } from './ashCombat.js'
import { starter } from './hand.js'
import { wheels, maneuver, resolve } from './engine.js'

const groups = {}
const samples = Number(process.env.SAMPLES || 4)
for (const [wheel, ids] of wheels.entries())
  for (const weapon of [0, 1, 2, 3, 4, 16, 19, 20])
    for (const [heart] of hearts.entries())
      for (let j = 0; j < samples; j++) {
        const w = newWorld(101 * heart + j)
        w.seen = w.cells.map((c) => c.id)
        w.pos = w.cells.find((c) => c.site?.key === 'mine').id
        w.hp = 32
        act(w, 'fight')
        const pair = j % 3
        const data = {
          profile: {
            hero: 0,
            deck: starter(),
            runeId: pair,
            secondRune: (pair + 1) % 3,
            runeLevels: [1, 1, 1],
          },
          gear: [],
          index: 0,
          sets: [{ ids }],
          ashes: w,
        }
        w.cells[w.pos].site.key = 'audit'
        w.cells[w.pos].land = 'road'
        w.fight.realm = heart
        w.equipped.weapon = weapon
        const s0 = ashRun(data).base
        s0.ash.attack = 0
        s0.ash.guard = 0
        s0.units[0].max = 32
        assert.equal(s0.crystal.name, hearts[heart][0])
        // Compare weapon passives on equal base stats, using identical mine opponents.
        let s = structuredClone(s0)

        while (!s.result) {
          assert.ok(s.turn <= 13)
          let best = null,
            high = -1e9
          for (const c of [
            s,
            maneuver(s, { type: 'turn', n: -1 }),
            maneuver(s, { type: 'turn', n: 1 }),
          ].filter(Boolean)) {
            for (const a of [
              c,
              maneuver(c, { type: 'turn', n: -1 }),
              maneuver(c, { type: 'turn', n: 1 }),
              maneuver(c, { type: 'move', n: (c.units[0].slot + 1) % 8 }),
              maneuver(c, { type: 'move', n: (c.units[0].slot + 7) % 8 }),
            ].filter(Boolean)) {
              const { next } = resolve(a, a.units[1].hp ? 1 : 2)
              const score =
                next.units[0].hp -
                next.units.slice(1).reduce((n, u) => n + u.hp, 0) * 1 +
                (next.result === 'Victoire' ? 100 : next.result ? -100 : 0)
              if (score > high) {
                high = score
                best = next
              }
            }
          }
          s = best
        }

        for (const label of [
          'total',
          'roue ' + wheel,
          'arme ' + weapon,
          'runes ' + pair,
          hearts[heart][0],
        ]) {
          const a = (groups[label] ??= [0, 0, 0, 0])
          a[0]++
          a[1] += Number(s.result === 'Victoire')
          a[2] += s.turn
          a[3] += s.units[0].hp
        }
      }
for (const [key, [count, wins, turns, hp]] of Object.entries(groups))
  console.log(
    key,
    count,
    wins,
    ((100 * wins) / count).toFixed(1) + '%',
    (turns / count).toFixed(2),
    (hp / count).toFixed(1),
  )
