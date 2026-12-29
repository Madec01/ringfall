import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, create, resolve } from './engine.js'
import { affinity, affinityBonus, heroes, spells, usable } from './magic.js'
import { enchant, manage } from './hand.js'

function arrange(card, spell = null, foe = 0, mode = 0) {
  const s = create(undefined, mode, 12)
  const pile = cards.map((c) => c.id).filter((k) => k !== card && k !== foe)
  s.ids = s.ids.map((_, i) =>
    i === 4 ? card : i === s.units[1].slot ? foe : pile.shift(),
  )
  for (const u of s.units) u.hp = u.max = 50
  s.units[0].hp = 30
  return { ...s, spell, magic: true, origin: 4, heroClass: 0 }
}
const harm = (s) => s.units[1].hp - resolve(s).events[0].units[1].hp
test('120 illustrations uniques et 60 sorts répartis en six familles et quatre raretés', () => {
  assert.equal(spells.length, 60)
  assert.equal(new Set([...spells, ...cards].map((c) => c.art)).size, 120)
  assert.equal(new Set(spells.map((c) => c.name)).size, 60)
  assert.deepEqual(
    [0, 1, 2, 3].map((r) => spells.filter((c) => c.rarity === r).length),
    [24, 18, 12, 6],
  )
  assert.deepEqual(
    [...new Set(spells.map((c) => c.family))]
      .map((f) => spells.filter((c) => c.family === f).length)
      .sort((a, b) => a - b),
    [8, 8, 10, 10, 12, 12],
  )
})
test('Chaque sort a au moins un effet tactique démontrable, reproductible après chargement', () => {
  for (const spell of spells) {
    let active = false
    for (const k of [3, 4, 7, 2, 1, 8, 11]) {
      for (const foe of [0, 6, 19]) {
        const s = arrange(k, spell.id, foe, 1)
        s.units[0].hp = spell.id === 51 ? 49 : 20
        s.origin = spell.id === 21 ? 4 : 5
        s.units[1].shield = 3
        s.units[1].owner = 1
        s.units[1].hp = 43
        if ([8, 44].includes(spell.id)) s.spent = [k]
        if (spell.id === 43) s.turn = s.upcoming.turn
        if (!usable(s, spell.id)) continue
        const before = JSON.stringify(s)
        const r = resolve(s)
        assert.deepEqual(r, resolve(JSON.parse(before)))
        assert.equal(JSON.stringify(s), before)
        const plain = resolve({ ...s, spell: null })
        if (JSON.stringify(r.next) !== JSON.stringify(plain.next)) {
          active = true
          break
        }
      }
      if (active) break
    }
    assert.ok(active, spell.name)
  }
})
test('Faiblesses et résistances selon l’arme, le sort et la position', () => {
  const s = arrange(1)
  assert.equal(affinityBonus(s, 1), 3)
  assert.equal(harm(s), 10)
  assert.equal(harm({ ...s, noAffinity: true }), 7)
  assert.equal(harm(arrange(11)), 2)
  assert.equal(affinityBonus(s, 1, 0), 0)
  assert.equal(affinity('Nox II').weak, 'Lumière')
  s.units[1].name = 'Archer'
  assert.equal(affinityBonus(s, 1), -3)
  s.units[1].slot = 5
  assert.equal(affinityBonus(s, 1), 3)
})
test('Chaque archétype a une force et une contrepartie', () => {
  assert.equal(heroes.length, 5)
  assert.equal(resolve(arrange(4)).events[0].units[0].shield, 10)
  assert.equal(harm(arrange(3, 0)), 10)
  const s = arrange(3)
  assert.equal(harm({ ...s, heroClass: 1, origin: 3 }), 10)
  assert.equal(harm({ ...s, heroClass: 2 }), 7)
  assert.equal(harm({ ...s, heroClass: 2, spell: 0 }), 13)
  assert.equal(
    resolve({ ...arrange(8), heroClass: 3 }).events[0].units[0].shield,
    3,
  )
  assert.equal(
    resolve({ ...arrange(7), heroClass: 3 }).events[0].units[0].hp,
    33,
  )
  s.units[0].hp = 20
  s.heroClass = 4
  assert.equal(harm(s), 12)
  assert.equal(resolve(s).events[0].units[0].hp, 19)
  s.units[0].hp = 1
  assert.equal(harm(s), 8)
})
test('Marée puis Foudre consomme Mouillé et ne propage qu’une décharge', () => {
  const wet = resolve(arrange(3, 6, 0, 1)).next
  assert.equal(wet.units[1].wet, true)
  const dry = arrange(3, 7, 0, 1)
  const withWater = structuredClone(dry)
  withWater.units[1].wet = wet.units[1].wet
  const a = resolve(dry).events[0].units,
    b = resolve(withWater).events[0].units
  assert.equal(a[1].hp - b[1].hp, 3)
  assert.equal(a[2].hp - b[2].hp, 3)
  assert.ok(!b[1].wet)
  const boss = arrange(3, 7, 0, 3)
  boss.units[1].wet = true
  const faces = resolve(boss).events[0].units
  assert.equal(faces[1].hp, faces[2].hp)
})
test('Silence, réveil et sacrifice ne franchissent pas les conditions de cible et de vie', () => {
  const s = arrange(3, 59)
  assert.equal(resolve(s).next.units[0].hp, 30)
  s.spent = [3]
  assert.equal(usable(s, 59), false)
  assert.equal(usable(s, 8), true)
  assert.equal(harm({ ...s, spell: 8 }), 8)
  const skip = arrange(2, 52)
  skip.units[0].hp = 3
  assert.equal(usable(skip, 52), false)
  skip.units[0].hp = 4
  assert.equal(harm(skip), 12)
})
test('Une seule défausse, remplacement du sort joué et conservation des douze cartes', () => {
  const s = enchant(create(), {
    profile: { hero: 0, deck: spells.slice(0, 12).map((c) => c.id) },
  })
  s.book.hand = [0, 3, 5]
  s.book.draw = [1, 2, 4, 6, 7, 8, 9, 10, 11]
  const a = manage(s, { type: 'discard', n: 0 })
  assert.equal(manage(a, { type: 'discard', n: 3 }), null)
  const b = manage(a, { type: 'cast', n: 5 })
  const c = resolve(b).next
  assert.deepEqual(c.book.hand, [1, 3, 2])
  assert.deepEqual(c.book.bin, [0, 5])
  assert.equal(c.book.discarded, false)
  assert.equal(c.spell, null)
  assert.deepEqual(s.book.hand, [0, 3, 5])
  assert.deepEqual(resolve({ ...s, spell: 0 }).next.book.hand, s.book.hand)
  const lethal = arrange(3, 0)
  lethal.book = s.book
  lethal.units[1].hp = 1
  assert.equal(resolve(lethal).next.result, 'Victoire')
  assert.deepEqual(resolve(lethal).next.book.bin, [0])
})
test('La brûlure du Feu follet traverse une garde complète et respecte les PV des deux faces', () => {
  const s = arrange(3, 31, 0, 3)
  s.units[1].shield = 25
  s.units[1].owner = 1
  const first = resolve(s).events[0]
  assert.equal(first.units[1].hp, 48)
  assert.equal(first.units[2].hp, 48)
  assert.match(first.label, /Brûlure/)
})
