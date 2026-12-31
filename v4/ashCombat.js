import { opening } from './life93.js'
import { support } from './company90.js'
import { create } from './engine.js'
import { awaken } from './instinct.js'
import { enchant } from './hand.js'
import { equipment } from './lab.js'
import { converge, locationHeart } from './convergence.js'
import { stats, resolveAshes } from './ashes.js'
import { earn } from './profile.js'

// A separate combat snapshot keeps arena and expedition saves intact.
export function ashRun(data) {
  const w = data.ashes
  if (w.run) return w.run
  const f = w.fight,
    boss = f.type === 'boss',
    gear = stats(w)
  const seed =
    (w.seed + Math.imul(w.pos + 1, 123457) + Math.imul(w.steps || 0, 3729)) >>>
    0
  const base = create(
    [...data.sets[data.index].ids],
    boss ? 3 : f.ally ? 1 : 0,
    seed,
    seed % 8,
  )
  base.ash = {
    name: f.name,
    ally90: support(w),
    site: f.site,
    terrain: f.effect?.text,
    attack: gear.attack + (f.effect?.attack || 0),
    guard: gear.guard + (f.effect?.guard || 0),
    armor: gear.armor,
    armorId: w.equipped.armor,
    weapon: gear.weapon,
    ornaments: { ...w.ornaments },
    boots: w.equipped.charm === 22,
  }
  base.realm = f.realm
  base.tactics = base.alchemy = base.odyssey = true
  base.limit = boss ? 11 : 12
  const knight = base.units[0]
  knight.hp = w.hp
  knight.max = gear.max
  for (let i = 1; i < base.units.length; i++) {
    const u = base.units[i]
    if (!boss)
      u.name =
        (i === 1 ? f.type : f.ally) === 'goblin' ? 'Gobelin' : 'Squelette'
    u.hp = u.max = i === 2 && !boss ? Math.ceil(f.enemyHp * 0.65) : f.enemyHp
  }
  awaken(base)
  if (f.effect?.shield) base.units[1].shield = f.effect.shield
  enchant(base, { profile: { ...data.profile, hero: 0 } })
  equipment(base, data.profile)
  opening(w, base)
  if (boss) base.boss = true
  converge(
    base,
    data.sets[data.index].ids,
    locationHeart(w),
    seed % 8,
    w.equipped.weapon,
  )
  return (w.run = {
    start: base,
    base,
    gear: data.gear.slice(),
    offset: 0,
    target: 1,
    history: [],
    log: [],
  })
}

// Settled once, alongside the terminal turn, before playing its animation.
export function settleAsh(data, next) {
  const w = data.ashes
  if (!w.fight || !next.result) return
  const boss = w.fight.type === 'boss'
  const win = next.result === 'Victoire'
  const loot = w.fight.loot
  if (win && loot != null && !w.bag.includes(loot)) w.run.loot89 = loot
  const result = resolveAshes(w, win, next.units[0].hp)
  let extra = ''
  if (win) {
    const xp = boss ? 80 : 16
    const packs = earn(data.profile, xp)
    extra = ' · +' + xp + ' XP' + (packs ? ' · +' + packs + ' Ringpack' : '')
  }
  w.run.reward = result + extra
}
