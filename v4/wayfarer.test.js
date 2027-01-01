import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, act, routes75, journey74, describe, stats } from './ashes.js'
import { beginSaga } from './saga10.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { survey } from './journey98.js'
import { remaining, sleep } from './travel76.js'
import { ashRun, settleAsh } from './ashCombat.js'
import { profile } from './profile.js'
import { paths, tales, reach } from './wayfarer.js'
function home(seed = 3) {
  const w = beginSaga(newWorld(seed))
  w.k97 = birth(2, 1, [3, 7], starter())
  w.enemies = []
  w.seen = w.cells.map((c) => c.id)
  survey(w)
  return w
}
const at = (w, k) => w.cells.find((c) => c.site?.key === k).id
test('30 rencontres, 60 issues, quêtes, combats et récompenses à attribution unique', () => {
  assert.equal(paths.length, 30)
  for (const id of paths)
    for (const n of [1, 2]) {
      const w = home()
      w.road12 = { pending: id, jobs: [], done: [], log: [], distance: 5 }
      w.hp = 15
      w.gold = 10
      w.k97.copper = 3
      const o = tales[id][2 + n][1]
      assert.ok(act(w, 'road12-' + n), id)
      assert.ok(!w.road12.pending && w.tradeRoad === w.day)
      const before = JSON.stringify(w)
      assert.equal(act(w, 'road12-' + n), '')
      assert.equal(JSON.stringify(w), before)
      if (o.fight) {
        const d = { profile: profile({}), ashes: w }
        const s = ashRun(d).base
        assert.equal(s.ash.name, o.fight.name)
        settleAsh(d, { ...s, result: 'Victoire' })
        assert.ok(!w.fight && w.gold === 15 + 3 * o.fight.level)
      }
      if (o.task) {
        w.pos = at(w, o.task.site)
        assert.ok(reach(w, stats(w).max))
        assert.equal(reach(w, stats(w).max), '')
        assert.deepEqual(w.road12.jobs, [])
      }
    }
})
test('Aperçu, marche case par case et trajet instantané concordent, même après reprise', () => {
  let events = 0
  for (let seed = 1; seed <= 64; seed++) {
    const w = home(seed)
    if (seed % 2) w.enemies = newWorld(seed).enemies
    const old = structuredClone(w)
    const [trip] = routes75(w, at(w, 'bell'))
    assert.deepEqual(w, old)
    let slow = structuredClone(w)
    for (const id of trip.taken) {
      journey74(slow, [id])
      slow = JSON.parse(JSON.stringify(slow))
    }
    const leg = journey74(w, trip.path)
    assert.deepEqual(leg.taken, trip.taken)
    assert.equal(leg.hours, trip.hours)
    assert.equal(leg.stop, trip.stop)
    assert.equal(leg.contact, trip.contact)
    assert.deepEqual(slow, JSON.parse(JSON.stringify(w)))
    if (leg.discovery) {
      events++
      const id = w.road12.pending
      assert.ok(id)
      assert.deepEqual(journey74(w, trip.path).taken, [])
      assert.equal(id, w.road12.pending)
      assert.ok(act(w, 'road12-0'))
      if (w.pos !== at(w, 'bell'))
        assert.ok(!routes75(w, at(w, 'bell'))[0].discovery)
    }
  }
  assert.ok(events > 10)
})
test('Voyage rapide entre villages connus, sans dépense impossible ni détour factice', () => {
  const w = home(),
    to = at(w, 'east')
  const old = JSON.stringify(w)
  assert.equal(act(w, 'coach'), '')
  assert.equal(JSON.stringify(w), old)
  w.flags.east = true
  w.gold = 3
  assert.equal(act(w, 'coach'), '')
  w.gold = 8
  w.spent = 11
  assert.equal(act(w, 'coach'), '')
  sleep(w, stats(w).max)
  assert.ok(describe(w).actions.some((a) => a.id === 'coach' && !a.disabled))
  w.continueTo = to
  const h = remaining(w)
  assert.ok(act(w, 'coach'))
  assert.equal(w.pos, to)
  assert.equal(w.checkpoint, 'east')
  assert.equal(remaining(w), h - 2)
  assert.equal(w.gold, 4)
  assert.equal(w.continueTo, undefined)
  assert.ok(act(w, 'coach'))
  assert.equal(w.pos, at(w, 'home'))
})
test('Un choix non payable conserve la rencontre et les ressources', () => {
  for (const id of ['trader', 'wolf', 'salt', 'glass']) {
    const w = home()
    w.spent = 12
    w.gold = 0
    w.hp = 1
    w.food = 5
    w.road12 = { pending: id }
    assert.equal(act(w, 'road12-1'), '')
    assert.deepEqual(w.road12, { pending: id })
  }
})
