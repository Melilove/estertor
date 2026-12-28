// Servidor mínimo para probar el juego en este computador.
const http = require('http');
const fs = require('fs');
const path = require('path');

const raiz = path.resolve(__dirname);
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

http.createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const archivo = path.join(raiz, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(raiz + path.sep) || !tipos[path.extname(archivo)]) { res.writeHead(404).end(); return; }
  fs.readFile(archivo, (error, datos) => {
    if (error) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(archivo)], 'Cache-Control': 'no-store' }).end(datos);
  });
}).listen(8321, '127.0.0.1', () => console.log('Estertor en http://127.0.0.1:8321'));
