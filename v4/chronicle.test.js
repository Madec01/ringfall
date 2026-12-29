import test from 'node:test'
import assert from 'node:assert/strict'
import { school } from './academy.js'
import { adapt, record, applyDifficulty } from './chronicle.js'
import { resolve } from './engine.js'
import { draft } from './tactics.js'
import { manage } from './hand.js'
import { pairAllowed } from './magic.js'

const dual = () => {
  const run = school(6, {})
  run.base.passives = ['forbidden']
  run.history = [
    { type: 'cast', n: 6 },
    { type: 'cast', n: 7 },
  ]
  return run
}
test('Pacte interdit · deux sorts, un seul sacrifice, deux remplacements et annulation', () => {
  const r = dual()
  const s = draft(r)
  assert.ok(pairAllowed(s))
  const result = resolve(s)
  assert.deepEqual(result, resolve(draft(JSON.parse(JSON.stringify(r)))))
  assert.equal(result.events[0].units[0].hp, s.units[0].hp - 3)
  assert.deepEqual(result.next.book.bin, [6, 7])
  assert.equal(result.next.book.hand.length, 3)
  assert.equal(result.next.spell, null)
  assert.equal(result.next.second, undefined)
  assert.equal(manage(s, { type: 'discard', n: 6 }).spell, 7)
  assert.equal(manage(s, { type: 'cast', n: 7 }).second, null)
  r.history.pop()
  assert.equal(draft(r).spell, 6)
  assert.equal(resolve(draft(r)).events[0].units[0].hp, s.units[0].hp)
})
test('Le pacte ne peut pas sacrifier le dernier PV ni emprunter un sort absent', () => {
  const r = dual()
  r.base.units[0].hp = 3
  assert.equal(draft(r).second, null)
  assert.ok(!pairAllowed({ ...draft(dual()), second: 10 }))
  const raw = draft(dual())
  raw.passives = []
  assert.deepEqual(resolve(raw).next.book.bin, [6])
})
test('Couronne, Enclume et Anneau spectral · soin, zone et tours pairs', () => {
  const s = school(6, {}).base
  s.passives = ['crown', 'anvil', 'ghostRing']
  s.units[0].hp = 15
  s.units.push({ ...s.units[1], slot: 2 })
  s.ids[4] = 1
  s.ids[1] = 3
  const e = resolve(s)
  assert.equal(e.events[0].units[0].hp, 16)
  assert.equal(e.events[0].units[2].hp, s.units[2].hp - 3)
  assert.ok(e.next.spent.includes(1))
  s.turn = 2
  assert.ok(!resolve(s).next.spent.includes(1))
})
test('Bilan · journal, changements de niveau, prime et niveau adaptatif', () => {
  const t = {},
    profile = { xp: 94, packs: 0, amber: 2, level: 1, perf: 2 }
  adapt(t, profile, true)
  const s = school(6, {}).base
  s.units[1].wet = true
  s.spell = 7
  s.units[1].hp = 5
  applyDifficulty(s, t)
  assert.equal(s.units[1].shield, 3)
  const { next, events } = resolve(s)
  assert.equal(next.result, 'Victoire')
  assert.equal(profile.discoveries, undefined)
  const wallet = { ...profile }
  Object.assign(profile, { xp: 5, packs: 1, level: 2 })
  assert.equal(record({ profile }, t, s, next, events, wallet), 2)
  assert.equal(profile.discoveries.shock, 1)
  assert.equal(t.tally.best.hit, 5)
  assert.equal(t.tally.xp, 11)
  assert.equal(t.tally.packs, 1)
  assert.equal(t.tally.amber, 2)
  const other = school(6, {}).base
  applyDifficulty(other, { adaptive: false, rating: -2 })
  assert.equal(other.points, 2)
  applyDifficulty(other, { adaptive: true, rating: -2 })
  assert.equal(other.points, 3)
})

test('Pacte · un changement de dalle conserve la sélection visible lors de la reprise', () => {
  const r = dual()
  r.history.push({ type: 'turn', n: 1 })
  assert.equal(draft(r).spell, null)
  r.history.push({ type: 'cast', n: 5, prepared: [null, null] })
  assert.equal(draft(r).spell, 5)
  assert.equal(draft(r).second, null)
  r.history.splice(-2)
  assert.equal(draft(r).second, 7)
})
