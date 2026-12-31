export const tempo94 = (o) => (o.fast ? 'fast' : o.slow94 ? 'slow' : 'normal')
export function actionTime(o, e, kind, quick) {
  if (quick) return 40
  if (o.reduced) return 215
  if (e.paused) return 300
  const strike = kind === 'attack' || e.power != null || e.blast
  const finish =
    e.ultimate != null || (e.target !== e.actor && e.units[e.target]?.hp === 0)
  return {
    fast: [540, 810, 1000],
    normal: [980, 1580, 1930],
    slow: [1400, 2180, 2580],
  }[tempo94(o)][finish ? 2 : strike ? 1 : 0]
}
export const introTime = (o, merge = false) =>
  o.reduced
    ? 0
    : merge
      ? o.fast
        ? 2450
        : o.slow94
          ? 6050
          : 4850
      : o.fast
        ? 960
        : o.slow94
          ? 2950
          : 2320
