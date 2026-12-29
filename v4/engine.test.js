import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cards,
  wheels,
  valid,
  create,
  rotate,
  resolve,
  maneuver,
  effective,
} from './engine.js'
import { create as legacy } from '../rules.js'

function arrange(hero, enemy = 2, index = 0, right = 7) {
  const s = create(undefined, index)
  // Références de dégâts indépendantes des PV de départ des scénarios.
  const pools = [
    [14, 23],
    [18, 14, 11],
    [19, 21, 19],
    [26, 56, 56],
  ][index]
  s.units.forEach((u, i) => (u.hp = u.max = pools[i]))
  const slots = s.units.map((u) => u.slot)
  const queue = [hero, enemy, ...(index ? [right] : [])]
  const pool = cards.map((c) => c.id).filter((i) => !queue.includes(i))
  s.ids = s.ids.map((_, i) => queue[slots.indexOf(i)] ?? pool.shift())
  return s
}
const life = (s) => s.units.map((u) => u.hp)
test('V4 · 60 dalles distinctes et quatorze roues valides, dont une sans rare', () => {
  assert.equal(cards.length, 60)
  assert.equal(new Set(cards.map((c) => c.art)).size, 60)
  assert.equal(wheels.length, 14)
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
      [22, 27],
      [15, 21],
      [19, 27],
      [22, 23],
      [22, 27],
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
  dead.units[1].slot = 7
  dead.units[2].slot = 1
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
  for (let i = 0; i < 4; i++)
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
test('Deux manœuvres, déplacement circulaire, annulation et refus sans mutation', () => {
  const s = create()
  const original = JSON.stringify(s)
  const move = (q, n) => maneuver(q, { type: 'move', n })
  const m = move(s, 3)
  assert.equal(m.points, 1)
  assert.deepEqual(m.ids, s.ids)
  assert.equal(m.units[0].slot, 3)
  const r = maneuver(m, { type: 'turn', n: 1 })
  assert.equal(r.points, 0)
  assert.equal(r.units[0].slot, 3)
  assert.deepEqual(r.ids, rotate(s, 1).ids)
  assert.equal(move(r, 2), null)
  assert.equal(maneuver(r, { type: 'turn', n: -1 }), null)
  assert.equal(resolve(r).next.points, 2)
  assert.equal(JSON.stringify(s), original)
  for (const n of [4, 0, 2, 6, -1, 8, 2.4]) assert.equal(move(s, n), null)
  const q = create(undefined, 1)
  q.units[0].slot = 0
  assert.equal(move(q, 7), null)
  assert.equal(move(q, 1), null)
  q.units[1].hp = 0
  assert.equal(move(q, 7).units[0].slot, 7)
})
test('Deux reliques gratuites par rencontre, sans dépense sur action impossible', () => {
  const s = create()
  assert.equal(maneuver(s, { type: 'wake', n: 4 }), null)
  assert.equal(maneuver(s, { type: 'jump', n: 0 }), null)
  const j = maneuver(s, { type: 'jump', n: 7 })
  assert.equal(j.units[0].slot, 7)
  assert.equal(maneuver(j, { type: 'jump', n: 5 }), null)
  const p = maneuver(j, { type: 'swap', n: 7 })
  assert.deepEqual(p.ids, [7, 1, 2, 3, 4, 5, 6, 0])
  assert.equal(p.points, 2)
  assert.deepEqual(s.used, [])
  const a = resolve(p).next
  assert.deepEqual(a.used, ['jump', 'swap'])
  assert.equal(maneuver(a, { type: 'wake', n: 7 }), null)
  const q = resolve(s).next
  const w = maneuver(q, { type: 'wake', n: 4 })
  assert.equal(resolve(q).events[0].paused, true)
  assert.ok(!resolve(w).events[0].paused)
  assert.deepEqual(w.spent, [0])
  assert.equal(maneuver(w, { type: 'wake', n: 0 }), null)
})
test('Janus partage ses PV, y compris les soins. Pas de zone en double', () => {
  const s = arrange(5, 3, 3, 7)
  const a = resolve(s, 2)
  assert.deepEqual(life({ units: a.events[0].units }), [26, 50, 50])
  assert.deepEqual(life(a.next), [18, 54, 54])
  s.units[1].hp = s.units[2].hp = 6
  assert.equal(resolve(s, 1).events.length, 1)
  assert.deepEqual(life(resolve(s, 2).next), [26, 0, 0])
  s.units[1].hp = s.units[2].hp = 28
  s.units[0].slot = 1
  const n = resolve(s, 2).next
  assert.deepEqual(
    n.units.map((u) => u.slot),
    [1, 6, 7],
  )
})
test('Siège fixe, gravure mobile, fin de bonus et report prévisible', () => {
  const s = arrange(3, 2, 2, 4)
  assert.equal(rotate(s, 3).fort, 1)
  assert.equal(resolve(s, 2).events[0].units[2].hp, 14)
  const b = create(undefined, 3)
  b.turn = 2
  const id = b.upcoming.engrave
  const n = resolve(b).next
  assert.equal(n.rune, id)
  assert.equal(effective(rotate(n, 2), id).value, cards[id].value + 3)
  assert.equal(resolve(n).next.rune, null)
  assert.notEqual(n.upcoming.steps, 0)
  const r = arrange(14, 3, 3, 4)
  r.turn = 2
  assert.deepEqual(resolve(r).next.upcoming, { ...r.upcoming, turn: 3 })
})
test('Les modèles couvrent les 60 cartes. Toute manœuvre reste rejouable', () => {
  assert.equal(new Set(wheels.flat()).size, 60)
  for (const ids of wheels)
    for (let e = 0; e < 4; e++)
      for (let seed = 0; seed < 8; seed++) {
        let q = create(ids, e, seed, seed)
        while (!q.result) {
          const m =
            maneuver(q, { type: 'move', n: (q.units[0].slot + 1) & 7 }) || q
          const t = maneuver(m, { type: 'turn', n: 1 })
          const r = resolve(t, 2)
          assert.deepEqual(r, resolve(JSON.parse(JSON.stringify(t)), 2))
          const living = r.next.units.filter((u) => u.hp)
          assert.equal(new Set(living.map((u) => u.slot)).size, living.length)
          q = r.next
        }
        assert.ok(q.turn <= q.limit)
      }
})
test('Après une dalle éteinte, une attaque libre prime sur la poursuite et le premier arrivé réserve sa place', () => {
  const s = create(undefined, 1)
  s.ids = [3, 4, 5, 7, 2, 6, 8, 1]
  s.spent = [1, 4]
  const outcome = resolve(s)
  assert.deepEqual(
    outcome.next.units.map((u) => u.slot),
    [4, 0, 2],
  )
  assert.deepEqual(
    outcome.events.map((e) => !!e.paused),
    [false, true, true],
  )
  assert.deepEqual(outcome.notes, ['Assassin ↻', 'Vagabond ↻'])
  assert.deepEqual(resolve(s), outcome)
})
test('Les deux faces de Janus restent adjacentes et ne sautent jamais sur le héros', () => {
  for (let slot = 1; slot < 7; slot++) {
    const q = create(undefined, 3)
    q.units[0].slot = slot
    q.units[1].hp = q.units[2].hp = 24
    q.spent = q.ids
    const [h, a, b] = resolve(q).next.units
    assert.equal((b.slot - a.slot + 8) % 8, 1)
    assert.notEqual(a.slot, h.slot)
    assert.notEqual(b.slot, h.slot)
  }
})
test('Rouages conserve ses huit cartes et expose le héros à une attaque dès le premier tour', () => {
  const s = create(wheels[3])
  assert.deepEqual(s.ids, [17, 8, 16, 1, 13, 3, 14, 5])
  const p = resolve(s)
  assert.equal(p.events[1].card, 17)
  assert.equal(p.next.units[0].hp, s.units[0].hp - 6)
  assert.equal(p.steps, 2)
})
import { daily } from './daily.js'
test('365 défis reproductibles, deux menaces et une victoire réalisable dans le délai', () => {
  for (let day = 20000; day < 20365; day++) {
    const { base, path } = daily(day)
    assert.ok(path.length >= 3 && path.length <= 5)
    assert.ok(
      base.units
        .slice(1)
        .every((u) => cards[base.ids[u.slot]].kind === 'attack'),
    )
    let s = { ...base, limit: path.length }
    for (const { ops, target } of path) {
      for (const op of ops) s = maneuver(s, op)
      s = resolve(s, target).next
    }
    assert.equal(s.result, 'Victoire')
  }
  assert.deepEqual(daily(123), daily(123))
})
