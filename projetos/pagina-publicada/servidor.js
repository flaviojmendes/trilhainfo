// Um servidor de arquivos para estudar no seu computador. Na internet, quem faz isso é o GitHub Pages.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = fileURLToPath(new URL('.', import.meta.url));
const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const caminho = normalize(join(pasta, decodeURIComponent(pathname)));
    if (!caminho.startsWith(pasta)) throw new Error('fora da pasta');
    const arquivo = caminho.endsWith(sep) ? join(caminho, 'index.html') : caminho;
    const conteudo = await readFile(arquivo);
    res.writeHead(200, { 'Content-Type': tipos[extname(arquivo)] || 'application/octet-stream' });
    res.end(conteudo);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  }
}).listen(3000, '127.0.0.1', () => console.log('Abra http://localhost:3000 (Ctrl+C para parar)'));
