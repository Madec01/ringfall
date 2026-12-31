import { modal } from './cards.js'
import {
  available,
  proofs,
  witnesses,
  count10,
  rescue,
  stories,
  pursuit,
  chapters,
  optionsFor,
} from './saga10.js'
import { realms10 } from './territory10.js'
import { remaining, supplies } from './travel76.js'
import { closeLife } from './memory99.js'

export const plate = (i, subtitle) =>
  `<div class="plate10" style="--column:${i % 2};--row:${Math.floor(i / 2)}"><span>${subtitle || realms10[i][0]}</span></div>`
const index = {
  raven: 0,
  tomb: 0,
  mine: 1,
  bell: 2,
  ice: 3,
  arches: 4,
  king: 5,
}
export function page10(key) {
  const [title, body] = chapters[key]
  return plate(index[key], title) + '<p>' + body + '</p>'
}
export function evidence(w) {
  const b = w.saga.wins,
    a = w.saga.choices
  return (
    '<div class="proof10">' +
    proofs(w)
      .map(
        (ok, i) =>
          '<b class="' +
          (ok ? 'lit10' : '') +
          '">' +
          (ok ? '◆' : '◇') +
          ' ' +
          ['Témoin', 'Contrat', 'Passage'][i] +
          '</b>',
      )
      .join('') +
    '</div>' +
    '<details class="need10" ' +
    (b.king ? 'open' : '') +
    '><summary>Les deux arbres · ' +
    count10(witnesses(w)) +
    '/2 témoignages</summary>' +
    '<p>Pour sauver Lise et la ville, ouvrez la vanne et rassemblez deux témoignages différents avant Janus.</p>' +
    [
      'Familles · Nef ou les deux voies du Contrat',
      'Novice · Autel des vents',
      'Libraire · Les trois sœurs',
      'Vanne · Guet du sud',
    ]
      .map(
        (t, i) =>
          '<div>' +
          ([...witnesses(w), a.south === 1][i]
            ? '✓ '
            : ['', a.wind === 2, a.sisters === 2, a.south === 2][i]
              ? '× '
              : '◇ ') +
          t +
          '</div>',
      )
      .join('') +
    '</details>'
  )
}
export function journal10(w) {
  const { wins: b, choices: a } = w.saga
  const goal = (key, label, info = '') =>
    '<button data-goal="' +
    w.cells.find((c) => c.site?.key === key).id +
    '">' +
    label +
    '<small>' +
    info +
    '</small></button>'
  const main = pursuit(w)
  const last = Object.keys(b).at(-1)
  return (
    plate(index[last] ?? 0, 'La piste de Lise') +
    evidence(w) +
    main.map(([key, title, desc]) => goal(key, title, desc + ' ›')).join('') +
    (b.mine !== b.bell && (b.mine || b.bell)
      ? goal(
          b.mine ? 'bell' : 'mine',
          'Compléter le Contrat',
          'Témoignage du Temple · 2 cuivre · 4 or',
        )
      : '') +
    (b.king
      ? '<p>La porte reste ouverte. Terminez les préparatifs de la digue avant le duel.</p>'
      : '') +
    '<details class="need10"><summary>Pages retrouvées · ' +
    Object.keys(b).length +
    '</summary>' +
    Object.keys(b)
      .map((key) => page10(key))
      .join('') +
    '</details>' +
    '<h3>Les habitants · ' +
    Object.keys(a).length +
    '/' +
    stories.length +
    '</h3>' +
    realms10
      .map(([title], i) => {
        const entries = stories.filter((r) => r[1] === i)
        return (
          '<details class="need10"><summary>' +
          title +
          ' · ' +
          entries.filter((r) => a[r[0]]).length +
          '/' +
          entries.length +
          '</summary>' +
          entries
            .map((r) => {
              const k = r[0]
              if (a[k])
                return (
                  '<p>✓ ' +
                  r[3] +
                  '<br>' +
                  r[a[k] + 4].slice(0, 2).join(' · ') +
                  '</p>'
                )
              return available(w, k)
                ? goal(
                    k,
                    r[3],
                    r[2] +
                      ' · ' +
                      w.cells.find((c) => c.site?.key === k).site.name,
                  )
                : '<p>' +
                    (i === 5
                      ? 'Réunir les trois preuves'
                      : 'Libérer la Tour du Corbeau') +
                    '</p>'
            })
            .join('') +
          '</details>'
        )
      })
      .join('') +
    '<h3>Journal de route</h3>'
  )
}
export function dialogue10(w, choose, back) {
  const r = available(w, w.cells[w.pos].site.key)
  if (!r) return
  function show(n) {
    const opts = optionsFor(w, r)
    const box = modal(
      '',
      plate(r[1], r[2]) +
        '<h2>' +
        r[3] +
        '</h2><p>' +
        r[4] +
        '</p><small>' +
        w.gold +
        ' or · ' +
        w.k97.copper +
        ' cuivre · ' +
        supplies(w) +
        ' provisions · ' +
        remaining(w) +
        ' h</small>' +
        opts
          .filter((o) => !n || n === o.n)
          .map(
            (o) =>
              '<button data-choice="' +
              o.n +
              '" ' +
              (n ? 'class="primary" ' : '') +
              (o.disabled ? 'disabled' : '') +
              '>' +
              (n ? 'Confirmer · ' : '') +
              o.label +
              '<small>' +
              o.desc +
              '</small></button>',
          )
          .join('') +
        '<button id="leave10">' +
        (n ? 'Revoir les choix' : 'Décider plus tard') +
        '</button>',
      'ashSheet book10',
    )
    box
      .querySelectorAll('[data-choice]')
      .forEach(
        (b) => (b.onclick = () => (n ? choose(n) : show(+b.dataset.choice))),
      )
    box.querySelector('#leave10').onclick = () => (n ? show() : back())
  }
  show()
}
const ends = [
  [
    'La chambre retrouvée',
    'Donner ta place à Lise',
    'Tu abandonnes ton nom. La ville recommencera cette nuit.',
    'Lise ouvre la porte de Brumelande. Elle trouve deux bols. Elle en remplit un, puis l’autre. Elle reste à table jusqu’à ce que la soupe soit froide. Au loin, les mêmes douze coups recommencent.',
    'Les deux pépins',
  ],
  [
    'Le matin véritable',
    'Briser le Cadran',
    'La crue revient. Lise disparaît avec la roue.',
    'Le premier bruit du matin est celui d’une chaise qui tombe. Puis la rivière entre dans les maisons. Sur chaque porte, les lettres reviennent une à une. Il manque un seul nom. Tu le traces au charbon sur ta propre porte.',
    'La digue',
  ],
  [
    'Les deux arbres',
    'Présenter les témoignages',
    'Janus tient les chaînes. Lise détourne la crue.',
    'Janus lit chaque nom à voix haute. Pour la première fois il tourne le dos au Cadran et empoigne les chaînes. Lise ouvre la vanne. Des mois plus tard, une lettre arrive de la rive neuve. « Le mien a trois feuilles. Et le tien ? »',
    'Le passeur d’aube',
  ],
]
export function decide10(w, p, n) {
  if (
    !w.saga?.pending ||
    w.saga.ending != null ||
    w.k97.receipt ||
    !Number.isInteger(n) ||
    !ends[n] ||
    (n === 2 && !rescue(w))
  )
    return false
  const a = w.saga.choices
  const safe = [
    a.jetty === 1 && 'le port',
    a.spire === 1 && 'le col',
    a.ash === 1 && 'le jardin',
    a.glass === 1 && 'les quais',
    a.east === 1 && 'les Forges',
  ].filter(Boolean)
  w.saga.ending = n
  w.saga.epilogue = [
    ends[n][3],
    n === 1
      ? safe.length
        ? 'Les abris ont tenu pour ' + safe.join(', ') + '.'
        : 'Les habitants quittent la ville sur les toits arrachés par le courant.'
      : n === 2
        ? 'À Rochebrune, les bateliers montent un bac entre les deux vergers.'
        : 'La même pluie frappe les volets de Rochebrune.',
    a.glass === 1 ? 'Milo a noué ton fil à son cerf-volant.' : '',
    w.company90?.maelle
      ? 'Maëlle garde la liste des familles dans la doublure de son manteau.'
      : '',
    w.company90?.ysee ? 'Ysée reporte les maisons oubliées sur sa carte.' : '',
    w.nox ? 'Nox fait de la prison un dispensaire.' : '',
  ].filter(Boolean)
  w.k97.finished = true
  const reward = closeLife(w, p, 'Victoire')
  p.lives99[w.k97.receipt].finale = {
    title: ends[n][0],
    text: w.saga.epilogue,
    mark: ends[n][4],
    choices: a,
  }
  w.saga.reward = reward
  return true
}
export function finale10(w, p, save, leave) {
  const story = w.saga
  function show(n) {
    const done = story.ending != null
    const html = done
      ? plate(5, ends[story.ending][0]) +
        story.epilogue.map((t) => '<p>' + t + '</p>').join('') +
        '<h3>Sceau du registre · ' +
        ends[story.ending][4] +
        '</h3><p>' +
        story.reward +
        '</p><button class="primary" id="toMap">Retour au menu</button>'
      : plate(5, 'Ce que l’eau emporte') +
        '<p>Janus retire son masque. « Je peux rendre son nom à ta sœur. Donne-moi le tien. »</p><p>Lise ouvre la paume. Deux pépins et une clé. « Regarde dehors. Ils ont construit des radeaux. »</p>' +
        ends
          .map((e, i) =>
            n != null && i !== n
              ? ''
              : '<button data-end="' +
                i +
                '" ' +
                (i === 2 && !rescue(w) ? 'disabled' : '') +
                '>' +
                (n != null ? 'Confirmer · ' : '') +
                e[1] +
                '<small>' +
                e[2] +
                '</small></button>',
          )
          .join('') +
        (n != null
          ? '<button id="again10">Revoir les choix</button>'
          : evidence(w))
    const d = modal('', html, 'ashSheet book10')
    d.querySelectorAll('[data-end]').forEach(
      (b) =>
        (b.onclick = () => {
          if (n == null) return show(+b.dataset.end)
          if (decide10(w, p, n)) {
            save()
            show()
          }
        }),
    )
    if (done)
      d.querySelector('#toMap').onclick = () => {
        d.close()
        leave()
      }
    if (n != null) d.querySelector('#again10').onclick = () => show()
  }
  show()
}
