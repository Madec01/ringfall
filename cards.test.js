import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, create, aim, card, intent, resolve, move } from './rules.js'

test('Les deux séries suivent le tirage 24/18/12/6', () => {
  assert.equal(cards.length, 120)
  for (const key of ['name', 'quote', 'desc'])
    assert.equal(new Set(cards.map((c) => c[key])).size, 120)
  for (const start of [0, 60]) {
    const pack = cards.slice(start, start + 60)
    assert.deepEqual(
      [0, 1, 2, 3].map((k) => pack.filter((c) => c.rarity === k).length),
      [24, 18, 12, 6],
    )
  }
})

test('Les 120 cartes ont un effet observable, respectent leur coût et laissent un état réutilisable', () => {
  for (const def of cards) {
    let observed = false
    for (let j = 0; j < 8; j++) {
      const s = create()
      const [h, v] = s.units
      h.hp = 24
      h.last = 'Épée'
      h.frozen = 1
      h.wet = 1
      h.doses = 0
      s.curse = 6
      v.shield = 4
      v.hp = 22
      v.wet = j % 2
      v.frozen = j % 2
      v.last = 'Épée'
      for (const r of s.rings) r.push(...r.splice(0, j))
      const saved = structuredClone(s)
      const q = card(s, def.id, def.kind === 'enemy' ? 1 : j % 3)
      assert.deepEqual(s, saved)
      assert.equal(q.ap, 3 - def.cost)
      assert.equal(card(q, 1, 0), null)
      assert.equal(card({ ...s, ap: def.cost - 1 }, def.id, 1), null)
      assert.equal(card(s, def.id, 9), null)
      assert.equal(card(s, def.id, -1), null)
      const { events, next } = resolve(q)
      assert.deepEqual(resolve(JSON.parse(JSON.stringify(q))), { events, next })
      for (const e of events.filter((e) => e.actor >= 0))
        assert.deepEqual(intent(q, e.actor), e)
      if (!next.result) {
        assert.equal(next.used, null)
        assert.equal(next.effects, undefined)
        assert.equal(next.ap, 3)
      }
      for (const u of next.units)
        assert.ok(u.hp >= 0 && u.hp <= u.max && u.shield >= 0 && u.doses >= 0)
      const before = resolve(s)
      const capture = (state, timeline) =>
        JSON.stringify([
          state.rings,
          state.units,
          state.curse,
          timeline.map((e) => e.units),
        ])
      if (capture(s, before.events) !== capture(q, events)) observed = true
    }
    assert.ok(observed, def.name)
  }
})

test('Horlogerie et Heure brisée inversent leurs mouvements après la première action', () => {
  const s = create(0, 5)
  const q = card(s, 54, 0)
  assert.notDeepEqual(s.rings[0], q.rings[0])
  assert.notDeepEqual(s.rings[1], q.rings[1])
  assert.deepEqual(s.rings, resolve(q).next.rings)
  assert.equal(intent(q, 1).action, s.rings[0][7])
  assert.equal(intent(q, 0).action, q.rings[0][4])
})

test('Compatibilité des plateaux et verrouillage des gravures', () => {
  assert.equal(card(create(0, 3), 4, 1), null)
  assert.equal(card(create(0, 3), 25, 2), null)
  assert.equal(move(create(0, 3), 1, 1), null)
  for (let board = 0; board < 6; board++)
    for (const def of cards) {
      const s = create(0, board)
      const q = card(s, def.id, 2)
      if (board !== 3) assert.ok(q)
      if (q) assert.deepEqual(resolve(q), resolve(structuredClone(q)))
    }
})

test('Les cinq classes influencent le calcul', () => {
  const hero = (role) => create(0, 0, {}, role)
  const k = hero(0)
  k.rings[0][4] = 'Bouclier'
  k.rings[0][7] = 'Vide'
  const rip = resolve(k).next
  assert.equal(rip.riposte, 8)
  rip.rings[0][4] = 'Épée'
  assert.match(intent(rip, 0).detail, /riposte/)
  assert.equal(card(hero(1), 7, 1).units[1].wet, 3)
  assert.equal(resolve(resolve(hero(2)).next).next.ap, 4)
  const assassin = hero(3)
  assassin.units[2].hp = 0
  assert.equal(intent(assassin, 0).label, 'Épée 17')
  const cursed = hero(4)
  cursed.units[0].hp = 24
  assert.equal(intent(cursed, 0).label, 'Épée 18')
})

import { faces } from './hand.js'
test('La main fournit un résumé pour chaque carte', () => {
  assert.equal(faces.length, cards.length)
  for (const c of cards) assert.ok(faces[c.id].trim().length > 0)
})
