// Display advice derived from the same commands as the card engine.
export function tactic(c) {
  const ops = c.ops.map((op) => op.split(':')[0])
  const has = (...keys) => keys.some((key) => ops.includes(key))
  const engraves = (value) => c.ops.some((op) => op.endsWith(':' + value))
  if (has('delay'))
    return ['Report', 'Gagnez un tour de préparation sans changer le tirage.']
  if (has('cancel'))
    return [
      'Annulation',
      'Jouez au tour annoncé pour annuler l’événement. La règle du plateau reste active.',
    ]
  if (has('breach'))
    return [
      'Anti-garde',
      'Visez celui qui reçoit le bouclier, même si son allié le crée.',
    ]
  if (engraves('Vide'))
    return [
      'Silence',
      'Neutralisez une attaque sans déplacer votre propre action.',
    ]
  if (has('rewind'))
    return ['Retour', 'Frappez sur le cran voisin avant le retour de la roue.']
  if (has('steal'))
    return ['Échange', 'Prenez un bon glyphe en cédant un mauvais.']
  if (has('swap', 'cycle', 'mirror'))
    return [
      'Permutation',
      'Changez les positions sans faire tourner toute la couronne.',
    ]
  if (has('spin'))
    return [
      'Rotation',
      'Comparez les trois intentions avant de verrouiller ce cran.',
    ]
  if (has('wet', 'bothWet', 'Foudre') || engraves('Foudre'))
    return [
      'Décharge',
      'Foudre sur une cible mouillée ajoute 6 dégâts et peut toucher son allié.',
    ]
  if (has('ice', 'bothIce', 'frozen') || engraves('Glace'))
    return ['Fracture', 'Le Marteau brise le gel et ajoute 7 dégâts.']
  if (has('shatter', 'drainShield'))
    return [
      'Dissipation',
      'Cherchez un ennemi dont le bouclier est déjà actif.',
    ]
  if (has('dry', 'dose', 'Soin') || engraves('Soin'))
    return ['Réserve', 'Un soin sans dose rend 0 PV. Vérifiez les réserves.']
  if (has('allWeak', 'weak'))
    return [
      'Faiblesse',
      'Limitez les dégâts quand vous ne pouvez pas détourner une attaque.',
    ]
  if (has('Bouclier', 'Terre') || engraves('Bouclier') || engraves('Terre'))
    return ['Défense', 'Terre ajoute 5 points au Bouclier.']
  if (has('ward'))
    return ['Parade', 'Absorbez des dégâts sans sacrifier votre attaque.']
  if (has('armored'))
    return ['Assaut', 'Profitez du bouclier adverse avant sa disparition.']
  if (has('damp'))
    return [
      'Assaut',
      'Mouillez la cible au tour précédent avec une attaque d’Eau.',
    ]
  if (has('empty', 'rage'))
    return [
      'Survie',
      'Vérifiez vos PV et vos doses en maintenant votre intention.',
    ]
  if (has('curse'))
    return ['Répit', 'Réduisez les pertes de PV en fin de tour.']
  if (has('finish')) return ['Exécution', 'Éliminez la cible avant sa riposte.']
  if (has('reset'))
    return ['Relance', 'Réutilisez votre arme sans pénalité de répétition.']
  if (engraves('Zone'))
    return ['Zone', 'Touchez les deux adversaires avec une attaque.']
  if (engraves('Écho'))
    return ['Écho', 'Une action répétée avec Écho gagne 8 de puissance.']
  if (engraves('Double'))
    return [
      'Double',
      'Gagnez la moitié de la puissance de base, arrondie en dessous.',
    ]
  if (engraves('Feu')) return ['Brûlure', 'Une attaque de Feu ajoute 2 dégâts.']
  if (has('etch', 'hero'))
    return [
      'Gravure',
      'Une gravure reste sur la roue et peut passer à un adversaire.',
    ]
  return ['Renfort', 'Alignez le glyphe requis avant de dépenser vos PA.']
}
