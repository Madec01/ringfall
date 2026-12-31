import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, items, stats, equip, recycle, sell, craft } from './ashes.js'
import { suits, activeSuit, icon89 } from './loot89.js'
import { technique } from './techniques.js'

test('Arsenal · chaque pièce a sa vignette, sept ensembles activables sans cumul', () => {
  assert.equal(new Set(items.map((i) => icon89(i.id))).size, items.length)
  assert.equal(suits.length, 7)
  for (const set of suits) {
    const w = newWorld(1)
    w.bag.push(...set.pieces)
    for (const id of set.pieces) equip(w, id)
    assert.equal(activeSuit(w.equipped), set)
    const st = stats(w)
    for (const [k, v] of [
      ['max', 'hp'],
      ['guard', 'guard'],
      ['attack', 'attack'],
    ]) {
      assert.equal(
        st[k],
        (k === 'max' ? 32 : 0) +
          set.pieces.reduce((a, id) => a + items[id][v], 0) +
          (set[k] || 0),
      )
    }
    w.hp = st.max
    equip(w, 0)
    assert.equal(activeSuit(w.equipped), undefined)
    assert.equal(w.hp, Math.min(st.max, stats(w).max))
  }
})
test('Orme · sauvegarde ancienne, recyclage irréversible, forge unique et légendaires protégées', () => {
  const w = newWorld(1)
  w.bag.push(3, 4, 20)
  w.forged = [3]
  assert.equal(recycle(w, 3), '')
  w.tale = { end: 'watch' }
  assert.ok(recycle(w, 3))
  assert.equal(w.metal, 3)
  assert.deepEqual(w.forged, [])
  assert.equal(recycle(w, 3), '')
  assert.equal(craft(w, 27), '')
  assert.ok(recycle(w, 20))
  assert.ok(craft(w, 27))
  assert.equal(w.metal, 0)
  w.metal = 8
  for (const id of [4, 27]) {
    assert.equal(recycle(w, id), '')
    assert.equal(sell(w, id), 'Vente impossible')
  }
  assert.equal(craft(w, 27), '')
  equip(w, 27)
  assert.ok(craft(w, 27))
  assert.equal(stats(w).attack, 3)
  assert.equal(craft(w, 27), '')
  assert.equal(w.metal, 6)
  assert.equal(w.bag.filter((id) => id === 27).length, 1)
})
test('La forge refuse les objets portés au recyclage et reste fermée en combat', () => {
  const w = newWorld(1)
  w.tale = { end: 'watch' }
  w.bag.push(1, 6)
  equip(w, 1)
  assert.equal(recycle(w, 1), '')
  w.fight = {}
  w.metal = 3
  assert.equal(craft(w, 1), '')
  assert.equal(recycle(w, 6), '')
  assert.equal(w.metal, 3)
})
test('Marteau solaire · la garde et la brisure ne se déclenchent que sur une attaque', () => {
  const s = { crystal: { weapon: 27 }, units: [{}, {}] }
  const c = { kind: 'attack', value: 4, shatter: 1 }
  assert.deepEqual(technique(s, 0, 1, c, 'Arc', []), {
    ...c,
    shatter: 3,
    selfGuard: 1,
  })
  const guard = { kind: 'guard', value: 3 }
  assert.deepEqual(technique(s, 0, 1, guard, 'Arc', []), guard)
})
