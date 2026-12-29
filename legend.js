import { display, glyph } from './alignment.js'
import { intent } from './rules.js'
const sections = [
  [
    'Action · bord extérieur',
    {
      Épée: '10 de base. Après une autre arme, gagne 3. Répéter une arme réduit sa puissance.',
      Marteau:
        '11 de base. Détruit jusqu’à 8 de protection avant de frapper. Sur une cible gelée, ajoute 7 et brise le gel.',
      Arc: '9 de base. Tire après les boucliers, avant les autres armes. Un ennemi vaincu perd son action.',
      Bouclier:
        'Protège de 10. Votre garde renvoie une partie des dégâts bloqués et prépare une riposte au tour suivant.',
      Soin: 'Rend jusqu’à 11 PV de base. Deux doses au départ pour vous, une par ennemi. Attention au gaspillage.',
      Vide: 'La figurine passe son action. Placez-le devant un ennemi dangereux. Sa prochaine attaque gagne 4 si elle suit immédiatement le Vide.',
    },
  ],
  [
    'Élément · anneau du milieu',
    {
      Feu: 'Ajoute 2 à une attaque. Pas de brûlure différée.',
      Eau: 'Une blessure mouille la cible. Préparez la Foudre au tour suivant.',
      Foudre:
        'Sur une cible mouillée, ajoute 6, retire l’humidité et inflige 5 à l’autre ennemi encore en vie.',
      Glace:
        'Une blessure gèle la cible et réduit son attaque de 3. Enchaînez avec le Marteau.',
      Terre: 'Ajoute 5 au Bouclier. Aucun bonus de base sur une arme.',
      Ombre:
        'Récupérez jusqu’à 2 PV sur une frappe qui blesse. Cumulable avec Drain.',
    },
  ],
  [
    'Propriété · près du cœur',
    {
      Simple:
        'Aucun changement. L’action et son élément fonctionnent normalement.',
      Double:
        'Ajoute la moitié de la valeur de base, arrondie vers le bas. Une Épée passe de 10 à 15 avant les autres effets.',
      Zone: 'Si la cible est un ennemi, 60 % de la puissance touche aussi son allié en vie. Peut aussi propager un soin ou une garde adverse.',
      Écho: 'Ajoute 8 si la figurine répète son action du tour précédent. La fatigue des armes reste applicable.',
      Percée:
        'Les dégâts traversent le bouclier. Utile quand la cible est protégée.',
      Drain:
        'Une frappe qui blesse rend jusqu’à 3 PV. Avec Ombre, jusqu’à 5, sans dépasser les dégâts infligés.',
    },
  ],
]
export const cardIcon = (ring) =>
  '<svg viewBox="0 0 24 24"><path d="' +
  (ring
    ? 'M20 5v6h-6M20 11a8 8 0 1 0-2 7'
    : 'M12 1v6m0 10v6M1 12h6m10 0h6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M11 12h2') +
  '"/></svg>'
const marks = [
  [
    '◆',
    'Cible',
    'Le losange devant un nom indique qui vous visez. Touchez un autre ennemi pour changer.',
  ],
  [
    '1 2 3',
    'Ordre',
    'Les figurines agissent par numéro croissant. Les doubles chevrons signalent un ennemi plus rapide que vous.',
  ],
  [
    '65 → 52',
    'Vie',
    'PV actuels puis PV prévus après les actions. Entre parenthèses, la variation nette.',
  ],
  [
    '◈',
    'Garde',
    'Protection disponible. Un bouclier suivi de 15 → 3 donne 15 de garde à la figurine numéro 3.',
  ],
  [
    '✓ / !',
    'Variation',
    'Une coche signale une amélioration pour vous, un point d’exclamation une dégradation par rapport au plan précédent.',
  ],
  [
    '◇',
    'PA',
    'Les gemmes bleues sont vos points d’action. Le chiffre bleu sur la carte indique son coût.',
  ],
  [
    cardIcon(false),
    'Carte sur ennemi',
    'Déposez sur une figurine adverse, puis confirmez.',
  ],
  [
    cardIcon(true),
    'Carte sur anneau',
    'Déposez sur une couronne, puis confirmez.',
  ],
  [
    '↻ ↺',
    'Sens',
    '↻ suit les aiguilles d’une montre, ↺ tourne en sens inverse. Le chiffre indique le nombre de crans.',
  ],
  [
    '↔',
    'Échange',
    'Deux positions vont être échangées. Consultez le bandeau pour voir le prochain tour.',
  ],
  [
    '☽',
    'Malédiction',
    'PV perdus en fin de tour si un ennemi survit. La protection ne les absorbe pas.',
  ],
]
export function legend(modal, s) {
  const hero = s && intent(s, 0)
  const current = hero ? [hero.action, hero.element, hero.property] : []
  const all = Object.assign({}, ...sections.map((x) => x[1]))
  modal(
    'Pictogrammes',
    `<div id="legend"><div class="legendTabs"><button id="symbols">Anneaux</button><button id="signs">Combat</button></div><div id="legendBody"></div></div>`,
  )
  const root = document.querySelector('#legendBody')
  const tab = (signs) => {
    document.querySelector('#symbols').setAttribute('aria-pressed', !signs)
    document.querySelector('#signs').setAttribute('aria-pressed', signs)
    if (signs) {
      root.innerHTML = marks
        .map(
          ([icon, name, desc]) =>
            `<div class="markRow"><i>${icon}</i><div><b>${name}</b><br>${desc}</div></div>`,
        )
        .join('')
      return
    }
    root.innerHTML =
      `<div id="meaning" aria-live="polite"></div>` +
      sections
        .map(
          ([title, items]) =>
            `<h4>${title}</h4><div class="symbolGrid">${Object.keys(items)
              .map(
                (k) =>
                  `<button data-symbol="${display(k)}" class="${current.includes(k) ? 'equipped' : ''}">${glyph(k)}${display(k)}</button>`,
              )
              .join('')}</div>`,
        )
        .join('')
    const meaning = root.querySelector('#meaning')
    meaning.innerHTML = hero
      ? '<b>Votre ligne · ' +
        current.map(display).join(' · ') +
        '</b><br>Résultat prévu · ' +
        display(hero.label) +
        '. Touchez un symbole pour le comprendre.'
      : '<b>De la figurine vers le centre</b><br>Que fait-elle ? Avec quel élément ? Quel bonus ? Touchez un symbole.'
    for (const el of root.querySelectorAll('button'))
      el.onclick = () => {
        const key = el.dataset.symbol
        for (const b of root.querySelectorAll('button'))
          b.setAttribute('aria-pressed', b === el)
        meaning.innerHTML =
          '<b>' + key + '</b> · ' + all[key === 'Force' ? 'Double' : key]
        meaning.closest('dialog').scrollTop = 0
      }
  }
  document.querySelector('#symbols').onclick = () => tab(false)
  document.querySelector('#signs').onclick = () => tab(true)
  tab(false)
}
