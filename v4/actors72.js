import { AnimationMixer, LoopOnce, Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

const sources = new Map()
const files = {
  knight: 'assets/knight.glb',
  skeleton: 'assets/skeleton.glb',
  goblin: 'assets/goblin.glb',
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
    if (current) current.fadeOut(0.105)
    next.reset()
    if (!['idle', 'walk'].includes(name)) {
      next.setLoop(LoopOnce, 1)
      next.clampWhenFinished = true
    }
    if (current) next.fadeIn(0.105)
    current = next
    next.play()
  }
  mixer.addEventListener('finished', ({ action }) => {
    if (action === current) play('idle')
  })
  const blade = actor.getObjectByName('Sigil')
  const crest = actor.getObjectByName('Crest')
  let equipment = { weapon: 0, armor: 0 }
  function dress() {
    blade?.scale.setScalar(equipment.weapon > 0 ? 1 : 0.001)
    crest?.scale.setScalar(equipment.armor > 0 ? 1 : 0.001)
  }
  root.userData = {
    play,
    tick(dt) {
      mixer.update(dt)
      dress()
    },
    equip(items) {
      equipment = { ...equipment, ...items }
      dress()
    },
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(actor)
      skeletons.forEach((s) => s.dispose())
    },
  }
  play('idle')
  root.userData.tick(0)
  return root
}
