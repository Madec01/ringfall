import { Vector3 } from 'three'
import { smooth } from '../scene.js'

const distance = Math.hypot(15, 10),
  elevation = Math.atan2(15, 10)
const focal = new Vector3()
const windowAt = (p, a, b, c, d) => smooth(a, b, p) * (1 - smooth(c, d, p))
export function direct(camera, pieces, event, p, entrance, opts) {
  const disabled = opts.fixedCamera || opts.reduced
  const attacker = pieces[event?.actor]?.m,
    target = pieces[event?.target]?.m
  const intro = !disabled && !opts.fast && !event && entrance > 0
  const enabled =
    !disabled &&
    event &&
    attacker &&
    target &&
    event.duration >= 240 &&
    ['Épée', 'Marteau', 'Arc', 'Bouclier', 'Soin'].includes(event.action)
  const melee = enabled && ['Épée', 'Marteau'].includes(event.action)
  const power = intro
    ? entrance
    : enabled
      ? windowAt(p, 0.035, 0.405, event.lethal ? 0.63 : 0.5, 0.972) *
        (opts.fast ? 0.42 : 1)
      : 0
  let yaw = 0,
    zoom = 1
  focal.set(0, 0, 0)
  if (power > 0) {
    if (intro) {
      focal.set(0, 1.31 * power, 1.4 * power)
      zoom += 0.83 * power
      yaw = -0.19 * power
    } else {
      const a = attacker.position,
        b = target.position
      if (melee) {
        focal.lerpVectors(a, b, 0.54)
        // Pick the nearer side of the line of attack. Never pivot through the rear seats.
        yaw = event.angle * power
      } else focal.copy(event.action === 'Arc' && p > 0.31 ? b : a)
      if (event.action === 'Arc') focal.lerpVectors(a, b, smooth(0.15, 0.43, p))
      focal.y = 1.27 + 0.13 * a.y
      focal.multiplyScalar(power)
      const span = melee ? Math.hypot(b.x - a.x, b.z - a.z) : 0
      const limit = Math.min(
        event.lethal ? 2.45 : melee ? 2.18 : 1.88,
        12.46 / (span + 3.16),
      )
      zoom += (limit - 1) * power
    }
  }
  const pitch = elevation - (intro ? 0.58 : melee ? 0.62 : 0.4) * power
  const r = distance * Math.cos(pitch)
  camera.position
    .set(Math.sin(yaw) * r, Math.sin(pitch) * distance, Math.cos(yaw) * r)
    .add(focal)
  camera.lookAt(focal)
  if (camera.zoom !== zoom) {
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  }
}
export function shotAngle([x, z], [tx, tz]) {
  const a = Math.atan2(z - tz, tx - x)
  return Math.max(
    -1.06,
    Math.min(1.06, Math.atan2(Math.sin(a * 2), Math.cos(a * 2)) / 2),
  )
}
