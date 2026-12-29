import test from 'node:test'
import assert from 'node:assert/strict'
import { advice, lessonHint } from './mentor.js'
import { school, arrange, lessons } from './academy.js'
import { draft } from './tactics.js'
import { starter } from './hand.js'
import { resolve, wheels } from './engine.js'

const data = { profile: { hero: 0, deck: starter() }, gear: ['swap', 'jump'] }
const plan = (r) => {
  const s = draft(r)
  const { next, events } = resolve(s, r.target)
  return { s, next, events, tip: advice(s, r, next, events) }
}
for (const [i, [type, n, focus]] of [
  ['turn', 1, '#right'],
  ['move', 3, '[data-seat="3"]'],
  ['turn', 1, '#right'],
  ['cast', 0, '[data-spell="0"]'],
].entries()) {
  test('Premier geste · ' + lessons[i][0], () => {
    const r = school(i, data)
    const before = plan(r)
    assert.equal(before.tip[1], focus)
    r.history.push({ type, n })
    const { s, next, tip } = plan(r)
    assert.equal(next.result, 'Victoire')
    assert.equal(tip[1], '#go')
    assert.equal(lessonHint(s, r, next).ok, true)
    assert.doesNotMatch(tip[0], /aussi/)
    r.history.pop()
    assert.deepEqual(plan(r), before)
  })
}
test('Les quinze leçons fonctionnent sans guidage et le conseil ne modifie pas la partie', () => {
  assert.equal(lessons.length, 15)
  for (let i = 0; i < lessons.length; i++) {
    const r = school(i, data),
      copy = structuredClone(r)
    const { s, next, events } = plan(r)
    assert.deepEqual(r, copy)
    r.skip = true
    assert.equal(advice(s, r, next, events), null)
    assert.equal(lessonHint(s, r, next), null)
  }
})
test('Le conseil suit Marée, la recharge, puis la décharge effective', () => {
  const r = school(6, data)
  assert.equal(plan(r).tip[1], '[data-spell="6"]')
  r.history.push({ type: 'cast', n: 6 })
  assert.equal(plan(r).tip[1], '#go')
  r.base = plan(r).next
  r.history = []
  assert.equal(plan(r).tip[1], '#left')
  r.history.push({ type: 'turn', n: -1 })
  assert.equal(plan(r).events[0].reaction, 'shock')
  r.history.push({ type: 'cast', n: 7 })
  assert.equal(plan(r).events[0].reaction, 'shock')
  assert.equal(plan(r).tip[1], '#go')
})
test('Remontoir est proposé devant une dalle en recharge', () => {
  const r = school(8, data)
  r.base = plan(r).next
  assert.equal(plan(r).tip[1], '[data-spell="8"]')
  r.history.push({ type: 'cast', n: 8 })
  assert.equal(plan(r).tip[1], '#go')
})
test('La roue de la leçon est indépendante des modèles et survit à la reprise', () => {
  const r = school(11, data)
  const old = wheels[0].slice()
  const ids = r.base.ids.slice()
  ;[ids[0], ids[4]] = [ids[4], ids[0]]
  arrange(r, ids)
  ids.reverse()
  assert.equal(r.base.ids[4], 0)
  assert.equal(r.start.ids[0], 4)
  assert.deepEqual(wheels[0], old)
  assert.deepEqual(school(11, data).base.ids, old)
  assert.equal(plan(r).tip[1], '#go')
  assert.equal(JSON.parse(JSON.stringify(r)).arranged, true)
})
