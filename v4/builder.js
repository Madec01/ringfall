import { mergeWheel } from './convergence.js'
import {
  cards,
  wheels,
  valid,
  wheelNames,
  strategies,
  encounters,
} from './engine.js'
import { art, sign, detail, families, ranks } from './cards.js'

const roman = ['I', 'II', 'III']
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;')
const normalized = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('œ', 'oe')
const keywords = cards.map((c) => normalized(c.name + ' ' + c.desc))

export function builder(
  root,
  { sets, index, onSave, onBack, owned = cards.map((c) => c.id) },
) {
  sets = structuredClone(sets)
  const initial = JSON.stringify(sets)
  const history = []
  let family = '',
    rarity = '',
    query = ''
  let selected = 4,
    preview = false,
    fight = 0,
    steps = 0,
    rotation = 0,
    swap = false,
    noticeTimer
  const $ = (s) => root.querySelector(s)
  const bind = (s, fn) => {
    const el = $(s)
    if (el) el.onclick = fn
  }
  const all = (attr, fn) =>
    root
      .querySelectorAll('[' + attr + ']')
      .forEach((el) => fn(el, Number(el.getAttribute(attr))))
  let acquired = false
  const ids = () => sets[index].ids
  let trial = null
  const at = (i) => (trial?.wheel || ids())[(i - rotation + 8) % 8]
  const close = () => {
    $('.bShade')?.remove()
  }
  function sheet(title, body) {
    close()
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="bShade"><div role="dialog" aria-modal="true" aria-label="${title}" class="bSheet">
      <div class="bRow"><strong>${title}</strong><button id="bClose" aria-label="Fermer">×</button></div>${body}</div></div>`,
    )
    bind('#bClose', close)
    bind('.bShade', (e) => {
      if (e.target === $('.bShade')) close()
    })
    $('#bClose').focus({ preventScroll: true })
  }
  function notify(message) {
    clearTimeout(noticeTimer)
    $('.bInfo').textContent = message
    noticeTimer = setTimeout(() => {
      if ($('.bInfo')) $('.bInfo').textContent = ''
    }, 2600)
  }
  function change(next, name = sets[index].name, focus = selected) {
    if (!valid(next)) {
      notify('Gardez au moins deux cartes offensives différentes.')
      return
    }
    const previous = sets[index]
    history.push({ index, selected, previous })
    selected = focus
    sets[index] = { name, ids: next }
    swap = false
    draw()
  }
  function exchange(a, b) {
    if (a === b) {
      swap = false
      draw()
      return
    }
    const next = ids().slice()
    ;[next[a], next[b]] = [next[b], next[a]]
    change(next, sets[index].name, b)
  }
  function choose(i) {
    if (preview) return detail(at(i))
    if (swap) return exchange(selected, i)
    selected = i
    draw()
  }
  function piece(el, i) {
    el.onclick = () => choose(i)
    let drag
    el.onpointerdown = (e) => {
      if (preview || !e.isPrimary || e.button !== 0) return
      el.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    }
    el.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (!drag.moved && Math.hypot(x, y) < 7) return
      drag.moved = true
      el.classList.add('carrying')
      el.style.translate = x + 'px ' + y + 'px'
      const target = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest('[data-piece]')
      drag.over?.classList.remove('receive')
      drag.over = target
      target?.classList.add('receive')
    }
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        (e) => {
          if (!drag || drag.id !== e.pointerId) return
          const { over, moved } = drag
          drag = null
          if (!moved) return
          if (e.type === 'pointerup' && over)
            exchange(i, Number(over.dataset.piece))
          else draw()
        }
  }
  function presets() {
    sheet(
      'Modèles de roue',
      `<p>Choisissez un modèle pour la roue ${roman[index]}. Vous pouvez annuler avant de sauvegarder.</p><div class="bModels">${wheels.map((row, j) => `<button data-model="${j}">${wheelNames[j]}<small>${strategies[j]}</small><span>${row.map((id) => art(id)).join('')}</span></button>`).join('')}</div>`,
    )
    all('data-model', (el, j) => {
      el.onclick = () => {
        selected = 4
        change(wheels[j].slice(), wheelNames[j])
      }
    })
  }
  function rename() {
    sheet(
      'Nom de la roue',
      `<form><input aria-label="Nom de la roue" maxlength="20" required value="${esc(sets[index].name)}"><button class="primary">Renommer</button></form>`,
    )
    const input = $('.bSheet input')
    input.select()
    $('.bSheet form').onsubmit = (e) => {
      e.preventDefault()
      const name = input.value.trim()
      if (name) change(ids(), name)
    }
  }
  function exit() {
    if (JSON.stringify(sets) === initial) return onBack()
    sheet(
      'Quitter l’atelier ?',
      '<p>Les changements non enregistrés seront perdus.</p><button class="primary" id="bKeep">Enregistrer</button><button id="bDiscard">Quitter sans enregistrer</button>',
    )
    bind('#bKeep', save)
    bind('#bDiscard', () => onBack())
  }
  function save() {
    if (sets.every((set) => valid(set.ids))) onSave(sets, index)
    else notify('Chaque roue doit avoir 8 cartes distinctes dont 2 offensives.')
  }
  function draw() {
    if (!cards.some((c) => c.kind === family && !ids().includes(c.id)))
      family = ''
    const current = ids()[selected],
      displayName = esc(sets[index].name)
    const enemies = encounters[fight].enemies
    trial = preview
      ? mergeWheel(
          ids(),
          enemies.map((e) => e[0]),
          317,
          0,
        )
      : null
    const actors = [4 + steps, ...enemies.map((e) => e[1])]
    const seats = ['Vous', ...enemies.map((e) => e[0])]
    const budget = 2 - Math.abs(rotation) - Math.abs(steps)
    const allowed = (n, d) => budget || Math.abs(n + d) < Math.abs(n)
    root.innerHTML = `<div class="bWrap">
      <div class="bTop"><button id="bBack">‹ Retour</button><strong>Atelier</strong><button class="primary" id="bSave">Enregistrer</button></div>
      <div class="bRow bTabs">${preview ? `${['Duel', 'Patrouille', 'Garde', 'Janus'].map((name, i) => `<button data-pair="${i}" aria-pressed="${fight === i}">${name}</button>`).join('')}` : `${roman.map((n, j) => `<button data-set="${j}" aria-label="Roue ${n}" aria-pressed="${index === j}">${n}</button>`).join('')}<button id="bName" title="Renommer">${displayName} ✎</button><button id="bModels">Modèles</button>`}</div>
      <div class="bDial"><div class="bBrass"></div>
        ${ids()
          .map((_, i) => {
            const a = (Math.PI * i) / 4,
              id = at(i),
              owner = preview ? actors.indexOf(i) : -1
            return `<button class="bPiece ${owner === 0 ? 'yours' : owner > 0 ? 'theirs' : ''}" data-piece="${i}" style="left:${50 + 38 * Math.sin(a)}%;top:${50 - 38 * Math.cos(a)}%" aria-label="Secteur ${i + 1} · ${cards[id].name}" aria-pressed="${!preview && selected === i}">${art(id)}${!preview && [3, 4].includes(i) ? '<small>★</small>' : ''}<span class="bBadge">${sign(id)}</span>${owner >= 0 ? `<small>${owner === 0 ? 'Vous' : fight === 3 ? seats[owner] : fight ? 'Ennemi ' + owner : 'Ennemi'}</small>` : ''}</button>`
          })
          .join('')}
        <button id="bTest"><span>${preview ? '◇' : '◈'}</span>${preview ? 'Modifier' : 'Essayer'}</button>
      </div>
      <div class="bNotes" aria-live="polite">${preview ? budget + ' / 2 PM · fusion témoin · Cendres' : swap ? 'Touchez la carte avec laquelle échanger.' : ids().every((id) => owned.includes(id)) ? '★ Deux garanties · une troisième tirée au sort' : 'Combat libre · il manque ' + ids().filter((id) => !owned.includes(id)).length + ' carte(s) pour le voyage'}</div>
      ${
        preview
          ? `
        <div class="bRow bMove"><button data-spin="-1" aria-label="Tourner à gauche" ${!allowed(rotation, -1) ? 'disabled' : ''}>↺</button><button id="bClear">Roue ${rotation > 0 ? '+' : ''}${rotation} · Recentrer</button><button data-spin="1" aria-label="Tourner à droite" ${!allowed(rotation, 1) ? 'disabled' : ''}>↻</button></div>
        <div class="bRow bMove"><button data-walk="-1" aria-label="Déplacer la figurine dans le sens antihoraire" ${!allowed(steps, -1) ? 'disabled' : ''}>↺</button>Figurine · siège ${5 + steps}<button data-walk="1" aria-label="Déplacer la figurine dans le sens horaire" ${!allowed(steps, 1) ? 'disabled' : ''}>↻</button></div>
        ${actors.map((sector, i) => `<button class="bTrial" data-show="${at(sector)}"><span>${seats[i]}</span><b>${cards[at(sector)].name}</b>${sign(at(sector))}</button>`).join('')}
        <p>Les ennemis utilisent les mêmes cartes que vous. Touchez une carte pour voir son effet.</p>`
          : `<div class="bCurrent"><button data-show="${current}" aria-label="Voir la carte ${cards[current].name}">${art(current)}</button><div><button data-show="${current}">${cards[current].name} ›</button><div>${cards[current].desc}</div></div></div>
       <div class="bRow bTools"><button id="bSwap">${swap ? 'Arrêter' : 'Échanger'}</button><button id="bBrowse">Remplacer</button><button id="bUndo" ${history.length ? '' : 'disabled'}>↶ Annuler</button></div>
       <div class="bRow bLabel">Remplacer la carte <select id="family" aria-label="Famille de cartes"><option value="">Toutes (${cards.length - 8})</option>${Object.entries(
         families,
       )
         .map(([k, name]) => {
           const n = cards.filter(
             (c) => c.kind === k && !ids().includes(c.id),
           ).length
           return (
             '<option value="' +
             k +
             '" ' +
             (family === k ? 'selected' : '') +
             ' ' +
             (!n ? 'disabled' : '') +
             '>' +
             name +
             ' (' +
             n +
             ')</option>'
           )
         })
         .join('')}</select></div>
       <div class="bFilters"><input type="search" id="bSearch" value="${esc(query)}" placeholder="Nom ou effet…" aria-label="Chercher par nom ou effet"><select aria-label="Rareté" id="bRarity"><option value="">Toute rareté</option>${ranks.map((name, i) => `<option value="${i}" ${String(i) === rarity ? 'selected' : ''}>${name}</option>`).join('')}</select></div>
       <label class="acquired"><input id="ownedOnly" type="checkbox" ${acquired ? 'checked' : ''}> Mes cartes d’expédition</label><div class="bLibrary"></div>`
      }
       <div class="bInfo" role="status"></div>
    </div>`
    if ($('#family'))
      $('#family').onchange = (e) => {
        family = e.target.value
        draw()
        $('.bLabel').scrollIntoView({ block: 'center' })
      }
    all('data-piece', piece)
    all('data-show', (el, id) => {
      el.onclick = () => detail(id)
    })
    if (!preview) {
      $('#ownedOnly').onchange = (e) => {
        acquired = e.target.checked
        library()
      }
      $('#bSearch').oninput = (e) => {
        query = e.target.value
        library()
      }
      $('#bRarity').onchange = (e) => {
        rarity = e.target.value
        library()
      }
      library()
    }
    function library() {
      const term = normalized(query.trim())
      const matches = cards.filter(
        (c) =>
          (!acquired || owned.includes(c.id)) &&
          !ids().includes(c.id) &&
          (!family || c.kind === family) &&
          (!rarity || String(c.rarity) === rarity) &&
          keywords[c.id].includes(term),
      )
      $('.bLibrary').innerHTML =
        matches
          .map(
            (c) =>
              `<button class="rank${c.rarity}" data-choice="${c.id}">${art(c.id)}<b>${c.name}</b>${sign(c.id)}<small>${owned.includes(c.id) ? '✓ ' : ''}${ranks[c.rarity]}</small></button>`,
          )
          .join('') ||
        '<button id="bReset">Aucune carte disponible · Effacer les filtres</button>'
      bind('#bReset', () => {
        family = query = rarity = ''
        draw()
        $('.bLabel').scrollIntoView({ block: 'center' })
      })
      all('data-choice', (el, id) => {
        el.onclick = () => {
          sheet(
            'Remplacer ' + cards[current].name,
            `<div class="bCurrent"><button data-show="${id}">${art(id)}</button><div><b>${cards[id].name}</b><div>${cards[id].desc}</div></div></div><button id="bInspect">Voir la carte</button><button id="bReplace" class="primary">Placer sur la roue</button>`,
          )
          bind('#bInspect', () => detail(id))
          bind('.bSheet [data-show]', () => detail(id))
          bind('#bReplace', () => {
            const next = ids().slice()
            next[selected] = id
            if (!valid(next)) {
              close()
              notify('Gardez au moins deux cartes offensives.')
              return
            }
            change(next)
            root.scrollTop = 0
          })
        }
      })
    }
    all('data-set', (el, j) => {
      el.onclick = () => {
        selected = 4
        index = j
        swap = false
        draw()
      }
    })
    all('data-pair', (el, j) => {
      el.onclick = () => {
        fight = j
        draw()
      }
    })
    all('data-spin', (el, d) => {
      el.onclick = () => {
        rotation += d
        draw()
      }
    })
    all('data-walk', (el, d) => {
      el.onclick = () => {
        steps += d
        draw()
      }
    })
    bind('#bClear', () => {
      steps = rotation = 0
      draw()
    })
    bind('#bTest', () => {
      preview = !preview
      steps = rotation = 0
      swap = false
      draw()
      root.scrollTop = 0
    })
    bind('#bBrowse', () => $('.bLabel').scrollIntoView({ block: 'center' }))
    bind('#bSwap', () => {
      swap = !swap
      draw()
      root.scrollTop = 0
    })
    bind('#bUndo', () => {
      const last = history.pop()
      index = last.index
      selected = last.selected
      sets[index] = last.previous
      swap = false
      draw()
    })
    bind('#bName', rename)
    bind('#bModels', presets)
    bind('#bBack', exit)
    bind('#bSave', save)
  }
  draw()
  root.scrollTop = 0
}
