import { territory, realms10 } from './territory10.js'
// The order is part of the save format. A stone belongs to one life.
export const stones98 = [
  ['Braise', 'Feu · +@ dégât', 0],
  ['Cendre', 'Brûlure infligée · +@ garde', 1],
  ['Marée', 'Mouiller · +@ PV', 2],
  ['Cuivre', 'Décharge · +@ dégât', 3],
  ['Givre', 'Attaque adverse affaiblie · +@ garde', 4],
  ['Faille', 'Fracture · +@ dégât', 5],
  ['Ronce', 'Première parade du tour · renvoie jusqu’à @ dégât', 6],
  ['Sève', 'Soin effectif de dalle · +@ PV', 7],
  ['Prisme', 'Dalle adverse · +@ garde', 8],
  ['Nuit', 'Ombre · brise @ garde', 9],
  ['Ressort', 'Réveil manuel · +@ garde', 10],
  ['Pivot', 'Après deux crans volontaires · +@ dégât', 11],
]
const symbols = [0, 10, 2, 14, 8, 31, 6, 21, 16, 9, 20, 29]
export const symbol98 = (id) => symbols[id]
export const pins98 = (k) =>
  (k?.gems || []).filter((g) => g.on).map((g) => symbol98(g.id))
export function region(w, c = w.cells[w.pos]) {
  if (w.surface) return 'Prison de verre'
  if (w.saga) return realms10[territory(w, c || w.cells[w.pos])][0]
  if (c.r <= -4) return 'Cols du Nord'
  if (c.r >= 4) return 'Rives du Sud'
  if (c.q >= 2) return 'Terres de l’Est'
  return 'Marches de Cendre'
}
export function survey(w, c) {
  const k = w.k97
  if (!k) return
  k.lifeId ??= 'k' + w.seed
  k.gems ??= []
  k.regions ??= []
  k.improved ??= {}
  k.claimed ??= []
  const name = region(w, c)
  if (!k.regions.includes(name)) k.regions.push(name)
  if (w.equipped.charm === 22) {
    w.equipped.boots = 22
    w.equipped.charm = null
  }
}
export const slot98 = (w, id, slot) => (w.k97 && id === 22 ? 'boots' : slot)
export const grade98 = (w, id) =>
  w.k97?.improved?.[id] || Number(!!w.forged?.includes(id))
export function improve(w, id) {
  if (
    !w.k97 ||
    w.fight ||
    w.run ||
    !w.tale?.end ||
    w.surface ||
    w.cells[w.pos].site?.key !== 'home' ||
    !Object.values(w.equipped).includes(id) ||
    !w.bag.includes(id)
  )
    return ''
  const rank = grade98(w, id),
    price = rank ? 12 : 8
  if (rank >= 2 || w.gold < price) return ''
  w.gold -= price
  ;(w.k97.improved ??= {})[id] = rank + 1
  return 'Orme · rang ' + (rank + 1)
}
export function offers(w) {
  const k = w.k97,
    c = w.cells[w.pos],
    site = c.site
  if (w.surface) return []
  if (site?.kind === 'shrine')
    return k.claimed.includes(site.key)
      ? []
      : [0, 1].map((n) => ({
          id: ({ wind: 4, glass: 8, marsh: 2, deer: 6 }[site.key] ?? 0) + n,
          key: site.key,
          cost: 0,
        }))
  if (site?.kind !== 'village') return []
  return [0, 1]
    .map((n) => ({
      key: 'shop' + w.day + '-' + n,
      id: ((w.day - 1) * 2 + n) % 12,
      cost: 7,
    }))
    .filter((o) => !k.claimed.includes(o.key))
}
export function gift(w, id, key) {
  const k = w.k97
  if (k.claimed.includes(key)) return ''
  k.claimed.push(key)
  if (k.gems.filter((g) => !g.on).length >= 6) {
    w.gold += 7
    return 'Réserve pleine · +7 or'
  }
  k.gems.push({ id, rank: 0, on: false })
  return 'Rune ' + stones98[id][0] + ' · Astrolabe → Runes'
}
export function gemAction(w, op, i) {
  if (!w.k97 || w.run || w.fight || w.k97.dead || w.k97.finished) return ''
  const k = w.k97,
    g = k.gems[i],
    list = k.gems
  if (op === 'take') {
    const deal = offers(w).find((o) => o.id === i)
    if (!deal || w.gold < deal.cost || list.filter((a) => !a.on).length >= 6)
      return ''
    w.gold -= deal.cost
    return gift(w, i, deal.key)
  }
  if (!g) return ''
  const name = stones98[g.id][0]
  if (op === 'wear') {
    if (
      !g.on &&
      (list.filter((a) => a.on).length >= 2 ||
        list.some((a) => a.id === g.id && a.on))
    )
      return ''
    if (g.on && list.filter((a) => !a.on).length >= 6) return ''
    g.on = !g.on
    return name + (g.on ? ' équipée' : ' rangée')
  }
  if (op === 'sell' && !g.on && w.cells[w.pos].site?.kind === 'village') {
    list.splice(i, 1)
    w.gold += 3
    return name + ' · +3 or'
  }
  if (g.rank >= 2) return ''
  if (op === 'fuse') {
    const j = list.findIndex(
      (a) => a !== g && a.id === g.id && a.rank === g.rank,
    )
    if (j < 0) return ''
    g.on ||= list[j].on
    list.splice(j, 1)
  } else if (op === 'raise') {
    const cost = g.rank ? 14 : 8
    if (w.cells[w.pos].site?.kind !== 'shrine' || w.gold < cost) return ''
    w.gold -= cost
  } else return ''
  g.rank++
  return name + ' · rang ' + g.rank
}
export function power98(g, s) {
  return g.rank === 2 && !s.used98?.includes(g.id) ? 3 : Math.min(2, g.rank + 1)
}
export function apply98(s, next, card, family, parts, victim, spell) {
  const c = { ...card },
    hero = next.units[0],
    slot = s.units[0].slot,
    id = s.ids[slot],
    attack = c.kind === 'attack'
  function protect(n) {
    if (attack) c.selfGuard = (c.selfGuard || 0) + n
    else if (c.kind === 'guard') {
      c.value += n
      if (c.guard) c.guard = c.value
    } else c.guard = (c.guard || 0) + n
  }
  if (c.kind === 'guard' && s.ash.armour98 && !s.armoured98) {
    protect(s.ash.armour98)
    next.armoured98 = true
    parts.push('Armure +' + s.ash.armour98)
  }
  if (s.ash.boots98 === 29 && slot !== s.origin) {
    protect(1)
    parts.push('Grèves +1')
  }
  for (const g of s.k97.gems || []) {
    if (!g.on) continue
    const n = power98(g, s)
    switch (g.id) {
      case 0:
        if (!attack || family !== 'Feu') continue
        c.value += n
        break
      case 1:
        if (!c.burn) continue
        protect(n)
        break
      case 2:
        if (
          !(c.primer === 'water' || (attack && family === 'Eau')) ||
          hero.hp >= hero.max
        )
          continue
        hero.hp = Math.min(hero.max, hero.hp + n)
        break
      case 3:
        if (
          !attack ||
          family !== 'Foudre' ||
          !(victim.wet || victim.mark === 'water')
        )
          continue
        c.value += n
        break
      case 4:
        if (!spell?.weaken98 || !spell?.reduced98) continue
        protect(n)
        break
      case 5:
        if (
          !attack ||
          family !== 'Marteau' ||
          victim.mark !== 'ice' ||
          victim.wet
        )
          continue
        c.value += n
        break
      case 6:
        if (!(c.kind === 'guard' || c.guard || c.selfGuard)) continue
        c.thorns = (c.thorns || 0) + n
        break
      case 7:
        if (hero.hp >= hero.max || (!c.restore && c.kind !== 'heal')) continue
        if (c.restore) c.restore += n
        else c.value += n
        break
      case 8:
        if (s.crystal.origins[id] !== 1) continue
        protect(n)
        break
      case 9:
        if (!attack || family !== 'Ombre') continue
        c.shatter = (c.shatter || 0) + n
        break
      case 10:
        if (
          !(spell?.wake && s.spent.includes(id)) &&
          !(spell?.refresh98 && s.spent.length)
        )
          continue
        protect(n)
        break
      case 11:
        if (!attack || !(s.turns98 >= 2)) continue
        c.value += n
        break
      default:
        continue
    }
    if (n === 3) next.used98 = [...(next.used98 || []), g.id]
    parts.push(stones98[g.id][0] + ' +' + n)
  }
  return c
}
