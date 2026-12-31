import { modal } from './cards.js'
import { items } from './ashes.js'
import { coffer } from './coffer97.js'
import { outfits } from './profile.js'
import { birth, schools } from './khaatys.js'
import { spells, flow } from './magic.js'
import { atlasArt } from './cards.js'
import { inscription } from './weave95.js'
export function home97(data, start, back, sound) {
  const root = document.querySelector('#home97'),
    p = data.profile
  const known = [
    ...new Set([...Array.from({ length: 12 }, (_, i) => i), ...p.learned]),
  ].sort((a, b) => a - b)
  const picks = [3, 7],
    classes = [0, 1]
  let step = 0,
    skin = null,
    timer
  root.innerHTML = `<canvas aria-hidden="true"></canvas><div class="top97"><button aria-label="Retour">‹</button><span>Brumelande　 ·　 Jour 1</span></div><div class="body97"></div><div class="next97"></div>`
  root.className = 'intro97'
  const q = (s) => root.querySelector(s),
    body = q('.body97'),
    bar = q('.next97')
  let chest = coffer(q('canvas'), data.opts, sound)
  function dispose() {
    clearTimeout(timer)
    chest?.dispose()
    chest = null
    root.replaceChildren()
  }
  q('.top97 button').onclick = () => {
    if (step >= 2) {
      step--
      draw()
    } else {
      dispose()
      back()
    }
  }
  function draw() {
    root.className = step < 2 ? 'intro97' : 'choose97'
    body.scrollTop = 0
    const text = [
      'Ouvrir le coffre',
      'Lire le carnet de Lise',
      'Choisir mon soutien',
      'Préparer mes sorts',
      'Vérifier mon départ',
      'Franchir la porte',
    ]
    bar.innerHTML =
      '<button class="primary" id="next97">' + text[step] + '</button>'
    q('#next97').onclick = () => {
      if (!step) {
        chest.open()
        q('#next97').disabled = true
        timer = setTimeout(
          () => {
            step = 1
            draw()
          },
          data.opts.reduced ? 10 : 1120,
        )
        return
      }
      sound.play('card')
      if (step === 5) {
        const k = birth(...classes, picks, known)
        if (skin != null) {
          p.baseOutfit = skin
          data.opts.look = { ...outfits[skin][3] }
        }
        dispose()
        start(k)
        return
      }
      step++
      draw()
    }
    if (step < 2) {
      body.innerHTML =
        step === 0
          ? `<small>Les chroniques de</small><h1>Khaatys</h1><p>Deux bols sur la table. La chambre de Lise a disparu.</p>`
          : `<small>Sous le couvercle</small><h2>De la main de Lise</h2><p>« Si tu m’oublies, cherche sous le poirier. Le guet a gardé mon nom. »</p>`
      const memories = Object.values(p.lives99 || {}).reverse()
      if (memories.length) {
        const btn = document.createElement('button')
        btn.id = 'lives99'
        btn.textContent = 'Souvenirs · ' + memories.length
        btn.onclick = () =>
          modal(
            'Le registre de Lise',
            '<p>Profil · niv. ' +
              p.level +
              ' · ' +
              p.xp +
              '/100 XP · ' +
              p.packs +
              (p.packs > 1 ? ' Ringpacks' : ' Ringpack') +
              '</p>' +
              memories
                .map(
                  (l) =>
                    '<section><h3>' +
                    (l.finale?.title || l.reason) +
                    ' · jour ' +
                    l.day +
                    '</h3>' +
                    l.schools.map((i) => schools[i][0]).join(' · ') +
                    ' · niv. ' +
                    l.level +
                    '<p>' +
                    items[l.weapon].name +
                    ' · ' +
                    (l.runes.join(' et ') || 'sans rune') +
                    '</p>' +
                    l.regions.join(' · ') +
                    '<p>' +
                    (l.tale.end === 'watch'
                      ? 'Vous avez armé le guet.'
                      : l.tale.end === 'woods'
                        ? 'Vous avez armé les rôdeurs.'
                        : '') +
                    '</p><b>' +
                    l.won +
                    (l.won > 1 ? ' victoires · ' : ' victoire · ') +
                    l.local +
                    ' XP locales<br>+' +
                    l.xp +
                    ' XP de profil · ' +
                    l.packs +
                    (l.packs > 1 ? ' Ringpacks' : ' Ringpack') +
                    '</b>' +
                    (l.finale
                      ? '<details><summary>✧ ' +
                        l.finale.mark +
                        '</summary>' +
                        l.finale.text.map((t) => '<p>' + t + '</p>').join('') +
                        '</details>'
                      : '') +
                    '</section>',
                )
                .join(''),
            'smith97 stones98',
          )
        bar.prepend(btn)
      }
      bar.insertAdjacentHTML(
        'afterbegin',
        '<p>' +
          (step
            ? 'Au fond du coffre, un Astrolabe et cinq pages à relier.'
            : 'Un coup bref. Deux longs. Le signal de ta sœur vient du coffre.') +
          '</p>',
      )
      return
    }
    const title = [
      'École principale',
      'École secondaire',
      'Les cinq pages',
      'La piste de Lise',
    ][step - 2]
    const head =
      '<small>Le carnet de Lise　 /　 ' +
      (step - 1) +
      ' sur 4</small><h2>' +
      title +
      '</h2>'
    if (step < 4) {
      const j = step - 2
      body.innerHTML =
        head +
        '<p>' +
        (j
          ? 'En complément de ' +
            schools[classes[0]][0] +
            ', choisis un soutien.'
          : 'Choisis ton premier talent. Il agit dès le niveau zéro.') +
        '</p><div class="list97">' +
        schools
          .map(
            ([n, a, b], i) =>
              `<button data-school="${i}" aria-pressed="${classes[j] === i}" ${j && classes[0] === i ? 'disabled' : ''}><b>${n}</b><span>${j ? b : a}</span></button>`,
          )
          .join('') +
        '</div>'
      body.querySelectorAll('[data-school]').forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.school
            if (!j && classes[1] === i) classes[1] = classes[0]
            classes[j] = i
            sound.play('tap')
            const y = body.scrollTop
            draw()
            body.scrollTop = y
          }),
      )
    } else if (step === 4) {
      const locked = [0, 5, 8]
      body.innerHTML =
        head +
        '<p>Trois pages fixes, deux au choix. Touche une page choisie pour la remplacer.</p><div class="list97">' +
        [...locked, ...known.filter((i) => !locked.includes(i))]
          .map(
            (i) =>
              `<button data-page="${i}" aria-pressed="${picks.includes(i)}" ${locked.includes(i) ? 'disabled' : ''}>${atlasArt(spells[i].art)}<b>${spells[i].name} · ${locked.includes(i) ? 'fixe' : picks.includes(i) ? 'choisie' : 'libre'}</b><span>${inscription(i)}</span></button>`,
          )
          .join('') +
        '</div>'
      q('#next97').disabled = picks.length !== 2
      q('#next97').textContent = 'Mes pages · ' + picks.length + '/2　›'
      body.querySelectorAll('[data-page]').forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.page
            if (picks.includes(i)) picks.splice(picks.indexOf(i), 1)
            else {
              if (picks.length === 2) picks.shift()
              picks.push(i)
            }
            const y = body.scrollTop
            draw()
            body.scrollTop = y
            sound.play('tap')
          }),
      )
    } else {
      body.innerHTML =
        head +
        `<p>« Maëlle tient le guet. Montre-lui le signal. »</p><article><b>${classes.map((i) => schools[i][0]).join(' · ')}</b><p>Niveau 0 · 32 PV · 8 or · 3 provisions</p>Astrolabe neuf · 8 dalles · aucune rune<p>Trois dalles de ta roue, trois du camp adverse et deux du lieu se réuniront en combat.</p></article><div class="fan97">${[0, 5, 8, ...picks].map((i) => atlasArt(spells[i].art)).join('')}</div><p>${[0, 5, 8, ...picks].map((i) => spells[i].name).join(' · ')}</p><label>Tenue du coffre<select id="skin97"><option value="">Apparence actuelle</option>${p.skins.map((i) => '<option value="' + i + '">' + outfits[i][0] + ' · ' + outfits[i][1] + '</option>').join('')}</select></label><p>À 0 PV, cette vie prend fin. Ta collection reste dans le coffre.</p>`
      q('#skin97').value = skin ?? ''
      q('#skin97').onchange = (e) =>
        (skin = e.target.value === '' ? null : +e.target.value)
    }
  }
  q('canvas').onclick = () => {
    if (!step) q('#next97').click()
  }
  draw()
}
