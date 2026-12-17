import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT || 4377)
createServer(async (req, res) => {
  if (req.url.split('?')[0] !== '/') {
    res.writeHead(404)
    return res.end()
  }
  const file = await readFile(new URL('dist/Office Printer.html', import.meta.url))
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(file)
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
