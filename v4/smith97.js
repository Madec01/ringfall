import { jewelBox } from './stones98.js'
import { cards } from './engine.js'
import { art, atlasArt, modal } from './cards.js'
import { spells } from './magic.js'
import { inscription } from './weave95.js'
import { gates, schools, tier, trade, practice } from './khaatys.js'
export function smith(w, save) {
  const k = w.k97,
    t = tier(k)
  let tab = 0,
    i = k.ids[3],
    moving = false,
    note = ''
  function draw() {
    const btn = (cmd, id, label, off = false) =>
      '<button data-op="' +
      cmd +
      '" data-value="' +
      id +
      '" ' +
      (off ? 'disabled' : '') +
      '>' +
      label +
      '</button>'
    const c = cards[i],
      n = k.levels[i] || 0
    const ring = k.ids
      .map((id, j) => {
        const angle = ((j - 4) * Math.PI) / 4
        return (
          '<button style="left:' +
          (50 + 37 * Math.sin(angle)) +
          '%;top:' +
          (50 + 37 * Math.cos(angle)) +
          '%" class="' +
          (id === i ? 'chosen ' : '') +
          ([3, 4].includes(j) || k.preferred === id ? 'lock' : '') +
          '" data-op="tile" data-value="' +
          id +
          '" aria-label="' +
          cards[id].name +
          '">' +
          art(id) +
          '<b>' +
          (cards[id].value || '↻') +
          '</b></button>'
        )
      })
      .join('')
    const ready = k.ids.includes(i)
    const learned = k.ranks[0] + k.ranks[1]
    modal(
      'Astrolabe',
      `<center>Niv. ${k.level} · ${k.xp} / ${gates[k.level + 1] || '★'} XP · ${w.gold} or · ${k.copper} cuivre</center>
 <nav>${['Dalles', 'Sorts', 'Talents', 'Runes'].map((name, m) => btn('tab', m, name, m === tab)).join('')}</nav>
 <strong role="status">${note}</strong>` +
        (tab === 0
          ? `<div class="dial97">${ring}<em>${moving ? 'Où placer<br>' + c.name + ' ?' : '3 de vous<br>3 ennemies<br>2 du lieu'}</em></div>
 <center>Or · dalles garanties. La troisième ${k.preferred != null ? 'est fixée.' : 'est tirée au sort.'}</center>
 <h3>${c.name} · +${n} ${k.etch[i] || ''}</h3>${c.desc}
 <nav>${ready ? btn('move', i, moving ? 'Annuler' : 'Échanger') : btn('melt', i, 'Fondre · +1 cuivre')}${ready && t >= 2 && !k.ids.slice(3, 5).includes(i) ? btn('pin', i, k.preferred === i ? 'Libérer' : 'Garantir') : ''}
 ${n < 2 ? btn('level', i, t < 1 + n * 2 ? 'Renfort niv. ' + (2 + 4 * n) : 'Renfort · ' + (n ? 8 : 4) + ' or + ' + (n + 1) + ' cuivre', t < 1 + n * 2) : ''}</nav>
 <p>Attaque, garde ou soin sur votre dalle +1, sur la leur −1. Même règle pour eux. Le renfort profite aux deux camps.</p>
 ${t ? '<details><summary>Gravure · ' + (k.freeEtch ? k.freeEtch + ' gratuite(s)' : '5 or') + '</summary>Une gravure par dalle. ' + (t >= 3 ? 2 : 1) + ' en tout. ' + (c.kind === 'attack' ? btn('etch', 'Feu', 'Feu · convertit l’attaque') + btn('etch', 'Faille', 'Faille · brise 2') : '') + btn('etch', 'Refuge', 'Refuge · garde +2') + '</details>' : ''}
 <h3>Réserve · ${k.stash.length} / 8</h3>${k.stash.map((id) => btn('tile', id, cards[id].name)).join('') || 'Ouvrez des coffres et gagnez des combats.'}
 <h3>Échoppe · 6 or par dalle</h3>${
   [0, 1, 2]
     .map((j) => (w.seed + 17 * j + w.day) % cards.length)
     .filter((id) => ![...k.ids, ...k.stash].includes(id))
     .map((id) => btn('buy', id, cards[id].name + ' · ' + cards[id].desc))
     .join('') || 'Revenez demain.'
 }`
          : tab === 1
            ? '<p>Encre I · +1 à l’effet principal ou 1 de garde. Encre II · votre premier accord avec ce sort rend aussi 1 PV par combat. Deux sorts au rang II maximum.</p>' +
              k.deck
                .map((id) => {
                  const r = k.ink[id] || 0
                  return (
                    '<article>' +
                    atlasArt(spells[id].art) +
                    '<b>' +
                    spells[id].name +
                    ' · ' +
                    r +
                    '/2</b><br>' +
                    inscription(id) +
                    '<br>' +
                    (r < 2
                      ? btn(
                          'ink',
                          id,
                          r
                            ? k.level < 5
                              ? 'Niv. 5 requis'
                              : k.freeInk
                                ? 'Encre offerte'
                                : 'Encrer · 9 or'
                            : k.freeInk
                              ? 'Encre offerte'
                              : 'Encrer · 5 or',
                          r && k.level < 5,
                        )
                      : '') +
                    '</article>'
                  )
                })
                .join('')
            : '<p>Chaque niveau impair donne un point. Points disponibles · ' +
              (Math.ceil(k.level / 2) - learned) +
              '</p>' +
              k.schools
                .map(
                  (id, j) =>
                    '<h3>' +
                    schools[id][0] +
                    ' · ' +
                    k.ranks[j] +
                    '/' +
                    (3 - j) +
                    '</h3>' +
                    schools[id][1 + j] +
                    '<br>' +
                    btn(
                      'learn',
                      j,
                      id === 3 && !j
                        ? 'Garde au départ +1'
                        : id === 5 && j
                          ? 'Repos nourri +1 PV'
                          : 'Bonus +1',
                      learned >= Math.ceil(k.level / 2) || k.ranks[j] >= 3 - j,
                    ),
                )
                .join('') +
              '<p>2 · renfort et gravure<br>4 · choisissez votre troisième dalle si votre trio comprend une attaque<br>6 · deuxième gravure et renfort supérieur<br>8 · relique Permutation<br>10 · relique Pas spectral</p>'),
      'smith97',
    )
    document.querySelectorAll('#overlay [data-op]').forEach(
      (b) =>
        (b.onclick = () => {
          const { op, value } = b.dataset,
            id = +value
          note = ''
          if (op === 'tab' && id === 3) return jewelBox(w, save, draw)
          if (op === 'tab') {
            tab = id
            moving = false
          } else if (op === 'move') moving = !moving
          else if (op === 'tile' && !moving) i = id
          else if (op === 'pin') {
            if (k.preferred === i) delete k.preferred
            else if (
              [...k.ids.slice(3, 5), i].some((v) => cards[v].kind === 'attack')
            )
              k.preferred = i
            else note = 'Garantissez au moins une attaque.'
          } else {
            const ok =
              op === 'learn'
                ? practice(k, id)
                : trade(
                    w,
                    op === 'tile' ? 'swap' : op,
                    op === 'tile' || op === 'etch' ? i : id,
                    op === 'etch' ? value : id,
                    cards,
                  )
            if (ok) {
              if (op === 'melt') i = k.ids[3]
              if (op === 'tile') delete k.preferred
              note =
                'Enregistré · ' +
                (op === 'tile' ? 'nouvelle disposition' : b.textContent)
            } else
              note =
                op === 'tile'
                  ? 'Gardez deux attaques et choisissez une autre dalle.'
                  : 'Vérifiez le prix et les places disponibles.'
            moving = false
          }
          save()
          draw()
        }),
    )
  }
  draw()
}
