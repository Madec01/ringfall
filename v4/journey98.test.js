import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, equip, stats, act, sell } from './ashes.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import {
  apply98,
  gemAction,
  gift,
  survey,
  offers,
  improve,
  power98,
} from './journey98.js'
import { profile, openPack, craft, inventoryCard } from './profile.js'
import { closeLife } from './memory99.js'
import { ashRun } from './ashCombat.js'
import { resolve, maneuver } from './engine.js'
function home() {
  const w = newWorld(98)
  w.k97 = birth(2, 1, [3, 7], starter())
  survey(w)
  w.seen = w.cells.map((c) => c.id)
  return w
}
function place(w, key) {
  w.pos = w.cells.find((c) => c.site?.key === key).id
}
test('Deux logements et six places, marchand quotidien et offrande unique', () => {
  const w = home()
  assert.equal(w.k97.gems.length, 0)
  w.gold = 100
  for (const { id } of offers(w)) assert.ok(gemAction(w, 'take', id))
  assert.equal(w.gold, 86)
  assert.equal(offers(w).length, 0)
  w.day++
  assert.equal(offers(w).length, 2)
  assert.ok(gemAction(w, 'wear', 0))
  assert.ok(gemAction(w, 'wear', 1))
  gift(w, 0, 'orme')
  assert.ok(!gemAction(w, 'wear', 2))
  assert.ok(gemAction(w, 'fuse', 2))
  const g = w.k97.gems[1]
  assert.equal(g.rank, 1)
  assert.ok(g.on)
  place(w, 'deer')
  assert.ok(gemAction(w, 'raise', 1))
  assert.equal(w.gold, 72)
  assert.equal(power98(g, {}), 3)
  assert.equal(power98(g, { used98: [0] }), 2)
  const a = offers(w)
  assert.equal(a.length, 2)
  assert.ok(gemAction(w, 'take', a[0].id))
  assert.equal(gemAction(w, 'take', a[1].id), '')
  for (let j = 0; j < 7; j++) gift(w, 3, 'bonus' + j)
  assert.equal(w.k97.gems.length, 8)
  assert.equal(gemAction(w, 'wear', 1), '')
  w.fight = {}
  assert.equal(gemAction(w, 'fuse', 4), '')
})
test('Les douze runes se déclenchent sur leur condition, sans modifier la prévision', () => {
  for (let id = 0; id < 12; id++) {
    const hero = { hp: 10, max: 20, slot: 4 },
      s = {
        units: [hero],
        ash: {},
        k97: { gems: [{ id, rank: 2, on: true }] },
        ids: [0, 1, 2, 3, 4],
        crystal: { origins: { 4: 1 } },
        turns98: 2,
        spent: [4],
      }
    const next = structuredClone(s),
      parts = []
    const c = {
      kind: id === 7 ? 'heal' : id === 6 ? 'guard' : 'attack',
      value: 5,
      burn: 2,
    }
    const result = apply98(
      s,
      next,
      c,
      { 0: 'Feu', 2: 'Eau', 3: 'Foudre', 5: 'Marteau', 9: 'Ombre' }[id],
      parts,
      { mark: id === 5 ? 'ice' : 'water' },
      { wake: true, weaken98: 1, reduced98: true },
    )
    assert.deepEqual(next.used98, [id])
    assert.equal(s.used98, undefined)
    assert.ok(
      [2].includes(id)
        ? next.units[0].hp === 13
        : JSON.stringify(result) !== JSON.stringify(c),
    )
  }
})
test('Orme, deux rangs et quatre emplacements indépendants sans soin gratuit', () => {
  const w = home()
  w.gold = 100
  w.tale = { end: 'watch' }
  for (const id of [28, 22, 23]) {
    assert.ok(act(w, 'buy' + id))
    equip(w, id)
  }
  assert.equal(w.equipped.boots, 22)
  assert.equal(w.equipped.charm, 23)
  assert.ok(improve(w, 22))
  assert.ok(improve(w, 22))
  assert.equal(improve(w, 22), '')
  assert.equal(stats(w).max, 34)
  assert.equal(w.hp, 32)
  assert.ok(improve(w, 28))
  assert.equal(stats(w).attack, 1)
  assert.ok(act(w, 'buy29'))
  equip(w, 29)
  sell(w, 22)
  assert.equal(w.k97.improved[22], undefined)
})
test('Fanal, feu et Braise · plafond offensif, sauvegarde et 66 paires', () => {
  const w = home()
  w.bag.push(28)
  equip(w, 28)
  place(w, 'raven')
  act(w, 'fight')
  const s = ashRun({ ashes: w, profile: {} }).base
  s.k97.etch[s.ids[s.units[0].slot]] = 'Feu'
  s.spell = 0
  s.book.hand = [0, 5, 8]
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      s.k97.gems = [i, j].map((id) => ({ id, rank: 2, on: true }))
      const saved = JSON.stringify(s)
      const plan = resolve(s, 1)
      assert.equal(
        JSON.stringify(plan),
        JSON.stringify(resolve(JSON.parse(saved), 1)),
      )
      assert.equal(JSON.stringify(s), saved)
      if (!i) {
        assert.match(plan.events[0].label, /Braise/)
        assert.match(plan.events[0].label, /Fanal/)
        assert.match(plan.events[0].label, /Plafond/)
      }
    }
  const twice = maneuver(maneuver(s, { type: 'turn', n: 1 }), {
    type: 'turn',
    n: 1,
  })
  assert.equal(twice.turns98, 2)
  assert.equal(resolve(twice).next.turns98, 0)
})
test('240 XP, trois régions et 85 XP déjà gagnées donnent deux Ringpacks et 11 XP', () => {
  const w = home(),
    p = profile({})
  p.xp = 85
  w.k97.xp = 240
  w.k97.regions = ['A', 'B', 'C']
  const restore = structuredClone(w)
  assert.ok(closeLife(w, p, 'Défaite'))
  assert.equal(closeLife(restore, p, 'Victoire'), '')
  assert.equal(p.xp, 11)
  assert.equal(p.seals99, 2)
  assert.equal(p.packs, 2)
  const d = home()
  d.seed++
  d.k97.lifeId = 'second'
  d.k97.xp = 99
  closeLife(d, p, 'Retraite')
  assert.equal(p.xp, 30)
})
test('Ringpacks de Khaatys · sorts, rare, garantie, ambre et fabrication', () => {
  const p = profile({})
  p.packs = p.seals99 = 8
  p.skins = [0, 1, 2, 3, 4, 5]
  for (let j = 0; j < 8; j++) {
    const before = p.amber
    const hand = openPack(p, () => 0.999)
    assert.equal(new Set(hand.map((x) => x.id)).size, 3)
    assert.ok(hand.every((x) => x.id >= 60))
    assert.ok(hand.some((x) => inventoryCard(x.id).rarity >= 1))
    assert.equal(
      hand.some((x) => inventoryCard(x.id).rarity === 3),
      j === 7,
    )
    assert.equal(
      p.amber,
      before + hand.reduce((a, b) => a + b.value, 0) + (j % 3 === 2 ? 30 : 0),
    )
  }
  const left = Array.from({ length: 60 }, (_, i) => i).find(
    (i) => !p.learned.includes(i),
  )
  p.amber = 300
  assert.ok(craft(p, left + 60))
  assert.equal(
    p.amber,
    300 - [20, 48, 120, 300][inventoryCard(left + 60).rarity],
  )
})
