export const realms10 = [
  ['Marches de Cendre', 'home cache raven bard cart healer mill'],
  ['Forges du Couchant', 'mine fire ore east'],
  ['Temple englouti', 'jetty boat bell deer nave'],
  ['Sanctuaire gelé', 'ice white wind spire exile'],
  ['Observatoire des absents', 'arches ash sisters marsh'],
  ['Horlogerie interdite', 'king tomb south stakes glass'],
]

export function territory(w, c) {
  let d = Infinity,
    index = 0
  for (const x of w.cells) {
    if (!x.site) continue
    const q = x.q - c.q,
      r = x.r - c.r,
      n = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
    if (n < d) {
      d = n
      index = realms10.findIndex(([, keys]) =>
        keys.split(' ').includes(x.site.key),
      )
    }
  }
  return Math.max(0, index)
}
