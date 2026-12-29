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
  ['style.css', 'hall.css', 'workshop.css']
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n'),
)
await build({
  entryPoints: ['main.js'],
  outfile: 'dist/game.js',
  minify: true,
  bundle: true,
  legalComments: 'inline',
})
const files = readdirSync('dist', { recursive: true }).filter(
  (x) => !['assets', 'sw.js'].includes(x),
)
let hash = createHash('sha256')
for (let file of files) hash.update(readFileSync('dist/' + file))
writeFileSync(
  'dist/sw.js',
  readFileSync('sw.js', 'utf8')
    .replace('VERSION', hash.digest('hex').slice(0, 12))
    .replace('FILES', JSON.stringify(['./', ...files])),
)
