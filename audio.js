export function audio(opt) {
  let ctx,
    fx,
    air,
    track = new Audio('assets/music.mp3')
  track.loop = true
  function levels() {
    track.volume = opt.music / 100
    if (ctx) {
      fx.gain.value = opt.sound / 100
      air.gain.value = opt.air / 100
    }
  }
  function init() {
    if (ctx) return
    ctx = new AudioContext()
    fx = ctx.createGain()
    air = ctx.createGain()
    fx.connect(ctx.destination)
    air.connect(ctx.destination)
    let buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
      data = buf.getChannelData(0)
    for (let i = 0, v = 0; i < data.length; i++)
      data[i] = v = 0.983 * v + 0.03 * (Math.random() - 0.5)
    let wind = ctx.createBufferSource()
    wind.buffer = buf
    wind.loop = true
    wind.connect(air)
    wind.start()
    levels()
    track.play().catch(() => {})
  }
  document.addEventListener('pointerdown', init, { once: true })
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) {
      track.pause()
      ctx.suspend()
    } else {
      track.play().catch(() => {})
      ctx.resume()
    }
  })
  function note(f, end, d, delay, v = 0.16, type = 'sine') {
    let o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + delay
    o.type = type
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(end, t + d)
    g.gain.setValueAtTime(v, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(g)
    g.connect(fx)
    o.start(t)
    o.stop(t + d)
  }
  function play(id) {
    init()
    if (opt.buzz && id !== 'tap') navigator.vibrate?.(12)
    if (id === 'move') {
      for (let j = 0; j < 5; j++)
        note(1100 + j * 90, 160, 0.052, j * 0.046, 0.11, 'triangle')
      note(240, 60, 0.23, 0.22, 0.35)
      note(2450, 1800, 0.13, 0.23, 0.09)
    } else if (['Victoire', 'Défaite', 'Soin', 'Bouclier'].includes(id)) {
      let f = {
        Victoire: [390, 585, 780, 980],
        Défaite: [260, 195, 130, 65],
        Soin: [660, 880],
        Bouclier: [310, 930],
      }[id]
      f.forEach((v, i) => note(v, v, 0.78, i * 0.12))
    } else if (id === 'tap' || id === 'go')
      note(id === 'tap' ? 720 : 440, 190, 0.23, 0)
    else {
      note(190, 40, 0.35, 0, 0.4, 'triangle')
      note(400 + id.charCodeAt(0) * 8, 75, 0.18, 0, 0.08, 'sawtooth')
    }
  }
  return { levels, play }
}
