import test from 'node:test'
import assert from 'node:assert/strict'
import {
  wheels,
  cards,
  resolve,
  maneuver,
  effective,
  eventFor,
} from './engine.js'
import { startTrip, service, embark, conclude, offers } from './expedition.js'
import { trial } from './trials.mjs'

const camp = (n) => ({
  ...startTrip(wheels[0], ['swap', 'jump'], 22),
  trail: Array(n).fill({ won: true }),
  embers: 6,
})
const battle = (n, site, kind = 'rest') =>
  embark(camp(n), site, { kind }).fight.base
test('La forge suit la dalle dans les deux camps et ne modifie pas le modèle', () => {
  const t = camp(1),
    original = structuredClone(t)
  const q = embark(t, 'coals', { kind: 'forge', a: 0 })
  const s = q.fight.base
  assert.equal(q.embers, 4)
  assert.deepEqual(t, original)
  for (const i of [0, 1]) {
    const m = structuredClone(s)
    m.ids = [...wheels[0]]
    const slot = m.units[i].slot
    ;[m.ids[0], m.ids[slot]] = [m.ids[slot], m.ids[0]]
    m.spent = m.ids.filter((id) => id !== 0)
    assert.equal(effective(m, 0).value, cards[0].value + 3)
    const victim = i ? 0 : 1
    assert.equal(
      resolve(m).next.units[victim].hp,
      m.units[victim].hp - cards[0].value - 3,
    )
  }
  assert.equal(service({ ...t, embers: 0 }, { kind: 'forge', a: 0 }), null)
  assert.equal(embark(t, 'janus', { kind: 'rest' }), null)
})
test('Marchand, échange et talismans restent propres au voyage', () => {
  const t = camp(2),
    [id] = offers(t)
  assert.deepEqual(offers(t), offers(JSON.parse(JSON.stringify(t))))
  assert.equal(service(t, { kind: 'market', a: 0, b: id }).ids[0], id)
  const rare = {
    ...t,
    ids: [...cards.filter((c) => c.rarity === 3).map((c) => c.id), 0, 1],
  }
  assert.equal(new Set(offers(rare)).size, 3)
  assert.equal(service(camp(1), { kind: 'swap', a: 1, b: 2 }).ids[1], 2)
  const s = battle(2, 'tide', 'spring')
  assert.equal(s.points, 3)
  assert.equal(resolve(s).next.points, 2)
  const q = { ...camp(4), hp: 7 }
  assert.equal(service(q, { kind: 'rest' }).hp, 23)
})
test('Le pacte permet vraiment trois activations différentes', () => {
  let s = battle(3, 'elite', 'pact')
  assert.equal(s.units[0].hp, 25)
  s.spent = [s.ids[0]]
  s = maneuver(s, { type: 'wake', n: 0 })
  s = maneuver(s, { type: 'swap', n: 0 })
  s = maneuver(s, { type: 'jump', n: 2 })
  assert.equal(s.used.length, 3)
  assert.equal(service({ ...camp(3), hp: 5 }, { kind: 'pact' }), null)
})
test('La chasse termine immédiatement le tour, la défense exige une élimination', () => {
  const s = battle(0, 'gate', 'march')
  s.units[1].hp = 1
  s.units[0].slot = 0
  const r = resolve(s, 1)
  assert.equal(r.events.length, 1)
  assert.equal(r.next.result, 'Victoire')
  const f = battle(1, 'frost')
  f.turn = f.limit
  f.spent = f.ids
  assert.equal(resolve(f).next.result, 'Défaite')
  f.units[1].hp = 0
  assert.equal(resolve(f).next.result, 'Victoire')
})
test('Marée et gel restent identiques après rechargement', () => {
  for (const [n, k] of [
    [1, 'frost'],
    [2, 'tide'],
  ]) {
    const s = battle(n, k)
    s.turn = 2
    const before = JSON.stringify(s),
      r = resolve(s)
    assert.deepEqual(r, resolve(JSON.parse(before)))
    assert.equal(JSON.stringify(s), before)
    if (n === 1) assert.ok(r.next.spent.includes(s.upcoming.ice))
    else {
      const [a, b] = s.upcoming.pair
      assert.equal(r.next.ids[s.ids.indexOf(a)], b)
    }
  }
})
test('Janus annonce les explosions et subit au plus un impact', () => {
  const s = battle(4, 'janus')
  s.units[1].hp = s.units[2].hp = 23
  s.spent = s.ids
  const q = resolve(s).next
  assert.ok(q.enraged)
  assert.deepEqual(q.upcoming, eventFor(q, 2))
  q.upcoming.blast = q.units.map((u) => u.slot)
  q.spent = q.ids
  const r = resolve(q)
  assert.deepEqual(
    r.next.units.map((u) => u.hp),
    [26, 16, 16],
  )
})
test('Une seule récompense par étape, aucune après une défaite', () => {
  const t = embark(camp(1), 'coals', { kind: 'rest' })
  assert.equal(conclude(t), t)
  t.fight.base.result = 'Victoire'
  const q = conclude(t)
  assert.equal(q.embers, t.embers + 4)
  assert.equal(conclude(q), q)
  t.fight.base.result = 'Défaite'
  assert.equal(conclude(t).phase, 'lost')
  assert.equal(conclude(t).embers, t.embers)
})
test('Deux parcours complets et reproductibles sur la roue de départ', () => {
  for (const risk of [true, false]) {
    const t = trial(0, 0, risk)
    assert.equal(t.phase, 'won')
    assert.equal(t.trail.length, 5)
    assert.deepEqual(t, trial(0, 0, risk))
  }
})
