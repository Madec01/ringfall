import { pins98 } from './journey98.js'
import { slot98 } from './journey98.js'
import { items, stats, equip } from './ashes.js'
import { ornaments, weaponShape } from './gear85.js'
import { runes } from './runes.js'

export function appearance(w, profile) {
  return {
    ...stats(w),
    itemId: w.equipped.weapon,
    armorId: w.equipped.armor,
    boots: !!w.equipped.boots || w.equipped.charm === 22,
    ornaments: { ...w.ornaments },
    stones: w.k97 ? pins98(w.k97) : [profile?.runeId, profile?.secondRune],
  }
}
export function fitting(w, profile, save) {
  const equipped = { ...w.equipped },
    trim = { ...w.ornaments }
  const preview = () => appearance({ ...w, equipped, ornaments: trim }, profile)
  const current = stats(w)
  function apply() {
    if (w.fight) return false
    const ids = Object.values(equipped).filter((id) => id != null)
    if (ids.some((id) => !w.bag.includes(id))) return false
    const copy = structuredClone(w)
    // Resolve the complete set before clipping HP, including a change of charm.
    for (const id of ids) copy.equipped[slot98(w, id, items[id].slot)] = id
    if (equipped.charm !== w.equipped.charm) {
      copy.equipped.charm = w.equipped.charm
      equip(copy, equipped.charm)
      if (copy.equipped.charm !== equipped.charm) return false
    }
    w.equipped = { ...equipped }
    w.hp = Math.min(w.hp, stats(w).max)
    w.seen = copy.seen
    w.ornaments = { ...trim }
    save()
    return true
  }
  function mount(box, update, confirm) {
    const el = document.createElement('section')
    el.id = 'try85'
    const labels = {
      ...(w.k97 ? { boots: 'Bottes' } : {}),
      weapon: 'Arme',
      armor: 'Plastron',
      charm: 'Talisman',
    }
    el.innerHTML =
      '<div>' +
      Object.entries(labels)
        .map(([slot, title]) => {
          const list = w.bag.filter(
            (id) => slot98(w, id, items[id].slot) === slot,
          )
          return list.length
            ? '<label>' +
                title +
                '<select data-fit="' +
                slot +
                '">' +
                (equipped[slot] == null
                  ? '<option value="">Aucun</option>'
                  : '') +
                list
                  .map(
                    (id) =>
                      '<option value="' +
                      id +
                      '" ' +
                      (equipped[slot] === id ? 'selected' : '') +
                      '>' +
                      items[id].name +
                      '</option>',
                  )
                  .join('') +
                '</select></label>'
            : ''
        })
        .join('') +
      '</div><p id="diff85"></p><small></small><div>' +
      Object.entries(ornaments)
        .map(
          ([key, title]) =>
            '<button data-trim="' + key + '">' + title + '</button>',
        )
        .join('') +
      '</div><p id="hint85"></p><button id="wear85" class="primary">Appliquer</button>'
    box.querySelector('#back81').before(el)
    function refresh() {
      const look = preview()
      el.querySelector('#diff85').textContent = [
        ['Attaque', 'attack'],
        ['Garde', 'guard'],
        ['PV max.', 'max'],
      ]
        .map(
          ([label, key]) =>
            label +
            ' ' +
            current[key] +
            (look[key] !== current[key] ? ' → ' + look[key] : ''),
        )
        .join(' · ')
      el.querySelector('small').textContent = items[look.itemId].desc
      const free = ['Bow', 'Knife', 'Staff'].includes(weaponShape(look.itemId))
      for (const b of el.querySelectorAll('[data-trim]')) {
        const k = b.dataset.trim
        b.disabled = (free && k === 'round') || (look.boots && k === 'feet')
        b.setAttribute('aria-pressed', !!trim[k])
      }
      const pins = look.stones.map((i) => runes[i]?.name).filter(Boolean)
      el.querySelector('#hint85').textContent = [
        free ? 'Cette arme occupe les deux mains.' : '',
        pins.length ? 'Runes · ' + pins.join(' et ') : '',
        w.hp > look.max ? 'PV ramenés à ' + look.max + '.' : '',
      ]
        .filter(Boolean)
        .join(' ')
      update(look)
    }
    el.querySelectorAll('[data-fit]').forEach(
      (s) =>
        (s.onchange = () => {
          equipped[s.dataset.fit] = s.value === '' ? null : +s.value
          refresh()
        }),
    )
    el.querySelectorAll('[data-trim]').forEach(
      (b) =>
        (b.onclick = () => {
          trim[b.dataset.trim] = !trim[b.dataset.trim]
          refresh()
        }),
    )
    el.querySelector('#wear85').onclick = () => {
      if (apply()) confirm()
      else
        el.querySelector('#hint85').textContent =
          'Utilisez les provisions en surplus avant de retirer le sac.'
    }
    const footer = document.createElement('div')
    footer.id = 'fitActions85'
    box.append(footer)
    footer.append(box.querySelector('#back81'), el.querySelector('#wear85'))
    refresh()
  }
  return { preview, apply, equipped, trim, mount }
}
