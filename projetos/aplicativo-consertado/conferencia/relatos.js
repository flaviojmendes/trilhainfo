// Conferência final. Abra só depois de resolver os cinco relatos.
import test from 'node:test';
import assert from 'node:assert/strict';

process.env.TZ = 'America/Sao_Paulo';
const { apagarLinha, doMes, lerValor, maiores, porPessoa } = await import('../contas.js');

const gastos = () => [
  { id: 1, pessoa: 'Ana', descricao: 'Internet', centavos: 9990, data: '2026-05-10' },
  { id: 2, pessoa: 'Bia', descricao: 'Gás', centavos: 12000, data: '2026-05-31' },
  { id: 3, pessoa: 'Caio', descricao: 'Mercado', centavos: 31550, data: '2026-05-01' },
  { id: 4, pessoa: ' caio', descricao: 'Lâmpadas', centavos: 4200, data: '2026-06-01' },
];

test('relato 1: aceita ponto de milhar', () => {
  assert.equal(lerValor('1.250,00'), 125000);
  assert.equal(lerValor('1.234.567,89'), 123456789);
  assert.equal(lerValor('35,90'), 3590);
});

test('relato 2: a mesma pessoa aparece uma vez só', () => {
  assert.deepEqual(Object.values(porPessoa(gastos())), [9990, 12000, 35750]);
});

test('relato 3: ver os maiores não mexe no extrato', () => {
  const extrato = gastos();
  assert.deepEqual(
    maiores(extrato).map((g) => g.id),
    [3, 2, 1, 4],
  );
  assert.deepEqual(
    extrato.map((g) => g.id),
    [1, 2, 3, 4],
  );
});

test('relato 4: o dia 1º fica no mês certo no Brasil', () => {
  assert.deepEqual(
    doMes(gastos(), 2026, 5).map((g) => g.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    doMes(gastos(), 2026, 6).map((g) => g.id),
    [4],
  );
});

test('relato 5: apaga o gasto da linha clicada', () => {
  const lista = gastos();
  const naTela = [lista[2], lista[1], lista[0], lista[3]];
  assert.deepEqual(
    apagarLinha(lista, naTela, 0).map((g) => g.id),
    [1, 2, 4],
  );
});
