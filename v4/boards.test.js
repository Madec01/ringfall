import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve, maneuver, wheels, encounters } from './engine.js'
import { sandbox, experiment, demo } from './lab.js'
import { rules, innerModes, shiftInner, eventLabel } from './boards.js'
import { starter } from './hand.js'
import { recipes } from './reactions.js'
import { sites } from './expedition.js'
import { hunts } from './instinct.js'
import { heroes } from './magic.js'
import { runes } from './runes.js'
const fresh = () => ({
  profile: { hero: 0, deck: starter() },
  sets: [{ ids: wheels[0] }],
  index: 0,
})
test('Les huit démonstrations produisent les réactions annoncées, sans modifier la collection', () => {
  const data = fresh(),
    copy = structuredClone(data),
    q = sandbox(data)
  for (const id of Object.keys(recipes)) {
    demo(q, id)
    const s = experiment(q)
    assert.equal(resolve(s).events[0].reaction, id)
  }
  assert.deepEqual(data, copy)
})
test('Toutes les règles et variantes de scission survivent à la reprise et à la rotation', () => {
  const q = sandbox(fresh())
  for (const rule of Object.keys(rules))
    for (const mode of Object.keys(innerModes)) {
      Object.assign(q.cfg, { rule, mode, period: 1, life: 999, enemy: 999 })
      let s = experiment(q)
      for (let t = 0; t < 6; t++) {
        const prev = JSON.stringify(s)
        assert.ok(eventLabel(s.upcoming))
        const a = resolve(s)
        assert.equal(prev, JSON.stringify(s))
        assert.deepEqual(a, resolve(JSON.parse(prev)))
        assert.equal(new Set(a.next.ids).size, 8, rule)
        assert.equal(
          new Set(a.next.units.map((u) => u.slot)).size,
          s.units.length,
          rule,
        )
        assert.equal(a.next.turn, s.turn + 1)
        s = maneuver(a.next, { type: 'turn', n: 1 }) || a.next
      }
    }
})
test('Chaque rencontre est jouable en laboratoire, y compris les routes secrètes', () => {
  const q = sandbox(fresh())
  let i = 0
  for (const foe of [
    ...Object.keys([...encounters, ...hunts]),
    ...Object.getOwnPropertyNames(sites),
  ]) {
    Object.assign(q.cfg, {
      foe,
      rule: 'native',
      ascent: 10,
      mode: 'free',
      lv: 5,
    })
    q.profile.hero = i % heroes.length
    q.profile.runeId = i++ % runes.length
    const s = experiment(q)
    assert.ok(resolve(s).events.length, foe)
  }
})
test('Scission à mi-vie, engrenage inverse et verrouillage temporaire', () => {
  const q = sandbox(fresh())
  demo(q, 'shock')
  Object.assign(q.cfg, { mode: 'phase', enemy: 18, rule: 'lock', period: 1 })
  const s = experiment(q)
  assert.ok(!s.inner)
  const n = resolve(s).next
  assert.equal(n.inner.length, 8)
  assert.equal(maneuver(n, { type: 'inner', n: -1 }).points, 0)
  n.splitMode = 'opposite'
  assert.deepEqual(
    maneuver(n, { type: 'turn', n: -1 }).inner,
    shiftInner(n.inner, 1),
  )
  n.splitMode = 'boss'
  assert.equal(maneuver(n, { type: 'inner', n: 1 }), null)
})
test('Les huit orientations, niveaux, roues et héros se combinent avec les runes', () => {
  const q = sandbox(fresh())
  for (let i = 0; i < 180; i++) {
    q.profile.runeId = i % 36
    q.profile.hero = i % heroes.length
    q.sets[0].ids = wheels[i % wheels.length]
    Object.assign(q.cfg, {
      level: (i % 5) + 1,
      lv: (i % 5) + 1,
      shift: i % 8,
      seed: i + 1,
      mode: 'free',
      rule: 'mutate',
    })
    const s = experiment(q)
    assert.equal(s.core.level, q.cfg.lv)
    assert.ok(resolve(s).next.units.every((u) => Number.isFinite(u.hp)))
  }
})
test('Une éclipse vise une action utilisable et évite les dalles déjà vides', () => {
  const q = sandbox(fresh())
  q.cfg.rule = 'eclipse'
  for (let seed = 1; seed < 64; seed++) {
    q.cfg.seed = seed
    const s = experiment(q)
    assert.notEqual(s.upcoming.tile, 2)
  }
})
test('La démonstration de phase II ouvre le cœur à la première résolution', () => {
  const q = sandbox(fresh())
  demo(q, 'phase')
  const s = experiment(q)
  assert.ok(!s.inner)
  assert.equal(resolve(s).next.inner.length, 8)
})
