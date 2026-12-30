import { world72 } from './world72.js'
import { modal } from './cards.js'
import {
  pathTo,
  direction,
  journey74,
  elapsed,
  describe,
  act,
  stats,
  items,
  equip,
  sell,
  quests,
  objective,
  passable,
  rewardPrice,
} from './ashes.js'

const icons = {
  sac: 'M8 7V5a4 4 0 018 0v2M5 8Q12 4 19 8L21 19Q12 24 3 19ZM7 13h10v5H7zM12 12v3',
  livre: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  centre:
    'M12 1V6M12 18v5M1 12h5M18 12h5M12 4a8 8 0 100 16 8 8 0 000-16M12 10l2 2-2 2-2-2Z',
  tour: 'M3 11a9 9 0 119 10M3 4v7h7',
  or: 'M12 2a10 10 0 100 20 10 10 0 000-20M12 6l4 6-4 6-4-6Z',
  lieu: 'M12 22S4 14 4 10a8 8 0 1116 0q0 4-8 12ZM12 7a3 3 0 100 6 3 3 0 000-6',
}
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>'
const $ = (s) => document.querySelector(s)
const wait = (t) => new Promise((r) => setTimeout(r, t))
export function openWorld(w, opts, save, sound, leave, battle, restart) {
  const root = $('#overland')
  root.innerHTML = `<canvas aria-label="Carte des Marches"></canvas>
 <div class="crest72"><button id="leave72" aria-label="Menu">‹</button><div><span id="region73"></span><small id="day72"></small></div><button id="guide72" aria-label="Guide">?</button></div>
 <button id="track72"></button>
 <div class="lens72"><button aria-label="Zoom avant">+</button><button aria-label="Zoom arrière">−</button><button aria-label="Tourner">${icon('tour')}</button><button aria-label="Recentrer">${icon('centre')}</button></div>
 <div id="note72" role="status"></div>
 <div class="dock72"><div id="place72"></div>
 <div class="bar72"><button id="quests72">${icon('livre')}Journal</button><button class="primary" id="march"></button><button id="bag72">${icon('sac')}Sac</button></div></div>`
  let selected = null,
    busy = false,
    timer,
    goal
  const map = world72(root.querySelector('canvas'), select, opts)
  const sheet = (title, html) => modal(title, html, 'ashSheet')
  function exit(fn) {
    clearTimeout(timer)
    map.destroy()
    root.replaceChildren()
    root.classList.remove('marching', 'into72')
    fn()
  }
  function note(msg) {
    clearTimeout(timer)
    $('#note72').textContent = msg
    timer = setTimeout(() => ($('#note72').textContent = ''), 3500)
  }
  function render() {
    const g = stats(w),
      q = objective(w),
      here = selected == null || selected === w.pos,
      id = selected ?? w.pos,
      route = pathTo(w, id),
      d = describe(w, id),
      preview = route.length ? journey74(structuredClone(w), route) : null
    $('#region73').textContent = w.surface
      ? 'La prison de verre'
      : 'Les Marches de Cendre'
    goal = q.goal
    map.show(
      { ...structuredClone(w), look: g, goal, danger: !!preview?.contact },
      preview?.stop ?? selected,
      preview?.taken ?? route,
    )
    $('#day72').innerHTML =
      'Jour ' +
      w.day +
      ' · ' +
      (elapsed(w) % 12) +
      '/12 h' +
      '　<b>' +
      w.hp +
      ' / ' +
      g.max +
      ' PV</b>　' +
      icon('or') +
      ' ' +
      w.gold
    $('#track72').innerHTML =
      icon('lieu') +
      '<span><b>' +
      q.title +
      '</b><small>' +
      q.text +
      '</small></span>'
    $('#place72').innerHTML =
      '<b>' +
      d.title +
      '</b><small>' +
      (here
        ? d.actions.length
          ? w.surface && w.pos === 0 && !w.keyUsed
            ? 'Touchez la cage ou la forge pour comparer les deux choix.'
            : w.cells[w.pos].site?.key === 'home'
              ? 'Explorez le village ou descendez dans la prison de verre.'
              : d.text
          : 'Touchez une case pour préparer le trajet.'
        : route.length
          ? (preview.contact
              ? 'Combat · ' + preview.contact
              : preview.stop !== id
                ? 'Halte · ' + describe(w, preview.stop).title
                : w.seen.includes(id)
                  ? w.cells[id].terrain === 'forest'
                    ? 'Sous-bois · terrain lent'
                    : d.text
                  : 'Frontière inconnue') +
            ' · ' +
            preview.taken.length +
            ' case' +
            (preview.taken.length > 1 ? 's' : '') +
            ' · ' +
            preview.hours +
            ' h' +
            (preview.day > w.day ? ' · Jour ' + preview.day : '')
          : passable(w, id)
            ? 'Explorez d’abord les cases voisines.'
            : d.text) +
      '</small>'
    $('#march').textContent = here
      ? d.actions.length
        ? 'Explorer'
        : goal == null
          ? 'Journal'
          : 'Vers l’objectif'
      : route.length
        ? preview.contact
          ? 'Affronter'
          : preview.stop !== id
            ? 'Faire étape'
            : 'Se déplacer'
        : 'Retour'
    $('#march').onclick = here
      ? d.actions.length
        ? visit
        : goal == null
          ? journal
          : () => track(goal)
      : route.length
        ? () => walk(route)
        : reset
    return preview?.stop
  }
  function reset() {
    selected = null
    render()
    map.center()
  }
  function select(id) {
    if (busy || !w.cells[id]) return
    sound.play('tap')
    if (id === w.pos) {
      reset()
      if (describe(w).actions.length) visit()
      return
    }
    if (selected === id && pathTo(w, id).length) {
      walk(pathTo(w, id))
      return
    }
    selected = id
    render()
  }
  function track(id) {
    if (id == null) return journal()
    if (id === w.pos) return visit()
    // Point to the closest reachable edge of the mist, never teleport across it.
    const dist = (c) => {
      const a = w.cells[id],
        x = c.q - a.q,
        y = c.r - a.r
      return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y))
    }
    selected =
      w.cells
        .filter(
          (c) =>
            passable(w, c.id) &&
            c.id !== w.pos &&
            (w.seen.includes(c.id) || c.near.some((i) => w.seen.includes(i))),
        )
        .sort((a, b) => dist(a) - dist(b))
        .find((c) => pathTo(w, c.id).length)?.id ?? null
    const stop = render()
    map.center(stop ?? selected ?? w.pos)
    if (selected !== id) note('Étape vers la quête · ' + direction(w, id))
  }
  async function encounter() {
    busy = true
    root.dataset.battle = w.fight.name
    root.classList.add('into72')
    map.action('attack')
    sound.play('go')
    await wait(opts.reduced ? 20 : 650)
    exit(battle)
  }
  async function walk(route) {
    if (busy) return
    busy = true
    root.classList.add('marching')
    const { taken, msg } = journey74(w, route)
    save()
    sound.play('move')
    try {
      await map.walk(taken)
    } finally {
      busy = false
      root.classList.remove('marching')
      selected = null
      render()
    }
    if (w.fight) return encounter()
    if (msg) note(msg)
    if (describe(w).actions.length) visit()
  }
  function visit() {
    const d = describe(w)
    const box = sheet(
      d.title,
      '<p>' +
        d.text +
        '</p><p>' +
        w.hp +
        '/' +
        stats(w).max +
        ' PV · ' +
        w.gold +
        ' or</p>' +
        d.actions
          .map(
            (a, i) =>
              '<button data-visit="' +
              a.id +
              '" ' +
              (a.disabled ? 'disabled' : '') +
              ' class="' +
              (i ? '' : 'primary') +
              '">' +
              a.label +
              '</button>',
          )
          .join(''),
    )
    box.querySelectorAll('[data-visit]').forEach(
      (b) =>
        (b.onclick = () => {
          const msg = act(w, b.dataset.visit)
          save()
          box.close()
          render()
          if (['up', 'down'].includes(b.dataset.visit)) map.center()
          if (w.fight) return encounter()
          map.action('interact')
          sound.play('tap')
          note(msg)
        }),
    )
  }
  function journal() {
    const box = sheet(
      'Journal de route',
      (w.nox ? '<p>Nox · +3 PV après chaque victoire</p>' : '') +
        (!w.surface && !w.depths?.cells[6].site.done
          ? '<button data-goal="' +
            w.cells.find((c) => c.site?.key === 'home').id +
            '">La prison de verre<small>Donjon sous Brumelande · Voir le chemin</small></button>'
          : '') +
        quests(w)
          .filter(
            (q) => w.surface || q.done || q.title !== 'La prison de verre',
          )
          .map(
            (q, i) =>
              (i === 6 && !w.surface ? '<h3>Quêtes annexes</h3>' : '') +
              (q.done
                ? '<p>✓ ' + q.title + '</p>'
                : '<button data-goal="' +
                  q.goal +
                  '">' +
                  q.title +
                  '<small>' +
                  q.text +
                  ' ' +
                  direction(w, q.goal) +
                  '</small></button>'),
          )
          .join(''),
    )
    box.querySelectorAll('[data-goal]').forEach(
      (b) =>
        (b.onclick = () => {
          box.close()
          track(+b.dataset.goal)
        }),
    )
  }
  function bag(msg = '') {
    const g = stats(w),
      village = w.cells[w.pos].site?.kind === 'village'
    const box = sheet(
      'Sac du chevalier',
      '<p>Attaque +' +
        g.attack +
        ' · Garde +' +
        g.guard +
        ' · ' +
        g.max +
        ' PV max. · ' +
        w.gold +
        ' or</p><p>' +
        (msg ||
          'Les bonus s’appliquent à vos cartes de roue. Vente au village.') +
        '</p>' +
        w.bag
          .map((id) => {
            const m = items[id],
              old = items[w.equipped[m.slot]],
              on = old === m
            return (
              '<section><b>' +
              m.name +
              '</b> · ' +
              { weapon: 'Arme', armor: 'Armure', charm: 'Talisman' }[m.slot] +
              '<small>' +
              m.desc +
              '</small>' +
              (on
                ? '◆ Équipé'
                : '<button data-equip="' +
                  id +
                  '">Équiper' +
                  (old ? ' à la place de ' + old.name : '') +
                  '</button>' +
                  (village && rewardPrice(id)
                    ? '<button data-sell="' +
                      id +
                      '">Vendre · ' +
                      rewardPrice(id) +
                      ' or</button>'
                    : '')) +
              '</section>'
            )
          })
          .join(''),
    )
    box.querySelectorAll('[data-equip],[data-sell]').forEach(
      (b) =>
        (b.onclick = () => {
          const result = b.dataset.sell
            ? sell(w, +b.dataset.sell)
            : equip(w, +b.dataset.equip)
          save()
          render()
          sound.play('move')
          bag(result)
        }),
    )
  }
  $('#leave72').onclick = () => exit(leave)
  $('#track72').onclick = () => track(goal)
  $('#quests72').onclick = journal
  $('#bag72').onclick = () => bag()
  $('#guide72').onclick = () => {
    sheet(
      w.surface ? 'La prison de verre' : 'Les Marches',
      (w.surface
        ? '<p>La clé ouvre une seule serrure. Décidez du sort des mineurs puis affrontez le Prévôt. L’escalier permet de repartir à tout moment. En cas de défaite, vos choix sont conservés.</p>'
        : '<p>La prison de verre est accessible dans le village de Brumelande, depuis Explorer.</p>') +
        '<p>Touchez une case, puis confirmez le trajet. Touchez votre quête pour tracer la route. Vous pouvez rejoindre les six cases voisines. Un trajet plus long privilégie le chemin le plus rapide sur les terres découvertes. Une case coûte 1 h, une forêt 2 h. Passez par les ponts et contournez les montagnes.</p><p>Une journée dure 12 h. La marche continue le lendemain sans pénalité. Les patrouilles avancent toutes les 2 h en surface. Les points orange indiquent leur prochaine case quand elles vont bouger dans l’heure. Le contact déclenche un combat, même si l’ennemi allait repartir. Le trajet s’arrête au premier combat ou lieu à visiter. Les points de manœuvre restent réservés au combat.</p><p>Faites glisser la carte pour explorer. Pincez pour zoomer. Les villages permettent de récupérer vos PV et de vendre votre butin. Équipez-le dans le sac.</p><p>Combattez avec votre roue active et vos sorts. Retrouvez les trois sceaux pour défier Janus. Votre progression est enregistrée automatiquement.</p><button id="again72">Nouvelle aventure</button>',
    )
    $('#again72').onclick = () => {
      sheet(
        'Repartir à zéro ?',
        '<p>Vous perdrez votre équipement et vos quêtes des Marches. Votre collection et vos autres modes seront conservés.</p><button id="yes72">Effacer les Marches et repartir</button>',
      )
      $('#yes72').onclick = () => exit(restart)
    }
  }
  root
    .querySelectorAll('.lens72 button')
    .forEach(
      (b, i) =>
        (b.onclick = [
          () => map.zoom(1),
          () => map.zoom(-1),
          () => map.rotate(1),
          reset,
        ][i]),
    )
  render()
}
