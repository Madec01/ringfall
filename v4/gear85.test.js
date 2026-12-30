import test from 'node:test'
import assert from 'node:assert/strict'
import { OrthographicCamera, Group, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readFileSync } from 'node:fs'
import { fittings, weaponShape } from './gear85.js'
import { fitting, appearance } from './fitting85.js'
import { newWorld, stats, act } from './ashes.js'
import { direct, shotAngle } from './camera84.js'
import { technique } from './techniques.js'
import { guardContact } from './contact81.js'
test('Caméra · les 56 axes de duel gardent les deux protagonistes et reviennent au cadrage tactique', () => {
  const camera = new OrthographicCamera(-6.23, 6.23, 6.23, -6.23, 0.01, 100)
  const places = Array.from({ length: 8 }, (_, i) => [
    Math.sin((i * Math.PI) / 4) * 5,
    -Math.cos((i * Math.PI) / 4) * 5,
  ])
  for (const a of places)
    for (const b of places)
      if (a !== b) {
        const diff = new Vector3(a[0] - b[0], 0, a[1] - b[1]).setLength(2.17)
        const pieces = [{ m: new Group() }, { m: new Group() }]
        pieces[1].m.position.set(b[0], 0, b[1])
        pieces[0].m.position.copy(pieces[1].m.position).add(diff)
        const event = {
          actor: 0,
          target: 1,
          duration: 810,
          action: 'Épée',
          angle: shotAngle(a, b),
          lethal: true,
        }
        direct(camera, pieces, event, 0.42, 0, {})
        camera.updateMatrixWorld()
        assert.ok(camera.zoom > 2)
        for (const piece of pieces)
          for (const y of [0, 2.6]) {
            const v = piece.m.position.clone().setY(y).project(camera)
            assert.ok(Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95)
          }
        for (const [p, opts] of [
          [1, {}],
          [0.42, { fixedCamera: true }],
          [0.42, { reduced: true }],
        ]) {
          direct(camera, pieces, event, p, 0, opts)
          assert.equal(camera.zoom, 1)
          assert.ok(camera.position.distanceTo(new Vector3(0, 15, 10)) < 1e-8)
        }
      }
})
test('Essayage · choisir, comparer et abandonner sans écrire puis appliquer une seule fois', () => {
  const w = newWorld(203)
  act(w, 'buy24')
  assert.equal(w.equipped.weapon, 24)
  const old = structuredClone(w)
  let saves = 0
  const f = fitting(w, {}, () => saves++)
  f.equipped.weapon = 0
  f.trim.round = true
  assert.equal(f.preview().attack, 0)
  assert.deepEqual(w, old)
  assert.equal(saves, 0)
  assert.ok(f.apply())
  assert.equal(saves, 1)
  assert.equal(w.equipped.weapon, 0)
  assert.equal(w.ornaments.round, true)
  assert.equal(appearance(w, {}).max, stats(old).max)
})
test('Marches · arc, dagues et bâton ont des déclencheurs distincts', () => {
  for (const [weapon, tag, bonus] of [
    [24, 'Arc', 2],
    [25, 'Lame', 1],
    [26, 'Feu', 1],
  ]) {
    const c = { kind: 'attack', value: 5 }
    const s = { crystal: { weapon }, units: [{}, {}] }
    assert.equal(technique(s, 0, 1, c, tag, []).value, 5 + bonus)
    s.units[1].shield = 5
    assert.equal(technique(s, 0, 1, c, 'Marteau', []).value, 5)
  }
})
test('Les trois modèles masquent les pièces incompatibles et la poignée de bouclier', async () => {
  for (const suffix of ['', '-studio', '-map']) {
    const b = readFileSync('assets/knight' + suffix + '.glb')
    const { scene } = await new GLTFLoader().parseAsync(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
      '',
    )
    const gear = fittings(scene)
    const visible = (key) => scene.getObjectByName(key).scale.x > 0.5
    for (const itemId of [0, 1, 2, 3, 4, 16, 19, 20, 24, 25, 26, 27]) {
      gear.apply({ itemId, ornaments: { round: true, wings: true } })
      const armed = [
        'Hammer',
        'Mace',
        'Axe',
        'Bow',
        'Staff',
        'Sword',
        'KnifeR',
      ].filter(visible)
      assert.deepEqual(armed, [
        weaponShape(itemId) === 'Knife' ? 'KnifeR' : weaponShape(itemId),
      ])
      assert.equal(visible('Round'), itemId < 24 || itemId === 27)
      assert.equal(visible('Handle'), itemId < 24 || itemId === 27)
      assert.equal(visible('Kite'), false)
      assert.ok(visible('WingL'))
    }
    gear.dispose()
  }
})
test('Parade · la pointe rejoint le centre du bouclier à 42 % de la frappe', () => {
  const grip = new Group(),
    offHand = new Group(),
    m = new Group()
  m.add(grip)
  offHand.position.set(1, 0.196, 0.052)
  const pieces = [
    { actor: { userData: { grip } }, m },
    { actor: { userData: { offHand } } },
  ]
  guardContact()(
    { action: 'Épée', actor: 0, target: 1, blocked: true },
    0.42,
    pieces,
  )
  const tip = grip.localToWorld(new Vector3(-0.37 * 0.83, -0.47 * 0.83, 0.83))
  assert.ok(tip.distanceTo(new Vector3(1, 0, 0)) < 0.001)
})
