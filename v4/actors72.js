import { fittings } from './gear85.js'
import { paint } from './finish83.js'
import { AnimationMixer, LoopOnce, Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

const sources = new Map()
const files = {
  knight: {
    battle: 'assets/knight.glb',
    studio: 'assets/knight-studio.glb',
    map: 'assets/knight-map.glb',
  },
  guardian: {
    battle: 'assets/guardian.glb',
    studio: 'assets/guardian-studio.glb',
    map: 'assets/guardian-map.glb',
  },
  goblin: {
    battle: 'assets/goblin.glb',
    studio: 'assets/goblin-studio.glb',
    map: 'assets/goblin-map.glb',
  },
  skeleton: {
    battle: 'assets/skeleton.glb',
    studio: 'assets/skeleton-studio.glb',
    map: 'assets/skeleton-map.glb',
  },
  nox: {
    battle: 'assets/nox.glb',
    studio: 'assets/nox-studio.glb',
    map: 'assets/nox-map.glb',
  },
}
// One immutable source per character. Each miniature has its own pose and mixer.
export async function actor72(
  type = 'knight',
  tier = 'battle',
  companion = false,
) {
  if (!Object.hasOwn(files, type)) throw new Error('Figurine inconnue')
  const path = files[type][tier]
  if (!sources.has(path)) {
    sources.set(
      path,
      new GLTFLoader().loadAsync(path).catch((e) => {
        sources.delete(path)
        throw e
      }),
    )
  }
  const { scene, animations } = await sources.get(path)
  const root = new Group()
  const actor = clone(scene)
  root.add(actor)
  actor.scale.setScalar(0.5)
  const mixer = new AnimationMixer(actor)
  const actions = new Map(
    animations.map((clip) => [clip.name, mixer.clipAction(clip)]),
  )
  const skeletons = new Set()
  actor.traverse((obj) => {
    if (obj.isSkinnedMesh) {
      obj.frustumCulled = false
      obj.castShadow = true
      obj.receiveShadow = tier === 'studio'
      paint(obj.material, tier)
      skeletons.add(obj.skeleton)
    }
  })
  let current = null
  function play(name) {
    const next = actions.get(name)
    if (!next || next === current) return
    const blend =
      name === 'idle'
        ? 0.16
        : name === 'walk'
          ? 0.12
          : name === 'hit'
            ? 0.045
            : 0.082
    if (current) current.fadeOut(blend)
    next.reset()
    if (!['idle', 'walk', 'sprint'].includes(name)) {
      next.setLoop(LoopOnce, 1)
      next.clampWhenFinished = true
    }
    if (current) next.fadeIn(blend)
    current = next
    next.play()
  }
  mixer.addEventListener('finished', ({ action }) => {
    if (action === current) play('idle')
  })
  const gear = ['knight', 'guardian'].includes(type) ? fittings(actor) : null
  const dye = { value: 0 },
    fanal = { value: 0 }
  const personal = []
  if (type === 'knight' || companion)
    actor.traverse((obj) => {
      if (obj.isSkinnedMesh) {
        obj.material = obj.material.clone()
        if (obj.material.name.startsWith('Tissu')) {
          obj.material.onBeforeCompile = (shader) => {
            shader.uniforms.purple85 = dye
            shader.fragmentShader =
              'uniform float purple85;\n' +
              shader.fragmentShader.replace(
                '#include <color_fragment>',
                '#include <color_fragment>\n if(diffuseColor.b>diffuseColor.r*1.6) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(diffuseColor.b*1.32,diffuseColor.g*.36,diffuseColor.b*.57),purple85);',
              )
          }
        }
        // Sword is a bone in the shared mesh. Tint only vertices bound to it.
        const bone = obj.skeleton.bones.findIndex((b) => b.name === 'Sword')
        if (bone >= 0 && obj.material.name.startsWith('Métal')) {
          obj.material.customProgramCacheKey = () => 'fanal-' + bone
          obj.material.onBeforeCompile = (shader) => {
            shader.uniforms.fanal98 = fanal
            shader.vertexShader =
              'varying float blade98;\n' +
              shader.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\nblade98 = abs(skinIndex.x - ' +
                  bone +
                  '.0) < .5 ? skinWeight.x : 0.0;',
              )
            shader.fragmentShader =
              'varying float blade98; uniform float fanal98;\n' +
              shader.fragmentShader.replace(
                '#include <color_fragment>',
                '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.095,.015),blade98*fanal98); totalEmissiveRadiance+=vec3(.55,.018,.004)*blade98*fanal98;',
              )
          }
        }
        personal.push(obj.material)
      }
    })
  let equipment = { weapon: type === 'guardian' ? 2 : 0, armor: 0 }
  gear?.apply(equipment)
  // The lower folds lag behind the animated shoulders. Restore the authored
  // quaternion before every mixer sample so offsets cannot accumulate on pause.
  const cloth = ['Mantle', 'Hem']
    .map((name) => actor.getObjectByName(name))
    .filter(Boolean)
    .map((b) => ({ b, q: b.quaternion.clone(), angle: 0, v: 0 }))
  const chest = actor.getObjectByName('Torso')
  let previousLean = 0
  root.userData = {
    grip: actor.getObjectByName('HandR'),
    offHand: actor.getObjectByName('HandL'),
    get shape() {
      return gear?.shape
    },
    play,
    restart(name) {
      play(name)
      current.reset().play()
    },
    // Sample the authored motion from the same clock as the hit and particles.
    pose(name, phase) {
      play(name)
      current.paused = true
      current.time =
        Math.max(0, Math.min(1, phase)) * current.getClip().duration
    },
    tick(dt) {
      for (const f of cloth) f.b.quaternion.copy(f.q)
      mixer.update(dt)
      const lean = chest.rotation.x + chest.rotation.z * 0.4
      let drive = Math.max(-0.34, Math.min(0.34, lean - previousLean))
      previousLean = lean
      for (const f of cloth) {
        f.q.copy(f.b.quaternion)
        if (dt > 0) {
          f.v += drive * 6
          for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) {
            const h = Math.min(left, 1 / 120)
            f.v -= (105 * f.angle + 10 * f.v) * h
            f.angle = Math.max(-0.19, Math.min(0.28, f.angle + f.v * h))
          }
        }
        f.b.rotateX(f.angle)
        drive = f.v * Math.min(0.06, dt)
      }
    },
    equip(items) {
      equipment = { ...equipment, ...items }
      fanal.value = equipment.itemId === 28 ? 1 : 0
      dye.value = equipment.ornaments?.cloak ? 1 : 0
      for (const m of personal) {
        if (m.name.startsWith('Métal'))
          m.color.setHex(
            { 17: 0xe49982, 21: 0xcc99ff }[equipment.armorId] ??
              [0xffffff, 0xffd294, 0xb8dbff, 0xa9ffcd, 0x78edff, 0xff8862][
                equipment.armor
              ] ??
              0xffffff,
          )
        if (m.name.startsWith('Opale'))
          m.emissive.setHex(
            equipment.glow90 ??
              {
                16: 0xffe6ad,
                19: 0x11e9eb,
                24: 0x39c664,
                25: 0xe43512,
                26: 0xb981ff,
                27: 0xffb60a,
              }[equipment.itemId] ??
              [0x0480b1, 0x2cabcc, 0xff7231, 0xf23419, 0xfdd252, 0xff470d][
                equipment.weapon
              ] ??
              0x0480b1,
          )
      }
      gear?.apply(equipment)
    },
    dispose() {
      gear?.dispose()
      personal.forEach((m) => m.dispose())
      mixer.stopAllAction()
      mixer.uncacheRoot(actor)
      skeletons.forEach((s) => s.dispose())
    },
  }
  play('idle')
  root.userData.tick(0)
  return root
}
