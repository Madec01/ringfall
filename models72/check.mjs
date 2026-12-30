import { build } from 'esbuild'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const code = (
  await build({
    stdin: {
      contents: `
import * as T from 'three'
import {actor72} from './v4/actors72.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1080,575)
document.body.appendChild(r.domElement)
const scene=new T.Scene()
scene.background=new T.Color('#262230')
const camera=new T.OrthographicCamera(-2.15,2.15,1,-1,.02,60)
const target=new T.Vector3(0,.52,0)
const d=new T.DirectionalLight('#fff2be',2.45)
d.position.set(1,2,2)
const rim=new T.DirectionalLight('#83c9ff',2.1)
rim.position.set(-1.3,1,-1.3)
scene.add(new T.HemisphereLight('#fff4ff','#fe9f8d',1.72),d,rim)
window.show=async function(mode,time,angle,equip){
const models=await Promise.all(['knight','guardian','skeleton','goblin'].map(type=>actor72(type)))
let i=-1.5
for(const o of models){
o.position.x=i++
o.rotation.y=angle
o.userData.play(mode)
o.userData.equip({weapon:i===0.5?2:equip,armor:equip})
o.userData.tick(time)
scene.add(o)
}
camera.position.set(0,1.53,5)
camera.lookAt(target)
r.render(scene,camera)
const stats=models.map(o=>{
const box=new T.Box3().setFromObject(o,true)
o.removeFromParent()
o.userData.dispose()
return box.getSize(new T.Vector3()).toArray()
})
return stats
}`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
  })
).outputFiles[0].text
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1080, height: 575 } })
  await p.route('https://ringfall.test/**', (r) =>
    r.request().url().endsWith('.glb')
      ? r.fulfill({
          body: readFileSync('assets/' + r.request().url().split('/').pop()),
          contentType: 'model/gltf-binary',
        })
      : r.fulfill({
          body: '<!doctype html><body style="margin:0">',
          contentType: 'text/html',
        }),
  )
  await p.goto('https://ringfall.test/')
  await p.addScriptTag({ content: code })
  for (const [mode, t, y, e] of [
    ['idle', 0, 0, 0],
    ['heavy', 0.41, 0.12, 1],
    ['guard', 0.32, 0, 0],
    ['cast', 0.41, 0, 0],
    ['thrust', 0.31, 0, 0],
    ['dodge', 0.27, 0, 0],
    ['fall', 0.34, 0, 0],
    ['walk', 0.36, 0.98, 0],
    ['idle', 0.16, 0.32, 5],
    ['attack', 0.29, -0.15, 2],
    ['attack', 0.35, -0.3, 1],
    ['idle', 0.2, 3, 1],
    ['interact', 0.53, 0.08, 0],
    ['hit', 0.18, -0.3, 0],
  ]) {
    const sizes = await p.evaluate((a) => window.show(...a), [mode, t, y, e])
    console.log(
      mode,
      sizes.map((s) => s.map((n) => n.toFixed(2))),
    )
    assert.ok(sizes.every((s) => s[1] > 0.6 && s[1] < 2))
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + '/' + mode + e + '.png' })
  }
} finally {
  await b.close()
}
