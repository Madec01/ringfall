import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { beat, posture, theatre } from './drama.js'

test('Le ralenti garde le son, le choc et la fin de la frappe synchronisés', () => {
  for (const p of [0, 0.42, 1]) assert.equal(beat(p, true), p)
  assert.ok(beat(0.53, true) < 0.46)
  for (let i = 1; i <= 100; i++) {
    const p = i / 100
    assert.equal(beat(p, false), p)
    assert.ok(beat(p, true) > beat(p - 0.01, true))
  }
})

test('L’arc, le marteau, la taille et la percée ont des poses distinctes', () => {
  const poses = new Set()
  for (const weapon of ['Arc', 'Marteau', 'Épée', 'Percée']) {
    const bones = Array.from({ length: 6 }, () => new T.Bone())
    const m = { children: [{ skeleton: { bones } }], userData: { side: 1 } }
    posture(
      m,
      weapon === 'Percée' ? 'Épée' : weapon,
      0.45,
      0.6,
      0,
      0,
      0,
      0,
      0.4,
      weapon === 'Percée',
    )
    const angles = bones.flatMap((b) => b.quaternion.toArray())
    assert.ok(angles.every(Number.isFinite))
    poses.add(angles.join())
  }
  assert.equal(poses.size, 4)
})

test('Les états suivent les pièces, disparaissent après purification et réutilisent leurs maillages', () => {
  const world = new T.Scene()
  const tick = theatre(world)
  const pieces = Array.from({ length: 4 }, () => ({
    m: new T.Group(),
    seatPoint: [0, 0],
  }))
  const units = pieces.map(() => ({ hp: 1 }))
  const [particles, rings] = world.children
  const bodies = world.children.slice()
  for (const mark of ['water', 'ice', 'fire', 'shadow', 'poison', 'oil']) {
    const active = units.map((u) => ({
      ...u,
      mark,
      wet: mark === 'water',
      conductor: true,
      shield: 3,
    }))
    tick(pieces, active, active, null, 1, 1, 1, 0, 0)
    assert.ok(particles.visible && rings.visible)
    const x = particles.instanceMatrix.array[12]
    pieces[0].m.position.x += 2
    tick(pieces, active, active, null, 1, 1, 1, 0, 0)
    assert.ok(Math.abs(particles.instanceMatrix.array[12] - x - 2) < 1e-5)
    tick(pieces, active, active, { units }, 1, 0.46, 1, 0, 0)
    assert.ok(!particles.visible && !rings.visible)
    tick(
      pieces,
      active,
      active,
      { units: units.map(() => ({ hp: 0 })) },
      1,
      0.75,
      0.4,
      0,
      0,
    )
    assert.ok(
      particles.visible && particles.count <= particles.instanceMatrix.count,
    )
    assert.ok(particles.instanceMatrix.array.every(Number.isFinite))
  }
  assert.deepEqual(world.children, bodies)
})
