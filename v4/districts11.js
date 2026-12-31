import { remaining, tick, capacity, supplies, darkCost } from './travel76.js'
import { grow } from './khaatys.js'

// The two branches share one key, then converge. Exploring never spends time
// until the player accepts the printed price. Completed rooms remain readable.
export const places = {
  home: {
    title: 'Les feux du guet',
    guide: 'Iria · Sentinelle',
    model: 'guardian',
    rooms: [
      [
        'Porte basse',
        'Lise descendait à la rivière quand les douze coups sonnaient. Hier elle m’a laissé sa dernière pièce de cuivre.',
        'Prendre la pièce',
        { copper: 1 },
      ],
      [
        'Four communal',
        'On cuisait pour les disparus. Ils ne revenaient jamais. Si tu rallumes le four, on pourra nourrir les gens du guet.',
        'Partager la fournée',
        { food: 1, guards: 1 },
      ],
      [
        'Quai des teinturiers',
        'La même fumée monte du quai. Les passeurs brûlent leurs registres. Va chercher le nom de ta sœur avant que le vent tourne.',
        'Sauver le registre',
        { ink: 1 },
      ],
      [
        'Beffroi',
        'Regarde en bas. Les gens ont accroché des bols aux portes pour compter les absents. Chez toi, il y en a deux.',
        'Recevoir la solde',
        { gold: 4 },
      ],
    ],
  },
  east: {
    title: 'Le quartier des soufflets',
    guide: 'Kel · Apprenti',
    model: 'goblin',
    rooms: [
      [
        'Halle du sel',
        'On a reçu une commande de clous pour huit chaînes. Huit ! Sur le bon, la signature change à chaque lecture.',
        'Défaire le premier colis',
        { copper: 1 },
      ],
      [
        'Corderie',
        'Ces cordes ont retenu les toits pendant la dernière crue. J’ai promis aux rôdeurs de les leur rapporter.',
        'Aider les rôdeurs',
        { woods: 1, copper: 2 },
      ],
      [
        'Fonderie',
        'Les maîtres vendent nos chutes au poids de l’or. Tu veux apprendre à travailler les tiennes ?',
        'Étudier la gravure',
        { etch: 1 },
      ],
      [
        'Bassin des trempes',
        'Trempe tes mains. Dans le reflet, là, quelqu’un tire la chaîne depuis l’autre côté du ciel.',
        'Prendre le salaire',
        { gold: 5 },
      ],
    ],
  },
  tomb: {
    title: 'Les rois sans visage',
    guide: 'Syr · Fossoyeur',
    model: 'skeleton',
    enemy: 'Morne',
    rooms: [
      [
        'Ossuaire',
        'Chaque fois que Morne reprend vie, un visage s’efface sur le mur. Il reste un seul cierge. Où le porteras-tu ?',
        'Prendre le cierge',
        {},
      ],
      [
        'Chapelle des noms',
        'Lis ces noms à voix haute. Tant qu’un vivant se souvient d’eux, Morne ne pourra plus se nourrir de ton sang.',
        'Sceller le reliquaire',
        { silence: 'Morne ne vole plus de PV' },
      ],
      [
        'Chambre des offrandes',
        'La cire ouvre le sceau de la cassette. Si tu la verses ici, tu ne pourras plus allumer le reliquaire.',
        'Ouvrir la cassette',
        { gold: 9, copper: 1 },
      ],
      [
        'Galerie du roi',
        'Ton nom est gravé au revers de la couronne. Le métal est encore chaud. Quelqu’un vient de quitter cette salle.',
        'Détacher la couronne',
        { copper: 1 },
      ],
    ],
  },
  bell: {
    title: 'Sous la nef',
    guide: 'Vaël · Veilleuse',
    model: 'nox',
    enemy: 'Nérée',
    rooms: [
      [
        'Vestibule noyé',
        'À marée basse, la cloche sonne sous nos pieds. La dernière fois elle a prononcé mon nom. Prends cette cheville de fer.',
        'Prendre la cheville',
        {},
      ],
      [
        'Écluse',
        'Bloque le treuil. Sans le courant, Nérée ne pourra plus changer de siège après chaque tour.',
        'Enrayer le treuil',
        { silence: 'Nérée perd son déplacement horaire' },
      ],
      [
        'Soute des bateliers',
        'La cheville peut aussi forcer cette serrure. Tu vois ce petit soleil gravé ? C’était la marque des graveurs du quai.',
        'Forcer la serrure',
        { etch: 1, gold: 5 },
      ],
      [
        'Crypte de sel',
        'Derrière les cordes pend un manteau bleu. L’ourlet porte deux initiales brodées à l’envers. Tu reconnais tes points maladroits.',
        'Fouiller la doublure',
        { copper: 2 },
      ],
    ],
  },
}
export function local(w) {
  const key = w.cells[w.pos]?.site?.key
  if (!w.saga || w.surface || w.fight || w.run || !Object.hasOwn(places, key))
    return
  const place = places[key],
    path = w.saga.walks?.[key] || []
  return { key, ...place, path }
}
export function offer(w, i) {
  const loc = local(w)
  if (!loc || !Number.isInteger(i) || !loc.rooms[i]) return
  const { key, path, rooms } = loc
  const [name, line, label, prize] = rooms[i]
  const visited = path.includes(i)
  const branch = i === 1 || i === 2
  const hours = i === 0 ? 0 : 1
  const locked = visited
    ? 'Terminé'
    : !path.length && i
      ? 'Commencer à l’entrée'
      : branch && path.length > 1
        ? 'Autre voie choisie'
        : i === 3 && path.length < 2
          ? 'Choisir une voie'
          : prize.silence && w.saga.wins[key]
            ? 'Gardien déjà vaincu'
            : remaining(w) < hours
              ? 'Revenez après une halte'
              : prize.food && supplies(w) >= capacity(w)
                ? 'Sac de provisions plein'
                : ''
  const names = {
    copper: 'cuivre',
    food: 'provision',
    guards: 'Guet',
    woods: 'Rôdeurs',
    gold: 'or',
    ink: 'amélioration de sort gratuite',
    etch: 'gravure gratuite',
  }
  const gain = Object.entries(prize)
    .map(([k, v]) => (k === 'silence' ? v : '+' + v + ' ' + names[k]))
    .join(' · ')
  return {
    name,
    line,
    label,
    prize,
    visited,
    locked,
    hours,
    branch,
    gain,
    night: w.overtime ? darkCost(w, hours) : 0,
  }
}
export function accept(w, i) {
  const o = offer(w, i)
  if (!o || o.locked) return false
  const { key, path } = local(w)
  const k = w.k97
  if (o.hours) tick(w, o.hours, false)
  for (const [a, n] of Object.entries(o.prize)) {
    if (a === 'food') w.food = supplies(w) + n
    else if (a === 'ink') k.freeInk = (k.freeInk || 0) + n
    else if (a === 'etch') k.freeEtch = (k.freeEtch || 0) + n
    else if (a === 'copper') k.copper += n
    else if (a !== 'silence') w[a] = (w[a] || 0) + n
  }
  w.saga.walks ??= {}
  w.saga.walks[key] = [...path, i]
  if (i === 3) grow(w, 'walk11-' + key, 10)
  return true
}
export function silenced(w, name) {
  return Object.entries(places).some(
    ([key, p]) => p.enemy === name && w.saga?.walks?.[key]?.includes(1),
  )
}
