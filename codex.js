import { legend } from './legend.js'
import { openCombos } from './combos.js'
import { turntable } from './workshop.js'
import { prizes } from './wardrobe.js'
import { tactic } from './tactics.js'
import { cards } from './rules.js'
import { ranks, costs, craft, unpack } from './journey.js'
export function imageStyle(id) {
  if (id >= 60) id += 4
  const i = id % 16
  return (
    '--sheet:var(--art' +
    Math.floor(id / 16) +
    ');--pos:' +
    ((i % 4) * 115 + 7.5) / 3.6 +
    '% ' +
    (id < 16
      ? [1.5, 31.9, 62.4, 95.6][Math.floor(i / 4)]
      : (Math.floor(i / 4) * 115 + 7.5) / 3.6) +
    '%'
  )
}
export function illustration(id, detail = false) {
  const c = cards[id]
  const [type, advice] = tactic(c)
  return `<div class="tcg rank${c.rarity} ${detail ? 'full' : ''}" style="${imageStyle(id)}"><div class="art">${detail ? `<span class="family">${c.family} · ${ranks[c.rarity]}</span>` : ''}</div><b class="price">${c.cost}</b><strong>${c.name}</strong>${detail ? `<small>${type} · ${c.cost} PA</small><div class="target">${c.kind === 'ring' ? 'Couronne au choix' : 'Ennemi au choix'} · ${c.persistent ? 'Persistante' : 'Défausse'}</div><div class="rules">${c.desc}</div><div class="advice">${advice}</div><q>${c.quote}</q>` : `<span class="shortType">${type}</span>`}</div>`
}
const $ = (q) => document.querySelector(q)
const actions = (sel, f) =>
  document.querySelectorAll(sel).forEach((b) => (b.onclick = () => f(b)))
export function codex({ p, save, screen, home, modal, close, sound }) {
  let filters = ['', '', '', ''],
    offset = 0
  function collection(run = null, back = home) {
    const deck = run ? run.deck : p.decks[p.slot]
    const owned = (id) => p.owned.includes(id)
    const pairs = [
      ['Rareté', ...ranks],
      ['Famille', ...new Set(cards.map((c) => c.family))],
      ['Coût', '0 PA', '1 PA', '2 PA', '3 PA'],
      [
        'Toutes les cartes',
        'Possédées',
        'À fabriquer',
        'Dans le deck',
        'Collection initiale',
        'Extension',
      ],
    ]
    const list = cards
      .map((c, id) => id)
      .filter((i) => {
        const c = cards[i],
          v = filters
        return (
          (!v[0] || ranks[c.rarity] === v[0]) &&
          (!v[1] || c.family === v[1]) &&
          (!v[2] || c.cost + ' PA' === v[2]) &&
          (!v[3] ||
            {
              Possédées: owned(i),
              'À fabriquer': !owned(i),
              'Dans le deck': deck.includes(i),
              'Collection initiale': i < 60,
              Extension: i >= 60,
            }[v[3]])
        )
      })
    if (offset >= list.length) offset = 0
    const redraw = () => collection(run, back)
    screen(
      'Codex',
      `<div class="split"><span>${p.owned.length} / ${cards.length} cartes</span></div><div class="legendTabs"><button id="bookLegend">Pictogrammes</button><button id="libraryCombo">Combinaisons</button></div><div class="split"><button id="deckView">Deck ${run ? 'actuel' : p.slot + 1} · 12 / 12</button></div>
  ${run ? '' : `<div class="tabs">${p.decks.map((_, i) => `<button data-slot="${i}" class="${i === p.slot ? 'chosen' : ''}">Deck ${i + 1}</button>`).join('')}</div>`}
  <div class="filters">${pairs.map((a, i) => `<select aria-label="${a[0]}">${a.map((v, j) => `<option value="${j ? v : ''}" ${filters[i] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`).join('')}</div>
  <div class="collection">${
    list
      .slice(offset, offset + 16)
      .map(
        (i) =>
          `<button class="tile ${owned(i) ? '' : 'missing'}" data-id="${i}">${illustration(i)}<small>${deck.includes(i) ? '◆ Deck' : owned(i) ? ranks[cards[i].rarity] : costs[cards[i].rarity] + ' ambres'}</small></button>`,
      )
      .join('') || 'Aucune carte trouvée.'
  }</div>
  <div class="tabs"><button id="before" ${!offset ? 'disabled' : ''}>‹</button>${offset / 16 + 1} / ${Math.max(1, Math.ceil(list.length / 16))}<button id="after" ${offset + 16 >= list.length ? 'disabled' : ''}>›</button></div>`,
      back,
    )
    $('#bookLegend').onclick = () => legend(modal)
    $('#libraryCombo').onclick = () => openCombos(p, null, modal)
    $('#deckView').onclick = () => {
      filters = ['', '', '', 'Dans le deck']
      redraw()
    }
    $('#before').onclick = () => {
      offset -= 16
      redraw()
    }
    $('#after').onclick = () => {
      offset += 16
      redraw()
    }
    actions('[data-slot]', (b) => {
      p.slot = +b.dataset.slot
      save()
      redraw()
    })
    document.querySelectorAll('.filters select').forEach(
      (el, i) =>
        (el.onchange = () => {
          filters[i] = el.value
          offset = 0
          redraw()
        }),
    )
    actions('[data-id]', (b) => detail(+b.dataset.id))
    function detail(id) {
      const cost = costs[cards[id].rarity]
      modal(
        'Carte ' + (id + 1),
        illustration(id, true) +
          (owned(id)
            ? deck.includes(id)
              ? '<p>Déjà dans ce deck. Sélectionnez une carte de la réserve pour la remplacer.</p>'
              : '<button id="swap" class="primary">Ajouter au deck</button>'
            : `<button class="primary" id="craft" ${p.amber < cost ? 'disabled' : ''}>Fabriquer · ${cost} ambres</button>`),
      )
      if ($('#craft'))
        $('#craft').onclick = () => {
          if (craft(p, id)) {
            save()
            sound.play('Soin')
            redraw()
            detail(id)
          }
        }
      if ($('#swap'))
        $('#swap').onclick = () => {
          modal(
            'Remplacer',
            `<p>Quelle carte cédera sa place à ${cards[id].name} ?</p>` +
              deck
                .map(
                  (v, i) => `<button data-out="${i}">${cards[v].name}</button>`,
                )
                .join(''),
          )
          actions('[data-out]', (b) => {
            deck[+b.dataset.out] = id
            save()
            close()
            redraw()
          })
        }
    }
  }
  let preview
  function packs(opening = false) {
    const prize = prizes.find((x) => x.id === p.bonus)
    const wait = (3 - (p.opened % 3)) % 3
    const items = p.pack,
      all = items?.every((x) => x.shown)
    screen(
      'Ringpacks',
      `<div class="center"><b>${p.packs} en réserve · ${p.amber} ambres</b>
  ${
    !items
      ? `<button id="box" class="box" aria-label="Ouvrir un Ringpack" ${p.packs ? '' : 'disabled'}><span class="lid"></span><i></i><i></i><i></i><em>✦</em></button>
  <h3>${p.packs ? 'Touchez le cœur du coffret' : 'Prochain coffret au niveau ' + (p.level + 1)}</h3>
  <p>Trois cartes par niveau. Une rare ou supérieure garantie. Légendaire dans ${15 - p.pity} coffret${p.pity === 14 ? '' : 's'} au plus tard.</p>
  <div class="loot">✦ Bonus de tenue · ${wait ? 'dans ' + (wait + 1) + ' coffrets' : 'dans ce coffret'}<p>Un objet inédit au premier coffret puis tous les trois coffrets. Collection complète · 30 ambres à la place.</p></div>
  <details><summary>Chances et doublons</summary><p>Emplacement garanti · ${Math.round((0.05 + Math.max(0, p.pity - 6) * 0.04) * 100)} % de légendaire hors garantie, 20 % d’épique, sinon rare. Les deux autres cartes ont chacune 1 % de légendaire, 6 % d’épique, 19 % de rare et 74 % de commune. Doublons · 8, 18, 40 ou 90 ambres selon la rareté.</p></details>`
      : `
  <div class="reveals ${opening ? 'unseal' : ''}">${items.map(({ id, value, shown }, i) => `<button data-reveal="${i}">${shown ? illustration(id) + '<small>' + (value ? '+' + value + ' ambres' : 'Nouvelle carte') + '</small>' : '<div class="backcard">✦</div>'}</button>`).join('')}</div>
  ${p.bonus ? `<div class="loot"><small>✦ Trésor supplémentaire ✦</small>${prize ? `<h3>${prize.title} · ${prize.name}</h3><div id="fitting"></div><p>Ajouté à l’Atelier · Apparence uniquement</p><button id="wear">${p.look[prize.slot] === prize.index ? 'Équipé ✓' : 'Équiper'}</button>` : '<h3>+30 ambres</h3>'}</div>` : ''}
  ${all ? '<button class="primary" id="done">Ranger les cartes</button>' : '<p>Touchez les cartes pour les révéler.</p>'}`
  }
  </div>`,
      home,
    )
    if (!items)
      $('#box').onclick = () => {
        unpack(p)
        save()
        sound.play('move')
        $('#box').disabled = true
        $('#box').classList.add('opening')
        setTimeout(() => {
          if ($('#box.opening')) {
            sound.play('Soin')
            packs(true)
          }
        }, 850)
      }
    actions('[data-reveal]', (b) => {
      let item = items[+b.dataset.reveal]
      if (item.shown)
        return modal(cards[item.id].name, illustration(item.id, true))
      item.shown = true
      save()
      sound.play(cards[item.id].rarity > 1 ? 'Victoire' : 'tap')
      packs()
      modal(
        item.value ? '+' + item.value + ' ambres' : 'Découverte',
        illustration(item.id, true),
      )
    })
    if ($('#wear')) {
      if (!preview) {
        const canvas = document.createElement('canvas')
        canvas.setAttribute(
          'aria-label',
          'Aperçu de la tenue · Glissez pour tourner',
        )
        $('#fitting').append(canvas)
        const view = turntable(canvas)
        view.show({ ...p.look, [prize.slot]: prize.index })
        view.orient(prize.slot === 'cape')
        preview = canvas
        const observer = new MutationObserver(() => {
          if (!canvas.isConnected) {
            view.dispose()
            preview = null
            observer.disconnect()
          }
        })
        observer.observe($('#hall'), { childList: true })
      } else $('#fitting').append(preview)

      $('#wear').disabled = p.look[prize.slot] === prize.index
      $('#wear').onclick = () => {
        p.look[prize.slot] = prize.index
        save()
        sound.play('Soin')
        packs()
      }
    }
    if (all)
      $('#done').onclick = () => {
        p.pack = null
        delete p.bonus
        save()
        packs()
      }
  }
  return { collection, packs }
}
