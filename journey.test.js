import test from 'node:test'
import assert from 'node:assert/strict'
import {
  profile,
  award,
  unpack,
  craft,
  rng,
  expedition,
  battle,
  cycle,
  finish,
} from './journey.js'
import { cards, move, resolve, aim } from './rules.js'
test('Trois niveaux donnent trois coffrets, les doublons deviennent de l’ambre une seule fois', () => {
  const p = profile()
  assert.equal(award(p, 270), 3)
  assert.equal(p.packs, 3)
  unpack(p, () => 0.99)
  assert.equal(p.packs, 2)
  assert.equal(p.pack.length, 3)
  assert.equal(p.amber, 8)
  const before = structuredClone(p)
  unpack(p)
  assert.deepEqual(p, before)
  assert.equal(craft(p, 22), false)
  p.amber = 30
  assert.equal(craft(p, 22), true)
  assert.equal(craft(p, 22), false)
  assert.equal(p.amber, 0)
})
test('Rare garantie et légendaire au plus tard au 15e pack', () => {
  const p = profile(),
    draw = rng(7)
  p.packs = 1015
  for (let i = 0; i < 1015; i++) {
    unpack(p, i < 15 ? () => 0.995 : draw)
    assert.ok(p.pack.some((a) => cards[a.id].rarity >= 1))
    assert.ok(p.pity < 15)
    if (i === 14) assert.equal(p.pity, 0)
    p.pack = null
  }
})
test('Pioche, persistance, défausse et reprise sur 150 tours', () => {
  const p = profile(),
    s = battle(p)
  for (let i = 0; i < 150; i++) {
    s.used = i % 3 ? s.deck[2] : null
    const next = structuredClone(s)
    cycle(s, next)
    assert.equal(new Set([...next.deck, ...next.discard]).size, 12)
    assert.ok(next.deck.length >= 4)
    Object.assign(s, next)
  }
})
test('Déblocages et défi à graine commune', () => {
  const p = profile(),
    q = profile()
  const r = expedition(p, false, 12)
  assert.equal(r.board, 0)
  q.wins = 50
  q.difficulty = 2
  q.role = 4
  assert.deepEqual(expedition(q, true), expedition(p, true))
  let last = -1
  for (let i = 0; i < 120; i++) {
    let { board } = expedition(q)
    assert.notEqual(board, last)
    last = board
  }
})
test('Bonus quotidien limité et expérience en cas de défaite', () => {
  const p = profile(),
    r = expedition(p, true),
    s = battle(p, r)
  s.boss = true
  s.result = 'Victoire'
  const x = finish(p, s, r)
  assert.equal(x.xp - finish(p, s, r).xp, 30)
  s.result = 'Défaite'
  assert.equal(finish(p, s, r).xp, 20)
})
function options(s, i = 0) {
  if (i === 3) return [s]
  const out = options(s, i + 1)
  for (let d of [-1, 1]) {
    let q = s
    while ((q = move(q, i, d))) out.push(...options(q, i + 1))
  }
  return out
}
test('Six expéditions complètes en exploration par rotations seules', () => {
  for (let board = 0; board < 6; board++) {
    const p = profile(),
      run = { ...expedition(p, false, 7), board, difficulty: 0 }
    for (const step of [0, 2, 4, 6]) {
      run.step = step
      run.hp = Math.min(65, run.hp + 30)
      let s = battle(p, run, (run.code + step) % 3)
      while (!s.result && s.turn < 30) {
        let best = -Infinity,
          chosen
        for (const t of [1, 2]) {
          if (!s.units[t].hp) continue
          for (const q of options(aim(s, t))) {
            const n = resolve(q).next,
              [h, a, b] = n.units
            const score =
              h.hp -
              a.hp -
              b.hp -
              (a.shield + b.shield) / 4 -
              (n.result === 'Défaite' ? 1000 : 0)
            if (score > best) {
              best = score
              chosen = n
            }
          }
        }
        s = chosen
      }
      assert.equal(s.result, 'Victoire', 'Plateau ' + board + ' étape ' + step)
      finish(p, s, run)
    }
    assert.equal(p.completed, 1)
  }
})
import { restore } from './save.js'
test('Transfert manuel du profil et rejet des profils incomplets', () => {
  const p = profile()
  p.packs = 5
  unpack(p, rng(86))
  const file = () => JSON.stringify({ ringfall: 3, profile: p })
  assert.deepEqual(restore(file()), p)
  p.decks[2].push(4)
  assert.throws(() => restore(file()))
})
test('Des talents de boss différents sans modifier les règles du premier combat', () => {
  const expected = [3, 4, 4, 4, 3, 3]
  for (const board of [0, 1, 2, 3, 4, 5]) {
    const s = battle(profile(), { ...expedition(profile()), step: 6, board })
    s.turn = 3
    s.units[2].hp = 0
    s.units[0].wet = 2
    s.units[0].frozen = 2
    s.rings[0][7] = 'Épée'
    s.rings[1][7] = 'Feu'
    s.rings[2][7] = 'Zone'
    const diff =
      resolve({ ...s, boss: false }).next.units[0].hp -
      resolve(s).next.units[0].hp
    assert.equal(diff, expected[board])
  }
})
import { prizes } from './wardrobe.js'
import { chapters } from './campaign.js'
import { tactic } from './tactics.js'
test('La campagne conserve ses cinq victoires et distingue les expéditions', () => {
  const p = profile()
  for (let i = 0; i < chapters.length; i++) {
    let s = battle(p, null, i % 3, i, 711 + i * 3 + (i % 3))
    assert.equal(s.board, i)
    assert.equal(s.boss, i === 4)
    assert.equal(s.units[0].hp, 65)
    finish(p, { ...s, result: 'Défaite' }, null)
    assert.equal(p.chapters, i)
    while (!s.result && s.turn < 30) {
      const score = ({ units: [h, a, b], result }) =>
        h.hp -
        a.hp -
        b.hp -
        (a.shield + b.shield) / 4 -
        (result === 'Défaite' ? 1000 : 0)
      s = [1, 2]
        .map((t) => aim(s, t))
        .filter(Boolean)
        .flatMap((q) => options(q))
        .map((q) => resolve(q).next)
        .sort((a, b) => score(b) - score(a))[0]
    }
    assert.equal(s.result, 'Victoire')
    finish(p, s, null)
    assert.equal(p.chapters, i + 1)
  }
  assert.equal(p.completed, 0)
  assert.equal(restore(JSON.stringify({ ringfall: 3, profile: p })).chapters, 5)
})
test('Les tenues complètent les trois cartes, sans doublons ni perte de progression', () => {
  const p = profile()
  p.packs = prizes.length * 3 + 1
  while (p.packs) {
    unpack(p, rng(p.packs))
    assert.equal(p.pack.length, 3)
    assert.equal(!!p.bonus, p.opened % 3 === 1)
    if (p.packs === 0) assert.equal(p.bonus, 'amber')
    p.pack = null
    delete p.bonus
  }
  assert.equal(p.cosmetics.length, prizes.length)
  assert.deepEqual(new Set(p.cosmetics), new Set(prizes.map((x) => x.id)))
})
test('Chaque carte affiche une catégorie et un conseil', () => {
  for (const card of cards) assert.ok(tactic(card).every(Boolean))
})
