import {
  create,
  maneuver,
  resolve,
  wheels,
  wheelNames,
  encounters,
  cards,
} from './engine.js'
import assert from 'node:assert/strict'

// Les permutations, bonds et réveils sont évalués à part, après les
// manœuvres ordinaires. Ce joueur n'anticipe pas au-delà du tour courant.
function* plans(s, walk, relic, fixed) {
  function* basic(d, moves = 0) {
    yield [d, moves]
    if (fixed) return
    for (const dir of [-1, 1]) {
      let q = d
      while ((q = maneuver(q, { type: 'turn', n: dir }))) yield [q, moves]
    }
  }
  yield* basic(s)
  if (walk && !fixed)
    for (const dir of [-1, 1]) {
      let q = s
      for (let i = 1; i <= 2; i++) {
        q = maneuver(q, { type: 'move', n: (q.units[0].slot + dir) & 7 })
        if (!q) break
        yield* basic(q, i)
      }
    }
  if (relic && s.used.length < 2) {
    // Ces politiques économisent les deux reliques pour des coups décisifs.
    for (const type of relic)
      if (!s.used.includes(type)) {
        for (let n = 0; n < 8; n++) {
          const q = maneuver(s, { type, n })
          if (q) yield [q, 0]
        }
      }
  }
}

function run(policy, ids, index, seed) {
  let s = create(ids, index, seed, seed % 8)
  const moves = policy !== 'Roue seule'
  const relic =
    policy === 'Réveil + bond'
      ? ['wake', 'jump']
      : policy === 'Échange + bond'
        ? ['swap', 'jump']
        : null
  let x = (seed + 1) >>> 0
  function random() {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
  const history = []
  let noHit = true,
    walked = 0,
    cycles = 0,
    guard = 0,
    config = 0
  while (!s.result) {
    let best = -Infinity,
      plan
    for (const [draft, steps] of plans(
      s,
      moves,
      relic,
      policy === 'Immobile',
    )) {
      config++
      for (const [i, t] of s.units.entries()) {
        if (!i || !t.hp) continue
        const { next, events } = resolve(draft, i)
        const [h, a, b] = next.units
        const enemy = a.hp + (index === 3 ? 0 : b?.hp || 0)
        const defense =
          policy === 'Assaut' ? 0.12 : policy === 'Prudence' ? 2 : 1
        let score =
          h.hp * defense -
          enemy -
          (a.shield + (b?.shield || 0)) * 0.3 -
          (a.hp && b?.hp && index !== 3 ? 4 : 0) -
          (next.used.length - s.used.length) * 2
        if (next.result === 'Victoire') score += 1e4
        if (next.result === 'Défaite') score -= 1e4
        if (policy === 'Hasard') score = 0
        if (policy === 'Erreur T1' && s.turn === 1) score = -score
        score += random() * 0.001
        if (score > best) {
          best = score
          plan = { next, events, steps }
        }
      }
    }
    const { events, next, steps } = plan
    const action = events[0]
    const c = cards[action.card]
    if (!action.paused && (c.kind === 'guard' || c.guard || c.selfGuard))
      guard++
    if (
      events.some(
        (e) => e.actor && !e.paused && cards[e.card].kind === 'attack',
      )
    )
      noHit = false
    walked += steps
    // Cycle = deux blocs consécutifs de 2 ou 3 alignements identiques
    // (toutes les cartes sous les figurines vivantes, états compris).
    history.push(
      events
        .map((e) => e.actor + '@' + e.card + (e.paused ? 'x' : ''))
        .join(','),
    )
    if (
      [2, 3].some(
        (n) =>
          history.length >= 2 * n &&
          history.slice(-n).join('|') === history.slice(-2 * n, -n).join('|'),
      )
    )
      cycles = 1
    s = next
    assert.ok(s.turn <= s.limit)
    const occupied = s.units.filter((u) => u.hp)
    assert.equal(new Set(occupied.map((u) => u.slot)).size, occupied.length)
    if (index === 3) assert.equal(s.units[1].hp, s.units[2].hp)
  }
  return {
    turns: s.turn,
    win: +(s.result === 'Victoire'),
    draw: +(s.result === 'Égalité'),
    noHit: +(s.result === 'Victoire' && noHit),
    hp: s.units[0].hp,
    cycles,
    walked,
    guard,
    relic: s.used.length,
    config,
  }
}
const samples = Number(process.argv[2] || 32)
assert.ok(Number.isInteger(samples) && samples > 0)
const policies = [
  'Roue seule',
  'Manœuvres',
  'Réveil + bond',
  'Échange + bond',
  'Assaut',
  'Prudence',
  'Erreur T1',
  'Hasard',
  'Immobile',
]
console.log(
  samples * policies.length * wheels.length * encounters.length,
  'combats •',
  samples,
  'graines par cas, huit orientations',
)
console.log('Colonnes •', encounters.map((e) => e.name).join(' | '))
console.log(
  'Victoire %, nul %, tours, PV finaux, victoire sans attaque ennemie % des essais, boucle 2/3 tours %, pas par combat, gardes par combat, reliques par combat, plans par tour hors ciblage',
)
console.log(
  'Erreur T1 choisit le pire premier coup. Les deux politiques de reliques les comparent aux manœuvres sans les cumuler avec un autre geste au même tour.',
)
function report(batch) {
  const total = (k) => batch.reduce((a, b) => a + b[k], 0)
  const pct = (k) => Math.round((total(k) * 100) / batch.length)
  const mean = (k) => (total(k) / batch.length).toFixed(1)
  return [
    pct('win'),
    pct('draw'),
    mean('turns'),
    mean('hp'),
    pct('noHit'),
    pct('cycles'),
    mean('walked'),
    mean('guard'),
    mean('relic'),
    (total('config') / total('turns')).toFixed(1),
  ].join(' ')
}
for (const p of policies) {
  console.log(p)
  const all = encounters.map(() => [])
  for (const [i, ids] of wheels.entries()) {
    let line = wheelNames[i].padEnd(16)
    for (let e = 0; e < encounters.length; e++) {
      const batch = Array.from({ length: samples }, (_, seed) =>
        run(p, ids, e, seed),
      )
      all[e].push(...batch)
      line += ' | ' + report(batch)
    }
    console.log(line)
  }
  console.log('Ensemble'.padEnd(16) + ' | ' + all.map(report).join(' | '))
}
