import test from 'node:test'
import assert from 'node:assert/strict'
import { create, wheels, resolve } from './engine.js'
import { cues, intentLayer } from './visual65.js'

function encounter() {
  const s = create(wheels[0], 1, 1, 0)
  const { events, next } = resolve(s)
  return [{ ...s, intents: events, assistance: 'discovery' }, next]
}

test('Les indices suivent le calcul et restent discrets pendant le tutoriel', () => {
  const [s, next] = encounter()
  const before = structuredClone([s, next])
  assert.deepEqual(cues({ ...s, assistance: 'standard' }, next), [
    { kind: 'strike', from: 1, to: 4 },
  ])
  assert.deepEqual(cues({ ...s, lesson: 0 }, next), [])
  assert.deepEqual(cues({ ...s, assistance: 'expert' }, next), [])
  assert.deepEqual([s, next], before)
})

test('Un siège déjà occupé ne reçoit pas de fantôme', () => {
  const [s, next] = encounter()
  s.intents = []
  next.units[1].slot = s.units[2].slot
  next.units[2].slot = 2
  assert.deepEqual(cues(s, next), [{ kind: 'ghost', to: 2 }])
  next.result = 'victory'
  assert.deepEqual(cues(s, next), [])
})

test('Les pouvoirs annulés ne dessinent pas de menace et le Parasite suit la carte zéro', () => {
  const [s, next] = encounter()
  s.assistance = 'standard'
  const units = structuredClone(s.units)
  units[2].owner = 1
  s.intents = [
    { actor: 1, target: 2, units },
    { actor: 1, seal: true },
    { actor: 2, rot: 0 },
    { actor: 1, clock: -1 },
    { actor: 1, target: 0, card: 1, paused: true },
    { actor: 2, blast: true, target: 0, card: 1 },
  ]
  next.spent = [0]
  next.mageSeal = true
  assert.ok(s.ids.includes(0))
  assert.deepEqual(cues(s, next), [
    { kind: 'ward', from: 7, to: 1 },
    { kind: 'mute' },
    { kind: 'fracture', tile: s.ids.indexOf(0) },
    { kind: 'gear', from: 7, d: -1 },
  ])
  units[2].owner = null
  s.intents[3].clock = 0
  next.mageSeal = false
  next.spent = []
  assert.deepEqual(cues(s, next), [])
})

test('Les trajectoires restent définies pour tous les couples de sièges', () => {
  const [s, next] = encounter()
  const tile = (k) => ({
    x: 200 + 100 * Math.sin((k * Math.PI) / 4),
    y: 200 - 85 * Math.cos((k * Math.PI) / 4),
  })
  s.intents = [{ actor: 1, target: 0, card: 1 }]
  s.assistance = 'standard'
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      if (i === j) continue
      s.units[0].slot = i
      s.units[1].slot = j
      const svg = intentLayer({ tile, seat: tile }, s, next)
      assert.match(svg, /rfFlow/)
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/)
    }
})
