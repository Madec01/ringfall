import { order, reflects, regroup } from './opponents.js'
import { advance, price, visibleRings } from './events.js'
import { playCard, modify } from './effects.js'
import { bossBonus, boardBonus, endBoardTurn, spinBoard } from './boards.js'
import { rings, cards, encounter, weapons, statuses } from './data.js'
export { cards, help } from './data.js'

function shift(row, steps) {
  return row.map((_, i) => row[(i - steps + 8) % 8])
}
export function create(
  variant = 0,
  board = 0,
  passives = {},
  role = undefined,
) {
  const offset = [
    [0, 0, 0],
    [2, 1, -2],
    [-1, -3, 3],
  ][variant % 3]
  return {
    variant,
    board,
    passives,
    ...(role === undefined ? {} : { role }),
    turn: 1,
    ap: 3,
    used: null,
    cardTarget: null,
    target: 1,
    curse: 0,
    result: null,
    units: encounter.map((u) => ({
      ...u,
      hp: u.max,
      shield: 0,
      owner: null,
      status: '',
      wet: 0,
      frozen: 0,
      last: null,
    })),
    rings: rings.map((row, i) => shift(row, offset[i])),
  }
}
function live(state, index) {
  return (index === 1 || index === 2) && state.units[index].hp > 0
}
export function aim(state, index) {
  return !state.result && live(state, index)
    ? { ...state, target: index }
    : null
}
export function move(state, index, dir) {
  if (
    state.result ||
    state.ap < price(state, index) ||
    ![0, 1, 2].includes(index) ||
    ![-1, 1].includes(dir)
  )
    return null
  const cost = price(state, index)
  let q = spinBoard({ ...state, ap: state.ap - cost }, index, dir)
  if (q && cost === 0) q.freeUsed = true
  if (q && state.active?.kind === 'resonate' && !state.freeUsed) {
    const other = (index + (state.board === 5 && state.phase !== 2 ? 2 : 1)) % 3
    const extra = spinBoard({ ...q, board: 0 }, other, dir)
    if (extra) {
      q.rings = extra.rings
      if (extra.marks) q.marks = extra.marks
    }
    q.freeUsed = true
  }
  return q
}
export function card(state, index, target) {
  const def = cards[index]
  if (
    !def ||
    state.result ||
    state.used !== null ||
    (state.deck && !state.deck.slice(0, 4).includes(index)) ||
    state.ap < def.cost ||
    !Number.isInteger(index)
  )
    return null
  if (def.kind === 'enemy' ? !live(state, target) : ![0, 1, 2].includes(target))
    return null
  const next = playCard(state, def, target)
  if (next) describe(next)
  return next
}
const copy = (units) => units.map((u) => ({ ...u }))
function describe(s) {
  s.units.forEach((u, i) => {
    u.status = [
      u.wet && statuses.wet.name,
      u.frozen && statuses.frozen.name,
      s.cardTarget === i && s.used === 0 && 'Brèche',
      s.cardTarget === i && s.used === 2 && 'Entravé',
    ]
      .filter(Boolean)
      .join(' · ')
  })
}
function glyphs(s, i) {
  const [action, element, property] = visibleRings(s).map(
    (r) => r[s.units[i].slot],
  )
  return {
    actor: i,
    order: order(s).indexOf(i) + 1,
    action,
    element,
    property: reflects(s, i) ? s.rings[2][4] : property,
  }
}
function outcome(s) {
  if (!s.units[0].hp) return 'Défaite'
  if (!live(s, 1) && !live(s, 2)) return 'Victoire'
  return null
}
function act(s, i) {
  const event = glyphs(s, i)
  const { action: a, element: e, property: p } = event
  const units = s.units,
    user = units[i]
  const attack = !!weapons[a],
    guard = a === 'Bouclier'
  const tactical = s.seed != null
  const tuning = s.tuning || { delay: 5, fatigue: 3, pressure: 4 }
  const target = attack
    ? i
      ? 0
      : s.target
    : guard && user.trait === 'guard' && live(s, 3 - i)
      ? 3 - i
      : guard && !user.trait && i === 2 && live(s, s.target)
        ? s.target
        : i
  const victim = units[target]
  const details = reflects(s, i) ? ['Miroir · copie ' + p + '.'] : []
  const finish = (label) => ({
    ...event,
    reaction:
      details
        .join(' ')
        .match(/décharge|fracture|riposte|Parade|enchaînement|Fracasse/)?.[0] ||
      (attack && e === 'Ombre' && p === 'Drain' ? 'Siphon' : ''),
    target,
    label,
    detail: details.join(' '),
    units: copy(units),
  })
  const repeat = user.last === a
  user.streak = repeat ? (user.streak || 0) + 1 : 0
  user.previous = user.last
  user.last = a

  // A guard survives the intervening opposing actions, even across a round boundary.
  for (const u of units)
    if (u.owner === i) {
      u.shield = 0
      u.owner = null
    }
  if (a === 'Vide') {
    details.push('Ce secteur fait perdre l’action.')
    return finish('Vide')
  }
  if (a === 'Soin' && !user.doses) {
    details.push('Aucune dose restante.')
    return finish('Soin 0')
  }

  const base = attack ? weapons[a] - (i ? 4 : 0) : guard ? 10 : 11
  let power = base
  let formula = String(base)
  function add(value, reason) {
    power += value
    formula +=
      ' ' +
      (value > 0 ? '+' : '−') +
      ' ' +
      Math.abs(value) +
      ' (' +
      reason +
      ')'
  }
  if (s.marks)
    for (const row of s.marks)
      if (row[user.slot]) add(row[user.slot], 'gravure')
  const b = boardBonus(s, i)
  if (b.amount) add(b.amount, b.reason)
  modify(s, event, attack, add)
  if (p === 'Double') add(Math.floor(base / 2), 'double')
  if (p === 'Écho' && repeat) add(8, 'écho')
  if (guard && e === 'Terre') add(5, 'terre')
  let chain = false
  if (attack) {
    if (s.active?.kind === 'align' && s.active.element === e)
      add(5, 'conjonction temporaire')
    if (s.boss && i === 1) {
      const extra = bossBonus(s, event)
      if (extra) add(...extra)
    }
    if (repeat && !i)
      add(-(tactical ? tuning.fatigue : 5) * user.streak, 'arme répétée')
    if (tactical) {
      if (
        a === 'Épée' &&
        user.previous &&
        user.previous !== 'Épée' &&
        weapons[user.previous]
      )
        add(3, 'enchaînement')
      if (i && user.previous === 'Vide') add(tuning.pressure, 'revanche')
      if (a === 'Marteau' && victim.shield) {
        const n = Math.min(8, victim.shield)
        victim.shield -= n
        details.push('Fracasse ' + n + ' de protection.')
      }
    }
    if ((i === 1 && s.turn % 2 === 1) || (i === 2 && s.turn % 2 === 0))
      add(4, 'fureur')
    if (s.used === 2 && !s.effects && s.cardTarget === i) add(-8, 'entrave')
    if (user.frozen) add(s.phase === 2 && s.board === 3 ? -6 : -3, 'gel')
    if (s.phase === 2 && s.board === 1 && e === 'Feu') add(3, 'fournaise')
    if (e === 'Feu') add(2, 'brûlure')
    if (a === 'Marteau' && victim.frozen) {
      add(7, 'fracture')
      victim.frozen = 0
    }
    if (e === 'Foudre' && victim.wet) {
      add(6, 'décharge')
      victim.wet = 0
      chain = true
    }
  }
  if (power < 0) formula = 'max(0, ' + formula + ')'
  power = Math.max(0, power)
  details.push('Puissance ' + formula + ' = ' + power + '.')
  const heal = (u, n) => {
    const amount = Math.min(u.max - u.hp, n)
    u.hp += amount
    details.push(u.name + ' +' + amount + ' PV.')
    return amount
  }
  function apply(id, n, primary) {
    const u = units[id]
    if (guard) {
      if (s.used === 0 && s.cardTarget === id) {
        details.push('Brèche empêche la protection de ' + u.name + '.')
        return 0
      }
      if (n >= u.shield) {
        u.shield = n
        u.owner = i
      }
      details.push(u.name + ' reçoit ' + u.shield + ' de protection.')
      return u.shield
    }
    if (!attack) return heal(u, n)
    const blocked = p === 'Percée' ? 0 : Math.min(u.shield, n)
    u.shield -= blocked
    const damage = Math.min(u.hp, n - blocked)
    u.hp -= damage
    details.push(
      u.name +
        ' −' +
        damage +
        ' PV' +
        (blocked ? ' (' + blocked + ' absorbés)' : '') +
        '.',
    )
    if (tactical && i && id === 0 && blocked && u.owner === 0) {
      const reflect = Math.min(6, Math.ceil(blocked / 2), user.hp)
      user.hp -= reflect
      details.push('Parade · renvoie ' + reflect + ' PV.')
    }
    if (primary && damage && user.hp) {
      if (e === 'Eau') {
        u.wet = statuses.wet.duration + (!i && s.role === 1 ? 1 : 0)
        details.push(statuses.wet.name + '.')
      }
      if (e === 'Glace') {
        u.frozen = statuses.frozen.duration + (!i && s.role === 1 ? 1 : 0)
        details.push(statuses.frozen.name + '.')
      }
      const leech =
        (e === 'Ombre' ? 2 : 0) +
        (p === 'Drain' ? 3 : 0) +
        (!i ? s.passives?.leech || 0 : 0)
      if (leech) heal(user, Math.min(damage, leech))
    }
    return damage
  }
  if (a === 'Soin') details.push('Doses restantes : ' + --user.doses + '.')
  const amount = apply(target, power, true)
  const other = 3 - target
  if (target && live(s, other)) {
    if (p === 'Zone') apply(other, Math.floor(power * 0.6), false)
    if (chain && live(s, other)) apply(other, 5, false)
  }
  describe(s)
  return finish(a + ' ' + amount)
}

// Resolve once into a timeline of snapshots. Rendering and forecasting share it.
export function resolve(state) {
  if (state.result) return { next: state, events: [] }
  const next = { ...state, units: copy(state.units) }
  const events = []
  const sequence = order(state)
  for (const i of sequence) {
    if (next.units[i].hp)
      events.push({ ...act(next, i), order: sequence.indexOf(i) + 1 })
    if (!i && next.effects?.rewind)
      Object.assign(next, spinBoard(next, next.cardTarget, -1))
    if ((next.result = outcome(next))) break
  }
  if (!next.result && next.curse > 0) {
    const hero = next.units[0],
      hit = Math.min(hero.hp, next.curse)
    hero.hp -= hit
    events.push({
      actor: -1,
      target: 0,
      action: 'Malédiction',
      element: 'Ombre',
      label: 'Malédiction ' + hit,
      detail: '−' + hit + ' PV sans protection.',
      units: copy(next.units),
    })
    next.result = outcome(next)
  }
  if (!next.result) {
    const me = next.units[0]
    if (next.seed != null) {
      const guard = events.find((e) => e.actor === 0 && e.action === 'Bouclier')
      next.riposte = guard
        ? (next.role === 0 ? 8 : 5) + Math.min(6, me.shield)
        : 0
    } else if (next.role === 0) next.riposte = Math.min(8, me.shield)
    endBoardTurn(next)
    advance(next)
    regroup(next)
    delete next.effects
    for (const u of next.units) {
      u.wet = Math.max(0, u.wet - 1)
      u.frozen = Math.max(0, u.frozen - 1)
      if (u.owner === 0 || !next.units[u.owner]?.hp) {
        u.shield = 0
        u.owner = null
      }
    }
    if (!live(next, next.target)) next.target = 3 - next.target
    next.turn++
    next.curse = Math.max(
      0,
      next.turn -
        (next.seed == null ? 3 : (next.tuning?.delay ?? 5)) -
        (next.passives?.curseResist || 0),
    )
    next.ap = next.role === 2 && next.turn % 3 === 0 ? 4 : 3
    next.used = next.cardTarget = null
    describe(next)
  }
  return { next, events }
}
export function intent(state, index) {
  const { events, next } = resolve(state)
  return (
    events.find((event) => event.actor === index) || {
      ...glyphs(state, index),
      target: index,
      label: next.units[index].hp ? 'Terminé' : 'Éliminé',
      detail: 'Aucune action.',
      units: copy(state.units),
    }
  )
}
