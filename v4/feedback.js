// Les deux visages d’un boss partagent la même vie. Un seul nombre par perte.
export function changes(s, previous, e) {
  const result = []
  e.units.forEach((unit, i) => {
    const before = previous[i]
    const hp = unit.hp - before.hp
    const guard = unit.shield - before.shield
    if (!hp && !guard) return
    if (s.encounter === 3 && i && hp && i !== (e.target || e.actor)) return
    const gain = hp > 0
    const block = !hp && guard < 0 && e.actor !== i && before.hp
    if (!hp && guard < 0 && !block) return
    result.push({
      slot: before.slot,
      kind: hp ? (gain ? 'heal' : 'damage') : 'guard',
      label: hp
        ? (gain ? '+' : '−') + Math.abs(hp)
        : block
          ? 'Paré'
          : '◈ +' + guard,
    })
  })
  return result
}
export function hitNumbers(root, view, changes, ms) {
  for (const { slot, kind, label } of changes) {
    const at = view.seat(slot),
      el = document.createElement('span')
    el.className = 'hitNumber ' + kind
    el.textContent = label
    el.style.left = 'clamp(35px,' + at.x + 'px,100% - 35px)'
    el.style.top = Math.max(42, at.y - 28) + 'px'
    root.append(el)
    const anim = el.animate(
      [
        { opacity: 0, transform: 'translate(-50%,0) scale(.8)' },
        {
          opacity: 1,
          transform: 'translate(-50%,-34%) scale(1.13)',
          offset: 0.19,
        },
        { opacity: 1, transform: 'translate(-50%,-59%)', offset: 0.7 },
        { opacity: 0, transform: 'translate(-50%,-92%)' },
      ],
      { duration: ms, easing: 'ease-out' },
    )
    anim.finished.then(
      () => el.remove(),
      () => el.remove(),
    )
  }
}
