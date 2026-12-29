import { familyOf } from './magic.js'

// Une seule silhouette par famille, partagée par le plateau WebGL et les fiches SVG.
const emblems = {
  Arc: [
    '#75f9ab',
    'M2 3Q19.5 2 21 22L17 19Q16 6 5 7ZM2 3L21 22H18L1 5ZM1 20L16 5L13 3L23 1L21 11L19 8L4 23H1Z',
  ],
  Marteau: [
    '#ffae62',
    'M1 7L7 1H10L21 12L15 18L4 7L2 9Z M15 20L22 13L24 15L17 22Z M0 20L9 11L13 15L4 24Z',
  ],
  Lame: [
    '#fff2db',
    'M1 20L6 15L3 12L5 10L8 13L17 3L23 1L21 7L11 16L14 19L12 21L9 18L4 23H1Z',
  ],
  Feu: [
    '#ff7454',
    'M11 0 Q20 5 17 12 L21 8 C26 18 19 24 13 24 Q18 18 12 13 Q13 17 9 18 L8 15 Q5 20 10 24 C1 23 -1 13 5 7 L6 12 Q13 7 11 0 Z',
  ],
  Foudre: ['#ca9aff', 'M10 0H22L14 9H21L3 24L9 14H2Z'],
  Ombre: ['#dda4ff', 'M17 1 A12 12 0 1 0 23 16 A10 10 0 0 1 17 1 Z'],
  Lumière: [
    '#fff1a7',
    'M12 0 L15 7 L22 2 L17 10 L24 12 L17 15 L22 22 L15 17 L12 24 L9 17 L2 22 L7 15 L0 12 L7 9 L2 2 L9 7 Z',
  ],
  Glace: [
    '#bdefff',
    'M10 0 H14 V8 L21 4 L23 8 L16 12 L23 16 L21 20 L14 16 V24 H10 V16 L3 20 L1 16 L8 12 L1 8 L3 4 L10 8 Z',
  ],
  Eau: [
    '#55d7ff',
    'M12 0 Q21 11 21 15 A9 9 0 0 1 3 15 Q3 11 12 0 Z M6 15 Q6 21 13 21 L13 19 Q9 18 9 15 Z',
  ],
  Percée: ['#ffbd91', 'M23 1 L19 14 L15 12 L4 23 L1 20 L12 9 L10 5 Z'],
  Garde: [
    '#8ebeff',
    'M12 0L23 4V8Q23 19 12 24Q1 19 1 8V4Z M12 4L5 7Q5 16 12 20Z',
  ],
  Soin: ['#55f6d2', 'M9 1 H15 V9 H23 V15 H15 V23 H9 V15 H1 V9 H9 Z'],
  Rouage: [
    '#e4b7ff',
    'M21 1 V12 H10 L14 8 A6 6 0 1 0 18 15 H23 A11 11 0 1 1 17 5 Z',
  ],
  Repos: [
    '#e0dbfc',
    'M12 1 A11 11 0 1 1 12 23 A11 11 0 1 1 12 1 M4 15 L15 4 A8 8 0 0 0 4 15 M9 20 L20 9 A8 8 0 0 1 9 20',
  ],
}
export function emblem(card, over) {
  const name = Object.hasOwn(emblems, over) ? over : familyOf(card)
  const [ink, path] = emblems[name]
  return {
    name,
    ink,
    path,
    rule: ['Arc', 'Marteau'].includes(name) ? 'nonzero' : 'evenodd',
  }
}
