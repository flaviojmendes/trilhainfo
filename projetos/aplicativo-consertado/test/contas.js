import test from 'node:test';
import assert from 'node:assert/strict';
import { adicionar, lerValor, porPessoa, total } from '../contas.js';

// Estes já existiam e passam. Escreva os seus abaixo, um para cada relato.

test('lê um valor com vírgula', () => {
  assert.equal(lerValor('35,90'), 3590);
});

test('recusa zero e texto', () => {
  assert.equal(lerValor('0'), null);
  assert.equal(lerValor('abc'), null);
});

test('soma os gastos', () => {
  assert.equal(total([{ centavos: 100 }, { centavos: 250 }]), 350);
});

test('separa os gastos por pessoa', () => {
  const gastos = [
    { pessoa: 'Ana', centavos: 100 },
    { pessoa: 'Bia', centavos: 200 },
    { pessoa: 'Ana', centavos: 50 },
  ];
  assert.deepEqual(porPessoa(gastos), { Ana: 150, Bia: 200 });
});

test('adicionar não muda a lista antiga', () => {
  const antiga = [];
  adicionar(antiga, { pessoa: 'Ana', descricao: 'Pão', centavos: 500, data: '2026-05-02' });
  assert.equal(antiga.length, 0);
});
