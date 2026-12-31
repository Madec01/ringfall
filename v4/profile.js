import { inscription } from './weave95.js'
import { unseal } from './seal.js'
import {
  initGifts,
  upgradeCost,
  upgrade,
  extras,
  bonusView,
  ornaments,
} from './ringpack.js'
import { runes } from './runes.js'
import { spells } from './magic.js'
import { initBook } from './hand.js'
import { inspect, spellArt } from './grimoire.js'
export const inventoryCard = (id) => (id < 60 ? cards[id] : spells[id - 60])
const pocket = (p, id) => (id < 60 ? p.owned : p.learned)
import { cards, wheels } from './engine.js'
import { ranks, art, sign, detail, modal } from './cards.js'
import { portrait } from './profilePortrait.js'

const spellPrice = [20, 48, 120, 300]
const dust = [4, 10, 24, 55],
  prices = [16, 40, 90, 180]
export const outfits = [
  ['Acier royal', 'Acier et azur', 0, {}],
  ['Soleil', 'Or et pourpre', 0, { armor: 3, dye: 1, shield: 2 }],
  [
    'Ronces',
    'Émeraude et cuivre',
    26,
    { armor: 1, dye: 2, helm: 2, weapon: 1, plinth: 1 },
  ],
  [
    'Crépuscule',
    'Onyx et améthyste',
    48,
    { armor: 2, dye: 3, cape: 3, shield: 2, aura: 1 },
  ],
  [
    'Aube pâle',
    'Ivoire et argent',
    70,
    { armor: 0, dye: 5, helm: 2, weapon: 2, aura: 2 },
  ],
  [
    'Roi des cendres',
    'Couronne et obsidienne',
    95,
    {
      armor: 2,
      dye: 4,
      helm: 3,
      hair: 3,
      hairColor: 3,
      face: 2,
      weapon: 1,
      aura: 3,
    },
  ],
]
const feats = [
  ['Premier sang', 'Gagner un combat', 1, 5, (p) => p.wins],
  [
    'Cartographe',
    'Visiter 7 lieux en expédition',
    7,
    15,
    (p) => p.visited.length,
  ],
  [
    'Main vive',
    'Gagner une expédition sans dépasser 6 tours au dernier combat',
    1,
    25,
    (p) => p.swift,
  ],
  [
    'Défi relevé',
    'Gagner trois défis du jour distincts',
    3,
    20,
    (p) => p.daily,
  ],
  ['Sans trembler', 'Vaincre 4 élites', 4, 15, (p) => p.elites],
  ['Briseur de sceaux', 'Terminer une expédition', 1, 25, (p) => p.clears],
  [
    'Conquérant',
    'Terrasser trois boss différents',
    3,
    45,
    (p) => p.bosses.length,
  ],
  ['Maître de la forge', 'Fabriquer 5 cartes', 5, 20, (p) => p.crafted],
  ['Bibliothécaire', 'Réunir 40 cartes', 40, 40, (p) => p.owned.length],
  ['Le cercle parfait', 'Réunir les 60 cartes', 60, 100, (p) => p.owned.length],
  [
    'Défi · Ascète',
    'Gagner sans halte au sanctuaire',
    1,
    30,
    (p) => p.ascetic || 0,
  ],
  [
    'Défi · Sans couronne',
    'Terminer avec huit cartes communes',
    1,
    40,
    (p) => p.commons || 0,
  ],
  [
    'Défi · Brasier',
    'Vaincre deux élites et le boss sous serment',
    1,
    60,
    (p) => p.blaze || 0,
  ],
]
export function profile(data) {
  if (!data.profile) {
    const owned = [
      ...new Set([...wheels[0], ...(data.sets || []).flatMap((w) => w.ids)]),
    ]
    data.profile = {
      level: 1,
      xp: 0,
      packs: 0,
      opened: 0,
      pity: 0,
      owned,
      amber: 0,
      skins: [0],
      wins: 0,
      visited: [],
      swift: 0,
      daily: 0,
      elites: 0,
      clears: 0,
      bosses: [],
      crafted: 0,
      badges: [],
      day: '',
      paid: [],
      last: [],
    }
  }
  const p = initGifts(initBook(data.profile))
  if (data.solar && !p.skins.includes(1)) p.skins.push(1)
  return p
}
function badges(p) {
  let earned = 0
  feats.forEach(([, , goal, reward, count], i) => {
    if (!p.badges.includes(i) && count(p) >= goal) {
      p.badges.push(i)
      earned += reward
    }
  })
  p.amber += earned
  return earned
}
export function earn(p, xp) {
  p.xp += xp
  const n = Math.floor(p.xp / 100)
  p.xp %= 100
  p.level += n
  p.packs += n
  return n
}
export function award(
  data,
  { mode, won, site, elite, step = 1, turns },
  day = new Date().toISOString().slice(0, 10),
) {
  const p = profile(data)
  if (p.day !== day) {
    p.day = day
    p.paid = []
  }
  const total = data.trip?.map?.length || 5
  const trip = mode === 'trip',
    daily = mode === 'daily'
  const ref = daily ? 'daily' : mode + ':' + site
  const key = ref + (won ? '+' : '-')
  const fresh = !p.paid.includes(key)
  if (fresh) p.paid.push(key)
  const discovery = trip && !p.visited.includes(site)
  if (discovery) p.visited.push(site)
  if (won) {
    p.wins++
    if (daily && fresh) p.daily++
    if (trip && elite) p.elites++
    if (trip && step === total) {
      p.clears++
      p.ascent = Math.max(
        p.ascent || 0,
        Math.min(10, (data.trip?.ascent || 0) + 1),
      )
      const t = data.trip
      if (t?.trail.length === total - 1) {
        if (
          ![...t.trail.map((r) => r.action), t.action].some(
            (a) => a?.kind === 'rest',
          )
        )
          p.ascetic = 1
        if (t.ids.every((id) => cards[id].rarity === 0)) p.commons = 1
        if (t.oath && t.trail.filter((r) => r.gain === 4).length >= 2)
          p.blaze = 1
      }
      if (turns <= 6) p.swift = 1
      if (!p.bosses.includes(site)) p.bosses.push(site)
    }
  }
  // Les retours au premier sceau et les replays libres ne rapportent rien de plus ce jour.
  const xp = trip
    ? (step === 1 && !fresh
        ? 0
        : won
          ? 26 +
            step * 6 +
            (step > 1 ? 2 * (data.trip?.ascent || 0) : 0) +
            (elite ? 14 : 0) +
            (step === total ? 44 : 0)
          : 6 + step * 3) + (discovery ? 12 : 0)
    : fresh
      ? won
        ? daily
          ? 50
          : 20
        : 5
      : 0
  const packs = earn(p, xp),
    amber = badges(p)
  return [
    xp ? '+' + xp + ' XP' : 'XP du jour déjà gagnée',
    packs ? '+' + packs + ' Ringpack' + (packs > 1 ? 's' : '') : '',
    amber ? 'Succès · +' + amber + ' ambre' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
export function openPack(p, random = Math.random) {
  if (p.packs < 1) return null
  const journey = p.seals99 > 0
  const drawn = []
  for (let i = 0; i < 3; i++) {
    const r = random(),
      legend =
        i === 2 ? Math.min(1, 0.05 + Math.max(0, p.pity - 3) * 0.1) : 0.02
    const tier =
      (i === 2 && p.pity >= 7) || r < legend
        ? 3
        : r < legend + 0.12
          ? 2
          : i === 2 || r < 0.4
            ? 1
            : 0
    const isSpell = journey || i === 1 || (i === 2 && p.opened % 2 === 1)
    const pool = (isSpell ? spells : cards).filter(
      (c) =>
        c.rarity === tier &&
        !drawn.some((d) => d.id === c.id + (isSpell ? 60 : 0)),
    )
    const id = pool[Math.floor(random() * pool.length)].id + (isSpell ? 60 : 0)
    const value = pocket(p, id).includes(id % 60)
      ? (journey ? [5, 12, 30, 75] : dust)[tier]
      : 0
    if (value) p.amber += value
    else pocket(p, id).push(id % 60)
    drawn.push({ id, value })
  }
  p.packs--
  if (journey) p.seals99--
  p.opened++
  p.pity = drawn.some((d) => inventoryCard(d.id).rarity === 3) ? 0 : p.pity + 1
  const skin =
    p.opened % 3 === 0
      ? outfits.findIndex((o, i) => i > 1 && !p.skins.includes(i))
      : -1
  if (skin > 1) p.skins.push(skin)
  p.spare99 = journey && skin < 0 && p.opened % 3 === 0 ? 30 : 0
  p.amber += p.spare99
  p.last = drawn
  if (journey) p.gifts = null
  else extras(p, random)
  p.bonusSkin = skin
  p.bonusAmber = badges(p)
  return drawn
}
export function craft(p, id) {
  const c = inventoryCard(id)
  if (
    !c ||
    !Number.isInteger(id) ||
    pocket(p, id).includes(id % 60) ||
    p.amber < (id >= 60 ? spellPrice : prices)[c.rarity]
  )
    return false
  p.amber -= (id >= 60 ? spellPrice : prices)[c.rarity]
  pocket(p, id).push(id % 60)
  p.crafted++
  badges(p)
  return true
}

export function collection(data, save, sound, leave, category = 0) {
  const root = document.querySelector('#collection'),
    p = profile(data)
  let tab = p.packs && !category ? 'Coffres' : 'Cartes',
    filter = 'all',
    rarity = '',
    reveal = false
  let skin = p.skins.includes(p.baseOutfit)
    ? p.baseOutfit
    : Math.max(
        0,
        outfits.findIndex(
          (o) => JSON.stringify(o[3]) === JSON.stringify(data.opts.look || {}),
        ),
      )
  let equipped = skin,
    accessory = null
  let cleanup = () => {}
  const $ = (q) => root.querySelector(q)
  const bind = (attr, fn) =>
    root
      .querySelectorAll('[' + attr + ']')
      .forEach((el) => (el.onclick = () => fn(el.getAttribute(attr))))
  const mini = ({ id, value }, i) => {
    const c = inventoryCard(id),
      known = pocket(p, id).includes(id % 60)
    return (
      '<button class="pMini rank' +
      c.rarity +
      (p.holo.includes(id) ? ' pFoil' : '') +
      (!known ? ' pMissing' : '') +
      '" data-pcard="' +
      id +
      '" style="--i:' +
      i +
      '">' +
      (id < 60
        ? art(id) + sign(id, { cardLevels: p.cardLevels })
        : spellArt(id - 60) + '<small>Sort</small>') +
      '<b>' +
      c.name +
      '</b><small>' +
      ranks[c.rarity] +
      '</small><strong>' +
      (value != null
        ? value
          ? '+' + value + ' ambre'
          : 'Nouvelle'
        : known
          ? id < 60 && p.cardLevels[id] > 1
            ? 'Niv. ' + p.cardLevels[id]
            : '✓ Acquise'
          : '◆ ' + (id >= 60 ? spellPrice : prices)[c.rarity]) +
      '</strong></button>'
    )
  }
  function catalog() {
    const list = (
      category ? spells.map((c) => ({ ...c, id: 60 + c.id })) : cards
    ).filter(
      (c) =>
        (rarity === '' || c.rarity === +rarity) &&
        (filter === 'all' ||
          (filter === 'holo'
            ? p.holo.includes(c.id)
            : filter === 'up'
              ? !!upgradeCost(p, c.id)
              : pocket(p, c.id).includes(c.id % 60) === (filter === 'owned'))),
    )
    return (
      '<div class="libTabs"><button data-side="0" aria-pressed="' +
      !category +
      '">Dalles · ' +
      p.owned.length +
      '/60</button><button data-side="1" aria-pressed="' +
      !!category +
      '">Sorts · ' +
      p.learned.length +
      '/60</button></div><div class="pFilter"><select aria-label="Acquisition" id="pFilter">' +
      [
        ['all', 'Toutes'],
        ['owned', 'Acquises'],
        ['locked', 'À fabriquer'],
        ['holo', 'Holographiques'],
        ...(!category ? [['up', 'À renforcer']] : []),
      ]
        .map(
          ([key, name]) =>
            '<option value="' +
            key +
            '" ' +
            (filter === key ? 'selected' : '') +
            '>' +
            name +
            '</option>',
        )
        .join('') +
      '</select><select id="pRank" aria-label="Rareté"><option value="">Toutes raretés</option>' +
      ranks
        .map(
          (v, i) =>
            '<option value="' +
            i +
            '" ' +
            (rarity === String(i) ? 'selected' : '') +
            '>' +
            v +
            '</option>',
        )
        .join('') +
      '</select></div><p>' +
      (category
        ? 'Touchez un sort pour le lire ou le fabriquer.'
        : '✧ ' +
          p.cardShards +
          ' éclats · Touchez une dalle pour la renforcer ou la fabriquer.') +
      '</p><div class="pGrid">' +
      list.map(({ id }, i) => mini({ id }, i)).join('') +
      '</div>' +
      (!list.length ? '<p>Aucune carte avec ces filtres.</p>' : '')
    )
  }
  function chest() {
    const pity = 8 - p.pity
    return (
      (reveal
        ? '<h3>Ringpack nº ' +
          p.opened +
          '</h3><div class="pDrop"><div class="pLoot">' +
          p.last.map(mini).join('') +
          '</div>' +
          (p.gifts
            ? bonusView(p, inventoryCard)
            : '<p>Trois pages pour le coffre de Lise. Choisissez vos sorts au prochain départ.</p>') +
          '</div><p>' +
          [
            p.spare99 ? 'Garde-robe complète · +30 ambres' : '',
            p.bonusSkin > 1 ? 'Tenue obtenue · ' + outfits[p.bonusSkin][0] : '',
            p.bonusAmber ? 'Succès · +' + p.bonusAmber + ' ambre' : '',
          ]
            .filter(Boolean)
            .join(' · ') +
          '</p><button id="pCollect">Fermer le coffre</button>'
        : '<img class="sealPoster" src="assets/seal.webp" alt="Coffre à trois anneaux">' +
          '<h3>' +
          (p.seals99 ? 'Khaatys · ' + p.seals99 + ' à trois sorts<br>' : '') +
          p.packs +
          ' Ringpack' +
          (p.packs === 1 ? '' : 's') +
          '</h3>') +
      (p.packs
        ? '<button class="primary" id="pOpen">Ouvrir ' +
          (reveal ? 'le suivant' : 'un Ringpack') +
          '</button>'
        : '<p>Encore ' + (100 - p.xp) + ' XP pour votre prochain coffre.</p>') +
      '<p class="pPity">Légendaire garantie ' +
      (pity === 1
        ? 'au prochain coffre'
        : 'dans ' + pity + ' coffres au plus') +
      '</p>' +
      (!reveal && p.last.length
        ? '<button id="pLast">Revoir la dernière ouverture</button>'
        : '') +
      '<details><summary>Règles des coffres</summary><p>Un Ringpack par niveau. Les coffres gagnés à la fin d’une vie de Khaatys s’ouvrent en premier. Trois sorts distincts, un rare ou supérieur garanti. Doublons · 5, 12, 30 ou 75 ambres. Tous les trois coffres, une tenue ou 30 ambres si les tenues achetables sont complètes. Les autres coffres contiennent au moins une dalle, un sort et une carte rare ou supérieure. La chance de légendaire augmente après quatre coffres sans légendaire. Au huitième, elle est garantie.</p><p>Pour ces autres coffres, les doublons donnent 4, 10, 24 ou 55 ambres selon leur rareté. Une tenue supplémentaire tous les trois coffres tant qu’il reste des tenues à acheter.</p><p>Les coffres classiques donnent une à deux pièces de rune ou une rune complète (18 %). Une rune complète déjà possédée donne trois fragments. Les probabilités des runes sont de 48 % communes, 30 % rares, 16 % épiques et 6 % légendaires.</p><p>Un éclat de dalle par coffre et par doublon. Un fragment d’accessoire jusqu’à collection complète. Deux fragments débloquent l’accessoire. Une carte holographique au premier coffre, puis 20 % de chance si le tirage permet une nouvelle finition.</p></details>'
    )
  }
  function wardrobe() {
    const [name, desc, price] = outfits[skin],
      owned = p.skins.includes(skin)
    return (
      '<h3>' +
      name +
      '</h3><p>' +
      desc +
      ' · apparence uniquement</p><div id="pStand"><canvas aria-label="Glissez pour tourner la figurine"></canvas></div><div class="pFits">' +
      outfits
        .map(
          ([n, , cost], i) =>
            '<button data-pskin="' +
            i +
            '" aria-pressed="' +
            (i === skin) +
            '">' +
            n +
            '<small>' +
            (p.skins.includes(i)
              ? '✓ Acquise'
              : i === 1
                ? 'Finir le voyage'
                : '◆ ' + cost) +
            '</small></button>',
        )
        .join('') +
      '</div><button class="primary" id="pWear" ' +
      (!owned && (skin === 1 || price > p.amber) ? 'disabled' : '') +
      '>' +
      (owned
        ? 'Équiper'
        : skin === 1
          ? 'Terminez une expédition'
          : 'Acheter · ' + price + ' ambre') +
      '</button><h3>Accessoires du coffre</h3><p>Deux fragments identiques débloquent la pièce. Touchez-la pour l’essayer.</p><div class="pFits">' +
      ornaments
        .map(
          ([n], i) =>
            '<button data-ornament="' +
            i +
            '" aria-pressed="' +
            (i === accessory) +
            '">' +
            n +
            '<small>' +
            (p.pieces[i] === 2 ? '✓ Disponible' : p.pieces[i] + '/2') +
            '</small></button>',
        )
        .join('') +
      '</div>' +
      (accessory == null
        ? ''
        : '<button id="pAttach" class="primary" ' +
          (p.pieces[accessory] < 2 ? 'disabled' : '') +
          '>Ajouter à la tenue équipée</button>')
    )
  }
  function journal() {
    return (
      '<h3>' +
      p.badges.length +
      ' / ' +
      feats.length +
      ' succès</h3><p>Les primes en ambre sont versées automatiquement.</p>' +
      feats
        .map(
          ([title, goal, n, reward, count], i) =>
            '<div class="pFeat"><b>' +
            title +
            '</b><span>' +
            (p.badges.includes(i) ? '✓' : '+' + reward + ' ◆') +
            '</span><small>' +
            goal +
            ' · ' +
            Math.min(count(p), n) +
            ' / ' +
            n +
            '</small><progress max="' +
            n +
            '" value="' +
            count(p) +
            '"></progress></div>',
        )
        .join('')
    )
  }
  function draw(keep = false) {
    cleanup()
    cleanup = () => {}
    const scroll = keep ? $('.pScroll').scrollTop : 0
    root.classList.toggle('pMotion', !data.opts.reduced)
    root.classList.toggle('pQuick', !!data.opts.fast)
    root.innerHTML =
      '<header><button id="pBack" aria-label="Retour au menu">‹</button><b>' +
      (data.sandbox ? 'Essai libre' : 'Collection') +
      '</b><button id="pRules" aria-label="Règles de progression">?</button></header><div class="pLine"><b>Niv. ' +
      p.level +
      '</b><span>' +
      p.xp +
      ' / 100 XP</span><strong>◆ ' +
      p.amber +
      ' ambre</strong><progress max="100" value="' +
      p.xp +
      '"></progress></div><div class="pTabs">' +
      ['Cartes', 'Coffres', 'Tenues', 'Succès']
        .map(
          (k) =>
            '<button data-ptab="' +
            k +
            '" aria-pressed="' +
            (tab === k) +
            '">' +
            k +
            '<small>' +
            {
              Cartes: p.owned.length + p.learned.length + '/120',
              Coffres: p.packs,
              Tenues: p.skins.length + '/6',
              Succès: p.badges.length + '/' + feats.length,
            }[k] +
            '</small></button>',
        )
        .join('') +
      '</div><section class="pScroll">' +
      { Cartes: catalog, Coffres: chest, Tenues: wardrobe, Succès: journal }[
        tab
      ]() +
      '</section>'
    $('.pScroll').scrollTop = scroll
    $('#pBack').onclick = () => {
      cleanup()
      root.replaceChildren()
      leave()
    }
    $('#pRules').onclick = () =>
      modal(
        'Progression',
        '<p>Chaque niveau demande 100 XP et donne un Ringpack. Une expédition rapporte plus en avançant. Découvrir un lieu donne 12 XP. Une défaite rapporte aussi de l’expérience.</p><p>Pour chaque rencontre libre, premier sceau et défi du jour, seules la première victoire et la première défaite du jour rapportent de l’XP. Renouvellement à minuit UTC.</p><p>Les cartes acquises sont disponibles en expédition. Essayez les autres en combat libre. Les tenues ne changent aucune statistique.</p>',
      )
    bind('data-ptab', (k) => {
      tab = k
      reveal = false
      sound.play('tap')
      draw()
    })
    bind('data-pcard', (v) => {
      const id = +v
      if (id < 60) detail(id, { cardLevels: p.cardLevels })
      else
        inspect(
          id - 60,
          '',
          '<b>Khaatys</b><br>' +
            inscription(id - 60) +
            '<br><b>Combat libre</b><br>' +
            spells[id - 60].desc,
        )
      if (p.holo.includes(id))
        document
          .querySelector('#overlay .relic')
          .classList.add(data.opts.reduced ? 'pIridescent' : 'pFoil')
      if (pocket(p, id).includes(id % 60)) {
        if (id >= 60 || !['attack', 'guard', 'heal'].includes(cards[id].kind))
          return
        const dialog = document.querySelector('#overlay'),
          price = upgradeCost(p, id),
          lv = p.cardLevels[id]
        const panel = document.createElement('div')
        panel.className = 'pSocket'
        panel.innerHTML =
          '<b>Niveau ' +
          lv +
          ' / 5 · Puissance ' +
          (cards[id].value + lv - 1) +
          (price ? ' → ' + (cards[id].value + lv) : '') +
          '</b><small>Les deux camps en profitent dès le prochain combat libre ou voyage.</small>' +
          (price
            ? '<button class="primary" id="pForge" ' +
              (p.amber < price.amber || p.cardShards < price.shards
                ? 'disabled'
                : '') +
              '>Fusion · ' +
              price.shards +
              ' éclats + ' +
              price.amber +
              ' ambre</button><small>Réserve · ' +
              p.cardShards +
              ' éclats et ' +
              p.amber +
              ' ambre</small>'
            : '')
        dialog.append(panel)
        if (price)
          panel.querySelector('#pForge').onclick = () => {
            if (upgrade(p, id)) {
              save()
              sound.accent('overload')
              dialog.close()
              draw(true)
              $('[data-pcard="' + id + '"]')?.classList.add('pForged')
            }
          }
        return
      }
      const d = document.querySelector('#overlay'),
        price = (id >= 60 ? spellPrice : prices)[inventoryCard(id).rarity]
      const button = document.createElement('button')
      button.id = 'pCraft'
      button.className = 'primary'
      button.disabled = price > p.amber
      button.textContent = button.disabled
        ? 'Il manque ' + (price - p.amber) + ' ambre'
        : 'Fabriquer · ' + price + ' ambre'
      button.onclick = () => {
        if (craft(p, id)) {
          save()
          sound.accent('align')
          d.close()
          draw(true)
        }
      }
      d.append(button)
    })
    if (tab === 'Cartes') {
      bind('data-side', (v) => {
        category = +v
        if (category && filter === 'up') filter = 'all'
        draw()
      })
      $('#pFilter').onchange = (e) => {
        filter = e.target.value
        draw()
      }
      $('#pRank').onchange = (e) => {
        rarity = e.target.value
        draw()
      }
    }
    if (tab === 'Coffres') {
      function openMovie() {
        const faces = p.last
          .map(({ id }) => {
            const c = inventoryCard(id)
            return (
              '<div class="rank' +
              c.rarity +
              '">' +
              (id < 60 ? art(id) : spellArt(id - 60)) +
              '<b>' +
              c.name +
              '</b><small>' +
              ranks[c.rarity] +
              '</small></div>'
            )
          })
          .join('')
        unseal(data, sound, faces, (shown) => {
          reveal = true
          draw()
          if (!shown) $('.pLoot')?.classList.add('sealFaces')
        })
      }
      if ($('#pLast')) $('#pLast').onclick = openMovie
      if ($('#pOpen'))
        $('#pOpen').onclick = () => {
          if (!openPack(p)) return
          save()
          openMovie()
        }
      if ($('#pCollect'))
        $('#pCollect').onclick = () => {
          reveal = false
          draw()
        }
    }
    if (tab === 'Tenues') {
      bind('data-pskin', (v) => {
        accessory = null
        skin = +v
        draw(true)
      })
      bind('data-ornament', (v) => {
        accessory = accessory === +v ? null : +v
        draw()
        if (accessory != null) {
          const note = document.createElement('div')
          note.className = 'pTry'
          note.innerHTML =
            '<p>' +
            ornaments[accessory][0] +
            ' · ' +
            p.pieces[accessory] +
            '/2</p><button id="pUse" ' +
            (p.pieces[accessory] < 2 ? 'disabled' : '') +
            '>Ajouter à la tenue équipée</button>'
          $('#pStand').after(note)
          $('#pUse').onclick = () => $('#pAttach').click()
        }
      })
      if ($('#pAttach'))
        $('#pAttach').onclick = () => {
          if (p.pieces[accessory] < 2) return
          p.baseOutfit = skin = equipped
          data.opts.look = { ...data.opts.look, ...ornaments[accessory][1] }
          save()
          sound.play('card')
          draw()
          $('#pWear').textContent = 'Accessoire équipé · rétablir la tenue'
        }
      cleanup = portrait($('#pStand canvas'), {
        ...(accessory == null
          ? outfits[skin][3]
          : { ...data.opts.look, ...ornaments[accessory][1] }),
        heroClass: p.hero,
      })
      $('#pWear').onclick = () => {
        const [name, , cost, look] = outfits[skin]
        if (!p.skins.includes(skin)) {
          if (p.amber < cost || skin === 1) return
          p.amber -= cost
          p.skins.push(skin)
        }
        accessory = null
        p.baseOutfit = equipped = skin
        data.opts.look = { ...look }
        save()
        sound.play('card')
        draw(true)
        $('#pWear').textContent = name + ' · équipée'
      }
    }
  }
  draw()
}
