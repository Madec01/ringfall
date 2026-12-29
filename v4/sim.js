import {
  create,
  rotate,
  resolve,
  wheels,
  wheelNames,
  encounters,
  cards,
} from './engine.js'
import assert from 'node:assert/strict'

const sum = (u, field) => u.slice(1).reduce((n, x) => n + x[field], 0)
const living = (units) => units.slice(1).filter((u) => u.hp > 0).length
const policies = {
  Équilibre: ({ next }) => {
    const [hero] = next.units
    return (
      hero.hp -
      sum(next.units, 'hp') +
      hero.shield * 0.04 -
      sum(next.units, 'shield') * 0.3 -
      4 * living(next.units)
    )
  },
  Dégâts: ({ next }) =>
    -sum(next.units, 'hp') - living(next.units) * 4 + 0.08 * next.units[0].hp,
  'Position fixe': ({ d }) => -Math.abs(d),
  Hasard: () => 0,
}
function run(policy, ids, index, seed) {
  let s = create(ids, index, seed, seed % 8),
    x = ((seed + 1) * 1664525) >>> 0
  const random = () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
  let clicks = 0,
    noHit = true,
    repeat = 0,
    last
  while (!s.result) {
    let best = -Infinity,
      plan
    for (const [target, u] of s.units.entries()) {
      if (!target || !u.hp) continue
      if (policy === policies['Position fixe'] && target === 2 && s.units[1].hp)
        continue
      for (let d = -2; d <= 2; d++) {
        const draft = rotate(s, d)
        const { next, events } = resolve(draft, target)
        const action = events[0].card
        const score =
          policy({ next, d }) +
          random() * 0.001 +
          (policy === policies['Hasard'] || policy === policies['Position fixe']
            ? 0
            : next.result === 'Victoire'
              ? 1e4
              : next.result === 'Défaite'
                ? -1e4
                : 0)
        if (score > best) {
          best = score
          plan = { next, d, action, events, target }
        }
      }
    }
    if (last === plan.action && !plan.events[0].paused) repeat++
    last = plan.action
    if (
      plan.events.some(
        (e) => !e.paused && e.actor !== 0 && cards[e.card].kind === 'attack',
      )
    )
      noHit = false
    clicks += Math.abs(plan.d)
    s = plan.next
    assert.ok(s.turn <= s.limit)
  }
  return {
    turn: s.turn,
    win: +(s.result === 'Victoire'),
    draw: +(s.result === 'Égalité'),
    clicks,
    noHit: +(s.result === 'Victoire' && noHit),
    repeat,
  }
}
const samples = Number(process.argv[2] || 256)
assert.ok(Number.isInteger(samples) && samples > 0)
console.log('Colonnes :', encounters.map((e) => e.name).join(' | '))
console.log(
  samples * wheels.length * encounters.length * Object.keys(policies).length,
  'combats • victoire %, nul %, tours, crans/tour, victoire sans attaque ennemie %, même carte activée %',
)
for (const [p, policy] of Object.entries(policies)) {
  console.log(p)
  for (const [i, ids] of wheels.entries()) {
    let line = wheelNames[i].padEnd(11)
    for (let e = 0; e < encounters.length; e++) {
      const batch = Array.from({ length: samples }, (_, seed) =>
        run(policy, ids, e, seed),
      )
      const total = (k) => batch.reduce((a, b) => a + b[k], 0)
      const pct = (k) => Math.round((total(k) * 100) / samples)
      const turns = total('turn')
      line +=
        ' | ' +
        [
          pct('win'),
          pct('draw'),
          (turns / samples).toFixed(1),
          (total('clicks') / turns).toFixed(1),
          pct('noHit'),
          Math.round((100 * total('repeat')) / (turns - samples)),
        ].join(' ')
    }
    console.log(line)
  }
}

console.log(
  'Position fixe sur Équilibre par décalage initial de 0 à 7, taux de victoire (%)',
)
for (let e = 0; e < encounters.length; e++) {
  const results = []
  for (let d = 0; d < 8; d++) {
    let victories = 0
    for (let seed = 0; seed < samples; seed++) {
      let s = create(wheels[0], e, seed, d)
      while (!s.result) s = resolve(s).next
      victories += Number(s.result === 'Victoire')
    }
    results.push(((100 * victories) / samples).toFixed(1))
  }
  console.log(encounters[e].name, results.join(' '))
}
