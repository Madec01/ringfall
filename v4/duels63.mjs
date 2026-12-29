import { pick } from './trials.mjs'
import { wheels, encounters, create } from './engine.js'
import { hunts, awaken } from './instinct.js'
import { equipment } from './lab.js'
import { starter, enchant } from './hand.js'
import { randomBoard } from './boards.js'
import assert from 'node:assert/strict'
const N = Number(process.env.N || 10)
for (const [i, f] of [...encounters, ...hunts].entries()) {
  let wins = 0,
    duration = 0,
    attacks = 0
  for (let k = 0; k < N; k++) {
    const profile = { hero: 0, deck: starter() }
    let s = awaken(
      create(wheels[0], f.mode ?? i, Math.imul(0x9e3779b9, k + 1) >>> 0),
      i,
    )
    Object.assign(s, { tactics: true, odyssey: true, alchemy: true })
    enchant(s, { profile })
    equipment(s, profile)
    randomBoard(s)
    while (!s.result) {
      const { next } = pick(s)
      if (next.units[0].hp < s.units[0].hp) attacks++
      assert.ok(next.result || next.turn > s.turn)
      s = next
    }
    wins += Number(s.result === 'Victoire')
    duration += s.turn
  }
  console.log(
    f.name,
    wins + '/' + N,
    (duration / N).toFixed(1) + ' tours',
    attacks + ' tours avec perte nette de vie',
  )
}
