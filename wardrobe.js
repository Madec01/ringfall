// Every item is indexed by slot; positions are stable save identifiers.
export const catalogue = {
  helm: [
    'Casque',
    ['Panache', 'Sans casque', ['Minotaure', 45], ['Couronne', 'completed', 1]],
  ],
  armor: [
    'Armure',
    ['Argent', 'Cuivre', ['Obsidienne', 'level', 4], ['Impériale', 110]],
  ],
  weapon: [
    'Arme',
    ['Épée', 'Marteau', ['Trident', 'wins', 3], ['Sceptre', 65]],
  ],
  shield: ['Écu', ['Étoile', 'Rondache', ['Séraphin', 75]]],
  face: ['Visage', ['Vaillant', 'Audacieux', 'Barbu', ['Rituel', 'wins', 1]]],
  skin: ['Peau', ['Ivoire', 'Miel', 'Ébène', 'Cuivrée', 'Lilas', 'Azurée']],
  hair: ['Cheveux', ['Mèche', 'Tresses', 'Ondulés', 'Boucles']],
  hairColor: [
    'Teinte',
    ['Châtain', 'Roux', 'Blond', 'Argent', 'Noir', 'Bleu nuit'],
  ],
  dye: [
    'Livrée',
    [
      'Saphir',
      'Rubis',
      'Jade',
      ['Améthyste', 15],
      ['Éclipse', 'wins', 7],
      ['Aurore', 40],
    ],
  ],
  cape: [
    'Cape',
    ['Classique', 'Sans cape', ['Royale', 35], ['Déchirée', 'level', 3]],
  ],
  plinth: ['Socle', ['Jeton', ['Runique', 'level', 2], ['Rouages', 50]]],
  aura: [
    'Aura',
    ['Aucune', ['Braises', 30], ['Givre', 'wins', 5], ['Étoiles', 95]],
  ],
}

export const prizes = Object.entries(catalogue).flatMap(
  ([slot, [title, options]]) =>
    options.flatMap((entry, index) =>
      typeof entry[1] === 'number'
        ? [{ slot, title, index, id: slot + '/' + index, name: entry[0] }]
        : [],
    ),
)
export function bonus(p, random) {
  if ((p.opened - 1) % 3 !== 0) return
  const pool = prizes.filter((x) => !p.cosmetics.includes(x.id))
  if (!pool.length) {
    p.amber += 30
    p.bonus = 'amber'
    return
  }
  const { id } = pool[Math.floor(random() * pool.length)]
  p.cosmetics.push(id)
  p.bonus = id
}
