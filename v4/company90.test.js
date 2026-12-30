import test from 'node:test'
import assert from 'node:assert/strict'
import { active, support, order, assist } from './company90.js'
import { newWorld, act, resolveAshes } from './ashes.js'
import { create, wheels, resolve, cards } from './engine.js'
import { forecastAction } from './readout.js'
import { ashRun } from './ashCombat.js'
import { starter } from './hand.js'

test('Compagnie · recrutement au village, prix unique et réserve indépendante', () => {
  const w = newWorld(1)
  assert.equal(active(w), null)
  assert.ok(!order(w, 'ysee', 'take'))
  assert.ok(!order(w, 'nox', 'take'))
  assert.ok(order(w, 'maelle', 'take'))
  assert.ok(order(w, 'maelle', 1))
  assert.equal(w.gold, 3)
  order(w, 'maelle', 0)
  order(w, 'maelle', 1)
  assert.equal(w.gold, 3)
  w.cells.find((c) => c.site?.key === 'cache').site.done = true
  assert.ok(!order(w, 'ysee', 'take'))
  w.cells.find((c) => c.site?.key === 'raven').site.done = true
  assert.ok(order(w, 'ysee', 'take'))
  assert.ok(!order(w, 'ysee', 1))
  assert.equal(support(w).kit, 0)
  assert.deepEqual(support(w, 'maelle'), { id: 'maelle', kit: 1 })
  assert.ok(order(w, 'ysee', 'rest'))
  assert.equal(active(w), null)
})
test('Nox · les anciennes sauvegardes gardent les soins, sauf départ seule', () => {
  for (const alone of [true, false]) {
    const w = newWorld(3)
    w.nox = true
    assert.equal(active(w), 'nox')
    if (alone) order(w, 'nox', 'rest')
    w.seen = w.cells.map((c) => c.id)
    w.pos = w.cells.find((c) => c.site?.key === 'raven').id
    act(w, 'fight')
    resolveAshes(w, true, 18)
    assert.equal(w.hp, alone ? 18 : 21)
  }
})
test('Rencontre · le compagnon et son équipement sont figés pour toute la bataille', () => {
  const w = newWorld(2)
  order(w, 'maelle', 'take')
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.site?.key === 'raven').id
  act(w, 'fight')
  const data = {
    ashes: w,
    gear: ['swap', 'jump'],
    index: 0,
    sets: [{ ids: wheels[0] }],
    profile: { hero: 0, deck: starter() },
  }
  const run = ashRun(data)
  assert.ok(!order(w, 'maelle', 'rest'))
  assert.ok(!order(w, 'maelle', 1))
  assert.deepEqual(ashRun(JSON.parse(JSON.stringify(data))).base.ash.ally90, {
    id: 'maelle',
    kit: 0,
  })
  assert.deepEqual(run.base.ash.ally90, support(w))
})
test('Six équipements · résultat identique à la prévision et bonus du seul héros', () => {
  for (const [id, kit, kind, n] of [
    ['maelle', 0, 'guard', 3],
    ['maelle', 1, 'attack', 0],
    ['ysee', 0, 'attack', 3],
    ['ysee', 1, 'attack', 2],
    ['nox', 0, 'attack', 0],
    ['nox', 1, 'attack', 1],
  ]) {
    const s = create(wheels[0], 0, 3, 0)
    s.ids[4] = cards.find((c) => c.kind === kind).id
    s.origin = 3
    s.units[0].hp = 6
    s.units[1].hp = 40
    s.ash = { attack: 0, guard: 0 }
    const base = resolve(s)
    s.ash.ally90 = { id, kit }
    const before = structuredClone(s)
    const actual = resolve(s)
    const preview = forecastAction(s, 1)
    assert.deepEqual(actual.next, preview.next)
    assert.deepEqual(s, before)
    const unit = actual.events[0].units
    if (kind === 'attack')
      assert.equal(base.events[0].units[1].hp - unit[1].hp, n)
    if (id === 'maelle') assert.equal(unit[0].shield, kit ? 1 : 11)
    if (n && kind === 'attack')
      assert.equal(
        preview.breakdown.terms.find((t) => t.kind === 'ally').value,
        n,
      )
    s.turn = 2
    s.origin = 4
    s.units[0].hp = s.units[0].max
    assert.equal(assist(s, { kind: 'attack' }), 0)
  }
})
