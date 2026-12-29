import { cards, create, resolve } from './engine.js'
import { spells, usable } from './magic.js'
import { runes, runeStart } from './runes.js'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'

function scene(seed, id, actor = 0) {
  let r = Math.imul(seed + 83, 0x9e3779b1) >>> 0
  const rand = (n) => {
    r = (Math.imul(r, 1664525) + 1013904223) >>> 0
    return Math.floor((n * r) / 4294967296)
  }
  const pool = cards.map((c) => c.id).filter((k) => k !== id)
  const ids = Array.from(
    { length: 7 },
    () => pool.splice(rand(pool.length), 1)[0],
  )
  const s = create(undefined, seed % 3, seed + 1)
  Object.assign(s, {
    magic: true,
    alchemy: true,
    heroClass: rand(5),
    points: rand(3),
    turn: rand(5) + 1,
  })
  s.upcoming.turn = s.turn + rand(2)
  const seats = [0, 1, 2, 3, 5, 6, 7]
  for (const [i, u] of s.units.entries()) {
    if (i) u.slot = seats.splice(rand(seats.length), 1)[0]
    u.hp = [u.max, u.max - 2, Math.floor(u.max / 2), 5][rand(4)]
    if (i && rand(3) === 0) {
      u.shield = rand(9) + 2
      u.owner = i
    }
  }
  s.origin = rand(2) ? 4 : 3
  ids.splice(s.units[actor].slot, 0, id)
  s.ids = ids
  if (rand(5) === 0) s.marks = [id]
  const mark = [
    'water',
    'oil',
    'shadow',
    'poison',
    'ice',
    'fire',
    null,
    null,
    null,
    null,
  ][rand(10)]
  if (mark === 'water') s.units[1].wet = true
  else if (mark) s.units[1].mark = mark
  return s
}
const lives = (s) =>
  s.units[0].hp - s.units.slice(1).reduce((a, u) => a + u.hp, 0)
const tactical = (s) =>
  JSON.stringify([
    s.ids,
    s.upcoming,
    s.points,
    s.spent,
    s.units.map((u) => [
      u.slot,
      u.shield,
      u.wet,
      u.mark,
      u.conductor,
      u.thorns,
    ]),
  ])
const compact = (s) => ({ hp: lives(s), position: tactical(s) })
function measure(rows, edit) {
  let n = 0,
    hp = 0,
    other = 0
  for (const { s, ref } of rows) {
    const a = edit(s)
    if (!a) continue
    n++
    const next = resolve(a).next
    assert.ok(
      next.units.every(
        (u) => Number.isFinite(u.hp) && u.hp >= 0 && u.hp <= u.max,
      ),
    )
    const diff = lives(next) - ref.hp
    hp += diff
    if (!diff && tactical(next) !== ref.position) other++
  }
  assert.ok(n)
  return { n, hp: hp / n, other: (100 * other) / n }
}
const build = (s, ref = s) => ({ s, ref: compact(resolve(ref).next) })
const all = Array.from({ length: 600 }, (_, i) => {
  const s = scene(i, i % 60)
  if (Math.floor(i / 60) === 4) s.spent = [i % 60]
  return build(s)
})
const mixed = all.map(({ s }, i) => {
  const id = (17 * i + Math.floor(i / 60)) % 60
  return usable(s, id) ? build({ ...s, spell: id }) : build(s)
})
const vals = (a) => a.map((x) => x.hp.toFixed(2)).join(' | ')
const lines = [
  '# Ringfall 6.3 · Banc d’essai',
  '',
  'Reproduction avec `node v4/balance63.mjs` depuis la racine du dépôt. Les valeurs sont des différences moyennes de PV nets à la fin du tour, en retranchant les PV des ennemis à ceux du joueur, par rapport à une résolution témoin. Une valeur négative favorise les ennemis. Les deux résolutions utilisent les mêmes positions et les mêmes choix. Les effets indirects sont comptés séparément dans la colonne « Plateau seul », en pourcentage de tours où les PV nets restent identiques mais la roue, le calendrier, les PM, les recharges, les positions, les états ou la garde changent.',
  '',
  'Ces mesures comparent des effets immédiats. Elles ne prédisent ni les victoires ni les choix optimaux du tour suivant. Les situations variées, avec et sans blessures, garde et marques, sont synthétiques. Le tirage des dalles, des archétypes et des positions est reproductible. Les trois premières rencontres sont utilisées sans comportement avancé, afin d’isoler les effets.',
  '',
  '## Dalles',
  '',
  'Pour chaque dalle, 60 situations par camp et par niveau. La référence est la même dalle neutralisée. Les colonnes adverses indiquent le risque pour le héros lorsque le premier ennemi joue la carte. Les dalles sans amélioration gardent leur valeur initiale.',
  '',
  '| Dalle | I | II | III | IV | V | Ennemi I | Ennemi II | Ennemi III | Ennemi IV | Ennemi V | Plateau seul I |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
]
for (const c of cards) {
  const results = [0, 1].map((actor) => {
    const samples = Array.from({ length: 60 }, (_, i) => {
      const s = scene(i, c.id, actor)
      return build(s, { ...s, mute: c.id })
    })
    return [1, 2, 3, 4, 5].map((level) =>
      measure(samples, (s) => ({ ...s, cardLevels: { [c.id]: level } })),
    )
  })
  lines.push(
    '| ' +
      c.name +
      ' | ' +
      vals(results[0]) +
      ' | ' +
      vals(results[1]) +
      ' | ' +
      results[0][0].other.toFixed(0) +
      ' % |',
  )
}
lines.push(
  '',
  '## Sorts',
  '',
  '600 alignements par sort, chaque dalle apparaît dix fois devant le héros, dont une fois éteinte. Les moyennes portent uniquement sur les cas jouables, comparés à la même action sans sort. Les 600 cas ne représentent pas la fréquence de pioche.',
  '',
  '| Sort | Jouable / 600 | PV nets | Plateau seul |',
  '|---|---:|---:|---:|',
)
for (const x of spells) {
  const a = measure(all, (s) =>
    usable(s, x.id) ? { ...s, spell: x.id } : null,
  )
  lines.push(
    '| ' +
      x.name +
      ' | ' +
      a.n +
      ' | ' +
      vals([a]) +
      ' | ' +
      a.other.toFixed(0) +
      ' % |',
  )
}
lines.push(
  '',
  '## Runes',
  '',
  'Les mêmes 600 situations par niveau, avec un sort candidat lancé si compatible, comparées au même tour sans rune. Une rune de plateau est évaluée pour les deux camps simultanément. Les effets différés comme Écho sont surtout visibles dans la dernière colonne.',
  '',
  '| Rune | I | II | III | IV | V | Plateau seul V |',
  '|---|---:|---:|---:|---:|---:|---:|',
)
for (const r of runes) {
  const res = [1, 2, 3, 4, 5].map((level) =>
    measure(mixed, (s) => runeStart({ ...s, core: { id: r.id, level } })),
  )
  lines.push(
    '| ' +
      r.name +
      ' | ' +
      vals(res) +
      ' | ' +
      res[4].other.toFixed(0) +
      ' % |',
  )
}
lines.push(
  '',
  '## Décisions de la version 6.3',
  '',
  'Le même protocole a été exécuté avant et après réglage des sorts et des runes. Les chiffres ci-dessous décrivent cette comparaison initiale. Les tableaux détaillés sont recalculés à chaque exécution.',
  '',
  '- Fissure avait un gain de 6,30 PV nets contre 4,67 pour Rouille. Après ajustement, Fissure brise toute la garde avec +2 dégâts (4,88 PV nets). Rouille ajoute +3 et brise jusqu’à six points (5,35 PV nets). Une garde lourde favorise Fissure. Une cible exposée favorise Rouille.',
  '- Canon passait devant Corbeau même pour les dégâts secondaires. Les dégâts de zone passent respectivement à 3 et 4. Le gain de Canon passe de 5,52 à 4,94 PV nets et celui de Corbeau de 2,31 à 3,28 sur leurs cas compatibles respectifs.',
  '- Dragon V donnait cinq points de garde en plus de trois dégâts. La garde passe à trois. Prédateur demande désormais de réduire la cible à 75 % de sa vie ou moins. Les gains mesurés passent de 1,48 à 1,25 et de 1,21 à 0,65 au niveau V.',
  '- Distillation tient compte du soin supplémentaire des dalles améliorées pour décider si le sort peut être joué. Le banc principal des sorts utilise les dalles de base. Un test dédié couvre les soins améliorés.',
  '- Lame de feu reste à surveiller. Sa valeur offensive élevée est aussi un risque quand elle tombe devant les adversaires. La rune Éternité apparaît très forte sur un tour isolé, mais son annulation est unique par combat. Harmonie V aide souvent les adversaires dans ces positions aléatoires. Une étude de parties complètes avec des roues spécialisées serait nécessaire avant de réviser ces effets.',
)
writeFileSync('BALANCE63.md', lines.join('\n') + '\n')
