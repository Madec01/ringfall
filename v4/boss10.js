// Applies to named guardians in new lives only. All movement goes through
// reposition so that destination reservations also drive the ghost preview.
export const tells10 = {
  Morne: 'Vole jusqu’à 3 PV par frappe',
  Vulcain: 'Feu +4 dégâts',
  Nérée: 'Un siège ↻ si libre',
  Bront: 'Garde renforcée +5',
  Orion: 'Fuit · +3 dégâts à 3 sièges ou plus',
  Horloger: 'Cherche une attaque voisine',
}
export function signature10(name, c, family, distance, parts) {
  if (name === 'Bront' && c.kind === 'guard') {
    parts.push('Bastion +5')
    return { ...c, value: c.value + 5, guard: (c.guard || c.value) + 5 }
  }
  if (c.kind !== 'attack') return c
  if (name === 'Morne') {
    parts.push('Drain +3')
    return { ...c, drain: (c.drain || 0) + 3 }
  }
  const bonus =
    name === 'Vulcain' && family === 'Feu'
      ? 4
      : name === 'Orion' && distance >= 3
        ? 3
        : 0
  if (!bonus) return c
  parts.push(name + ' +' + bonus)
  return { ...c, value: c.value + bonus }
}
