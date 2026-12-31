import { inscription } from './weave95.js'
import { active, party } from './company90.js'
import {
  bonds,
  bond,
  friend,
  talk,
  life,
  pending,
  talents,
  count,
  paths,
  learn,
  tonight,
  rest,
  prepare,
  sharpen,
} from './life93.js'
import { stats } from './ashes.js'
import { spells } from './magic.js'
import { supplies, recover } from './travel76.js'
import { fire } from './fire93.js'
export function campfire(box, w, profile, opts, sound, commit, finish) {
  const id = active(w),
    l = life(w)
  box.classList.add('camp93')
  const title = box.querySelector('h2')
  const old = document.createElement('div')
  while (title.nextSibling) old.append(title.nextSibling)
  title.insertAdjacentHTML(
    'afterend',
    '<canvas id="hearth93" aria-label="Bivouac"></canvas><div class="tabs93"></div><div class="story93"></div>',
  )
  box.append(old)
  const panel = box.querySelector('.story93'),
    nav = box.querySelector('.tabs93'),
    canvas = box.querySelector('canvas')
  document.body.classList.add('inStudio81')
  const stop = fire(canvas, w, profile, opts)
  let closed = false
  function close() {
    if (closed) return
    closed = true
    stop()
    document.body.classList.remove('inStudio81')
    box.removeEventListener('close', close)
  }
  box.addEventListener('close', close)
  old.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-camp]')) close()
    },
    true,
  )
  const duration = recover(w, stats(w).max)
  const e = tonight(w)
  const sleep = old.querySelector('[data-camp="sleep"]')
  sleep.insertAdjacentHTML('afterend', '<div class="night93"></div>')
  const night = old.querySelector('.night93')
  const maintenance = document.createElement('div')
  night.after(maintenance)
  function upkeep() {
    maintenance.innerHTML = l.edge
      ? '<small>Arme affûtée · +2 dégâts si vous attaquez au premier tour du prochain combat.</small>'
      : button(
          'edge',
          'Affûter l’arme · 2 or',
          '+2 dégâts au tour 1 · ' + w.gold + ' or en poche',
        )
    const btn = maintenance.querySelector('button')
    if (btn) {
      btn.disabled = w.gold < 2
      btn.onclick = () => {
        if (sharpen(w)) {
          commit()
          sound.play('card')
          upkeep()
        }
      }
    }
    const guard = night.querySelector('[data-life=watch]')
    if (e[3] === -1 && l.edge) {
      guard.disabled = true
      guard.textContent = 'Arme déjà affûtée'
    }
  }
  const button = (key, title, desc) =>
    '<button data-life="' +
    key +
    '">' +
    title +
    '<small>' +
    desc +
    '</small></button>'
  night.innerHTML =
    '<small>' +
    e[0] +
    ' · ' +
    e[1] +
    '</small>' +
    button(
      'watch',
      'Monter la garde · ' + (duration.hours - 2) + ' h demain',
      e[2] + ' · même repos et coût en provisions',
    ) +
    (supplies(w) >= 2 && w.hp + duration.gain < stats(w).max
      ? button(
          'meal',
          'Préparer un ragoût · −2 provisions',
          'Dormir et récupérer ' +
            Math.min(stats(w).max - w.hp, duration.gain + 6) +
            ' PV au total',
        )
      : '')
  upkeep()
  night.onclick = (ev) => {
    const op = ev.target.closest('button')?.dataset.life
    if (!op) return
    const msg = rest(w, stats(w).max, op)
    if (!msg) return
    close()
    box.close()
    finish(msg)
  }
  const tabs = ['Halte', 'Héros', ...(id ? [party[id].name] : []), 'Sorts']
  function show(tab) {
    nav.innerHTML = tabs
      .map(
        (t) =>
          '<button aria-pressed="' +
          (t === tab) +
          '" data-tab="' +
          t +
          '">' +
          t +
          (t === 'Héros' && pending(w) ? ' ↑' : '') +
          '</button>',
      )
      .join('')
    box.classList.toggle('reading93', tab !== 'Halte')
    old.hidden = tab !== 'Halte'
    panel.hidden = !old.hidden
    box.scrollTop = 0
    if (tab === 'Halte') return
    if (tab === 'Héros') {
      const level = l.levels.length
      const main = talents.findIndex(
        (_, i) =>
          count(w, i) >= 2 &&
          count(w, i) === Math.max(...talents.map((_, j) => count(w, j))),
      )
      panel.innerHTML =
        '<h3>' +
        (w.k97
          ? 'Niveau ' + w.k97.level + ' · Entraînement ' + level
          : (main < 0 ? 'Niveau ' : talents[main][1] + ' · Niv. ') +
            (level + 1)) +
        ' · ' +
        l.xp +
        (w.k97 ? ' pts</h3><small>' : ' XP</h3><small>') +
        talents.map(([k], i) => k + ' ' + count(w, i)).join(' · ') +
        '</small>' +
        (pending(w)
          ? '<p>Choisissez un talent pour cette aventure.</p>' +
            paths(w)
              .map((i) =>
                button(
                  'skill' + i,
                  talents[i][0] + ' +1 · ' + talents[i][1],
                  talents[i][2],
                ),
              )
              .join('')
          : '<p>' +
            (level === 8
              ? 'Niveau maximum.'
              : 'Prochain choix à ' +
                (level + 1) * 10 +
                (w.k97
                  ? ' points. Une victoire rapporte 10 points.'
                  : ' XP. Une victoire rapporte 10 XP.')) +
            '</p>' +
            talents
              .map(
                ([name, , effect]) =>
                  '<p><b>' + name + '</b> · ' + effect + '</p>',
              )
              .join(''))
    } else if (tab === 'Sorts') {
      const deck = w.k97?.deck || profile.deck || []
      panel.innerHTML =
        '<h3>Préparer le prochain combat</h3><small>Ce sort sera dans votre main de départ.</small>' +
        deck
          .map((i) =>
            button(
              'spell' + i,
              (l.spell === i ? '✓ ' : '') + spells[i].name,
              w.k97 ? inscription(i) : spells[i].desc,
            ),
          )
          .join('')
    } else {
      const f = friend(w),
        q = bonds[id]
      panel.innerHTML =
        '<h3>' +
        q[0] +
        '</h3><small>Affinité ' +
        bond(f) +
        '/3 · ' +
        q[1] +
        ' · ' +
        Math.min(q[2], f.progress) +
        '/' +
        q[2] +
        '</small><p>« ' +
        (f.done ? q[8] : q[5]) +
        ' »</p>' +
        (f.answer == null
          ? [0, 1].map((i) => button('say' + i, q[6 + i], '')).join('')
          : '<small>Vous · ' +
            q[6 + f.answer] +
            '</small><p>« ' +
            {
              maelle: [
                'Alors je garderai une place à bord pour chaque famille.',
                'Je prends le premier quart. Réveille-moi si la cloche sonne.',
              ],
              ysee: [
                'Regarde, elle marque les sources avec une plume.',
                'Passe devant. Je te dirai où les traces bifurquent.',
              ],
              nox: [
                'Voilà des mots que je croyais oubliés.',
                'Pose la main ici. Tu sens la chaleur ?',
              ],
            }[id][f.answer] +
            ' »</p>' +
            (f.done
              ? '<p>◆ ' +
                q[3] +
                ' renforcé · ' +
                (id === 'ysee'
                  ? '2 PM'
                  : id === 'maelle'
                    ? '7 de garde'
                    : '7 PV') +
                '</p>'
              : f.progress >= q[2]
                ? button('say2', 'Sceller le pacte', 'Renforcer ' + q[3])
                : '<p>' +
                  q[3] +
                  ' · ' +
                  q[4] +
                  '. Terminez la quête pour renforcer cette capacité.</p>'))
    }
  }
  panel.onclick = (ev) => {
    const op = ev.target.closest('button')?.dataset.life
    if (!op) return
    if (op.startsWith('skill') && learn(w, +op.slice(5))) {
      sound.play('card')
      commit()
      // Endurance changes the rest preview. Refresh both recovery amounts.
      const max = stats(w).max,
        gain = recover(w, max).gain
      sleep.querySelector('small').textContent =
        'Demain à 6 h · ' + duration.hours + ' h de marche · +' + gain + ' PV'
      const meal = night.querySelector('[data-life=meal] small')
      if (meal)
        meal.textContent =
          'Dormir et récupérer ' +
          Math.min(max - w.hp, gain + 6) +
          ' PV au total'
      show('Héros')
    } else if (
      op.startsWith('spell') &&
      prepare(w, +op.slice(5), w.k97?.deck || profile.deck)
    ) {
      sound.play('card')
      commit()
      show('Sorts')
    } else if (op.startsWith('say') && talk(w, +op.slice(3))) {
      sound.cue(party[id].voice)
      commit()
      show(party[id].name)
    }
  }
  nav.onclick = (ev) => {
    const t = ev.target.dataset.tab
    if (t) {
      show(t)
      if (t === party[id]?.name) sound.cue(party[id].voice)
    }
  }
  show('Halte')
}
