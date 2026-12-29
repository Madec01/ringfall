const a = await import(process.argv[2] + '/rules.js')
import * as b from './rules.js'
import { battle, profile, cycle, expedition, finish } from './journey.js'
const { finish: orig } = await import(process.argv[2] + '/journey.js')
import assert from 'node:assert/strict'
let n = 0
for (let board = 0; board < 6; board++)
  for (let seed = 0; seed < 30; seed++) {
    const p = profile(),
      run = { ...expedition(p, false, seed), board, step: seed % 2 ? 6 : 0 }
    let s = battle(p, run, seed % 3)
    while (!s.result && s.turn <= 32) {
      const id = (board * 30 + seed + s.turn) % 120
      s.deck = [id, ...s.deck.filter((v) => v !== id)]
      const k = b.cards[id].kind === 'enemy' ? s.target : seed % 3
      const q = b.card(s, id, k)
      assert.deepEqual(q, a.card(s, id, k))
      s = q || s
      const r = (seed + s.turn) % 3,
        d = s.turn % 2 ? 1 : -1
      assert.deepEqual(b.move(s, r, d), a.move(s, r, d))
      s = b.move(s, r, d) || s
      const result = b.resolve(s)
      assert.deepEqual(result, a.resolve(s))
      n++
      cycle(s, result.next)
      s = result.next
    }
    assert.ok(s.result)
    assert.deepEqual(
      finish(structuredClone(p), s, structuredClone(run)),
      orig(p, s, run),
    )
  }
console.log(n, 'résolutions identiques sur 180 combats')
