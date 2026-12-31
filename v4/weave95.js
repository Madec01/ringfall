// One executable definition drives both card text and resolution.
export function weave(s, id, t, c, tag) {
  const h = s.units[0],
    v = s.units[t],
    tile = s.ids[h.slot],
    source = s.crystal.origins[tile]
  const attack = c.kind === 'attack',
    guard = c.kind === 'guard',
    heal = c.kind === 'heal',
    walk = h.slot !== s.origin,
    far = Math.min((h.slot - v.slot) & 7, (v.slot - h.slot) & 7) >= 3
  const foe = s.ids[v.slot],
    bow = [24, 30].includes(s.crystal.weapon),
    hurt = h.hp * 2 <= h.max
  const group = s.units.filter((x) => x.hp).length > 2 && s.encounter !== 3
  const used = s.spent.includes(tile)
  const hit = (attack, tag) => ({ attack, tag }),
    block = (guard) => ({ guard }),
    ward = (weaken) => ({ weaken })
  const one = (text, fx, on = false, note = '', upgrade = fx) => ({
    text: note ? text + ' · ' + note : text,
    on,
    fx: on ? upgrade : fx,
  })
  const open = { steps: 1 },
    back = { steps: -1 },
    wake = { wake: true }
  switch (id) {
    case 0:
      return one(
        'Feu 2',
        hit(2, 'Feu'),
        tag === 'Feu',
        'Dalle Feu → 4',
        hit(4, 'Feu'),
      )
    case 1:
      return one(
        'Choc 1, brise 2',
        { ...hit(1, 'Marteau'), shatter: 2 },
        tag === 'Marteau',
        'Choc → brise 5',
        { ...hit(1, 'Marteau'), shatter: 5 },
      )
    case 2:
      return one('Garde 2', block(2), guard, 'Parade → renvoi 3', {
        guard: 2,
        thorns: 3,
      })
    case 3:
      return one('Soin 3', { heal: 3 }, heal, 'Soin → 5', { heal: 5 })
    case 4:
      return one('Frappe ennemie −2', ward(2), guard, 'Parade → gel', {
        weaken: 2,
        primer: 'ice',
      })
    case 5:
      return one('Garde 3', block(3), guard, 'Parade → 5', block(5))
    case 6:
      return one(
        'Eau 1 et Mouillé',
        hit(1, 'Eau'),
        tag === 'Arc',
        'Tir → 3',
        hit(3, 'Eau'),
      )
    case 7:
      return one(
        'Foudre 2',
        hit(2, 'Foudre'),
        v.wet || v.mark === 'water',
        'Mouillé → décharge',
      )
    case 8:
      return one(
        'Garde 2',
        block(2),
        used,
        'Dalle éteinte → la jouer à la place',
        wake,
      )
    case 9:
      return one(
        'Fin ↻ 1 et huile',
        { steps: 1, primer: 'oil' },
        !!c.steps,
        'Rouage → garde 2 aussi',
        { steps: 1, primer: 'oil', guard: 2 },
      )
    case 10:
      return one(
        'Perce, +1',
        { attack: 1, pierce: true },
        !!c.pierce,
        'Percée → +3',
        { attack: 3, pierce: true },
      )
    case 11:
      return one(
        'Vol de vie 1',
        { attack: 1, drain: 1 },
        attack,
        'Attaque → vol 3',
        { attack: 3, drain: 3 },
      )
    case 12:
      return one('Tir 2', hit(2, 'Arc'), bow && group, 'Arc → zone 2', {
        ...hit(2, 'Arc'),
        splash: 2,
      })
    case 13:
      return one(
        'Taille 2',
        hit(2, 'Lame'),
        [0, 1, 4].includes(s.crystal.weapon),
        'Épée → 4',
        hit(4, 'Lame'),
      )
    case 14:
      return one('Tir 2', hit(2, 'Arc'), far, 'Distance ≥ 3 → 5', hit(5, 'Arc'))
    case 15:
      return one('Dégâts 2', hit(2), hurt, 'Mi-vie → 5', hit(5))
    case 16:
      return one(
        'Dégât 1 et garde 1',
        { attack: 1, guard: 1 },
        walk,
        'Pas → dégâts 4',
        { attack: 4, guard: 1 },
      )
    case 17:
      return one('Dégâts 2', hit(2), group, 'Groupe → zone 2', {
        attack: 2,
        splash: 2,
      })
    case 18:
      return one(
        'Zone 1',
        { attack: 1, splash: 1 },
        tag === 'Marteau',
        'Choc → cible 3',
        { attack: 3, splash: 1 },
      )
    case 19:
      return one(
        'Dégâts 2',
        hit(2),
        attack,
        'Attaque → moitié de la dalle, de 2 à 5',
        hit(Math.max(2, Math.min(5, Math.ceil(c.value / 2)))),
      )
    case 20:
      return one(
        'Lumière 1 et garde 2',
        { ...hit(1, 'Lumière'), guard: 2 },
        source === 2,
        'Lieu → garde 4',
        { ...hit(1, 'Lumière'), guard: 4 },
      )
    case 21:
      return one('Tir 2', hit(2, 'Arc'), !walk, 'Sans pas → 4', hit(4, 'Arc'))
    case 22:
      return one(
        'Garde 2',
        block(2),
        source === 1,
        'Dalle adverse → 5',
        block(5),
      )
    case 23:
      return one('Garde 3', block(3), guard, 'Parade → renvoi 2', {
        guard: 3,
        thorns: 2,
      })
    case 24:
      return one('Garde 4', block(4), hurt, 'Mi-vie → 7', block(7))
    case 25:
      return one(
        'Garde 3',
        block(3),
        v.hp &&
          s.ids[v.slot] != null &&
          !s.spent.includes(foe) &&
          s.enemyStrike95,
        'Attaque adverse → 5',
        block(5),
      )
    case 26:
      return one('Garde 3', block(3), group, 'Groupe → 6', block(6))
    case 27:
      return one('Garde 2', block(2), walk, 'Pas → 5', block(5))
    case 28:
      return one('Garde 2', block(2), source === 0, 'Votre dalle → ancre', {
        guard: 2,
        anchor: true,
      })
    case 29:
      return one(
        'Garde 2 et fin ↺ 1',
        { guard: 2, steps: -1 },
        !!c.steps,
        'Rouage → garde 4',
        { guard: 4, steps: -1 },
      )
    case 30:
      return one(
        'Lumière 2',
        hit(2, 'Lumière'),
        s.mute != null,
        'Éclipse → 4',
        hit(4, 'Lumière'),
      )
    case 31:
      return one('Feu 1', hit(1, 'Feu'), attack, 'Attaque → brûlure 2', {
        ...hit(1, 'Feu'),
        burn: 2,
      })
    case 32:
      return one(
        'Eau 2',
        hit(2, 'Eau'),
        v.wet || v.mark === 'water',
        'Mouillé → gel',
        { ...hit(2, 'Eau'), primer: 'ice' },
      )
    case 33:
      return one(
        'Glace 1 en zone',
        { ...hit(1, 'Glace'), splash: 1 },
        guard,
        'Parade → garde 2',
        { ...hit(1, 'Glace'), splash: 1, guard: 2 },
      )
    case 34:
      return one(
        'Foudre 2',
        hit(2, 'Foudre'),
        source === 2,
        'Lieu → 4',
        hit(4, 'Foudre'),
      )
    case 35:
      return one('Lumière 1', hit(1, 'Lumière'), heal, 'Soin → +3 PV', {
        ...hit(1, 'Lumière'),
        heal: 3,
      })
    case 36:
      return one('Ombre 2', hit(2, 'Ombre'), tag === 'Lame', 'Taille → vol 1', {
        ...hit(2, 'Ombre'),
        drain: 1,
      })
    case 37:
      return one(
        'Garde 2',
        block(2),
        s.crystal.name === 'Marées' || s.crystal.name === 'Venin',
        'Marées ou Venin → Mouillé',
        { guard: 2, primer: 'water' },
      )
    case 38:
      return one('Glace 1', hit(1, 'Glace'), attack, 'Attaque → fin ↺ 2', {
        ...hit(1, 'Glace'),
        steps: -2,
      })
    case 39:
      return one('Fin ↺ 1', back, source === 1, 'Dalle adverse → −1 devient +1')
    case 40:
      return one(
        'Garde 2',
        block(2),
        s.upcoming.turn === s.turn,
        'Événement imminent → report',
        { guard: 2, delay: true },
      )
    case 41:
      return one(
        'Garde 2',
        block(2),
        source === 0,
        'Votre dalle reste active',
        { guard: 2, echoSlot: true },
      )
    case 42:
      return one('Fin ↻ 1', open, !!c.steps, 'Rouage → sort ↻ 2', { steps: 2 })
    case 43:
      return one(
        'Garde 2 et ancre',
        { guard: 2, anchor: true },
        source === 2,
        'Lieu → +1 de provenance',
      )
    case 44:
      return one('Garde 2', block(2), used, 'Éteinte → réveil et garde 2', {
        wake: true,
        guard: 2,
      })
    case 45:
      return one(
        'Garde 2',
        block(2),
        s.spent.length > 0,
        'Éteinte → réveil général en fin de tour',
        { guard: 2, refresh: true },
      )
    case 46:
      return one('Garde 2', block(2), guard, 'Parade → +1 PM au tour suivant', {
        guard: 2,
        point: true,
      })
    case 47:
      return one('Soin 2', { heal: 2 }, hurt, 'Mi-vie → 5', { heal: 5 })
    case 48:
      return one(
        'Ombre 2',
        hit(2, 'Ombre'),
        attack && h.hp > 2,
        'Attaque → 5 contre 2 PV',
        { ...hit(5, 'Ombre'), cost: 2 },
      )
    case 49:
      return one('Soin 3', { heal: 3 }, !attack, 'Sans attaque → 5', {
        heal: 5,
      })
    case 50:
      return one(
        'Vol 1',
        { attack: 1, drain: 1 },
        source === 1,
        'Adverse → vol 2 et perce',
        { attack: 2, drain: 2, pierce: true },
      )
    case 51:
      return one(
        'Soin 2',
        { heal: 2 },
        heal,
        'Soin → excédent en garde, max. 5',
        { heal: 2, overflow: true },
      )
    case 52:
      return one(
        'Feu 2',
        hit(2, 'Feu'),
        c.kind === 'skip' && h.hp > 3,
        'Vide → 7 contre 3 PV',
        { ...hit(7, 'Feu'), cost: 3 },
      )
    case 53:
      return one('Frappe ennemie −2', ward(2), walk, 'Pas → −5', ward(5))
    case 54:
      return one(
        'Dégât 1, brise 3',
        { attack: 1, shatter: 3 },
        tag === 'Marteau',
        'Choc → brise 6',
        { attack: 1, shatter: 6 },
      )
    case 55:
      return one('Frappe ennemie −2', ward(2), hurt, 'Mi-vie → −6', ward(6))
    case 56:
      return one('Frappe ennemie −1', ward(1), guard, 'Parade → fin ↻ 1', {
        weaken: 1,
        steps: 1,
      })
    case 57:
      return one(
        'Ombre 1',
        hit(1, 'Ombre'),
        s.enemyHeal95,
        'Annule le soin adverse',
        { ...hit(1, 'Ombre'), deny: true },
      )
    case 58:
      return one(
        'Brise 2, dégât 1',
        { attack: 1, shatter: 2 },
        s.enemyGuard95,
        'Annule la parade adverse',
        { attack: 1, shatter: 2, deny: true },
      )
    case 59:
      return one(
        'Frappe ennemie −2',
        ward(2),
        source === 2,
        'Lieu → silence ou −4 sur boss',
        s.boss ? ward(4) : { silence: true },
      )
    default:
      return { fx: {}, text: '', on: false }
  }
}

export function inscription(id) {
  return weave(
    {
      units: [
        { slot: 4, hp: 32, max: 32 },
        { slot: 0, hp: 16 },
      ],
      crystal: { origins: {} },
      ids: [],
      origin: 4,
      spent: [],
      turn: 1,
      upcoming: {},
    },
    id,
    1,
    {},
    '',
  ).text
}
