import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: [
    '--enable-unsafe-swiftshader',
    '--autoplay-policy=user-gesture-required',
  ],
})
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  // Measure the long looping track downstream of its gain, excluding sound effects.
  await p.addInitScript(() => {
    const gainConnect = GainNode.prototype.connect
    GainNode.prototype.connect = function (node, ...args) {
      if (node === this.context.destination && !window.master)
        window.master = this
      return gainConnect.call(this, node, ...args)
    }
    const connect = AudioBufferSourceNode.prototype.connect
    AudioBufferSourceNode.prototype.connect = function (node, ...args) {
      if (this.loop && this.buffer.duration > 60) {
        const meter = this.context.createAnalyser()
        window.master.connect(meter)
        if (this.buffer.duration < 74) window.duelBus = node
        const buffer = new Float32Array(meter.fftSize)
        window.peak = () => {
          meter.getFloatTimeDomainData(buffer)
          return Math.max(...buffer)
        }
        window.context = this.context
      }
      return connect.call(this, node, ...args)
    }
  })
  await p.goto(process.env.URL || 'http://localhost:3000/')
  const toggle = '.home .musicToggle'
  const signal = async () => {
    await p.waitForFunction(() => window.peak?.() > 0.005)
    console.log('music peak', await p.evaluate(() => peak()))
  }
  await p.waitForSelector('#campaign')
  await p.tap(toggle)
  await signal()
  await p.tap(toggle)
  await p.waitForFunction(() => peak() < 0.00001)
  await p.tap(toggle)
  await signal()
  await p.evaluate(() => context.suspend())
  await p.tap('#prefs')
  await p.waitForFunction(() => context.state === 'running')
  await signal()
  console.log(await p.innerText('#appOptions h3'))
  await p.tap('#close')
  await p.waitForFunction(
    () => navigator.serviceWorker.controller?.state === 'activated',
    {},
    { timeout: 65000 },
  )
  await p.tap('#free')
  await p.tap('#begin')
  await p.tap('#skip')
  await p.waitForFunction(() => window.duelBus?.gain.value > 0.5)
  console.log('Duel playback OK')
  await p.tap('#prev')
  const saved = await p.evaluate(() => localStorage.getItem('ringfall1.state'))
  await p.context().setOffline(true)
  await p.reload()
  await p.waitForSelector('#resume')
  assert(await p.isHidden('main'))
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + '/menu311.png' })
  await p.tap('#resume')
  await signal()
  assert.equal(
    await p.evaluate(() => localStorage.getItem('ringfall1.state')),
    saved,
  )
  assert(await p.isVisible('#settings'))
  assert.deepEqual(errors, [])
  console.log('menu, silence, reprise audio, partie hors ligne OK')
} finally {
  await browser.close()
}
