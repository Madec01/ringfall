import test from 'node:test'
import assert from 'node:assert/strict'
import { battle, profile } from './journey.js'
import { opportunity, numbers, display } from './alignment.js'
import { move, intent, resolve } from './rules.js'
test('Les indices respectent le gel, la surcharge et le budget de PA', () => {
  const s = battle(profile(), null, 0, 0, 24)
  s.units[1].wet = 1
  const original = JSON.stringify(s)
  const tip = opportunity(s)
  assert.deepEqual(tip, {
    r: 1,
    slot: 3,
    count: 1,
    d: 1,
    name: 'Foudre',
    tag: 'décharge',
    amount: 6,
    cost: 1,
  })
  assert.match(intent(move(s, 1, 1), 0).detail, /décharge/)
  assert.equal(JSON.stringify(s), original)
  assert.equal(opportunity({ ...s, ap: 0 }), undefined)
  assert.equal(
    opportunity({ ...s, active: { kind: 'lock', ring: 1 } }),
    undefined,
  )
  assert.equal(
    opportunity({
      ...s,
      ap: 1,
      active: { kind: 'overload', ring: 1, free: 2 },
    }),
    undefined,
  )
  assert.equal(
    opportunity({ ...s, ap: 0, active: { kind: 'overload', ring: 0, free: 1 } })
      .cost,
    0,
  )
  s.units[1].wet = 0
  s.units[1].frozen = 1
  assert.equal(opportunity(s).d, -1)
  assert.equal(opportunity(move(s, 0, -1)).count, 0)
  assert.equal(
    opportunity({ ...s, active: { kind: 'eclipse', action: 'Marteau' } }),
    undefined,
  )
})
test('Pluie de givre garde le gel sur la cible principale', () => {
  const s = battle(profile(), null, 0, 0, 13)
  s.rings[0][7] = s.rings[0][1] = 'Vide'
  s.rings[0][4] = 'Arc'
  s.rings[1][4] = 'Glace'
  s.rings[2][4] = 'Zone'
  const n = resolve(s).next
  assert.deepEqual(
    n.units.map((u) => u.frozen),
    [0, 1, 0],
  )
  s.units[2].shield = 25
  assert.deepEqual(
    resolve(s).next.units.map((u) => u.frozen),
    [0, 1, 0],
  )
})
test('Anciennes sauvegardes et lecture de Force', () => {
  assert.equal(display('Marteau · Eau · Double'), 'Marteau · Eau · Force')
  assert.deepEqual(
    numbers({ action: 'Marteau', element: 'Eau', property: 'Double' }),
    ['Base 11', 'Mouillé', '+50 %'],
  )
})
