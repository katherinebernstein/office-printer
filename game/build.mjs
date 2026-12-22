import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync, readdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
mkdirSync('dist', { recursive: true })
const lines = JSON.parse(read('audio/lines.json', 'utf8'))
const library = {}
for (const file of readdirSync('audio').sort()) {
  if (!file.endsWith('.mp3')) continue
  library[file.slice(0, -4)] = 'data:audio/mpeg;base64,' + read('audio/' + file).toString('base64')
}
for (const id of Object.keys(lines)) if (!library[id]) throw new Error('Missing voice line ' + id)
const { outputFiles } = await build({
  entryPoints: ['src/game.js'],
  write: false,
  format: 'iife',
  minify: true,
  bundle: true,
  target: 'es2020',
  legalComments: 'inline',
})
const fonts = [
  ['barlow-condensed', 700],
  ['ibm-plex-sans', 500],
  ['ibm-plex-mono', 500],
  ['patrick-hand', 400],
]
const faces = fonts
  .map(([name, weight]) => {
    const path = 'node_modules/@fontsource/' + name + '/files/' + name + '-latin-' + weight + '-normal.woff2'
    return (
      '@font-face{font-family:' +
      name +
      ';font-weight:' +
      weight +
      ';src:url(data:font/woff2;base64,' +
      read(path).toString('base64') +
      ') format("woff2")}'
    )
  })
  .join('\n')
const html = read('src/index.html', 'utf8')
  .replace(
    '/*STYLES*/',
    () =>
      faces +
      read('src/style.css', 'utf8') +
      read('src/service.css', 'utf8') +
      read('src/review.css', 'utf8'),
  )
  .replace('/*GAME*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script'))
const credits =
  'Office Printer source code (excludes artwork and audio)\n' +
  read('../LICENSE', 'utf8') +
  '\nThree.js\n' +
  read('node_modules/three/LICENSE', 'utf8') +
  fonts
    .map(([name]) => '\n' + name + '\n' + read('node_modules/@fontsource/' + name + '/LICENSE', 'utf8'))
    .join('\n')
write(
  'dist/Office Printer.html',
  html.replace('/*DATA*/', () => JSON.stringify({ library, lines })) + '\n<!-- ' + credits + '-->',
)
console.log('Built standalone WebGL game.')

if (process.argv.includes('--pages')) {
  mkdirSync('../docs', { recursive: true })
  write('../docs/.nojekyll', '')
  copyFileSync('dist/Office Printer.html', '../docs/index.html')
  console.log('Updated GitHub Pages.')
}
