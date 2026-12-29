// Locally measured planning only. No identifiers, board positions or network writes.
const key = 'ringfall4.comparison'
export function records() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
export function clearRecords() {
  try {
    localStorage.removeItem(key)
  } catch {}
}
export function tracker(version) {
  let start = 0,
    ms = 0,
    last = null,
    count = 0,
    positions = new Set()
  const pause = () => {
    if (start) ms += performance.now() - start
    start = 0
  }
  function reset() {
    start = 0
    ms = 0
    last = null
    count = 0
    positions.clear()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
    else if (last !== null) start = performance.now()
  })
  return {
    reset,
    observe(choice, preview = false) {
      if (!start && !document.hidden) start = performance.now()
      positions.add(choice)
      if (!preview) {
        if (last !== null && last !== choice) count++
        last = choice
      }
    },
    finish() {
      if (!positions.size) return
      pause()
      const all = records()
      const recent = all[version] || []
      recent.push({ ms: Math.round(ms), changes: count, plans: positions.size })
      all[version] = recent.slice(-50)
      try {
        localStorage.setItem(key, JSON.stringify(all))
      } catch {}
      reset()
    },
  }
}
export function summary() {
  const data = records()
  return [3, 4]
    .map((v) => {
      const rows = data[v] || []
      const avg = (k) =>
        (rows.reduce((n, r) => n + r[k], 0) / rows.length)
          .toFixed(1)
          .replace('.', ',')
      const times = rows.map((r) => r.ms).sort((a, b) => a - b)
      const median =
        (times[Math.floor(times.length / 2)] +
          times[Math.ceil(times.length / 2) - 1]) /
        2000
      return (
        '<p><b>Ringfall ' +
        (v === 3 ? 'III' : 'IV') +
        '</b><br>' +
        (rows.length
          ? rows.length +
            ' tour(s) · ' +
            median.toFixed(1).replace('.', ',') +
            ' s<br>' +
            avg('changes') +
            ' modifications · ' +
            avg('plans') +
            ' plans vus'
          : 'Aucun tour mesuré') +
        '</p>'
      )
    })
    .join('')
}
