// Short face text, in stable card ID order. Full rules stay available on tap.
export const faces = [
  'Brise et bloque le bouclier',
  'Échange avec le voisin ↻',
  '−8 en attaque',
  'Tourne de 2 crans ↻',
  'Tourne de 2 crans ↺',
  'Échange avec le voisin ↺',
  'Échange avec l’opposé',
  'Mouille la cible',
  'Gèle la cible',
  'Purifie et −2 en attaque',
  'Vise et oublie la répétition',
  'Grave Terre sur la cible',
  'Vise et +4 à l’épée',
  'Vise et +5 à l’arc',
  'Vise et +4 au marteau',
  'Mouille et +3 au bouclier',
  'Retire 1 soin',
  'Échange les deux ennemis',
  'Grave Simple sur la cible',
  'Vise et −2 de malédiction',
  'Vise et +3 de protection',
  'Mouille et vous dégèle',
  '1 cran ↻ et +1 protection',
  '1 cran ↺ et +1 attaque',
  'Vole l’action',
  'Vise et vole l’élément',
  'Vole la propriété',
  'Mouille tous et grave Foudre',
  'Gèle les deux ennemis',
  'Tourne de 4 crans',
  'Inverse les deux côtés',
  'Vise et +4 sur cible gelée',
  'Vole le bouclier',
  'Vise et +6 au soin',
  '−1 soin et mouille',
  '+6 protection et Feu adverse',
  'Brise la garde et mouille',
  'Vise et +8 à 25 PV ou moins',
  'Vise et +5 avec Eau',
  'Décale les 3 glyphes ↻',
  'Échange les cases 2 et 6',
  'Échange les cases 8 et 4',
  'Annule l’action par le Vide',
  'Vise et grave Zone',
  'Gèle, vise et crée Marteau',
  'Vise et grave Feu + Double',
  '3 crans ↻ sans répétition',
  '−6 malédiction et gel',
  '+4 garde et −5 attaque',
  'Vise et crée Épée + Percée',
  '3 crans ↺ et purifie',
  'Vole 1 soin et gèle',
  'Vise et grave Ombre + Drain',
  'Mouille, vise et +5 Foudre',
  '1 cran ↻ puis retour',
  'Vole les 3 glyphes',
  '+12 garde et brise la sienne',
  'Mouille tous, Foudre + Zone',
  'Épée de Feu double sans malus',
  'Gèle tous et grave Vide',
  'Échange à 2 crans ↻',
  'Échange à 2 crans ↺',
  'Échange les cases 8 et 1',
  'Échange les cases 2 et 1',
  'Décale les 3 glyphes ↺',
  'Feu adverse et −4 attaque',
  'Vise et grave Terre',
  'Vise et grave Foudre',
  'Vise, purifie et grave Eau',
  'Ombre adverse et Percée',
  'Vise et grave Arc',
  'Vise et grave Feu',
  'Vise et grave Glace',
  'Bouclier et −1 attaque',
  'Crée Soin et retire 1 dose',
  'Vise et +3 contre garde',
  '−2 attaque aux deux ennemis',
  'Vise et +5 avec Terre',
  'Vise et +4 avec Drain',
  'Efface vos 2 répétitions',
  'Vise et −3 en attaque',
  'Vise et grave Écho',
  'Mouille et +2 avec Simple',
  'Vise et +4 avec Percée',
  'Crée Drain et −4 attaque',
  'Vise, purifie et +5 garde',
  'Échange les 2 diagonales',
  'Inverse les axes en croix',
  '2 crans ↻ et échange les ennemis',
  '2 crans ↺ et échange opposé',
  'Bouclier de Terre et vise',
  'Vise et +7 sans soin',
  'Force Soin et retire 1 dose',
  'Crée Arc et −5 attaque',
  'Gèle et mouille',
  '−5 attaque et grave Simple',
  'Vise et +6 sur cible mouillée',
  'Vise et +7 à mi-vie',
  'Vise et +3 sans répétition',
  '−4 malédiction −3 attaque',
  'Mouille tous et −4 attaque',
  'Décale les 3 puis 1 cran ↻',
  'Vise et grave Ombre double',
  'Vise et grave Arc + Foudre',
  'Vise, +5 force et +4 garde',
  'Vole la garde et gèle',
  '4 crans puis effet miroir',
  'Vole 1 dose et crée Soin',
  'Vise, brise la garde et +5',
  'Arc de zone sans répétition',
  'Écho, gel et +4 attaque',
  '−5 aux deux et retire 1 soin',
  'Vole la garde −5 malédiction',
  'Brise la garde, Eau + Zone',
  'Arc électrique double sur eau',
  'Marteau de zone et gel',
  'Échange, 1 ↻ et +10 garde',
  '−9 malédiction gel, +6 garde',
  '−8 aux deux, brise et Drain',
  'Zone et +10 à 25 PV ou moins',
]
export function bindDrop(el, { locate, preview, finish }) {
  let drag,
    ignore = false
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    ignore = false
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8)
      return
    drag.on = ignore = true
    el.classList.add('lifted')
    const spot = locate(e)
    if (spot !== drag.spot) {
      drag.spot = spot
      preview(spot)
    }
    const ghost = document.querySelector('#heldCard')
    if (ghost)
      ghost.style.transform =
        'translate(' + e.clientX + 'px,' + e.clientY + 'px)'
  }
  el.onpointerup =
    el.onlostpointercapture =
    el.onpointercancel =
      (e) => {
        if (!drag || drag.id !== e.pointerId) return
        const active = drag.on
        drag = null
        if (!active) return
        el.classList.remove('lifted')
        finish(e.type === 'pointerup' ? locate(e) : -1)
      }
  el.addEventListener(
    'click',
    (e) => {
      if (ignore && e.detail) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    },
    true,
  )
}
