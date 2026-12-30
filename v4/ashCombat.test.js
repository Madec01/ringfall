import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, step, act, resolveAshes, equip } from './ashes.js'
import { ashRun } from './ashCombat.js'
import { starter } from './hand.js'
import { wheels, maneuver, resolve } from './engine.js'
// Étalon sans sort ni relique. La santé et les gains sont rétablis
// entre les rencontres pour évaluer chaque difficulté indépendamment.
test('Marches · 96 combats de référence avec la roue du débutant', () => {
  const results = {}
  for (let i = 0; i < 32; i++) {
    const w = newWorld(i)
    const at = (k) => w.cells.find((c) => c.site?.key === k)
    w.seen = w.cells.map((c) => c.id)
    w.pos = at('cache').id
    act(w, 'open')
    for (const key of ['raven', 'mine', 'king']) {
      w.pos = at(key).id
      at('mill').site.done = true
      w.hp = key === 'raven' ? 32 : 35
      if (key === 'king') equip(w, 2)
      act(w, 'fight')
      const data = {
        profile: { hero: 0, deck: starter() },
        gear: ['swap', 'jump'],
        index: 0,
        sets: [{ ids: wheels[0] }],
        ashes: w,
      }
      let s = ashRun(data).base
      while (!s.result) {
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
              next.units.slice(1).reduce((n, u) => n + u.hp, 0) *
                (key === 'king' ? 0.5 : 1) +
              (next.result === 'Victoire' ? 100 : next.result ? -100 : 0)
            if (score > high) {
              high = score
              best = next
            }
          }
        }
        s = best
      }
      results[key] ??= { wins: 0, turns: 0 }
      results[key].wins += Number(s.result === 'Victoire')
      results[key].turns += s.turn
      resolveAshes(w, true, 28)
      delete w.run
    }
  }
  for (const key of ['raven', 'mine', 'king']) assert.ok(results[key].wins > 0)
  assert.ok(results.raven.wins >= results.mine.wins)
  assert.ok(results.king.turns > results.raven.turns)
  console.log('32 essais par rencontre · victoires et tours cumulés', results)
})

import { settleAsh } from './ashCombat.js'
test('Marches · récompense unique après reprise, aucune modification du combat libre', () => {
  const w = newWorld(98)
  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  w.seen.push(w.pos)
  act(w, 'fight')
  const data = {
    profile: { hero: 0, deck: starter(), level: 1, xp: 92, packs: 0 },
    gear: ['swap', 'jump'],
    index: 0,
    sets: [{ ids: wheels[0] }],
    ashes: w,
    run: { base: { turn: 7 } },
  }
  const run = ashRun(data)
  const resume = JSON.parse(JSON.stringify(data))
  assert.deepEqual(ashRun(resume).base.upcoming, run.base.upcoming)
  const end = { result: 'Victoire', units: [{ hp: 17 }] }
  settleAsh(resume, end)
  const snapshot = structuredClone(resume)
  settleAsh(resume, end)
  assert.deepEqual(resume, snapshot)
  assert.equal(resume.profile.packs, 1)
  assert.equal(resume.profile.xp, 8)
  assert.equal(resume.ashes.hp, 17)
  assert.deepEqual(resume.run, data.run)
})
test('Le terrain annoncé se retrouve dans la rencontre et les bonus ne se cumulent pas', () => {
  for (const terrain of ['forest', 'bridge', 'marsh', 'night']) {
    const w = newWorld(317)
    const u = w.enemies[0]
    const n = u.pos
    w.pos = w.cells[n].near[0]
    w.cells[n].land = terrain === 'night' ? 'forest' : terrain
    if (terrain === 'night') {
      w.spent = 12
      w.overtime = true
    }
    step(w, n)
    const data = {
      profile: { hero: 0, deck: starter() },
      gear: ['swap', 'jump'],
      index: 0,
      sets: [{ ids: wheels[0] }],
      ashes: w,
    }
    const s = ashRun(data).base
    assert.equal(s.ash.terrain, w.fight.effect.text)
    assert.equal(s.ash.attack, Number(terrain === 'forest'))
    assert.equal(s.ash.guard, terrain === 'marsh' ? 2 : 0)
    assert.equal(
      s.units[1].shield,
      terrain === 'night' ? 3 : terrain === 'bridge' ? 4 : 0,
    )
  }
})
