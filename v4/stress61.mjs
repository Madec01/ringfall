import assert from 'node:assert/strict'
import { wheels, resolve, maneuver, encounters } from './engine.js'
import { sandbox, experiment } from './lab.js'
import { rules, innerModes } from './boards.js'
import { sites } from './expedition.js'
import { hunts } from './instinct.js'
import { starter } from './hand.js'
import { passives } from './passives.js'
const q = sandbox({
  profile: { hero: 0, deck: starter() },
  sets: [{ ids: wheels[0] }],
  index: 0,
})
const foes = [
  ...Object.keys([...encounters, ...hunts]),
  ...Object.getOwnPropertyNames(sites),
]
let n = 0,
  turns = 0
const outcomes = {}
for (const rule of Object.keys(rules))
  for (const mode of Object.keys(innerModes))
    for (let j = 0; j < wheels.length; j++) {
      const i = n++
      q.profile.runeId = i % 36
      q.profile.hero = i % 5
      q.sets[0].ids = wheels[j]
      Object.assign(q.cfg, {
        foe: foes[i % foes.length],
        rule,
        mode,
        seed: i + 1,
        shift: (i + j * 2) % 8,
        lv: (i % 5) + 1,
        period: (i % 4) + 1,
        life: 38,
        enemy: 29,
        turns: 12,
        perks: [Object.keys(passives)[i % Object.keys(passives).length]],
      })
      let s = experiment(q)
      while (!s.result) {
        turns++
        let best = -Infinity,
          selected
        for (const a of [
          s,
          ...['turn', 'inner'].flatMap((type) =>
            [-1, 1].map((n) => maneuver(s, { type, n })),
          ),
        ].filter(Boolean)) {
          const { next } = resolve(a)
          const score =
            next.units[0].hp -
            next.units.slice(1).reduce((sum, u) => sum + u.hp, 0)
          if (score > best) {
            best = score
            selected = next
          }
        }
        assert.ok(selected && selected.turn <= 12)
        assert.ok(selected.result || selected.turn > s.turn)
        assert.equal(new Set(selected.ids).size, 8)
        const alive = selected.units.filter((u) => u.hp)
        assert.equal(
          new Set(alive.map((u) => u.slot)).size,
          alive.length,
          JSON.stringify([
            i,
            q.cfg.foe,
            rule,
            mode,
            s.turn,
            s.units.map((u) => [u.name, u.slot, u.hp]),
            alive.map((u) => u.slot),
          ]),
        )
        s = selected
      }
      outcomes[s.result] = (outcomes[s.result] || 0) + 1
    }
console.log({ n, turns, outcomes })
