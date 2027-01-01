import {
  remaining,
  capacity,
  supplies,
  tick,
  darkCost,
  land,
  engagement,
} from './travel76.js'
import { grow } from './khaatys.js'

// Stable IDs are written to the save. All costs and outcomes are derived from
// these records, including the text shown before accepting.
const fight = (name, level, type = 'skeleton') => ({
  fight: { name, level, type },
})
const task = (site, name, prize) => ({ task: { site, name, prize } })
export const tales = {
  caravan: [
    'La caravane éventrée',
    'Un voleur découpe la bâche. Sous les roues, la conductrice retient son souffle.',
    1,
    ['Défendre le convoi', fight('Pilleur de convois', 2, 'goblin')],
    ['Acheter sa liberté', { gold: -3, guards: 2 }],
  ],
  stag: [
    'Le cerf de verre',
    'Dans ses bois pend une clochette. À chaque pas, une route apparaît sur sa peau.',
    0,
    ['Suivre le cerf', { h: 1, sight: 5 }],
    [
      'Décrocher la clochette',
      task('wind', 'Rapporter la clochette à l’Autel des vents', {
        etch: 1,
        copper: 2,
      }),
    ],
  ],
  ashes: [
    'Les cendres tièdes',
    'Un lit vient d’être abandonné. Une marmite de fèves tient encore sur les braises.',
    0,
    ['Faire provision', { food: 1 }],
    ['Dormir près du feu', { h: 2, heal: 9 }],
  ],
  knight: [
    'Le chevalier sans écu',
    '« Si je tombe, j’aurai enfin une bonne raison de rentrer. » Il salue, lame contre le front.',
    5,
    ['Accepter le duel', fight('Chevalier sans écu', 3)],
    ['Échanger quelques passes', { h: 1, xp: 12 }],
  ],
  trader: [
    'La colporteuse de nuit',
    'Des éclats de lumière grouillent dans sa boîte. Elle accepte aussi les paiements en nature.',
    4,
    ['Acheter une gravure', { gold: -4, etch: 1 }],
    ['Troquer du pain', { food: -1, copper: 2 }],
  ],
  thunder: [
    'L’orage bleu',
    'La foudre reste prisonnière des fils de cuivre. Le métal vibre entre tes doigts.',
    4,
    ['Dérouler le fil', { hp: -3, copper: 3 }],
    ['Relever les impacts', { h: 1, sight: 4 }],
  ],
  mimic: [
    'Le coffre qui respire',
    'Au rythme de ta respiration, le couvercle se soulève. Puis tu retiens ton souffle. Lui aussi.',
    5,
    ['Tenter de l’ouvrir', fight('Dévoreur de clés', 2, 'goblin')],
    ['Démonter la serrure', { h: 1, copper: 2 }],
  ],
  beast: [
    'La bête aux neuf yeux',
    'Neuf reflets flottent dans le noir. À tes pieds, une piste mène à la Fontaine du cerf.',
    3,
    [
      'Relever la piste',
      task('deer', 'Suivre la bête à la Fontaine du cerf', { ink: 1, gold: 5 }),
    ],
    ['Vendre la trace aux chasseurs', { gold: 4 }],
  ],
  letter: [
    'Une lettre sans encre',
    'La feuille est blanche. En la pliant, tu entends la voix de Lise demander à rentrer.',
    0,
    [
      'La porter chez toi',
      task('home', 'Lire la lettre au foyer de Brumelande', { ink: 1, xp: 10 }),
    ],
    ['Découdre le filigrane', { copper: 1 }],
  ],
  ferry: [
    'Le passeur à sec',
    'Il rame dans la terre. « Avant, il y avait de l’eau jusqu’ici. » Une carte dépasse de sa poche.',
    2,
    ['Payer le passage', { gold: -2, sight: 5 }],
    ['Réparer sa rame', { h: 1, woods: 1, gold: 2 }],
  ],
  kiln: [
    'Le four ambulant',
    'Deux apprentis poussent un four sur des roues de fonte. Ils cherchent un bras pour le soufflet.',
    1,
    ['Actionner le soufflet', { h: 2, etch: 1 }],
    ['Vendre le cuivre', { copper: -1, gold: 4 }],
  ],
  bones: [
    'La procession muette',
    'Un squelette porte une lanterne éteinte. Les autres avancent au son de ses dents.',
    5,
    ['Défier le porteur', fight('Porte-lanterne', 2)],
    ['Suivre de loin', { h: 1, sight: 4, xp: 4 }],
  ],
  frost: [
    'Le pain de glace',
    'Sous le givre, des baies d’été. Un enfant dessine un soleil dans la buée.',
    3,
    ['Dégeler le panier', { h: 1, food: 2 }],
    ['Partager un repas', { food: -1, heal: 7 }],
  ],
  hive: [
    'Les abeilles de cuivre',
    'Le bourdonnement s’arrête quand tu prononces ton nom. Une goutte de miel tombe sur ton gant.',
    0,
    ['Cueillir le miel', { heal: 4 }],
    ['Extraire la cire', { h: 1, gold: 5 }],
  ],
  stars: [
    'Le ciel à l’envers',
    'Un miroir reflète les étoiles en plein jour. L’une d’elles semble suivre tes pas.',
    4,
    ['Cartographier les reflets', { h: 1, sight: 5 }],
    ['Tailler un prisme', { copper: -2, ink: 1 }],
  ],
  bell: [
    'La cloche dans la vase',
    'Un plongeur remonte sans voix. Sa corde tressaute encore.',
    2,
    ['Tirer sur la corde', { hp: -2, gold: 6 }],
    ['Soigner le plongeur', { food: -1, guards: 1, xp: 6 }],
  ],
  raven: [
    'Le corbeau blanc',
    'Son bec tient le sceau du guet. Il ne te quitte pas des yeux.',
    0,
    ['L’appâter', { food: -1, guards: 2 }],
    ['Repérer son nid', { h: 1, copper: 1, sight: 3 }],
  ],
  mask: [
    'Les masques de Janus',
    'Le comédien porte ton visage. Derrière son masque, un autre masque.',
    5,
    ['Acheter son silence', { gold: -3, sight: 5 }],
    ['Monter sur scène', { h: 1, gold: 3, xp: 4 }],
  ],
  orchard: [
    'Le dernier poirier',
    'Deux fruits pendent à la même tige. Ils sentent la cuisine de Brumelande.',
    0,
    ['Garder une poire', { food: 1 }],
    ['Planter les pépins', { h: 1, woods: 2 }],
  ],
  forge: [
    'Des braises sous la peau',
    'Une forgeronne trace une ligne rouge sur une dalle. Elle te tend son burin.',
    1,
    ['Graver à main nue', { hp: -4, etch: 1 }],
    ['Acheter le burin', { gold: -2, copper: 2 }],
  ],
  toll: [
    'Le péage des ombres',
    'Le guet réclame une pièce pour toi et deux pour ton ombre.',
    5,
    ['Démasquer le faux garde', fight('Faux péager', 1)],
    ['Le dénoncer', { h: 1, guards: 2 }],
  ],
  salt: [
    'La grève blanche',
    'Sur les pierres, le sel a gardé l’empreinte des derniers bateliers.',
    2,
    ['Conserver des vivres', { h: 1, food: 1, xp: 3 }],
    ['Vendre le sel', { gold: 2 }],
  ],
  wolf: [
    'Une patte au piège',
    'Le loup ne grogne plus. La mâchoire du piège menace de céder.',
    3,
    ['Écarter les mâchoires', { hp: -2, woods: 2 }],
    ['Utiliser une cale', { copper: -1, woods: 1, xp: 8 }],
  ],
  glass: [
    'La verrière tombée',
    'Les vitraux colorent le sol. Une carte se dessine en rouge et or.',
    4,
    ['Assembler les morceaux', { h: 2, ink: 1 }],
    ['Ramasser le plomb', { copper: 1 }],
  ],
  spring: [
    'La source des oubliés',
    'La première gorgée te rappelle un prénom. La seconde pourrait te le reprendre.',
    2,
    ['Boire', { heal: 5 }],
    ['Remplir une outre', { food: 1 }],
  ],
  deserter: [
    'Le déserteur',
    'Un homme cache une cotte de mailles dans un sac de farine. Il te demande le chemin des bois.',
    1,
    ['Dissimuler ses traces', { h: 1, woods: 1, gold: 3 }],
    ['Racheter les mailles', { gold: -3, copper: 3 }],
  ],
  snow: [
    'Les balises bleues',
    'La dernière balise est couchée. Plus loin, une corde disparaît dans la brume.',
    3,
    ['Remettre les balises', { h: 1, guards: 1, sight: 4 }],
    ['Vendre la corde', { gold: 3 }],
  ],
  wheel: [
    'La roue ensevelie',
    'Une moitié d’Astrolabe affleure entre deux pierres. Elle tourne à rebours.',
    1,
    ['Déterrer son axe', { h: 1, copper: 2 }],
    ['Copier ses signes', { gold: -3, ink: 1 }],
  ],
  mirror: [
    'Le reflet en retard',
    'Ton reflet garde la main levée. Il montre une silhouette derrière toi.',
    4,
    ['Te retourner', fight('Reflet affamé', 3, 'goblin')],
    ['Briser le miroir', { hp: -2, ink: 1 }],
  ],
  flute: [
    'La flûte des cimes',
    'Le musicien connaît la chanson de Lise. Il s’interrompt avant la dernière mesure.',
    3,
    ['Apprendre la fin', { h: 1, xp: 10 }],
    ['Partager ta ration', { food: -1, heal: 5, woods: 1 }],
  ],
}
export const paths = Object.keys(tales)
const names = {
  gold: 'or',
  hp: 'PV',
  food: 'provision',
  copper: 'cuivre',
  guards: 'Guet',
  woods: 'Rôdeurs',
  xp: 'XP',
  ink: 'amélioration de sort gratuite',
  etch: 'gravure gratuite',
}
export function effects(o) {
  return Object.entries(o)
    .map(([k, v]) => {
      if (k === 'h') return v + ' h'
      if (k === 'fight')
        return (
          v.name +
          ' · ' +
          (11 + v.level * 5) +
          ' PV · 1 h · victoire +' +
          (5 + 3 * v.level) +
          ' or'
        )
      if (k === 'task') return v.name + ' · à l’arrivée ' + effects(v.prize)
      if (k === 'sight') return 'Vue à ' + v + ' cases'
      if (k === 'heal') return 'Soin jusqu’à ' + v + ' PV'
      return (
        (v > 0 ? '+' : '') +
        v +
        ' ' +
        names[k] +
        (k === 'food' && Math.abs(v) > 1 ? 's' : '')
      )
    })
    .join(' · ')
}
function reward(w, o, id, max) {
  for (const [k, v] of Object.entries(o)) {
    if (k === 'heal') w.hp = Math.min(max, w.hp + v)
    else if (k === 'food') w.food = supplies(w) + v
    else if (k === 'xp') grow(w, 'chemin-' + id, v)
    else if (k === 'copper') w.k97.copper += v
    else if (k === 'ink' || k === 'etch') {
      const field = k === 'ink' ? 'freeInk' : 'freeEtch'
      w.k97[field] = (w.k97[field] || 0) + v
    } else if (names[k]) w[k] = (w[k] || 0) + v
  }
}
export const errand = (id) =>
  tales[id].slice(3).find((row) => row[1].task)[1].task
export function reach(w, max) {
  if (!w.saga || w.surface || w.fight) return ''
  const r = (w.road12 ??= { done: [], jobs: [], log: [], distance: 0 })
  const key = w.cells[w.pos].site?.key
  let msg = ''
  r.jobs = r.jobs.filter((id) => {
    const t = errand(id)
    if (t.site !== key) return true
    reward(w, t.prize, id, max)
    msg = t.name + ' · ' + effects(t.prize)
    r.log.unshift(msg)
    return false
  })
  r.distance++
  if (
    key ||
    w.tradeRoad === w.day ||
    r.pending ||
    r.done.length === paths.length ||
    w.cells[w.pos].visited87
  )
    return msg
  const seed =
    Math.imul(w.seed ^ Math.imul(r.done.length + 1, 7919), 2654435761) >>> 0
  if (r.distance < 4 + (seed % 4)) return msg
  const open = paths.filter((id) => !r.done.includes(id))
  const terrain = land(w.cells[w.pos])
  const fav =
    terrain === 'bridge' || terrain === 'marsh'
      ? 2
      : terrain === 'pass'
        ? 3
        : terrain === 'forest'
          ? 0
          : -1
  const pool = open.filter((id) => tales[id][2] === fav)
  const candidates = pool.length && seed % 3 ? pool : open
  r.pending = candidates[(seed >>> 5) % candidates.length]
  return msg
}
export function allowed(w, o, max) {
  return (
    remaining(w) >= (o.h || Number(!!o.fight)) &&
    w.hp + (o.hp || 0) > darkCost(w, o.h || 0) &&
    w.gold + (o.gold || 0) >= 0 &&
    w.k97.copper + (o.copper || 0) >= 0 &&
    supplies(w) + (o.food || 0) >= 0 &&
    supplies(w) + (o.food || 0) <= capacity(w) &&
    (!o.heal || w.hp < max)
  )
}
export function chooseRoad(w, n, max, reveal) {
  const r = w.road12,
    id = r?.pending,
    t = tales[id]
  if (!t || w.surface || w.fight || ![0, 1, 2].includes(n)) return ''
  const [label, o] = n ? t[n + 2] : ['Passer son chemin', {}]
  if (!allowed(w, o, max)) return ''
  if (o.h) tick(w, o.h, false)
  reward(w, o, id, max)
  if (o.sight) reveal(w, o.sight)
  if (o.task) r.jobs.push(id)
  if (o.fight) {
    const { level, name, type } = o.fight
    w.fight = {
      name,
      type,
      level,
      enemyHp: 11 + level * 5,
      realm: t[2],
      ally: null,
      loot: null,
      patrol: 'road-' + id,
      site: null,
      effect: engagement(w),
    }
  }
  const msg = label + (n ? ' · ' + effects(o) : '')
  r.log.unshift(t[0] + ' · ' + msg)
  r.distance = 0
  r.done.push(id)
  delete r.pending
  w.tradeRoad = w.day
  w.cells[w.pos].visited87 = true
  return msg
}
export function coach(w) {
  if (
    !w.saga ||
    w.surface ||
    w.fight ||
    w.road12?.pending ||
    !(w.flags.east || w.checkpoint === 'east')
  )
    return
  const c = w.cells[w.pos].site
  if (c?.kind !== 'village') return
  return w.cells.find((x) => x.site?.kind === 'village' && x.id !== w.pos)
}
export function travelCoach(w, max, reveal, survey) {
  const dest = coach(w)
  if (
    !dest ||
    w.gold < 4 ||
    remaining(w) < 2 ||
    w.enemies.some((u) => u.pos === dest.id)
  )
    return ''
  w.gold -= 4
  w.pos = dest.id
  w.checkpoint = dest.site.key
  tick(w, 2, false)
  survey(w)
  reveal(w)
  delete w.continueTo
  delete w.trip76
  return 'Diligence · ' + dest.site.name + ' · −4 or · 2 h ' + reach(w, max)
}
