import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
let page = await browser.newPage({ hasTouch: true, serviceWorkers: 'block' })
page.on('pageerror', console.log)
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await page.goto('http://localhost:3000')
await page.waitForTimeout(650)
await page.click('#free')
await page.click('#begin')
await page.click('#skip')
for (let [width, height] of [
  [1440, 900],
  [360, 800],
  [412, 915],
]) {
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(450)
  await page.screenshot({
    path: (process.env.SHOTS || 'captures') + '/' + width + '.png',
  })
}
await page.click('#prev')
await page.click('#ring')
await page.click('#ring')
await page.click('#next')
await page.waitForTimeout(850)
await page.screenshot({
  path: (process.env.SHOTS || 'captures') + '/combo.png',
})
await page.click('#go')
await page.waitForFunction(
  () => document.querySelector('#turn').textContent === '2',
)
console.log(await page.locator('#health').innerText())
await browser.close()
