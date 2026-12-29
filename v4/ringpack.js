import { initRunes, runes } from './runes.js'
import { cards } from './engine.js'

// Les accessoires se superposent à une tenue. Les clés sont stables en sauvegarde.
export const ornaments = [
  ['Cape des astres', { cape: 2, dye: 3 }],
  ['Socle de la forge', { plinth: 1 }],
  ['Aura des braises', { aura: 3 }],
  ['Manteau de givre', { cape: 3, dye: 5 }],
  ['Lame du soleil', { weapon: 2, shield: 2 }],
  ['Couronne du levant', { helm: 3, hair: 2, hairColor: 2 }],
]
export function initGifts(p) {
  initRunes(p)
  p.cardLevels ??= Array(60).fill(1)
  p.cardShards ??= 0
  p.holo ??= []
  p.pieces ??= Array(ornaments.length).fill(0)
  return p
}
export function upgradeCost(p, id) {
  const c = cards[id],
    level = p.cardLevels?.[id] ?? 1
  if (
    !Number.isInteger(id) ||
    !p.owned.includes(id) ||
    !c ||
    !['attack', 'guard', 'heal'].includes(c.kind) ||
    level >= 5
  )
    return null
  return { shards: level + 1, amber: 5 * level }
}
export function upgrade(p, id) {
  const price = upgradeCost(p, id)
  if (!price || p.cardShards < price.shards || p.amber < price.amber)
    return false
  p.cardShards -= price.shards
  p.amber -= price.amber
  p.cardLevels[id]++
  return true
}
export function extras(p, random) {
  initGifts(p)
  const pick = (a) => a[Math.floor(random() * a.length)]
  // Le tirage des bonus suit les trois cartes afin de préserver la garantie de rareté.
  const tier = random()
  const rank = tier < 0.06 ? 3 : tier < 0.22 ? 2 : tier < 0.52 ? 1 : 0
  const rune = pick(
    runes.map((r, i) => (r.rank === rank ? i : -1)).filter((i) => i >= 0),
  )
  const complete = random() < 0.18
  const unlocked = complete && !p.runeLevels[rune]
  const fragments = unlocked ? 0 : complete ? 3 : 1 + Math.floor(random() * 2)
  if (unlocked) p.runeLevels[rune] = 1
  p.fragments[rune] += fragments
  const shards = 1 + p.last.filter((v) => v.value).length
  p.cardShards += shards
  const eligible = p.last.map((d) => d.id).filter((k) => !p.holo.includes(k))
  const holo =
    eligible.length && (p.opened === 1 || random() < 0.2)
      ? pick(eligible)
      : null
  if (holo != null) p.holo.push(holo)
  const gear = ornaments.map((_, i) => i).filter((i) => p.pieces[i] < 2)
  const piece = gear.length ? pick(gear) : null
  if (piece != null) p.pieces[piece]++
  p.gifts = {
    rune,
    unlocked,
    fragments,
    shards,
    holo,
    piece,
    amount: piece == null ? 0 : p.pieces[piece],
  }
}
export function bonusView(p, card) {
  const g = p.gifts
  if (!g) return ''
  const r = runes[g.rune]
  const item =
    g.piece == null
      ? ''
      : ornaments[g.piece][0] + ' · ' + (g.amount === 2 ? 'obtenu !' : '1/2')
  return `<div class="pGifts" style="--ore:${r.color}">
 <div class="pSigil"><svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${r.path}"/></svg>
 <div><b>${r.name}</b><br>${g.unlocked ? 'Rune obtenue' : '+' + g.fragments + ' fragment' + (g.fragments > 1 ? 's' : '') + ' de rune'}</div></div>
 <div>+${g.shards} éclat${g.shards > 1 ? 's' : ''} de dalle</div>
 ${item ? '<div>' + item + '</div>' : ''}${g.holo != null ? '<div class="pFoilText">✦ Hologramme · ' + card(g.holo).name + '</div>' : ''}
 </div>`
}
export function vault(rank = 1, opening = false) {
  const sparks = Array.from(
    { length: 24 },
    (_, i) =>
      '<em style="--turn:' +
      i * 15 +
      'deg;--reach:' +
      (45 + ((i * 13) % 65)) +
      'px;--wait:' +
      ((i * 3) % 11) * 0.018 +
      '"></em>',
  ).join('')
  return `<div class="pVault rank${rank}${opening ? ' pRelease' : ''}" aria-hidden="true">
 <div class="pSky"></div><div class="pWatch"><i></i><i></i><i></i></div>
 <div class="pReliquary"><div class="pBowl"></div><div class="pDepth"></div><div class="pCrown"></div><div class="pLatch"></div><div class="pLight"></div></div>
 ${opening ? '<div class="pSparks">' + sparks + '</div>' : ''}
 </div>`
}
