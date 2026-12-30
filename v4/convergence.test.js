import test from 'node:test'
import assert from 'node:assert/strict'
import { create, valid, cards, wheels, rotate, resolve } from './engine.js'
import { converge, mergeWheel, locationHeart } from './convergence.js'
import { equipment } from './lab.js'
import { voyage, embark, paths } from './expedition.js'
import { newWorld, act } from './ashes.js'
import { pairs, runes } from './runes.js'
import { technique } from './techniques.js'
test('La fusion conserve deux favoris, huit identifiants distincts et les quotas des trois origines', () => {
  for (const ids of wheels)
    for (const foes of [
      ['Squelette'],
      ['Gardien', 'Archer'],
      ['Assassin', 'Mage', 'Golem'],
      ['Janus I', 'Janus II'],
    ])
      for (let n = 0; n < 100; n++) {
        const a = mergeWheel(ids, foes, n, n % 10)
        assert.deepEqual(a, mergeWheel(ids, foes, n, n % 10))
        assert.ok(valid(a.wheel))
        assert.deepEqual(
          [0, 1, 2].map(
            (i) => a.wheel.filter((id) => a.origins[id] === i).length,
          ),
          [3, 3, 2],
        )
        assert.deepEqual(a.wheel.slice(3, 5), ids.slice(3, 5))
      }
})
test('Les Marches imposent le cœur du lieu et la prison garde le sien', () => {
  const w = newWorld(317)
  act(w, 'down')
  assert.equal(locationHeart(w), 9)
  act(w, 'up')
  for (const [key, n] of [
    ['mine', 1],
    ['king', 5],
    ['raven', 4],
  ]) {
    w.pos = w.cells.find((c) => c.site?.key === key).id
    assert.equal(locationHeart(w), n)
  }
})
test('Un coup change avec son arme, sans modifier la technique de collection', () => {
  const s = converge(create(), wheels[0], 0, 0, 2)
  const c = cards[1]
  const hit = (i) => technique(s, i, 1, c, 'Marteau', [])
  assert.equal(hit(0).shatter, 7)
  assert.equal(hit(1).shatter, 4)
  assert.equal(c.shatter, 4)
})
test('Les runes personnelles se cumulent sans prendre la place du deuxième sort', () => {
  const s = converge(create(), wheels[0], 1)
  equipment(s, { runeId: 0, secondRune: 1, runeLevels: [1, 1] })
  const turn = rotate(s, 4 - s.ids.indexOf(0))
  assert.equal(turn.second, undefined)
  const e = resolve(turn).events[0]
  assert.match(e.label, /Égide ardente/)
  assert.equal(e.units[0].shield, 2)
  assert.equal(e.power, 12)
  const plain = resolve({ ...turn, coreMode: 'silence' }).events[0]
  assert.equal(plain.power, 11)
  assert.equal(plain.units[0].shield, 0)
  equipment(s, { runeId: 1, secondRune: 1, runeLevels: [1, 1] })
  assert.equal(s.partner, undefined)
})
test('Les 630 paires survivent au rechargement et à la rotation inverse', () => {
  assert.equal(pairs.length, 9)
  for (let a = 0; a < 36; a++)
    for (let b = 0; b < a; b++) {
      const s = create(wheels[0], a % 4, a * 36 + b)
      equipment(s, { runeId: a, secondRune: b, runeLevels: runes.map(() => 3) })
      converge(s, wheels[0], b % 10, a % 8)
      const saved = JSON.parse(JSON.stringify(s))
      assert.deepEqual(rotate(rotate(s, 1), -1).ids, saved.ids)
      assert.deepEqual(resolve(saved), resolve(s))
      assert.deepEqual(JSON.parse(JSON.stringify(s)), saved)
    }
})
test('Les expéditions migrent uniquement au prochain départ', () => {
  const t = voyage(wheels[0], ['swap', 'jump'], 177)
  const roll = () => embark(t, t.map[0][0], { kind: paths(t)[0] })
  assert.ok(!roll().fight.base.crystal)
  t.build = { convergence: true, hero: 1 }
  const n = roll()
  assert.equal(n.fight.base.crystal.weapon, 31)
  assert.deepEqual(n.ids, wheels[0])
  assert.equal(n.fight.start, n.fight.base)
})
