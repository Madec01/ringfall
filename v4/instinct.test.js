import { test } from 'node:test'
import assert from 'node:assert/strict'
import { create, resolve, wheels, maneuver, cards } from './engine.js'
import { enchant, starter } from './hand.js'
import { hunts, awaken } from './instinct.js'
import { pick } from './trials.mjs'
function setup(i, hero = 3, enemy = 3) {
  const s = awaken(create(wheels[0], hunts[i - 4]?.mode ?? i, 32), i)
  s.magic = true
  const [h, u, v] = s.units
  s.ids[h.slot] = hero
  s.ids[u.slot] = enemy
  if (v) s.ids[v.slot] = 2
  return s
}
test('Les anciens duels et le défi gardent leurs règles', () => {
  const s = create()
  s.units[1].hp = 3
  assert.equal(
    resolve(maneuver(s, { type: 'turn', n: 1 })).next.result,
    'Victoire',
  )
})
test('Le squelette revient sans agir une seule fois, sauf face au marteau', () => {
  for (const id of [3, 1]) {
    const s = setup(0, id, 0)
    s.units[1].hp = 5
    const { next } = resolve(s)
    assert.equal(next.units[0].hp, s.units[0].hp)
    assert.equal(next.units[1].hp, id === 3 ? 5 : 0)
    if (id === 3)
      assert.equal(resolve({ ...next, spent: [] }).next.result, 'Victoire')
  }
})
test('Le feu coupe le vol de vie, la garde bloque le drain', () => {
  const s = setup(4, 3, 3)
  assert.equal(resolve(s).events[1].drained, 3)
  s.spell = 0
  assert.equal(resolve(s).events[1].drained, undefined)
  s.spell = null
  s.ids[4] = 6
  assert.equal(resolve(s).events[1].drained, undefined)
})
test('Le Nécromancien ne peut rappeler qu’une fois et meurt en premier si ciblé', () => {
  let s = setup(5, 3, 2)
  s.units[2].hp = 1
  s.units[2].rose = true
  const { next } = resolve(s, 2)
  assert.equal(next.units[2].hp, 7)
  assert.equal(resolve({ ...next, spent: [] }, 2).next.units[2].hp, 0)
  s.units[1].hp = 1
  assert.equal(resolve(s, 1).next.units[1].hp, 0)
})
test('Mimique et Parasite annoncent le même résultat après sauvegarde', () => {
  const s = setup(6, 3, 3)
  s.spell = 0
  const prev = structuredClone(s)
  const { next } = resolve(s)
  assert.deepEqual(s, prev)
  assert.equal(next.echo, 0)
  next.spent = []
  next.ids[next.units[1].slot] = 3
  const after = resolve(next)
  assert.equal(after.events[1].copy, 0)
  assert.equal(after.next.echo, null)
  assert.equal(cards[after.next.rot].kind, 'attack')
  assert.ok(after.next.spent.includes(after.next.rot))
  assert.deepEqual(resolve(JSON.parse(JSON.stringify(next))), after)
})
test('Le marteau et la percée détruisent l’armure. Les coups ordinaires l’usent', () => {
  for (const id of [1, 12, 11]) {
    const s = setup(7, id, 2)
    const next = resolve(s).next
    assert.equal(next.units[1].armor, id === 11 ? 3 : 0)
  }
})
test('Les bonus de distance et de contact varient avec les sièges', () => {
  for (const i of [1, 2]) {
    const s = setup(i, 2, 3)
    const j = i === 1 ? 1 : 2
    s.ids[s.units[j].slot] = 3
    for (const slot of [3, 0]) {
      s.units[j].slot = slot
      s.ids[slot] = 3
      assert.equal(
        !!resolve(s).events[j].boost,
        i === 1 ? slot === 3 : slot === 0,
      )
    }
  }
})
test('Les huit duels restent gagnables avec une roue de départ', () => {
  for (let i = 0; i < 8; i++) {
    let s = enchant(awaken(create(wheels[0], hunts[i - 4]?.mode ?? i, 55), i), {
      profile: { hero: 0, deck: starter() },
    })
    while (!s.result) {
      const a = pick(s)
      s = a.next
      const live = s.units.filter((u) => u.hp)
      assert.equal(new Set(live.map((u) => u.slot)).size, live.length)
      assert.ok(s.turn <= 12)
    }
    assert.equal(s.result, 'Victoire', 'rencontre ' + i)
  }
})
test('Le Vampire rejoint une attaque libre, le feu le fixe sur son siège', () => {
  const s = setup(4, 3, 7)
  s.ids[1] = 1
  s.ids[7] = 4
  assert.equal(resolve(s).next.units[1].slot, 1)
  assert.equal(resolve({ ...s, spell: 0 }).next.units[1].slot, 0)
})
test('Les pouvoirs ne changent pas après une annulation ou une reprise', () => {
  const s = setup(7, 1, 7)
  const start = JSON.stringify(s)
  const a = resolve(s)
  assert.deepEqual(a, resolve(JSON.parse(start)))
  assert.equal(JSON.stringify(s), start)
  assert.equal(a.next.units[1].armor, 0)
  assert.equal(s.units[1].armor, 8)
})
test('Le renfort revient avec 5 PV sans alourdir le budget initial de 12 PV', async () => {
  const { voyage, embark } = await import('./expedition.js')
  const t = voyage(wheels[0], ['swap', 'jump'], 22, false, true, 8)
  const s = embark(t, t.map[0][0], { kind: 'march' }).fight.base
  assert.equal(s.units[3].hp, 7)
  delete t.instinct
  const old = embark(t, t.map[0][0], { kind: 'march' }).fight.base
  assert.equal(old.units[3].hp, 12)
  assert.equal(old.instinct, undefined)
})
