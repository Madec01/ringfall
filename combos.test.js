import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, finish, battle } from './journey.js'
import { restore } from './save.js'
import { rings } from './data.js'
import { simulate, comboNames } from './combos.js'

test('Le simulateur couvre les 216 triplets et sept combinaisons spéciales', () => {
  const found = new Set()
  for (const a of new Set(rings[0]))
    for (const e of new Set(rings[1]))
      for (const p of new Set(rings[2])) {
        const result = simulate([a, e, p])
        assert.ok(result.effect && result.detail)
        if (result.technique) found.add(result.technique)
      }
  assert.deepEqual(found, new Set(comboNames))
  assert.equal(found.size, 7)
  const water = simulate(['Marteau', 'Eau', 'Double'])
  assert.equal(water.effect, '16 dégâts')
  assert.equal(water.technique, 'Raz-de-marée')
  assert.match(water.detail, /Mouillé/)
  assert.equal(simulate(['Arc', 'Foudre', 'Percée'], 1).secondary, 5)
  assert.equal(simulate(['Marteau', 'Glace', 'Double'], 2).effect, '23 dégâts')
  assert.equal(simulate(['Bouclier', 'Terre', 'Double']).effect, '20 de garde')
  assert.equal(simulate(['Arc', 'Eau', 'Simple'], 3).effect, '0 dégâts')
  assert.equal(simulate(['Épée', 'Eau', 'Écho'], 0, 1).effect, '15 dégâts')
  assert.equal(simulate(['Épée', 'Eau', 'Simple'], 0, 2).effect, '18 dégâts')
})
test('Chaque découverte reste unique sans modifier les XP, même sur un ancien profil', () => {
  const player = profile()
  delete player.combos
  const backup = () => restore(JSON.stringify({ profile: player, ringfall: 3 }))
  assert.deepEqual(backup(), player)
  const s = battle(player, null, 0, null, 0)
  s.result = 'Défaite'
  s.combos = [comboNames[0], comboNames[0], comboNames[1]]
  const reward = finish(player, s, null)
  assert.equal(reward.xp, 20)
  assert.deepEqual(player.combos, comboNames.slice(0, 2))
  assert.deepEqual(backup(), player)
  assert.equal(finish(player, s, null).xp, 20)
  player.combos.push('Inconnu')
  assert.throws(backup)
})
