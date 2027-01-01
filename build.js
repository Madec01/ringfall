import { build } from 'esbuild'
import {
  cpSync,
  rmSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
// Produce a single playable build, even when dist contains a previous release.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const f of ['index.html', 'assets', 'game.webmanifest'])
  cpSync(f, 'dist/' + f, { recursive: true })
writeFileSync(
  'dist/style.css',
  [
    'v4/style.css',
    'v4/builder.css',
    'v4/camp.css',
    'v4/profile.css',
    'v4/book.css',
    'v4/chronicle.css',
    'v4/valor.css',
    'v4/runes.css',
    'v4/lab.css',
    'v4/atlas65.css',
    'v4/visual65.css',
    'v4/guide65.css',
    'v4/clarity.css',
    'v4/adventure.css',
    'v4/portal86.css',
    'v4/bag89.css',
    'v4/khaatys.css',
    'v4/prologue.css',
  ]
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n'),
)
await build({
  entryPoints: ['v4/main.js'],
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
for (const alias of ['v4', 'v4classic']) {
  mkdirSync('dist/' + alias)
  writeFileSync(
    'dist/' + alias + '/index.html',
    `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Ringfall</title><script>location.replace('../')</script><meta http-equiv="refresh" content="0;url=../"><a href="../">Jouer à Ringfall</a></html>`,
  )
}
const files = readdirSync('dist', { recursive: true }).filter(
  (x) => !['assets', 'v4', 'v4classic'].includes(x),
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
// Keep download editions separate from the installed game's cache.
mkdirSync('dist/cinema')
for (const name of ['Le-Sceau.mp3', 'Le-Sceau.wav', 'Le-Sceau.blend', 'Ringpack.mp4'])
  cpSync('cinema/' + name, 'dist/cinema/' + name)
