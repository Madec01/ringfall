import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newWorld,
  step,
  pathTo,
  act,
  resolveAshes,
  stats,
  objective,
  equip,
  describe,
  sell,
} from './ashes.js'
import { sky } from './sky88.js'
import { roadside, trust, thread } from './stories87.js'
import { sleep } from './travel76.js'
const at = (w, key) => {
  w.pos = w.cells.find((c) => c.site?.key === key).id
  w.seen.push(w.pos)
}
const save = (w) => JSON.parse(JSON.stringify(w))
for (const route of ['arms', 'scout'])
  for (const end of ['watch', 'woods'])
    test('Orme · ' + route + ' puis ' + end, () => {
      let w = newWorld(1)
      assert.equal(act(w, 'story-watch'), '')
      assert.ok(act(w, 'story-start'))
      step(w, objective(w).goal)
      assert.ok(act(w, 'open'))
      assert.ok(act(w, 'story-' + route))
      assert.equal(act(w, 'story-arms'), '')
      w = save(w)
      if (route === 'scout') {
        for (const id of pathTo(w, objective(w).goal)) step(w, id)
      } else at(w, 'raven')
      assert.ok(act(w, 'fight'))
      assert.equal(act(w, 'story-guard'), '')
      resolveAshes(w, true, 28)
      assert.equal(thread(w)[0], 'raven')
      assert.ok(act(w, route === 'arms' ? 'story-guard' : 'story-shelter'))
      w = save(w)
      if (route === 'scout')
        for (const id of pathTo(w, objective(w).goal)) step(w, id)
      else at(w, 'home')
      assert.ok(act(w, 'story-' + end))
      assert.equal(act(w, 'story-woods'), '')
      assert.ok(w.bag.includes(end === 'woods' ? 24 : 2))
      const gift = route === 'arms' ? 'plate' : 'boots'
      assert.ok(act(w, 'story-' + gift))
      assert.equal(act(w, 'story-' + gift), '')
      assert.equal(thread(w), undefined)
      w.gold = 16
      let first = stats(w)
      assert.ok(act(w, 'story-weapon'))
      assert.equal(stats(w).attack, first.attack + 1)
      assert.equal(act(w, 'story-weapon'), '')
      assert.ok(act(w, 'story-armor'))
      assert.equal(stats(w).guard, first.guard + 1)
      assert.equal(w.gold, 0)
      const id = w.equipped.weapon
      equip(w, 0)
      sell(w, id)
      assert.ok(!w.forged.includes(id))
      assert.deepEqual(trust(w), trust(save(w)))
    })
test('Ancienne sauvegarde après la tour, sans vivres ni or', () => {
  const w = newWorld(76)
  for (const k of ['cache', 'raven'])
    w.cells.find((c) => c.site?.key === k).site.done = true
  w.gold = w.food = 0
  act(w, 'story-start')
  at(w, 'cache')
  act(w, 'story-scout')
  at(w, 'raven')
  for (const k of ['guard', 'shelter']) assert.equal(act(w, 'story-' + k), '')
  assert.ok(act(w, 'story-alone'))
  at(w, 'boat')
  assert.ok(act(w, 'story-keel'))
  assert.equal(act(w, 'story-keel'), '')
  at(w, 'home')
  act(w, 'story-watch')
  assert.equal(act(w, 'story-weapon'), '')
})
test('Caravane · une offre par jour, capacité du sac respectée', () => {
  const w = newWorld(14)
  assert.equal(act(w, 'story-deal'), '')
  sleep(w, 32)
  assert.ok(act(w, 'story-deal'))
  assert.equal(act(w, 'story-deal'), '')
  assert.equal(w.gold, 6)
})
test('Chemins · une rencontre par jour et par lieu, aucune pendant un combat', () => {
  const w = newWorld(1)
  w.steps = 1
  w.pos = w.cells.find((c) => !c.site && roadside({ ...w, pos: c.id })).id
  assert.deepEqual(roadside(w), roadside(save(w)))
  assert.ok(act(w, 'story-b'))
  assert.equal(act(w, 'story-b'), '')
  w.day++
  assert.equal(roadside(w), null)
  w.fight = {}
  assert.equal(roadside(w), null)
})
test('Ciel · cinq ambiances reproductibles, nuit et intérieurs', () => {
  const w = newWorld(9),
    m = new Set()
  for (w.day = 1; w.day <= 5; w.day++) {
    m.add(sky(w).kind)
    assert.deepEqual(sky(w), sky(save(w)))
  }
  assert.equal(m.size, 5)
  w.spent = 13
  w.overtime = true
  assert.equal(sky(w).light, 1)
  act(w, 'down')
  assert.equal(sky(w).weather, 'Sous terre')
})
test('La galerie traverse la rivière en deux heures, avec gestion des sorties surveillées',()=>{
 const w=newWorld(98);at(w,'boat');w.secret=true
 assert.ok(act(w,'story-keel'))
 const dest=w.cells.find(c=>c.site?.key==='ash').id
 const patrol=w.enemies
 w.enemies=[{pos:dest}]
 assert.equal(act(w,'story-tunnel'),'')
 w.enemies=patrol.filter(u=>u.pos!==dest)
 const old=w.spent
 assert.ok(act(w,'story-tunnel'))
 assert.equal(w.pos,dest)
 assert.equal(w.spent,old+2)
 assert.ok(w.seen.includes(dest))
 w.spent=11
 assert.equal(act(w,'story-tunnel'),'')
})
