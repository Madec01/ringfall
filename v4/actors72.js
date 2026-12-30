import { AnimationMixer, LoopOnce, Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

const sources = new Map()
const files = {
  guardian: 'assets/guardian.glb',
  knight: 'assets/knight.glb',
  skeleton: 'assets/skeleton.glb',
  goblin: 'assets/goblin.glb',
  nox: 'assets/nox.glb',
}

// One immutable source per character. Each miniature has its own pose and mixer.
export async function actor72(type = 'knight') {
  if (!Object.hasOwn(files, type)) throw new Error('Figurine inconnue')
  if (!sources.has(type)) {
    sources.set(
      type,
      new GLTFLoader().loadAsync(files[type]).catch((e) => {
        sources.delete(type)
        throw e
      }),
    )
  }
  const { scene, animations } = await sources.get(type)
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
      skeletons.add(obj.skeleton)
    }
  })
  let current = null
  function play(name) {
    const next = actions.get(name)
    if (!next || next === current) return
    if (current) current.fadeOut(0.062)
    next.reset()
    if (!['idle', 'walk', 'sprint'].includes(name)) {
      next.setLoop(LoopOnce, 1)
      next.clampWhenFinished = true
    }
    if (current) next.fadeIn(0.062)
    current = next
    next.play()
  }
  mixer.addEventListener('finished', ({ action }) => {
    if (action === current) play('idle')
  })
  const sword = actor.getObjectByName('Sword'),
    axe = actor.getObjectByName('Axe'),
    mace = actor.getObjectByName('Mace')
  const personal = []
  if (type === 'knight')
    actor.traverse((obj) => {
      if (obj.isSkinnedMesh) {
        obj.material = obj.material.clone()
        personal.push(obj.material)
      }
    })
  const blade = actor.getObjectByName('Sigil')
  const crest = actor.getObjectByName('Crest')
  let equipment = { weapon: type === 'guardian' ? 2 : 0, armor: 0 }
  function dress() {
    const n =
      { 3: 5, 20: 5, 16: 1, 19: 1, 33: 2 }[equipment.itemId] ?? equipment.weapon
    sword?.scale.setScalar(n === 2 || n === 5 ? 0.001 : 1)
    axe?.scale.setScalar(n === 5 ? 1 : 0.001)
    mace?.scale.setScalar(n === 2 ? 1 : 0.001)
    blade?.scale.setScalar(n > 0 && n !== 2 && n !== 5 ? 1 : 0.001)
    crest?.scale.setScalar(equipment.armor > 0 ? 1 : 0.001)
  }
  root.userData = {
    grip: actor.getObjectByName('HandR'),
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
      mixer.update(dt)
      dress()
    },
    equip(items) {
      equipment = { ...equipment, ...items }
      for (const m of personal) {
        if (m.name.startsWith('Métal'))
          m.color.setHex(
            [0xffffff, 0xffd294, 0xb8dbff, 0xa9ffcd, 0x78edff, 0xff8862][
              equipment.armor
            ] ?? 0xffffff,
          )
        if (m.name.startsWith('Opale'))
          m.emissive.setHex(
            [0x0480b1, 0x2cabcc, 0xff7231, 0xf23419, 0xfdd252, 0xff470d][
              equipment.weapon
            ] ?? 0x0480b1,
          )
      }
      dress()
    },
    dispose() {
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
