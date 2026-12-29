import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  cards,
  wheels,
  wheelNames,
  strategies,
  valid,
  create,
  resolve,
} from './engine.js'
import { art, sign, families, ranks } from './cards.js'
import { existsSync } from 'node:fs'

test('60 cartes illustrées et jouables sur les 14 modèles', () => {
  assert.deepEqual(
    ranks.map((_, i) => cards.filter((c) => c.rarity === i).length),
    [24, 18, 12, 6],
  )
  assert.equal(cards.length, 60)
  for (const key of ['name', 'art', 'quote', 'desc'])
    assert.equal(new Set(cards.map((c) => c[key])).size, 60, key)
  assert.equal(wheels.length, 14)
  assert.equal(wheelNames.length, wheels.length)
  assert.equal(strategies.length, wheels.length)
  assert.ok(wheels.every(valid))
  assert.equal(new Set(wheels.flat()).size, 60)
  for (const c of cards) {
    assert.ok(c.quote && c.desc && families[c.kind])
    assert.ok(c.art >= 0 && c.art < 120)
    assert.match(sign(c.id), /svg/)
    const path = art(c.id).match(/url\((.+?)\)/)[1]
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), path)
  }
})

test('Chaque carte fonctionne pour le héros et son adversaire', () => {
  for (const c of cards)
    for (const actor of [0, 1]) {
      const wheel = wheels.find((w) => w.includes(c.id))
      const s = create(wheel, 0, 42, (actor ? 0 : 4) - wheel.indexOf(c.id))
      s.units[actor].hp -= 8
      s.spent = [s.ids[actor ? 4 : 0]]
      const { events, next } = resolve(s)
      const user = next.units[actor],
        target = next.units[1 - actor]
      assert.equal(events[actor].card, c.id)
      assert.ok(!events[actor].paused)
      assert.ok(next.spent.includes(c.id))
      const stolen = Math.min(c.drain || 0, c.value)
      const healed = c.kind === 'heal' ? c.value : stolen
      assert.equal(user.hp, s.units[actor].hp + healed, c.name)
      assert.equal(
        target.hp,
        target.max - (c.kind === 'attack' ? c.value : 0),
        c.name,
      )
      assert.equal(
        user.shield,
        c.guard || c.selfGuard || (c.kind === 'guard' ? c.value : 0),
        c.name,
      )
      assert.equal(
        next.ids[(s.units[actor].slot + (c.steps || 0)) & 7],
        c.id,
        c.name,
      )
      assert.equal(
        next.upcoming.turn,
        s.upcoming.turn + Number(!!c.delay),
        c.name,
      )
    }
})
