import { heroes } from './magic.js'
// Le tirage fait partie du plan sauvegardé. Une annulation restaure la graine.
export const starter = () => Array.from({ length: 12 }, (_, i) => i)
export function initBook(p) {
  p.hero ??= 0
  p.learned ??= starter()
  p.deck ??= starter()
  return p
}
function shuffle(book, ids) {
  const a = ids.slice()
  for (let i = a.length - 1; i > 0; i--) {
    book.seed = (Math.imul(book.seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((book.seed / 4294967296) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function enchant(s, data) {
  if (s.magic) return s
  const { hero, deck } = initBook(data.profile)
  s.magic = true
  s.heroClass = hero
  s.units[0].name = heroes[hero].name
  s.origin = s.units[0].slot
  if (hero === 1 && !s.trip) {
    const u = s.units[0]
    u.max = Math.max(1, u.max - 4)
    u.hp = Math.min(u.hp, u.max)
  }
  const b = { seed: s.seed >>> 0, bin: [], discarded: false }
  b.draw = shuffle(b, deck)
  b.hand = b.draw.splice(0, 3)
  s.book = b
  s.spell = null
  return s
}
function replace(book, id) {
  const b = {
    ...book,
    draw: book.draw.slice(),
    bin: book.bin.slice(),
    hand: book.hand.slice(),
  }
  if (!b.draw.length) {
    b.draw = shuffle(b, b.bin)
    b.bin = []
  }
  b.hand[b.hand.indexOf(id)] = b.draw.shift()
  if (b.pin === id) b.pin = null
  b.bin.push(id)
  return b
}
export function manage(s, { type, n }) {
  if (!s.book || s.result || !s.book.hand.includes(n)) return null
  if (type === 'cast' && s.passives?.includes('forbidden')) {
    if (s.spell === n) return { ...s, spell: s.second ?? null, second: null }
    if (s.spell == null) return { ...s, spell: n, second: null }
    return { ...s, second: s.second === n ? null : n }
  }
  if (type === 'cast') return { ...s, spell: s.spell === n ? null : n }
  if (type === 'pin' && s.k97)
    return { ...s, book: { ...s.book, pin: s.book.pin === n ? null : n } }
  if (type !== 'discard' || s.book.pin === n || s.book.discarded) return null
  const book = replace(s.book, n)
  book.discarded = true
  if (s.second != null) {
    if (s.spell === n) return { ...s, book, spell: s.second, second: null }
    if (s.second === n) return { ...s, book, second: null }
  }
  return { ...s, book, spell: s.spell === n ? null : s.spell }
}
export function refreshHand(s) {
  for (const id of s.book.hand)
    if (s.book.pin !== id) s.book = replace(s.book, id)
}
export function refill(s, next) {
  if (!s.book) return
  next.book =
    s.spell != null && s.book.hand.includes(s.spell)
      ? replace(s.book, s.spell)
      : { ...s.book }
  if (s.second != null && next.book.hand.includes(s.second))
    next.book = replace(next.book, s.second)
  delete next.second
  next.book.discarded = false
  next.spell = null
}
