import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, act, stats } from './ashes.js'
import { ashRun, settleAsh } from './ashCombat.js'
import { birth, grow, trade, findTile, practice } from './khaatys.js'
import { flow, usable, spells } from './magic.js'
import { starter, manage } from './hand.js'
import { cards, maneuver, resolve } from './engine.js'
function encounter(seed = 1, key = 'raven') {
  const w = newWorld(seed)
  w.k97 = birth(seed % 6, (seed + 1) % 6, [3, 7], starter())
  w.seen = w.cells.map((c) => c.id)
  const at = (k) => w.cells.find((c) => c.site?.key === k)
  w.pos = at(key).id
  at('mill').site.done = true
  if (key === 'king') {
    at('raven').site.done = at('mine').site.done = true
    grow(w, 'path', 140)
  }
  act(w, 'fight')
  const data = {
    ashes: w,
    profile: { hero: 4, deck: starter(), level: 9, xp: 99, packs: 0 },
    gear: ['jump'],
  }
  ashRun(data)
  return data
}
test('Maison · écoles, pages, dalles, équipement isolés', () => {
  assert.throws(() => birth(0, 0, [1, 3], starter()))
  assert.throws(() => birth(0, 1, [3, 17], starter()))
  const { ashes: w } = encounter()
  const s = w.run.base
  assert.equal(w.k97.level, 0)
  assert.equal(stats(w).max, 32)
  assert.deepEqual(w.run.gear, [])
  assert.deepEqual([...s.book.hand, ...s.book.draw].sort(), [0, 3, 5, 7, 8])
  assert.deepEqual(
    Object.values(s.crystal.origins).sort(),
    [0, 0, 0, 1, 1, 1, 2, 2],
  )
  assert.equal(s.crystal.origins[1], 0)
  assert.equal(s.crystal.origins[3], 0)
  assert.equal(
    maneuver(encounter(3).ashes.run.base, { type: 'turn', n: 1 }).crank97,
    true,
  )
})
test('60 sorts × huit dalles × active, éteinte ou occultée · reprise exacte', () => {
  const base = encounter().ashes.run.base
  assert.equal(spells.length, 60)
  for (let n = 0; n < 8; n++) {
    const ids = base.ids.map((_, j) => base.ids[(j + n) % 8]),
      id = ids[base.units[0].slot]
    for (const status of [{}, { spent: [id] }, { mute: id }])
      for (let spell = 0; spell < 60; spell++) {
        const s = {
          ...base,
          ...status,
          ids,
          spell,
          book: { ...base.book, hand: [spell] },
        }
        const saved = JSON.stringify(s)
        assert.equal(usable(s, spell), true)
        assert.ok(flow(s, spell).text)
        const plan = resolve(s, 1)
        assert.equal(saved, JSON.stringify(s))
        assert.equal(
          JSON.stringify(plan),
          JSON.stringify(resolve(JSON.parse(saved), 1)),
        )
        assert.ok(
          plan.next.units.every((u) => Number.isFinite(u.hp) && u.hp >= 0),
        )
      }
  }
})
test('Épinglage, défausse et recharge', () => {
  const s = encounter().ashes.run.base
  const [n] = s.book.hand
  const p = manage(s, { type: 'pin', n })
  assert.equal(manage(p, { type: 'discard', n }), null)
  assert.equal(resolve(p, 1).next.book.pin, n)
  assert.equal(resolve({ ...p, spell: n }, 1).next.book.pin, null)
})
test('Économie locale et verrou de combat', () => {
  const { ashes: w } = encounter()
  const k = w.k97
  w.gold = 100
  k.copper = 3
  assert.equal(trade(w, 'ink', 0, null, cards), false)
  w.run = w.fight = null
  grow(w, 'a', 270)
  grow(w, 'a', 270)
  assert.equal(k.level, 6)
  assert.equal(practice(k, 0), true)
  assert.ok(findTile(w, 0))
  for (const op of [
    ['swap', 1, 0],
    ['level', 0],
    ['level', 0],
    ['ink', 0],
    ['ink', 0],
    ['etch', 0, 'Feu'],
  ])
    assert.ok(trade(w, op[0], op[1], op[2], cards))
  assert.equal(w.gold, 69)
  assert.equal(k.copper, 0)
  assert.equal(k.ids[3], 0)
  assert.equal(k.stash[0], 1)
})
test('Mort · le bilan ne peut pas être versé deux fois', () => {
  const d = encounter()
  grow(d.ashes, 'a', 100)
  const end = { result: 'Défaite', units: [{ hp: 0 }] }
  settleAsh(d, end)
  settleAsh(d, end)
  assert.ok(d.ashes.k97.dead)
  assert.equal(d.profile.xp, 39)
  assert.equal(d.profile.packs, 1)
})
test('144 rencontres de référence · trois lieux, six écoles', () => {
  for (const key of ['raven', 'mine', 'king']) {
    let wins = 0,
      turns = 0
    for (let seed = 0; seed < 48; seed++) {
      const d = encounter(seed, key)
      let s = d.ashes.run.base
      while (!s.result) {
        assert.ok(s.turn <= 13)
        turns++
        let best,
          high = -Infinity
        for (let n = -2; n <= 2; n++) {
          let p = s
          for (let j = 0; j < Math.abs(n); j++)
            p = maneuver(p, { type: 'turn', n: Math.sign(n) })
          for (const spell of [null, ...p.book.hand]) {
            const { next } = resolve({ ...p, spell }, p.units[1].hp ? 1 : 2)
            const score =
              next.units[0].hp -
              next.units.slice(1).reduce((a, b) => a + b.hp, 0) +
              (next.result === 'Victoire' ? 500 : next.result ? -500 : 0)
            if (score > high) {
              high = score
              best = next
            }
          }
        }
        s = best
      }
      if (s.result === 'Victoire') {
        wins++
        settleAsh(d, s)
        assert.equal(d.ashes.k97.copper >= 1, true)
      }
    }
    console.log(key, wins, '/48', turns / 48)
    if (key === 'raven') assert.ok(wins >= 40)
  }
})
