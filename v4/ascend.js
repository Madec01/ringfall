// Les paliers se cumulent. La carte et l’aide affichent les mêmes règles.
export const ascentRules = [
  'Traque · Les patrouilles mobiles cherchent une attaque voisine même après avoir frappé.',
  'Avant-garde · Élite en deuxième étape. Trois tours de moins contre les élites.',
  'Cadence · Hors boss, le plateau change après chaque tour.',
  'Disette · Les sanctuaires rendent 6 PV au lieu de 10.',
  'Égide · Les élites commencent avec 4 de garde. Deux tours de moins contre les boss, qui protègent une face à tour de rôle avec 4 de garde.',
  'Sorcellerie · À la fin des tours pairs, un ennemi vivant reçoit au moins 4 de garde.',
  'Fissure · Votre attaque la plus puissante commence en recharge, pour les deux camps.',
  'Renfort · Un Squelette rejoint chaque rencontre hors boss. En nouvelle expédition, il a 7 PV et revient une fois avec 5 PV.',
  'Agonie · Au quart de sa vie, le boss entre en phase III. Trois sièges explosent pour 7 PV à chaque tour.',
  'Horlogerie interdite · Janus clôt le voyage. Son mécanisme frappe dès le premier tour et à chaque tour.',
]
export function availableRank(p) {
  return Math.max(p.clears ? 1 : 0, Math.min(10, p.ascent || 0))
}
export function arm(state, index, notes) {
  const u = state.units[index]
  if (!u?.hp || u.shield >= 4) return
  u.shield = 4
  u.owner = index
  notes.push(u.name + ' · Égide 4')
}
// Tous les effets de fin de tour sont décidés sur la copie du moteur.
export function ascend(s, next, notes) {
  if (!s.ascent || next.result) return
  if (s.ascent >= 5 && s.boss) arm(next, 1 + (s.turn % 2), notes)
  if (s.ascent >= 6 && s.turn % 2 === 0) {
    const target = next.units.findIndex((u, i) => i > 0 && u.hp && u.shield < 4)
    if (target > 0) arm(next, target, notes)
  }
  if (
    s.ascent >= 9 &&
    s.boss &&
    !s.lastStand &&
    next.units[1].hp * 4 <= next.units[1].max
  ) {
    next.lastStand = true
    const seat = next.units[0].slot
    next.upcoming = {
      turn: Math.max(next.turn, next.upcoming.turn),
      steps: 0,
      blast: [(seat + 7) % 8, seat, (seat + 1) % 8],
    }
    notes.push('Phase III · Agonie')
  }
}
