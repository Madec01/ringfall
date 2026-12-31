import { newWorld } from './ashes.js'
import { resolve, maneuver } from './engine.js'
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
    reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e.stack)
    errors.push(e.message)
  })
  const tap = async (q) => {
    await page.tap(q)
    if (q === '#adventure') await page.tap('#old94')
  }
  const snap = async (n) => {
    if (
      process.env.SHOTS &&
      (!process.env.SHORT ||
        ['map', 'prison', 'vault', 'arena', 'return', 'home'].includes(n))
    )
      await page.screenshot({
        path: process.env.SHOTS + '/' + n + width + '.png',
      })
  }
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ringfall4.spatial.1')))
  await page.goto(process.env.URL || 'http://localhost:3272/')
  page.setDefaultTimeout(35000)
  // The legacy map suite exercises pre-Khaatys saves.
  await page.waitForSelector('#adventure')
  await page.evaluate((ashes) => {
    const key = 'ringfall4.spatial.1'
    localStorage[key] = JSON.stringify({
      ...JSON.parse(localStorage[key]),
      ashes,
    })
  }, newWorld(1))
  await page.reload()
  const pause = (ms) => page.waitForTimeout(ms)
  const prison = !!process.env.VAULT
  if (process.env.ORME) {
    page.setDefaultTimeout(90000)
    await tap('#adventure')
    await page.waitForSelector('#march')
    await page.evaluate((w) => {
      const key = 'ringfall4.spatial.1'
      localStorage[key] = JSON.stringify({
        ...JSON.parse(localStorage[key]),
        ashes: w,
      })
    }, newWorld(1))
    await page.reload()
    await tap('#adventure')
    if (process.env.TEAM) {
      await tap('#team90')
      const ready = (name) =>
        page.waitForFunction(
          (n) => document.querySelector('#overlay strong')?.textContent === n,
          name,
        )
      await ready('Gardien')
      await snap('maelle')
      await tap('#take90')
      await tap('[data-kit="1"]')
      await tap('#no90')
      assert.equal((await read()).ashes.gold, 8)
      await tap('[data-kit="1"]')
      await tap('#yes90')
      assert.equal((await read()).ashes.gold, 3)
      await tap('[data-ally="ysee"]')
      await ready('Chevalier')
      assert.equal(await page.locator('#take90').count(), 0)
      await snap('ysee')
      await tap('[data-ally="nox"]')
      await ready('Nox')
      await snap('nox')
      await tap('#close')
      await pause(1200)
      await snap('duo')
      assert.equal((await read()).ashes.partner90, 'maelle')
    }
    await tap('#march')
    await tap('[data-visit="story-start"]')
    await tap('#march')
    await tap('[data-visit="open"]')
    await tap('#continue87')
    await tap('[data-visit="story-scout"]')
    await tap('#march')
    await tap('[data-visit="fight"]')
  } else if (prison) {
    const visit = (id) => tap('[data-visit="' + id + '"]')
    const go = async () => {
      await tap('#track72')
      await tap('#march')
    }
    await tap('#adventure')
    await tap('#march')
    await visit('down')
    await pause(950)
    await snap('prison')
    if (width === 320) {
      await tap('#quests72')
      await tap('[data-goal="2"]')
      await tap('#march')
      await visit('axe')
      await tap('#bag72')
      await snap('axe')
      await tap('#close')
      assert.equal((await read()).ashes.equipped.weapon, 20)
    } else {
      await go()
      await snap('choice')
      await visit('free')
      assert.equal((await read()).ashes.nox, true)
    }
    await page.reload()
    await tap('#adventure')
    await go()
    await snap('bell')
    await visit('break')
    await pause(600)
    await snap('vault')
    await go()
    await visit('lord')
  } else {
    await snap('menu')
    await tap('#adventure')
    await pause(1400)
    await snap('map')
    if (width === 393) {
      await page.touchscreen.tap(285, 418)
      assert.match(await page.innerText('#place72'), /MALLE|malle/i)
    } else await tap('#track72')
    await pause(700)
    await snap('path')
    await tap('#march')
    await page.waitForSelector('[data-visit="open"]')
    await snap('chest')
    await tap('[data-visit="open"]')
    await tap('#continue87')
    await tap('#bag72')
    await snap('bag')
    await tap('[data-item="0"]')
    await tap('#wear89')
    await tap('[data-item="1"]')
    await tap('#wear89')
    await tap('#close')
    const w = (await read()).ashes
    assert.ok(w.equipped.weapon)
    await page.reload()
    await tap('#adventure')
    assert.deepEqual((await read()).ashes, w)
    for (let i = 0; i < 6; i++) {
      await tap('#track72')
      await tap('#march')
      await page.waitForFunction(
        () => !document.querySelector('#overland').matches('.marching,.into72'),
      )
      await pause(250)
      if ((await read()).ashes.run) break
      if (await page.isVisible('[data-visit="fight"]')) {
        await tap('[data-visit="fight"]')
        break
      }
      if (await page.isVisible('#close')) await tap('#close')
    }
  }
  await page.waitForSelector('#go')
  await pause(1300)
  if (process.env.TEAM)
    assert.deepEqual((await read()).ashes.run.base.ash.ally90, {
      id: 'maelle',
      kit: 1,
    })
  await snap('arena')
  if (process.env.LIFE) {
    await tap('#call93')
    await snap('appel')
    await tap('#accept93')
    assert.equal((await read()).ashes.run.history.at(-1).type, 'call93')
    await tap('#undo')
    assert.equal((await read()).ashes.run.history.length, 0)
    await tap('#call93')
    await tap('#accept93')
  }
  for (let n = 0; n < 12; n++) {
    const s = (await read()).ashes.run.base
    if (s.result) break
    let best = -Infinity,
      plan = []
    function inspect(c, path) {
      const { next } = resolve(c)
      const score =
        next.units[0].hp -
        next.units[1].hp * 2 +
        (next.result === 'Victoire' ? 100 : next.result ? -100 : 0) -
        path.length * 0.01
      if (score > best) {
        best = score
        plan = path
      }
      if (path.length === 2) return
      for (const dir of [-1, 1]) {
        for (const type of ['turn', 'move']) {
          const n = type === 'move' ? (c.units[0].slot + dir + 8) % 8 : dir
          const state = maneuver(c, { type, n })
          if (state)
            inspect(state, [
              ...path,
              type === 'move'
                ? '[data-seat="' + n + '"]'
                : dir < 0
                  ? '#left'
                  : '#right',
            ])
        }
      }
    }
    inspect(s, [])
    for (const selector of plan) await tap(selector)
    await tap('#go')
    await page.waitForSelector('#fight:not(.busy)')
    const now = (await read()).ashes.run.base
    console.log(
      width,
      now.turn,
      now.units.map((u) => u.hp),
      now.result,
    )
    if (now.result) break
  }
  await page.waitForSelector('#toMap')
  await snap('result')
  const settled = await read()
  assert.equal(settled.ashes.run.base.result, 'Victoire')
  if (width === 393) {
    await page.reload()
    await tap('#adventure')
    await page.waitForSelector('#toMap')
    assert.equal((await read()).profile.xp, settled.profile.xp)
  }
  await tap('#toMap')
  await page.waitForSelector('#track72')
  await pause(850)
  await snap('return')
  if (process.env.LIFE) {
    assert.equal((await read()).ashes.life93.xp, 10)
    await tap('#camp76')
    await page.waitForSelector('#hearth93[data-ready]')
    await tap('[data-tab="Héros"]')
    await snap('talents')
    await tap('[data-life=skill3]')
    await tap('[data-tab="Maëlle"]')
    await tap('[data-life=say1]')
    await tap('#close')
    assert.deepEqual((await read()).ashes.life93.levels, [3])
  }
  if (process.env.ORME) {
    await tap('#march')
    await snap('orme')
    await tap('[data-visit="story-shelter"]')
    await tap('#march')
    await snap('forge')
    await tap('[data-visit="story-woods"]')
    await tap('#put87')
    await tap('#march')
    await tap('[data-visit="story-weapon"]')
    const q = (await read()).ashes
    assert.deepEqual(q.forged, [24])
    assert.equal(q.tale.end, 'woods')
    if (process.env.TEAM) {
      await tap('#team90')
      await tap('[data-ally="ysee"]')
      await tap('#take90')
      assert.equal((await read()).ashes.partner90, 'ysee')
      await tap('#close')
    }
    await tap('#bag72')
    await page.waitForFunction(
      () =>
        document.querySelector('#overlay strong')?.textContent === 'Chevalier',
    )
    await snap('equip')
    await tap('#close')
    console.log('Forge OK')
  }
  assert.equal((await read()).ashes.run, null)
  if (prison) {
    await tap('#track72')
    await tap('#march')
    await tap('[data-visit="up"]')
    assert.ok(!(await read()).ashes.surface)
    await pause(500)
    await snap('home')
  }
  await tap('#quests72')
  await snap('journal')
  await tap('#close')
  await tap('#leave72')
  assert.equal((await read()).ashes.victories, 1)
  if (process.env.OFFLINE) {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.context().setOffline(true)
    await page.reload()
    await tap('#adventure')
    await page.waitForSelector('#track72')
    assert.equal((await read()).ashes.victories, 1)
    assert.ok(
      await page.evaluate(async () => (await fetch('assets/knight.glb')).ok),
    )
    if (process.env.TEAM) assert.equal((await read()).ashes.partner90, 'ysee')
    if (process.env.LIFE)
      assert.deepEqual((await read()).ashes.life93.levels, [3])
    console.log('Reprise hors ligne vérifiée')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
