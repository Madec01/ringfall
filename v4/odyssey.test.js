import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wheels, eventFor, resolve } from './engine.js'
import { voyage, embark, conclude } from './expedition.js'
import { encounter, visit } from './detours.js'
import { scrollMap } from './cartography.js'
import { availableTalismans, claim, tale } from './roads.js'
const fresh = (seed) => voyage(wheels[0], ['swap', 'jump'], seed, false, true)
const reload = (o) => JSON.parse(JSON.stringify(o))

test('Le quatrième embranchement détermine le gardien secret et la carte affichée', () => {
  for (const [route, key] of [
    [0, 'vesper'],
    [1, 'bront'],
  ]) {
    const t = fresh(1)
    t.trail = t.map.slice(0, 4).map((row) => ({ site: row[route] || row[0] }))
    assert.equal(visit(t, 4, key), null)
    t.embers = 2
    const before = reload(t)
    assert.equal(visit(t, 4, route ? 'vesper' : 'bront'), null)
    const q = visit(t, 4, key)
    assert.deepEqual(t, before)
    assert.equal(q.embers, 0)
    assert.equal(visit(q, 4, 'pact'), null)
    assert.ok(scrollMap(q, key).includes('data-route="' + key + '"'))
    const battle = embark(reload(q), key, { kind: 'rest' })
    const s = battle.fight.base
    assert.ok(s.odyssey)
    assert.deepEqual(resolve(s), resolve(reload(s)))
    const stage = eventFor({ ...s, enraged: true }, 3)
    if (route) {
      assert.ok(s.upcoming.ice != null)
      assert.equal(stage.blast.length, 2)
    } else {
      assert.equal(s.upcoming.pair.length, 2)
      assert.equal(stage.steps, 3)
    }
    battle.fight.base.result = 'Victoire'
    assert.equal(conclude(battle).trail.at(-1).gain, 5)
  }
})
test('Les anciens voyages conservent leurs offres et Orion', () => {
  const t = fresh(3)
  delete t.odyssey
  t.trail = Array(4).fill({})
  assert.deepEqual(
    encounter(t).options.map((o) => o.id),
    ['pact', 'shatter'],
  )
  assert.deepEqual(
    availableTalismans(t).filter((k) => k.endsWith('56')),
    [],
  )
  assert.equal(tale({ ...t, prize: true }), null)
})
test('Quête rare · récompense différée, deux victoires et reprise', () => {
  const titles = new Set()
  for (let seed = 1; seed < 100; seed++) {
    const t = fresh(seed)
    t.trail = [{ site: t.map[0][0] }]
    t.site = t.map[0][0]
    t.prize = true
    const story = tale(t)
    if (!story) continue
    titles.add(story.title)
    assert.deepEqual(story, tale(reload(t)))
    if (story.price) assert.equal(claim({ ...t, hp: 3 }, 'tale'), null)
    let q = claim(t, 'tale')
    assert.equal(q.max, t.max + story.bonus)
    assert.equal(q.hp, t.hp - story.price)
    for (let i = 1; i <= 3; i++) {
      if (q.prize)
        q = claim({ ...q, embers: q.embers + 2 }, 'omen') || {
          ...q,
          prize: false,
        }
      const next = embark(q, q.map[i][0], { kind: 'rest' })
      const initial = next.embers
      next.fight.base.result = 'Victoire'
      q = reload(conclude(next))
      assert.equal(q.embers - initial - q.trail.at(-1).gain, i === 2 ? 5 : 0)
      assert.equal(tale(q), null)
    }
  }
  assert.equal(titles.size, 2)
})
