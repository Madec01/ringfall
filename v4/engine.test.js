import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, wheels, valid, create, rotate, resolve } from './engine.js'
import { create as legacy } from '../rules.js'

function arrange(hero, enemy = 2, index = 0, right = 7) {
  const s = create(undefined, index)
  const slots = [4, s.units[1].slot, 1]
  const queue = [hero, enemy, ...(index ? [right] : [])]
  const pool = cards.map((c) => c.id).filter((i) => !queue.includes(i))
  s.ids = s.ids.map((_, i) => queue[slots.indexOf(i)] ?? pool.shift())
  return s
}
const life = (s) => s.units.map((u) => u.hp)
test('V4 · 18 dalles distinctes et six roues valides, dont une sans rare', () => {
  assert.equal(cards.length, 18)
  assert.equal(new Set(cards.map((c) => c.art)).size, 18)
  assert.equal(wheels.length, 6)
  assert.ok(wheels.every(valid))
  assert.ok(wheels[5].every((i) => !cards[i].rarity))
  for (const wrong of [
    null,
    [0, 1],
    [0, 1, 2, 3, 4, 5, 6, 6],
    [1, 2, 3, 4, 5, 6, 7, 90],
    [0, 2, 4, 6, 7, 8, 10, 13],
  ])
    assert.ok(!valid(wrong))
})
test('V4 · cinq choix, huit cartes solidaires et annulation exacte', () => {
  const s = create()
  for (let n = -8; n <= 8; n++) {
    const q = rotate(s, n)
    s.ids.forEach((id, i) => assert.equal(q.ids[(i + n) & 7], id))
    assert.deepEqual(rotate(q, -n), s)
  }
  assert.deepEqual(
    [-2, -1, 0, 1, 2].map((n) => life(resolve(rotate(s, n)).next)),
    [
      [14, 20],
      [8, 14],
      [11, 20],
      [14, 16],
      [14, 20],
    ],
  )
})
test('V4 · une cible éliminée ne joue pas, le Vagabond se déplace s’il survit', () => {
  const s = arrange(0, 3, 1, 1)
  const a = resolve(s, 2)
  assert.deepEqual(
    a.events.map((e) => e.actor),
    [0, 1],
  )
  assert.equal(a.next.units[2].hp, 0)
  const b = resolve(s, 1)
  assert.deepEqual(
    b.events.map((e) => e.actor),
    [0, 1, 2],
  )
  assert.equal(b.next.units[2].slot, 0)
  assert.equal(b.events[2].units[2].slot, 1)
})
test('V4 · garde remplacée, expiration et protection du Gardien', () => {
  const s = arrange(6, 4)
  let n = resolve(s).next
  assert.deepEqual(
    n.units.map((u) => u.shield),
    [12, 8],
  )
  n.ids = arrange(0, 3).ids
  const b = resolve(n)
  assert.deepEqual(life(b.next), [6, 17])
  assert.deepEqual(
    b.next.units.map((u) => u.shield),
    [0, 0],
  )
  const q = arrange(0, 4, 2, 3)
  const r = resolve(q)
  assert.equal(r.events[1].target, 2)
  assert.equal(r.next.units[2].shield, 8)
  const dead = r.next
  dead.units[1].hp = 1
  dead.ids = [3, 7, 1, 2, 0, 5, 6, 4]
  assert.equal(resolve(dead, 1).next.units[2].shield, 0)
})
test('V4 · le Marteau brise avant la frappe, l’Aiguille traverse sans briser', () => {
  for (const id of [1, 12]) {
    const s = arrange(id)
    Object.assign(s.units[1], { shield: 8, owner: 1 })
    const hit = resolve(s).events[0].units[1]
    assert.equal(hit.hp, id === 1 ? 18 : 15)
    assert.equal(hit.shield, id === 1 ? 0 : 8)
  }
})
test('V4 · soins plafonnés, Siphon limité à la blessure, zone sans tir allié', () => {
  assert.deepEqual(life(resolve(arrange(7)).next), [14, 20])
  const q = arrange(10)
  q.units[0].hp = 13
  assert.deepEqual(
    resolve(q).next.units.map((u) => [u.hp, u.shield]),
    [
      [14, 4],
      [20, 0],
    ],
  )
  const s = arrange(9)
  s.units[1].hp = 1
  s.units[0].hp = 6
  assert.equal(resolve(s).next.units[0].hp, 7)
  assert.deepEqual(life(resolve(arrange(5, 11, 1, 2), 1).next), [17, 8, 8])
  assert.deepEqual(life(resolve(arrange(11, 5, 1, 2), 2).next), [16, 9, 6])
})
test('V4 · cartes mécaniques, rotation cumulée, report et reprise sans second tirage', () => {
  const s = arrange(13, 16)
  assert.deepEqual(resolve(s).next.ids, rotate(s, 1).ids)
  const q = arrange(14, 8)
  q.turn = q.upcoming.turn
  const r = resolve(q)
  assert.deepEqual(r.next.upcoming, { ...q.upcoming, turn: q.turn + 1 })
  assert.equal(r.steps, 1)
  const u = r.next
  u.ids = arrange(17, 2).ids
  const a = resolve(u)
  assert.equal(a.steps, q.upcoming.steps - 1)
  assert.equal(a.next.upcoming.turn, u.turn + 3)
  assert.deepEqual(a, resolve(JSON.parse(JSON.stringify(u))))
  assert.equal(resolve(a.next).next.upcoming.turn, a.next.upcoming.turn)
})
test('V4 · prévision pure rejouable, moteur V3 indépendant', () => {
  const v3 = JSON.stringify(legacy())
  for (let i = 0; i < 3; i++)
    for (const ids of wheels)
      for (let d = -2; d <= 2; d++) {
        const s = create(ids, i, 99, d)
        const frozen = JSON.stringify(s)
        const a = resolve(s)
        assert.equal(JSON.stringify(s), frozen)
        assert.deepEqual(resolve(JSON.parse(frozen)), a)
        assert.deepEqual(a.next.ids, rotate(s, a.steps).ids)
        for (const event of a.events)
          assert.equal(event.card, s.ids[s.units[event.actor].slot])
      }
  assert.equal(JSON.stringify(legacy()), v3)
})
test('V4 · victoire, défaite, égalité bornée et reprise terminale', () => {
  for (const [id, foe, end] of [
    [0, 2, 'Victoire'],
    [2, 0, 'Défaite'],
    [6, 2, 'Égalité'],
  ]) {
    let s = arrange(id, foe)
    const initial = s.ids
    for (let t = 0; t < 12 && !s.result; t++) {
      s = resolve({ ...s, ids: initial }).next
    }
    assert.equal(s.result, end)
    assert.deepEqual(resolve(s).next, s)
  }
})
test('V4 · ne jamais tourner depuis la position classique ne remporte aucun des 768 essais', () => {
  // Une ouverture coûteuse (−6 PV) reste rattrapable même après la fracture.
  for (let seed = 0; seed < 256; seed++) {
    let duel = create(wheels[0], 0, seed)
    for (const d of [-1, 2, 0, -duel.upcoming.steps])
      duel = resolve(rotate(duel, d)).next
    assert.deepEqual(life(duel), [8, 0])
    assert.equal(duel.result, 'Victoire')
  }
  for (let e = 0; e < 3; e++)
    for (let seed = 0; seed < 256; seed++) {
      let s = create(wheels[0], e, seed)
      for (let t = 0; t < s.limit && !s.result; t++) s = resolve(s).next
      assert.ok(['Défaite', 'Égalité'].includes(s.result))
    }
})
