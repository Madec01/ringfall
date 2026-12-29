import { comboNames } from './combos.js'
export function read(k, initial) {
  try {
    return JSON.parse(localStorage.getItem('ringfall1.' + k)) ?? initial
  } catch {
    return initial
  }
}
export function write(k, v) {
  try {
    localStorage.setItem('ringfall1.' + k, JSON.stringify(v))
    return true
  } catch {
    console.warn('Stockage local inaccessible')
  }
}

// Cross-device files contain only progression. Runtime objects never come from the file.
export function backup(p) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ringfall: 3, profile: p })], {
      type: 'application/json',
    }),
  )
  link.download = 'Ringfall-niveau-' + p.level + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
export function restore(file) {
  const { ringfall, profile: p } = JSON.parse(file)
  const num = (n, k = 1e9) => Number.isInteger(n) && n >= 0 && n <= k
  const list = (a, k) =>
    Array.isArray(a) &&
    a.every((x) => num(x, k)) &&
    new Set(a).size === a.length
  const ok =
    ringfall === 3 &&
    p &&
    [
      'level',
      'xp',
      'amber',
      'wins',
      'losses',
      'packs',
      'opened',
      'completed',
    ].every((k) => num(p[k])) &&
    p.level > 0 &&
    num(p.chapters ?? 0, 5) &&
    (!p.bonus || p.bonus === 'amber' || p.cosmetics.includes(p.bonus)) &&
    num(p.pity, 14) &&
    num(p.slot, 2) &&
    num(p.role, 4) &&
    num(p.difficulty, 2) &&
    list(p.owned, 119) &&
    list(p.victories, 5) &&
    p.decks.length === 3 &&
    p.decks.every(
      (d) =>
        list(d, 119) &&
        d.length === 12 &&
        d.every((id) => p.owned.includes(id)),
    ) &&
    typeof p.name === 'string' &&
    p.name.length <= 18 &&
    p.name.trim() &&
    p.cosmetics.every(
      (v) => typeof v === 'string' && /^[a-zA-Z]+\/[0-9]+$/.test(v),
    ) &&
    Object.entries(p.look).every(
      ([k, n]) => /^[a-zA-Z]+$/.test(k) && num(n, 6),
    ) &&
    (p.combos === undefined ||
      (Array.isArray(p.combos) &&
        p.combos.every((name) => comboNames.includes(name)) &&
        new Set(p.combos).size === p.combos.length)) &&
    p.discoveries.every((v) =>
      ['fracture', 'décharge', 'terre', 'écho', 'double', 'brûlure'].includes(
        v,
      ),
    ) &&
    p.history.length <= 30 &&
    p.history.every(
      (h) =>
        num(h.board, 5) &&
        num(h.turn) &&
        num(h.xp) &&
        ['Victoire', 'Défaite'].includes(h.result),
    ) &&
    (!p.pack ||
      (p.pack.length === 3 &&
        p.pack.every(
          (v) =>
            num(v.id, 119) && num(v.value, 90) && typeof v.shown === 'boolean',
        )))
  if (!ok) throw new Error('Profil invalide')
  return p
}
