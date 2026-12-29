import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wheels } from './engine.js'
import { voyage, embark, conclude } from './expedition.js'
import { encounter, landmarks, visit } from './detours.js'
import { claim, loot } from './roads.js'
import { atlas } from './cartography.js'
import { pick } from './trials.mjs'

const run = (seed, long = true) =>
  voyage(wheels[0], ['swap', 'jump'], seed, false, long)
test('Les détours réservent cinq étapes aux nouvelles traversées et conservent leurs offres', () => {
  assert.deepEqual(landmarks(run(1, false)), [])
  assert.deepEqual(landmarks({ ...run(1), alchemy: undefined }), [])
  const stocks = new Set(),
    chests = new Set()
  for (let seed = 0; seed < 40; seed++) {
    const t = run(seed)
    assert.equal(atlas(t, t.map[0][0]).match(/data-detour=/g).length, 5)
    const map = landmarks(t)
    assert.equal(new Set(map.map((a) => a.id)).size, 5)
    for (const a of map) {
      const q = { ...t, trail: Array(a.step).fill({}), embers: 3 }
      const e = encounter(q)
      assert.deepEqual(encounter(JSON.parse(JSON.stringify(q))), e)
      assert.equal(encounter({ ...q, prize: true }), null)
      if (e.id === 'market') stocks.add(e.options.map((o) => o.id).join(','))
      if (e.id === 'chest') chests.add(e.hint)
      for (const o of e.options) {
        assert.equal(visit(q, a.step + 1, o.id), null)
        const v = visit(q, a.step, o.id)
        if (o.disabled) {
          assert.equal(v, null)
          continue
        }
        assert.ok(v.hp > 0 && v.hp <= v.max && v.embers >= 0)
        assert.equal(visit(v, a.step, o.id), null)
        assert.equal(q.detours.length, 0)
      }
    }
  }
  assert.equal(chests.size, 2)
  assert.ok(stocks.size > 10)
})

test('Un détour ignoré ne bloque pas le départ et le pacte exige de survivre', () => {
  const t = { ...run(9), trail: Array(4).fill({}), hp: 4 }
  assert.equal(visit(t, 4, 'pact'), null)
  assert.equal(embark(t, 'orion', { kind: 'rest' }), null)
  const q = embark(t, t.map[4][0], { kind: 'rest' })
  assert.equal(q.detours[0].choice, 'skip')
  assert.ok(q.fight.base.alchemy)
})

test('Traversée jouée avec cinq détours, reprise et confrontation secrète', () => {
  let t = run(1)
  for (let i = 0; i < 10; i++) {
    if (t.prize) t = claim(t, loot(t).options[0])
    const a = encounter(t)
    if (a) {
      const option = a.options.find((o) => !o.disabled)
      t = visit(t, i, option.id)
      t = JSON.parse(JSON.stringify(t))
      assert.equal(encounter(t), null)
    }
    t = embark(t, i === 4 ? 'orion' : t.map[i][0], {
      kind: i ? 'rest' : 'march',
    })
    let s = t.fight.base
    while (!s.result) s = pick(s).next
    t.fight.base = s
    t = conclude(t)
    assert.ok(t.phase !== 'lost', 'Défaite au combat ' + (i + 1))
  }
  assert.equal(t.trail[4].gain, 5)
  assert.equal(t.detours.length, 5)
  assert.equal(t.phase, 'won')
})
