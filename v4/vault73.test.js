import { sleep, remaining as left } from './travel76.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newWorld,
  step,
  pathTo,
  act,
  describe,
  resolveAshes,
  stats,
  objective,
  quests,
} from './ashes.js'
import { terrain72 } from './terrain72.js'
const resume = (w) => JSON.parse(JSON.stringify(w))
function walk(w, to) {
  for (const id of pathTo(w, to)) {
    if (!left(w)) sleep(w, stats(w).max)
    step(w, id)
  }
  assert.equal(w.pos, to)
}
test('Prison · les deux voies sont exclusives, même après abandon et reprise', () => {
  for (const choice of ['free', 'axe']) {
    let w = newWorld(357)
    const home = w.pos
    assert.ok(act(w, 'down'))
    assert.equal(w.cells.length, 7)
    for (const c of w.cells) {
      const g = terrain72(c, false)
      g.computeBoundingSphere()
      assert.ok(Number.isFinite(g.boundingSphere.radius))
      g.dispose()
    }
    walk(w, choice === 'free' ? 1 : 2)
    assert.ok(act(w, choice))
    assert.equal(stats(w).attack, choice === 'free' ? 0 : 2)
    walk(w, 0)
    act(w, 'up')
    assert.equal(home, w.pos)
    w = resume(w)
    act(w, 'down')
    walk(w, choice === 'free' ? 2 : 1)
    assert.equal(act(w, choice === 'free' ? 'axe' : 'free'), '')
    walk(w, 6)
    assert.equal(act(w, 'lord'), '')
    walk(w, 3)
    act(w, 'break')
    assert.equal(w.hp, 28)
    assert.equal(act(w, 'sellBell'), '')
    walk(w, 6)
    act(w, 'lord')
    assert.equal(w.fight.enemyHp, 24)
    resolveAshes(w, false, 0)
    assert.equal(w.pos, home)
    assert.equal(w.cells.length, 217)
    act(w, 'down')
    assert.equal(objective(w).goal, 6)
    walk(w, 6)
    act(w, 'lord')
    resolveAshes(w, true, 18)
    assert.equal(w.hp, choice === 'free' ? 21 : 18)
    assert.ok(w.bag.includes(21))
    assert.equal(act(w, 'lord'), '')
    walk(w, 0)
    act(w, 'up')
    assert.ok(quests(w).at(-1).done)
    assert.equal(w.cells[objective(w).goal].site.key, 'cache')
  }
})
test('Prison · le pacte, le soin et le geôlier ne peuvent être exploités deux fois', () => {
  const w = newWorld(7)
  act(w, 'down')
  walk(w, 1)
  act(w, 'free')
  walk(w, 3)
  const coin = w.gold
  act(w, 'sellBell')
  act(w, 'sellBell')
  assert.equal(w.gold, coin + 14)
  walk(w, 4)
  assert.ok(describe(w).actions[0].disabled)
  w.hp = 3
  act(w, 'drink')
  act(w, 'drink')
  assert.equal(w.hp, 15)
  walk(w, 5)
  act(w, 'watch')
  resolveAshes(w, true, 11)
  assert.equal(w.hp, 14)
  assert.ok(w.bag.includes(15))
  assert.equal(act(w, 'watch'), '')
  walk(w, 6)
  act(w, 'lord')
  assert.equal(w.fight.enemyHp, 34)
})
