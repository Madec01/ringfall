// Stable equipment IDs from the Marches. Other modes choose a class weapon.
export const styles = {
  0: ['Épée', 'Frappe précise et techniques de taille +1', 'Lame'],
  1: ['Épée du guet', 'Après un déplacement, attaque +2', 'Pas'],
  2: [
    'Masse d’acier',
    'Chaque attaque brise 3 protections supplémentaires',
    'Choc',
    'Marteau',
  ],
  3: [
    'Couperet du roi',
    '+2 dégâts contre une cible à mi-vie ou moins',
    'Exécution',
    'Marteau',
  ],
  4: [
    'Lame de l’aube',
    'Les attaques rendent 2 PV au contact de la chair',
    'Drain',
  ],
  16: ['Croissant d’ivoire', 'Une attaque donne 2 de garde', 'Parade'],
  19: ['Glaive des marées', 'Attaques élémentaires +2', 'Élément'],
  20: [
    'Hache du guet',
    'Chaque attaque touche les autres ennemis pour 1',
    'Balayage',
    'Marteau',
  ],
  24: [
    'Arc de la lisière',
    'Les techniques de tir gagnent 2 dégâts',
    'Arc',
    'Arc',
  ],
  25: ['Dagues de suie', '+1 dégât contre une cible sans garde', 'Dagues'],
  26: ['Bâton du veilleur', 'Attaques élémentaires +1', 'Sort', 'Arc'],
  27: [
    'Marteau solaire',
    'Brise 2 protections et donne 1 de garde par attaque',
    'Soleil',
    'Marteau',
  ],
  28: ['Fanal rouge', '+2 dégâts de feu, +1 sur les autres frappes', 'Fanal'],
  30: ['Arc', 'Les techniques de tir gagnent 2 dégâts', 'Arc', 'Arc'],
  31: ['Dagues', '+1 dégât contre une cible sans garde', 'Dagues'],
  32: ['Bâton', 'Attaques élémentaires +1', 'Sort'],
  33: ['Marteau', 'Brise 2 protections supplémentaires', 'Marteau', 'Marteau'],
}
export const classWeapon = [0, 31, 32, 33, 3]
export const styleOf = (s, i) =>
  styles[
    i
      ? ({
          Archer: 30,
          Gobelin: 31,
          Assassin: 31,
          Mage: 32,
          Nécromancien: 32,
          Gardien: 33,
          Golem: 33,
          Vampire: 4,
        }[s.units[i].name] ?? 0)
      : s.crystal.weapon
  ] || styles[0]
export function technique(s, actor, target, c, family, parts) {
  if (c.kind !== 'attack') return c
  const [name, , kind] = styleOf(s, actor)
  const victim = s.units[actor ? 0 : target]
  const x = { ...c }
  const elemental = [
    'Feu',
    'Eau',
    'Glace',
    'Foudre',
    'Ombre',
    'Lumière',
  ].includes(family)
  switch (kind) {
    case 'Fanal':
      x.value += family === 'Feu' ? 2 : 1
      break
    case 'Lame':
      if (family === 'Lame') x.value++
      break
    case 'Pas':
      if (s.origin != null && s.origin !== s.units[actor].slot) x.value += 2
      break
    case 'Soleil':
      x.shatter = (x.shatter || 0) + 2
      x.selfGuard = (x.selfGuard || 0) + 1
      break
    case 'Choc':
    case 'Marteau':
      x.shatter = (x.shatter || 0) + (kind === 'Choc' ? 3 : 2)
      break
    case 'Exécution':
      if (victim.hp * 2 <= victim.max) x.value += 2
      break
    case 'Drain':
      x.drain = (x.drain || 0) + 2
      break
    case 'Parade':
      x.selfGuard = (x.selfGuard || 0) + 2
      break
    case 'Élément':
    case 'Sort':
      if (elemental) x.value += kind === 'Sort' ? 1 : 2
      break
    case 'Balayage':
      x.splash = (x.splash || 0) + 1
      break
    case 'Arc':
      if (family === 'Arc') x.value += 2
      break
    case 'Dagues':
      if (!victim.shield) x.value++
      break
  }
  if (Object.keys(x).some((k) => x[k] !== c[k]))
    parts.push(name + (x.value !== c.value ? ' +' + (x.value - c.value) : ''))
  return x
}

export const tagName = (s, name) =>
  s?.crystal
    ? { Lame: 'Taille', Arc: 'Tir', Marteau: 'Choc' }[name] || name
    : name
