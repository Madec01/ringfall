// L’amorce appartient à la figurine, indépendamment de son siège. La garde
// charge son porteur. Toutes les autres amorces désignent sa cible principale.
export const recipes = {
  shock: {
    name: 'Décharge',
    formula: 'Eau + Foudre',
    art: 82,
    desc: '+3 dégâts sur la cible mouillée et +3 sur chaque autre adversaire.',
    tip: 'Mouillez avec Marée ou Trombe. Frappez ensuite avec Foudre ou Onde de choc.',
  },
  shatter: {
    name: 'Fracture',
    formula: 'Gel + Marteau',
    art: 9,
    desc: 'Brise toute la garde puis inflige 4 dégâts de plus.',
    tip: 'Gelez avec Givre, Grêle ou Avalanche. Enchaînez avec un Marteau ou Fissure.',
  },
  explode: {
    name: 'Explosion',
    formula: 'Huile + Feu',
    art: 11,
    desc: '+3 dégâts sur la cible huilée et +2 sur chaque autre adversaire.',
    tip: 'Huilez avec Emprise, Engrenage ou Silex. Allumez avec Braise ou Frappe incendiaire.',
  },
  toxic: {
    name: 'Combustion toxique',
    formula: 'Poison + Feu',
    art: 113,
    desc: 'Après le choc, la cible perd 4 PV même si sa garde a tout bloqué.',
    tip: 'Empoisonnez avec Pointe, Croc, Frelon ou Corrosion. Puis utilisez le Feu.',
  },
  reflect: {
    name: 'Égide foudroyante',
    formula: 'Garde + Foudre',
    art: 76,
    desc: 'L’attaque donne 4 de garde et renvoie jusqu’à 4 dégâts au premier blocage.',
    tip: 'Jouez une dalle de garde puis attaquez avec la Foudre. Sur une cible mouillée, la Décharge passe avant et vous gardez la charge.',
  },
  leech: {
    name: 'Drain vital',
    formula: 'Ombre + Soin',
    art: 25,
    desc: 'Votre dalle de soin vole aussi jusqu’à 3 PV à la cible marquée, en ignorant sa garde.',
    tip: 'Marquez avec Siphon ou Faucheuse. Gardez cette cible et jouez une dalle de soin.',
  },
  purify: {
    name: 'Purification',
    formula: 'Lumière + Mort-vivant',
    art: 49,
    desc: '+3 dégâts. Un Squelette achevé par la Lumière ne peut pas se relever seul.',
    tip: 'Utilisez la Lumière contre le Squelette, le Spectre, le Vampire ou le Nécromancien.',
  },
  thermal: {
    name: 'Choc thermique',
    formula: 'Feu + Glace',
    art: 94,
    desc: '+4 dégâts en passant du Feu à la Glace ou de la Glace au Feu.',
    tip: 'Mettez en feu avec Braise puis frappez avec Grêle. Une cible gelée est aussi vulnérable au Feu.',
  },
}
const labels = {
  water: 'Mouillé',
  ice: 'Gelé',
  fire: 'En feu',
  oil: 'Huilé',
  poison: 'Empoisonné',
  shadow: 'Marqué',
}
const elemental = { Eau: 'water', Glace: 'ice', Feu: 'fire', Ombre: 'shadow' }
const special = {
  8: 'oil',
  31: 'oil',
  24: 'poison',
  36: 'poison',
  49: 'poison',
}
const undead = ['Squelette', 'Spectre', 'Vampire', 'Nécromancien']
const markOf = (u) => (u?.wet ? 'water' : u?.mark)
export function states(u) {
  return [labels[markOf(u)], u?.conductor && 'Conducteur']
    .filter(Boolean)
    .join(' · ')
}

// Le moteur fournit une copie de la carte et des unités de cette résolution.
// Une seule réaction par action, aucun rebond des dégâts de zone.
export function react(c, user, victim, family, parts) {
  if (!victim?.hp) return null
  const mark = markOf(victim)
  function clear() {
    delete victim.wet
    delete victim.mark
  }
  function trigger(id, bonus = 0, splash = 0) {
    if (id !== 'reflect' && id !== 'purify') clear()
    if (bonus) {
      c.value += bonus
      c.reactionBonus = bonus
    }
    if (splash) c.splash = (c.splash || 0) + splash
    parts.push(recipes[id].name + (bonus ? ' +' + bonus : ''))
    return id
  }
  if (c.kind === 'heal' && mark === 'shadow') {
    // Réutilise les règles habituelles de dégâts et de vol de vie, y compris
    // les plafonds de soin et les deux visages qui partagent leurs PV.
    c.restore = (c.restore || 0) + c.value
    c.kind = 'attack'
    c.value = c.drain = 3
    c.pierce = true
    if (c.guard) {
      c.selfGuard = (c.selfGuard || 0) + c.guard
      delete c.guard
    }
    return trigger('leech')
  }
  const attack = c.kind === 'attack'
  if (attack) {
    if (family === 'Foudre' && mark === 'water') return trigger('shock', 3, 3)
    if (family === 'Marteau' && mark === 'ice') {
      c.shatter = Number.MAX_SAFE_INTEGER
      return trigger('shatter', 4)
    }
    if (family === 'Feu' && mark === 'oil') return trigger('explode', 3, 2)
    if (family === 'Feu' && mark === 'poison') {
      c.burn = (c.burn || 0) + 4
      return trigger('toxic')
    }
    if (
      (family === 'Feu' && mark === 'ice') ||
      (family === 'Glace' && mark === 'fire')
    )
      return trigger('thermal', 4)
    if (
      family === 'Lumière' &&
      undead.includes(victim.name.replace(/ I+$/, ''))
    )
      return trigger('purify', 3)
    if (family === 'Foudre' && user.conductor) {
      delete user.conductor
      c.selfGuard = (c.selfGuard || 0) + 4
      c.thorns = (c.thorns || 0) + 4
      return trigger('reflect')
    }
  }
  if (c.kind === 'guard') {
    user.conductor = true
    parts.push('Conducteur')
  }
  const primer = c.primer || (attack && elemental[family]) || special[c.id]
  if (primer) {
    clear()
    if (primer === 'water') victim.wet = true
    else victim.mark = primer
    parts.push(labels[primer])
  }
  return null
}

// Les indices indiquent le prochain geste sans ajouter de calcul au plateau.
export function followUp(user, target) {
  const hints = {
    water: 'Foudre',
    ice: 'Marteau ou Feu',
    fire: 'Glace',
    oil: 'Feu',
    poison: 'Feu',
    shadow: 'Soin',
  }
  const key = markOf(target)
  if (hints[key]) return labels[key] + ' → ' + hints[key]
  if (user?.conductor) return 'Conducteur → Foudre'
  return ''
}
