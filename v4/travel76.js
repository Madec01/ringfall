// The campaign clock only advances on committed actions. Old saves retain their day.
export const used = (w) => w.spent ?? (w.hours ?? w.steps) % 12
export const limit = (w) => w.budget ?? 12
export const remaining = (w) =>
  Math.max(0, limit(w) + (w.overtime ? 4 : 0) - used(w))
export const capacity = (w) => (w.equipped.charm === 23 ? 7 : 5)
export const supplies = (w) => w.food ?? 3
export const land = (c) => c.land || c.terrain
export const cost76 = (w, id) =>
  ({
    forest:
      w.equipped?.boots === 22 ||
      w.equipped?.charm === 22 ||
      w.k97?.schools[1] === 5
        ? 1
        : 2,
    pass: 3,
    marsh: 3,
  })[land(w.cells[id])] || 1
export const clock = (w) => String(6 + used(w)).padStart(2, '0') + ' h'
export const darkCost = (w, h) =>
  Math.max(0, h - Math.max(0, limit(w) - used(w)))
export const caravan = (w) => (w.day % 2 ? 'east' : 'home')
export const price = (w) => (w.cells[w.pos].site?.key === caravan(w) ? 1 : 2)
export const terrainNames = {
  road: 'Route',
  pass: 'Col',
  marsh: 'Marais',
  plain: 'Prairie',
  forest: 'Forêt',
  bridge: 'Pont',
}
export function migrate(w) {
  if (w.travel76) return
  w.spent = used(w)
  w.food = supplies(w)
  w.travel76 = true
  const { cells, enemies } = w.surface || w
  const taken = new Set(enemies.flatMap((u) => u.route))
  for (const u of enemies) {
    const [a, b] = u.route
    u.role = [
      'Éclaireur',
      'Brigand',
      'Pisteur',
      'Sentinelle',
      'Brigand',
      'Nocturne',
      'Pisteur',
      'Sentinelle',
    ][u.id]
    const third = cells[a].near.find(
      (n) =>
        cells[b].near.includes(n) &&
        !taken.has(n) &&
        !cells[n].site &&
        !['water', 'mountain'].includes(cells[n].terrain),
    )
    if (third != null) {
      u.route.push(third)
      taken.add(third)
    }
  }
  let passes = 0
  for (const c of cells) {
    if (c.site || c.q === 0) continue
    if (
      c.terrain === 'mountain' &&
      passes < 4 &&
      Math.abs(c.r) < 6 &&
      c.near.filter((n) => cells[n].terrain === 'plain').length >= 2
    ) {
      c.land = 'pass'
      passes++
    }
    if (c.terrain === 'plain' && Math.abs(c.q) === 1 && c.r >= 3)
      c.land = 'marsh'
    if (taken.has(c.id) && c.terrain === 'plain' && !c.land) c.land = 'road'
  }
}
export function tick(w, h, check = true) {
  let hit = check ? w.enemies.find((u) => u.pos === w.pos) : null
  if (w.overtime) w.hp = Math.max(1, w.hp - darkCost(w, h))
  w.spent = used(w) + h
  w.hours = (w.hours ?? w.steps) + h
  if (w.surface) return
  for (let i = 0; i < h; i++) {
    for (const u of w.enemies) {
      if (hit === u) continue
      const moving = u.next !== u.pos
      if (!check && u.next === w.pos) continue
      u.pos = u.next
      if (check && u.pos === w.pos) hit = u
      const r = u.route
      u.next =
        moving || (u.role === 'Nocturne' && !w.overtime)
          ? u.pos
          : r[(r.indexOf(u.pos) + 1) % r.length]
      if (
        !moving &&
        u.role === 'Pisteur' &&
        r.includes(w.pos) &&
        land(w.cells[w.pos]) !== 'forest' &&
        w.cells[u.pos].near.includes(w.pos)
      )
        u.next = w.pos
    }
  }
  return hit
}
export function recover(w, max, inn = false) {
  const fed = inn || supplies(w) > 0
  const heal = inn
    ? max
    : Math.ceil(
        max * (!fed ? 0.1 : land(w.cells[w.pos]) === 'forest' ? 0.375 : 0.25),
      )
  return {
    gain: Math.min(
      max - w.hp,
      heal +
        (fed && w.k97?.schools[1] === 4
          ? 2 + w.k97.ranks[1]
          : fed && w.k97?.schools[1] === 5
            ? w.k97.ranks[1]
            : 0),
    ),
    hours: fed ? 12 : 8,
  }
}
export function sleep(w, max, inn = false) {
  if (
    w.fight ||
    (inn && (w.cells[w.pos].site?.kind !== 'village' || w.gold < 4))
  )
    return ''
  const { gain, hours } = recover(w, max, inn)
  if (inn) w.gold -= 4
  else w.food = Math.max(0, supplies(w) - 1)
  w.hp += gain
  w.day++
  w.spent = 0
  w.budget = hours
  w.overtime = false
  for (const u of w.enemies) if (u.role === 'Nocturne') u.next = u.pos
  return 'Jour ' + w.day + ' · +' + gain + ' PV · ' + hours + ' h disponibles'
}
export function extend(w) {
  if (w.fight || w.overtime || remaining(w) > 2) return false
  w.overtime = true
  for (const u of w.enemies)
    if (u.role === 'Nocturne')
      u.next = u.route[(u.route.indexOf(u.pos) + 1) % u.route.length]
  return true
}
export function engagement(w, u) {
  const t = land(w.cells[w.pos])
  if (used(w) > limit(w))
    return { text: 'Nuit · ennemi +3 protection', shield: 3 }
  if (t === 'forest') return { text: 'Embuscade · attaques +1', attack: 1 }
  if (t === 'bridge' || u?.role === 'Sentinelle')
    return { text: 'Fortifications · ennemi +4 protection', shield: 4 }
  if (t === 'marsh') return { text: 'Roseaux · gardes +2', guard: 2 }
  return null
}
