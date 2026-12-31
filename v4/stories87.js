// Story state belongs to this journey. Derive the available scene again on every choice.
import {
  caravan,
  supplies,
  capacity,
  tick,
  remaining,
  darkCost,
} from './travel76.js'
const done = (w, k) => w.cells.some((c) => c.site?.key === k && c.site.done)
export function thread(w) {
  if (w.surface) return
  const q = w.tale
  if (!q || q.end) return
  if (done(w, 'cache') && !q.route)
    return ['cache', 'Parlez à Ysée près de la malle.']
  if (!q.route) return ['cache', 'Ouvrez la malle et parlez à Ysée.']
  if (!done(w, 'raven')) return ['raven', 'Libérez Orme à la Tour du Corbeau.']
  if (!q.escort) return ['raven', 'Parlez au forgeron libéré.']
  return ['home', 'Retrouvez Orme à Brumelande.']
}
export function trust(w) {
  const t = w.tale || {}
  const watch =
    (w.guards || 0) +
    Number(t.route === 'arms') +
    Number(t.escort === 'guard') +
    Number(t.end === 'watch')
  const woods =
    (w.woods || 0) +
    Number(t.route === 'scout') +
    Number(t.escort === 'shelter') +
    Number(t.end === 'woods')
  return { watch, woods }
}
export function speaker(w, k) {
  if (w.surface) return
  const q = w.tale
  if (k === 'home' && !q && done(w, 'raven'))
    return [
      0,
      'Maëlle',
      'Depuis la chute de la Sentinelle, nous cherchons Orme, notre forgeron. Ysée a retrouvé sa trace près de la malle du guet.',
    ]
  if (k === 'home' && !q)
    return [
      0,
      'Maëlle',
      w.k97
        ? 'Un bref, deux longs… La cloche a sonné comme ça cette nuit. Puis le nom de Lise a disparu du registre. Orme réparait la cloche. Ysée a vu ses ravisseurs près de la malle du guet. Retrouve-le.'
        : 'La tour a cessé de sonner. Orme y réparait la cloche. Ysée a vu ses ravisseurs près de la malle du guet. Peux-tu le ramener ?',
    ]
  if (k === 'cache' && q && !q.route && done(w, k))
    return [
      2,
      'Ysée',
      'Orme est à la Tour du Corbeau. Je peux te montrer un sentier ou vendre ces chaînes au guet.',
    ]
  if (k === 'raven' && q?.route && done(w, k) && !q.escort)
    return [
      1,
      'Orme',
      w.k97
        ? 'J’ai gravé le nom de Lise dans la cloche. Le métal se souvient, même quand les gens oublient. Cherche les trois sceaux de Janus. Mais d’abord, qui escortera les familles ?'
        : 'Tu m’as libéré. Il reste des familles dans les bois. Qui doit les escorter au village ?',
    ]
  if (k === 'home' && q?.escort && !q.end)
    return [
      1,
      'Orme',
      'La forge brûle à nouveau. Il reste assez de métal pour armer le guet ou les rôdeurs. Tu recevras la première arme.',
    ]
  if (k === 'home' && q?.end)
    return [
      1,
      'Orme',
      q.end === 'watch'
        ? 'La cloche rappelle les sentinelles. Les portes tiendront.'
        : 'Les rôdeurs ont repris les sentiers. Les familles peuvent enfin rentrer.',
    ]
  if (k === caravan(w) && k !== 'home')
    return [
      3,
      'Silas',
      'Ma caravane repart demain. Un détour vaut parfois mieux qu’un duel.',
    ]
  if (k === 'boat' && w.secret && !w.hoard)
    return [2, 'Ysée', 'La fausse quille est là, juste sous les filets.']
  if (k === 'home')
    return [
      0,
      'Maëlle',
      'Si tu retrouves Orme, ramène-le ici. Nous avons besoin de sa forge.',
    ]
}
const tunnelExit = (w, k) =>
  w.cells.find((c) => c.site?.key === (k === 'boat' ? 'ash' : 'boat'))
export function scenes(w, k) {
  if (w.surface || w.fight) return []
  const q = w.tale,
    list = []
  const add = (id, label, blocked = false) =>
    list.push({ id: 'story-' + id, label, disabled: blocked })
  if (k === 'home' && !q)
    add(
      'start',
      w.saga
        ? 'Montrer le bol · Partir avec Maëlle'
        : 'Chercher Orme · Quête facultative',
    )
  if (k === 'cache' && q && !q.route && done(w, k)) {
    add('scout', 'Suivre Ysée · Vue étendue et indice secret · Rôdeurs +1')
    add('arms', 'Vendre les chaînes · +6 or · Guet +1')
  }
  if (k === 'raven' && q?.route && done(w, k) && !q.escort) {
    add('guard', 'Payer une escorte · −4 or · Guet +1', w.gold < 4)
    add(
      'shelter',
      'Partager les vivres · −1 provision · Rôdeurs +1',
      !supplies(w),
    )
    add('alone', 'Laisser Orme rentrer seul · Sans frais')
  }
  if (k === 'home' && q?.escort && !q.end) {
    add(
      'watch',
      'Armer le guet · ' +
        (w.bag.includes(2) ? '+12 or' : 'Masse d’acier') +
        ' · Guet +1',
    )
    add(
      'woods',
      'Armer les rôdeurs · ' +
        (w.bag.includes(24) ? '+4 or' : 'Arc de la lisière') +
        ' · Rôdeurs +1',
    )
  }
  if (k === 'home' && q?.end) {
    const { watch, woods } = trust(w)
    if (watch >= 2 && !q.plate)
      add(
        'plate',
        w.bag.includes(7)
          ? 'Gratitude du guet · +12 or'
          : 'Gratitude du guet · Haubert offert',
      )
    if (woods >= 2 && !q.boots)
      add(
        'boots',
        w.bag.includes(22)
          ? 'Gratitude des rôdeurs · +5 or'
          : 'Gratitude des rôdeurs · Bottes offertes',
      )
    for (const [slot, title, bonus] of [
      ['weapon', 'Tremper', 'attaque'],
      ['armor', 'Renforcer', 'garde'],
    ]) {
      const id = w.equipped[slot]
      if (!w.k97 && !w.forged?.includes(id))
        add(
          slot,
          title + ' · +1 ' + bonus + ' sur la pièce portée · 8 or',
          w.gold < 8,
        )
    }
  }
  if (k === caravan(w) && w.tradeDay !== w.day)
    add(
      'deal',
      'Silas · 2 provisions pour 2 or',
      w.gold < 2 || supplies(w) + 2 > capacity(w),
    )
  if (k === 'boat' && w.secret && !w.hoard)
    add('keel', 'Soulever la fausse quille · Butin caché')
  if (w.hoard && ['ash', 'boat'].includes(k)) {
    const dest = tunnelExit(w, k)
    const blocked = w.enemies.some((u) => u.pos === dest.id)
    const loss = Math.min(w.hp - 1, darkCost(w, 2))
    add(
      'tunnel',
      'Galerie du passeur · ' +
        dest.site.name +
        ' · ' +
        (blocked
          ? 'Sortie surveillée'
          : '2 h' + (loss ? ' · −' + loss + ' PV' : '')),
      blocked || remaining(w) < 2,
    )
  }
  return list
}
export function chooseStory(w, id, give, reveal) {
  if (id === 'story-a' || id === 'story-b') return roadChoice(w, id, reveal)
  const k = w.cells[w.pos].site?.key
  if (!scenes(w, k).some((a) => a.id === id && !a.disabled)) return ''
  const pick = id.slice(6),
    q = w.tale
  switch (pick) {
    case 'start':
      w.tale = {}
      return 'Le dernier sonneur · Quête dans le journal'
    case 'arms':
    case 'scout':
      q.route = pick
      if (pick === 'arms') {
        w.gold += 6
        return 'Guet +1 · +6 or'
      }
      w.secret = true
      reveal(w, 5)
      return 'Rôdeurs +1 · Fouillez la barque du passeur'
    case 'shelter':
    case 'guard':
    case 'alone':
      q.escort = pick
      if (pick === 'guard') w.gold -= 4
      if (pick === 'shelter') w.food = supplies(w) - 1
      return 'Orme vous attend à Brumelande'
    case 'watch':
    case 'woods':
      q.end = pick
      return 'Forge ouverte · ' + give(w, pick === 'watch' ? 2 : 24)
    case 'plate':
    case 'boots':
      q[pick] = true
      return give(w, pick === 'plate' ? 7 : 22)
    case 'armor':
    case 'weapon':
      w.gold -= 8
      ;(w.forged ??= []).push(w.equipped[pick])
      return 'Pièce forgée · +1 ' + (pick === 'weapon' ? 'attaque' : 'garde')
    case 'deal':
      w.tradeDay = w.day
      w.gold -= 2
      w.food = supplies(w) + 2
      return 'Silas · +2 provisions'
    case 'keel':
      w.hoard = true
      return 'Passage ouvert vers le frêne creux · ' + give(w, 13)
    case 'tunnel':
      w.pos = tunnelExit(w, k).id
      tick(w, 2, false)
      w.steps++
      reveal(w)
      delete w.continueTo
      delete w.trip76
      return 'Traversée sous la rivière · 2 h'
  }
}
const roadRoll = (w) => (Math.imul(w.seed ^ w.pos, 2654435761) >>> 0) % 7
export function roadBlocked(w) {
  const roll = roadRoll(w)
  return (
    (roll === 3 && w.gold < 3) ||
    (roll === 4 && !remaining(w)) ||
    (roll === 5 && !supplies(w)) ||
    (roll === 1 && !supplies(w)) ||
    (roll === 2 && supplies(w) >= capacity(w))
  )
}
export function roadside(w) {
  if (
    w.surface ||
    w.fight ||
    w.tradeRoad === w.day ||
    w.cells[w.pos].visited87 ||
    w.cells[w.pos].site ||
    !w.steps
  )
    return null
  const roll = roadRoll(w)
  if (w.saga && roll === 3)
    return [
      'Le cuivre dans la plaie',
      'Une porteuse serre sa main autour d’une écharde de l’Astrolabe. Elle refuse de jeter ce qui pourrait payer son passage.',
      'Acheter l’éclat · −3 or · +2 cuivre',
      'La guider au dispensaire · Guet +1',
    ]
  if (w.saga && roll === 4)
    return [
      'Le cartographe aveugle',
      'Il trace les routes en écoutant le bruit de tes pas. « Donne-moi une heure et je dessinerai le reste. »',
      'Poser pour sa carte · 1 h · Vue étendue' +
        (w.overtime ? ' · −1 PV' : ''),
      'Vendre tes notes · +3 or',
    ]
  if (w.saga && roll === 5)
    return [
      'Une voix dans la brume',
      'Quelqu’un chante la berceuse de Lise. Sous un châle tu trouves une enfant et son petit frère.',
      'Partager le pain · −1 provision · Rôdeurs +2',
      'Signaler le camp au guet · Guet +1',
    ]
  if (roll > 2) return null
  return roll === 0
    ? [
        'Une bourse dans la boue',
        'Une marque du guet est cousue sur le cuir.',
        'La garder · +4 or',
        'La restituer · Guet +1',
      ]
    : roll === 1
      ? [
          'La dernière flèche',
          'Une éclaireuse blessée réclame des vivres.',
          'Panser sa plaie · −1 provision · Rôdeurs +1',
          'Écouter son conseil · Vue étendue',
        ]
      : [
          'Une cache sous la mousse',
          'Le verrou cède. Vous pouvez emporter un seul lot.',
          'Prendre le pain · +1 provision',
          'Prendre les pièces · +2 or',
        ]
}
export function roadChoice(w, id, reveal) {
  if (!roadside(w) || !['story-a', 'story-b'].includes(id)) return ''
  const a = id === 'story-a',
    roll = roadRoll(w)
  if (a && roadBlocked(w)) return ''
  w.tradeRoad = w.day
  w.cells[w.pos].visited87 = true
  if (roll === 3 && a) {
    w.gold -= 3
    w.k97.copper += 2
    return '+2 cuivre'
  }
  if (roll === 4) {
    if (a) {
      tick(w, 1, false)
      reveal(w, 5)
      return 'Les environs se dévoilent'
    }
    w.gold += 3
    return '+3 or'
  }
  if (roll === 5 && a) {
    w.food = supplies(w) - 1
    w.woods = (w.woods || 0) + 2
    return 'Rôdeurs +2'
  }
  if ((!roll || roll === 3 || roll === 5) && !a) {
    w.guards = (w.guards || 0) + 1
    return 'Guet +1'
  }
  if (roll === 1) {
    if (!a) {
      reveal(w, 4)
      return 'Les environs se dévoilent'
    }
    w.woods = (w.woods || 0) + 1
    w.food = supplies(w) - 1
    return 'Rôdeurs +1'
  }
  if (roll === 2 && a) {
    w.food = supplies(w) + 1
    return '+1 provision'
  }
  const gold = roll ? 2 : 4
  w.gold += gold
  return '+' + gold + ' or'
}
