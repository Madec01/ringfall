// Les points d'élan appartiennent au combat. Le plan ne débite rien avant Résoudre.
export const arts = [
  [
    'Bastion',
    'Obtenez de la garde',
    'Ajoute 6 de garde et renvoie jusqu’à 6 dégâts au premier blocage.',
    'M4 5L12 2L20 5V12L17 18L12 22L7 18L4 12ZM12 5V18M7 10H17',
    '#ffcf80',
  ],
  [
    'Coup dans le dos',
    'Changez de siège',
    'Votre attaque ignore la garde et gagne 4 dégâts, ou 7 si la cible est voisine.',
    'M3 21L11 13M6 11L13 18M9 12L17 4L22 2L20 7L12 15M3 18L6 21',
    '#a8f3dc',
  ],
  [
    'Grand œuvre',
    'Déclenchez une réaction ou appliquez une marque',
    'Votre attaque gagne 4 dégâts sur la cible et inflige 4 dégâts aux autres adversaires.',
    'M8 3H16M10 3V9L4 18L6 21H18L20 18L14 9V3M7 14H17M10 17H11',
    '#9bd7ff',
  ],
  [
    'Remontage',
    'Faites tourner la roue avec votre carte ou utilisez une relique',
    'Échange votre dalle avec la suivante dans le sens horaire et rallume ces deux cartes pour les deux camps.',
    'M4 11A8 8 0 1 1 6 18M4 5V11H10M12 7V12L16 15',
    '#ffc28d',
  ],
  [
    'Moisson',
    'Perdez ou récupérez des PV',
    'Votre attaque gagne 3 dégâts et récupère jusqu’à 7 PV sur les dégâts directs infligés.',
    'M12 2Q3 13 5 17Q12 26 19 17Q21 13 12 2ZM8 14Q8 18 12 18',
    '#ffa6b6',
  ],
]
const traits = [
  ['Vampirique', 'Vole jusqu’à 2 PV par attaque.'],
  ['Sentinelle', 'Gagne 2 dégâts si vous êtes sur un siège voisin.'],
  [
    'Épineux',
    'Chaque dalle de garde renvoie jusqu’à 4 dégâts au premier blocage.',
  ],
]
function trait(t, site) {
  let roll = t.seed >>> 0
  for (const c of site) roll = (Math.imul(roll, 31) + c.charCodeAt(0)) >>> 0
  return roll % traits.length
}
export function eliteText(t, site) {
  if (!t.odyssey) return ''
  const [name, desc] = traits[trait(t, site)]
  return '<strong>Premier ennemi · ' + name + '</strong> · ' + desc
}
export function spice(s, t, site) {
  if (t.odyssey) s.eliteType = trait(t, site)
}
export function eliteName(s) {
  return traits[s.eliteType]?.[0]
}
export function charge(s) {
  return s.valor ?? 1
}
export function powerMove(s, type, n) {
  if (!s.odyssey || !s.magic) return null
  const a = s.units[0].slot
  if (type === 'mirror') {
    if (
      !s.passives?.includes('mirror56') ||
      s.reflected ||
      !n ||
      !s.units[n]?.hp
    )
      return null
    const units = s.units.map((u) => ({ ...u }))
    units[0].slot = units[n].slot
    units[n].slot = a
    return { ...s, units, reflected: true }
  }
  if (charge(s) < 4 || s.unleash) return null
  if (s.heroClass !== 3) return { ...s, unleash: true }
  const ids = s.ids.slice(),
    b = (a + 1) & 7
  ;[ids[a], ids[b]] = [ids[b], ids[a]]
  return {
    ...s,
    unleash: true,
    ids,
    spent: s.spent.filter((k) => k !== ids[a] && k !== ids[b]),
  }
}
export function empower(s, actor, target, action, parts) {
  const c = { ...action },
    attack = c.kind === 'attack'
  const gap = Math.abs(s.units[0].slot - s.units[actor || target].slot)
  const adjacent = gap === 1 || gap === 7
  if (actor) {
    if (actor === 1) {
      if (s.eliteType === 0 && attack) c.drain = (c.drain || 0) + 2
      if (s.eliteType === 1 && attack && adjacent) c.value += 2
      if (s.eliteType === 2 && c.kind === 'guard')
        c.thorns = (c.thorns || 0) + 4
    }
    return c
  }
  if (s.passives?.includes('vow56') && c.kind === 'skip') {
    c.kind = 'attack'
    c.value = 7
    c.pierce = true
    parts.push('Serment du vide')
  }
  if (!s.unleash || charge(s) < 4) return c
  const k = s.heroClass
  if (k !== 0 && k !== 3 && c.kind !== 'attack') return c
  c.ultimate = k
  if (k === 0) {
    const field =
      c.kind === 'guard' ? 'value' : c.kind === 'attack' ? 'selfGuard' : 'guard'
    c[field] = (c[field] || 0) + 6
    c.thorns = (c.thorns || 0) + 6
  }
  if (k === 1) {
    c.value += adjacent ? 7 : 4
    c.pierce = true
  }
  if (k === 2) {
    c.value += 4
    c.splash = (c.splash || 0) + 4
  }
  if (k === 4) {
    c.value += 3
    c.drain = (c.drain || 0) + 7
  }
  parts.push(arts[k][0])
  return c
}
export function endValor(s, next, events) {
  if (!s.odyssey || !s.magic) return
  const e = events[0],
    k = s.heroClass,
    hero = s.units[0],
    target = e?.target
  const v = e?.units[target]
  const primed =
    target > 0 &&
    v &&
    ((v.mark !== s.units[target].mark && v.mark) ||
      (v.wet && !s.units[target].wet))
  const bonus = [
    e?.units[0].shield > 0,
    hero.slot !== s.origin,
    e?.reaction || primed,
    e?.movesWheel ||
      Number(!!s.reflected) > Number(!!s.mirrorLast) ||
      s.used.length > (s.relicsLast || 0),
    events.some(
      (a, i) => a.units[0].hp < (i ? events[i - 1].units[0].hp : hero.hp),
    ) || e?.units[0].hp > hero.hp,
  ][k]
  next.relicsLast = s.used.length
  next.mirrorLast = !!s.reflected
  next.valor =
    e?.ultimate != null || (k === 3 && s.unleash)
      ? 0
      : Math.min(
          4,
          charge(s) +
            (bonus ? 2 : 1) +
            (s.passives?.includes('clock56') && s.points >= 2 ? 1 : 0),
        )
  delete next.unleash
}
