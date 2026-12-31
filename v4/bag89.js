import { slot98, improve, grade98 } from './journey98.js'
import {
  items,
  equip,
  stats,
  sell,
  rewardPrice,
  recycle,
  craft,
} from './ashes.js'
import {
  activeSuit,
  suitFor,
  grade,
  rarity,
  forgeOpen,
  yieldMetal,
  icon89,
} from './loot89.js'
import { appearance, fitting } from './fitting85.js'
import { openStudio } from './studio81.js'
import { supplies } from './travel76.js'

const slots = { weapon: 'Armes', armor: 'Armures', charm: 'Talismans' }
export function bag89(w, profile, save, sound, render, forge = false) {
  let selected = forge && !w.bag.includes(27) ? 27 : w.equipped.weapon
  function show() {
    openStudio(appearance(w, profile), () => {}, {
      bag: true,
      mount(box, update, close) {
        const find = (s) => box.querySelector(s)
        box.className = 'bag89'
        find('#back81').hidden = true
        find('p').remove()
        const canvas = find('#effigy81')
        const stage = canvas.parentElement
        stage.className = 'stage89'
        const tools = document.createElement('div')
        tools.className = 'tools89'
        tools.innerHTML =
          '<button id="fit85">Tenue</button><button id="studio81">Galerie</button>'
        stage.append(tools)
        find('#fit85').onclick = () => {
          close()
          openStudio(appearance(w, profile), show, fitting(w, profile, commit))
        }
        find('#studio81').onclick = () => {
          close()
          openStudio(appearance(w, profile), show)
        }
        const holder = document.createElement('div')
        holder.className = 'gear89'
        box.append(holder)
        const cost = () => w.metal || 0
        const smith = forgeOpen(w)
        const village = w.cells[w.pos].site?.kind === 'village'
        function commit() {
          save()
          render()
          sound.play('move')
        }
        function draw(message = '', question = null) {
          const m = {
              ...items[selected],
              slot: slot98(w, selected, items[selected].slot),
            },
            owned = w.bag.includes(selected)
          const equipped = w.equipped[m.slot] === selected
          const now = stats(w)
          const draft = {
            ...w,
            equipped: { ...w.equipped, [m.slot]: selected },
          }
          const next = stats(draft)
          const look = appearance(draft, profile)
          update(look)
          const set = suitFor(selected),
            before = activeSuit(w.equipped),
            after = activeSuit(draft.equipped)
          const metal = yieldMetal(m),
            forged = grade98(w, selected)
          const options = []
          function button(id, text, disabled = false, primary = false) {
            options.push(
              '<button id="' +
                id +
                '" ' +
                (disabled ? 'disabled ' : '') +
                (primary ? 'class="primary"' : '') +
                '>' +
                text +
                '</button>',
            )
          }
          const locked =
            m.slot === 'charm' && selected !== 23 && supplies(w) > 5
          if (question) {
            button('cancel89', 'Annuler')
            button('confirm89', 'Confirmer', false, true)
          } else if (!owned) {
            button('make89', 'Fabriquer · 6 métal', cost() < 6, true)
          } else if (!equipped) {
            if (village && metal)
              button('sell89', 'Vendre · ' + rewardPrice(selected) + ' or')
            if (smith && metal) button('scrap89', 'Recycler · +' + metal)
            button('wear89', 'Équiper', locked, true)
          } else if (smith && w.k97 && forged < 2) {
            button(
              'rank98',
              'Rang ' + (forged + 1) + ' · ' + (forged ? 12 : 8) + ' or',
              w.gold < (forged ? 12 : 8),
              true,
            )
          } else if (smith && !w.k97 && !forged && m.slot !== 'charm') {
            button(
              'temper89',
              'Forger +1 ' +
                (m.slot === 'weapon' ? 'attaque' : 'garde') +
                ' · 2 métal',
              cost() < 2,
              true,
            )
          }
          const pieces = w.bag.filter(
            (id) => slot98(w, id, items[id].slot) === m.slot,
          )
          if (smith && m.slot === 'weapon' && !w.bag.includes(27))
            pieces.push(27)
          const tag = (id) =>
            '<button data-item="' +
            id +
            '" data-grade="' +
            rarity[grade(items[id])] +
            '" aria-pressed="' +
            (id === selected) +
            '" aria-label="' +
            items[id].name +
            '">' +
            icon89(id) +
            (w.equipped[m.slot] === id
              ? '<em>✓</em>'
              : !w.bag.includes(id)
                ? '<em>+</em>'
                : '') +
            '</button>'
          const line = (key, label) =>
            '<span>' +
            label +
            ' <b>' +
            now[key] +
            (now[key] !== next[key] ? ' → ' + next[key] : '') +
            '</b></span>'
          let combo = ''
          if (set)
            combo =
              after === set
                ? '◆ ' + set.name + ' · +' + set.bonus
                : set.name +
                  ' · avec ' +
                  items[set.pieces.find((x) => x !== selected)].name +
                  ' · +' +
                  set.bonus
          if (before && before !== after) combo += ' · Perte de ' + before.name
          const warn = locked
            ? 'Ramenez vos provisions à 5.'
            : next.max < w.hp
              ? 'PV ramenés à ' + next.max + '.'
              : ''
          const hint =
            w.k97 && smith
              ? 'Deux rangs par pièce portée.'
              : smith && w.bag.includes(27)
                ? 'Une amélioration par arme ou armure.'
                : smith
                  ? 'Le recyclage détruit la pièce. 6 métal pour le marteau solaire.'
                  : w.tale?.end
                    ? 'Recyclage chez Orme à Brumelande.'
                    : 'Libérez Orme pour ouvrir la forge.'
          holder.innerHTML = `
       <div class="numbers89">${line('attack', 'Attaque')}${line('guard', 'Garde')}${line('max', 'PV max.')}</div>
       <div class="tabs89">${Object.entries(
         w.k97 ? { ...slots, boots: 'Bottes' } : slots,
       )
         .map(
           ([k, title]) =>
             '<button data-slot="' +
             k +
             '" aria-pressed="' +
             (k === m.slot) +
             '" ' +
             (w.bag.some((i) => slot98(w, i, items[i].slot) === k)
               ? ''
               : 'disabled') +
             '>' +
             title +
             '</button>',
         )
         .join('')}</div>
       <div class="strip89">${pieces.map(tag).join('')}</div>
       <div class="info89" aria-live="polite">
       <small data-grade="${rarity[grade(m)]}">${rarity[grade(m)]} · ${equipped ? 'Équipé' : owned ? 'Essayage' : 'Plan de forge'}${forged ? ' · Forgé +' + forged : ''}</small>
       <h3>${m.name}</h3>
       <div>${m.desc}</div>
       ${combo ? '<div class="bonus89">' + combo + '</div>' : ''}
       <strong>${question?.text || warn || message}</strong></div>
       <div class="controls89">${options.join('')}</div>
       <small class="wallet89">${w.gold} or · ${cost()} métal · ${hint}</small>`
          if (!question) box.scrollTop = 0
          const strip = find('.strip89')
          const pressed = strip.querySelector('[aria-pressed=true]')
          strip.scrollLeft =
            pressed.offsetLeft - (strip.clientWidth - pressed.offsetWidth) / 2
          function choose(id) {
            selected = id
            sound.play('tap')
            draw()
          }
          holder
            .querySelectorAll('[data-slot]')
            .forEach(
              (b) =>
                (b.onclick = () =>
                  choose(
                    w.equipped[b.dataset.slot] ??
                      w.bag.find(
                        (id) =>
                          slot98(w, id, items[id].slot) === b.dataset.slot,
                      ),
                  )),
            )
          holder
            .querySelectorAll('[data-item]')
            .forEach((b) => (b.onclick = () => choose(+b.dataset.item)))
          function run(fn) {
            const result = fn(w, selected)
            if (!result) return draw('Action indisponible.')
            if (!w.bag.includes(selected))
              selected = w.equipped[m.slot] ?? w.equipped.weapon
            commit()
            draw(result)
            if (fn === craft) {
              sound.play('card')
              if (!document.querySelector('.bag89.still89'))
                find('.strip89 [aria-pressed=true]').classList.add('shine89')
            }
          }
          function ask(id, fn, text) {
            const b = find('#' + id)
            if (b) b.onclick = () => draw('', { fn, text })
          }
          ask(
            'scrap89',
            recycle,
            'Détruire ' +
              m.name +
              ' pour ' +
              metal +
              ' métal ?' +
              (forged ? ' Amélioration perdue.' : ''),
          )
          ask(
            'sell89',
            sell,
            'Vendre ' +
              m.name +
              ' pour ' +
              rewardPrice(selected) +
              ' or ?' +
              (forged ? ' Amélioration perdue.' : ''),
          )
          ask(
            'rank98',
            improve,
            'Améliorer pour ' +
              (forged ? 12 : 8) +
              ' or ? ' +
              (m.slot === 'weapon'
                ? '+1 attaque'
                : m.slot === 'armor'
                  ? '+1 à la première garde'
                  : '+1 PV maximum'),
          )
          ask('make89', craft, 'Dépenser 6 métal pour créer le marteau ?')
          ask(
            'temper89',
            craft,
            'Dépenser 2 métal pour améliorer cette pièce ?',
          )
          if (find('#wear89')) find('#wear89').onclick = () => run(equip)
          if (question) {
            find('#cancel89').onclick = () => draw()
            find('#confirm89').onclick = () => run(question.fn)
            find('#confirm89').scrollIntoView({ block: 'nearest' })
          }
        }
        draw()
      },
    })
  }
  show()
}
