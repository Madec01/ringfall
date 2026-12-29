import {
  runes,
  initRunes,
  runeSVG,
  runeDesc,
  fusionCost,
  fuse,
} from './runes.js'
import { ranks, modal } from './cards.js'
export function runeForge(data, save, sound, leave) {
  const root = document.querySelector('#forgeRunes'),
    p = initRunes(data.profile)
  const get = (q) => root.querySelector(q)
  let id = runes[p.runeId]?.id ?? 0,
    filter = 'Toutes'
  function draw(flash = false) {
    const r = runes[id],
      level = p.runeLevels[id],
      price = fusionCost(p, id),
      equipped = p.runeId === id
    const list = runes.filter(
      (x) =>
        filter === 'Toutes' ||
        (filter === 'Acquises' && p.runeLevels[x.id]) ||
        (filter === 'Plateau' && x.shared) ||
        (filter === 'Fragments' && p.fragments[x.id]),
    )
    root.style.setProperty('--tone', r.color)
    root.innerHTML = `<header><button id="leaveRune" aria-label="Retour">‹</button><b>Forge runique</b><button id="runeHelp">?</button></header>
 <div class="rfPage">
 <div class="rfLine"><span>${p.runeLevels.filter(Boolean).length} / 36 · ${runes[p.runeId]?.name || 'Sans rune'}</span><b>◆ ${p.amber} ambre</b></div>
 <div class="rfDetail"><div class="rfVault ${data.opts?.reduced ? 'still' : flash ? 'fusion' : ''}">${runeSVG(id, level)}</div><div><h2>${r.name}</h2><strong>${ranks[r.rank]} · ${level ? 'Niv. ' + level + '/5' : 'À forger'}</strong>
 <p>${r.shared ? 'Plateau · Les deux camps' : 'Personnelle · Héros'}</p><p>${runeDesc(id, level || 1)}</p></div></div>
 <q>${r.quote}</q>
 <div class="rfPrice">${price ? (level ? '<b>Niv. ' + (level + 1) + '</b> · ' + runeDesc(id, level + 1) + '<br>' : '') + 'Fragments ' + p.fragments[id] + '/' + price.need + ' · ' + price.amber + ' ambre, complément inclus' : 'Niveau maximal'}</div>
 <div class="rfLine"><span>Votre collection</span><select id="sortRunes" aria-label="Filtrer les runes">${['Toutes', 'Acquises', 'Plateau', 'Fragments'].map((f) => '<option ' + (f === filter ? 'selected' : '') + '>' + f + '</option>').join('')}</select></div>
 <div class="rfGrid">${list.map((x) => `<button data-stone="${x.id}" aria-pressed="${x.id === id}" class="${p.runeLevels[x.id] ? '' : 'unborn'}">${runeSVG(x.id, p.runeLevels[x.id])}<b>${x.name}</b><small>${p.runeId === x.id ? '✓ ' : ''}${p.runeLevels[x.id] ? 'Niv. ' + p.runeLevels[x.id] : p.fragments[x.id] + ' frag.'}</small></button>`).join('') || '<p>Aucun fragment. Ouvrez un Ringpack.</p>'}</div></div>
 <div class="rfControls"><button id="equipRune" ${level ? '' : 'disabled'}>${equipped ? 'Retirer' : 'Équiper'}</button><button id="fuseRune" class="primary" ${price && p.amber >= price.amber ? '' : 'disabled'}>${price ? (level ? 'Fusionner' : 'Forger') : 'Au sommet'}</button></div>`
    get('#leaveRune').onclick = leave
    get('#runeHelp').onclick = () =>
      modal(
        'La forge',
        '<p>Équipez une seule rune centrale. Elle accompagne les nouveaux combats libres et voyages. Le changement ne modifie aucune partie commencée.</p><p>Les runes de plateau aident aussi vos ennemis. Une rune personnelle bénéficie au héros. Le silence coupe la rune, la copie étend son pouvoir et l’inversion donne votre pouvoir personnel aux adversaires.</p><p>Les Ringpacks donnent des fragments ou des runes. La forge dépense vos fragments disponibles et complète automatiquement le coût en ambre. Le prix total apparaît avant confirmation.</p>',
      )
    get('#equipRune').onclick = () => {
      p.runeId = equipped ? null : id
      save()
      sound.accent('align')
      draw(true)
    }
    get('#sortRunes').onchange = (e) => {
      filter = e.target.value
      draw()
    }
    get('#fuseRune').onclick = () => {
      const d = modal(
        r.name,
        `<p>Niveau ${level + 1} · ${runeDesc(id, level + 1)}</p><p>Dépenser ${price.fragments} fragment(s) et ${price.amber} ambre ?</p><button id="fireRune" class="primary">Confirmer</button>`,
      )
      d.querySelector('#fireRune').onclick = () => {
        d.close()
        if (fuse(p, id)) {
          save()
          sound.accent('overload')
          draw(true)
        }
      }
    }
    root.querySelectorAll('[data-stone]').forEach(
      (b) =>
        (b.onclick = () => {
          id = +b.dataset.stone
          sound.play('tap')
          draw()
        }),
    )
  }
  draw()
}
