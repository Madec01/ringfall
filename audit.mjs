import { battle, profile, rng, unpack, award, craft } from './journey.js'
import { cards, resolve, card } from './rules.js'
const random = rng(709)
const states = Array.from({ length: 72 }, (_, i) => {
  const s = battle(profile(), null, i % 3, i % 5, i)
  delete s.deck
  s.turn = 1 + (i % 9)
  s.curse = Math.max(0, s.turn - 5)
  for (const row of s.rings)
    row.push(...row.splice(0, Math.floor(random() * 8)))
  for (const u of s.units) {
    u.hp = Math.ceil((0.25 + random() * 0.75) * u.max)
    u.frozen = +(random() < 0.2)
    u.wet = +(random() < 0.2)
    u.doses = +(random() < 0.6)
    u.shield = random() < 0.25 ? 6 : 0
  }
  return s
})
const score = ({ units: [h, a, b] }) =>
  h.hp - a.hp - b.hp - a.shield / 2 - b.shield / 2
const rank = cards
  .map((c) => {
    let useful = 0,
      total = 0
    for (const s of states) {
      const v = score(resolve(s).next)
      const best = Math.max(
        ...[0, 1, 2]
          .map((k) => card(s, c.id, k))
          .filter(Boolean)
          .map((q) => score(resolve(q).next) - v),
        0,
      )
      total += best
      useful += Number(best > 0)
    }
    return {
      id: c.id,
      name: c.name,
      useful,
      perPA: +(total / 72 / Math.max(1, c.cost)).toFixed(2),
    }
  })
  .sort((a, b) => a.perPA - b.perPA)
let dup = 0,
  unique = 0,
  craftAt = 0
for (let j = 0; j < 100; j++) {
  const p = profile()
  let first = 0
  for (let k = 1; k <= 20; k++) {
    award(p, 110)
    if (!p.packs) p.packs++
    unpack(p, random)
    dup += p.pack.filter((v) => v.value).length
    if (!first && (p.owned.includes(24) || p.amber >= 65)) first = k
    p.pack = null
    delete p.bonus
  }
  unique += p.owned.length
  craftAt += first || 21
}
console.log(
  'Doublons',
  dup / 6000,
  'collection',
  unique / 100,
  'accès rare 24',
  craftAt / 100,
)
console.log(
  process.argv.includes('--all')
    ? JSON.stringify(rank)
    : [...rank.slice(0, 6), ...rank.slice(-6)],
)
