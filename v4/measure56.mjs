import { pick, itinerary } from './trials.mjs'
import { wheels, resolve, maneuver } from './engine.js'
import { voyage, embark, conclude } from './expedition.js'
import { enchant, starter } from './hand.js'
import { loot, claim } from './roads.js'
import { visit, encounter } from './detours.js'
import { record, adapt } from './chronicle.js'
import { draft } from './tactics.js'
import { arts } from './valor.js'
import assert from 'node:assert/strict'
function bestTurn(s, powers) {
  const plan = pick(s)
  if (!powers || s.valor !== 4) return plan
  const ops = plan.ops.slice()
  if (plan.spell != null) ops.push({ type: 'cast', n: plan.spell })
  const q = draft({ base: s, history: ops, target: plan.target })
  const boosted = maneuver(q, { type: 'ultimate', n: plan.target })
  const run = draft({ base: boosted, history: [], target: plan.target })
  const result = resolve(run, plan.target)
  const score = (r) =>
    r.units[0].hp -
    r.units.slice(1).reduce((n, u) => n + u.hp, 0) +
    (r.result === 'Victoire' ? 100 : 0)
  if (
    result.events[0].ultimate == null ||
    score(result.next) < score(plan.next)
  )
    return plan
  assert.deepEqual(
    result,
    resolve(JSON.parse(JSON.stringify(run)), plan.target),
  )
  return { ...plan, next: result.next, boosted: true }
}
for (const powers of [false, true]) {
  for (let hero = 0; hero < 5; hero++) {
    let wins = 0,
      turns = 0,
      boosts = 0,
      passed = 0
    const count = Number(process.argv[2] || 18)
    for (let seed = 1; seed <= count; seed++) {
      const profile = {
        hero,
        deck: starter(),
        level: 1,
        xp: 0,
        amber: 0,
        packs: 0,
      }
      let t = adapt(
        voyage(wheels[(seed - 1) % 3], ['swap', 'jump'], seed, false, true),
        profile,
        true,
      )
      t.build = { hero, deck: profile.deck }
      if (hero === 1) {
        t.hp -= 4
        t.max -= 4
      }
      while (t.phase === 'camp') {
        if (t.prize) t = claim(t, loot(t).options[0])
        const n = t.trail.length
        const d = encounter(t)
        const boss = ['orion', 'vesper', 'bront'][seed % 3]
        const choice =
          d?.options.find((o) => !o.disabled && o.id === boss) ||
          d?.options.find((o) => !o.disabled)
        if (choice) t = visit(t, n, choice.id)
        const [site, service] = itinerary(t, n === 3 && boss === 'bront')
        t = embark(t, n === 4 && t.map[n].includes(boss) ? boss : site, service)
        let s = enchant(t.fight.base, { profile })
        while (!s.result) {
          const a = bestTurn(s, powers)
          record({ profile }, t, s, a.next, [], profile)
          if (a.boosted) boosts++
          turns++
          s = a.next
        }
        if (s.result === 'Victoire') passed++
        t.fight.base = s
        t = conclude(t)
      }
      if (t.phase === 'won') wins++
    }
    console.log(arts[hero][0], { powers, wins, count, boosts, passed, turns })
  }
}
