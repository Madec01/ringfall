import { styles } from './techniques.js'
import { hearts, converge } from './convergence.js'
import { recipes } from './reactions.js'
import { create, cards, wheels, wheelNames, encounters } from './engine.js'
import { sites, voyage, embark } from './expedition.js'
import { hunts, awaken } from './instinct.js'
import { heroes, spells } from './magic.js'
import { art } from './cards.js'
import { passives } from './passives.js'
import { enchant } from './hand.js'
import { runes, initRunes, equipRune, runeStart, runeDesc } from './runes.js'
import { setBoard, realms, glyphs, rules, innerModes } from './boards.js'
const range = (n) => Array.from({ length: n }, (_, i) => i)
export function sandbox(data) {
  const q = structuredClone(data)
  q.packTest = {
    sandbox: true,
    profile: structuredClone(q.profile),
    opts: structuredClone(q.opts),
  }
  q.packTest.profile.packs = 99
  q.sandbox = true
  q.tutorial = false
  q.trip = q.run = null
  const p = initRunes(q.profile)
  Object.assign(p, {
    owned: range(60),
    learned: range(60),
    skins: range(6),
    pieces: range(6).map(() => 2),
    packs: 99,
    cardShards: 9999,
    amber: 99999,
    fragments: runes.map(() => 99),
    runeLevels: runes.map(() => 1),
    ascent: 10,
  })
  q.solar = true
  q.cfg = {
    heart79: -1,
    weapon79: 0,
    foe: '1',
    tactics: 1,
    opponent: '',
    partner: '',
    realm: 0,
    rule: 'fracture',
    period: 3,
    mode: 'off',
    seed: 42,
    shift: 1,
    lv: 1,
    level: 1,
    life: 50,
    hp: 999,
    enemy: 60,
    turns: 20,
    valor: 4,
    hand: [6, 7, 0],
    gear: ['jump', 'swap'],
    perks: [],
    element: '',
    mark: '',
    conduct: 0,
    pattern: Object.keys(glyphs),
    coreMode: '',
    elite: -1,
    ascent: 0,
  }
  return q
}
export function equipment(s, p) {
  if (!p) return
  equipRune(s, p)
  runeStart(s)
  s.cardLevels = p.cardLevels?.slice() || []
  s.holo = p.holo?.slice() || []
  if (s.crystal) {
    s.cardLevels = s.cardLevels.map((l, i) =>
      s.crystal.origins[i] === 0 ? l : 1,
    )
    s.holo = s.holo.filter((i) => s.crystal.origins[i] === 0)
  }
}
export function experiment(q) {
  const p = q.profile,
    c = q.cfg,
    ids = q.sets[q.index].ids,
    seed = +c.seed
  let s
  if (sites[c.foe]) {
    const t = voyage(ids, c.gear, seed, false, false, c.ascent)
    t.map[0] = [c.foe]
    s = embark(t, c.foe, { kind: 'march' }).fight.base
    s.ids = ids.map((_, i) => ids[(i - c.shift + 8) & 7])
  } else {
    const index = Number(c.foe)
    s = awaken(
      create(ids, hunts[index - 4]?.mode ?? index, seed, c.shift),
      index,
    )
  }
  Object.assign(s, {
    lab: true,
    tactics: !!c.tactics,
    odyssey: true,
    alchemy: true,
    valor: c.valor,
    realm: c.realm,
    limit: c.turns,
    passives: c.perks.slice(),
    pattern: c.pattern.slice(),
  })
  if (s.encounter !== 3) {
    for (const [i, name] of [
      [1, c.opponent],
      [2, c.partner],
    ])
      if (name && s.units[i]) {
        s.units[i].name = name
        delete s.units[i].armor
        s.instinct = true
      }
  }
  if (c.elite >= 0) s.eliteType = c.elite
  if (c.element) s.testElement = c.element
  if (c.conduct) s.units[0].conductor = true
  if (c.mark === 'water') s.units[1].wet = true
  else if (c.mark) s.units[1].mark = c.mark
  enchant(s, q)
  s.units.forEach((u, i) => (u.hp = u.max = i ? c.enemy : c.life))
  s.units[0].hp = Math.min(c.hp, c.life)
  const deck = [...new Set([...c.hand, ...p.deck, ...range(60)])].slice(0, 12)
  s.book.hand = deck.slice(0, 3)
  s.book.draw = deck.slice(3)
  equipment(s, p)
  if (s.partner) s.partner.level = c.lv
  if (s.core) s.core.level = c.lv
  if (c.coreMode) s.coreMode = c.coreMode
  if (c.level > 1) s.cardLevels = range(60).map(() => c.level)
  if (c.heart79 >= 0) {
    converge(s, ids, c.heart79, c.shift, c.weapon79)
    setBoard(s, s.rule, c.period, c.mode)
  } else
    setBoard(
      s,
      c.rule === 'native' && !s.trip ? 'fracture' : c.rule,
      c.period,
      c.mode,
    )
  if (c.mode === 'phase' && s.encounter === 3) s.boss = true
  return s
}
const opt = (items, current) =>
  Object.entries(items)
    .map(
      ([v, name]) =>
        '<option value="' +
        v +
        '" ' +
        (String(current) === v ? 'selected' : '') +
        '>' +
        name +
        '</option>',
    )
    .join('')
const names = (arr) => arr.map((x) => x.name)
const choice = (title, k, values, v) =>
  '<label>' +
  title +
  '<select data-config="' +
  k +
  '">' +
  opt(values, v) +
  '</select></label>'
export function demo(q, id) {
  if (id === 'phase') {
    q.sets[q.index] = { name: wheelNames[0], ids: wheels[0].slice() }
    Object.assign(q.profile, { runeId: 0, hero: 0 })
    Object.assign(q.cfg, {
      foe: 'janus',
      rule: 'native',
      realm: 5,
      mode: 'phase',
      mark: '',
      element: '',
      shift: 4,
      life: 50,
      hp: 50,
      enemy: 18,
      lv: 1,
      level: 2,
      turns: 10,
      ascent: 0,
      elite: -1,
      conduct: 0,
      coreMode: '',
      perks: [],
      pattern: Object.keys(glyphs),
    })
    return
  }
  const [element, mark] = {
    shock: ['Foudre', 'water'],
    reflect: ['Foudre', ''],
    explode: ['Feu', 'oil'],
    thermal: ['Glace', 'fire'],
    toxic: ['Feu', 'poison'],
    purify: ['Lumière', ''],
    leech: ['', 'shadow'],
    shatter: ['Marteau', 'ice'],
  }[id]
  q.sets[q.index] = { name: wheelNames[0], ids: wheels[0].slice() }
  Object.assign(q.cfg, {
    opponent: '',
    partner: '',
    foe: id === 'purify' ? '0' : '1',
    rule: 'fracture',
    mark,
    mode: 'off',
    element,
    shift: id === 'leech' ? 5 : 1,
    conduct: +(id === 'reflect'),
    coreMode: '',
    perks: [],
  })
  q.profile.runeId = id === 'shock' ? 14 : 0
}
export function laboratory(q, handlers) {
  const root = document.querySelector('#lab'),
    p = q.profile,
    c = q.cfg
  const draw = () => {
    const select = (title, k, values) => choice(title, k, values, c[k])
    const num = (title, k, min, max) =>
      '<label>' +
      title +
      '<input type="number" inputmode="numeric" min="' +
      min +
      '" max="' +
      max +
      '" data-config="' +
      k +
      '" value="' +
      c[k] +
      '"></label>'
    const foes = { ...names([...encounters, ...hunts]) }
    for (const k of Object.getOwnPropertyNames(sites))
      foes[k] = 'Voyage · ' + sites[k].name
    const roster = Object.fromEntries(
      [
        '',
        'Assassin',
        'Archer',
        'Gardien',
        'Vampire',
        'Mimique',
        'Parasite',
        'Mage',
        'Horloger',
      ].map((k) => [k, k || 'Selon la rencontre']),
    )
    const levels = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' }
    const checks = (key, items) =>
      Object.entries(items)
        .map(
          ([id, name]) =>
            '<label class="tick"><input type="checkbox" data-set="' +
            key +
            '" value="' +
            id +
            '" ' +
            (c[key].includes(id) ? 'checked' : '') +
            '>' +
            name +
            '</label>',
        )
        .join('')
    const body = root.querySelector('article')
    const y = body?.scrollTop || 0
    const open = [...root.querySelectorAll('details')].map((d) => d.open)
    root.innerHTML = `<header><button id="leaveLab" aria-label="Retour">‹</button><b>Laboratoire</b><button id="labReset">↺</button></header>
 <article><p>Essais libres · 99 coffres sur une copie de votre profil. Tout est réinitialisé à la sortie.</p>
 <div class="labShort"><button data-preset="spark">⚡ Foudre</button><button data-preset="boss">Scission</button><button data-preset="phase">Phase II</button><button data-preset="random">Hasard</button></div>
 <div class="controls"><label>Combo prêt à jouer<select id="combo"><option value="">Choisir un exemple</option>${opt(Object.fromEntries(Object.entries(recipes).map(([id, o]) => [id, o.name])))}</select></label>${select('Conducteur', 'conduct', { 0: 'Non', 1: 'Oui' })}</div>
 <div class="controls">${select('Rencontre', 'foe', foes)}${select('Décor', 'realm', realms)}${select('Événement', 'rule', { native: 'Règle du lieu', ...Object.fromEntries(Object.entries(rules).map(([i, v]) => [i, v[0]])) })}${select('Fréquence', 'period', { 1: 'Chaque tour', 2: '2 tours', 3: '3 tours', 4: '4 tours' })}</div>
 <div class="controls">${select('Fusion', 'heart79', { '-1': 'Roue originale', ...Object.fromEntries(hearts.map(([name], i) => [i, 'Cœur · ' + name])) })}${select('Arme de fusion', 'weapon79', Object.fromEntries(Object.entries(styles).map(([id, [name]]) => [id, name])))}</div>
 <p>${c.heart79 >= 0 ? 'Le cristal impose son événement. ' + rules[hearts[c.heart79][2]][1] : rules[c.rule]?.[1] || sites[c.foe]?.rule || 'Fracture annoncée en combat libre.'}</p>
 <div class="controls">${select('Anneaux', 'mode', innerModes)}${choice('Héros', 'hero', names(heroes), p.hero)}${choice('Rune', 'runeId', { '-1': 'Aucune', ...names(runes) }, p.runeId ?? -1)}${choice('Seconde rune', 'secondRune', { '-1': 'Aucune', ...names(runes) }, p.secondRune ?? -1)}${select('Niveau des runes', 'lv', levels)}</div>
 <p>${p.runeId >= 0 && p.runeId != null ? runeDesc(p.runeId, c.lv) : 'Cœur neutre'}</p>
 ${c.element ? '<p>Attaques du héros · ' + c.element + ' <button id="clearForce">× Retirer</button></p>' : ''}
 <div class="labWheel">${q.sets[q.index].ids.map((id) => art(id)).join('')}</div>
 <div class="labShort"><button data-tool="wheel">Atelier</button><button data-tool="book">Grimoire</button><button data-tool="draw">Ringpacks</button></div>
 <details><summary>Adversaires et tactiques</summary><div class="controls">${select('Premier adversaire', 'opponent', roster)}${select('Deuxième si présent', 'partner', roster)}${select('Comportement', 'tactics', { 1: 'Tactique', 0: 'Classique' })}</div><p>Les boss gardent leurs deux visages. Le mode classique désactive les nouveaux pouvoirs.</p></details>
 <details><summary>Cartes, sorts et éléments</summary><div class="controls">
 ${choice('Roue', 'model', { '-1': 'Personnalisée', ...wheelNames }, -1)}
 ${select('Niveau des dalles', 'level', { ...levels, 1: 'Collection de test' })}
 ${select('Élément des attaques', 'element', Object.fromEntries(['', 'Feu', 'Eau', 'Glace', 'Foudre', 'Ombre', 'Lumière', 'Poison', 'Terre', 'Arc', 'Marteau', 'Lame'].map((x) => [x, x || 'Selon la dalle'])))}
 ${select('Marque ennemie', 'mark', { '': 'Aucune', water: 'Mouillé', ice: 'Gelé', oil: 'Huilé', poison: 'Empoisonné', fire: 'En feu', shadow: 'Ombre' })}
 ${c.hand.map((v, i) => choice('Sort ' + (i + 1), 'hand' + i, names(spells), v)).join('')}
 ${select('État de la rune', 'coreMode', { '': 'Normal', silence: 'Silence', overload: 'Surcharge', copy: 'Copie', reverse: 'Inversion' })}
 </div></details>
 <details><summary>Paramètres du combat</summary><div class="controls">
 ${num('PV max du héros', 'life', 1, 999)}${num('PV initiaux (plafonnés)', 'hp', 1, 999)}${num('PV par ennemi', 'enemy', 1, 999)}${num('Limite de tours', 'turns', 1, 99)}${num('Élan initial', 'valor', 0, 4)}${num('Graine', 'seed', 1, 99999999)}${num('Orientation', 'shift', 0, 7)}${select('Trait adverse', 'elite', { '-1': 'Selon le lieu', 0: 'Vampirique', 1: 'Sentinelle', 2: 'Épineux' })}${num('Ascension du lieu', 'ascent', 0, 10)}
 </div></details>
 <details><summary>Reliques · ${c.perks.length + c.gear.length} équipées</summary><div class="controls">${checks('gear', { jump: 'Pas spectral', swap: 'Permutation', wake: 'Réveil' })}${checks('perks', Object.fromEntries(Object.entries(passives).map(([id, o]) => [id, o.name])))}</div></details>
 <details><summary>Modifier les huit secteurs intérieurs</summary><div class="controls">${c.pattern.map((v, i) => choice('Siège ' + (i + 1), 'slot' + i, Object.fromEntries(Object.entries(glyphs).map(([k, a]) => [k, a[0]])), v)).join('')}</div></details>
 <div class="labShort"><button data-tool="pack">Collection complète · Tenues, accessoires et fusions</button></div><div class="labShort"><button data-tool="forge">Forge runique</button><button data-tool="learn">Campagne</button><button data-tool="trip">Expédition</button></div>
 </article><button id="tryFight" class="primary">Tester le combat</button>`
    root.querySelectorAll('details').forEach((el, i) => (el.open = !!open[i]))
    root.querySelector('article').scrollTop = y
    root
      .querySelectorAll('[data-tool]')
      .forEach((el) => (el.onclick = () => handlers[el.dataset.tool]()))
    root.querySelector('#leaveLab').onclick = handlers.leave
    root.querySelector('#combo').onchange = (e) => {
      if (e.target.value) demo(q, e.target.value)
      draw()
    }
    if (c.element)
      root.querySelector('#clearForce').onclick = () => {
        c.element = ''
        draw()
      }
    root.querySelector('#labReset').onclick = handlers.reset
    root.querySelector('#tryFight').onclick = () =>
      handlers.start(experiment(q))
    root.querySelectorAll('[data-preset]').forEach(
      (el) =>
        (el.onclick = () => {
          const k = el.dataset.preset
          c.opponent = c.partner = ''
          if (k === 'random') {
            const pick = (a) => a[Math.floor(Math.random() * a.length)]
            Object.assign(c, {
              foe: pick(Object.keys(foes)),
              realm: pick(range(6)),
              seed: pick(range(9999)) + 1,
              rule: pick(Object.keys(rules)),
              element: '',
              mark: '',
              mode: pick(Object.keys(innerModes)),
            })
            p.hero = pick(range(heroes.length))
            p.runeId = pick(range(36))
          } else if (k === 'boss')
            Object.assign(c, {
              foe: 'janus',
              rule: 'native',
              realm: 5,
              mode: 'free',
              mark: '',
              element: '',
              shift: 0,
            })
          else demo(q, k === 'phase' ? 'phase' : 'shock')
          draw()
        }),
    )
    root.querySelectorAll('[data-set]').forEach(
      (el) =>
        (el.onchange = () => {
          const key = el.dataset.set
          c[key] = el.checked
            ? [...c[key], el.value]
            : c[key].filter((x) => x !== el.value)
          draw()
        }),
    )
    root.querySelectorAll('[data-config]').forEach(
      (el) =>
        (el.onchange = () => {
          const k = el.dataset.config
          const v =
            el.type === 'number'
              ? Math.max(+el.min, Math.min(+el.max, Math.floor(+el.value)))
              : el.value
          if (k === 'hero' || k === 'runeId' || k === 'secondRune') p[k] = +v
          else if (k === 'model') {
            if (+v >= 0)
              q.sets[q.index] = { name: wheelNames[v], ids: wheels[v].slice() }
          } else if (k.startsWith('hand')) {
            const i = +k.slice(4),
              j = c.hand.indexOf(+v)
            if (j >= 0) c.hand[j] = c.hand[i]
            c.hand[i] = +v
          } else if (k.startsWith('slot')) c.pattern[+k.slice(4)] = v
          else c[k] = typeof c[k] === 'number' ? +v : v
          if (el.type === 'number') {
            el.value = c[k]
            return
          }
          draw()
        }),
    )
  }
  draw()
}
