import test from 'node:test'
import assert from 'node:assert/strict'
import { newWorld, describe, act } from './ashes.js'
import { beginSaga } from './saga10.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { survey } from './journey98.js'
import { ashRun } from './ashCombat.js'
import { profile } from './profile.js'
import { remaining } from './travel76.js'
import { local, places, offer, accept } from './districts11.js'
import { roadside } from './stories87.js'
function visit(key) {
  const w = beginSaga(newWorld(21))
  w.k97 = birth(2, 1, [3, 7], starter())
  w.seen = w.cells.map((c) => c.id)
  w.pos = w.cells.find((c) => c.site?.key === key).id
  w.saga.wins = { raven: true, tomb: key !== 'tomb' }
  survey(w)
  return w
}
test('Deux voies par lieu, paiement unique, horloge et gardiens', () => {
  for (const [key, p] of Object.entries(places))
    for (const j of [1, 2]) {
      let w = visit(key)
      const h = remaining(w)
      assert.ok(describe(w).actions.some((a) => a.id === 'tour11'))
      assert.equal(accept(w, 3), false)
      assert.ok(accept(w, 0))
      assert.ok(accept(w, j))
      w = JSON.parse(JSON.stringify(w))
      assert.ok(!accept(w, 3 - j))
      assert.ok(accept(w, 3))
      assert.equal(remaining(w), h - 2)
      const save = JSON.stringify(w)
      for (let i = 0; i < 4; i++) assert.ok(!accept(w, i))
      assert.equal(JSON.stringify(w), save)
      if (p.enemy) {
        assert.ok(act(w, 'fight'))
        const s = ashRun({ ashes: w, profile: profile({}) }).base
        assert.equal(s.ash.signature, j === 1 ? undefined : p.enemy)
        assert.equal(s.ash.bound, j === 1 ? p.enemy : undefined)
        assert.equal(local(w), undefined)
      }
    }
})
test('Fin de journée, provisions pleines et ancienne aventure', () => {
  const w = visit('home')
  w.food = 5
  assert.ok(accept(w, 0))
  assert.match(offer(w, 1).locked, /plein/)
  w.spent = 12
  assert.ok(!accept(w, 2))
  delete w.saga
  assert.equal(local(w), undefined)
  assert.equal(accept(w, 0), false)
  assert.ok(!describe(w).actions.some((a) => a.id === 'tour11'))
})
test('Trois rencontres supplémentaires · deux choix uniques par jour, non répétables au retour', () => {
  const seen = new Set()
  for (let n = 0; n < 2; n++)
    for (const c of visit('home').cells) {
      if (c.site) continue
      const w = visit('home')
      w.pos = c.id
      w.steps = 1
      w.gold = 9
      const row = roadside(w)
      if (
        !row ||
        ![
          'Le cuivre dans la plaie',
          'Le cartographe aveugle',
          'Une voix dans la brume',
        ].includes(row[0])
      )
        continue
      seen.add(row[0] + n)
      assert.ok(act(w, n ? 'story-b' : 'story-a'))
      assert.equal(roadside(w), null)
      w.day++
      assert.equal(roadside(w), null)
    }
  assert.equal(seen.size, 6)
})
