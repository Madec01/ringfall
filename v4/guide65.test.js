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

import { lessonCue } from './lessonLight.js'
test('Les repères suivent les dalles partagées, puis la vraie cible', () => {
  const r = school(0, data)
  function read() {
    const { s, events, tip } = plan(r)
    return lessonCue(s, r, events, tip)
  }
  assert.deepEqual(read(), {
    kind: 'turn',
    dir: 1,
    pairs: [
      [3, 4],
      [7, 0],
    ],
  })
  r.history.push({ type: 'turn', n: 1 })
  assert.deepEqual(read(), { kind: 'hit', from: 4, to: 0 })
  r.history.pop()
  assert.equal(read().kind, 'turn')
  r.skip = true
  assert.equal(read(), null)
})
test('Le pas rejoint un siège et le sort rejoint la dalle active', () => {
  for (const i of [1, 3, 6, 9, 13]) {
    const r = school(i, data)
    const { s, events, tip } = plan(r)
    const cue = lessonCue(s, r, events, tip)
    if (i === 1) assert.deepEqual(cue, { kind: 'walk', from: 4, to: 3 })
    if (i === 3 || i === 6) {
      assert.equal(cue.kind, 'cast')
      assert.equal(cue.to, s.units[0].slot)
      assert.equal(cue.spell, i === 3 ? 0 : 6)
    }
    if (i === 9) assert.equal(cue.kind, 'core')
    if (i === 13) assert.deepEqual(cue.pairs, [[5, 4]])
  }
})
test('La garde montre la frappe entrante et le Mage déjà ciblé reste repérable', () => {
  const cues = [4, 10, 14].map((i) => {
    const r = school(i, data)
    const { s, events, tip } = plan(r)
    return lessonCue(s, r, events, tip)
  })
  assert.deepEqual(cues, [
    { kind: 'guard', to: 4, from: 0 },
    { kind: 'aim', to: 1 },
    { kind: 'core', inner: false },
  ])
})
