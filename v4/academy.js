import { setBoard } from './boards.js'
import { awaken } from './instinct.js'
import { art, sign, modal } from './cards.js'
import { cards, create, wheels } from './engine.js'
import { enchant, starter } from './hand.js'
export const chapters = ['L’éveil', 'La maîtrise', 'Les épreuves']
export const lessons = [
  [
    'La roue',
    'Tournez ↻ une fois. Vous prenez la Frappe précise et le Squelette perd sa Frappe incendiaire.',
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
    'Le Squelette retire 3 dégâts aux arcs et subit 3 dégâts de plus au marteau.',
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
    'Une attaque sous le sceau du givre commence éteinte. Brisez la garde du Golem et anticipez les échanges de dalles.',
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
    'À mi-vie, Janus scinde la roue. Tournez le petit anneau pour modifier les actions. Évitez les croix.',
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
  if (i >= 6) s.alchemy = true
  s.realm = realm
  if (names.length === 3) s.units.push({ ...s.units[1], slot: 0 })
  names.forEach((name, j) =>
    Object.assign(s.units[j + 1], { name, hp: life[j], max: life[j] }),
  )
  s.units[0].hp = s.units[0].max = i < 5 ? 28 : 32
  if (i === 2) {
    s.ids[1] = 3
    s.ids[3] = 1
    s.ids[4] = 11
  }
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
  if (i >= 10 && i < 14) awaken(s)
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
  if (i >= 4 && i < 14)
    setBoard(
      s,
      [
        'fracture',
        'tide',
        'fracture',
        'echo',
        'ice',
        'charge',
        'swap',
        'blast',
        'swap',
        'fort',
      ][i - 4],
      i === 6 ? 3 : 2,
    )
  if (i === 14) s.splitMode = 'phase'
  if (i === 9 || i === 12 || i === 14) s.core = { id: 0, level: 1 }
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

// Les huit dalles sont celles du combat. Cette préparation est locale à la
// leçon, sans modification de l'Atelier ni du contenu de la collection.
export function arrange(run, ids) {
  const placed = ids.slice()
  run.base = { ...run.base, ids: placed }
  run.start = run.base
  run.arranged = true
}
export function arrangeLesson(run, confirm, reduced = false) {
  const d = modal('Votre roue', '', 'practiceWheel')
  d.classList.toggle('still', reduced)
  const ids = run.base.ids.slice()
  let a = null
  function draw() {
    const ready = ids[4] === 0
    const prompt = ready
      ? 'La lame est devant vous. Le Gobelin reçoit ' + cards[ids[0]].name + '.'
      : a === null
        ? 'Touchez la Frappe incendiaire en haut.'
        : ids[a] === 0
          ? 'Touchez maintenant votre dalle en bas.'
          : 'Touchez une seconde dalle pour les échanger.'
    d.innerHTML =
      '<h2>Votre roue</h2><p aria-live="polite">' +
      prompt +
      '</p><div class="practiceRing"><strong>Gobelin</strong>' +
      ids
        .map(
          (k, i) =>
            '<button data-arrange="' +
            i +
            '" style="--dx:' +
            Math.sin((i * Math.PI) / 4) +
            ';--dy:' +
            -Math.cos((i * Math.PI) / 4) +
            '" class="' +
            (ready
              ? ''
              : i === (a === null ? ids.indexOf(0) : 4)
                ? 'taught'
                : '') +
            '" aria-label="Siège ' +
            (i + 1) +
            ' · ' +
            cards[k].name +
            '" aria-pressed="' +
            (a === i) +
            '">' +
            art(k) +
            sign(k) +
            '</button>',
        )
        .join('') +
      '<strong>Vous</strong></div><p>Le Vampire craint le feu. Les ennemis utilisent aussi vos cartes.</p><button id="readyLesson" class="primary">Combattre</button><button id="restoreLesson">Réinitialiser</button>'
    const swap = (i, j) => {
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
      a = null
      draw()
    }
    d.querySelectorAll('[data-arrange]').forEach((el, i) => {
      let ignore = false
      el.onpointerdown = (e) => el.setPointerCapture(e.pointerId)
      el.onpointerup = (e) => {
        const over = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest('[data-arrange]')
        if (!over || over === el) return
        ignore = true
        swap(i, +over.dataset.arrange)
      }
      el.onclick = () => {
        if (ignore) return
        if (a === null) {
          a = i
          draw()
        } else swap(i, a)
      }
    })
    d.querySelector('#readyLesson').onclick = () => {
      d.oncancel = null
      arrange(run, ids)
      d.close()
      confirm()
    }
    d.querySelector('#restoreLesson').onclick = () => {
      ids.splice(0, 8, ...run.base.ids)
      a = null
      draw()
    }
  }
  // Échap et retour système conservent la disposition de départ.
  d.oncancel = () => {
    d.oncancel = null
    arrange(run, run.base.ids)
    confirm()
  }
  d.onclick = (e) => {
    if (e.target === d) d.querySelector('#readyLesson').focus()
  }
  draw()
}
