import { boards, forecast, talents } from './boards.js'
export const chapters = [
  [
    'Le premier sceau',
    'Une cloche sonne sous les tombes. Prenez la clef que garde le squelette.',
    0.46,
  ],
  [
    'Le métal vivant',
    'La clef fond dans votre main. Trempez-la dans le brasier des fondeurs.',
    0.55,
  ],
  [
    'La nef noyée',
    'Sous les eaux, la clef tourne seule. Suivez son mouvement jusqu’au nord.',
    0.64,
  ],
  [
    'Le silence blanc',
    'Les gardiens ont pris la serrure dans les glaces. Brisez leur veille.',
    0.72,
  ],
  [
    'La dernière étoile',
    'Orion retient l’aube dans son astrolabe. Abattez-le et son Vigile pour libérer le ciel.',
    0.79,
  ],
]
const realms = [
  [
    '#ebc081',
    'Alignement',
    'Les trois traits dorés relient les combattants à leurs glyphes.',
    'Placez le Vide devant un ennemi pour annuler son action.',
  ],
  [
    '#ff8752',
    'Surchauffe',
    'Les deux secteurs orange donnent le bonus à leurs occupants.',
    'Un ennemi en surchauffe devient moins dangereux si vous lui donnez un bouclier.',
  ],
  [
    '#62ebd5',
    'Marée',
    'Les flèches turquoise annoncent le déplacement après les actions.',
    'Laissez votre prochain glyphe un cran en amont de la flèche.',
  ],
  [
    '#addefe',
    'Gel',
    'Les cadenas bleus indiquent la couronne immobile.',
    'Préparez la couronne qui gèlera au prochain tour.',
  ],
  [
    '#dea2ff',
    'Conjonction',
    'Les étoiles violettes désignent les deux glyphes à réunir.',
    'Séparez les étoiles devant votre ennemi avant de chercher votre propre bonus.',
  ],
  [
    '#ffd15e',
    'Engrenage',
    'Les flèches opposées indiquent les deux mouvements liés.',
    'Pour déplacer Action sans toucher à Élément, tournez Propriété à contresens.',
  ],
]
export function banner(i, subtitle = '') {
  const [color, title] = realms[i]
  return `<div class="realm realm${i} panorama" style="--accent:${color}"><p>${subtitle || title}</p><h2>${boards[i].name}</h2></div>`
}
export function terrainGuide(i, s, next) {
  const [color, label, sign, tip] = realms[i]
  return (
    banner(i) +
    `<div class="legend" style="--accent:${color}"><b>${label}</b> · ${boards[i].desc}<p>${sign}</p>${s ? `<p><b>Tour ${s.turn}</b> · ${forecast(s)}${next && !next.result ? '<br><b>Tour ' + next.turn + '</b> · ' + forecast(next) : ''}</p>` : ''}<p><b>Conseil</b> · ${tip}</p>${s?.boss ? `<p><b>${talents[i][0]}</b> · ${talents[i][2]}</p>` : ''}</div>`
  )
}
