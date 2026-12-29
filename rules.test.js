import test from 'node:test'
import assert from 'node:assert/strict'
import { create, card, move, aim, resolve, intent } from './rules.js'

function set(s, i, ...combo) {
  combo.forEach((g, r) => {
    s.rings[r][s.units[i].slot] = g
  })
  return s
}
function setup(...combo) {
  const s = create()
  set(s, 1, 'Vide')
  set(s, 2, 'Vide')
  return set(s, 0, ...combo)
}

test('Chaque cran déplace les huit secteurs et conserve les deux autres couronnes', () => {
  for (let r = 0; r < 3; r++)
    for (const d of [1, -1]) {
      const s = create()
      const before = structuredClone(s)
      const next = move(s, r, d)
      assert.equal(next.ap, 2)
      for (let slot = 0; slot < 8; slot++)
        assert.equal(next.rings[r][slot], s.rings[r][(slot - d + 8) % 8])
      for (let k = 0; k < 3; k++)
        if (k !== r) assert.deepEqual(next.rings[k], s.rings[k])
      assert.deepEqual(move(next, r, -d).rings, s.rings)
      assert.deepEqual(s, before) // le retour à l’état précédent restitue les PA
      const empty = move(move(next, r, d), r, d)
      assert.equal(move(empty, r, d), null)
      assert.equal(card(empty, 0, 1), null)
      assert.deepEqual(resolve(next).next.rings, next.rings)
    }
})

test('Alignement et intentions sur les 512 configurations angulaires', () => {
  for (let n = 0; n < 512; n++) {
    let s = create()
    for (let r = 0; r < 3; r++)
      for (let j = 0; j < ((n >> (3 * r)) & 7); j++)
        s = move({ ...s, ap: 3 }, r, 1)
    const ref = structuredClone(s)
    const { events, next } = resolve(s)
    for (const [i, u] of s.units.entries()) {
      const expected = intent(s, i)
      assert.deepEqual(
        [expected.action, expected.element, expected.property],
        s.rings.map((row) => row[u.slot]),
      )
      assert.deepEqual(expected, events[i])
    }
    assert.deepEqual(s, ref)
    assert.deepEqual(resolve(JSON.parse(JSON.stringify(s))).next, next)
  }
})

test('Les quatre cartes, leur ciblage et la limite d’une par tour', () => {
  const s = create()
  s.units[1].shield = 5
  const breach = card(s, 0, 1)
  assert.equal(breach.units[1].shield, 0)
  assert.equal(resolve(breach).next.units[1].shield, 0)
  assert.equal(s.units[1].shield, 5)
  assert.equal(card(s, 0, 0), null)
  assert.equal(card(s, 1, 3), null)
  const inversion = card(s, 1, 0)
  assert.deepEqual(inversion.rings[0].slice(4, 6), ['Marteau', 'Épée'])
  assert.deepEqual(resolve(inversion).next.rings, inversion.rings)
  const trap = card(s, 2, 1)
  assert.equal(trap.ap, 1)
  assert.equal(resolve(trap).next.units[0].hp - resolve(s).next.units[0].hp, 8)
  const boost = card(s, 3, 2)
  assert.deepEqual(boost.rings, move(move(s, 2, 1), 2, 1).rings)
  assert.equal(boost.ap, 2)
  for (const q of [breach, inversion, trap, boost]) {
    assert.equal(card(q, 0, 1), null)
    assert.equal(resolve(q).next.used, null)
  }
})

test('Eau puis Foudre, Zone et décharge unique', () => {
  let s = setup('Épée', 'Eau', 'Simple')
  s = resolve(s).next
  assert.equal(s.units[1].wet, 1)
  set(s, 0, 'Arc', 'Foudre', 'Zone')
  const [hero, skel, gob] = resolve(s).next.units
  assert.equal(skel.hp, skel.max - 10 - 9 - 6)
  assert.equal(skel.wet, 0)
  assert.equal(gob.hp, gob.max - 9 - 5)
  assert.equal(hero.hp, hero.max)
})

test('Gel, fracture et atténuation de l’attaque', () => {
  let s = setup('Arc', 'Glace', 'Simple')
  set(s, 1, 'Épée', 'Feu', 'Simple')
  s = resolve(s).next
  assert.equal(s.units[0].hp, s.units[0].max - (6 + 4 + 2 - 3))
  assert.equal(s.units[1].frozen, 1)
  set(s, 0, 'Marteau', 'Feu', 'Double')
  assert.equal(intent(s, 0).label, 'Marteau 25')
  assert.equal(resolve(s).next.units[1].frozen, 0)
})

test('Percée, Drain, Ombre et Écho', () => {
  const s = setup('Épée', 'Ombre', 'Percée')
  s.units[1].shield = 20
  s.units[0].hp = 30
  const q = resolve(s).next
  assert.equal(q.units[0].hp, 32)
  assert.equal(q.units[1].hp, q.units[1].max - 10)
  set(q, 0, 'Épée', 'Feu', 'Écho')
  assert.equal(intent(q, 0).label, 'Épée 15')
  set(q, 0, 'Épée', 'Ombre', 'Drain')
  assert.equal(resolve(q).next.units[0].hp, 37)
})

test('Boucliers temporaires, guérison limitée et Vide', () => {
  const s = setup('Bouclier', 'Terre', 'Simple')
  assert.equal(intent(s, 0).label, 'Bouclier 15')
  assert.equal(resolve(s).next.units[0].shield, 0)
  assert.equal(intent(s, 1).label, 'Vide')
  const q = resolve(create()).next
  assert.equal(q.units[1].shield, 15)
  set(q, 0, 'Vide')
  set(q, 2, 'Vide')
  assert.equal(resolve(q).next.units[1].shield, 0)
  s.units[0].hp = 10
  set(s, 0, 'Soin')
  const t = resolve(resolve(s).next).next
  assert.equal(t.units[0].hp, 32)
  assert.equal(resolve(t).next.units[0].hp, 32)
})

test('Ciblage, élimination avant la riposte et reprise', () => {
  const s = aim(create(), 2)
  s.units[2].hp = 1
  const { events, next } = resolve(s)
  assert.deepEqual(
    events.map((e) => e.actor),
    [0, 1],
  )
  assert.equal(intent(s, 2).label, 'Éliminé')
  assert.equal(next.target, 1)
  assert.equal(aim(next, 2), null)
  const saved = JSON.parse(JSON.stringify(next))
  assert.deepEqual(resolve(saved), resolve(next))
  assert.equal(saved.turn, 2)
})

test('Défaite inévitable en restant passif, même face à deux Vides', () => {
  for (let s of [create(), setup('Soin')]) {
    while (!s.result && s.turn < 32) s = resolve(s).next
    assert.equal(s.result, 'Défaite')
    assert.deepEqual(resolve(s), { next: s, events: [] })
    assert.equal(move(s, 1, 1), null)
  }
})

// Choix glouton sur les rotations ordinaires, sans carte ni lecture du tour suivant.
function options(s, r = 0) {
  if (r === 3) return [s]
  const choices = options(s, r + 1)
  for (const dir of [-1, 1]) {
    let q = s
    while ((q = move(q, r, dir))) choices.push(...options(q, r + 1))
  }
  return choices
}
test('Trois variantes gagnables par les seules rotations', () => {
  for (let variant = 0; variant < 3; variant++) {
    let s = create(variant)
    const score = ({ units: [h, a, b], result }) =>
      h.hp -
      a.hp -
      b.hp -
      (a.shield + b.shield) / 4 -
      (result === 'Défaite' ? 1000 : 0)
    while (!s.result && s.turn < 30) {
      const candidates = [1, 2]
        .map((t) => aim(s, t))
        .filter(Boolean)
        .flatMap((q) => options(q))
        .map((q) => resolve(q).next)
      s = candidates.sort((a, b) => score(b) - score(a))[0]
    }
    assert.equal(s.result, 'Victoire')
    assert.ok(s.turn >= 8 && s.turn <= 16)
    assert.equal(create(variant).turn, 1)
  }
})
