import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, act, describe, objective, stats } from './ashes.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { survey } from './journey98.js'
import {
  beginSaga,
  proofs,
  witnesses,
  rescue,
  stories,
  route10,
  available,
} from './saga10.js'
import { ashRun, settleAsh } from './ashCombat.js'
import { profile } from './profile.js'
import { resolve, maneuver } from './engine.js'
import { decide10, journal10 } from './pages10.js'
function home(seed = 7) {
  const w = beginSaga(newWorld(seed))
  w.k97 = birth(2, 1, [3, 7], starter())
  survey(w)
  w.seen = w.cells.map((c) => c.id)
  return w
}
function place(w, key) {
  w.pos = w.cells.find((c) => c.site?.key === key).id
  survey(w)
}
function duel(w, key, p = profile({})) {
  place(w, key)
  assert.ok(act(w, 'fight'), key + JSON.stringify(describe(w)))
  const d = { ashes: w, profile: p }
  const s = ashRun(d).base
  settleAsh(d, { ...s, result: 'Victoire' })
  w.run = null
}
test('Trois preuves, quatre chemins et trois choix de fin, attribution unique même après reprise', () => {
  for (const a of ['mine', 'bell'])
    for (const b of ['ice', 'arches']) {
      const w = home()
      place(w, 'king')
      assert.equal(act(w, 'fight'), '')
      place(w, a)
      assert.equal(act(w, 'fight'), '')
      duel(w, 'raven')
      duel(w, 'tomb')
      const target = w.cells.find((c) => c.site?.key === a).id
      route10(w, target)
      assert.equal(objective(w).goal, target)
      duel(w, a)
      duel(w, b)
      assert.deepEqual(proofs(w), [true, true, true])
      duel(w, 'king')
      assert.equal(w.victory, false)
      assert.ok(w.saga.wins.king)
      for (const key of ['nave', 'wind', 'south']) {
        place(w, key)
        assert.ok(act(w, 'choose10-1'), key)
      }
      assert.ok(rescue(w))
      duel(w, 'king')
      for (const n of [0, 1, 2]) {
        const d = JSON.parse(JSON.stringify(w)),
          p = profile({})
        assert.ok(decide10(d, p, n))
        assert.equal(decide10(d, p, 0), false)
        assert.ok(p.lives99[d.k97.lifeId].finale)
      }
    }
})
test('Les deux voies du Contrat comptent pour un seul témoignage, la vente de la vanne est irréversible', () => {
  const w = home()
  for (const k of ['raven', 'tomb', 'mine', 'bell', 'ice']) duel(w, k)
  place(w, 'nave')
  assert.ok(act(w, 'choose10-1'))
  assert.deepEqual(witnesses(w), [true, false, false])
  place(w, 'south')
  assert.ok(act(w, 'choose10-2'))
  assert.equal(act(w, 'choose10-1'), '')
  assert.equal(rescue(w), false)
})
test('Seize histoires avec deux issues chacune, prix et décisions persistants', () => {
  for (const [key] of stories)
    for (const n of [1, 2]) {
      const w = home()
      w.saga.wins = { raven: true, tomb: true, mine: true, arches: true }
      place(w, key)
      w.k97.copper = 3
      assert.ok(available(w, key))
      assert.ok(act(w, 'choose10-' + n), key)
      const saved = JSON.stringify(w)
      assert.equal(act(w, 'choose10-' + (3 - n)), '')
      assert.equal(saved, JSON.stringify(w))
      assert.ok(journal10(w))
    }
  const w = home()
  w.saga.wins = { raven: true, tomb: true, bell: true, ice: true }
  place(w, 'south')
  assert.equal(act(w, 'choose10-1'), '')
  assert.equal(w.saga.choices.south, undefined)
  place(w, 'ore')
  w.k97.copper = 2
  act(w, 'choose10-1')
  const link = describe(w).actions.find((a) => a.id.startsWith('link10-'))
  assert.ok(link)
  act(w, link.id)
  assert.equal(w.cells[w.pos].site.key, 'arches')
})
test('Combats des gardiens · deux écoles, rotations et un sort par tour, 16 parcours indépendants', () => {
  const tally = {}
  for (let seed = 0; seed < 16; seed++) {
    const w = home(seed + 1)
    act(w, 'story-start')
    place(w, 'cache')
    act(w, 'open')
    for (const key of [
      'raven',
      'tomb',
      seed % 2 ? 'mine' : 'bell',
      seed % 4 < 2 ? 'ice' : 'arches',
      'king',
      'king',
    ]) {
      place(w, key)
      w.hp = stats(w).max
      assert.ok(act(w, 'fight'), key)
      const d = { profile: profile({}), ashes: w },
        name = w.fight.name
      let s = ashRun(d).base
      tally[name] ??= [0, 0]
      tally[name][1]++
      s = play(s)
      if (s.result === 'Victoire') tally[name][0]++
      // Isolate later encounters even if the greedy plan lost.
      settleAsh(d, { ...s, result: 'Victoire', units: [{ hp: 10 }] })
      w.run = null
    }
  }
  console.log(tally)
  for (const [name, [wins]] of Object.entries(tally)) assert.ok(wins > 0, name)
})

function play(s) {
  while (!s.result) {
    assert.ok(s.turn <= 12)
    let best,
      high = -Infinity
    for (let n = -2; n <= 2; n++) {
      let q = s
      for (let j = 0; j < Math.abs(n); j++)
        q = maneuver(q, { type: 'turn', n: Math.sign(n) })
      for (const spell of [null, ...q.book.hand]) {
        const plan = { ...q, spell }
        const { next } = resolve(plan, 1)
        const score =
          next.units[0].hp -
          next.units[1].hp * 2 +
          (next.result === 'Victoire' ? 500 : next.result ? -500 : 0)
        if (score > high) {
          high = score
          best = next
        }
      }
    }
    s = best
  }
  return s
}
import { step, pathTo } from './ashes.js'
import { remaining, sleep } from './travel76.js'
import { territory } from './territory10.js'
test('Traversées continues avec patrouilles, heures, bivouacs et PV persistants', () => {
  let wins = 0,
    battles = 0
  outer: for (let seed = 1; seed <= 16; seed++) {
    const w = home(seed),
      d = { profile: profile({}), ashes: w }
    for (const [key, i] of stories)
      assert.equal(
        territory(
          w,
          w.cells.find((c) => c.site?.key === key),
        ),
        i,
      )
    function fight() {
      battles++
      const s = play(ashRun(d).base)
      settleAsh(d, s)
      w.run = null
      return s.result === 'Victoire'
    }
    act(w, 'story-start')
    for (const key of [
      'cache',
      'raven',
      'tomb',
      seed % 2 ? 'mine' : 'bell',
      seed % 4 < 2 ? 'ice' : 'arches',
      'king',
      'king',
    ]) {
      const id = w.cells.find((c) => c.site?.key === key).id
      const route = pathTo(w, id, { explore: true })
      for (const cell of route) {
        if (remaining(w) < 3) sleep(w, stats(w).max)
        step(w, cell)
        assert.equal(w.pos, cell)
        if (w.fight && !fight()) continue outer
      }
      assert.equal(w.pos, id)
      if (key === 'cache') {
        act(w, 'open')
        continue
      }
      if (!remaining(w)) sleep(w, stats(w).max)
      assert.ok(act(w, 'fight'), key)
      if (!fight()) continue outer
    }
    assert.ok(w.saga.pending)
    wins++
  }
  console.log({ wins, battles })
  assert.ok(wins)
})
