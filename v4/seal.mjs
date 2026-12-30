import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = Number(process.env.WIDTH || 393)
  const page = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 412 ? 915 : 852,
    },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  const tap = (q) => page.tap(q)
  const snap = async (n) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + '/' + n + width + '.png',
      })
  }
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  await page.goto(process.env.URL || 'http://localhost:3198/')
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  const first = await read()
  await tap('#labMenu')
  await tap('[data-tool=draw]')
  await snap('poster')
  await tap('#pOpen')
  const to = async (t) =>
    page.waitForFunction(
      (x) => document.querySelector('.sealFilm video')?.currentTime >= x,
      t,
      { timeout: 14500 },
    )
  await to(0.35)
  await snap('start')
  await to(3.75)
  await snap('light')
  await to(5.36)
  await snap('fan')
  await to(6.7)
  console.log(
    'Lecture vidéo',
    await page.locator('.sealFilm video').evaluate((v) => {
      const { totalVideoFrames, droppedVideoFrames } =
        v.getVideoPlaybackQuality()
      return { duration: v.duration, totalVideoFrames, droppedVideoFrames }
    }),
  )
  await snap('cards')
  const titles = await page.locator('.sealDraw b').allTextContents()
  assert.equal(titles.length, 3)
  assert.ok(
    await page.evaluate(() =>
      [...document.querySelectorAll('.sealFilm button,.sealDraw>div')].every(
        (el) => {
          const r = el.getBoundingClientRect()
          return (
            r.left >= 0 &&
            r.right <= innerWidth + 1 &&
            r.bottom <= innerHeight + 1
          )
        },
      ),
    ),
  )
  await page.waitForSelector('#pCollect')
  const drawn = () => page.locator('.pLoot .pMini b').allTextContents()
  assert.deepEqual(await drawn(), titles)
  await page.waitForTimeout(650)
  await snap('loot')
  await tap('#pCollect')
  await tap('#pLast')
  await to(0.12)
  await tap('.sealFilm button')
  assert.deepEqual(await drawn(), titles)
  await tap('#pBack')
  await tap('#leaveLab')
  assert.deepEqual(await read(), first)
  console.log('Aperçu, remise, relecture et sortie du laboratoire', titles)
  await page.context().setOffline(true)
  await page.reload()
  await tap('#labMenu')
  await tap('[data-tool=draw]')
  await tap('#pOpen')
  await to(0.25)
  await tap('.sealFilm button')
  await page.waitForSelector('#pCollect')
  assert.deepEqual(errors, [])
  console.log('Lecture hors ligne OK')
} finally {
  await browser.close()
}
