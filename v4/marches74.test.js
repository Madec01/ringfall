import { extend, sleep, remaining, migrate, capacity } from './travel76.js'
import { activity, resolveAshes } from './ashes.js'
function checkLeg(w, leg) {
  const { path, name, total, loss, unknown, stopover, ...expected } = leg
  const before = w.hp
  assert.deepEqual(
    journey74(
      w,
      stopover == null ? path : path.slice(0, path.indexOf(stopover) + 1),
    ),
    expected,
  )
  assert.equal(before - w.hp, loss)
}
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
  w.spent = 11
  const dest = w.cells[w.pos].near[0]
  w.cells[dest].terrain = 'forest'
  const start = w.enemies.map((e) => e.pos)
  assert.equal(travelCost(w, dest), 2)
  step(w, dest)
  assert.equal(elapsed(w), 11)
  assert.ok(extend(w))
  step(w, dest)
  assert.equal(elapsed(w), 13)
  assert.equal(w.day, 1)
  assert.equal(w.hp, 31)
  assert.equal(w.steps, 12)
  w.enemies.forEach((e, i) => {
    assert.notEqual(e.pos, start[i])
    if (e.role === 'Nocturne') return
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
  const [, trip] = routes75(w, goal)
  assert.deepEqual(w, old)
  assert.equal(trip.taken.length, 8)
  assert.equal(trip.hours, 10)
  assert.ok(!w.seen.includes(goal))
  assert.equal(trip.stop, goal)
  checkLeg(w, trip)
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
  checkLeg(w, safe)
})
test('Toutes les quêtes lointaines donnent une route ou une interception explicite', () => {
  for (let seed = 0; seed < 30; seed++) {
    const w = newWorld(seed)
    for (const q of quests(w)) {
      if (q.goal === w.pos || q.done) continue
      const [route] = routes75(w, q.goal)
      assert.ok(route.taken.length)
      assert.ok(route.stop === q.goal || route.contact || route.halt)
      const clone = JSON.parse(JSON.stringify(w))
      checkLeg(clone, route)
    }
  }
})
test('La marche s’arrête avant un terrain trop coûteux, même après rechargement', () => {
  const w = newWorld(317)
  w.spent = 11
  const dest = w.cells[w.pos].near[0]
  w.cells[dest].land = 'marsh'
  const [leg] = routes75(w, dest)
  assert.ok(leg.halt)
  assert.deepEqual(leg.taken, [])
  checkLeg(w, leg)
  assert.equal(remaining(w), 1)
  w.hp = 2
  assert.ok(extend(w))
  assert.ok(!extend(w))
  const next = JSON.parse(JSON.stringify(w))
  checkLeg(next, routes75(w, dest)[0])
  assert.equal(next.hp, 1)
  assert.equal(next.pos, dest)
  assert.equal(next.day, 1)
  assert.equal(remaining(next), 2)
})
test('Bivouac, disette, caravane et auberge payante sans dette ni impasse', () => {
  const w = newWorld(4)
  w.hp = 4
  sleep(w, 32)
  assert.deepEqual([w.hp, w.food, remaining(w), w.day], [12, 2, 12, 2])
  act(w, 'food')
  assert.equal(w.gold, 7)
  assert.equal(w.food, 3)
  w.gold = 0
  w.food = 0
  assert.equal(act(w, 'rest'), '')
  sleep(w, 32)
  assert.deepEqual([w.hp, w.food, remaining(w)], [16, 0, 8])
  w.gold = 4
  act(w, 'rest')
  assert.deepEqual([w.gold, w.hp, w.food, remaining(w)], [0, 32, 0, 12])
})
test('Sac, fouille unique et forêt', () => {
  const w = newWorld(317)
  act(w, 'buy23')
  assert.equal(capacity(w), 7)
  w.pos = w.cells.find(
    (c) => c.land === 'marsh' && !w.enemies.some((u) => u.route.includes(c.id)),
  ).id
  activity(w, true)
  activity(w, true)
  assert.equal(w.food, 4)
  assert.equal(remaining(w), 11)
  w.cells[w.pos].land = 'forest'
  w.hp = 1
  sleep(w, 32)
  assert.equal(w.hp, 13)
  w.equipped.charm = 22
  assert.equal(travelCost(w, w.pos), 1)
})
test('Migration 7.4 en pleine journée, y compris sous terre', () => {
  const w = newWorld(21)
  act(w, 'down')
  for (const u of w.surface.enemies) u.route = u.route.slice(0, 2)
  delete w.travel76
  delete w.food
  delete w.spent
  w.hours = 29
  w.day = 3
  migrate(w)
  const saved = structuredClone(w)
  migrate(w)
  assert.deepEqual(w, saved)
  assert.equal(remaining(w), 7)
  assert.equal(w.food, 3)
  act(w, 'up')
  assert.ok(w.enemies.some((u) => u.route.length === 3))
})
test('Une visite, une étape imposée et une heure par combat, sans double facturation', () => {
  const w = newWorld(317)
  const goal = quests(w)[3].goal
  const options = routes75(w, goal)
  assert.deepEqual(
    options.map((x) => x.name),
    ['Rapide', 'Prudent', 'Exploration'],
  )
  assert.ok(options[2].stopover != null)
  checkLeg(structuredClone(w), options[2])
  const n = options[1].path[2]
  assert.ok(routes75(w, goal, n).every((r) => r.path.includes(n)))
  checkLeg(w, options[0])
  assert.ok(w.fight)
  const h = elapsed(w)
  resolveAshes(w, true, 18)
  resolveAshes(w, true, 18)
  assert.equal(elapsed(w), h + 1)
})

test('Berges de Khaatys · faune déterministe, ponts dégagés et géométries finies', () => {
  const w = newWorld(21),
    lib = models74()
  const found = new Set()
  for (const c of w.cells) {
    const tile = terrain72({ ...c, banks: [0, Math.PI] }, false)
    for (const p of tile.userData.props) {
      found.add(p.name)
      if (c.terrain === 'bridge') assert.notEqual(p.name, 'Canard')
      assert.ok([p.x, p.y, p.z, p.angle, p.size].every(Number.isFinite))
    }
    tile.dispose()
  }
  for (const name of [
    'Mouton',
    'Canard',
    'Nenuphar37',
    'Massette37',
    'Charrette36',
    'Grotte37',
    'Puits',
    'Fontaine',
    'Ruche37',
  ]) {
    assert.ok(found.has(name), name)
    for (const a of Object.values(lib[name].attributes))
      assert.ok(a.array.every(Number.isFinite), name)
  }
})
