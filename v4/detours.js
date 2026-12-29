import { availableTalismans, draw } from './roads.js'
import { passives } from './passives.js'

// Les haltes sont indexées par le nombre de combats gagnés. Leurs tirages
// restent indépendants de ceux des dons, même en cas de refus.
const places = {
  market: [
    'Le marchand nomade',
    'Une seule acquisition, valable jusqu’au dernier sceau.',
    2,
    'M2 10 5 4H19L22 10Q19 14 17 10Q14 14 12 10Q9 14 7 10Q5 14 2 10ZM5 13V20H19V13M10 20V15H14V20M7 10 9 4M17 10 15 4',
  ],
  spring: [
    'La source de lune',
    'L’eau se retire dès votre premier vœu.',
    3,
    'M12 2Q2 14 7 18Q12 23 17 18Q22 14 12 2ZM9 14Q9 17 12 17M3 20Q12 24 21 20',
  ],
  altar: [
    'L’autel des astres',
    'Le pacte ouvre une voie secrète au prochain combat. Vous pourrez toujours affronter le gardien habituel.',
    4,
    'M12 2 14 8 20 10 14 12 12 18 10 12 4 10 10 8ZM5 16V19H19V16M3 22H21',
  ],
  chest: [
    'Le coffre scellé',
    '',
    1,
    'M3 11V8Q3 5 6 5H18Q21 5 21 8V19H3ZM3 11H10M14 11H21M10 10H14V14H10ZM6 5V19M18 5V19',
  ],
  omen: [
    'Le miroir des brumes',
    '',
    5,
    'M12 3C2 3 2 18 12 18C22 18 22 3 12 3ZM9 12 14 7M12 13 15 10M12 18V21M8 21H16',
  ],
}
export function landmarks(t) {
  if (!t.alchemy || t.map?.length !== 10) return []
  const order = ['market', 'spring', 'chest', 'omen']
  for (let i = 3; i > 0; i--) {
    const j = draw(t.seed, 2010 + i, i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  order.splice(2, 0, 'altar')
  return order.map((id, i) => {
    const step = [1, 3, 4, 6, 8][i]
    const [name, hint, zone, icon] = places[id]
    const done = t.detours?.find((v) => v.step === step)
    return { id, step, name, hint, zone, icon, done }
  })
}

export function encounter(t) {
  const place = landmarks(t).find((v) => v.step === t.trail.length)
  if (!place || place.done || t.phase !== 'camp' || t.prize) return null
  const options = []
  const offer = (id, label, desc, effect) =>
    options.push({
      id,
      label,
      desc,
      effect,
      disabled:
        t.embers + (effect.embers || 0) < 0 || t.hp + (effect.hp || 0) <= 0,
    })
  switch (place.id) {
    case 'market': {
      const pool = availableTalismans(t)
      for (let i = 0; i < 3 && pool.length; i++) {
        const [key] = pool.splice(draw(t.seed, 2040 + i, pool.length), 1)
        const p = passives[key]
        offer(
          key,
          p.icon + ' ' + p.name + ' · ' + (2 + i) + ' braises',
          p.desc,
          { relic: key, embers: -2 - i },
        )
      }
      offer(
        'trade',
        'Vendre un souvenir',
        'Gagnez 2 braises en échange de 3 PV.',
        { embers: 2, hp: -3 },
      )
      break
    }
    case 'spring':
      if (t.hp < t.max)
        offer(
          'drink',
          'Boire',
          'Récupérez ' + Math.min(12, t.max - t.hp) + ' PV.',
          { hp: 12 },
        )
      offer('wish', 'Faire un vœu', 'Gagnez 3 PV maximum et récupérez 3 PV.', {
        max: 3,
        hp: 3,
      })
      offer('vial', 'Remplir une fiole', 'Échangez l’eau contre 3 braises.', {
        embers: 3,
      })
      break
    case 'altar': {
      offer(
        'pact',
        'Jurer fidélité · −4 PV',
        'Défiez Orion pour gagner 5 braises en cas de victoire.',
        { hp: -4, secret: true },
      )
      if (t.odyssey) {
        const elite = ['elite', 'blades'].includes(t.trail[3]?.site)
        const rival = elite ? 'bront' : 'vesper'
        place.hint = elite
          ? 'Le sang des élites réveille Bront sous la glace. Orion vous tend aussi la main.'
          : 'Le carillon de Vesper couvre le chant des astres. Les chasseurs d’élites entendent plutôt gronder Bront.'
        offer(
          rival,
          elite ? 'Réveiller Bront · −2 braises' : 'Défier Vesper · −2 braises',
          elite
            ? 'Survivez à sa pluie de glace. Victoire · 5 braises.'
            : 'Survivez aux échanges de cartes. Victoire · 5 braises.',
          { embers: -2, secret: rival },
        )
      }
      offer(
        'shatter',
        'Briser le sceau',
        'Récupérez 2 braises et renoncez à la voie secrète.',
        { embers: 2 },
      )
      break
    }
    case 'chest': {
      const trap = draw(t.seed, 2050, 2)
      place.hint = trap
        ? 'Piège détecté. La serrure est empoisonnée.'
        : 'Coffre béni. Choisissez une seule offrande.'
      offer(
        'open',
        'Forcer la serrure',
        trap ? 'Perdez 5 PV et gagnez 6 braises.' : 'Gagnez 5 braises.',
        { hp: trap ? -5 : 0, embers: trap ? 6 : 5 },
      )
      offer(
        'safe',
        trap ? 'Désarmer le piège' : 'Absorber la lumière',
        trap
          ? 'Gagnez 2 braises sans perdre de PV.'
          : 'Gagnez 4 PV maximum et récupérez 4 PV.',
        trap ? { embers: 2 } : { hp: 4, max: 4 },
      )
      break
    }
    case 'omen':
      if (draw(t.seed, 2060, 2)) {
        place.hint = 'Un reflet tend trois talismans de combat.'
        offer(
          'gift',
          'Suivre le reflet',
          'Accédez aux trois reliques actives au prochain combat pour 2 braises.',
          { embers: -2, blessed: true },
        )
        offer('coin', 'Refuser le marché', 'Récupérez 1 braise.', { embers: 1 })
      } else {
        place.hint = 'Votre reflet a vieilli de cent ans.'
        offer(
          'youth',
          'Racheter sa jeunesse',
          'Payez 2 braises pour gagner 5 PV maximum et récupérer 5 PV.',
          { max: 5, hp: 5, embers: -2 },
        )
        offer(
          'fade',
          'Laisser passer le temps',
          'Échangez 2 PV contre 3 braises.',
          { hp: -2, embers: 3 },
        )
      }
  }
  return { ...place, options }
}
function record(t, place, choice, label) {
  return {
    ...t,
    detours: [
      ...(t.detours || []),
      { step: place.step, id: place.id, choice, label },
    ],
  }
}
export function recordPass(t) {
  const place = encounter(t)
  return place ? record(t, place, 'skip', 'Halte ignorée') : t
}
export function visit(t, step, id) {
  const place = encounter(t)
  const choice = place?.options.find((o) => o.id === id)
  if (!choice || place.step !== step || choice.disabled) return null
  const e = choice.effect
  const q = record(t, place, id, choice.label)
  q.embers += e.embers || 0
  q.max += e.max || 0
  q.hp = Math.min(q.max, q.hp + (e.hp || 0))
  if (e.secret)
    q.map = t.map.map((row, i) =>
      i === step ? [...row, e.secret === true ? 'orion' : e.secret] : row,
    )
  if (e.relic) q.passives = [...t.passives, e.relic]
  if (e.blessed) q.blessed = true
  return q
}
