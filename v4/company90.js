export const party = {
  maelle: {
    name: 'Maëlle',
    role: 'Capitaine du guet',
    type: 'guardian',
    voice: 'maelle',
    quote: 'Garde les yeux sur leur lame. Je couvre ton flanc.',
    need: 'Retrouvez Maëlle à Brumelande.',
    kits: [
      ['Pavois du guet', 'Vos gardes gagnent 3 points.'],
      ['Gantelet de fer', 'Vos attaques vous donnent 1 de garde.'],
    ],
  },
  ysee: {
    name: 'Ysée',
    role: 'Rôdeuse',
    type: 'knight',
    voice: 'traveller',
    quote: 'Un pas de côté et je vois enfin la faille.',
    need: 'Battez la Sentinelle du Corbeau, puis rejoignez un village.',
    kits: [
      ['Flèche du matin', 'Vos attaques du premier tour gagnent 3 dégâts.'],
      ['Carquois du vent', 'Attaque +2 si vous terminez sur un autre siège.'],
    ],
  },
  nox: {
    name: 'Nox',
    role: 'Guérisseuse',
    type: 'nox',
    voice: 'traveller',
    quote: 'Je connais le prix du sang. La prison me l’a appris.',
    need: 'Libérez Nox dans la prison de verre.',
    kits: [
      ['Calice de verre', 'Récupérez 3 PV après chaque victoire.'],
      ['Lune de sang', '+3 PV après victoire et attaque +1 à mi-vie ou moins.'],
    ],
  },
}
export function active(w) {
  const id = w.partner90 === undefined ? (w.nox ? 'nox' : null) : w.partner90
  return joined(w, id) ? id : null
}
export function joined(w, id) {
  return id === 'nox' ? !!w.nox : !!(party[id] && w.company90?.[id])
}
export function recruitable(w, id) {
  if (w.surface || w.fight || w.cells[w.pos].site?.kind !== 'village')
    return false
  return id === 'maelle'
    ? w.cells[w.pos].site.key === 'home'
    : id === 'ysee' &&
        w.cells.some((c) => c.site?.key === 'raven' && c.site.done)
}
export function order(w, id, op) {
  if (w.fight || w.run || !Object.hasOwn(party, id)) return false
  const member = joined(w, id)
  if (op === 'take') {
    if (!member && !recruitable(w, id)) return false
    if (!member) (w.company90 ??= {})[id] = {}
    w.partner90 = id
  } else if (!member) return false
  else if (op === 'rest' && active(w) === id) w.partner90 = null
  else if (op === 0 || op === 1) {
    const entry = w.company90?.[id]
    if (op && !entry?.paid) {
      if (!(w.gold >= 5)) return false
      w.gold -= 5
    }
    ;(w.company90 ??= {})[id] = { paid: !!(entry?.paid || op), kit: op }
  } else return false
  return true
}
export function support(w, id = active(w)) {
  if (!id) return null
  const kit = w.company90?.[id]?.kit || 0
  return { id, kit }
}
export const look90 = ({ id, kit }) =>
  id === 'ysee'
    ? {
        itemId: 24,
        armor: 3,
        boots: true,
        ornaments: { cloak: true, wings: !!kit },
      }
    : id === 'maelle'
      ? {
          itemId: kit ? 2 : 1,
          armor: kit ? 2 : 3,
          glow90: kit ? 0xffba39 : 0x1afed0,
        }
      : { armor: 5, glow90: kit ? 0xff1547 : 0x7fbbff }
export function assist(s, c) {
  const ally = s.ash?.ally90
  if (!ally) return 0
  const { id, kit } = ally,
    u = s.units[0]
  if (id === 'maelle') return !kit && c.kind === 'guard' ? 3 : 0
  if (c.kind !== 'attack') return 0
  if (id === 'ysee')
    return kit
      ? s.origin != null && u.slot !== s.origin
        ? 2
        : 0
      : s.turn === 1
        ? 3
        : 0
  return kit && u.hp * 2 <= u.max ? 1 : 0
}

export function line90(w, id) {
  if (id === 'nox' && w.keyUsed === 2)
    return 'Tu as choisi la hache. La serrure ne cédera plus.'
  if (id === 'nox' && w.nox)
    return w.surface
      ? 'Encore quelques marches. Je veux revoir le ciel.'
      : 'J’avais oublié l’odeur de la pluie.'
  if (id === 'maelle' && w.tale?.end)
    return w.tale.end === 'watch'
      ? 'Grâce à toi, le guet tient encore le pont.'
      : 'Le guet attendra ses armes. Je garde la mienne.'
  if (id === 'ysee' && w.tale?.route === 'scout')
    return 'Tu te souviens du sentier ? On peut encore les prendre à revers.'
  return party[id].quote
}
