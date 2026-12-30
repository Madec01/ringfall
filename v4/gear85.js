import {
  CircleGeometry,
  Mesh,
  MeshBasicMaterial,
  CanvasTexture,
  SRGBColorSpace,
} from 'three'
import { runes } from './runes.js'

export const ornaments = {
  crown: 'Heaume ailé',
  wings: 'Épaulières',
  hands: 'Gantelets',
  feet: 'Solerets',
  cloak: 'Cape pourpre',
  round: 'Écu rond',
}
export const weaponShape = (id) =>
  ({
    2: 'Mace',
    3: 'Axe',
    20: 'Axe',
    24: 'Bow',
    25: 'Knife',
    26: 'Staff',
    27: 'Hammer',
    30: 'Bow',
    31: 'Knife',
    32: 'Staff',
    33: 'Mace',
  })[id] || 'Sword'

function medallion(id) {
  const rune = runes[id]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.scale(128 / 48, 128 / 48)
  ctx.fillStyle = '#160f20'
  ctx.fillRect(0, 0, 48, 48)
  ctx.lineWidth = 3
  ctx.strokeStyle = '#ffce78'
  ctx.beginPath()
  ctx.arc(24, 24, 22, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = rune.color
  ctx.lineWidth = 3.1
  ctx.lineJoin = 'round'
  ctx.translate(4, 4)
  ctx.scale(0.83, 0.83)
  ctx.stroke(new Path2D(rune.path))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return new Mesh(new CircleGeometry(0.081, 20), new MeshBasicMaterial({ map }))
}
export function fittings(actor) {
  const names = [
    'Sword',
    'Mace',
    'Hammer',
    'Axe',
    'Bow',
    'Staff',
    'Handle',
    'Hilt',
    'Sigil',
    'Crest',
    'Diadem',
    'Chest',
    'Kite',
    'Round',
    'Plume',
    ...['Knife', 'Wing', 'Spur', 'Cuff'].flatMap((n) => [n + 'R', n + 'L']),
  ]
  const nodes = Object.fromEntries(
    names.map((n) => [n, actor.getObjectByName(n)]),
  )
  const torso = actor.getObjectByName('Torso')
  const pins = []
  const show = (key, on) => nodes[key]?.scale.setScalar(on ? 1 : 0.0001)
  function clear() {
    for (const p of pins) {
      torso.remove(p)
      p.geometry.dispose()
      p.material.map.dispose()
      p.material.dispose()
    }
    pins.length = 0
  }
  let shape = 'Sword',
    last = ''
  return {
    apply(g) {
      shape = weaponShape(g.itemId ?? { 2: 2, 5: 20 }[g.weapon])
      const two = ['Knife', 'Staff', 'Bow'].includes(shape),
        o = g.ornaments || {}
      for (const k of ['Sword', 'Mace', 'Axe', 'Bow', 'Staff', 'Hammer'])
        show(k, k === shape)
      show('Handle', !two)
      show('Hilt', !two)
      show('Sigil', shape === 'Sword' && !!(g.itemId || g.weapon))
      show('Chest', !!g.armor)
      show('Crest', g.armor >= 2)
      show('Diadem', o.crown)
      show('Plume', !o.crown)
      show('Kite', !two && !o.round)
      show('Round', !two && o.round)
      for (const side of ['R', 'L']) {
        show('Knife' + side, shape === 'Knife')
        show('Wing' + side, o.wings)
        show('Cuff' + side, o.hands)
        show('Spur' + side, o.feet || g.boots)
      }
      const stones = g.stones || []
      if (last !== stones.join(',')) {
        clear()
        last = stones.join(',')
        stones.forEach((id, i) => {
          if (!runes[id]) return
          const pin = medallion(id),
            side = i ? 1 : -1
          pin.position.set(side * 0.167, -0.237, 0.472)
          pin.rotation.x = Math.PI / 2
          pin.rotateY(side * 0.44)
          torso.add(pin)
          pins.push(pin)
        })
      }
    },
    get shape() {
      return shape
    },
    dispose: clear,
  }
}
