import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wheels, resolve } from './engine.js'
import { chart, loot, claim, nextSeed, depths } from './roads.js'
import { sites, voyage, embark, conclude, service } from './expedition.js'
import { pick, itinerary } from './trials.mjs'

const start = (seed, oath = false) =>
  voyage(wheels[0], ['swap', 'jump'], seed, oath)
test('Le parcours change de premier lieu, de troisième lieu et de boss après un départ', () => {
  const seen = new Set()
  let map
  for (let i = 0; i < 512; i++) {
    const seed = nextSeed(i, map)
    const next = chart(seed)
    assert.deepEqual(next, chart(seed))
    if (map) for (const j of [0, 2, 4]) assert.notEqual(next[j][0], map[j][0])
    map = next
    assert.deepEqual(
      map.map((row) => row.length),
      [1, 2, 1, 2, 1],
    )
    for (const key of map.flat()) seen.add(key)
  }
  assert.deepEqual(
    seen,
    new Set(Object.keys(sites).filter((k) => !(k in depths))),
  )
})
test('Chaque don est unique, durable et impossible à obtenir deux fois', () => {
  const events = new Set()
  for (let i = 0; i < 100; i++) {
    const t = {
      ...start(i),
      site: 'gate',
      passives: ['armor'],
      prize: true,
      trail: [{}],
      embers: 4,
    }
    const r = loot(t)
    assert.deepEqual(r, loot(JSON.parse(JSON.stringify(t))))
    assert.equal(new Set(r.options).size, 2)
    assert.ok(!r.options.includes('armor'))
    assert.equal(service(t, { kind: 'rest' }), null)
    const q = claim(t, r.options[0])
    assert.equal(claim(q, r.options[0]), null)
    assert.equal(claim(t, 'bonus'), null)
    const a = claim(t, 'omen')
    events.add(r.event)
    assert.equal(a.hp, [25, 30, 36, 30][r.event])
    assert.equal(a.embers, [4, 2, 4, 8][r.event])
    assert.equal(a.passives.length, [3, 3, 1, 2][r.event])
    assert.deepEqual(t.passives, ['armor'])
  }
  assert.equal(events.size, 4)
})
test('Le serment réduit le maximum initial sans toucher la roue', () => {
  const t = start(1, true)
  assert.equal(t.max, 20)
  assert.equal(
    embark(t, t.map[0][0], { kind: 'march' }).fight.base.units[0].hp,
    20,
  )
  assert.equal(start(1).max, 30)
})
test('Les 17 rencontres conservent leurs prévisions et des sièges distincts', () => {
  const seen = new Set(),
    phases = new Set()
  for (let i = 0; i < 32; i++) {
    let t = start(i)
    while (t.phase === 'camp') {
      if (t.prize) t = claim(t, loot(t).options[0])
      t = embark(t, ...itinerary(t, !!(i % 2)))
      seen.add(t.site)
      while (!t.fight.base.result) {
        const s = t.fight.base
        const clone = JSON.parse(JSON.stringify(s))
        assert.deepEqual(resolve(s), resolve(clone))
        assert.deepEqual(s, clone)
        const positions = s.units.filter((u) => u.hp).map((u) => u.slot)
        assert.equal(positions.length, new Set(positions).size)
        assert.ok(s.turn <= s.limit)
        if (s.enraged) {
          phases.add(t.site)
          assert.ok(
            s.upcoming.blast || s.upcoming.ice != null || s.upcoming.steps,
          )
        }
        t.fight.base = pick(s).next
      }
      t = conclude(t)
    }
  }
  assert.equal(seen.size, 17)
  assert.deepEqual(phases, new Set(['nox', 'janus', 'vulcan']))
})
