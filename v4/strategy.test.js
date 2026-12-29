import test from 'node:test'
import assert from 'node:assert/strict'
import { create, wheels, resolve, maneuver, cards } from './engine.js'
import { setBoard } from './boards.js'
import { awaken, hunts, intention } from './instinct.js'
import { pursuit, ward } from './strategy.js'
import { enchant, starter } from './hand.js'
import { pick } from './trials.mjs'

function fight(index = 8) {
  const s = awaken(
    create(wheels[0], hunts[index - 4]?.mode ?? index, 55),
    index,
  )
  Object.assign(s, { tactics: true, core: { id: 0, level: 1 } })
  return s
}

test('Silence un tour, neutralisable par Éclipse ou Purification, sans altérer la sauvegarde', () => {
  const s = fight(),
    copy = JSON.stringify(s)
  const r = resolve(s)
  assert.deepEqual(r, resolve(JSON.parse(copy)))
  assert.equal(JSON.stringify(s), copy)
  assert.equal(r.next.coreMode, 'silence')
  assert.match(intention(s, 1, r.next, r.events[1]), /Rune muette T2/)
  assert.equal(resolve(r.next).next.coreMode, undefined)
  assert.equal(resolve({ ...s, tactics: false }).next.coreMode, undefined)
  assert.equal(resolve({ ...s, spent: [7] }).next.coreMode, undefined)
  assert.equal(resolve({ ...s, mute: 7 }).next.coreMode, undefined)
  assert.equal(resolve(setBoard(s, 'cleanse', 1)).next.coreMode, undefined)
  assert.equal(resolve(setBoard(s, 'reverse', 1)).next.coreMode, 'reverse')
})
test('Horloger, choix annoncé entre deux rotations, Ancrage et interruption', () => {
  const s = fight()
  s.turn = 2
  s.units[2].slot = 1
  let r = resolve(s)
  assert.equal(r.steps, 1)
  assert.equal(r.next.ids[1], 0)
  assert.match(intention(s, 2, r.next, r.events[2]), /Roue ↻ 1/)
  assert.equal(resolve({ ...s, spent: [1] }).steps, 0)
  const wheel = s.ids.slice()
  ;[wheel[0], wheel[2]] = [wheel[2], wheel[0]]
  assert.equal(resolve({ ...s, ids: wheel }).steps, -1)
  wheel[4] = cards.find((c) => c.anchor).id
  r = resolve({ ...s, ids: wheel })
  assert.equal(r.steps, 0)
  assert.match(intention(s, 2, r.next, r.events[2]), /bloqué/)
})
test('Distance, angles d’attaque et vol de vie changent le choix du siège', () => {
  const s = fight(4),
    u = s.units[1]
  s.ids[7] = 9
  u.name = 'Assassin'
  assert.equal(pursuit(s, 1), 1)
  u.name = 'Vampire'
  assert.equal(pursuit(s, 1), -1)
  s.scorchedAt = 1 << 1
  assert.equal(pursuit(s, 1), 0)
  u.name = 'Archer'
  u.slot = 1
  assert.equal(pursuit(s, 1), -1)
  u.name = 'Assassin'
  assert.equal(pursuit(s, 1), 1)
})
test('Gardien et Mimique adaptent leur priorité aux blessés et au dernier sort', () => {
  const s = fight(2)
  const u = s.units[1]
  assert.equal(pursuit(s, 1), -1)
  s.ids[7] = 10
  assert.equal(resolve(s).events[1].target, 2)
  s.units.push({ ...u, name: 'Assassin', slot: 3, hp: 3 })
  assert.equal(ward(s.units, 1), 3)
  assert.equal(resolve(s).events[1].target, 3)
  u.name = 'Mimique'
  assert.equal(pursuit(s, 1), -1)
  s.echo = 0
  assert.equal(pursuit(s, 1), 1)
})
test('Le Parasite choisit la meilleure attaque à portée, sauf sur une dalle inactive', () => {
  const s = fight(6)
  s.turn = 2
  s.ids[2] = 9
  const next = resolve(s).next
  assert.equal(next.rot, 3)
  assert.ok(next.spent.includes(3))
  assert.equal(resolve({ ...s, spent: [1] }).next.rot, null)
})
test('Neuf victoires possibles au grimoire initial et sans collision de sièges', () => {
  for (let i = 0; i < 9; i++) {
    let s = enchant(fight(i), { profile: { hero: 0, deck: starter() } })
    while (!s.result) {
      const old = JSON.stringify(s)
      const plan = maneuver(s, { type: 'turn', n: -1 })
      if (plan)
        assert.deepEqual(
          resolve(plan),
          resolve(JSON.parse(JSON.stringify(plan))),
        )
      assert.equal(JSON.stringify(s), old)
      s = pick(s).next
      const alive = s.units.filter((u) => u.hp)
      assert.equal(new Set(alive.map((u) => u.slot)).size, alive.length)
    }
    assert.equal(s.result, 'Victoire', 'rencontre ' + i)
  }
})
test('Laboratoire · deux vampires, seul le vampire brûlé perd son vol de vie', () => {
  const s = fight(1)
  s.ids = [7, 3, 2, 4, 0, 5, 6, 1]
  for (const u of s.units.slice(1)) {
    u.hp = 14
    u.name = 'Vampire'
  }
  const r = resolve(s)
  assert.equal(r.events[1].drained, undefined)
  assert.equal(r.events[2].drained, 2)
})
test('Les 64 paires du Laboratoire ne provoquent aucun chevauchement ni double effet', () => {
  const names = [
    'Assassin',
    'Archer',
    'Gardien',
    'Vampire',
    'Mimique',
    'Parasite',
    'Mage',
    'Horloger',
  ]
  for (const name of names)
    for (const other of names) {
      let s = fight(1)
      s.units[1].name = name
      s.units[2].name = other
      for (let t = 0; t < 5 && !s.result; t++) {
        const { events, next } = resolve(
          maneuver(s, { type: 'turn', n: t % 2 ? -1 : 1 }),
        )
        for (const field of ['seal', 'clock', 'rot'])
          assert.ok(events.filter((e) => e[field] != null).length <= 1)
        const alive = next.units.filter((u) => u.hp)
        assert.equal(new Set(alive.map((u) => u.slot)).size, alive.length)
        s = next
      }
    }
})
