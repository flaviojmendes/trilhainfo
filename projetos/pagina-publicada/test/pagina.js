import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../estilo.css', import.meta.url), 'utf8');

test('a página diz que está em português', () => {
  assert.match(html, /<html[^>]+lang="pt-BR"/i, 'Leitores de tela usam isso para escolher a voz.');
});

test('o título da aba fala do seu projeto', () => {
  const titulo = /<title>([^<]*)<\/title>/i.exec(html)?.[1].trim() || '';
  assert.ok(titulo.length > 5 && titulo !== 'Document', 'O <title> ainda é o que veio no arquivo.');
});

test('a página se adapta ao celular', () => {
  assert.match(
    html,
    /<meta[^>]+name="viewport"/i,
    'Sem esta linha, o celular mostra tudo minúsculo.',
  );
});

test('há um título principal, e só um', () => {
  assert.equal((html.match(/<h1[\s>]/gi) || []).length, 1);
});

test('o conteúdo principal está em <main>', () => {
  assert.match(html, /<main[\s>]/i);
});

test('o campo de busca tem um rótulo visível', () => {
  assert.match(html, /<label[^>]+for="busca"/i, 'O placeholder some quando a pessoa digita.');
});

test('toda imagem tem alt', () => {
  const semAlt = (html.match(/<img\b[^>]*>/gi) || []).filter((tag) => !/\balt=/i.test(tag));
  assert.deepEqual(semAlt, []);
});

test('ninguém apagou o contorno de foco', () => {
  assert.doesNotMatch(css, /outline:\s*(none|0)/i, 'Quem usa teclado precisa ver onde está.');
});
