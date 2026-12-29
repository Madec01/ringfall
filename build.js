import { build } from 'esbuild'
import {
  cpSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
mkdirSync('dist', { recursive: true })
for (const f of ['index.html', 'assets', 'style.css', 'game.webmanifest'])
  cpSync(f, 'dist/' + f, { recursive: true })
writeFileSync(
  'dist/style.css',
  ['style.css', 'hall.css', 'workshop.css', 'combos.css', 'alignment.css']
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n'),
)
await build({
  entryPoints: ['main.js'],
  outfile: 'dist/game.js',
  minify: true,
  bundle: true,
  define: {
    RINGFALL_VERSION: JSON.stringify(
      JSON.parse(readFileSync('package.json')).version,
    ),
  },
  legalComments: 'inline',
})
for (const mode of ['v4', 'v4classic']) {
  mkdirSync('dist/' + mode, { recursive: true })
  cpSync(mode + '/index.html', 'dist/' + mode + '/index.html')
  writeFileSync(
    'dist/' + mode + '/style.css',
    [mode + '/style.css', mode + '/builder.css']
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n'),
  )
  await build({
    entryPoints: [mode + '/main.js'],
    outfile: 'dist/' + mode + '/game.js',
    minify: true,
    bundle: true,
    legalComments: 'inline',
  })
}
const files = readdirSync('dist', { recursive: true }).filter(
  (x) => !['assets', 'v4', 'v4classic', 'sw.js'].includes(x),
)
const integrity = Object.fromEntries(
  files.sort().map((file) => [
    file,
    'sha256-' +
      createHash('sha256')
        .update(readFileSync('dist/' + file))
        .digest('base64'),
  ]),
)
const worker = readFileSync('sw.js', 'utf8').replace(
  'FILES',
  JSON.stringify(integrity),
)
const hash = createHash('sha256').update(worker).digest('hex').slice(0, 16)
writeFileSync('dist/sw.js', worker.replace('VERSION', hash))
