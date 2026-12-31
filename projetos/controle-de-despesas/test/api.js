// O contrato da API. Leia inteiro antes de começar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarApi } from '../api.js';
import { abrirBanco } from '../banco.js';

function preparar() {
  const tratar = criarApi(abrirBanco());
  const conta = (email) =>
    tratar({ metodo: 'POST', caminho: '/api/contas', corpo: { email, senha: 'segredo-123' } })
      .entrarComo;
  const ana = conta('ana@exemplo.com');
  const bento = conta('bento@exemplo.com');
  const criar = (pessoaId, dados) =>
    tratar({
      metodo: 'POST',
      caminho: '/api/despesas',
      pessoaId,
      corpo: { descricao: 'Café', centavos: 700, data: '2026-05-10', ...dados },
    });
  const listar = (pessoaId, mes = '2026-05') =>
    tratar({ metodo: 'GET', caminho: '/api/despesas', pessoaId, busca: { mes } });
  const apagar = (pessoaId, id) =>
    tratar({ metodo: 'DELETE', caminho: '/api/despesas/' + id, pessoaId });
  return { tratar, ana, bento, criar, listar, apagar };
}

test('conta: cria, entra e recusa senha errada', () => {
  const { tratar } = preparar();
  const entrar = (senha) =>
    tratar({
      metodo: 'POST',
      caminho: '/api/entrar',
      corpo: { email: 'ANA@exemplo.com', senha },
    }).status;
  assert.equal(entrar('segredo-123'), 200);
  assert.equal(entrar('outra-senha'), 401);
});

test('sem sessão, as despesas respondem 401', () => {
  const { criar, listar, apagar } = preparar();
  assert.deepEqual([criar().status, listar().status, apagar(undefined, 1).status], [401, 401, 401]);
});

test('criar: devolve 201 e a despesa com id', () => {
  const { ana, criar } = preparar();
  const { status, corpo } = criar(ana);
  assert.equal(status, 201);
  assert.ok(corpo.id > 0);
  assert.equal(corpo.descricao, 'Café');
  assert.equal(corpo.centavos, 700);
  assert.equal(corpo.data, '2026-05-10');
});

test('criar: recusa dados inválidos com 400 e uma mensagem', () => {
  const { ana, criar, listar } = preparar();
  const invalidos = [
    { descricao: '   ' },
    { centavos: 0 },
    { centavos: -5 },
    { centavos: 10.5 },
    { centavos: '700' },
    { data: '10/05/2026' },
    { data: '2026-02-31' },
  ];
  for (const dados of invalidos) {
    const { status, corpo } = criar(ana, dados);
    assert.equal(status, 400, 'aceitou ' + JSON.stringify(dados));
    assert.ok(corpo.erro.length > 5, 'faltou explicar ' + JSON.stringify(dados));
  }
  assert.deepEqual(listar(ana).corpo.despesas, []);
});

test('criar: o dono é quem está na sessão, mesmo que o corpo diga outra coisa', () => {
  const { ana, bento, criar, listar } = preparar();
  assert.equal(criar(ana, { pessoa_id: bento, pessoaId: bento }).status, 201);
  assert.equal(listar(bento).corpo.despesas.length, 0);
  assert.equal(listar(ana).corpo.despesas.length, 1);
});

test('listar: só as despesas da pessoa, da mais recente para a mais antiga', () => {
  const { ana, bento, criar, listar } = preparar();
  criar(ana, { descricao: 'Pão', data: '2026-05-02' });
  criar(bento, { descricao: 'Farmácia' });
  criar(ana, { descricao: 'Mercado', data: '2026-05-20' });
  const { status, corpo } = listar(ana);
  assert.equal(status, 200);
  assert.deepEqual(
    corpo.despesas.map((d) => d.descricao),
    ['Mercado', 'Pão'],
  );
});

test('listar: o mês inclui o primeiro e o último dia, e o total acompanha', () => {
  const { ana, criar, listar } = preparar();
  criar(ana, { centavos: 100, data: '2026-04-30' });
  criar(ana, { centavos: 200, data: '2026-05-01' });
  criar(ana, { centavos: 300, data: '2026-05-31' });
  criar(ana, { centavos: 400, data: '2026-06-01' });
  criar(ana, { centavos: 500, data: '2025-05-15' });
  const { corpo } = listar(ana);
  assert.equal(corpo.despesas.length, 2);
  assert.equal(corpo.total, 500);
});

test('listar: mês sem despesas dá lista vazia e total zero', () => {
  const { ana, listar } = preparar();
  const { corpo } = listar(ana, '2030-01');
  assert.deepEqual(corpo.despesas, []);
  assert.equal(corpo.total, 0);
});

test('listar: recusa um mês malformado', () => {
  const { ana, listar } = preparar();
  assert.equal(listar(ana, 'maio').status, 400);
  assert.equal(listar(ana, '2026-13').status, 400);
  assert.equal(listar(ana, '%').status, 400);
});

test('apagar: remove a própria despesa e responde 204', () => {
  const { ana, criar, listar, apagar } = preparar();
  const { id } = criar(ana).corpo;
  assert.equal(apagar(ana, id).status, 204);
  assert.equal(listar(ana).corpo.despesas.length, 0);
});

test('apagar: a despesa de outra pessoa parece não existir, e continua lá', () => {
  const { ana, bento, criar, listar, apagar } = preparar();
  const { id } = criar(ana).corpo;
  assert.equal(apagar(bento, id).status, 404);
  assert.equal(apagar(ana, 999).status, 404);
  assert.equal(listar(ana).corpo.despesas.length, 1);
});
