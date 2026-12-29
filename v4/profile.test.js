import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  inventoryCard,
  profile,
  earn,
  award,
  openPack,
  craft,
} from './profile.js'
import { cards, wheels } from './engine.js'
test('La collection reprend les roues déjà enregistrées sans les changer', () => {
  const data = { sets: [{ ids: wheels[8].slice() }], solar: true }
  const before = structuredClone(data.sets)
  const p = profile(data)
  assert.ok([...wheels[0], ...wheels[8]].every((i) => p.owned.includes(i)))
  assert.ok(p.skins.includes(1))
  assert.deepEqual(data.sets, before)
  data.sets[0].ids = [58]
  const save = JSON.parse(JSON.stringify(data))
  assert.deepEqual(profile(save), p)
})
test('Chaque niveau franchi donne exactement un Ringpack', () => {
  const p = profile({})
  assert.equal(earn(p, 314), 3)
  assert.deepEqual([p.xp, p.level, p.packs], [14, 4, 3])
  earn(p, 86)
  assert.deepEqual([p.xp, p.level, p.packs], [0, 5, 4])
})
test('Trois cartes distinctes, rare garantie, doublons en ambre et légendaire au huitième coffre', () => {
  const p = profile({})
  earn(p, 800)
  for (let i = 0; i < 8; i++) {
    const before = p.amber,
      size = p.owned.length + p.learned.length
    const loot = openPack(p, () => 0.99999)
    assert.equal(new Set(loot.map((d) => d.id)).size, 3)
    assert.ok(loot.some((d) => d.id >= 60) && loot.some((d) => d.id < 60))
    assert.ok(loot.some((d) => inventoryCard(d.id).rarity >= 1))
    assert.equal(
      loot.some((d) => inventoryCard(d.id).rarity === 3),
      i === 7,
    )
    assert.equal(p.amber, before + loot.reduce((n, d) => n + d.value, 0))
    assert.equal(
      p.owned.length + p.learned.length,
      size + loot.filter((d) => !d.value).length,
    )
  }
  assert.equal(p.skins.length, 3)
  assert.equal(p.pity, 0)
  const snapshot = structuredClone(p)
  assert.equal(openPack(p), null)
  assert.deepEqual(p, snapshot)
})
test('Les doublons légendaires financent une carte précise une seule fois', () => {
  const p = profile({})
  earn(p, 200)
  openPack(p, () => 0)
  openPack(p, () => 0)
  const id = cards.find((c) => c.rarity === 0 && !p.owned.includes(c.id)).id
  const before = p.amber
  assert.equal(craft(p, id), true)
  assert.equal(craft(p, id), false)
  assert.equal(p.amber, before - 16)
  assert.ok(p.owned.includes(id))
  assert.equal(craft(profile({}), id), false)
})
test('Les lieux, défis et boss se comptent une seule fois. La défaite aide aussi', () => {
  const data = {},
    p = profile(data)
  const run = { mode: 'trip', site: 'gate', won: true, step: 1, turns: 3 }
  award(data, run)
  const xp = p.xp
  award(data, run)
  assert.equal(p.xp, xp)
  assert.deepEqual(p.visited, ['gate'])
  award(data, { ...run, won: false })
  assert.ok(p.xp > xp)
  for (const site of ['janus', 'nox', 'vulcan', 'janus'])
    award(data, { ...run, step: 5, site })
  assert.equal(p.bosses.length, 3)
  for (const day of ['1', '1', '2', '3'])
    award(data, { mode: 'daily', won: true }, day)
  assert.equal(p.daily, 3)
  assert.equal(p.clears, 4)
  assert.equal(p.level, p.packs + 1)
})
test('Les trois défis permanents ne paient qu’une fois et distinguent chaque halte', () => {
  const data = {
    trip: {
      oath: true,
      ids: wheels[5],
      trail: [2, 4, 2, 4].map((gain) => ({ gain, action: { kind: 'forge' } })),
      action: { kind: 'rest' },
    },
  }
  const event = { mode: 'trip', won: true, site: 'nox', step: 5, turns: 8 }
  award(data, event)
  const p = data.profile
  assert.equal(p.ascetic, undefined)
  assert.equal(p.commons, 1)
  assert.equal(p.blaze, 1)
  data.trip.action.kind = 'swap'
  award(data, event)
  assert.equal(p.ascetic, 1)
  const before = p.amber
  award(data, event)
  assert.equal(p.amber, before)
})

import { upgrade, upgradeCost } from './ringpack.js'

test('99 coffres, bonus persistants et aucune nouvelle récompense à la reprise', () => {
  const data = {}
  const p = profile(data)
  earn(p, 9900)
  let seed = 127
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 99; i++) {
    const before = p.cardShards
    const loot = openPack(p, random)
    const g = p.gifts
    assert.equal(p.cardShards - before, 1 + loot.filter((v) => v.value).length)
    assert.ok(p.fragments[g.rune] >= g.fragments)
    assert.ok(!g.unlocked || p.runeLevels[g.rune] === 1)
    if (!i || g.holo != null) {
      assert.ok(loot.some((d) => d.id === g.holo))
      assert.ok(p.holo.includes(g.holo))
    }
  }
  assert.equal(p.holo.length, new Set(p.holo).size)
  assert.ok(p.pieces.every((n) => n === 2))
  const saved = JSON.parse(JSON.stringify(data))
  assert.equal(openPack(p), null)
  assert.deepEqual(profile(saved), p)
})

test('Un ancien profil garde ses cartes et la fusion plafonne au niveau cinq', () => {
  const data = {}
  const p = profile(data)
  for (const key of ['cardShards', 'cardLevels', 'holo', 'pieces'])
    delete p[key]
  const owned = p.owned.slice()
  const id = owned.find((i) => cards[i].kind === 'attack')
  profile(data)
  assert.deepEqual(p.owned, owned)
  assert.equal(p.cardLevels[id], 1)
  assert.equal(upgrade(p, id), false)
  p.cardShards = 14
  p.amber = 50
  assert.equal(upgrade(p, 60), false)
  for (let i = 1; i <= 4; i++) assert.equal(upgrade(p, id), true)
  assert.deepEqual([p.cardLevels[id], p.cardShards, p.amber], [5, 0, 0])
  assert.equal(upgradeCost(p, id), null)
  assert.equal(upgrade(p, id), false)
})
