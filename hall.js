import { glyph } from './alignment.js'
import { legend } from './legend.js'
import { openCombos } from './combos.js'
import { forge } from './smith.js'
import { chapters, banner, terrainGuide } from './campaign.js'
import { install, atMenu } from './application.js'
import { backup, restore, write, read } from './save.js'
import { openWorkshop } from './workshop.js'
import { codex } from './codex.js'
import {
  need,
  roles,
  difficulties,
  stages,
  expedition,
  unlocks,
  bosses,
  rng,
} from './journey.js'
import { boards, talents } from './boards.js'
import { help } from './rules.js'
const $ = (q) => document.querySelector(q)
const listen = (id, f) => {
  if ($(id)) $(id).onclick = f
}
const sigil = (d) => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'
const icons = [
  'M5 5h14v16H5zM2 17V2h14M12 8l4 5-4 5-4-5z',
  'M2 9h20v12H2zM2 9l2-6h16l2 6M2 13h8m4 0h8M10 11h4v5h-4z',
  'M12 2C5 2 3 6 3 11v7l7 4v-9l-5-3 7 1 7-1-5 3v9l7-4v-7c0-5-2-9-9-9z',
  'M3 4q5-2 9 2 4-4 9-2v16q-5-2-9 2-4-4-9-2zM12 6v16',
  'M12 2a10 10 0 1 1-.1 0M12 6v6l4 2',
  'M3 3l5 1 12 16M21 3l-5 1L4 20m-1-7 7 7m11-7-7 7',
]
const escape = (text) => text.replace(/[<>&"']/g, '')
export function hall({
  p,
  session,
  save,
  start,
  resume,
  modal,
  sound,
  options,
  log,
}) {
  const root = $('#hall')
  const close = () => $('dialog').close()
  function screen(title, body, back = home) {
    close()
    $('main').hidden = true
    root.hidden = false
    root.className = 'page'
    root.innerHTML = `<div class="paper"><div class="barhead"><button id="back">‹ Retour</button><h1>${title}</h1></div>${body}</div>`
    root.scrollTop = 0
    listen('#back', back)
  }
  const { collection, packs } = codex({
    p,
    save,
    screen,
    home,
    modal,
    close,
    sound,
  })
  function home() {
    const { s, run } = session()
    const active = !!((s && !s.result) || run)
    close()
    $('main').hidden = true
    root.hidden = false
    sound.score(null)
    sound.realm(0)
    root.className = 'home'
    root.innerHTML = `
  <div class="mast"><button id="profile"><span class="level">${p.level}</span><span>${escape(p.name)}<small class="xp"><i style="width:${(100 * p.xp) / need(p.level)}%"></i></small></span></button>
  <div><button id="amber">◆ ${p.amber}</button><button id="installHome" data-install aria-label="Installer Ringfall" title="Installer Ringfall">${sigil('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}<span>Installer</span></button><button id="prefs" aria-label="Réglages">${$('#settings').innerHTML}</button></div></div>
  <button class="musicToggle"></button>
  <div class="welcome"><div class="brand">Ringfall</div>${location.protocol === 'file:' ? '<div class="motto">Les anneaux du destin</div>' : '<a class="tryIV" href="v4/">Essayer Ringfall IV · Anneau unique ›</a>'}
  <div class="start">
  ${active ? `<button class="primary" id="resume">Reprendre <small>${boards[s?.board || run?.board || 0].name} · ${run ? 'Étape ' + (run.step + 1) : 'Tour ' + s.turn}</small></button>` : ''}
  <button id="campaign" class="${active ? 'secondary' : 'primary'}">${sigil(icons[3])} Campagne <small>${p.chapters || 0}/5</small></button>
  <div class="modes"><button id="free" class="secondary">Combat libre</button>
  <button id="run" class="secondary">Expédition</button>
  <button id="daily">${sigil(icons[4])} Défi du jour</button><button id="atlas">Plateaux</button></div></div></div>
  <div class="dock">${['Codex', 'Ringpacks', 'Atelier', 'Tutoriel'].map((t, i) => `<button id="dock${i}">${sigil(icons[i])}${t}${i === 1 && (p.pack || p.packs) ? '<b>' + (p.packs + Number(!!p.pack)) + '</b>' : ''}</button>`).join('')}</div>`
    sound.controls()
    listen('#installHome', () => install(modal))
    atMenu()
    listen('#campaign', campaign)
    listen('#atlas', atlas)
    listen('#prefs', () => options(true))
    listen('#profile', stats)
    listen('#amber', () => packs())
    listen('#dock0', () => collection())
    listen('#dock1', () => packs())
    listen('#dock2', () => openWorkshop(p, save, home))
    listen('#dock3', guide)
    listen('#resume', () => (run?.camp ? camp() : resume()))
    for (let mode of ['run', 'daily', 'free'])
      listen('#' + mode, () => prepare(mode, active))
  }
  function atlas() {
    screen(
      'Atlas des plateaux',
      '<p>Choisissez un plateau pour lire ses règles. Les conditions d’accès concernent les expéditions.</p><div class="route">' +
        boards
          .map((b, i) => `<button data-atlas="${i}">${banner(i)}</button>`)
          .join('') +
        '</div>',
    )
    root.querySelectorAll('[data-atlas]').forEach(
      (el) =>
        (el.onclick = () => {
          const i = +el.dataset.atlas
          modal(
            'Plateau ' + (i + 1),
            terrainGuide(i) +
              `<p>Expédition · ${unlocks[i] <= p.wins ? 'Accessible' : unlocks[i] + ' victoires requises'}<br>Gardien · ${bosses[i]} · ${talents[i][2]}</p>`,
          )
        }),
    )
  }
  function campaign() {
    const cleared = p.chapters || 0
    screen(
      'Les cinq sceaux',
      `<p>${cleared === 5 ? 'L’aube est revenue. Chaque chapitre peut être rejoué.' : 'Cinq combats pour délivrer l’aube. Chaque victoire ouvre un chapitre. Vous reprenez avec tous vos PV.'}</p>
    <div class="route">${chapters.map(([name], i) => `<button data-chapter="${i}" ${i > cleared ? 'disabled' : ''}>${banner(i, i + 1 + ' · ' + name)}<p>${i < cleared ? '✓ Rejouer · XP réduite' : i === cleared ? 'Entrer ›' : 'Terminez le chapitre ' + i}</p></button>`).join('')}</div>`,
    )
    root
      .querySelectorAll('[data-chapter]')
      .forEach((el) => (el.onclick = () => brief(+el.dataset.chapter)))

    if (cleared && cleared < 5)
      root
        .querySelector('[data-chapter="' + cleared + '"]')
        .scrollIntoView({ block: 'nearest' })
  }
  function brief(i) {
    if (i > (p.chapters || 0)) return campaign()
    const { s, run } = session()
    screen(
      chapters[i][0],
      `<p>${chapters[i][1]}</p>${terrainGuide(i)}${i === 4 ? `<p><b>Orion · ${talents[i][0]}</b> · ${talents[i][2]}</p>` : ''}
    <div class="split"><button id="edit">Deck ${p.slot + 1} · Modifier</button><button id="role">Choisir · ${roles[p.role][0]}</button></div>
    ${run || (s && !s.result) ? '<p class="warning">Partir remplacera la partie en cours.</p>' : ''}
    <button class="primary" id="chapterStart">Combattre · ${i + 1}/5</button>`,
      campaign,
    )
    listen('#role', () => {
      modal(
        'Archétype',
        roles
          .map(
            ([name, desc], k) =>
              `<button data-class="${k}"><b>${name}</b> · ${desc}</button>`,
          )
          .join(''),
      )
      document.querySelectorAll('[data-class]').forEach(
        (el) =>
          (el.onclick = () => {
            p.role = +el.dataset.class
            save()
            brief(i)
          }),
      )
    })
    listen('#edit', () => collection(null, () => brief(i)))
    listen('#chapterStart', () => start(null, i % 3, i))
  }
  function stats() {
    screen(
      'Profil',
      `<div class="split"><button id="rename">${escape(p.name)} ✎</button><b>Niveau ${p.level} · ${p.xp} / ${need(p.level)} XP</b></div>
  <div class="numbers">${[
    ['Victoires', p.wins],
    ['Défaites', p.losses],
    ['Expéditions', p.completed],
    ['Coffrets', p.opened],
    ['Cartes', p.owned.length],
    ['Ambres', p.amber],
  ]
    .map(([t, n]) => `<div><b>${n}</b>${t}</div>`)
    .join('')}</div>
  <h3>Hauts faits</h3>${[
    ['Premier sang', p.wins, 1],
    ['Guerrier de la Forge', p.wins, 3],
    ['Gardien des glaces', p.wins, 5],
    ['Maître des anneaux', p.completed, 1],
    ['Les six royaumes', p.victories.length, 6],
  ]
    .map(
      ([label, n, max]) =>
        `<p>${n >= max ? '◆' : '◇'} ${label} · ${Math.min(n, max)} / ${max}</p>`,
    )
    .join('')}
  <h3>Découvertes</h3>${[...p.discoveries, ...(p.combos || [])].join(' · ').replaceAll('double', 'force') || 'Essayez une réaction élémentaire.'}
  <h3>Derniers combats</h3>${p.history.map((v) => `<p>${boards[v.board].name} · ${v.result} · T${v.turn} · +${v.xp} XP</p>`).join('') || 'Aucun combat terminé.'}
  <p><button id="journal">Journal du combat</button></p>
  <h3>Transfert de profil</h3><p>Le fichier conserve votre collection et vos récompenses. La partie en cours reste sur cet appareil.</p>
  <button id="export">Exporter</button> <button id="import">Importer</button>${read('rescue', null) ? '<button id="rescue">Exporter la copie de secours</button>' : ''}<input id="readFile" type="file" accept=".json" hidden>`,
    )
    listen('#journal', log)
    listen('#export', () => backup(p))
    listen('#rescue', () => backup(read('rescue')))
    listen('#import', () => $('#readFile').click())
    $('#readFile').onchange = async (e) => {
      const f = e.target.files[0]
      if (!f) return
      try {
        if (f.size > 100000) throw Error()
        const candidate = restore(await f.text())
        modal(
          'Remplacer le profil ?',
          '<p>Niveau ' +
            candidate.level +
            ' · ' +
            candidate.owned.length +
            ' cartes. Cette opération remplacera votre progression et effacera la partie locale. Une copie de secours sera conservée.</p><button id="replace" class="primary">Remplacer</button>',
        )
        listen('#replace', () => {
          if (write('rescue', p) && write('state', { p: candidate }))
            location.reload()
        })
      } catch {
        modal(
          'Import impossible',
          'Choisissez un fichier de profil Ringfall compatible.',
        )
      }
    }
    listen('#rename', () => {
      modal(
        'Votre nom',
        '<input id="nickname" maxlength="18" placeholder="Veilleur"><button id="nameSave" class="primary">Enregistrer</button>',
      )
      $('#nickname').value = p.name
      listen('#nameSave', () => {
        p.name = escape($('#nickname').value.trim()) || 'Veilleur'
        save()
        stats()
      })
    })
  }
  function guide() {
    screen(
      'Guide',
      '<button class="primary" id="teach">Tutoriel interactif</button><button id="guideLegend">Pictogrammes</button><button id="guideCombos">Codex des combinaisons</button><p>Apprenez à tourner les anneaux, viser et glisser une carte. Vous pouvez passer chaque étape.</p>' +
        help +
        `<h3>La main</h3><p>Le deck contient 12 cartes. Jouez une carte par tour. Elle rejoint la défausse, ou le fond de la pioche si elle est persistante. Sans carte jouée, la première carte quitte la main. La défausse revient en fin de pioche quand il reste moins de quatre cartes.</p>
  <h3>Progression</h3><p>Un chapitre déjà gagné rapporte 10 XP et 5 par élimination, plus les découvertes. Les autres combats valent 20 XP. Ajoutez 15 par élimination, 50 pour une victoire, 10 par nouvelle réaction et 25 pour une victoire sans blessure. Le boss accorde 60 XP supplémentaires. Chaque niveau rapporte un Ringpack.</p>
  <h3>Royaumes</h3>${boards.map((b, i) => `<details><summary>${b.name} · ${unlocks[i] <= p.wins ? 'Ouvert' : unlocks[i] + ' victoires'}</summary><p>${b.desc} Gardien · ${bosses[i]}. ${talents[i][2]}</p></details>`).join('')}`,
    )
    listen('#guideLegend', () => legend(modal))
    listen('#guideCombos', () => openCombos(p, null, modal))
    listen('#teach', () => {
      const { s, run } = session()
      if (s && !s.result) {
        write('intro32', false)
        resume()
      } else if (run?.camp) {
        write('intro32', false)
        camp()
      } else prepare('free', false, true)
    })
  }
  function prepare(mode, active, tutorial = false) {
    if (tutorial) {
      screen(
        'Premier tour',
        `
      <div id="primer"><p>Vous êtes en bas de la roue. Battez les deux ennemis avant de perdre tous vos points de vie.</p>
      <b>Lisez votre ligne du bord vers le centre.</b>
      <div class="exampleLine">${[
        ['Épée', 'Action', '10 dégâts'],
        ['Feu', 'Élément', '+2 dégâts'],
        ['Simple', 'Propriété', 'Sans bonus'],
      ]
        .map(
          ([key, title, desc]) =>
            `<div>${title}${glyph(key)}<b>${key}</b>${desc}</div>`,
        )
        .join('')}</div>
      <p>Votre épée vaut 12, mais le Gobelin protège votre cible. Votre attaque inflige donc <b>0 dégât</b>.</p>
      <p><b>Comment le contourner ?</b> Un cran coûte 1 des 3 points d’action (PA). Il change aussi les symboles des ennemis. Essayez sur la roue.</p>
      <button class="primary" id="begin">Jouer le premier tour</button></div>`,
        guide,
      )
      listen('#begin', () => {
        write('intro32', false)
        start(null)
      })
      return
    }
    const daily = mode === 'daily',
      free = mode === 'free'
    const role = daily ? 0 : p.role
    const refresh = () => prepare(mode, active, tutorial)
    screen(
      free ? 'Combat libre' : daily ? 'Défi du jour' : 'Expédition',
      `
  <div class="split"><b>${free ? 'La Crypte' : daily ? 'La Crypte · ' + new Date().toISOString().slice(0, 10) : 'Royaume tiré au départ'}</b>
  ${daily ? 'Deck imposé' : `<button id="edit">Deck ${p.slot + 1} · Modifier</button>`}</div>
  ${
    daily
      ? '<p>Même graine pour tous, chevalier et deck initial. +30 XP pour votre première victoire complète du jour (UTC).</p>'
      : free
        ? '<p>Un combat classique. Vous gardez l’expérience, même en cas de défaite.</p>'
        : `<p>${boards
            .filter((b, i) => unlocks[i] <= p.wins)
            .map((b) => b.name)
            .join(
              ' · ',
            )}</p><div class="tabs">${difficulties.map((label, i) => `<button data-mode="${i}" class="${p.difficulty === i ? 'chosen' : ''}">${label}</button>`).join('')}</div>`
  }
  <h3>Archétype</h3><div class="roles">${roles.map(([name, desc], i) => (daily && i ? '' : `<button data-role="${i}" class="${role === i ? 'chosen' : ''}"><b>${name}</b><small>${desc}</small></button>`)).join('')}</div>
  ${active ? '<p class="warning">Partir remplacera la partie en cours.</p>' : ''}
  <button class="primary" id="begin">${free ? 'Entrer dans la Crypte' : 'Partir · 7 étapes'}</button>`,
    )
    listen('#edit', () => collection(null, refresh))
    root.querySelectorAll('[data-mode]').forEach(
      (b) =>
        (b.onclick = () => {
          p.difficulty = +b.dataset.mode
          save()
          refresh()
        }),
    )
    root.querySelectorAll('[data-role]').forEach(
      (b) =>
        (b.onclick = () => {
          p.role = +b.dataset.role
          save()
          refresh()
        }),
    )
    listen('#begin', () => {
      let run = free ? null : expedition(p, daily)
      if (run) run.camp = true
      start(run)
      if (run) camp()
    })
  }
  function camp() {
    const { run } = session()
    const b = boards[run.board],
      step = run.step
    const choices = [
      ['Lame affûtée', '+2 en attaque', 'attack', 2],
      ['Cotte de mailles', '−1 aux attaques adverses', 'armor', 1],
      ['Sceau du sang', 'Volez 2 PV par attaque réussie', 'leech', 2],
      ['Ancre temporelle', '−2 à la malédiction', 'curseResist', 2],
      ['Lentille', '+6 avec Force en attaque', 'crit', 6],
      ['Braise', '+6 aux attaques de feu', 'fire', 6],
    ]
    const rand = rng(run.seed + step * 738)
    const relic = choices[Math.floor(rand() * choices.length)]
    rand() // Preserve event sequence for existing expeditions.
    const encounterChoices = [
      [
        'Le puits du veilleur',
        'Le puits exige 8 PV. Vous recevez une lame de verre (+3 en attaque).',
        'attack',
        3,
      ],
      [
        'Le banquet des ombres',
        'Cédez 8 PV et obtenez un rubis de sang (+3 de vol de vie).',
        'leech',
        3,
      ],
      [
        'Le dernier rempart',
        'Cédez 8 PV et prenez un écu solaire (−2 aux attaques adverses).',
        'armor',
        2,
      ],
    ]
    const event = encounterChoices[Math.floor(rand() * encounterChoices.length)]
    const encounter = step % 2 === 0
    const cost = step === 3 ? 35 : 0
    screen(
      b.name,
      `
  <div class="realm realm${run.board}"><h2>${step + 1} · ${stages[step]}${step === 6 ? ' · ' + bosses[run.board] : ''}</h2><p>${b.desc} ${step === 6 ? talents[run.board][2] : ''}</p></div>
  <div class="path">${stages.map((n, i) => `<span class="${step === i ? 'now' : ''}">${i < step ? '✓' : i + 1}</span>`).join('')}</div>
  <div class="split"><b>${roles[run.role][0]} · ${run.hp} PV · ${run.gold} or</b>${run.day ? 'Défi' : '<button id="tune">Modifier le deck</button>'}</div>
  <p>${run.relics.join(' · ') || 'Aucune amélioration'}</p>
  ${
    encounter
      ? `<p>Les anneaux conservent leurs positions entre les tours. Après chaque victoire, récupérez jusqu’à ${[35, 25, 15][run.difficulty]} PV et 25 or.</p><button id="enter" class="primary">Combattre</button>${step === 2 || step === 4 ? '<button id="elite">Défi élite · +25 % de PV ennemis · 60 or et +2 attaque en cas de victoire</button>' : ''}`
      : `
  <h3>${step === 5 ? event[0] : step === 1 ? 'Le sanctuaire vous offre un don.' : 'Le marchand propose un échange.'}</h3>
  <div class="roles">
  ${step === 5 ? `<button id="bargain" ${run.hp <= 8 ? 'disabled' : ''}><b>Accepter le pacte</b><small>${event[1]}</small></button>` : ''}
  <button id="relic"><b>${relic[0]} ${cost ? '· 35 or' : ''}</b><small>${relic[1]}</small></button>
  <button id="etch" ${run.gold < cost ? 'disabled' : ''}><b>Forge des anneaux ${cost ? '· 35 or' : ''}</b><small>Changer un glyphe, réorganiser ou renforcer un secteur. Vos ennemis en profitent aussi.</small></button>
  <button id="rest"><b>Repos gratuit</b><small>Récupérez jusqu’à 30 PV.</small></button></div>`
  }
  `,
    )
    listen('#tune', () => collection(run, camp))
    listen('#elite', () => {
      run.elite = step
      run.camp = false
      start(run)
    })
    listen('#enter', () => {
      run.camp = false
      start(run)
    })
    function advance() {
      run.step++
      save()
      camp()
    }
    listen('#bargain', () => {
      run.hp -= 8
      run.passives[event[2]] = (run.passives[event[2]] || 0) + event[3]
      run.relics.push(event[0])
      advance()
    })
    listen('#rest', () => {
      run.hp = Math.min(65, run.hp + 30)
      advance()
    })
    listen('#etch', () =>
      forge(
        run,
        p,
        screen,
        camp,
        (entry, name) => {
          run.gold -= cost
          if (entry) run.upgrades.push(entry)
          run.relics.push(name)
          advance()
        },
        cost,
      ),
    )
    listen('#relic', () => {
      run.gold -= cost
      run.passives[relic[2]] = (run.passives[relic[2]] || 0) + relic[3]
      run.relics.push(relic[0])
      advance()
    })
  }
  return { home, camp, packs, brief, campaign }
}
