export function read(k, initial) {
  try {
    return JSON.parse(localStorage.getItem('ringfall1.' + k)) ?? initial
  } catch {
    return initial
  }
}
export function write(k, v) {
  try {
    localStorage.setItem('ringfall1.' + k, JSON.stringify(v))
  } catch {
    console.warn('Stockage local inaccessible')
  }
}
