import test from 'node:test'
import assert from 'node:assert/strict'
import { create, resolve } from './engine.js'
import { usable } from './magic.js'

function arrange(spell, shield = 0) {
  const s = create([0, 1, 2, 4, 3, 5, 6, 7], 1)
  Object.assign(s, {
    magic: true,
    spell,
    heroClass: 1,
    origin: 4,
    noAffinity: true,
  })
  Object.assign(s.units[1], { hp: 30, max: 30, shield, owner: 1 })
  return s
}

test('Rouille contre une cible exposée, Fissure contre une forteresse', () => {
  const lost = (id, g) => 30 - resolve(arrange(id, g)).events[0].units[1].hp
  assert.equal(lost(54, 0), 11)
  assert.equal(lost(1, 0), 10)
  assert.equal(lost(54, 12), 5)
  assert.equal(lost(1, 12), 10)
})
test('Corbeau concentre le bonus de zone, Canon favorise la première cible', () => {
  const harm = (id) =>
    resolve(arrange(id))
      .events[0].units.slice(1)
      .map((u) => u.max - u.hp)
  assert.deepEqual(harm(17), [8, 4])
  assert.deepEqual(harm(18), [10, 3])
})
test('Distillation reconnaît le surplus de soin des dalles améliorées', () => {
  const s = arrange(51)
  ;[s.ids[4], s.ids[7]] = [s.ids[7], s.ids[4]]
  s.units[0].hp -= 5
  assert.equal(usable(s, 51), false)
  s.cardLevels = { 7: 5 }
  assert.equal(usable(s, 51), true)
  assert.equal(resolve(s).events[0].units[0].shield, 3)
})
test('Prédateur exige une blessure de 25 %, Dragon V donne trois points de garde', () => {
  const s = arrange(null)
  s.core = { id: 17, level: 5 }
  s.units[1].max = 40
  assert.equal(resolve(s).events[0].power, 13)
  s.units[1].hp++
  assert.equal(resolve(s).events[0].power, 8)
  s.core.id = 34
  s.spell = 13
  assert.equal(resolve(s).events[0].units[0].shield, 3)
})
