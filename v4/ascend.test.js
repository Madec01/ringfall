import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wheels, resolve } from './engine.js'
import { voyage, embark, conclude, sites, service } from './expedition.js'
import { chart, loot, claim, nextSeed } from './roads.js'
import { availableRank } from './ascend.js'
import { pick } from './trials.mjs'
import { enchant, starter } from './hand.js'

const run = (seed, rank = 0, long = true) =>
  voyage(wheels[0], ['swap', 'wake'], seed, false, long, rank)
test('Dix combats, six royaumes sur chaque branche et deux boss différents', () => {
  const seen = new Set(),
    bosses = new Set()
  for (let i = 0; i < 512; i++) {
    const m = chart(i, true, i % 11)
    assert.equal(m.length, 10)
    assert.notEqual(m[4][0], m[9][0])
    for (const row of m) {
      for (const k of row) seen.add(k)
    }
    for (const k of chart(i, false, 1)[4]) bosses.add(k)
    for (const j of [4, 9]) assert.equal(sites[m[j][0]].foes, 3)
    for (const options of [0, 1]) {
      assert.equal(
        new Set(m.map((row) => sites[row[options] || row[0]].zone)).size,
        6,
      )
    }
    if (i % 11 === 10) assert.equal(m[9][0], 'janus')
  }
  assert.equal(bosses.size, 6)
  assert.deepEqual(seen, new Set(Object.keys(sites)))
})
test('Le dernier boss change aussi en traversée et en ascension avant le rang imposé', () => {
  for (let i = 0; i < 128; i++) {
    const previous = chart(i, true, 1)
    const seed = nextSeed(i, previous)
    for (const long of [false, true])
      for (const rank of [0, 1, 7]) {
        assert.notEqual(chart(seed, long, rank).at(-1)[0], previous.at(-1)[0])
      }
  }
})
test('Les paliers s’ouvrent après victoire et appliquent leurs contraintes aux deux formats', () => {
  assert.equal(availableRank({ clears: 0 }), 0)
  assert.equal(availableRank({ clears: 1 }), 1)
  assert.equal(availableRank({ clears: 8, ascent: 6 }), 6)
  for (const long of [false, true]) {
    for (let rank = 0; rank <= 10; rank++) {
      const t = run(0, rank, long)
      const s = embark(t, t.map[0][0], { kind: 'march' }).fight.base
      assert.equal(s.units.length, rank >= 8 ? 4 : 3)
      assert.equal(s.spent.length, rank >= 7 ? 1 : 0)
      assert.equal(
        t.map[1].every((k) => sites[k].elite),
        rank >= 2,
      )
      assert.equal(
        service({ ...t, trail: [{}], hp: 1 }, { kind: 'rest' }).hp,
        rank >= 4 ? 7 : 11,
      )
      s.turn = 2
      s.spent = s.ids
      const r = resolve(s)
      assert.equal(r.next.upcoming.turn, rank >= 3 ? 3 : 4)
      if (rank >= 6)
        assert.ok(r.next.units.slice(1).some((u) => u.shield === 4))
    }
  }
})
test('Troisième phase et couronne finale de l’Horlogerie', () => {
  const t = { ...run(2, 10), trail: Array(9).fill({}) }
  const s = embark(t, 'janus', { kind: 'rest' }).fight.base
  assert.equal(s.upcoming.turn, 1)
  assert.equal(s.units[1].shield, 4)
  s.spent = s.ids
  s.units[1].hp = s.units[2].hp = 12
  const r = resolve(s)
  assert.equal(r.next.lastStand, true)
  assert.equal(r.next.upcoming.turn, 2)
  assert.equal(r.next.upcoming.blast.length, 3)
  assert.equal(r.next.units[2].shield, 4)
})
test('Un voyage complet persiste après le premier boss et les dons ne s’épuisent pas', () => {
  let t = run(0)
  for (let n = 0; n < 10; n++) {
    if (t.prize) {
      const q = loot(t)
      assert.ok(q.options.every(Boolean))
      t = claim(t, q.enabled ? 'omen' : q.options[0])
    }
    t = embark(t, t.map[n][0], { kind: n ? 'rest' : 'march' })
    t.fight.base.result = 'Victoire'
    t = conclude(t)
    assert.equal(t.phase, n < 9 ? 'camp' : 'won')
    assert.equal(t.prize, n < 9)
    assert.equal(new Set(t.passives).size, t.passives.length)
    t = JSON.parse(JSON.stringify(t))
  }
})
test('Les nouveaux boss et le renfort n’occupent jamais le même siège après résolution', () => {
  const seen = new Set()
  for (let seed = 0; seed < 32; seed++) {
    const t = run(seed, 8)
    for (const n of [0, 4, 9]) {
      const site = t.map[n][0]
      seen.add(site)
      let s = embark({ ...t, trail: Array(n).fill({}) }, site, {
        kind: n ? 'rest' : 'march',
      }).fight.base
      enchant(s, { profile: { hero: 0, deck: starter() } })
      while (!s.result) {
        assert.deepEqual(resolve(s), resolve(JSON.parse(JSON.stringify(s))))
        const alive = s.units.filter((u) => u.hp)
        assert.equal(new Set(alive.map((u) => u.slot)).size, alive.length)
        s = pick(s).next
      }
    }
  }
  for (const k of ['ymir', 'morne', 'nereus']) assert.ok(seen.has(k))
})
