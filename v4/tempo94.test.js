import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { actionTime, introTime, tempo94 } from './tempo94.js'
import { beat } from './drama.js'
import { arrival } from './arrival94.js'
import { canopy } from './land94.js'
test('Cadences · préférences existantes, durée de lecture et coup fatal', () => {
  const hit = { actor: 0, target: 1, units: [{ hp: 23 }, { hp: 5 }] }
  assert.equal(tempo94({ fast: true }), 'fast')
  for (const [opts, duration] of [
    [{ fast: true }, 810],
    [{}, 1580],
    [{ slow94: true }, 2180],
  ]) {
    assert.equal(actionTime(opts, hit, 'attack'), duration)
    assert.ok(actionTime(opts, hit, 'guard') < duration)
    assert.ok(
      actionTime(opts, { ...hit, units: [{ hp: 23 }, { hp: 0 }] }, 'attack') >
        duration,
    )
    assert.equal(actionTime(opts, hit, 'attack', true), 40)
    assert.equal(actionTime({ ...opts, reduced: true }, hit, 'attack'), 215)
    assert.equal(introTime({ ...opts, reduced: true }), 0)
  }
  assert.equal(beat(0.42, true), 0.42)
  assert.ok(beat(0.55, true) < 0.46)
  assert.equal(beat(1, true), 1)
})
test('Entrée · fin des particules, retour de la caméra et cadrage fixe', () => {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    run = arrival(world)
  run(0.1, camera, true)
  assert.equal(camera.zoom, 1)
  run(0.1, camera, false)
  assert.ok(camera.zoom > 1.8)
  run(0.999, camera, false)
  assert.ok(Math.abs(camera.zoom - 1) < 0.001)
  run(1, camera, false)
  assert.ok(world.children.every((o) => !o.visible))
})
test('Feuillage · géométrie reproductible et valide', () => {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 1, 0, 1, 1, 0, 0, 1, 1], 3),
  )
  g.setAttribute('color', new T.Float32BufferAttribute(Array(9).fill(0.5), 3))
  for (const pine of [true, false]) {
    const a = canopy(g, pine).attributes
    assert.ok(a.position.count > 3)
    for (const v of Object.values(a)) assert.ok(v.array.every(Number.isFinite))
    assert.deepEqual(
      a.position.array,
      canopy(g, pine).attributes.position.array,
    )
  }
})

import { flight, rotation, shared } from './fusion94.js'
import { mergeWheel } from './convergence.js'
import { wheels } from './engine.js'
test('Fusion · les six dalles et les deux apports du lieu rejoignent les bonnes cases pour chaque rotation', () => {
  for (const ids of wheels)
    for (let shift = 0; shift < 8; shift++) {
      const { wheel, origins } = mergeWheel(
        ids,
        ['Archer', 'Gardien'],
        shift,
        shift,
      )
      const order = wheel.map((_, i) => wheel[(i - shift) & 7])
      assert.ok(shared({ ids: order, crystal: { origins } }))
      const offset = rotation(order, origins, 0)
      order.forEach((id, slot) => {
        const start = flight(0, origins[id], slot, offset)
        if (origins[id] === 2) assert.equal(start.size, 0)
        else assert.equal(Math.sign(start.z), origins[id] === 0 ? 1 : -1)
        const p = flight(0.9, origins[id], slot, offset)
        assert.ok(p.x === 0 && p.z === 0 && p.y === 0 && p.size === 1)
        assert.ok(Math.abs(p.angle + (slot * Math.PI) / 4) < 1e-8)
      })
    }
})
test('Fusion · les rencontres sans cristal et les mouvements réduits restent compatibles', () => {
  assert.equal(shared({ ids: wheels[0] }), false)
  assert.equal(shared({ ids: wheels[0], crystal: { origins: {} } }), false)
  assert.equal(introTime({ reduced: true }, true), 0)
  assert.ok(introTime({ fast: true }, true) < introTime({}, true))
})
