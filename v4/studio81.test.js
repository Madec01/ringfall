import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { AnimationMixer, Scene } from 'three'
import { bladePath, resonance } from './contact81.js'
import { technique } from './techniques.js'
import { resonate } from './runes.js'

for (const model of ['guardian', 'knight', 'nox', 'skeleton', 'goblin']) {
  test(
    'Blender · ' + model + ' · squelette, 12 actions et trajectoire',
    async () => {
      const buf = readFileSync('assets/' + model + '.glb')
      const { animations, scene } = await new GLTFLoader().parseAsync(
        buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
        '',
      )
      if (['goblin', 'nox', 'skeleton'].includes(model)) {
        assert.ok(scene.getObjectByName('Jaw')?.isBone)
        const jaw = animations
          .find((a) => a.name === 'attack')
          .tracks.find((t) => t.name === 'Jaw.quaternion')
        assert.ok(jaw && jaw.times.length > 2)
      }
      const mixer = new AnimationMixer(scene)
      for (const name of [
        'walk',
        'sprint',
        'attack',
        'thrust',
        'heavy',
        'guard',
        'cast',
        'hit',
        'dodge',
        'fall',
        'idle',
        'interact',
      ]) {
        const clip = animations.find((a) => a.name === name)
        assert.ok(clip?.duration > 0 && clip.validate(), name)
      }
      const grip = scene.getObjectByName('HandR')
      assert.ok(grip?.isBone)
      const world = new Scene()
      const path = bladePath(world),
        action = { action: 'Épée' }
      const clip = animations.find((a) => a.name === 'attack')
      mixer.clipAction(clip).play()
      for (const p of [0.33, 0.38, 0.42]) {
        mixer.setTime(p * clip.duration)
        path(action, p, { userData: { grip } }, { r: 1, g: 1, b: 1 })
      }
      const ribbon = world.children[0]
      assert.ok(ribbon.visible)
      const pos = ribbon.geometry.attributes.position
      assert.ok(
        Math.hypot(...[0, 1, 2].map((i) => pos.array[i] - pos.array[i + 12])) >
          0.01,
      )
      path(action, 1, null)
      assert.equal(ribbon.visible, false)
    },
  )
}
test('La résonance suit le journal du moteur et le balayage ajoute un dégât de zone', () => {
  const s = {
    crystal: { weapon: 20 },
    core: { id: 0 },
    partner: { id: 1 },
    units: [{}, {}],
  }
  const c = { kind: 'attack', value: 5, splash: 2 }
  const parts = ['Impact']
  assert.equal(technique(s, 0, 1, c, 'Feu', parts).splash, 3)
  assert.equal(resonance({ actor: 0, label: parts.join(' · ') }), false)
  assert.equal(resonate(s, 0, c, 'Feu', parts).selfGuard, 2)
  assert.equal(resonance({ actor: 0, label: parts.join(' · ') }), true)
})

for (const model of ['guardian', 'knight', 'nox', 'skeleton', 'goblin']) {
  test('Trois niveaux et cape pondérée · ' + model, async () => {
    let previous = 0
    for (const tier of ['-map', '', '-studio']) {
      const b = readFileSync('assets/' + model + tier + '.glb')
      const { scene, animations } = await new GLTFLoader().parseAsync(
        b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
        '',
      )
      let triangles = 0,
        weighted = false
      for (const joint of ['Cape', 'Mantle', 'Hem'])
        assert.ok(scene.getObjectByName(joint)?.isBone)
      scene.traverse((m) => {
        if (!m.isSkinnedMesh) return
        const g = m.geometry
        triangles += g.index.count / 3
        for (const a of ['normal', 'position', 'uv', 'color', 'skinWeight'])
          assert.ok(g.attributes[a].array.every(Number.isFinite))
        const weights = g.attributes.skinWeight
        for (let j = 0; j < weights.count; j++) {
          if (weights.getY(j) > 0.03) weighted = true
          assert.ok(
            Math.abs(
              weights.getX(j) +
                weights.getY(j) +
                weights.getZ(j) +
                weights.getW(j) -
                1,
            ) < 0.01,
          )
        }
      })
      assert.ok(weighted)
      assert.ok(triangles > previous)
      previous = triangles
      assert.equal(animations.length, 12)
      for (const clip of animations)
        assert.ok(
          clip.tracks.some((t) => t.name === 'Hem.quaternion') &&
            clip.validate(),
        )
    }
  })
}
