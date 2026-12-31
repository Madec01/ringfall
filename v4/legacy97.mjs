import { newWorld } from './ashes.js'
import { birth } from './khaatys.js'
import { starter } from './hand.js'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(90000)
  p.on('pageerror', console.error)
  const a = newWorld(101),
    b = newWorld(102)
  b.k97 = birth(2, 3, [4, 6], starter())
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage['ringfall4.spatial.1']))
  await p.goto(process.env.URL || 'http://127.0.0.1:3970/')
  await p.waitForSelector('#adventure')
  await p.evaluate(
    ([ashes, khaatys97]) => {
      const key = 'ringfall4.spatial.1'
      localStorage[key] = JSON.stringify({
        ...JSON.parse(localStorage[key]),
        ashes,
        khaatys97,
      })
    },
    [a, b],
  )
  // A 9.7 save gains empty inventories and its current region on first resume.
  Object.assign(b.k97, {
    claimed: [],
    gems: [],
    improved: {},
    lifeId: 'k102',
    regions: ['Marches de Cendre'],
  })
  for (const id of ['new97', 'old94']) {
    await p.reload()
    await p.click('#adventure')
    await p.click('#' + id)
    await p.waitForSelector('#march')
    const d = await read()
    assert.equal((d.ashes.k97 ? d.marches94 : d.ashes).seed, a.seed)
    assert.deepEqual((d.ashes.k97 ? d.ashes : d.khaatys97).k97, b.k97)
    console.log('Voyage', d.ashes.seed)
    if (id === 'new97') {
      await p.click('#astro97')
      await p.click('[data-op=move]')
      await p.click('[data-op=tile][data-value="3"]')
      assert.equal((await read()).ashes.k97.ids[3], 3)
      await p.click('[data-op=move]')
      await p.click('[data-op=tile][data-value="3"]')
      await p.click('[data-op=tab][data-value="1"]')
      await p.waitForSelector('[data-op=ink]')
    }
  }
} finally {
  await browser.close()
}
