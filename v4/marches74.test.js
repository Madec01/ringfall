import test from 'node:test'
import assert from 'node:assert/strict'
import {
  routes75,
  quests,
  newWorld,
  pathTo,
  journey74,
  elapsed,
  step,
  act,
  travelCost,
} from './ashes.js'
import { models74 } from './models74.js'
import { terrain72 } from './terrain72.js'

test('Le trajet le plus rapide peut être plus long en cases', () => {
  const w = {
    pos: 0,
    enemies: [],
    seen: [0, 1, 2, 3, 4, 5, 6],
    cells: [[1, 3], [2], [6], [4], [5], [6], []].map((near, i) => ({
      near,
      terrain: i === 1 || i === 2 ? 'forest' : 'plain',
    })),
  }
  assert.deepEqual(pathTo(w, 6), [3, 4, 5, 6])
  w.cells[5].terrain = 'mountain'
  assert.deepEqual(pathTo(w, 6), [1, 2, 6])
  w.cells[2].terrain = 'water'
  assert.deepEqual(pathTo(w, 6), [])
})
test('Une forêt avance la patrouille de deux heures, sans double déplacement et sans réinitialiser une ancienne journée', () => {
  const w = newWorld(317)
  w.steps = 11
  const dest = w.cells[w.pos].near[0]
  w.cells[dest].terrain = 'forest'
  const start = w.enemies.map((e) => e.pos)
  assert.equal(travelCost(w, dest), 2)
  step(w, dest)
  assert.equal(elapsed(w), 13)
  assert.equal(w.day, 2)
  assert.equal(w.steps, 12)
  w.enemies.forEach((e, i) => {
    assert.notEqual(e.pos, start[i])
    assert.equal(e.next, e.pos)
  })
})
test('Trajets, haltes et combats annoncés restent identiques après reprise', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = newWorld(seed)
    w.seen = w.cells.map((c) => c.id)
    for (const id of w.seen.filter((n) => n % 11 === 0)) {
      const path = pathTo(w, id)
      if (!path.length) continue
      const a = structuredClone(w),
        b = JSON.parse(JSON.stringify(w))
      const preview = journey74(a, path)
      assert.deepEqual(journey74(b, pathTo(b, id)), preview)
      assert.deepEqual(a, b)
      assert.equal(preview.stop, b.pos)
      assert.equal(preview.hours, b.hours)
    }
  }
})
test('Combat annoncé sur une interception et patrouilles suspendues sous terre', () => {
  const w = newWorld(81)
  const before = structuredClone(w.enemies)
  act(w, 'down')
  journey74(w, [1])
  journey74(w, [0])
  act(w, 'up')
  assert.deepEqual(w.enemies, before)
  const p = w.enemies[0],
    id = p.route.find((n) => n !== p.pos)
  w.pos = w.cells[id].near.find((n) => n !== p.pos)
  p.next = id
  const plan = journey74(w, [id, p.pos])
  assert.equal(plan.contact, p.name)
  assert.deepEqual(plan.taken, [id])
})
test('Le décor ne révèle pas les cases cachées et tous les modèles sont disponibles', () => {
  const w = newWorld(74)
  const lib = models74()
  for (const c of w.cells) {
    const hidden = terrain72(c, true)
    assert.equal(hidden.userData.props.length, 0)
    hidden.dispose()
    const tile = terrain72(c, false)
    for (const p of tile.userData.props)
      assert.ok(lib[p.name]?.attributes.normal)
    tile.dispose()
  }
})

test('Un seul départ à travers la brume sans fouiller les coffres ni déclencher de choix facultatifs', () => {
  const w = newWorld(317)
  const goal = quests(w)[3].goal
  const old = structuredClone(w)
  const [trip] = routes75(w, goal)
  assert.deepEqual(w, old)
  assert.equal(trip.taken.length, 8)
  assert.equal(trip.hours, 9)
  assert.ok(!w.seen.includes(goal))
  assert.equal(trip.stop, goal)
  assert.deepEqual(journey74(w, trip.taken), trip)
  assert.equal(w.pos, goal)
  assert.deepEqual(w.bag, old.bag)
  assert.equal(w.checkpoint, 'east')
})
test('Le détour présenté évite les patrouilles sans modifier les heures avant validation', () => {
  const w = newWorld(317)
  const goal = quests(w)[1].goal
  const [direct, safe] = routes75(w, goal)
  assert.ok(direct.contact)
  assert.ok(!safe.contact)
  assert.equal(safe.stop, goal)
  assert.equal(elapsed(w), 0)
  assert.deepEqual(journey74(w, safe.taken), safe)
})
test('Toutes les quêtes lointaines donnent une route ou une interception explicite', () => {
  for (let seed = 0; seed < 30; seed++) {
    const w = newWorld(seed)
    for (const q of quests(w)) {
      if (q.goal === w.pos || q.done) continue
      const [route] = routes75(w, q.goal)
      assert.ok(route.taken.length)
      assert.ok(route.stop === q.goal || route.contact)
      const clone = JSON.parse(JSON.stringify(w))
      assert.deepEqual(journey74(clone, route.taken), route)
    }
  }
})
