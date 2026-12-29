import test from 'node:test'
import assert from 'node:assert/strict'
import { equip, quote } from './workshop.js'
import { figure, updateFigure, disposeFigure } from './figures.js'

test('L’essayage laisse le profil intact et un achat ne coûte qu’une fois', () => {
  const p = { level: 2, wins: 1, amber: 45, cosmetics: [], look: {} }
  const before = structuredClone(p)
  assert.equal(quote(p, { helm: 2, dye: 3 }).cost, 60)
  assert.equal(equip(p, { helm: 2, dye: 3 }), false)
  assert.equal(equip(p, { helm: 2, armor: 2 }), false)
  assert.deepEqual(p, before)
  assert.equal(equip(p, { helm: 2, plinth: 1, face: 3 }), true)
  assert.equal(p.amber, 0)
  assert.equal(equip(p, { helm: 0 }), true)
  assert.equal(equip(p, { helm: 2 }), true)
  assert.equal(p.cosmetics.length, 1)
})
test('Les trophées et le niveau donnent accès aux ornements', () => {
  const p = { level: 1, wins: 0, completed: 0, cosmetics: [], amber: 200 }
  for (const [look, key, n] of [
    [{ helm: 3 }, 'completed', 1],
    [{ weapon: 2 }, 'wins', 3],
    [{ armor: 2 }, 'level', 4],
  ]) {
    assert.equal(equip(p, look), false)
    p[key] = n
    assert.equal(equip(p, look), true)
    assert.equal(p.amber, 200)
  }
})
test('Modèles 3D valides dans les six mondes et six tenues, avec et sans aura', () => {
  for (let realm = 0; realm < 6; realm++) {
    const look = {
      helm: [0, 1, 2, 3, 1, 1][realm],
      weapon: realm % 4,
      dye: realm,
      hairColor: realm,
      skin: realm,
      hair: realm % 4,
      aura: realm % 4,
      armor: realm % 4,
      shield: realm % 3,
      plinth: realm % 3,
      cape: realm % 4,
    }
    for (let i = 0; i <= 2; i++) {
      const model = figure(i, look, realm, true)
      updateFigure(model, 1.5)
      assert.equal(model.children.length, i === 1 || (!i && look.aura) ? 3 : 2)
      for (const m of model.children) {
        const pos = m.geometry.attributes.position
        assert.ok(pos.count > 0)
        assert.ok(pos.array.every(Number.isFinite))
      }
      disposeFigure(model)
    }
  }
})
