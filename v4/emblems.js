import { familyOf } from './magic.js'

// Une seule silhouette par famille, partagée par le plateau WebGL et les fiches SVG.
const emblems = {
  Arc: [
    '#ffdc84',
    'M1 4 Q20 3 20 23 L23 23 Q23 1 1 1 Z M1 4 L3 3 L21 21 L20 23 Z M1 20 L14 7 L12 5 L20 4 L19 12 L17 10 L4 23 L1 23 Z',
  ],
  Marteau: [
    '#ffab69',
    'M1 9 L9 1 L12 4 L4 12 Z M7 11 L13 5 L20 12 L14 18 Z M14 20 L22 12 L24 14 L16 22 Z M0 20 L9 11 L13 15 L4 24 Z',
  ],
  Lame: [
    '#ffcf98',
    'M21 1 H23 V6 L12 17 L15 20 L12 22 L8 18 L4 23 L1 20 L6 15 L2 11 L4 8 L7 11 L17 1 Z',
  ],
  Feu: [
    '#ff8650',
    'M11 0 Q20 5 17 12 L21 8 C26 18 19 24 13 24 Q18 18 12 13 Q13 17 9 18 L8 15 Q5 20 10 24 C1 23 -1 13 5 7 L6 12 Q13 7 11 0 Z',
  ],
  Foudre: ['#ffe681', 'M11 1 H22 L14 9 H21 L5 24 L10 14 H3 Z'],
  Ombre: ['#dda4ff', 'M17 1 A12 12 0 1 0 23 16 A10 10 0 0 1 17 1 Z'],
  Lumière: [
    '#fff1a7',
    'M12 0 L15 7 L22 2 L17 10 L24 12 L17 15 L22 22 L15 17 L12 24 L9 17 L2 22 L7 15 L0 12 L7 9 L2 2 L9 7 Z',
  ],
  Glace: [
    '#a9ecff',
    'M10 0 H14 V8 L21 4 L23 8 L16 12 L23 16 L21 20 L14 16 V24 H10 V16 L3 20 L1 16 L8 12 L1 8 L3 4 L10 8 Z',
  ],
  Eau: [
    '#76cfff',
    'M12 0 Q21 11 21 15 A9 9 0 0 1 3 15 Q3 11 12 0 Z M6 15 Q6 21 13 21 L13 19 Q9 18 9 15 Z',
  ],
  Percée: ['#ffbd91', 'M23 1 L19 14 L15 12 L4 23 L1 20 L12 9 L10 5 Z'],
  Garde: [
    '#9ce5ff',
    'M12 1 L23 5 Q23 18 12 24 Q1 18 1 5 Z M12 5 L5 8 Q6 15 12 19 Z',
  ],
  Soin: ['#86ffd3', 'M9 1 H15 V9 H23 V15 H15 V23 H9 V15 H1 V9 H9 Z'],
  Rouage: [
    '#e4b7ff',
    'M21 1 V12 H10 L14 8 A6 6 0 1 0 18 15 H23 A11 11 0 1 1 17 5 Z',
  ],
  Repos: [
    '#e0dbfc',
    'M12 1 A11 11 0 1 1 12 23 A11 11 0 1 1 12 1 M4 15 L15 4 A8 8 0 0 0 4 15 M9 20 L20 9 A8 8 0 0 1 9 20',
  ],
}
export function emblem(card) {
  const name = familyOf(card)
  const [ink, path] = emblems[name]
  return {
    name,
    ink,
    path,
    rule: ['Arc', 'Marteau'].includes(name) ? 'nonzero' : 'evenodd',
  }
}
