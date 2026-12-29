import test from 'node:test'
import assert from 'node:assert/strict'
import { entries65, search65 } from './atlas65.js'
import { experiment, sandbox } from './lab.js'
import { valid, wheels, resolve, maneuver, cards } from './engine.js'
import { starter } from './hand.js'
import { usable } from './magic.js'
import { recipes } from './reactions.js'

const base = {
  profile: { hero: 0, deck: starter() },
  sets: [{ ids: wheels[0] }],
  index: 0,
}
const entries = entries65()
test('Codex • recherche sans accents, mots séparés et noms exacts', () => {
  assert.equal(search65(entries, 'epee')[0].name, 'Lame')
  assert.equal(search65(entries, 'gele')[0].name, 'Gelé')
  assert.ok(search65(entries, 'foudre eau').some((x) => x.name === 'Décharge'))
  assert.equal(search65(entries, '---zzz---').length, 0)
})
test('Codex • dalles, sorts, niveaux de runes et réactions', () => {
  for (const [cat, n] of [
    [1, 60],
    [2, 60],
    [3, 36],
    [4, 8],
  ])
    assert.equal(entries.filter((x) => x.cat === cat).length, n)
  for (const e of entries) {
    assert.ok(e.name && e.sub && e.text && e.icon, e.name)
    if (e.cat === 3) assert.equal(e.levels.length, 5)
  }
})
test('Codex • chaque essai prépare un combat valide sans modifier le profil', () => {
  const snapshot = structuredClone(base)
  for (const e of entries) {
    if (!e.setup) continue
    const q = sandbox(base)
    e.setup(q)
    const s = experiment(q)
    assert.ok(valid(s.ids), e.name)
    const r = resolve(s)
    if (e.cat === 1) assert.equal(cards[s.ids[s.units[0].slot]].name, e.name)
    if (e.cat === 2) {
      const id = q.cfg.hand[0]
      const next = [8, 44].includes(id)
        ? r.next
        : id === 27
          ? maneuver(s, { type: 'move', n: 3 })
          : s
      assert.ok(usable(next, id), e.name)
    }
    if (e.cat === 4) assert.equal(recipes[r.events[0].reaction]?.name, e.name)
  }
  assert.deepEqual(base, snapshot)
})
