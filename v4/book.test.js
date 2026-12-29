import test from 'node:test'
import assert from 'node:assert/strict'
import { starter, manage, refill, enchant } from './hand.js'
import { school, lessons } from './academy.js'
import { profile, craft } from './profile.js'
import { draft } from './tactics.js'
import { resolve } from './engine.js'
import { pick } from './trials.mjs'
const data = () => ({
  profile: { hero: 0, deck: starter() },
  gear: ['swap', 'jump'],
})
test('Le plan sauvegardé préserve le tirage et le prochain événement', () => {
  const r = school(3, data()),
    before = structuredClone(r)
  r.history.push({ type: 'discard', n: 4 })
  const a = draft(r)
  assert.equal(manage(a, { type: 'discard', n: 5 }), null)
  assert.deepEqual(a, draft(JSON.parse(JSON.stringify(r))))
  assert.deepEqual(enchant(a, data()), a)
  r.history.pop()
  assert.deepEqual(r, before)
  r.history.push({ type: 'cast', n: 0 })
  assert.equal(resolve(draft(r), 1).next.result, 'Victoire')
})
test('Recyclage sans doublon avec une défausse et un sort à chaque tour', () => {
  let s = school(3, data()).base
  for (let n = 0; n < 40; n++) {
    s = manage(s, { type: 'discard', n: s.book.hand[1] })
    s = manage(s, { type: 'cast', n: s.book.hand[0] })
    const next = { ...s },
      previous = structuredClone(s)
    refill(s, next)
    assert.deepEqual(previous, s)
    const { hand, draw, bin } = next.book
    assert.equal(hand.length, 3)
    assert.deepEqual(
      [...hand, ...draw, ...bin].sort((a, b) => a - b),
      starter(),
    )
    s = next
  }
})
test('Une collection antérieure conserve ses dalles après fabrication et reprise', () => {
  const d = {}
  const p = profile(d)
  delete p.deck
  delete p.learned
  delete p.hero
  const old = p.owned.slice()
  profile(d)
  p.amber = 1000
  assert.equal(craft(p, 119), true)
  assert.equal(craft(p, 119), false)
  const copied = profile(JSON.parse(JSON.stringify(d)))
  assert.deepEqual(copied.owned, old)
  assert.ok(copied.learned.includes(59))
  assert.deepEqual(copied.deck, starter())
})
test('Les quinze leçons sont gagnables avec le grimoire initial', () => {
  for (let i = 0; i < lessons.length; i++) {
    let s = school(i, data()).base
    while (!s.result) s = pick(s).next
    assert.equal(s.result, 'Victoire', lessons[i][0])
  }
})
test('La leçon montre une résistance avant de faire chercher la faiblesse', () => {
  const r = school(2, data())
  const first = resolve(r.base)
  assert.equal(first.events[0].power, 2)
  assert.equal(first.next.units[1].hp, 8)
  r.history.push({ type: 'turn', n: 1 })
  const hit = resolve(draft(r))
  assert.equal(hit.events[0].power, 10)
  assert.equal(hit.next.result, 'Victoire')
  assert.equal(hit.events.length, 1)
})
test('Braise distingue la puissance de la dalle, le rôle et la faiblesse', () => {
  const { base } = school(3, data())
  const normal = resolve(base)
  assert.equal(normal.events[0].power, 8)
  const fire = resolve({ ...base, spell: 0 })
  assert.equal(fire.events[0].power, 13)
  assert.equal(fire.next.units[0].hp, base.units[0].hp)
  assert.equal(fire.next.units[1].hp, 0)
})
