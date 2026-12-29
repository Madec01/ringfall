import test from 'node:test'
import assert from 'node:assert/strict'
import {
  runes,
  initRunes,
  equipRune,
  fuse,
  runeAction,
  runeStart,
  runeRevive,
  runeRotation,
  runeSVG,
  runeDesc,
} from './runes.js'
import { create, cards, resolve } from './engine.js'
test('36 gravures distinctes · 14 communes, 10 rares, 8 épiques, 4 légendaires', () => {
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => runes.filter((r) => r.rank === i).length),
    [14, 10, 8, 4],
  )
  assert.equal(new Set(runes.map((r) => r.path)).size, 36)
  for (const r of runes) {
    assert.ok(runeSVG(r.id).includes(r.path))
    assert.ok(r.desc && runeDesc(r.id, 5) !== r.desc)
  }
})
test('Forge atomique, fragments prioritaires, équipement figé dans la sauvegarde', () => {
  const p = initRunes({ amber: 0 })
  p.fragments[21] = 2
  assert.equal(fuse(p, 21), false)
  assert.equal(p.fragments[21], 2)
  p.fragments[21]++
  assert.equal(fuse(p, 21), true)
  p.runeId = 21
  const s = equipRune({}, p)
  p.amber = 9999
  for (let i = 2; i <= 5; i++) assert.equal(fuse(p, 21), true)
  assert.equal(fuse(p, 21), false)
  assert.deepEqual(s.core, { id: 21, level: 1 })
  p.runeId = null
  initRunes(p)
  assert.equal(equipRune({}, p).core, undefined)
})
test('Les effets personnels changent de camp, la Marée profite aux deux camps', () => {
  const s = create()
  function power(mode, actor, id = 0) {
    s.core = { id, level: 2 }
    s.coreMode = mode
    return runeAction(
      s,
      structuredClone(s),
      actor,
      actor ? 0 : 1,
      cards[id === 2 ? 7 : 0],
      'Feu',
      [],
    ).value
  }
  assert.equal(power('silence', 0), 11)
  assert.equal(power('copy', 1), 13)
  assert.equal(power('reverse', 0), 11)
  assert.equal(power('reverse', 1), 13)
  assert.equal(power('overload', 0), 15)
  assert.equal(power(null, 1, 2), 6)
  assert.equal(power(null, 0, 2), 6)
})
test('Le Phénix et Éternité ne se déclenchent qu’une fois', () => {
  const s = create()
  s.core = { id: 32, level: 4 }
  const q = structuredClone(s)
  q.units[0].hp = 0
  runeRevive(s, q, [])
  assert.equal(q.units[0].hp, 9)
  q.units[0].hp = 0
  runeRevive(s, q, [])
  assert.equal(q.units[0].hp, 0)
  s.core.id = 33
  assert.equal(runeRotation(s, q, -1, []), 0)
  q.core.id = 33
  assert.equal(runeRotation(q, structuredClone(q), 1, []), 1)
})
test('Les 180 paliers ont une prévision déterministe et sans mutation', () => {
  for (const r of runes)
    for (let level = 1; level <= 5; level++) {
      const s = create(undefined, 1, 42, level)
      s.core = { id: r.id, level }
      runeStart(s)
      const text = JSON.stringify(s)
      const a = resolve(s)
      assert.deepEqual(a, resolve(JSON.parse(text)))
      assert.equal(JSON.stringify(s), text)
      assert.ok(a.next.units.every((u) => u.hp >= 0 && u.hp <= u.max))
    }
})
test('La copie d’Écho rend les deux dalles disponibles sans muter le plan', () => {
  const s = create()
  s.core = { id: 25, level: 1 }
  s.coreMode = 'copy'
  const plan = resolve(s)
  assert.equal(plan.next.spent.length, 0)
  assert.equal(s.units[0].echoRuneCount, undefined)
  assert.equal(plan.next.units[0].echoRuneCount, 1)
  assert.equal(plan.next.units[1].echoRuneCount, 1)
})
