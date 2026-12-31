import { earn } from './profile.js'
import { stones98 } from './journey98.js'
export function remembrance(w, reason) {
  const k = w.k97
  return reason === 'Retraite'
    ? Math.floor(k.xp * 0.2)
    : Math.floor(k.xp * 0.4) +
        (k.regions?.length || 0) * 10 +
        (reason === 'Victoire' ? 40 : 0)
}
export function closeLife(w, p, reason) {
  const k = w.k97,
    id = k.lifeId || 'k' + w.seed
  if (!id || k.receipt || p.lives99?.[id]) return ''
  const xp = remembrance(w, reason),
    packs = earn(p, xp)
  const entry = {
    reason,
    xp,
    packs,
    day: w.day,
    level: k.level,
    local: k.xp,
    schools: k.schools,
    regions: k.regions || [],
    runes: (k.gems || []).filter((g) => g.on).map((g) => stones98[g.id][0]),
    tale: w.tale || {},
    weapon: w.equipped.weapon,
    won: w.victories,
  }
  ;(p.lives99 ??= {})[id] = entry
  k.receipt = id
  p.seals99 = (p.seals99 || 0) + packs
  return (
    k.xp +
    ' XP locales · ' +
    entry.regions.length +
    (entry.regions.length === 1 ? ' région' : ' régions') +
    '<br>+' +
    xp +
    ' XP de profil · ' +
    p.xp +
    '/100' +
    (packs ? '<br>+' + packs + (packs === 1 ? ' Ringpack' : ' Ringpacks') : '')
  )
}
