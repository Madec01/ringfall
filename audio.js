import { write } from './save.js'
// A single music recording, plus synthesized environment and interaction buses.
export function audio(opt) {
  let ctx,
    fx,
    air,
    noise,
    wind,
    windLevel,
    zone = 0
  let music,
    source,
    loading = false,
    failed = false
  const playing = () => source && ctx.state === 'running' && opt.music > 0
  function controls() {
    for (const button of document.querySelectorAll('.musicToggle')) {
      const active = !!playing()
      button.setAttribute('aria-pressed', String(active))
      button.textContent = failed
        ? 'Réessayer la musique'
        : active
          ? 'Musique'
          : loading
            ? 'Chargement…'
            : 'Musique'
      button.setAttribute(
        'aria-label',
        active ? 'Couper la musique' : 'Lire la musique',
      )
      button.onclick = () => {
        if (playing()) {
          opt.lastMusic = opt.music
          opt.music = 0
        } else if (!opt.music) opt.music = opt.lastMusic || 55
        write('options', opt)
        const slider = document.querySelector('#music')
        if (slider) slider.value = opt.music
        init()
        levels()
      }
    }
  }
  async function soundtrack() {
    if (!ctx || loading || source || !opt.music || document.hidden) return
    loading = true
    failed = false
    controls()
    try {
      const response = await fetch('assets/music.mp3')
      if (!response.ok) throw Error('HTTP ' + response.status)
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
      const player = ctx.createBufferSource()
      player.buffer = buffer
      player.loop = true
      player.connect(music)
      player.start()
      source = player
    } catch (error) {
      failed = true
      console.warn('Lecture musicale impossible', error)
    } finally {
      loading = false
      controls()
    }
  }
  function levels() {
    if (ctx) {
      music.gain.setTargetAtTime(opt.music / 100, ctx.currentTime, 0.025)
      soundtrack()
      fx.gain.setTargetAtTime(opt.sound / 100, ctx.currentTime, 0.018)
      air.gain.setTargetAtTime(opt.air / 100, ctx.currentTime, 0.018)
    }
    controls()
  }
  function realm(index = 0) {
    if (index === zone) return
    zone = index
    if (ctx) atmosphere()
  }
  function atmosphere() {
    const now = ctx.currentTime
    if (wind) {
      windLevel.gain.setTargetAtTime(0.0001, now, 0.16)
      wind.stop(now + 0.9)
    }
    // Shape brown noise into air, coals, surf, blizzard, stellar hum or clockwork.
    const seconds = 12,
      rate = ctx.sampleRate
    const buf = ctx.createBuffer(1, rate * seconds, rate)
    const data = buf.getChannelData(0)
    let brown = 0,
      low = 0,
      rumble = 0
    const decay = [0.982, 0.996, 0.99, 0.965, 0.994, 0.984][zone]
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      const random = Math.random() - 0.5
      brown = decay * brown + 0.026 * random
      low += 0.21 * (brown - low)
      rumble += 0.012 * (low - rumble)
      let value = low
      if (zone === 1)
        value =
          rumble + 0.17 * brown + (Math.random() < 0.0005 ? 0.26 * random : 0)
      if (zone === 2)
        value =
          (brown - 0.7 * rumble) * (0.66 + 0.34 * Math.sin((t * Math.PI) / 3))
      if (zone === 3)
        value =
          (brown - 0.82 * rumble) * (0.85 + 0.5 * Math.cos((t * Math.PI) / 2))
      if (zone === 4)
        value =
          0.48 * rumble +
          0.032 *
            Math.sin(2 * Math.PI * 85 * t + 6 * Math.sin((t * Math.PI) / 6))
      if (zone === 5)
        value = 0.5 * low + 0.19 * random * Math.exp(-170 * (t % 0.75))
      data[i] = value * Math.min(1, t * 16, (seconds - t) * 16)
    }
    wind = ctx.createBufferSource()
    wind.buffer = buf
    wind.loop = true
    windLevel = ctx.createGain()
    windLevel.gain.value = 0.0001
    windLevel.gain.setTargetAtTime(0.85, now, 0.21)
    wind.connect(windLevel).connect(air)
    wind.start()
  }
  function init() {
    if (ctx) {
      wake()
      return
    }
    ctx = new AudioContext()
    music = ctx.createGain()
    music.gain.value = opt.music / 100
    music.connect(ctx.destination)
    ctx.onstatechange = controls
    wake()
    fx = ctx.createGain()
    air = ctx.createGain()
    fx.connect(ctx.destination)
    air.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    atmosphere()
    levels()
  }
  function wake() {
    if (document.hidden) return
    if (ctx.state !== 'running') ctx.resume().catch(controls)
    if (!failed) soundtrack()
  }
  // Touch activation can arrive on release. Keep listening after interruptions.
  for (const name of ['pointerup', 'click', 'keydown']) {
    document.addEventListener(
      name,
      (event) => {
        if (!event.target.closest?.('.musicToggle')) init()
      },
      true,
    )
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend().catch(controls)
    else wake()
  })
  window.addEventListener('online', () => {
    if (failed) soundtrack()
  })
  function tone(f, end, d, delay = 0, v = 0.16, type = 'sine') {
    const g = ctx.createGain(),
      t = ctx.currentTime + delay
    const o =
      type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
    const source = type === 'noise' ? ctx.createBiquadFilter() : o
    if (type === 'noise') {
      o.buffer = noise
      source.type = 'bandpass'
      source.Q.value = 0.84
      o.connect(source)
    } else o.type = type
    source.frequency.setValueAtTime(f, t)
    source.frequency.exponentialRampToValueAtTime(end, t + d)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.006, d / 8))
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    source.connect(g).connect(fx)
    o.start(t)
    o.stop(t + d)
  }
  function play(id, e) {
    init()
    if (opt.buzz && id !== 'tap') navigator.vibrate?.(12)
    if (id === 'assembly') {
      const speed = opt.fast ? 0.5 : 1
      for (let i = 0; i < 3; i++) {
        const end = (0.78 + 0.18 * i) * speed
        tone(155 + 75 * i, 50, end, 0.04, 0.12, 'noise')
        tone(280 - 40 * i, 58, 0.14, end, 0.32)
        tone(1800 + i * 260, 1100, 0.11, end, 0.055)
      }
      return
    }
    if (id === 'move') {
      const base = [1100, 760, 1280, 1820, 1500, 920][zone]
      for (let j = 0; j < 5; j++)
        tone(base + j * 90, 160, 0.052, j * 0.046, 0.1, 'triangle')
      tone(900, 100, 0.32, 0, 0.24, 'noise')
      tone(240, 60, 0.23, 0.22, 0.35)
      tone(2450, 1800, 0.13, 0.23, 0.09)
      return
    }
    if (id === 'tap' || id === 'go' || id === 'card') {
      tone(id === 'tap' ? 720 : 440, 190, 0.23)
      if (id !== 'tap') tone(5400, 120, 0.22, 0, 0.18, 'noise')
      return
    }
    if (id === 'Bouclier') {
      tone(1770, 1610, 0.66, 0, 0.11)
      tone(780, 730, 0.42, 0, 0.13)
      tone(1900, 390, 0.38, 0, 0.37, 'noise')
      return
    }
    if (id === 'Soin' || id === 'Victoire' || id === 'Défaite') {
      const win = id === 'Victoire',
        loss = id === 'Défaite'
      tone(loss ? 144 : win ? 330 : 570, loss ? 38 : win ? 660 : 880, 0.76)
      tone(
        loss ? 125 : win ? 990 : 1450,
        loss ? 42 : win ? 990 : 1630,
        0.8,
        0.09,
        0.09,
      )
      tone(900, 4100, 0.78, 0, 0.15, 'noise')
      return
    }
    if (id === 'Vide') {
      tone(650, 90, 0.48, 0, 0.24, 'noise')
      return
    }
    const weapon = e?.action
    if (weapon === 'Épée') tone(1980, 1440, 0.42, 0, 0.08)
    if (weapon === 'Arc') tone(780, 220, 0.18, 0, 0.16, 'triangle')
    if (weapon === 'Marteau') tone(105, 37, 0.41, 0, 0.38)
    tone(180, 42, 0.29, 0, 0.23, 'triangle')
    switch (id) {
      case 'Feu':
        tone(920, 180, 0.64, 0, 0.62, 'noise')
        for (let j = 0; j < 6; j++)
          tone(4900, 750, 0.042, 0.02 + j * 0.054, 0.28, 'noise')
        break
      case 'Eau':
        tone(400, 3600, 0.52, 0, 0.42, 'noise')
        for (let j = 0; j < 4; j++)
          tone(370 + j * 120, 1520, 0.108, 0.04 * j, 0.076)
        break
      case 'Glace':
        for (let j = 0; j < 5; j++)
          tone(2100 + j * 760, 1850 + j * 760, 0.42, j * 0.027, 0.047)
        break
      case 'Foudre':
        for (let j = 0; j < 4; j++)
          tone(6200, 840, 0.106, j * 0.055, 0.46, 'noise')
        tone(560, 54, 0.36, 0, 0.072, 'sawtooth')
        break
      case 'Terre':
        tone(175, 36, 0.5, 0, 0.21)
        for (let j = 0; j < 6; j++)
          tone(460, 110, 0.125, j * 0.036, 0.5, 'noise')
        break
      default:
        tone(510, 85, 0.55, 0.014, 0.106, 'triangle')
        tone(4200, 82, 0.74, 0, 0.24, 'noise')
    }
  }
  return { levels, play, realm, controls }
}
