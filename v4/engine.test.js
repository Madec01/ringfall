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
test('V4 · 24 dalles distinctes et huit roues valides, dont une sans rare', () => {
  assert.equal(cards.length, 24)
  assert.equal(new Set(cards.map((c) => c.art)).size, 24)
  assert.equal(wheels.length, 8)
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
      [14, 23],
      [7, 17],
      [11, 23],
      [14, 19],
      [14, 23],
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
  assert.deepEqual(life(b.next), [6, 20])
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
    assert.equal(hit.hp, id === 1 ? 20 : 17)
    assert.equal(hit.shield, id === 1 ? 0 : 8)
  }
})
test('V4 · soins plafonnés, Siphon limité à la blessure, zone sans tir allié', () => {
  assert.deepEqual(life(resolve(arrange(7)).next), [14, 23])
  const q = arrange(10)
  q.units[0].hp = 13
  assert.deepEqual(
    resolve(q).next.units.map((u) => [u.hp, u.shield]),
    [
      [14, 4],
      [23, 0],
    ],
  )
  const s = arrange(9)
  s.units[1].hp = 1
  s.units[0].hp = 6
  assert.equal(resolve(s).next.units[0].hp, 7)
  assert.deepEqual(life(resolve(arrange(5, 11, 1, 2), 1).next), [13, 8, 8])
  assert.deepEqual(life(resolve(arrange(11, 5, 1, 2), 2).next), [12, 9, 6])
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
test('Une carte occupée reste éteinte pour les deux camps, puis se recharge', () => {
  const s = resolve(rotate(create(), 1)).next
  const r = resolve(s)
  assert.deepEqual(life(s), life(r.next))
  assert.ok(r.events.every((e) => e.paused))
  assert.deepEqual(r.next.spent, s.spent)
  assert.ok(resolve(rotate(s, 4)).events.every((e) => e.paused))
  const changed = resolve(rotate(s, 1)).next
  assert.ok(!changed.spent.includes(3))
  assert.equal(resolve(rotate(changed, -1)).events[0].card, 3)
  assert.ok(!resolve(rotate(changed, -1)).events[0].paused)
  let q = create()
  for (let n = 0; n < 12; n++) q = resolve({ ...q, ids: s.ids }).next
  assert.equal(q.result, 'Égalité')
  assert.deepEqual(resolve(q).next, q)
})
test('Les épines ne frappent qu’une fois et peuvent éliminer le porteur de l’arme', () => {
  const q = arrange(18, 9, 1, 1)
  q.units[1].hp = 2
  const result = resolve(q)
  assert.equal(result.events[1].units[1].hp, 0)
  assert.equal(result.events[1].units[0].thorns, undefined)
  const a = arrange(18, 22, 1, 11)
  const n = resolve(a)
  assert.deepEqual(life(n.next), [15, 11, 11])
  const hit = arrange(3, 4)
  hit.units[0].hp = 2
  Object.assign(hit.units[1], { shield: 6, thorns: 3, owner: 1 })
  assert.equal(resolve(hit).next.result, 'Défaite')
})
test('Ancrage arrête les rotations, Permutation échange les quatre paires', () => {
  const a = arrange(20, 8)
  a.turn = a.upcoming.turn
  const r = resolve(a)
  assert.equal(r.steps, 0)
  assert.equal(r.next.upcoming.turn, 6)
  assert.equal(r.next.units[0].shield, 4)
  assert.equal(resolve(arrange(21)).steps, 4)
})
test('Source, Bélier et Ricochet respectent leur cible', () => {
  const s = arrange(19)
  s.units[0].hp = 3
  const n = resolve(s)
  assert.equal(n.next.units[0].hp, 9)
  assert.equal(n.steps, -1)
  assert.deepEqual(life(resolve(arrange(22, 3)).next), [10, 19])
  assert.deepEqual(life(resolve(arrange(23, 2, 1, 4), 2).next), [18, 7, 7])
})
test('Les huit modèles couvrent toutes les cartes et une ouverture coûteuse reste rattrapable', () => {
  assert.equal(new Set(wheels.flat()).size, cards.length)
  for (let seed = 0; seed < 256; seed++) {
    let duel = create(wheels[0], 0, seed)
    const t = duel.upcoming.steps
    for (const d of [-1, 2, 2, ...(t < 0 ? [-t - 2] : [3 - t, 1])])
      duel = resolve(rotate(duel, d)).next
    assert.equal(duel.result, 'Victoire')
  }
})
test('Aucune victoire en laissant les huit roues immobiles au départ classique sur 6144 essais', () => {
  for (const ids of wheels)
    for (let e = 0; e < 3; e++)
      for (let seed = 0; seed < 256; seed++) {
        let s = create(ids, e, seed)
        for (let t = 0; t < s.limit && !s.result; t++) s = resolve(s).next
        assert.ok(['Défaite', 'Égalité'].includes(s.result))
      }
})
