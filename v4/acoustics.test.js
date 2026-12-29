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

import { schoolOf } from './elements.js'
import { radialHit } from './astrolabe.js'

test('Les huit familles ont leur effet sans sort, y compris les décharges en chaîne', () => {
  for (const element of [
    'Foudre',
    'Feu',
    'Eau',
    'Glace',
    'Terre',
    'Lumière',
    'Ombre',
    'Poison',
  ]) {
    const event = { actor: 0, element, action: 'Épée' }
    assert.equal(schoolOf(event), element)
    assert.equal(schoolOf({ ...event, action: 'Vide' }), null)
    const fx = []
    strike(
      (...args) => fx.push(args),
      {},
      { ...event, label: '', family: element },
      cards[0],
      740,
    )
    assert.ok(fx.length >= 2)
  }
  assert.equal(schoolOf({ reaction: 'shock', action: 'Épée' }), 'Foudre')
})
test('Les trois zones de toucher restent distinctes aux huit angles après scission', () => {
  for (const size of [320, 393, 412]) {
    const b = { left: 7, top: 58, width: size, height: size }
    for (let i = 0; i < 8; i++) {
      const hit = (r, zone, active = true) =>
        radialHit(
          b,
          b.left + size * (0.5 + (r * Math.sin((i * Math.PI) / 4)) / 12.46),
          b.top +
            size *
              (0.5 -
                ((r * Math.cos((i * Math.PI) / 4) * 15) / Math.hypot(15, 10) +
                  0.17) /
                  12.46),
          active,
          zone,
          true,
        )
      assert.equal(hit(0, 'core'), true)
      assert.equal(hit(0, 'inner'), -1)
      assert.equal(hit(1.25, 'inner'), i)
      assert.equal(hit(1.25, 'inner', false), -1)
      assert.equal(hit(1.25, 'card'), -1)
      assert.equal(hit(3.14, 'card'), i)
      assert.equal(hit(3.14, 'inner'), -1)
    }
  }
})
test('La musique de deuxième phase ne démarre que sur la scission ou le réveil effectif', async () => {
  const { secondAct } = await import('./acoustics.js')
  const s = create()
  s.splitMode = 'phase'
  assert.equal(secondAct(s), false)
  assert.equal(secondAct({ ...s, enraged: true }), true)
  s.inner = ['power']
  assert.equal(secondAct(s), true)
  assert.equal(tension(s), 4)
  s.result = 'Victoire'
  assert.equal(secondAct(s), false)
  assert.equal(secondAct(null), false)
})
test('Un coup sur un boss ne dédouble pas les dommages, la garde et les soins restent distincts', async () => {
  const { changes } = await import('./feedback.js')
  const s = create(undefined, 3)
  const units = structuredClone(s.units)
  units[1].hp -= 5
  units[2].hp -= 5
  units[0].shield = 7
  assert.deepEqual(
    changes(s, s.units, { units, actor: 0, target: 2 }).map((x) => x.label),
    ['◈ +7', '−5'],
  )
  units[0].hp += 2
  assert.equal(
    changes(s, s.units, { units, actor: 0, target: 2 })[0].kind,
    'heal',
  )
})
