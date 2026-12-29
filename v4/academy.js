import { create, wheels } from './engine.js'
import { enchant, starter } from './hand.js'
import { affinityBonus } from './magic.js'
export const chapters = ['L’éveil', 'La maîtrise', 'Les épreuves']
export const lessons = [
  [
    'La roue',
    'Tournez ↻ une fois. Vous prenez la Lame de bronze et le Squelette perd sa Lame de feu.',
    0,
    ['Squelette'],
    [8],
    0,
  ],
  [
    'Le premier pas',
    'Touchez le siège + en bas à droite. Seul votre chevalier change de carte.',
    0,
    ['Squelette'],
    [8],
    0,
  ],
  [
    'Les os fragiles',
    'Le Squelette craint le Marteau. Cherchez ses 3 dégâts supplémentaires.',
    0,
    ['Squelette'],
    [10],
    0,
  ],
  [
    'La première étincelle',
    'Glissez Braise sur le plateau. Le sort renforce votre attaque. Résoudre confirme le tout.',
    0,
    ['Vampire'],
    [13],
    0,
  ],
  [
    'Les deux visages',
    'Janus joue deux cartes mais partage ses PV. Visez le visage le moins protégé.',
    3,
    ['Janus I', 'Janus II'],
    [24, 24],
    5,
  ],
  [
    'La double menace',
    'Touchez un ennemi pour changer de cible. Éliminez-le avant son action.',
    1,
    ['Gobelin', 'Vagabond'],
    [13, 14],
    0,
  ],
  [
    'Pluie d’acier',
    'Utilisez Marée sur une attaque, puis Foudre sur la cible mouillée lors d’une autre attaque.',
    0,
    ['Automate'],
    [26],
    2,
  ],
  [
    'Le talisman',
    'Contretemps donne +3 dégâts après une protection. Les deux reliques actives se jouent une fois chacune.',
    1,
    ['Mage', 'Spectre'],
    [16, 13],
    4,
  ],
  [
    'Les portes du gel',
    'Les dalles sous les combattants doivent passer un tour libres pour se recharger. Remontoir peut en réveiller une.',
    2,
    ['Gardien', 'Archer'],
    [18, 16],
    3,
  ],
  [
    'L’horloge',
    'Surveillez les gravures de Janus. Une attaque gravée profite aussi à ses deux visages.',
    3,
    ['Janus I', 'Janus II'],
    [40, 40],
    5,
  ],
  [
    'La ligne de front',
    'Le Gardien protège son allié. Vainquez son allié avant la fin du cinquième tour.',
    2,
    ['Gardien', 'Mage'],
    [21, 22],
    1,
  ],
  [
    'Le prix du sang',
    'Le Vampire craint le feu. Éliminez ses deux serviteurs et lui en huit tours.',
    1,
    ['Vampire', 'Golem', 'Gobelin'],
    [20, 16, 10],
    0,
  ],
  [
    'Le sanctuaire',
    'Une attaque sous le sceau du givre commence éteinte. Brisez la garde du Golem.',
    2,
    ['Golem', 'Spectre'],
    [24, 22],
    3,
  ],
  [
    'Trois lames',
    'Leurs résistances diffèrent. Exploitez une attaque de zone pour toucher toute la troupe.',
    1,
    ['Assassin', 'Automate', 'Vagabond'],
    [20, 18, 16],
    4,
  ],
  [
    'Le dernier rouage',
    'À mi-vie, Janus vise trois sièges. Écartez-vous des croix pour éviter les explosions.',
    3,
    ['Janus I', 'Janus II'],
    [54, 54],
    5,
  ],
]
export function school(i, data) {
  const [, , mode, names, life, realm] = lessons[i]
  const s = create(wheels[0], mode, 1001 + i, 0)
  s.lesson = i
  s.realm = realm
  if (names.length === 3) s.units.push({ ...s.units[1], slot: 0 })
  names.forEach((name, j) =>
    Object.assign(s.units[j + 1], { name, hp: life[j], max: life[j] }),
  )
  s.units[0].hp = s.units[0].max = i < 5 ? 28 : 32
  if (i === 2) [s.ids[1], s.ids[4]] = [s.ids[4], s.ids[1]]
  if (i === 3 || i === 6) [s.ids[3], s.ids[4]] = [s.ids[4], s.ids[3]]
  if (i >= 2)
    enchant(s, i < 10 ? { profile: { hero: 0, deck: starter() } } : data)
  if (i === 2) delete s.book
  if (i < 4) s.upcoming.turn = 10
  if (i === 3 || i === 6 || i === 8) {
    const hand = i === 3 ? [0, 4, 5] : i === 6 ? [6, 7, 5] : [8, 1, 2]
    s.book.hand = hand
    s.book.draw = starter().filter((n) => !hand.includes(n))
  }
  if (i === 7) s.passives = ['riposte']
  if (i === 10) {
    s.hunt = 2
    s.limit = 5
  }
  if (i === 11) s.limit = 8
  if (i === 12) s.spent = [0]
  if (i === 14) {
    s.boss = true
    s.title = 'Janus'
    s.trip = 'janus'
  }
  return {
    base: s,
    start: s,
    target: s.hunt || 1,
    offset: 0,
    gear: i < 7 ? [] : data.gear.slice(),
    history: [],
    log: [],
  }
}
export function prompt(s, r) {
  if (s.lesson == null || s.result) return null
  const i = s.lesson
  if (i >= 4 || s.turn !== 1) return null
  const good = [
    s.ids[4] === 3 && s.units[0].slot === 4,
    s.units[0].slot === 3 && s.ids[3] === 3,
    affinityBonus(s, 1) > 0,
    s.spell === 0,
  ][i]
  return good
    ? [
        'La lame est à vous. Résolvez.',
        'L’ennemi garde sa carte. Résolvez.',
        'Marteau 7 + faiblesse 3. Résolvez.',
        'Braise et faiblesse au feu. Résolvez.',
      ][i]
    : r.history.length
      ? 'Annulez pour retrouver le geste indiqué.'
      : [
          'Touchez la flèche ↻ à droite.',
          'Touchez le + en bas à droite.',
          'Repérez +3 Marteau sous le Squelette.',
          'Glissez Braise sur la roue.',
        ][i]
}
export function academy(data, save, go, leave) {
  const root = document.querySelector('#school')
  const cleared = (data.profile.lessons ||= [])
  let chapter = Math.min(2, Math.floor(cleared.length / 5))
  function draw() {
    root.innerHTML = `<header><button id="leaveSchool" aria-label="Retour">‹</button><b>Campagne</b><span>${cleared.length}/15</span></header>
 <div class="libTabs">${chapters.map((c, i) => `<button data-chapter="${i}" aria-pressed="${chapter === i}">${c}</button>`).join('')}</div>
 <div class="libScroll"><p>${['Cinq duels pour apprendre. Votre roue et vos sorts sont fournis.', 'Maîtrisez les sorts, les positions et les reliques.', 'Votre grimoire et votre archétype entrent en jeu.'][chapter]}</p>
 <div class="missions">${lessons.map(([name, desc, , , , zone], i) => (Math.floor(i / 5) !== chapter ? '' : `<button data-lesson="${i}" style="--x:${(zone % 3) * 50}%;--y:${zone >= 3 ? 100 : 0}%"><b>${cleared.includes(i) ? '✓' : i + 1} · ${name}</b><small>${desc}</small></button>`)).join('')}</div>
 <p>Chaque première victoire rapporte de l’expérience. Terminez un chapitre pour gagner un Ringpack supplémentaire.</p></div>`
    root.querySelector('#leaveSchool').onclick = leave
    root.querySelectorAll('[data-chapter]').forEach(
      (b) =>
        (b.onclick = () => {
          chapter = +b.dataset.chapter
          draw()
        }),
    )
    root
      .querySelectorAll('[data-lesson]')
      .forEach((b) => (b.onclick = () => go(+b.dataset.lesson)))
  }
  draw()
}
