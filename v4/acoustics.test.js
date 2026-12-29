import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, create } from './engine.js'
import { strike, tension } from './acoustics.js'
test('La tension dépend des PV relatifs et des phases, même avec un petit maximum', () => {
  const s = create()
  s.units[0].hp = s.units[0].max = 18
  s.limit = 8
  assert.equal(tension(s), 1)
  assert.equal(tension(s, true), 2)
  s.boss = true
  assert.equal(tension(s), 3)
  s.enraged = true
  assert.equal(tension(s), 4)
  s.result = 'Victoire'
  assert.equal(tension(s), 0)
})
test('Les 60 dalles ont des sons dans la banque et les dix attaques ont des prises distinctes', () => {
  const samples = (id, spell = null, duration = 740, label = '') => {
    const events = []
    strike(
      (...args) => events.push(args),
      { spell },
      { actor: 0, label },
      cards[id],
      duration,
    )
    return events
  }
  for (const card of cards) {
    const layers = samples(card.id)
    assert.ok(layers.length)
    for (const [offset, len, volume, rate] of layers) {
      assert.ok(offset > 0 && len > 0 && offset + len <= 24)
      assert.ok(volume > 0 && rate > 0)
    }
    assert.equal(samples(card.id, null, 40).length, 1)
  }
  assert.equal(
    new Set(
      [0, 1, 3, 5, 9, 11, 12, 15, 43, 50].map((id) =>
        JSON.stringify(samples(id)),
      ),
    ).size,
    10,
  )
  assert.deepEqual(samples(3, 0), samples(0))
  assert.ok(samples(1, null, 740, 'Faiblesse +3').length > samples(1).length)
})
test('Les huit réactions ont des accents distincts et respectent le mode rapide', () => {
  const patterns = new Set()
  for (const reaction of [
    'shock',
    'shatter',
    'explode',
    'toxic',
    'reflect',
    'leech',
    'purify',
    'thermal',
  ]) {
    const traces = []
    const events = (...args) => traces.push(args)
    const e = { reaction, label: '', actor: 0 }
    strike(events, {}, e, cards[0], 740)
    patterns.add(JSON.stringify(traces))
    traces.length = 0
    strike(events, {}, e, cards[0], 40)
    assert.equal(traces.length, 1)
  }
  assert.equal(patterns.size, 8)
})
test('Les cinq ultimes ont des impacts distincts, sans traîne en accéléré', () => {
  const traces = new Set()
  for (let ultimate = 0; ultimate < 5; ultimate++) {
    const e = { ultimate, label: '', actor: 0 }
    const parts = []
    const hit = (...args) => parts.push(args)
    strike(hit, {}, e, cards[0], 740)
    traces.add(JSON.stringify(parts))
    parts.length = 0
    strike(hit, {}, e, cards[0], 40)
    assert.equal(parts.length, 1)
  }
  assert.equal(traces.size, 5)
})
