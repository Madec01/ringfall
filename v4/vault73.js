import { active } from './company90.js'
// The expedition keeps one inventory and one clock. Only the local map changes.
const rooms = [
  [
    0,
    0,
    'stairs',
    'Escalier de Brumelande',
    'Une clé de verre pend à la rampe. Un seul tour dans une serrure suffira à la briser.',
  ],
  [
    0,
    -1,
    'cage',
    'La cage de Nox',
    '« Ma sœur a forgé cette clé. Sors-moi de là et je panserai tes blessures. »',
  ],
  [
    1,
    -1,
    'forge',
    'La forge scellée',
    'Derrière les barreaux rougeoie la hache de la dernière garde.',
  ],
  [
    1,
    -2,
    'bell',
    'La cloche fendue',
    'Les âmes des mineurs lient le Prévôt à sa cloche. Brisez-la pour les délivrer ou vendez leur silence.',
  ],
  [
    0,
    -2,
    'well',
    'La source pâle',
    'Une seule gorgée reste au fond de la vasque.',
  ],
  [
    2,
    -2,
    'watch',
    'Le poste du geôlier',
    'Sur le mur, une inscription. « Ceux qui reprennent leur solde n’auront pas de tombe. »',
  ],
  [
    1,
    -3,
    'throne',
    'Le trône des chaînes',
    'Le Prévôt attend sa dernière paie. Sa cuirasse protège encore le passage.',
  ],
]
const action = (id, label, disabled = false) => ({ id, label, disabled })
function floor() {
  const cells = rooms.map(([q, r, kind, name], id) => ({
    q,
    r,
    id,
    terrain: 'vault',
    site: { key: kind, kind, name, done: false },
  }))
  for (const c of cells)
    c.near = cells
      .filter(
        (b) =>
          Math.max(
            Math.abs(c.q - b.q),
            Math.abs(c.r - b.r),
            Math.abs(c.q + c.r - b.q - b.r),
          ) === 1,
      )
      .map((b) => b.id)
  return { cells, seen: cells.map((c) => c.id), pos: 0, enemies: [] }
}
const location = (w) => ({
  cells: w.cells,
  seen: w.seen,
  pos: w.pos,
  enemies: w.enemies,
})
export function descend(w) {
  w.surface = location(w)
  Object.assign(w, w.depths || floor())
  delete w.depths
  w.pos = 0
  if (w.keyUsed) return 'Vous retrouvez la prison de verre.'
  return 'Une clé pour deux serrures. Choisissez avec soin.'
}
export function ascend(w) {
  w.depths = location(w)
  Object.assign(w, w.surface)
  delete w.surface
  return 'Retour à Brumelande'
}
export function room(w, id, max) {
  const s = w.cells[id].site
  let text = rooms[id][4],
    a = []
  if (id === 0) {
    if (w.keyUsed)
      text = 'La grille du village est ouverte. Vous pourrez revenir.'
    a.push(action('up', 'Remonter au village'))
  } else if (id === 1 || id === 2) {
    if (w.keyUsed)
      text =
        w.keyUsed === id
          ? id === 1
            ? active(w) === 'nox'
              ? 'Nox vous accompagne. Vous récupérez 3 PV après chaque victoire.'
              : 'Nox a rejoint votre compagnie.'
            : 'La hache est à vous.'
          : 'La clé a été brisée dans l’autre serrure.'
    else {
      text +=
        ' Choix définitif. ' +
        (id === 1
          ? 'Vous renoncez à la hache (+2 dégâts, +1 garde).'
          : 'Vous renoncez aux soins de Nox (+3 PV par victoire).')
      a.push(
        id === 1
          ? action('free', 'Libérer Nox · +3 PV après chaque victoire')
          : action('axe', 'Prendre la hache · +2 dégâts et +1 garde'),
      )
    }
  } else if (s.done)
    text =
      id === 6
        ? w.bell === 'break'
          ? 'Les mineurs sont libres. Il ne reste que le bruit de l’eau.'
          : 'On entend encore les mineurs compter les pièces.'
        : 'Lieu exploré.'
  else if (id === 3) {
    if (!w.keyUsed) text = 'Utilisez d’abord la clé à la cage ou à la forge.'
    else
      a.push(
        action(
          'break',
          'Briser la cloche · −4 PV pour vous, Prévôt à 24 PV',
          w.hp <= 4,
        ),
        action('sellBell', 'Accepter 14 or · Prévôt à 34 PV'),
      )
  } else if (id === 4)
    a.push(action('drink', 'Boire · +12 PV, une seule fois', w.hp >= max))
  else if (id === 5)
    a.push(action('watch', 'Défier le geôlier · 18 PV · butin de garde'))
  else if (!w.bell)
    text = 'La porte ne cédera que lorsque la cloche aura sonné.'
  else
    a.push(
      action(
        'lord',
        'Combattre le Prévôt · ' +
          (w.bell === 'break' ? 24 : 34) +
          ' PV · cuirasse',
      ),
    )
  return { title: s.name, text, actions: id === w.pos && !w.fight ? a : [] }
}
export function vaultAct(w, id, give, max) {
  if (id === 'up') return ascend(w)
  const s = w.cells[w.pos].site
  if (id === 'lord' || id === 'watch') {
    const boss = id === 'lord'
    w.fight = {
      name: boss ? 'Le Prévôt' : 'Le geôlier',
      type: boss ? 'skeleton' : 'goblin',
      level: boss ? 3 : 1,
      enemyHp: boss ? (w.bell === 'break' ? 24 : 34) : 18,
      realm: boss ? 4 : 0,
      loot: boss ? 21 : 15,
      site: s.key,
    }
    return w.fight.name + ' vous défie'
  }
  s.done = true
  if (id === 'drink') {
    const hp = w.hp
    w.hp = Math.min(max, w.hp + 12)
    return '+' + (w.hp - hp) + ' PV'
  }
  if (id === 'free' || id === 'axe') {
    w.keyUsed = w.pos
    w.cells[1].site.done = w.cells[2].site.done = true
    if (id === 'axe') return give(w, 20)
    w.nox = true
    w.partner90 = 'nox'
    return 'Nox vous rejoint · +3 PV après chaque victoire'
  }
  w.bell = id
  if (id === 'break') {
    w.hp -= 4
    return 'Les mineurs sont libres · −4 PV'
  }
  w.gold += 14
  return 'Le pacte est scellé · +14 or'
}
export function vaultQuests(w) {
  const tasks = []
  const add = (title, text, goal, done = false) =>
    tasks.push({ title, text, goal, done })
  if (!w.keyUsed) {
    add('Une clé pour deux', 'Nox ou la forge ?', 1)
    add('La forge scellée', 'Voir l’arme avant de choisir.', 2)
  } else add(w.nox ? 'Nox libérée' : 'La hache du guet', '', w.keyUsed, true)
  add('Le prix du silence', 'Décidez du sort des mineurs.', 3, !!w.bell)
  add('Le dernier salaire', 'Affrontez le Prévôt.', 6, w.cells[6].site.done)
  add('Retour au jour', 'Remontez à Brumelande.', 0)
  add('La source pâle', 'Récupérez jusqu’à 12 PV.', 4, w.cells[4].site.done)
  add('Le geôlier', 'Gagnez un talisman de garde.', 5, w.cells[5].site.done)
  return tasks
}
