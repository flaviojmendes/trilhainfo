import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrar } from '../filtro.js';

const itens = [
  { nome: 'Barra de calça', descricao: 'Pronta em dois dias' },
  { nome: 'Zíper novo', descricao: 'Calça ou mochila' },
  { nome: 'Vestido', descricao: 'Com prova marcada' },
];
const nomes = (busca) => filtrar(itens, busca).map((item) => item.nome);

test('busca vazia mostra tudo', () => {
  assert.deepEqual(nomes(''), ['Barra de calça', 'Zíper novo', 'Vestido']);
});

test('procura no nome e na descrição', () => {
  assert.deepEqual(nomes('calça'), ['Barra de calça', 'Zíper novo']);
});

test('maiúsculas e espaços não atrapalham', () => {
  assert.deepEqual(nomes('  VESTIDO '), ['Vestido']);
});

test('acentos não atrapalham (dica: normalize)', () => {
  assert.deepEqual(nomes('ziper'), ['Zíper novo']);
});

test('sem resultado devolve lista vazia', () => {
  assert.deepEqual(nomes('bicicleta'), []);
});

test('a lista original não muda', () => {
  const copia = structuredClone(itens);
  filtrar(itens, 'vestido');
  assert.deepEqual(itens, copia);
});
