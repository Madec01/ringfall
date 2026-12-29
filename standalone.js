import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
function data(file) {
  const type = {
    webp: 'image/webp',
    png: 'image/png',
    woff2: 'font/woff2',
    mp3: 'audio/mpeg',
  }[file.split('.').pop()]
  return (
    'data:' +
    type +
    ';base64,' +
    readFileSync('dist/' + file).toString('base64')
  )
}
const js = read('game.js')
  .replace(/assets\/(?:music|duel|vault|foley)\.mp3/g, (file) => data(file))
  .replaceAll('</script>', '<\\/script>')
const css = read('style.css').replace(
  /url\((assets\/[^)]+)\)/g,
  (_, file) => 'url(' + data(file) + ')',
)
const licenses = ['cinzel', 'alegreya-sans', 'three']
  .map((f) => read('assets/' + f + '.txt'))
  .join('\n')
const html = read('index.html')
  .replaceAll('assets/192.png', data('assets/192.png'))
  .replace(/<link rel="manifest"[^>]+>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    /<script[^>]+><\/script>/,
    () => '<script>' + js + '</script><!--' + licenses + '-->',
  )
writeFileSync('Ringfall.html', html)
