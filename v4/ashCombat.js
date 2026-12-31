import { silenced } from './districts11.js'
import { tells10 } from './boss10.js'
import { won10 } from './saga10.js'
import { survey, gift, grade98 } from './journey98.js'
import { closeLife } from './memory99.js'
import { grow, findTile } from './khaatys.js'
import { opening } from './life93.js'
import { support } from './company90.js'
import { create, cards } from './engine.js'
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
  survey(w)
  const k = w.k97,
    ids = k?.ids || data.sets[data.index].ids
  const f = w.fight,
    boss = f.type === 'boss',
    gear = stats(w)
  const seed =
    (w.seed + Math.imul(w.pos + 1, 123457) + Math.imul(w.steps || 0, 3729)) >>>
    0
  const base = create([...ids], boss ? 3 : f.ally ? 1 : 0, seed, seed % 8)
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
    armour98: k ? grade98(w, w.equipped.armor) : 0,
    boots98: w.equipped.boots,
    boots: !!w.equipped.boots || w.equipped.charm === 22,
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
  if (w.saga && tells10[f.name]) {
    base.units[1].name = f.name
    const sealed = silenced(w, f.name)
    if (!sealed) base.ash.signature = f.name
    else base.ash.bound = f.name
    base.ash.terrain = [
      sealed ? 'Pouvoir scellé' : tells10[f.name],
      base.ash.terrain,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  awaken(base)
  if (f.effect?.shield) base.units[1].shield = f.effect.shield
  enchant(base, {
    profile: { ...data.profile, hero: 0, deck: k?.deck || data.profile.deck },
  })
  if (k) {
    base.k97 = structuredClone(k)
    base.cardLevels = Array.from(
      { length: 60 },
      (_, i) => 1 + (k.levels[i] || 0),
    )
  } else equipment(base, data.profile)
  opening(w, base)
  if (boss) base.boss = true
  converge(base, ids, locationHeart(w), seed % 8, w.equipped.weapon)
  return (w.run = {
    start: base,
    base,
    gear: k
      ? k.level >= 10
        ? ['swap', 'jump']
        : k.level >= 8
          ? ['swap']
          : []
      : data.gear.slice(),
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
  const k = w.k97,
    battle = w.fight,
    loot = battle.loot
  if (win && loot != null && !w.bag.includes(loot)) w.run.loot89 = loot
  if (k && !win && next.units[0].hp === 0) {
    w.fight = null
    w.hp = 0
    k.dead = true
    w.run.reward = closeLife(w, data.profile, 'Défaite')
    return
  }
  const prior = k?.xp
  const result = resolveAshes(w, win, next.units[0].hp)
  let extra = ''
  if (win && k) {
    const points = boss ? 35 : battle.ally || battle.level >= 3 ? 20 : 10
    const chapter = won10(w, battle)
    if (chapter) w.run.chapter = battle.site
    grow(
      w,
      'fight:' +
        (w.saga && boss ? 'Janus' : (battle.site ?? 'patrol' + battle.patrol)),
      points,
    )
    if (
      (!w.saga || battle.site === 'throne') &&
      ['raven', 'mine', 'throne'].includes(battle.site)
    )
      grow(w, 'seal:' + battle.site, 20)
    const s = w.run.start,
      foes = s.ids.filter((id) => s.crystal.origins[id] === 1)
    const id = foes[s.seed % foes.length]
    k.copper++
    extra =
      ' · +' +
      (k.xp - prior) +
      ' XP · Niv. ' +
      k.level +
      ' · +1 cuivre · ' +
      (findTile(w, id)
        ? 'Dalle trouvée · ' + cards[id].name
        : '+1 cuivre (doublon ou réserve pleine)')
    if (!boss && points === 20) {
      k.elites = (k.elites || 0) + 1
      if (k.elites % 3 === 0)
        extra += ' · ' + gift(w, (w.seed + k.elites) % 12, 'elite' + k.elites)
    }
    if (chapter) extra += ' · ' + chapter
    if (boss && w.saga) {
      w.saga.pending = true
    } else if (boss) {
      extra += ' · ' + closeLife(w, data.profile, 'Victoire')
      k.finished = true
    }
  } else if (win) {
    const xp = boss ? 80 : 16
    const packs = earn(data.profile, xp)
    extra = ' · +' + xp + ' XP' + (packs ? ' · +' + packs + ' Ringpack' : '')
  }
  w.run.reward = result + extra
}
