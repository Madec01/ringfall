import test from 'node:test'
import assert from 'node:assert/strict'
import { school } from './academy.js'
import { draft } from './tactics.js'
import { starter } from './hand.js'
import { resolve, wheels } from './engine.js'
import { sandbox, experiment } from './lab.js'
import { compare, forecastAction, compact } from './readout.js'
const data = {
  profile: { hero: 0, deck: starter() },
  gear: ['swap', 'jump'],
  index: 0,
  sets: [{ ids: wheels[0] }],
}
test('Comparer les cinq rotations sans engager le tour', () => {
  const r = school(2, data),
    before = structuredClone(r)
  const rows = compare(r)
  assert.deepEqual(
    rows.map((x) => x.n),
    [-2, -1, 0, 1, 2],
  )
  for (const row of rows)
    assert.equal(row.hp, resolve(draft(r, row.n)).next.units[0].hp)
  assert.equal(rows[3].inflicted, 10)
  assert.deepEqual(r, before)
  r.history.push({ type: 'turn', n: 1 })
  assert.equal(compare(r).length, 3)
  assert.deepEqual(
    forecastAction(draft(r)).breakdown.terms.map((x) => x.value),
    [7, 3],
  )
  const spell = school(3, data)
  spell.history.push({ type: 'cast', n: 0 })
  const b = forecastAction(draft(spell)).breakdown
  assert.equal(b.total, 13)
  assert.match(compact(b, true), /8 \+2 \+3/)
})
test('Tracer sans modifier la résolution ni la sauvegarde', () => {
  const q = sandbox(data)
  let hits = 0
  for (let i = 0; i < 1200; i++) {
    q.profile.runeId = i % 36
    q.profile.hero = i % 5
    q.sets[0].ids = wheels[i % wheels.length]
    Object.assign(q.cfg, {
      foe: String(i % 4),
      seed: i + 1,
      shift: Math.floor(i / wheels.length) % 8,
      lv: (i % 5) + 1,
    })
    const s = experiment(q)
    s.units[1].shield = i % 6
    if (i % 3 === 0) s.fort = s.units[1].slot
    const before = structuredClone(s)
    const { breakdown: b, ...result } = forecastAction(s, 1)
    assert.deepEqual(result, resolve(s, 1))
    assert.deepEqual(s, before)
    if (!b) continue
    hits++
    assert.equal(
      b.terms.reduce((n, t) => n + t.value, 0),
      b.total,
    )
    assert.ok(b.terms.every((t) => t.label))
    assert.equal(b.total, b.hp - b.after)
  }
  assert.ok(hits > 300)
})
