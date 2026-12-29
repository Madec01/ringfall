import test from 'node:test'
import assert from 'node:assert/strict'
import { battle, profile } from './journey.js'
import { resolve, move, card } from './rules.js'
import { spinBoard } from './boards.js'
test('Fracture annoncée, identique après annulation, sauvegarde et reprise', () => {
  const seen = new Set()
  for (let seed = 1; seed <= 36; seed++) {
    let s = battle(profile(), null, 0, 0, seed)
    const e = s.upcoming
    seen.add(e.ring)
    s = resolve(resolve(s).next).next
    assert.deepEqual(e, s.upcoming)
    const saved = JSON.stringify(s)
    assert.deepEqual(move(s, 2, 1).upcoming, e)
    assert.equal(JSON.stringify(s), saved)
    const expected = spinBoard(s, e.ring, e.steps)
    const n = resolve(s).next
    assert.deepEqual(n.rings, expected.rings)
    assert.deepEqual(n, resolve(JSON.parse(saved)).next)
    assert.deepEqual(resolve(n).next.rings, n.rings)
    assert.equal(n.upcoming.turn, 6)
  }
  assert.equal(seen.size, 3)
})
import { schedule, visibleRings, price } from './events.js'
import { expedition } from './journey.js'
import { order, reflects } from './opponents.js'
import { frozen } from './boards.js'
import { intent } from './rules.js'
function due(board, kind) {
  const s = battle(profile(), null, 0, board, 145)
  s.turn = 2
  s.upcoming = schedule(s, 2, kind)
  s.deck = [56, 117, 59, 3]
  return s
}
test('Citadelle neutralise et Éternité reporte le même tirage sans modifier la sauvegarde', () => {
  const s = due(0, 'fracture'),
    e = { ...s.upcoming }
  const c = resolve(card(s, 56, 1)).next
  assert.deepEqual(c.rings, s.rings)
  assert.equal(c.upcoming.turn, 5)
  const d = resolve(card(s, 117, 1)).next
  assert.deepEqual(d.upcoming, { ...e, turn: 3 })
  assert.deepEqual(resolve(d).next.rings, spinBoard(d, e.ring, e.steps).rings)
  assert.deepEqual(s.upcoming, e)
})
test('Surcharge, gel, dérogation du Pacte et expiration', () => {
  const s = resolve(due(1, 'overload')).next
  const { free, ring } = s.active
  assert.equal(price(s, ring), 2)
  const q = move(move(s, ring, 1), free, 1)
  assert.equal(q.ap, 1)
  assert.equal(price(q, free), 1)
  assert.equal(move(q, ring, 1), null)
  assert.equal(resolve(q).next.active, undefined)
  const g = resolve(due(3, 'lock')).next
  g.active = { ...g.active, ring: 0 }
  assert.equal(frozen(g), 0)
  assert.equal(move(g, 0, 1), null)
  assert.equal(card(g, 3, 0), null)
  assert.equal(card(g, 59, 1).rings[0][7], 'Vide')
})
test('Les Jumeaux changent de siège après la marée et l’inversion, la cible suit', () => {
  const s = due(2, 'invert'),
    { slot, ring } = s.upcoming
  const r = spinBoard(s, 1, -1).rings
  const n = resolve(s).next
  assert.equal(n.rings[ring][slot], r[ring][slot + 4])
  assert.equal(n.rings[ring][slot + 4], r[ring][slot])
  assert.equal(n.units[n.target].identity, s.units[s.target].identity)
  assert.equal(n.units[1].identity, 2)
  assert.equal(n.units[1].slot, 7)
  assert.deepEqual(n, resolve(JSON.parse(JSON.stringify(s))).next)
})
test('Éclipse réversible, mutation durable, conjonction et miroir', () => {
  const s = due(4, 'eclipse')
  s.upcoming.action = 'Épée'
  const n = resolve(s).next
  assert.equal(visibleRings(n)[0][4], 'Vide')
  assert.equal(intent(n, 0).action, 'Vide')
  assert.equal(visibleRings(resolve(n).next)[0][4], 'Épée')
  const m = resolve(due(4, 'mutation')).next
  assert.deepEqual(m.rings, resolve(m).next.rings)
  const a = resolve(due(3, 'align')).next
  a.active.element = a.rings[1][4]
  assert.match(intent(a, 0).detail, /conjonction temporaire/)
  assert.equal(intent(a, 1).property, a.rings[2][4])
})
test('Gravures et résonance des trois couronnes dans les deux phases', () => {
  const p = profile(),
    run = {
      ...expedition(p, false, 23),
      board: 5,
      step: 6,
      upgrades: [[0, 4, 'mark']],
    }
  const s = battle(p, run)
  s.units[1].hp = Math.floor(s.units[1].max / 2)
  s.upcoming = schedule(s, 1, 'resonate')
  const n = resolve(s).next
  assert.equal(n.phase, 2)
  for (const phase of [1, 2]) {
    const q = move({ ...n, phase }, 0, 1)
    assert.equal(q.ap, 2)
    assert.equal(q.marks[0][5], 3)
    for (let i = 0; i < 3; i++)
      assert.deepEqual(
        q.rings[i],
        spinBoard({ ...n, board: 0 }, i, i === 3 - phase ? 1 : i === 0 ? 1 : -1)
          .rings[i],
      )
    assert.deepEqual(move(q, 0, 1).rings, spinBoard(q, 0, 1).rings)
  }
})
test('Priorités, phase d’Orion, riposte et absence d’événement après élimination', () => {
  const s = due(4, 'mutation')
  s.units[1].hp = 30
  s.rings[0][4] = 'Bouclier'
  s.rings[0][7] = 'Arc'
  assert.equal(order(s)[0], 0)
  const n = resolve(s).next
  assert.equal(reflects(n, 1), true)
  assert.ok(n.riposte >= 8)
  s.units[0].hp = 1
  s.rings[0][4] = 'Vide'
  assert.equal(resolve(s).next.result, 'Défaite')
  assert.equal(resolve(s).next.lastEvent, undefined)
})
import { finish } from './journey.js'
test('Élite, équipement partagé, profil conservé et XP de campagne réduite en reprise', () => {
  const p = profile(),
    run = {
      ...expedition(p, false, 45),
      step: 2,
      elite: 2,
      upgrades: [
        [0, 7, 'Marteau'],
        [0, 7, 'swap'],
        [0, 0, 'mark'],
      ],
    }
  run.passives.delay = 1
  const s = battle(p, run)
  assert.equal(s.upcoming.turn, s.period + 1)
  assert.equal(s.rings[0][0], 'Marteau')
  assert.equal(move(s, 0, -1).marks[0][7], 3)
  s.result = 'Victoire'
  finish(p, s, run)
  assert.equal(run.gold, 60)
  assert.equal(run.passives.attack, 2)
  const c = battle(p, null, 0, 0, 15)
  c.result = 'Victoire'
  c.units[1].hp = c.units[2].hp = 0
  const first = finish(p, c, null)
  const replay = finish(p, c, null)
  assert.ok(first.xp > replay.xp)
  assert.equal(replay.xp, 20)
})
