import { grow } from './khaatys.js'
import { gift } from './journey98.js'
import { tick, remaining, supplies, capacity } from './travel76.js'
import { order } from './company90.js'
import { territory } from './territory10.js'
const site = (w, key) => w.cells.find((c) => c.site?.key === key)
export function beginSaga(w) {
  w.saga = { wins: {}, choices: {}, route: null }
  return w
}
export function proofs(w) {
  const b = w.saga.wins
  return [!!b.tomb, !!(b.mine || b.bell), !!(b.ice || b.arches)]
}
export function witnesses(w) {
  const { wins: b, choices: a } = w.saga
  return [a.nave === 1 || !!(b.mine && b.bell), a.wind === 1, a.sisters === 1]
}
export const count10 = (xs) => xs.filter(Boolean).length
export const rescue = (w) =>
  w.saga.choices.south === 1 && count10(witnesses(w)) >= 2
export const guardians = {
  tomb: ['Morne', 'skeleton', 3, 29, 0, 18],
  mine: ['Vulcain', 'goblin', 3, 36, 1, 2],
  bell: ['Nérée', 'skeleton', 3, 35, 2, 19],
  ice: ['Bront', 'skeleton', 4, 43, 3, 9],
  arches: ['Orion', 'goblin', 4, 42, 4, 16],
  king: ['Horloger', 'skeleton', 4, 45, 5, 20],
}
export function challenger(w, key) {
  if (!w.saga || !guardians[key]) return null
  if (w.saga.wins[key])
    return key === 'king'
      ? ['Janus', 'boss', 4, w.saga.choices.sisters === 2 ? 69 : 75, 5, 4]
      : null
  const enemy = guardians[key].slice()
  if (key === 'mine' && w.saga.choices.east === 1) enemy[3] -= 6
  return enemy
}
export function lock10(w, key) {
  if (!w.saga) return ''
  const [first, second, third] = proofs(w)
  if (key === 'king' && !third)
    return 'Cadran fermé · ' + count10(proofs(w)) + '/3 preuves'
  if (['ice', 'arches'].includes(key) && !second)
    return 'Rapporter le Contrat des Forges ou du Temple'
  if (['mine', 'bell'].includes(key) && !first)
    return 'Obtenir le témoignage de Morne au Caveau'
  if (key === 'tomb' && !w.saga.wins.raven) return 'Libérer la Tour du Corbeau'
  return ''
}
export const chapters = {
  raven: [
    'Le nom gratté',
    'Un creux traverse la page du registre. Tu frottes le papier au charbon. Sous le nom de Lise apparaît une digue, puis la signature du fossoyeur du Caveau des rois.',
  ],
  tomb: [
    'Le Témoin',
    '« J’ai effacé mon nom le premier. Il fallait bien quelqu’un pour tenir compagnie aux oubliés. » Morne te confie sa bague. Lise a signé un contrat. Trouve sa matrice aux Forges ou écoute le serment au Temple.',
  ],
  mine: [
    'Le fer se souvient',
    'Dans la matrice de Vulcain, les lettres se lisent à rebours. « Je retiendrai la dernière heure tant que la digue ne tiendra pas. » Au bas du contrat, deux pépins de poire imprimés dans le cuivre.',
  ],
  bell: [
    'Le serment des bateliers',
    'Nérée te rend une minute de silence. Dans le creux de la cloche, Lise prononce son serment. Chaque nuit qu’elle sauve coûte un souvenir à ceux qui l’aiment.',
  ],
  ice: [
    'Le plan du Passage',
    'Sous la glace de Bront, un plan de la vanne. Les maisons du quartier bas ont servi de contrepoids. La ville pourrait être sauvée si quelqu’un ouvrait le canal du sud.',
  ],
  arches: [
    'La carte du ciel',
    'Orion éteint les étoiles une à une. Il reste les lumières des maisons menacées. Leur reflet trace une voie pour la crue, du guet du sud à la rivière.',
  ],
  king: [
    'Les huit chaînes',
    'L’Horloger lâche son marteau. Au-delà des chaînes, Lise retient de ses deux mains la dernière dent du Cadran. Janus te tend son masque. « Que vaut un seul nom face à une ville entière ? »',
  ],
}
export function won10(w, battle) {
  const key = battle.site
  if (!w.saga || !chapters[key] || battle.type === 'boss' || w.saga.wins[key])
    return ''
  const b = w.saga.wins,
    prior = count10(proofs(w))
  b[key] = true
  if (key === 'king') site(w, key).site.done = false
  const award = count10(proofs(w)) > prior
  grow(w, 'chapter' + key, award ? 30 : 20)
  if ((key === 'mine' && b.bell) || (key === 'bell' && b.mine)) {
    w.k97.copper += 2
    w.gold += 4
  }
  return (
    chapters[key][0] +
    ' · ' +
    count10(proofs(w)) +
    '/3 preuves' +
    (!award && ['mine', 'bell'].includes(key)
      ? ' · +2 cuivre et 4 or · familles du Temple entendues'
      : '')
  )
}
export function pursuit(w) {
  const b = w.saga.wins
  if (!w.tale && !b.raven && !site(w, 'cache').site.done)
    return [['home', 'Le bol de trop', 'Parler à Maëlle']]
  if (!b.raven) return []
  if (!b.tomb) return [['tomb', 'Le poids d’un nom', 'Trouver Morne au Caveau']]
  if (!b.mine && !b.bell)
    return [
      ['mine', 'Le Contrat · Forges', 'Lire la matrice de Vulcain'],
      ['bell', 'Le Contrat · Temple', 'Écouter le serment de Nérée'],
    ]
  if (!b.ice && !b.arches)
    return [
      ['ice', 'Le Passage · Givre', 'Retrouver les plans de Bront'],
      ['arches', 'Le Passage · Observatoire', 'Lire les relevés d’Orion'],
    ]
  return [
    [
      'king',
      b.king ? 'La dernière heure' : 'Les huit chaînes',
      b.king ? 'Affronter Janus' : 'Vaincre l’Horloger',
    ],
  ]
}
export function tasks10(w) {
  const list = pursuit(w)
  if (!list.length) return []
  if (w.saga.route === list[1]?.[0]) list.reverse()
  return list.map(([key, title, text]) => ({
    main10: true,
    title,
    text,
    goal: site(w, key).id,
    done: false,
  }))
}
export function route10(w, id) {
  if (
    w.saga &&
    !w.surface &&
    pursuit(w).some(([key]) => site(w, key).id === id)
  )
    w.saga.route = w.cells[id].site.key
}
// Each option carries the price, the visible outcome and the one-time change.
const hour = (n) => ({ hours: n })
export const stories = [
  [
    'mill',
    0,
    'Maëlle',
    'Les bols vides',
    '« Cette soupe, je la porte à qui ? Chaque matin on me rend un bol vide. Cette fois je veux voir qui mange. »',
    [
      'Avertir le guet',
      'Retire la patrouille la plus proche',
      { patrol: true },
    ],
    ['Nourrir les exilés', 'Recevoir 2 provisions', { food: 2 }],
  ],
  [
    'ore',
    1,
    'Tessa',
    'Le pont de mâchefer',
    '« Je peux couler une passerelle avec tes chutes de cuivre. Ou je te montre comment les ouvriers traversent sans pont. »',
    [
      'Couler la passerelle',
      '2 cuivre · passage instantané vers les Arches',
      { copper: -2, link: 'arches' },
    ],
    [
      'Apprendre le détour',
      'Révéler les environs des Arches',
      { reveal: 'arches' },
    ],
  ],
  [
    'fire',
    1,
    'Orme',
    'La lame sous la cendre',
    'Le moule est encore chaud. Sur son manche, le nom de chaque ouvrier qui a perdu une main dans la halle.',
    ['Rendre le moule aux ouvriers', 'Deux gravures gratuites', { etch: 2 }],
    ['Le porter à Orme', 'Réduction de 10 or sur le Fanal', { fanal: true }],
  ],
  [
    'east',
    1,
    'Olin',
    'Le dernier quart',
    '« La soupape ne tiendra pas. Si on ouvre, la vapeur va noyer la boutique. Si on ferme, les petits restent dans la halle. »',
    [
      'Ouvrir les portes',
      'Sauver les apprentis · Vulcain perd 6 PV maximum',
      { foe: 'mine' },
    ],
    ['Protéger la boutique', 'Recevoir 12 or', { gold: 12 }],
  ],
  [
    'boat',
    2,
    'Ysée',
    'Les cartes de peau',
    '« Le vieux passeur dessinait ses canaux sur sa peau. Sa fille en a gardé le calque. »',
    [
      'Rendre le calque',
      'Traversée instantanée vers la Flèche du nord',
      { link: 'spire' },
    ],
    [
      'Copier les amers',
      'Révéler tous les coffres du Temple',
      { caches: true },
    ],
  ],
  [
    'nave',
    2,
    'Nox',
    'La voix dans la vase',
    'La vase parle avec la voix de trois noyés. Un marchand te tend un flacon. Derrière lui, trois familles attendent.',
    ['Écouter les trois voix', '2 h · témoignage du Temple', hour(2)],
    ['Vendre les échos', 'Rune Marée de rang I', { stone: 2 }],
  ],
  [
    'jetty',
    2,
    'Le passeur',
    'Une place de trop',
    '« Ma barque est pleine. L’un des deux doit rester sur la rive. Tu l’annonceras toi-même. »',
    [
      'Embarquer la malade',
      'Abri pour le quartier du port · +2 provisions',
      { food: 2 },
    ],
    ['Embarquer le marchand', 'Recevoir 10 or', { gold: 10 }],
  ],
  [
    'spire',
    3,
    'Ivar',
    'Les feux du col',
    'Le dernier fagot a pris la neige. Ivar ouvre son sac de farine et te demande de quoi nourrir les marcheurs.',
    [
      'Partager ta ration',
      '1 provision · refuge des pèlerins · +8 or',
      { food: -1, gold: 8 },
    ],
    [
      'Guider la colonne',
      '2 h · révéler les environs de Bront',
      { ...hour(2), reveal: 'ice' },
    ],
  ],
  [
    'white',
    3,
    'Ysée',
    'La piste en double',
    'Deux files de pas identiques filent à travers le col. L’une descend vers le loup. L’autre remonte vers son chasseur.',
    ['Suivre le loup', 'Trouver un arc de la lisière', { item: 24 }],
    [
      'Remonter la piste',
      'Retirer la patrouille la plus proche',
      { patrol: true },
    ],
  ],
  [
    'wind',
    3,
    'La novice',
    'La cloche fendue',
    '« Nous avons entendu les premières fissures avant la crue. Si cette cloche sonne encore, je dirai ce que je sais. »',
    ['Réparer le battant', '1 cuivre · témoignage du Givre', { copper: -1 }],
    ['Démonter le battant', 'Rune Faille de rang I', { stone: 5 }],
  ],
  [
    'sisters',
    4,
    'La libraire',
    'Les noms en marge',
    'Les noms des habitants du quartier bas sont inscrits en marge, aussi petits que des pattes de mouche.',
    ['Recopier les noms', '2 h · témoignage de la libraire', hour(2)],
    ['Prendre le feuillet', 'Janus perd 6 PV maximum', { foe: 'king' }],
  ],
  [
    'ash',
    4,
    'Nox',
    'Trois nuits sans lune',
    'Les fièvres ont gagné le jardin. On entend un froissement de draps, puis un second qui ne vient d’aucun lit.',
    ['Couvrir les malades', '1 provision · refuge du jardin', { food: -1 }],
    ['Suivre le spectre', 'Rune Nuit de rang I', { stone: 9 }],
  ],
  [
    'marsh',
    4,
    'Le verrier',
    'Le prix du ciel',
    'Il tend une lentille noire à la lumière du jour. Une ville minuscule s’agite dans le verre.',
    ['Laisser la lentille', 'Une amélioration de sort gratuite', { ink: 1 }],
    ['Observer le Cadran', 'Révéler les environs de Janus', { reveal: 'king' }],
  ],
  [
    'south',
    5,
    'Orme',
    'La vanne des pauvres',
    'Une chaîne tient la vanne fermée. Le conseil de la ville a payé pour qu’elle le reste.',
    [
      'Réparer et ouvrir',
      '2 cuivre · condition de la troisième fin',
      { copper: -2 },
    ],
    [
      'Vendre la clé au conseil',
      '18 or · ferme la troisième fin',
      { gold: 18 },
    ],
  ],
  [
    'stakes',
    5,
    'Maëlle',
    'Une relève impossible',
    '« Ils sont six à tenir les quais depuis trois nuits. Il suffit que deux puissent rentrer pour que les autres tiennent. »',
    [
      'Escorter les gardes',
      '3 h · retire la patrouille la plus proche',
      { hours: 3, patrol: true },
    ],
    ['Prendre la relève', 'Perdre 4 PV · 2 cuivre', { hp: 4, copper: 2 }],
  ],
  [
    'glass',
    5,
    'L’enfant',
    'Le dernier cerf-volant',
    '« Si je lâche la bobine, il va voir la mer. Mais il ne saura jamais rentrer. »',
    [
      'Rendre la bobine',
      'Apprendre son nom · protéger les quais',
      { child: true },
    ],
    ['Récupérer le fil', 'Recevoir 2 cuivre', { copper: 2 }],
  ],
]
export function available(w, key) {
  if (!w.saga || w.surface || w.fight || w.run || w.saga.choices[key]) return
  const row = stories.find((r) => r[0] === key)
  if (!row) return
  if (row[1] === 5 && !proofs(w)[2]) return
  if (row[1] !== 0 && !w.saga.wins.raven) return
  return row
}
function costOK(w, o) {
  return (
    remaining(w) >= (o.hours || 0) &&
    w.hp > (o.hp || 0) &&
    w.k97.copper + (o.copper || 0) >= 0 &&
    supplies(w) + (o.food || 0) >= 0 &&
    (!o.patrol || w.enemies.length) &&
    (!o.fanal || !w.bag.includes(28)) &&
    (o.stone == null || w.k97.gems.filter((g) => !g.on).length < 6)
  )
}
export function choose10(w, key, n, give) {
  const row = available(w, key)
  if (!row || w.cells[w.pos].site?.key !== key || ![1, 2].includes(n)) return ''
  const [label, , o] = row[4 + n]
  if (!costOK(w, o)) return ''
  const k = w.k97
  w.saga.choices[key] = n
  if (o.hours) tick(w, o.hours, false)
  w.hp -= o.hp || 0
  k.copper += o.copper || 0
  w.gold += o.gold || 0
  if (o.food) w.food = Math.min(capacity(w), supplies(w) + o.food)
  if (o.ink) k.freeInk = (k.freeInk || 0) + o.ink
  if (o.etch) k.freeEtch = (k.freeEtch || 0) + o.etch
  if (o.item != null) give(w, o.item)
  if (o.stone != null) {
    gift(w, o.stone, 'story' + key)
    k.gems.at(-1).rank = 1
  }
  if (o.patrol) {
    const c = w.cells[w.pos]
    const distance = (u) => {
      const dq = c.q - w.cells[u.pos].q,
        dr = c.r - w.cells[u.pos].r
      return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr))
    }
    const u = [...w.enemies].sort((a, b) => distance(a) - distance(b))[0]
    w.enemies = w.enemies.filter((x) => x.id !== u.id)
  }
  if (o.reveal)
    for (const c of w.cells) {
      const t = site(w, o.reveal)
      if (
        Math.max(
          Math.abs(c.q - t.q),
          Math.abs(c.r - t.r),
          Math.abs(c.q + c.r - t.q - t.r),
        ) <= 3 &&
        !w.seen.includes(c.id)
      )
        w.seen.push(c.id)
    }
  if (o.caches)
    for (const c of w.cells)
      if (
        c.site?.kind === 'chest' &&
        territory(w, c) === 2 &&
        !w.seen.includes(c.id)
      )
        w.seen.push(c.id)
  grow(w, 'story10' + key, 15)
  return label + ' · +15 XP'
}
export function options10(w, key) {
  if (!w.saga || w.surface) return []
  const row = available(w, key)
  const list = row ? [{ id: 'scene10', label: row[3] + ' · ' + row[2] }] : []
  for (const r of stories) {
    const o = r[4 + w.saga.choices[r[0]]]?.[2]
    if (!o?.link || ![r[0], o.link].includes(key)) continue
    const dest = site(w, key === r[0] ? o.link : r[0])
    list.push({
      id: 'link10-' + dest.id,
      label: 'Raccourci · ' + dest.site.name,
    })
  }
  return list
}
export function travel10(w, id) {
  const key = w.cells[w.pos].site?.key
  if (
    !w.saga ||
    w.run ||
    w.fight ||
    !options10(w, key).some((a) => a.id === id) ||
    !id.startsWith('link10-')
  )
    return ''
  const dest = +id.slice(7)
  if (w.enemies.some((e) => e.pos === dest))
    return 'Sortie occupée par une patrouille.'
  w.pos = dest
  return 'Passage · ' + w.cells[dest].site.name
}
export function storyStart(w) {
  if (w.saga && !w.partner90) order(w, 'maelle', 'take')
}
export const optionsFor = (w, row) =>
  row.slice(5).map(([label, desc, o], i) => ({
    label,
    desc,
    disabled: !costOK(w, o),
    n: i + 1,
  }))
