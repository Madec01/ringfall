import { recipes } from './reactions.js'
import { traitText } from './instinct.js'
import { cards, effective, maneuver } from './engine.js'
import {
  affinity,
  affinityBonus,
  spells,
  bestiary,
  familyOf,
  usable,
} from './magic.js'
import { art, atlasArt, modal, sign } from './cards.js'

// Les 4 premiers exercices se jouent en un geste. Les réponses alternatives
// restent valides et ne sont jamais bloquées par le guide.
export function lessonHint(s, r, next) {
  if (s.lesson == null || s.lesson > 3 || s.turn !== 1 || s.result || r.skip)
    return null
  const i = s.lesson,
    hero = s.units[0],
    id = s.ids[hero.slot]
  const win = next.result === 'Victoire'
  const done =
    win &&
    [
      id === 3 && hero.slot === 4 && s.ids[s.units[1].slot] === 7,
      id === 3 && hero.slot === 3 && s.ids[s.units[1].slot] === 0,
      id === 1,
      s.spell === 0 && id === 3,
    ][i]
  if (win)
    return {
      ok: true,
      focus: '#go',
      lines: done
        ? [
            [
              'Votre lame inflige 8 dégâts',
              'Le Squelette a perdu sa lame. Touchez Résoudre.',
            ],
            [
              'Vous frappez en premier',
              'Il a gardé son épée, mais vos 8 dégâts le tuent. Résolvez.',
            ],
            [
              'Marteau 7 + faiblesse 3 = 10 dégâts',
              'Le Squelette est vulnérable au marteau. Résolvez.',
            ],
            [
              'Lame 8 + Braise 2 + faiblesse 3 = 13',
              'Le Vampire craint le feu. Touchez Résoudre.',
            ],
          ][i]
        : ['Cette solution gagne aussi !', 'Touchez Résoudre pour confirmer.'],
    }
  if (r.history.length)
    return {
      focus: '#undo',
      lines: [
        'Il lui restera ' + next.units[1].hp + ' PV',
        'Touchez Annuler pour réessayer.',
      ],
    }
  return {
    focus: ['#right', '[data-seat="3"]', '#right', '[data-spell="0"]'][i],
    lines: [
      [
        'Vous êtes le chevalier en bas',
        'Touchez ↻ à droite pour remplacer votre bouclier par une épée.',
      ],
      [
        'Changez de carte sans tourner',
        'Touchez le + en bas à droite pour y déplacer le chevalier.',
      ],
      [
        'Arc 5 − résistance 3 = 2 dégâts',
        'Le Squelette résiste aux arcs. Touchez ↻ pour essayer le marteau.',
      ],
      [
        'Lame 8 contre 13 PV',
        'Glissez Braise sur la roue pour ajouter du feu à votre attaque.',
      ],
    ][i],
  }
}

export function advice(s, r, next, events, mode = '') {
  if (s.lesson == null || s.result || r.skip) return null
  if (mode) {
    if (
      mode === 'jump' &&
      s.lesson === 7 &&
      maneuver(s, { type: 'jump', n: 0 })
    )
      return ['Touchez l’étoile tout en haut', '[data-seat="0"]']
    if (mode === 'swap' && s.lesson === 7)
      return ['Choisissez la dalle à échanger']
    return null
  }
  if (s.lesson < 4) {
    const hint = lessonHint(s, r, next)
    return hint ? [hint.lines[0], hint.focus] : null
  }
  if (next.result === 'Victoire') return ['Confirmez votre victoire', '#go']
  if (next.result)
    return r.history.length
      ? ['Cette action ne suffit pas. Annulez.', '#undo']
      : null
  const id = s.ids[s.units[0].slot]
  const ready = (k) => s.book?.hand.includes(k) && usable(s, k, r.target)
  const attack = cards[id].kind === 'attack' && !events[0]?.paused
  const move = s.points && !r.history.length
  switch (s.lesson) {
    case 4:
      if (s.turn === 1 && !r.history.length)
        return ['Votre garde absorbe 10 des 11 dégâts', '#go']
      if (s.turn === 2 && move && events[0]?.paused)
        return ['Tournez pour quitter la dalle éteinte', '#right']
      break
    case 5:
      if (s.turn === 1 && !r.history.length) {
        if (r.target === 1)
          return ['Touchez le Vagabond pour le viser', '[data-unit="2"]']
        return ['Cible choisie. Prenez la lame ↻', '#right']
      }
      break
    case 6:
      if (events[0]?.reaction === 'shock')
        return ['Décharge · +3 dégâts', '#go']
      if (s.spell === 6 && next.units[1].wet)
        return ['Marée mouillera la cible. Résolvez.', '#go']
      if (s.spell == null && s.units[1].wet) {
        if (ready(7))
          return ['Ajoutez Foudre à votre attaque', '[data-spell="7"]']
        if (move && s.turn === 2 && s.units[0].slot === 4)
          return ['Prenez la dalle Foudre avec ↺', '#left']
      }
      if (!s.units[1].wet && s.spell == null && ready(6))
        return ['Glissez Marée sur la roue', '[data-spell="6"]']
      break
    case 7:
      if (s.turn === 1 && !r.history.length)
        return ['Résolvez pour préparer la riposte', '#go']
      if (s.counter && attack) return ['Riposte prête · +3 dégâts', '#go']
      if (s.counter && move) {
        if (
          r.gear.includes('jump') &&
          !s.used.includes('jump') &&
          maneuver(s, { type: 'jump', n: 0 })
        )
          return ['Activez la relique Pas spectral', '[data-relic="jump"]']
        if (r.gear.includes('swap') && !s.used.includes('swap'))
          return ['Essayez la relique Permutation', '[data-relic="swap"]']
      }
      break
    case 8:
      if (s.spell === 8) return ['La dalle est réveillée pour ce tour', '#go']
      if (s.spell == null && ready(8))
        return ['Sablier ? Jouez Remontoir', '[data-spell="8"]']
      if (s.turn === 1 && move) return ['Chaque dalle jouée doit se recharger']
      break
    case 9:
      if (s.core && s.turn === 1)
        return ['Touchez la rune au centre de la roue']
      break
    case 10:
      if (r.target !== 2)
        return ['Visez le Mage pour gagner', '[data-unit="2"]']
      if (s.turn === 1 && move)
        return ['Le Mage est ciblé. Placez une attaque devant vous.']
      break
    case 11:
      if (s.turn === 1 && id === 0 && r.target === 1)
        return ['La lame de feu vise le Vampire', '#go']
      break
    case 12:
      if (s.turn === 1 && !r.history.length)
        return ['Touchez le bandeau pour anticiper', '#forecast']
      break
    case 13:
      if (s.turn === 1 && move)
        return ['Prenez l’attaque de zone avec ↺', '#left']
      if (id === 5 && attack) return ['Onde de choc touche aussi les voisins']
      break
    case 14:
      if (!s.inner && next.inner) return ['Janus ouvre un second anneau', '#go']
      if (s.inner && move)
        return ['Essayez un cran du petit anneau', '#innerRight']
      if (s.inner) return ['Chaque siège reçoit deux effets']
      if (s.turn === 1 && move)
        return ['À mi-vie, Janus scinde la roue en deux.']
      break
  }
  return null
}

export function coach(s, r, next, events, mode) {
  const tip = advice(s, r, next, events, mode)
  // Un changement de taille recrée les boutons de siège après cet appel.
  document
    .querySelector('#seats')
    .classList.toggle('firstStep', tip?.[1] === '[data-seat="3"]')
  if (!tip) return
  const [message, selector] = tip
  const objective = document.querySelector('#objective')
  objective.textContent = message
  objective.setAttribute('aria-live', 'polite')
  if (selector) document.querySelector(selector)?.classList.add('taught')
  return tip
}

export function calculation(s, event) {
  if (event?.power == null) return ''
  const id = event.card,
    base = effective(s, id).value
  const delta = affinityBonus(s, event.target)
  if (event.reaction === 'leech') return '<p>' + recipes.leech.desc + '</p>'
  const extra = event.power - base - delta - (event.reactionBonus || 0)
  const target = s.units[event.target]
  const line = (name, value) =>
    '<div><span>' + name + '</span><b>' + value + '</b></div>'
  const change = (n) => (n > 0 ? '+' + n : '−' + Math.abs(n))
  const label =
    s.spell == null
      ? 'Autres effets'
      : spells[s.spell].name +
        (s.second != null ? ' + ' + spells[s.second].name : '')
  const fire = s.second == null && s.spell === 0 && s.heroClass === 0
  return (
    '<section class="arithmetic"><h3>Votre attaque</h3>' +
    line(cards[id].name, base) +
    (event.reactionBonus
      ? line(recipes[event.reaction].name, change(event.reactionBonus))
      : '') +
    (extra
      ? line(
          label + (fire ? ' (3 − 1 du Chevalier)' : ' et modificateurs'),
          change(extra),
        )
      : '') +
    (delta
      ? line(
          delta > 0
            ? 'Faiblesse · ' + affinity(target).weak
            : 'Résistance · ' + affinity(target).strong,
          change(delta),
        )
      : '') +
    line('Puissance avant protection', event.power) +
    line(
      target.name + ' après votre action',
      target.hp + ' → ' + event.units[event.target].hp + ' PV',
    ) +
    '</section>'
  )
}

function example(id) {
  return (
    '<span class="sampleTile">' +
    sign(id) +
    '<b>' +
    familyOf(id) +
    '</b></span>'
  )
}
export function codex(back) {
  const d = modal(
    'Codex',
    `<button id="guideReturn">‹ Retour au guide</button>
 <p>◆ désigne votre cible. Le losange bleu indique votre siège. Touchez + pour marcher ou ↻ pour tourner la roue. Chaque geste coûte un point de manœuvre.</p>
 <p>Sur chaque attaque, lisez la famille sous le chiffre. La dalle de votre héros affiche sa puissance avant protection. Touchez-la pour lire la carte complète.</p>
 <div class="familyKey">${[11, 1, 3, 0, 5, 12, 43, 9, 15, 50].map(example).join('')}</div>
 <div class="fieldbook">${[
   [3, 'Lame', 'La Frappe précise est une attaque de la famille Lame.'],
   [
     4,
     'Garde',
     'Le bouclier absorbe des dégâts jusqu’à votre prochaine action.',
   ],
   [7, 'Soin', 'La croix rend des PV sans dépasser le maximum.'],
   [
     2,
     'Éclipse',
     'Le symbole barré indique une carte sans action. Le sablier, lui, indique une carte en recharge.',
   ],
 ]
   .map(
     ([i, title, msg]) => art(i) + '<p><b>' + title + '</b><br>' + msg + '</p>',
   )
   .join('')}
 ${atlasArt(spells[0].art)}<p><b>Sort</b><br>Un par tour, gratuit. Glissez-le sur la roue. Vous pouvez aussi toucher sa carte puis Préparer.</p></div>
 <p>Une faiblesse ajoute 3 dégâts. Une résistance en retire 3. Seule la cible principale reçoit ce bonus ou cette réduction.</p>
 <h3>Bestiaire</h3>${Object.entries(bestiary)
   .map(
     ([name, v]) =>
       '<div class="folio"><b>' +
       name +
       '</b><span>+3 ' +
       v.weak +
       '</span><small>−3 ' +
       v.strong +
       '</small></div>' +
       traitText(name),
   )
   .join('')}
 <details><summary>Familles des 60 dalles</summary>${cards.map((c) => '<p>' + c.name + ' · ' + familyOf(c) + '</p>').join('')}</details>`,
  )
  d.querySelector('#guideReturn').onclick = back
}

export function introduction(i) {
  const steps = [
    [
      'La roue est partagée',
      'Votre chevalier est en bas. Le Squelette est en haut. Chacun joue la carte devant lui.',
      'Tourner la roue change les deux actions. Vous pourrez annuler avant de confirmer.',
    ],
    [
      'Un pas ou un cran ?',
      'Déplacez votre chevalier vers un siège libre pour changer de carte sans aider votre ennemi.',
      'Un pas coûte un point de manœuvre, comme une rotation. Vous en avez deux par tour.',
    ],
    [
      'Pourquoi seulement 2 dégâts ?',
      'La carte Tir ciblé porte le symbole Arc. Le Squelette résiste aux arcs. Sur les 5 dégâts de base, il en bloque 3.',
      'Le Squelette est faible face au marteau. Ajoutez 3 dégâts aux 7 de cette arme. Tournez la roue pour comparer.',
    ],
    [
      'Trois sorts, un seul choix',
      'Les trois cartes du bas sont vos sorts. Vous pouvez en ajouter un à votre action sans dépenser de point de manœuvre.',
      'Braise transforme la lame en arme de feu. Son bonus de 3 passe à 2 avec le Chevalier.',
      'Le Vampire est faible au feu. Il subit encore 3 dégâts. Votre épée peut donc lui retirer ses 13 PV.',
    ],
    [
      'Deux visages, une vie',
      'Janus joue les deux cartes devant lui. Frapper un visage réduit les points de vie des deux. Visez celui qui a le moins de protection.',
    ],
    [
      'Choisir sa cible',
      'Touchez le nom d’un ennemi pour le viser. Le losange marque votre cible. Si vous la tuez, elle ne peut plus attaquer.',
    ],
    [
      'Mouillez puis électrisez',
      'Ajoutez Marée à une attaque pour mouiller l’Automate. Au tour suivant, utilisez une dalle Foudre ou ajoutez le sort Foudre à une attaque.',
      'La décharge ajoute 3 dégâts et sèche la cible. La faiblesse de l’Automate ajoute encore 3. Touchez ✦ pour lire la formule. Résoudre l’inscrit dans le grimoire.',
    ],
    [
      'Préparez une riposte',
      'Votre talisman Contretemps agit tout seul. Jouez un bouclier pour absorber des dégâts. Au tour suivant, attaquez pour gagner 3 dégâts.',
      'Vos deux autres reliques se trouvent près de vos PV. Touchez-en une puis sa cible. Elles sont gratuites, chacune une fois par combat.',
    ],
    [
      'Rallumez une dalle',
      'Le sablier indique une dalle éteinte. Laissez-la sur un siège vide pendant un tour ou jouez Remontoir pour l’utiliser immédiatement.',
    ],
    [
      'Une arme à double tranchant',
      'Une gravure renforce une carte pour tout le monde. Avant de tourner, vérifiez quelle carte recevra chacun des deux visages de Janus.',
    ],
    [
      'Visez le Mage',
      'La défaite du Mage suffit pour gagner ce combat. Le Gardien peut le protéger avec sa propre carte. Comparez les PV prévus avant de valider.',
    ],
    [
      'Préparez la roue',
      'Sur cette roue d’exercice, déplacez la Frappe incendiaire devant vous pour exploiter la faiblesse du Vampire. Le Gobelin reçoit votre ancienne carte.',
    ],
    [
      'Prévoir un événement',
      'Le bandeau indique le tour de la prochaine perturbation. Touchez-le pour visualiser le tour suivant. Touchez-le à nouveau pour revenir au combat.',
    ],
    [
      'Les attaques de zone',
      'L’Onde de choc frappe la cible choisie et blesse aussi les autres ennemis. Seule la cible principale reçoit le bonus de faiblesse.',
    ],
    [
      'La scission',
      'À mi-vie, Janus ouvre le petit anneau. Chaque symbole modifie la dalle de son siège. Un cran intérieur coûte 1 PM. Touchez un symbole pour lire son effet.',
    ],
  ][i]
  let n = 1
  const d = modal(steps[0], '', 'storyGuide')
  function page() {
    d.innerHTML =
      '<small>Le guide · ' +
      n +
      ' / ' +
      (steps.length - 1) +
      '</small><h2>' +
      steps[0] +
      '</h2><div class="fieldbook">' +
      ([3, 6, 8].includes(i)
        ? atlasArt(spells[i === 3 ? 0 : i === 6 ? 5 + n : 8].art)
        : i === 2
          ? example(n === 1 ? 11 : 1)
          : art(i === 7 ? 4 : 3)) +
      '<p>' +
      steps[n] +
      '</p></div><button class="primary" id="readNext">' +
      (n === steps.length - 1 ? 'À moi de jouer' : 'Suite ›') +
      '</button><button id="skipIntro">Passer l’explication</button>'
    d.querySelector('#readNext').onclick = () =>
      ++n === steps.length ? d.close() : page()
    d.querySelector('#skipIntro').onclick = () => d.close()
  }
  page()
}
