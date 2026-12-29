import test from 'node:test'
import assert from 'node:assert/strict'
import { create, resolve, maneuver, cards } from './engine.js'
import { enchant } from './hand.js'
import { spice, eliteText } from './valor.js'
import { draft } from './tactics.js'
function match(hero = 0, id = 3) {
  const s = enchant(create(undefined, 1, 7), { profile: { hero } })
  Object.assign(s, {
    valor: 4,
    odyssey: true,
    alchemy: true,
    noAffinity: true,
    passives: [],
  })
  for (const u of s.units) u.hp = u.max = 80
  s.units[0].hp = 40
  const pile = cards.filter((c) => ![id, 0, 2].includes(c.id)).map((c) => c.id)
  const keys = [id, 0, 2]
  s.ids = s.ids.map(
    (_, i) => keys[s.units.findIndex((u) => u.slot === i)] ?? pile.shift(),
  )
  return s
}
const ult = (s) => maneuver(s, { type: 'ultimate', n: 1 })
test('Les cinq ultimes sont annulables et identiques après reprise, sans débiter les PM', () => {
  for (let k = 0; k < 5; k++) {
    const s = match(k),
      copy = structuredClone(s)
    const run = { base: s, target: 1, history: [{ type: 'ultimate', n: 1 }] }
    const a = draft(run)
    assert.equal(a.points, 2)
    assert.equal(ult(a), null)
    const plan = resolve(a)
    assert.equal(plan.events[0].ultimate, k)
    assert.equal(plan.next.valor, 0)
    assert.equal(ult(plan.next), null)
    assert.deepEqual(plan, resolve(draft(JSON.parse(JSON.stringify(run)))))
    run.history.pop()
    assert.deepEqual(draft(run), copy)
    assert.deepEqual(s, copy)
  }
})
test('Bastion, coup dans le dos, grand œuvre et moisson', () => {
  const knight = resolve(ult(match()))
  assert.equal(knight.events[0].units[0].shield, 6)
  assert.equal(knight.events[1].units[1].hp, knight.events[0].units[1].hp - 6)
  const a = match(1)
  a.units[1].shield = 25
  assert.equal(resolve(ult(a)).events[0].units[1].hp, 68)
  a.units[1].slot = 5
  assert.equal(resolve(ult(a)).events[0].power, 15)
  assert.equal(resolve(ult(match(2))).events[0].units[2].hp, 76)
  assert.equal(resolve(ult(match(4))).events[0].units[0].hp, 46)
})
test('Remontage échange et réactive deux dalles. Même un déplacement sur une dalle éteinte consomme le pouvoir.', () => {
  const s = match(3)
  s.spent = [s.ids[4], s.ids[5], s.ids[3]]
  const plan = ult(s)
  assert.deepEqual(plan.spent, [s.ids[3]])
  assert.equal(plan.ids[4], s.ids[5])
  assert.equal(plan.ids[5], s.ids[4])
  const moved = maneuver(plan, { type: 'move', n: 3 })
  assert.equal(resolve(moved).next.valor, 0)
})
test('Miroir et pendule, élan lié au style, immunité des anciennes parties', () => {
  const s = match(1)
  s.valor = 1
  s.passives = ['mirror56', 'clock56']
  const op = { type: 'mirror', n: 1 }
  const q = maneuver(s, op)
  assert.equal(q.units[0].slot, s.units[1].slot)
  assert.equal(q.units[1].slot, 4)
  assert.equal(maneuver(q, op), null)
  assert.equal(resolve(q).next.valor, 4)
  assert.equal(ult(s), null)
  delete s.odyssey
  assert.equal(maneuver(s, op), null)
  assert.equal(resolve(s).next.valor, 1)
})
test('Serment du vide et trois variantes élites reproductibles', () => {
  const s = match()
  s.ids[4] = 2
  s.ids[s.units[2].slot] = 3
  s.passives = ['vow56']
  assert.equal(resolve(s).events[0].power, 7)
  const types = new Set()
  for (let seed = 0; seed < 32; seed++) {
    const t = { seed, odyssey: true }
    spice(s, t, 'elite')
    types.add(s.eliteType)
    assert.equal(eliteText(t, 'elite'), eliteText({ ...t }, 'elite'))
    assert.deepEqual(resolve(s), resolve(structuredClone(s)))
  }
  assert.equal(types.size, 3)
})
