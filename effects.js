import { legalRotation, spinBoard } from './boards.js'

export function playCard(state, def, target) {
  if (def.kind === 'ring' && !legalRotation(state, target)) return null
  let s = {
    ...state,
    used: def.id,
    cardTarget: target,
    ap: state.ap - def.cost,
    units: state.units.map((u) => ({ ...u })),
    rings: state.rings.map((row) => row.slice()),
    effects: {},
  }
  const hero = s.units[0],
    enemy = s.units[target],
    duration = s.role === 1 ? 3 : 2
  const swap = (r, i, j) => {
    const row = s.rings[r]
    ;[row[i], row[j]] = [row[j], row[i]]
  }
  for (const instruction of def.ops) {
    const [op, arg, value] = instruction.split(':')
    const n = Number(arg)
    if (
      def.id !== 59 &&
      ['etch', 'hero', 'steal'].includes(op) &&
      !legalRotation(s, n)
    )
      return null
    switch (op) {
      case 'cancel':
        if (s.upcoming?.turn === s.turn)
          s.upcoming = { ...s.upcoming, cancelled: true }
        break
      case 'delay':
        if (s.upcoming)
          s.upcoming = { ...s.upcoming, turn: s.upcoming.turn + 1 }
        break
      case 'spin':
        s = spinBoard(s, target, n)
        break
      case 'swap':
        swap(target, n, +value)
        break
      case 'cycle':
        swap(target, 4, n === 1 ? 7 : 1)
        swap(target, 4, n === 1 ? 1 : 7)
        break
      case 'mirror':
        for (let i = 1; i < 4; i++) swap(target, i, 8 - i)
        break
      case 'steal':
        swap(n, hero.slot, enemy.slot)
        break
      case 'etch':
        s.rings[n][enemy.slot] = value
        break
      case 'hero':
        s.rings[n][hero.slot] = value
        break
      case 'aim':
        s.target = target
        break
      case 'clean':
        hero.wet = hero.frozen = 0
        break
      case 'thaw':
        hero.frozen = 0
        break
      case 'ice':
        enemy.frozen = duration
        break
      case 'wet':
        enemy.wet = duration
        break
      case 'bothIce':
      case 'bothWet':
        for (const u of s.units.slice(1))
          if (u.hp) u[op === 'bothIce' ? 'frozen' : 'wet'] = duration
        break
      case 'dry':
        enemy.doses = Math.max(0, enemy.doses - 1)
        break
      case 'dose':
        if (enemy.doses) {
          enemy.doses--
          hero.doses++
        }
        break
      case 'reset':
        hero.last = null
        break
      case 'forget':
        enemy.last = null
        break
      case 'shatter':
        enemy.shield = 0
        enemy.owner = null
        break
      case 'drainShield':
        hero.shield += enemy.shield
        break
      case 'ward':
        hero.shield += n
        break
      case 'curse':
        s.curse = Math.max(0, s.curse - n)
        break
      default:
        s.effects[op] = arg ? n : true
    }
  }
  return s
}

export function modify(s, event, attack, add) {
  const { actor: i, action: a, element: e, property: p } = event
  const f = s.effects || {},
    pass = s.passives || {},
    h = s.units[0],
    v = s.units[s.target]
  const bonus = (amount, name) => {
    if (amount) add(amount, name)
  }
  if (i) {
    if (attack) {
      bonus(-pass.armor, 'armure')
      bonus(-f.allWeak, 'affaiblissement')
      if (i === s.cardTarget) bonus(-f.weak, 'entrave')
    }
    return
  }
  bonus(f[a], a)
  bonus(pass[attack ? 'attack' : a === 'Soin' ? 'heal' : 'shield'], 'talent')
  if (!attack) return
  const element = {
    Feu: 'fire',
    Glace: 'ice',
    Ombre: 'shadow',
    Eau: 'water',
    Foudre: 'lightning',
    Terre: 'earth',
  }
  bonus(pass[element[e]], e)
  if (p === 'Double') bonus(pass.crit, 'critique')
  if (s.role === 0 || s.seed != null) bonus(s.riposte, 'riposte')
  if (s.role === 3 && !s.units[3 - s.target].hp) bonus(5, 'isolement')
  if (s.role === 4 && h.hp <= h.max / 2) bonus(6, 'malédiction')
  bonus(f.attack, 'carte')
  bonus(f[e], e)
  bonus(f[p], p)
  if (v.hp <= 25) bonus(f.finish, 'exécution')
  if (v.frozen) bonus(f.frozen, 'gel')
  if (v.wet) bonus(f.damp, 'humidité')
  if (v.shield) bonus(f.armored, 'cuirasse')
  if (!h.doses) bonus(f.empty, 'privation')
  if (h.hp <= h.max / 2) bonus(f.rage, 'courroux')
}
