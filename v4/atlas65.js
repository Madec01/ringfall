import { cards, wheels, encounters } from './engine.js'
import { atlasArt, art, ranks, modal } from './cards.js'
import { emblem } from './emblems.js'
import { heroes, spells, bestiary } from './magic.js'
import { arts } from './valor.js'
import { runes, runeSVG, runeDesc } from './runes.js'
import { passives } from './passives.js'
import { tools, jewel } from './tactics.js'
import { recipes } from './reactions.js'
import { rules, innerModes, glyphs } from './boards.js'
import { tacticsGuide } from './strategy.js'
import { traits, hunts } from './instinct.js'
import { sites } from './expedition.js'
import { demo } from './lab.js'

const categories = [
  ['Repères', 1],
  ['Dalles', 0],
  ['Sorts', 82],
  ['Runes', 70],
  ['Réactions', 94],
  ['Reliques', 74],
  ['Bestiaire', 48],
  ['Événements', 32],
  ['Anneaux', 53],
  ['Héros', 16],
]
const sigil = (c) => {
  const { ink, path, rule } = emblem(c)
  return `<svg viewBox="0 0 24 24" fill="${ink}"><path fill-rule="${rule}" d="${path}"/></svg>`
}
const symbolNotes = {
  Lame: 'Une épée. Attaque la cible choisie. Une faiblesse à la Lame ajoute 3 dégâts.',
  Marteau:
    'Brise la garde selon la carte. Sur une cible gelée, le Marteau brise toute la garde et ajoute 4 dégâts.',
  Arc: 'Un tir qui profite de la faiblesse à l’Arc. Un ennemi faible à la Distance doit être à trois sièges ou plus.',
  Feu: 'Enflamme une cible huilée ou empoisonnée. Le Feu arrête aussi le vol de vie du Vampire.',
  Foudre:
    'Sur une cible mouillée, la Foudre ajoute 3 dégâts à chaque adversaire, cible comprise.',
  Eau: 'Mouille la cible. Revenez avec la Foudre pour déclencher une décharge.',
  Glace: 'Gèle la cible. Frappez ensuite avec un Marteau ou du Feu.',
  Ombre:
    'Marque la cible. Jouez ensuite un Soin contre cette cible pour voler des PV.',
  Lumière:
    'Ajoute 3 dégâts contre les morts-vivants. La faiblesse éventuelle s’ajoute à ce bonus.',
  Percée:
    'Cette famille est la faiblesse du Golem. Vérifiez sur la dalle comment sa frappe traverse la garde.',
  Garde:
    'Le bouclier absorbe des dégâts jusqu’à la prochaine action de son propriétaire. Une nouvelle garde remplace la précédente.',
  Soin: 'La croix rend des points de vie. Le soin ne dépasse jamais les PV maximum.',
  Rouage:
    'La flèche fait tourner les dalles à la fin du tour. Son sens et sa valeur indiquent le déplacement.',
  Repos:
    'Le cercle barré indique une dalle sans action. Placez-la devant un ennemi pour le neutraliser. À distinguer du sablier de recharge.',
}
const selectTile = (q, id) => {
  const ids = wheels[0].slice()
  const old = ids.indexOf(id)
  if (old !== -1) ids[old] = ids[3]
  ids[3] = id
  q.sets[q.index] = { name: 'Essai · ' + cards[id].name, ids }
  q.cfg.shift = 1
  if (cards[id].kind === 'heal') q.cfg.hp = 26
}
function castExample(q, id) {
  const c = q.cfg
  c.hand = [id, ...c.hand.filter((k) => k !== id)].slice(0, 3)
  c.hp = id === 51 ? 49 : 20
  c.shift = [2, 22].includes(id)
    ? 0
    : [47, 51].includes(id)
      ? 5
      : id === 52
        ? 2
        : id === 57
          ? 0
          : id === 58
            ? 1
            : 4
  if (id === 7 || id === 34) c.mark = 'water'
}
function foeConfig(name) {
  const boss = Object.getOwnPropertyNames(sites).find(
    (k) => sites[k].name === name,
  )
  if (boss)
    return (q) =>
      Object.assign(q.cfg, {
        foe: boss,
        realm: sites[boss].zone,
        rule: 'native',
        mode: ['janus', 'vesper', 'bront'].includes(boss) ? 'phase' : 'off',
      })
  const id = [...encounters, ...hunts].findIndex((x) =>
    (x.enemies || x.foes).some(([n]) => n === name),
  )
  if (id >= 0)
    return (q) => {
      q.cfg.foe = String(id)
    }
}
const modeTips = {
  off: 'Les huit cartes tournent ensemble. Chaque figurine joue la dalle qui lui fait face.',
  phase:
    'À mi-vie, le cœur révèle un second anneau. Dans cet essai, résolvez une fois pour ouvrir le cœur de Janus.',
  free: 'Un cran intérieur coûte normalement 1 PM. Le symbole du siège modifie sa dalle pour les deux camps.',
  opposite:
    'Tourner la roue extérieure fait tourner le petit anneau dans le sens inverse.',
  boss: 'Le boss contrôle le centre. À la fin du tour, ses symboles avancent d’un cran antihoraire.',
  auto: 'À chaque fin de tour, le petit anneau tourne seul d’un cran horaire.',
  brief: 'Le petit anneau disparaît après trois tours.',
  break:
    'Alignez le +3 avec une dalle disponible devant votre héros pour réunir les anneaux.',
}
export function entries65() {
  const all = []
  function add(cat, name, sub, text, icon, setup, extra = {}) {
    all.push({ cat, name, sub, text, icon, setup, ...extra })
  }
  for (const [name, text] of Object.entries(symbolNotes)) {
    const c = cards.find((x) => emblem(x).name === name)
    if (c)
      add(
        0,
        name,
        'Symbole de dalle',
        text,
        sigil(c),
        (q) => selectTile(q, c.id),
        { tip: 'Exemple · ' + c.name + ' — ' + c.desc, art: c.art },
      )
  }
  for (const [symbol, name, text] of [
    [
      '◷',
      'Recharge',
      'Une dalle éteinte ne joue pas. Laissez-la sans figurine pendant une résolution pour la rallumer. Le sablier et les fissures indiquent la recharge.',
    ],
    [
      '◆',
      'Cible',
      'Le losange doré désigne la cible de votre attaque. Touchez le nom d’un autre ennemi pour changer de cible gratuitement.',
    ],
    [
      '◆◇',
      'Points de manœuvre',
      'Les gemmes bleues indiquent vos PM. Un cran de rotation ou un pas vers un siège voisin libre coûte normalement 1 PM. Vous pouvez en garder.',
    ],
    [
      '+',
      'Pas',
      'Touchez un siège marqué d’un +. Seule votre figurine se déplace. Les cartes des ennemis restent en place.',
    ],
    [
      '↻',
      'Rotation',
      'Glissez sur la roue ou touchez une flèche. Un cran déplace toutes les cartes, y compris celles des ennemis.',
    ],
    [
      '→',
      'PV prévus',
      'Le premier nombre donne les PV actuels et le second les PV après le tour. À zéro, une figurine tombe avant de pouvoir agir.',
    ],
    [
      '+3',
      'Faiblesse',
      'Visez la faiblesse annoncée pour ajouter 3 dégâts à la frappe principale. Contact signifie un siège voisin. Distance signifie au moins trois sièges.',
    ],
    [
      '−3',
      'Résistance',
      'Une attaque correspondant à la résistance adverse perd 3 dégâts sur la cible principale.',
    ],
    [
      '◈',
      'Protection',
      'La garde absorbe les dégâts avant les PV. Elle expire à la prochaine action de son propriétaire.',
    ],
    [
      '✦',
      'Synergie',
      'Un état et une action compatibles déclenchent une réaction. Consultez Réactions pour essayer chaque combinaison.',
    ],
    [
      '×',
      'Détonation',
      'Les sièges marqués par une croix subissent 7 dégâts à la fin du tour annoncé. Quittez la zone ou attirez-y un ennemi.',
    ],
  ])
    add(0, name, 'Sur le plateau', text, symbol, (q) => {
      if (symbol === '×') Object.assign(q.cfg, { rule: 'blast', period: 1 })
      if (symbol === '✦') demo(q, 'shock')
      if (name === 'Faiblesse' || name === 'Résistance') {
        q.cfg.foe = '0'
        selectTile(q, name === 'Faiblesse' ? 1 : 11)
      }
    })
  for (const [label, id] of Object.entries({
    Mouillé: 'shock',
    Gelé: 'shatter',
    Huilé: 'explode',
    Empoisonné: 'toxic',
    Conducteur: 'reflect',
    Marqué: 'leech',
    'En feu': 'thermal',
  })) {
    const r = recipes[id]
    add(
      0,
      label,
      'État · ' + r.formula,
      r.desc,
      atlasArt(r.art),
      (q) => demo(q, id),
      { art: r.art, tip: r.tip },
    )
  }
  for (const c of cards)
    add(
      1,
      c.name,
      emblem(c).name + ' · ' + ranks[c.rarity],
      c.desc,
      art(c.id),
      (q) => selectTile(q, c.id),
      {
        art: c.art,
        quote: c.quote,
        tip: 'Valeur de base au niveau I. Cette dalle peut servir aux deux camps.',
      },
    )
  for (const s of spells)
    add(
      2,
      s.name,
      s.family + ' · ' + ranks[s.rarity],
      s.desc,
      atlasArt(s.art),
      (q) => castExample(q, s.id),
      {
        art: s.art,
        quote: s.quote,
        tip: [8, 44].includes(s.id)
          ? 'Résolvez une fois sans sort. Gardez cette dalle puis jouez le sort au tour suivant.'
          : s.id === 27
            ? 'Déplacez votre héros avant de choisir ce sort.'
            : 'Un sort par tour, sans dépenser de PM. Il complète la dalle active.',
      },
    )
  for (const r of runes)
    add(
      3,
      r.name,
      ranks[r.rank] + ' · ' + (r.shared ? 'Deux camps' : 'Héros'),
      runeDesc(r.id, 1),
      runeSVG(r.id),
      (q) => {
        q.profile.runeId = r.id
      },
      { quote: r.quote, levels: [1, 2, 3, 4, 5].map((l) => runeDesc(r.id, l)) },
    )
  for (const [k, r] of Object.entries(recipes))
    add(4, r.name, r.formula, r.desc, atlasArt(r.art), (q) => demo(q, k), {
      tip: r.tip,
      art: r.art,
    })
  for (const [k, r] of Object.entries(tools))
    add(
      5,
      r[0],
      'Active · une fois par combat',
      r[1],
      jewel(k).split('<span>')[0],
      (q) => {
        q.cfg.gear = [k]
      },
    )
  for (const [k, r] of Object.entries(passives))
    add(5, r.name, 'Passive', r.desc, r.icon, (q) => {
      q.cfg.perks = [k]
    })
  for (const [name, a] of Object.entries(bestiary)) {
    const site = Object.getOwnPropertyNames(sites)
      .map((i) => sites[i])
      .find((x) => x.name === name)
    const sub = '+' + 3 + ' ' + a.weak + ' · −3 ' + a.strong
    const tile = cards.find((c) => emblem(c).name === a.weak)
    add(
      6,
      name,
      sub,
      tacticsGuide[name] ||
        traits[name] ||
        site?.rule ||
        'Surveillez la dalle devant cet adversaire et profitez de sa faiblesse.',
      tile ? sigil(tile) : a.weak === 'Contact' ? '⚔' : '◎',
      foeConfig(name),
      {
        tip:
          'Faiblesse · ' +
          a.weak +
          ' ajoute 3 dégâts. Résistance · ' +
          a.strong +
          ' retire 3 dégâts.' +
          ([a.weak, a.strong].includes('Contact')
            ? ' Contact exige un siège voisin.'
            : '') +
          ([a.weak, a.strong].includes('Distance')
            ? ' Distance exige au moins trois sièges.'
            : ''),
      },
    )
  }
  for (const [k, [name, text]] of Object.entries(rules))
    add(
      7,
      name,
      'Effet de plateau',
      text,
      atlasArt(categories[7][1]),
      (q) => Object.assign(q.cfg, { rule: k, period: 1 }),
      {
        tip: 'Le bandeau indique le tour concerné. Touchez-le pour visualiser le prochain alignement.',
      },
    )
  for (const [k, name] of Object.entries(innerModes))
    add(8, name, 'Disposition des anneaux', modeTips[k], '◎', (q) =>
      k === 'phase' ? demo(q, k) : (q.cfg.mode = k),
    )
  for (const [k, [name, text]] of Object.entries(glyphs))
    add(
      8,
      name,
      'Symbole du cœur',
      text,
      {
        power: '+3',
        guard: '◈',
        volt: 'ϟ',
        leech: '♥',
        turn: '↻',
        null: '×',
        plain: '◇',
        double: '×2',
      }[k],
      (q) => {
        q.cfg.mode = 'free'
        const a = q.cfg.pattern
        a[a.indexOf(k)] = a[4]
        a[4] = k
      },
    )
  heroes.forEach((h, i) =>
    add(
      9,
      h.name,
      arts[i][0] + ' · Ultime',
      h.desc,
      arts[i] &&
        `<svg viewBox="0 0 24 24" fill="none" stroke="${arts[i][4]}" stroke-width="1.8"><path d="${arts[i][3]}"/></svg>`,
      (q) => {
        q.profile.hero = i
      },
      { tip: arts[i][1] + ' pour gagner de l’élan. ' + arts[i][2] },
    ),
  )
  return all
}
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[’']/g, ' ')
export function search65(all, query) {
  const words = normalize(query).trim().split(/\s+/)
  const matches = (e) =>
    words.every((w) =>
      normalize(
        [categories[e.cat][0], e.name, e.sub, e.text, e.tip || ''].join(' '),
      ).includes(w),
    )
  const score = (e) =>
    normalize(e.name) === normalize(query)
      ? 0
      : normalize(e.name).startsWith(words[0])
        ? 1
        : 2
  return all.filter(matches).sort((a, b) => score(a) - score(b))
}
export function atlas65(onTry, back) {
  const all = entries65()
  const d = modal(
    '',
    `<header><button id="guideReturn" aria-label="Retour">‹</button><h2>Codex</h2></header>
 <label class="aSearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Rechercher dans le Codex" placeholder="Marteau, foudre, squelette…" autocomplete="off"></label>
 <div class="aBody"></div><footer hidden><button id="tryAtlas" class="primary">Essayer au Laboratoire</button></footer>`,
    'atlas65',
  )
  const get = (s) => d.querySelector(s),
    box = get('.aBody'),
    search = get('input'),
    prev = get('#guideReturn'),
    foot = get('footer')
  let cat = null,
    detail = null,
    y = 0,
    homeY = 0
  function paint() {
    const q = search.value.trim()
    get('h2').textContent = detail
      ? categories[detail.cat][0]
      : cat != null && !q
        ? categories[cat][0]
        : 'Codex'
    get('.aSearch').hidden = !!detail
    prev.hidden = !detail && !q && cat == null && !back
    foot.hidden = !detail?.setup || !onTry
    if (detail) {
      const e = detail
      box.innerHTML = `<article>${e.art != null ? atlasArt(e.art) : '<div class="aMark">' + e.icon + '</div>'}
 <h3>${e.name}</h3><b>${e.sub}</b>
 ${e.levels ? '<div class="aTiers">' + e.levels.map((t, i) => '<p><b>' + ['I', 'II', 'III', 'IV', 'V'][i] + '</b>' + t + '</p>').join('') + '</div>' : '<p>' + e.text + '</p>'}
 ${e.tip ? '<p class="aTip">' + e.tip + '</p>' : ''}${e.quote ? '<q>' + e.quote + '</q>' : ''}</article>`
      get('#tryAtlas').onclick = () => {
        d.close()
        onTry(e.setup)
      }
    } else if (!q && cat == null) {
      box.innerHTML =
        '<div class="aIndex">' +
        categories
          .map(
            ([name, id], i) =>
              `<button data-cat="${i}">${atlasArt(id)}<span>${name}</span></button>`,
          )
          .join('') +
        '</div>'
    } else {
      const list = q ? search65(all, q) : all.filter((e) => e.cat === cat)
      box.innerHTML =
        list
          .map(
            (e) =>
              `<button class="aRow" data-entry="${all.indexOf(e)}"><span class="aIcon">${e.icon}</span><span>${e.name}<small>${q ? categories[e.cat][0] + ' · ' : ''}${e.sub}</small></span><i>›</i></button>`,
          )
          .join('') || '<p>Aucun résultat. Essayez un nom ou un effet.</p>'
    }
    box.scrollTop = 0
  }
  prev.onclick = () => {
    if (detail) {
      detail = null
      paint()
      box.scrollTop = y
    } else if (search.value.trim()) {
      search.value = ''
      paint()
    } else if (cat != null) {
      cat = null
      paint()
      box.scrollTop = homeY
    } else if (back) back()
  }
  box.onclick = (e) => {
    const el = e.target.closest('button')
    if (!el) return
    search.blur()
    if (el.dataset.cat != null) {
      homeY = box.scrollTop
      cat = +el.dataset.cat
    } else {
      y = box.scrollTop
      detail = all[+el.dataset.entry]
    }
    paint()
  }
  search.oninput = paint
  paint()
  return d
}
