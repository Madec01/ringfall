import test from 'node:test'
import assert from 'node:assert/strict'
import { order } from './company90.js'
import { newWorld, act, stats, resolveAshes } from './ashes.js'
import { starter } from './hand.js'
import { ashRun, settleAsh } from './ashCombat.js'
import { resolve, create, wheels, maneuver } from './engine.js'
import { draft } from './tactics.js'
import { forecastAction } from './readout.js'
import { land } from './travel76.js'
import {
  learn,
  paths,
  pending,
  friend,
  talk,
  trail,
  bond,
  victory,
  roadBonus,
  rest,
  tonight,
  prepare,
  sharpen,
  opening,
} from './life93.js'

test('Aventure · talents déterministes, endurance et limite au niveau neuf', () => {
  const w = newWorld(1)
  assert.equal(pending(w), 0)
  assert.ok(!learn(w, 3))
  victory(w, 0, true)
  assert.equal(pending(w), 2)
  assert.deepEqual(paths(w), paths(structuredClone(w)))
  assert.ok(!learn(w, 1))
  assert.ok(learn(w, 3))
  assert.equal(stats(w).max, 35)
  assert.equal(w.hp, 35)
  for (let i = 0; i < 12; i++) victory(w, 0, false)
  while (pending(w)) assert.ok(learn(w, paths(w)[0]))
  assert.equal(w.life93.levels.length, 8)
  assert.ok(!learn(w, 0))
  assert.equal(pending(newWorld(1)), 0)
})
test('Les trois alliances se développent séparément', () => {
  const w = newWorld(1)
  order(w, 'maelle', 'take')
  assert.ok(talk(w, 1))
  assert.ok(!talk(w, 0))
  assert.ok(!talk(w, 2))
  victory(w, 0, false)
  victory(w, 0, false)
  assert.ok(talk(w, 2))
  assert.equal(bond(friend(w)), 3)
  assert.ok(!talk(w, 2))
  w.cells.find((c) => c.site?.key === 'raven').site.done = true
  order(w, 'ysee', 'take')
  const ids = [...new Map(w.cells.map((c) => [land(c), c.id])).values()]
  trail(w, [ids[0], ids[0]])
  assert.equal(friend(w).progress, 1)
  trail(w, ids.slice(0, 3))
  talk(w, 0)
  assert.ok(talk(w, 2))
  w.nox = true
  order(w, 'nox', 'take')
  victory(w, 0, false)
  assert.equal(friend(w).progress, 0)
  victory(w, 3, false)
  victory(w, 3, false)
  talk(w, 0)
  assert.ok(talk(w, 2))
  assert.ok(friend(w, 'maelle').done)
})
test('Soutien · prévision, annulation et intervention unique après rechargement', () => {
  for (const id of ['maelle', 'ysee', 'nox'])
    for (const trusted of [true, false]) {
      const base = create(wheels[0], 0, 1, 0)
      base.ash = { ally90: { id, kit: 0 }, trusted, attack: 0, guard: 0 }
      base.units[0].hp = 4
      const history = [{ type: 'call93', n: 0 }],
        s = draft({ base, history, target: 1 })
      assert.equal(s.points, 2 + (id === 'ysee' ? (trusted ? 2 : 1) : 0))
      if (id === 'nox') assert.equal(s.units[0].hp, trusted ? 11 : 9)
      assert.equal(base.units[0].hp, 4)
      assert.deepEqual(forecastAction(s, 1).next, resolve(s).next)
      assert.equal(maneuver(JSON.parse(JSON.stringify(s)), history[0]), null)
      assert.equal(maneuver(resolve(s).next, history[0]), null)
      assert.equal(draft({ base, history: [], target: 1 }).called93, undefined)
    }
})
test('Bivouac · choix de nuit persistants, nourriture et heures', () => {
  for (let i = 1; i <= 9; i++) {
    const w = newWorld(i)
    const event = tonight(w)
    assert.deepEqual(event, tonight(JSON.parse(JSON.stringify(w))))
    w.hp = 1
    w.food = 0
    assert.ok(!rest(w, 32, 'meal'))
    assert.ok(rest(w, 32, 'watch'))
    assert.equal(w.budget, 6)
    assert.equal(w.day, 2)
    assert.equal(w.food, event[3] === 0 ? 1 : 0)
    assert.equal(w.gold, event[3] === 4 ? 12 : 8)
    assert.equal(!!w.life93?.edge, event[3] === -1)
  }
  const w = newWorld(2)
  w.hp = 2
  assert.ok(rest(w, 32, 'meal'))
  assert.equal(w.hp, 16)
  assert.equal(w.food, 1)
})
test('Préparation · sort garanti, arme affûtée une fois, XP et récompense uniques', () => {
  const w = newWorld(3)
  assert.ok(sharpen(w))
  assert.ok(!sharpen(w))
  assert.ok(!prepare(w, 42, starter()))
  assert.ok(prepare(w, 5, starter()))
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  act(w, 'fight')
  const data = {
    profile: { hero: 0, deck: starter(), level: 1, xp: 90, packs: 0 },
    gear: [],
    sets: [{ ids: wheels[0] }],
    index: 0,
    ashes: w,
  }
  const s = ashRun(data).base
  assert.ok(s.book.hand.includes(5))
  assert.equal(new Set([...s.book.hand, ...s.book.draw]).size, 12)
  assert.equal(s.ash.edge, 2)
  assert.ok(!w.life93.edge)
  const after = { ...s, result: 'Victoire' }
  settleAsh(data, after)
  settleAsh(data, after)
  assert.equal(w.life93.xp, 10)
  assert.equal(data.profile.packs, 1)
  const second = { ash: {}, book: { hand: [2], draw: [5] } }
  opening(w, second)
  assert.equal(second.ash.edge, 0)
  assert.deepEqual(second.book.hand, [2])
})
test('Lecture dans les Marches · les talents ne renforcent que les actions prévues', () => {
  const s = {
    ash: { skills: [1, 2, 3, 0], edge: 2 },
    units: [{ slot: 4 }],
    origin: 4,
    turn: 1,
    spell: null,
  }
  const a = { kind: 'attack' }
  assert.equal(roadBonus(s, a, 'Marteau'), 3)
  assert.equal(roadBonus(s, a, 'Arc'), 4)
  s.spell = 0
  s.origin = 2
  s.turn = 2
  assert.equal(roadBonus(s, a, 'Arc'), 5)
  assert.equal(roadBonus(s, a, 'Lame'), 6)
  assert.equal(roadBonus(s, { kind: 'heal' }, 'Arc'), 0)
})
test('Nox · la tresse soigne avant elle et le surplus ne compte pas', () => {
  const w = newWorld(1)
  w.nox = true
  w.equipped.charm = 14
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  act(w, 'fight')
  resolveAshes(w, true, 26)
  assert.equal(w.hp, 32)
  assert.equal(friend(w).progress, 1)
})
