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
mkdirSync('dist/v4', { recursive: true })
cpSync('v4/index.html', 'dist/v4/index.html')
writeFileSync(
  'dist/v4/style.css',
  ['v4/style.css', 'v4/builder.css']
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n'),
)
await build({
  entryPoints: ['v4/main.js'],
  outfile: 'dist/v4/game.js',
  minify: true,
  bundle: true,
  legalComments: 'inline',
})
const files = readdirSync('dist', { recursive: true }).filter(
  (x) => !['assets', 'v4', 'sw.js'].includes(x),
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
