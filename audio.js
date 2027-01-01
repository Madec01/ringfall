import { tension, strike, secondAct } from './v4/acoustics.js'
import { write } from './save.js'
// A shared score bus keeps the volume independent from Foley and room tone.
export function audio(opt, prefix = '') {
  let ctx,
    fx,
    air,
    bank,
    wind,
    theme,
    duelMix,
    phaseMix,
    phaseTrack,
    finale = false,
    menuMix,
    filter,
    bass,
    duck,
    intensity = 0,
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
  async function decode(file) {
    const response = await fetch(prefix + file)
    if (!response.ok) throw Error('HTTP ' + response.status)
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  function loop(buffer, bus) {
    const player = ctx.createBufferSource()
    player.buffer = buffer
    player.loop = true
    player.connect(bus)
    player.start()
    return player
  }
  let opening = false
  let location = 'menu',
    battle = 'duel'
  function place(id) {
    if (location === id) return
    if (id === 'fight') battle = battle === 'duel' ? 'battle' : 'duel'
    location = id
    arrange()
    soundtrack()
  }
  function wanted() {
    if (intensity) return battle
    if (location === 'depths' || location === 'studio') return 'depths'
    return location === 'overland' ? 'travel' : ''
  }
  // Fade out and release the old location, including its decoded PCM.
  function retire() {
    if (!theme) return
    const { bus, player } = theme
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.14)
    player.stop(ctx.currentTime + 0.85)
    player.onended = () => bus.disconnect()
    theme = null
  }
  function arrange() {
    if (!ctx || opening) return
    const t = ctx.currentTime
    if (theme && theme.name !== wanted()) retire()
    const combat = theme && intensity > 0
    const second = combat && finale && phaseTrack
    phaseMix.gain.setTargetAtTime(second ? 1 : 0, t, second ? 0.31 : 0.22)
    menuMix.gain.setTargetAtTime(theme ? 0 : 1, t, theme ? 0.24 : 0.52)
    theme?.bus.gain.setTargetAtTime(1, t, 0.28)
    duelMix.gain.setTargetAtTime(
      combat && !second ? [0, 0.69, 0.83, 0.97, 1.07][intensity] : 0,
      t,
      combat ? 0.36 : 0.5,
    )
    bass.gain.setTargetAtTime([-1, -1.5, 0, 1.2, 2.4][intensity], t, 0.4)
    filter.frequency.setTargetAtTime(
      [950, 2400, 4600, 8700, 15500][intensity],
      t,
      0.22,
    )
  }
  function score(state, resolving = false) {
    const level = tension(state, resolving)
    const next = secondAct(state)
    if (level === intensity && next === finale) return
    finale = next
    intensity = level
    arrange()
    soundtrack()
  }
  async function soundtrack() {
    if (!ctx || loading || !opt.music || document.hidden || opening) return
    if (
      source &&
      (!wanted() || theme?.name === wanted()) &&
      (!finale || phaseTrack)
    )
      return
    loading = true
    failed = false
    controls()
    try {
      if (!source) source = loop(await decode('assets/music.mp3'), menuMix)
      const name = wanted()
      if (name && theme?.name !== name) {
        const buf = await decode('assets/' + name + '.mp3')
        if (name !== wanted() || opening) return
        retire()
        const bus = ctx.createGain()
        bus.gain.value = 0
        bus.connect(intensity ? duelMix : music)
        theme = { name, bus, player: loop(buf, bus) }
      }
      arrange()
      if (finale && !phaseTrack) {
        phaseTrack = loop(await decode('assets/scission.mp3'), phaseMix)
        arrange()
      }
    } catch (error) {
      failed = true
      console.warn('Lecture musicale impossible', error)
    } finally {
      loading = false
      controls()
      if (!failed) soundtrack()
    }
  }
  const clips = new Map()
  let lastVoice = -Infinity
  async function cue(id) {
    const speech = ['merchant', 'traveller', 'maelle'].includes(id)
    if (!ctx || !opt.sound || document.hidden) return
    if (speech && (opt.quietVoices || ctx.currentTime - lastVoice < 6)) return
    if (speech) lastVoice = ctx.currentTime
    const file = id === 'maelle' ? 'maelle' : speech ? 'voices' : 'foley'
    const when = ctx.currentTime
    try {
      if (!clips.has(file))
        clips.set(file, decode('assets/' + file + '-86.mp3'))
      const buffer = await clips.get(file)
      if (
        document.hidden ||
        ctx.currentTime - when > 0.7 ||
        (speech && opt.quietVoices)
      )
        return
      const [start, duration] = {
        maelle: [0, 1.8],
        map: [0.24, 0.82],
        blade: [3.29, 0.89],
        merchant: [5.05, 1.14],
        traveller: [0, 0.8],
      }[id]
      const voice = ctx.createBufferSource()
      voice.buffer = buffer
      voice.connect(fx)
      voice.start(0, start, duration)
    } catch {
      clips.delete(file)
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
    zone = index
    if (wind)
      wind.playbackRate.setTargetAtTime(
        [1, 0.78, 0.9, 1.1, 0.72, 1.18][zone],
        ctx.currentTime,
        0.4,
      )
  }
  function ambience() {
    decode('assets/foley.mp3')
      .then((buffer) => (bank = buffer))
      .catch(console.warn)
    decode('assets/vault.mp3')
      .then((buffer) => {
        wind = loop(buffer, air)
        realm(zone)
      })
      .catch(console.warn)
  }
  function init() {
    if (ctx) {
      wake()
      return
    }
    ctx = new AudioContext()
    music = ctx.createGain()
    music.gain.value = opt.music / 100
    const master = ctx.createDynamicsCompressor()
    master.threshold.value = -6
    master.knee.value = 6
    master.ratio.value = 8
    master.attack.value = 0.003
    master.release.value = 0.14
    master.connect(ctx.destination)
    duck = ctx.createGain()
    music.connect(duck).connect(master)
    menuMix = ctx.createGain()
    menuMix.connect(music)
    filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.45
    phaseMix = ctx.createGain()
    phaseMix.gain.value = 0
    phaseMix.connect(filter)
    duelMix = ctx.createGain()
    duelMix.gain.value = 0
    bass = ctx.createBiquadFilter()
    bass.type = 'lowshelf'
    bass.frequency.value = 185
    duelMix.connect(filter).connect(bass).connect(music)
    ctx.onstatechange = controls
    wake()
    fx = ctx.createGain()
    air = ctx.createGain()
    fx.connect(master)
    air.connect(master)
    // Two short, damped reflections, no feedback loop or generated noise.
    const wall = ctx.createBiquadFilter()
    wall.frequency.value = 3100
    wall.Q.value = 0.4
    fx.connect(wall)
    for (const [seconds, level] of [
      [0.039, 0.137],
      [0.084, 0.078],
    ]) {
      const echo = ctx.createDelay(0.1)
      echo.delayTime.value = seconds
      const amount = ctx.createGain()
      amount.gain.value = level
      wall.connect(echo).connect(amount).connect(master)
    }
    ambience()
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
  // One decoded sample bank. Fade tails before the next recorded transient.
  function hit(offset, duration, volume = 1, rate = 1, delay = 0) {
    if (!bank || !opt.sound || document.hidden) return
    const voice = ctx.createBufferSource(),
      gain = ctx.createGain()
    voice.buffer = bank
    const speed = rate * (0.968 + Math.random() * 0.064)
    voice.playbackRate.value = speed
    const t = ctx.currentTime + delay,
      end = t + duration / speed
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume, t + 0.004)
    gain.gain.setValueAtTime(volume, t + (end - t) * 0.62)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    voice.connect(gain).connect(fx)
    voice.start(t, offset, duration)
    voice.stop(end + 0.01)
  }
  function impact(s, e, card, duration) {
    init()
    if (document.hidden) return
    if (opt.buzz && duration > 100 && !e.paused)
      navigator.vibrate?.(e.label.includes('Faiblesse') ? 23 : 9)
    if (!opt.sound || !bank) return
    if (!e.paused && duration > 100) {
      const t = ctx.currentTime
      duck.gain.cancelScheduledValues(t)
      duck.gain.setTargetAtTime(0.77, t, 0.016)
      duck.gain.setTargetAtTime(1, t + 0.14, 0.12)
    }
    strike(hit, s, e, card, duration)
  }
  function play(id, e) {
    init()
    if (opt.buzz && id !== 'tap') navigator.vibrate?.(12)
    if (id === 'assembly') {
      const rate = opt.fast ? 2 : 1
      hit(19.45, 1.6, 0.68, rate)
      for (let i = 0; i < 3; i++)
        hit(4.23, 0.35, 0.82, 1 + i * 0.11, (0.74 + i * 0.18) / rate)
      return
    }
    if (id === 'move') {
      hit(19.48, 0.65, 0.6, 1.55)
      hit(3.66, 0.47, 0.54, [1, 0.84, 1.04, 1.16, 0.91, 1.09][zone], 0.18)
      return
    }
    if (id === 'card') {
      hit(0.7, 0.74, 1.4, 1.28)
      hit(8.27, 0.46, 1.5, 0.9, 0.09)
      return
    }
    if (id === 'tap') {
      hit(4.24, 0.32, 0.5, 1.23)
      return
    }
    if (id === 'go') {
      hit(20.13, 0.77, 0.84, 0.9)
      return
    }
    if (id === 'Défaite') {
      hit(14.765, 1.1, 0.51, 0.51)
      hit(21.15, 2.25, 0.78, 0.74, 0.1)
      return
    }
    if (id === 'Soin' || id === 'Victoire') {
      hit(10.31, 2.6, 0.94, 0.85)
      if (id === 'Victoire') {
        hit(16.34, 0.98, 0.46, 0.95)
        hit(19.84, 0.43, 0.48, 0.86, 0.032)
        hit(10.31, 2.5, 0.7, 1.27, 0.28)
        hit(10.31, 2.5, 0.66, 1.7, 0.53)
      }
      return
    }
    if (id === 'Vide') {
      hit(7.4, 0.87, 1.1, 0.8)
      return
    }
    if (id === 'Bouclier') {
      hit(14.74, 1.36, 0.42, 0.71)
      hit(20.1, 0.72, 0.75, 1.2)
      return
    }
    if (e?.action === 'Épée')
      hit(Math.random() < 0.5 ? 13 : 16.31, 1.38, 0.55, 0.88)
    if (e?.action === 'Arc') hit(0.55, 0.89, 1.17, 1.42)
    if (id === 'Glace' || id === 'Foudre')
      hit(10.34, 1.2, 0.53, id === 'Glace' ? 1.68 : 1.28)
    const heavy = e?.action === 'Marteau' || id === 'Terre'
    hit(
      heavy ? 21.02 : 20.13,
      heavy ? 1.5 : 0.66,
      0.84,
      id === 'Ombre' ? 0.58 : heavy ? 0.78 : 1.16,
    )
    if (id === 'Feu' || id === 'Eau')
      hit(22.02, 1.22, 0.6, id === 'Feu' ? 1.5 : 0.84)
  }
  function accent(kind, label) {
    if (kind === 'split') {
      hit(4.255, 0.4, 0.6, 0.75)
      hit(3.708, 0.31, 0.54, 1.34, 0.08)
      hit(21.167, 0.72, 0.92, 0.72, 0.16)
      hit(14.767, 0.87, 0.41, 0.83, 0.26)
      return
    }
    const tones = {
      fracture: [19.5, 1.43, 1.7],
      invert: [3.65, 0.86, 0.75],
      lock: [20.11, 0.8, 1.38],
      overload: [13, 1.5, 0.58],
      eclipse: [21.1, 1.55, 0.61],
      mutation: [8.25, 0.84, 0.79],
      align: [10.3, 1.8, 1.26],
      resonate: [16.31, 1.45, 0.84],
      swap: [0.5, 0.85, 1.3],
      phase: [21, 1.6, 0.64],
    }
    const [offset, length, rate] =
      tones[kind] ||
      (/fracture|Fracasse/.test(label)
        ? [21.05, 0.95, 1.22]
        : /Parade|riposte/.test(label)
          ? [14.76, 0.94, 0.75]
          : [10.34, 1.32, 1.55])
    hit(offset, length, 0.58, rate)
    if (kind === 'align' || kind === 'resonate' || kind === 'invert')
      hit(offset, length, 0.34, rate * 1.35, 0.14)
  }
  // Keep the orchestral recording in stereo. The lock follows the video clock.
  let lock
  function film(video) {
    init()
    const src = ctx.createMediaElementSource(video)
    src.connect(music)
    let voice,
      active = false
    const stop = () => {
      active = false
      voice?.stop()
      voice?.disconnect()
      voice = null
    }
    const sync = () => {
      if (
        !active ||
        !lock ||
        video.paused ||
        video.currentTime >= lock.duration ||
        voice
      )
        return
      voice = ctx.createBufferSource()
      voice.buffer = lock
      voice.playbackRate.value = video.playbackRate
      voice.connect(fx)
      voice.start(0, video.currentTime)
    }
    const start = () => {
      retire()
      opening = active = true
      for (const bus of [menuMix, duelMix, phaseMix]) {
        bus.gain.cancelScheduledValues(ctx.currentTime)
        bus.gain.setTargetAtTime(0, ctx.currentTime, 0.06)
      }
      sync()
    }
    if (!lock && opt.sound)
      decode('assets/seal-lock.mp3')
        .then((buffer) => {
          lock = buffer
          sync()
        })
        .catch(console.warn)
    video.addEventListener('playing', start)
    video.addEventListener('waiting', stop)
    return () => {
      video.removeEventListener('playing', start)
      video.removeEventListener('waiting', stop)
      stop()
      src.disconnect()
      opening = false
      arrange()
    }
  }
  function prelude() {
    if (!window.AudioContext) return
    location = 'studio'
    init()
    const chime = () => {
      if (ctx.state !== 'running') return
      ctx.removeEventListener('statechange', chime)
      if (location !== 'studio') return
      cue('map')
      setTimeout(() => {
        if (location !== 'studio') return
        hit(19.45, 1.52, 0.55, 0.88)
        hit(4.23, 0.35, 0.72, 1.1, 0.42)
      }, 790)
    }
    ctx.addEventListener('statechange', chime)
    chime()
  }
  return {
    prelude,
    place,
    cue,
    film,
    levels,
    play,
    realm,
    controls,
    score,
    accent,
    impact,
  }
}
