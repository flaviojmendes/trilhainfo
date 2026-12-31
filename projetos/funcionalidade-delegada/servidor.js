// Liga a API ao HTTP. As regras do produto ficam em api.js, não aqui.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarApi } from './api.js';
import { abrirBanco } from './banco.js';

const publico = fileURLToPath(new URL('./publico/', import.meta.url));
const tratar = criarApi(abrirBanco(process.env.BANCO || 'despesas.db'));
const porta = Number(process.env.PORT) || 3000;
const producao = process.env.NODE_ENV === 'production';
const sessoes = new Map(); // Some quando o servidor reinicia: todos entram de novo.
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

function sessaoDe(req) {
  const id = /(?:^|;\s*)sessao=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
  return { id, pessoaId: sessoes.get(id) };
}

async function lerCorpo(req) {
  let texto = '';
  for await (const parte of req) {
    texto += parte;
    if (texto.length > 100_000) throw new Error('corpo grande demais');
  }
  return texto ? JSON.parse(texto) : undefined;
}

function responder(res, status, corpo, cabecalhos = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...cabecalhos });
  res.end(corpo === undefined ? undefined : JSON.stringify(corpo));
}

async function arquivo(res, pathname) {
  const caminho = normalize(join(publico, decodeURIComponent(pathname)));
  if (!caminho.startsWith(publico)) throw new Error('fora da pasta');
  const alvo = caminho.endsWith(sep) ? join(caminho, 'index.html') : caminho;
  const conteudo = await readFile(alvo);
  const tipo = tipos[extname(alvo)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': tipo + '; charset=utf-8' });
  res.end(conteudo);
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/'))
    return arquivo(res, url.pathname).catch(() => responder(res, 404, { erro: 'Não encontrado.' }));

  let corpo;
  try {
    corpo = await lerCorpo(req);
  } catch {
    return responder(res, 400, { erro: 'O corpo do pedido não é um JSON válido.' });
  }
  try {
    const sessao = sessaoDe(req);
    if (req.method === 'POST' && url.pathname === '/api/sair') {
      sessoes.delete(sessao.id);
      return responder(res, 204);
    }
    const resposta = tratar({
      metodo: req.method,
      caminho: url.pathname,
      busca: Object.fromEntries(url.searchParams),
      corpo,
      pessoaId: sessao.pessoaId,
    });
    const cabecalhos = {};
    if (resposta.entrarComo) {
      const id = randomUUID();
      sessoes.set(id, resposta.entrarComo);
      cabecalhos['Set-Cookie'] =
        `sessao=${id}; HttpOnly; SameSite=Lax; Path=/` + (producao ? '; Secure' : '');
    }
    responder(res, resposta.status, resposta.corpo, cabecalhos);
  } catch (falha) {
    console.error(falha);
    responder(res, 500, { erro: 'Algo deu errado do nosso lado.' });
  }
}).listen(porta, () => console.log(`Abra http://localhost:${porta} (Ctrl+C para parar)`));
