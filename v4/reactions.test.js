import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, create, resolve } from './engine.js'
import { recipes, states } from './reactions.js'

function duel(card, spell = null, foe = 2, mode = 0) {
  const s = create(undefined, mode, 12)
  const pile = cards.map((c) => c.id).filter((k) => k !== card && k !== foe)
  s.ids = s.ids.map((_, i) =>
    i === 4 ? card : i === s.units[1].slot ? foe : pile.shift(),
  )
  for (const u of s.units) u.max = u.hp = 80
  s.units[0].hp = 50
  return {
    ...s,
    magic: true,
    alchemy: true,
    heroClass: 0,
    noAffinity: true,
    origin: 4,
    spell,
  }
}

function inspect(s, expected, target = 1) {
  const saved = JSON.stringify(s)
  const result = resolve(s, target)
  assert.equal(result.events[0].reaction, expected)
  assert.deepEqual(result, resolve(JSON.parse(saved), target))
  assert.equal(JSON.stringify(s), saved)
  return result.events[0].units
}

test('Marée puis Foudre, une décharge par cible, même après reprise', () => {
  const s = duel(3, 6, 0, 1)
  s.ids[3] = 11
  const next = resolve(s, 2).next
  assert.equal(states(next.units[2]), 'Mouillé')
  assert.equal(states(next.units[1]), '')
  next.units[0].slot = 3
  next.spell = 7
  const dry = structuredClone(next)
  delete dry.units[2].wet
  const base = inspect(dry, undefined, 2)
  const hit = inspect(next, 'shock', 2)
  for (const i of [1, 2]) assert.equal(base[i].hp - hit[i].hp, 3)
  assert.equal(states(hit[2]), '')
  const boss = duel(5, null, 2, 3)
  boss.units[1].wet = true
  const faces = inspect(boss, 'shock')
  assert.equal(faces[1].hp, faces[2].hp)
  assert.equal(faces[1].hp, 80 - cards[5].value - 3)
})

test('Givre puis Marteau brise toute la garde. Le Feu produit un choc thermique dans les deux sens', () => {
  const ice = resolve(duel(3, 4, 0)).next.units[1].mark
  assert.equal(ice, 'ice')
  const s = duel(1)
  Object.assign(s.units[1], { shield: 30, owner: 1, mark: ice })
  const hit = inspect(s, 'shatter')
  assert.equal(hit[1].shield, 0)
  assert.equal(hit[1].hp, 80 - cards[1].value - 4)
  for (const [card, primer] of [
    [0, 43],
    [43, 0],
  ]) {
    const t = duel(card)
    t.units[1].mark = resolve(duel(primer)).next.units[1].mark
    assert.equal(inspect(t, 'thermal')[1].hp, 80 - cards[card].value - 4)
  }
})

test('Huile et poison ont des conséquences distinctes sur les cibles protégées', () => {
  const s = duel(0, null, 2, 1)
  s.units[1].mark = resolve(duel(3, 9)).next.units[1].mark
  assert.equal(states(s.units[1]), 'Huilé')
  const hit = inspect(s, 'explode')
  assert.equal(hit[1].hp, 80 - cards[0].value - 3)
  assert.equal(hit[2].hp, 78)
  Object.assign(s.units[1], {
    shield: 30,
    owner: 1,
    mark: resolve(duel(3, 10)).next.units[1].mark,
  })
  assert.equal(states(s.units[1]), 'Empoisonné')
  const burn = inspect(s, 'toxic')
  assert.equal(burn[1].hp, 76)
  assert.equal(burn[2].hp, 80)
})

test('Garde puis Foudre protège et renvoie. Décharge est prioritaire', () => {
  const s = duel(5, null, 3)
  s.units[0].conductor = resolve(duel(4)).next.units[0].conductor
  assert.equal(states(s.units[0]), 'Conducteur')
  assert.equal(inspect(s, 'reflect')[0].shield, 4)
  const result = resolve(s).next
  assert.equal(result.units[1].hp, 80 - cards[5].value - 4)
  assert.equal(result.units[0].hp, 50 - cards[3].value + 4)
  assert.equal(states(result.units[0]), '')
  s.units[1].wet = true
  assert.equal(inspect(s, 'shock')[0].conductor, true)
})

test('Ombre puis Soin vole seulement les PV disponibles, sans transférer de garde à la victime', () => {
  const s = duel(10)
  Object.assign(s.units[1], {
    hp: 2,
    shield: 10,
    owner: 1,
    mark: resolve(duel(9)).next.units[1].mark,
  })
  const hit = inspect(s, 'leech')
  assert.equal(hit[0].hp, 50 + cards[10].value + 2)
  assert.equal(hit[0].shield, cards[10].guard)
  assert.equal(hit[1].hp, 0)
  s.units[0].hp = 79
  assert.equal(inspect(s, 'leech')[0].hp, 80)
})

test('La Lumière purifie le Squelette, sans bonus contre les vivants', () => {
  const s = duel(15)
  s.instinct = true
  s.units[1].hp = cards[15].value + 3
  assert.equal(inspect(s, 'purify')[1].hp, 0)
  s.units[1].name = 'Archer'
  assert.equal(inspect(s, undefined)[1].hp, 3)
})

test('Les ennemis utilisent les mêmes réactions. Les anciennes règles restent disponibles', () => {
  assert.equal(Object.keys(recipes).length, 8)
  const s = duel(3, null, 1)
  s.units[0].mark = 'ice'
  assert.equal(resolve(s).events[1].reaction, 'shatter')
  delete s.alchemy
  assert.equal(resolve(s).events[1].reaction, undefined)
  const old = duel(3, 6)
  delete old.alchemy
  assert.equal(resolve(old).next.units[1].wet, true)
  const dry = duel(0)
  delete dry.alchemy
  assert.equal(states(resolve(dry).next.units[1]), '')
})
