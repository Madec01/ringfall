import { cards, wheels, valid, wheelNames, strategies } from './engine.js'
import { art, sign, detail, families } from './cards.js'

const roman = ['I', 'II', 'III']
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;')
const seats = ['Vous', 'Squelette', 'Vagabond']

export function builder(root, { sets, index, onSave, onBack }) {
  sets = structuredClone(sets)
  const initial = JSON.stringify(sets)
  const history = []
  let family = ''
  let selected = 4,
    preview = false,
    pair = false,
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
  const ids = () => sets[index].ids
  const at = (i) => ids()[(i - rotation + 8) % 8]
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
    const actors = pair ? [4, 7, 1] : [4, 0]
    root.innerHTML = `<div class="bWrap">
      <div class="bTop"><button id="bBack">‹ Retour</button><strong>Atelier</strong><button class="primary" id="bSave">Enregistrer</button></div>
      <div class="bRow bTabs">${preview ? `<button data-pair="0" aria-pressed="${!pair}">Duel</button><button data-pair="1" aria-pressed="${pair}">Deux ennemis</button>` : `${roman.map((n, j) => `<button data-set="${j}" aria-label="Roue ${n}" aria-pressed="${index === j}">${n}</button>`).join('')}<button id="bName" title="Renommer">${displayName} ✎</button><button id="bModels">Modèles</button>`}</div>
      <div class="bDial"><div class="bBrass"></div>
        ${ids()
          .map((_, i) => {
            const a = (Math.PI * i) / 4,
              id = at(i),
              owner = actors.indexOf(i)
            return `<button class="bPiece ${owner === 0 ? 'yours' : owner > 0 ? 'theirs' : ''}" data-piece="${i}" style="left:${50 + 38 * Math.sin(a)}%;top:${50 - 38 * Math.cos(a)}%" aria-label="Secteur ${i + 1} · ${cards[id].name}" aria-pressed="${!preview && selected === i}">${art(id)}<span class="bBadge">${sign(id)}</span>${owner >= 0 ? `<small>${owner === 0 ? 'Vous' : pair ? 'Ennemi ' + owner : 'Ennemi'}</small>` : ''}</button>`
          })
          .join('')}
        <button id="bTest"><span>${preview ? '◇' : '◈'}</span>${preview ? 'Modifier' : 'Essayer'}</button>
      </div>
      <div class="bNotes" aria-live="polite">${preview ? 'Test de position · aucun changement enregistré' : swap ? 'Touchez la carte avec laquelle échanger.' : 'Glissez une carte sur une autre pour les échanger.'}</div>
      ${
        preview
          ? `
        <div class="bRow bMove"><button data-spin="-1" aria-label="Tourner à gauche" ${rotation === -2 ? 'disabled' : ''}>↺</button><button id="bClear">${rotation > 0 ? '+' : ''}${rotation} cran${Math.abs(rotation) > 1 ? 's' : ''} · Recentrer</button><button data-spin="1" aria-label="Tourner à droite" ${rotation === 2 ? 'disabled' : ''}>↻</button></div>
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
       <div class="bLibrary">${cards.map((c, id) => (ids().includes(id) || (family && c.kind !== family) ? '' : `<button data-choice="${id}">${art(id)}<b>${c.name}</b>${sign(id)}</button>`)).join('')}</div>`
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
        pair = !!j
        draw()
      }
    })
    all('data-spin', (el, d) => {
      el.onclick = () => {
        rotation += d
        draw()
      }
    })
    bind('#bClear', () => {
      rotation = 0
      draw()
    })
    bind('#bTest', () => {
      preview = !preview
      rotation = 0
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
