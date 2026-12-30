import { sleep, remaining as left } from './travel76.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newWorld,
  pathTo,
  passable,
  step,
  act,
  resolveAshes,
  items,
  stats,
  quests,
  describe,
  equip,
  sell,
  objective,
  direction,
  rewardPrice,
} from './ashes.js'

const site = (w, key) => w.cells.find((c) => c.site?.key === key).id
const resume = (w) => JSON.parse(JSON.stringify(w))
const victory = (w) => {
  assert.ok(w.fight)
  assert.deepEqual(resume(w).fight, w.fight)
  const msg = resolveAshes(w, true, 28)
  assert.ok(msg)
  const before = resume(w)
  assert.equal(resolveAshes(w, true, 1), '')
  assert.deepEqual(w, before)
}
test('Marches · la région est reproductible et les trente lieux sont accessibles sur 80 graines', () => {
  for (let i = 1; i <= 80; i++) {
    const w = newWorld(i)
    assert.deepEqual(w, newWorld(i))
    assert.equal(w.cells.length, 217)
    assert.equal(w.cells.filter((c) => c.site).length, 30)
    assert.ok(w.cells.every((c, id) => c.id === id))
    assert.equal(
      new Set(w.enemies.flatMap((e) => e.route)).size,
      w.enemies.reduce((n, u) => n + u.route.length, 0),
    )
    for (const u of w.enemies)
      for (const n of u.route) assert.ok(passable(w, n) && !w.cells[n].site)
    w.enemies = []
    w.seen = w.cells.map((c) => c.id)
    for (const c of w.cells.filter((c) => c.site && c.id !== w.pos))
      assert.equal(pathTo(w, c.id).at(-1), c.id)
  }
})
test('Marches · brouillard, déplacement adjacent, passage de relais après la reprise', () => {
  const w = newWorld(418)
  assert.equal(pathTo(w, site(w, 'king')).length, 0)
  assert.equal(describe(w, site(w, 'king')).title, 'Brume')
  assert.equal(direction(w, objective(w).goal), 'Est · 1 case')
  for (const n of [site(w, 'king'), -1, w.pos]) {
    const old = resume(w)
    step(w, n)
    assert.deepEqual(w, old)
  }
  const n = site(w, 'cache')
  assert.deepEqual(pathTo(w, n), [n])
  step(w, n)
  const copy = resume(w)
  assert.ok(act(copy, 'open'))
  assert.ok(act(w, 'open'))
  assert.deepEqual(copy, w)
  assert.equal(stats(w).attack, 1)
  assert.equal(objective(w).goal, site(w, 'raven'))
  const old = resume(w)
  assert.equal(act(w, 'open'), '')
  assert.deepEqual(w, old)
})
test('Marches · une patrouille qui coupe la route attaque, la défaite ne retire ni quête ni objet', () => {
  const w = newWorld(3)
  step(w, site(w, 'cache'))
  act(w, 'open')
  const enemy = w.enemies[0]
  w.pos = w.cells[enemy.next].near.find(
    (n) => passable(w, n) && n !== enemy.pos,
  )
  const contact = enemy.next
  step(w, contact)
  assert.equal(w.fight.patrol, enemy.id)
  assert.equal(enemy.pos, w.pos)
  const old = resume(w)
  step(w, w.cells[w.pos].near[0])
  act(w, 'rest')
  equip(w, 0)
  assert.deepEqual(w, old)
  resolveAshes(w, false, 0)
  assert.equal(w.pos, site(w, 'home'))
  assert.equal(w.hp, stats(w).max)
  assert.equal(w.equipped.weapon, 1)
  assert.equal(w.cells[site(w, 'cache')].site.done, true)
  assert.equal(w.enemies.length, 8)
})
test('Marches · achat, vente et restauration, aucun arbitrage infini', () => {
  const w = newWorld(0)
  const old = resume(w)
  assert.equal(act(w, 'buy2'), '')
  assert.deepEqual(w, old)
  w.gold = 100
  act(w, 'buy2')
  assert.equal(w.gold, 100 - items[2].price)
  assert.equal(w.equipped.weapon, 2)
  sell(w, 2)
  assert.equal(w.bag.includes(2), true)
  equip(w, 0)
  sell(w, 2)
  assert.equal(w.gold, 100 - items[2].price + rewardPrice(2))
  assert.equal(w.bag.includes(2), false)
  act(w, 'buy6')
  act(w, 'rest')
  assert.equal(w.hp, 35)
  equip(w, 5)
  assert.equal(w.hp, 32)
  step(w, site(w, 'cache'))
  sell(w, 6)
  assert.equal(w.bag.includes(6), true)
})
test('Marches · les trois voies du moulin sont exclusives et le choix de sacrifier ne consomme jamais le dernier PV', () => {
  for (const id of ['pay', 'fight', 'sacrifice']) {
    const w = newWorld()
    w.pos = site(w, 'mill')
    w.seen.push(w.pos)
    w.gold = 9
    w.hp = 6
    assert.equal(act(w, 'sacrifice'), '')
    w.hp = 7
    assert.ok(act(w, id))
    if (id === 'fight') victory(w)
    if (id === 'pay') assert.equal(w.gold, 0)
    if (id === 'sacrifice') assert.equal(w.hp, 1)
    assert.ok(w.cells[w.pos].site.done)
    assert.equal(describe(w).actions.length, 0)
  }
})
test('Marches · exploration réelle de frontière en frontière jusqu’au boss, sans traverser de case interdite', () => {
  let w = newWorld(402)
  assert.equal(act(w, 'fight'), '')
  for (const [key, choice] of [
    ['cache', 'open'],
    ['raven', 'fight'],
    ['mill', 'pay'],
    ['east', 'rest'],
    ['mine', 'fight'],
    ['king', 'fight'],
  ]) {
    const goal = site(w, key)
    assert.equal(objective(w).goal, goal)
    let remaining = 400
    while (w.pos !== goal && remaining-- > 0) {
      // A traveller with a paper map knows the route, but the game still checks each visible step.
      const scout = { ...w, enemies: [], seen: w.cells.map((c) => c.id) }
      const next = pathTo(scout, goal)[0]
      assert.deepEqual(pathTo(w, next), [next])
      if (left(w) < 3) sleep(w, stats(w).max)
      step(w, next)
      if (w.fight) victory(w)
      w = resume(w)
    }
    assert.ok(remaining > 0)
    act(w, choice)
    if (key === 'king') assert.equal(w.fight.type, 'boss')
    if (w.fight) victory(w)
  }
  assert.ok(w.victory)
  assert.ok(w.bag.includes(4))
  assert.ok(
    quests(w)
      .slice(0, 6)
      .every((q) => q.done),
  )
  assert.equal(act(w, 'fight'), '')
})
test('Marches · chaque lieu décrit son histoire, même sur une sauvegarde reprise', () => {
  const w = resume(newWorld(436))
  w.seen = w.cells.map((c) => c.id)
  for (const c of w.cells.filter((c) => c.site)) {
    const d = describe(w, c.id)
    assert.ok(d.text?.length > 20, c.site.name)
    assert.doesNotMatch(d.text, /undefined|null|Aucune menace en vue/)
  }
  assert.doesNotMatch(objective(w).text, /\. ·/)
})
