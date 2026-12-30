import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.env.WIDTH || 393)
  const p = await browser.newPage({
    viewport: {
      width,
      height: width === 320 ? 568 : width === 393 ? 852 : 915,
    },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(90000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const tap = (s) => p.tap(s)
  const snap = async (n) => {
    await p.waitForTimeout(500)
    await p.screenshot({
      path: (process.env.SHOTS || '../shots85') + '/' + n + width + '.png',
    })
  }
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']).ashes)
  await p.goto(process.env.URL || 'http://localhost:3575/')
  await tap('#adventure')
  await tap('#march')
  await tap('.shop87 summary')
  await tap('[data-visit="buy24"]')
  console.log('achat', (await read()).equipped)
  if (await p.isVisible('#close')) await tap('#close')
  await tap('#bag72')
  await tap('#fit85')
  await p.waitForFunction(
    () =>
      document.querySelector('#overlay strong')?.textContent === 'Chevalier',
  )
  await tap('[data-trim="wings"]')
  await tap('[data-trim="crown"]')
  await snap('arc')
  await p.selectOption('[data-fit="weapon"]', '0')
  await tap('[data-trim="round"]')
  await tap('[data-trim="cloak"]')
  await snap('ecu')
  assert.equal((await read()).equipped.weapon, 24)
  await tap('#back81')
  assert.equal((await read()).equipped.weapon, 24)
  await tap('#fit85')
  await tap('[data-trim="wings"]')
  await tap('#wear85')
  await tap('#close')
  const w = await read()
  assert.ok(w.ornaments.wings)
  assert.ok(!w.ornaments.crown)
  await p.reload()
  await tap('#adventure')
  assert.deepEqual((await read()).equipped, w.equipped)
  assert.deepEqual((await read()).ornaments, w.ornaments)
  await snap('marche')
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await browser.close()
}
