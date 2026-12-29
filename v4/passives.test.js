import test from 'node:test'
import assert from 'node:assert/strict'
import { passives, prepare } from './passives.js'
import { create, cards, resolve, maneuver } from './engine.js'

function set(hero, enemy, perks, encounter = 0) {
  const s = create(undefined, encounter)
  const ids = [hero, enemy, ...(encounter ? [7] : [])]
  const pool = cards.map((c) => c.id).filter((id) => !ids.includes(id))
  const slots = s.units.map((u) => u.slot)
  s.ids = s.ids.map((_, i) => ids[slots.indexOf(i)] ?? pool.shift())
  s.passives = perks.split(' ')
  s.units[0].hp = 12
  return prepare(s)
}
function play(s) {
  const raw = JSON.stringify(s)
  const r = resolve(s)
  assert.equal(JSON.stringify(s), raw)
  assert.deepEqual(r, resolve(JSON.parse(raw)))
  return r.next
}
test('24 talismans distincts, recharge unique et cadence des PM', () => {
  assert.equal(new Set(Object.values(passives).map((p) => p.name)).size, 24)
  const s = set(3, 2, 'balm echo dawn')
  assert.equal(s.units[0].hp, 15)
  const q = play(s)
  assert.deepEqual(q.spent, [2])
  assert.equal(q.points, 2)
  const r = play(q)
  assert.ok(r.spent.includes(3))
  assert.equal(r.points, 3)
  s.upcoming = { turn: 1, ice: 3, steps: 0 }
  assert.ok(play(s).spent.includes(3))
})
test('Les positions et points de manœuvre modifient seulement votre frappe', () => {
  const s = set(3, 0, 'compass focus blade dash armor')
  const q = play(s)
  assert.equal(q.units[1].hp, 27 - 8 - 2 - 1)
  assert.equal(q.units[0].hp, 12 - 11 + 3)
  assert.ok(q.armorSpent)
  const r = maneuver(s, { type: 'jump', n: 7 })
  ;[r.ids[7], r.ids[4]] = [r.ids[4], r.ids[7]]
  r.points = 0
  assert.equal(play(r).units[1].hp, 27 - 8 - 2 - 1)
})
test('Lierre, Contretemps et Ronces se combinent avec une garde', () => {
  const q = play(set(4, 3, 'roots riposte mantle'))
  assert.equal(q.units[0].hp, 14)
  assert.equal(q.units[1].hp, 25)
  const m = q.ids.indexOf(0)
  ;[q.ids[4], q.ids[m]] = [q.ids[m], q.ids[4]]
  const r = play(q)
  assert.equal(r.units[1].hp, 25 - 11 - 3)
  assert.equal(r.counter, false)
})
test('Les soins excédentaires, la forge et les rotations se cumulent', () => {
  const s = set(19, 2, 'salve furnace music')
  s.marks = [19]
  s.units[0].hp = 21
  const q = play(s)
  assert.equal(q.units[0].hp, 22)
  assert.equal(q.units[0].shield, 8)
})
test('Voile protège sur une dalle éteinte ou sur Éclipse', () => {
  const s = set(2, 3, 'shadow mantle')
  for (const spent of [[], [2]]) {
    const q = play({ ...s, spent })
    assert.equal(q.units[0].hp, 7)
    assert.equal(q.units[1].hp, 25)
  }
})
test('Le grenat et le trophée récompensent un coup fatal à mi-vie', () => {
  const s = set(3, 2, 'blood hunter')
  s.units[0].hp = 11
  s.units[1].hp = 7
  s.charm = 'fang'
  assert.equal(play(s).units[0].hp, 18)
})
test('Brise-garde, Lune noire et Diffraction respectent la vie partagée', () => {
  for (const encounter of [1, 3]) {
    const s = set(5, 2, 'breaker prism crescent', encounter)
    s.spent = [2, 7]
    s.units[1].shield = 5
    s.units[1].owner = 1
    const q = play(s)
    assert.equal(q.units[1].hp, s.units[1].hp - 6)
    assert.equal(q.units[2].hp, s.units[2].hp - (encounter === 3 ? 6 : 5))
  }
})
test('La fracture de garde affecte aussi un allié protégé derrière une cible sans garde', () => {
  const s = set(5, 2, 'breaker', 1)
  s.spent = [7]
  s.units[2].owner = 1
  s.units[2].shield = 5
  assert.equal(play(s).units[2].hp, s.units[2].hp - 1)
})
