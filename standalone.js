import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
function data(file) {
  const type = {
    webp: 'image/webp',
    png: 'image/png',
    woff2: 'font/woff2',
    mp3: 'audio/mpeg',
    webm: 'video/webm',
    glb: 'model/gltf-binary',
  }[file.split('.').pop()]
  return (
    'data:' +
    type +
    ';base64,' +
    readFileSync('dist/' + file).toString('base64')
  )
}
const js =
  'globalThis.ringfallArt=' +
  JSON.stringify(
    Array.from({ length: 8 }, (_, n) => data('assets/atlas' + n + '.webp')),
  ) +
  ';' +
  read('game.js')
    .replaceAll('assets/seal.webm', () => data('assets/seal.webm'))
    .replaceAll('assets/seal.webp', () => data('assets/seal.webp'))
    .replace(
      /assets\/(?:goblin|knight|guardian|skeleton|nox)(?:-studio|-map)?\.glb/g,
      (file) => data(file),
    )
    .replace(/assets\/(?:music|duel|vault|foley|seal-lock)\.mp3/g, (file) =>
      data(file),
    )
    .replaceAll('</script>', '<\\/script>')
const css = read('style.css').replace(
  /url\((assets\/[^)]+)\)/g,
  (_, file) => 'url(' + data(file) + ')',
)
const licenses = ['cinzel', 'alegreya-sans', 'three', 'cent-saisons']
  .map((f) => read('assets/' + f + '.txt'))
  .join('\n')
const html = read('index.html')
  .replaceAll('assets/192.png', data('assets/192.png'))
  .replace(/<link rel="manifest"[^>]+>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    /<script[^>]+><\/script>/,
    () => '<script type="module">' + js + '</script><!--' + licenses + '-->',
  )
writeFileSync('Ringfall.html', html)
