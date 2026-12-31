// O contrato do orçamento, usado para conferir a sua versão e a proposta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../banco.js';

export function conferir(criarApi) {
  function preparar() {
    const tratar = criarApi(abrirBanco());
    const conta = (email) =>
      tratar({ metodo: 'POST', caminho: '/api/contas', corpo: { email, senha: 'segredo-123' } })
        .entrarComo;
    return {
      ana: conta('ana@exemplo.com'),
      bento: conta('bento@exemplo.com'),
      gastar: (pessoaId, centavos, data = '2026-05-10') =>
        tratar({
          metodo: 'POST',
          caminho: '/api/despesas',
          pessoaId,
          corpo: { descricao: 'Mercado', centavos, data },
        }),
      definir: (pessoaId, centavos, mes = '2026-05') =>
        tratar({ metodo: 'PUT', caminho: '/api/orcamento', pessoaId, corpo: { mes, centavos } }),
      ver: (pessoaId, mes = '2026-05') =>
        tratar({ metodo: 'GET', caminho: '/api/despesas', pessoaId, busca: { mes } }).corpo,
    };
  }

  test('define o orçamento e devolve o que foi salvo', () => {
    const { ana, definir } = preparar();
    assert.deepEqual(definir(ana, 50000), {
      status: 200,
      corpo: { mes: '2026-05', centavos: 50000 },
    });
  });

  test('sem orçamento, o campo é null e a lista continua igual', () => {
    const { ana, gastar, ver } = preparar();
    gastar(ana, 700);
    assert.equal(ver(ana).orcamento, null);
    assert.equal(ver(ana).total, 700);
  });

  test('gastar exatamente o orçamento não é passar', () => {
    const { ana, definir, gastar, ver } = preparar();
    definir(ana, 50000);
    gastar(ana, 50000);
    assert.deepEqual(ver(ana).orcamento, { centavos: 50000, passou: 0 });
  });

  test('abaixo do orçamento, passou é 0 e não um número negativo', () => {
    const { ana, definir, gastar, ver } = preparar();
    definir(ana, 50000);
    gastar(ana, 100);
    assert.equal(ver(ana).orcamento.passou, 0);
  });

  test('acima do orçamento, diz quanto passou', () => {
    const { ana, definir, gastar, ver } = preparar();
    definir(ana, 50000);
    gastar(ana, 52000);
    assert.equal(ver(ana).orcamento.passou, 2000);
  });

  test('definir de novo troca o valor', () => {
    const { ana, definir, ver } = preparar();
    definir(ana, 50000);
    definir(ana, 80000);
    assert.equal(ver(ana).orcamento.centavos, 80000);
  });

  test('o orçamento de maio não vale para junho', () => {
    const { ana, definir, ver } = preparar();
    definir(ana, 50000, '2026-05');
    assert.equal(ver(ana, '2026-06').orcamento, null);
  });

  test('o orçamento de uma pessoa não aparece nem muda para outra', () => {
    const { ana, bento, definir, ver } = preparar();
    definir(ana, 50000);
    assert.equal(ver(bento).orcamento, null);
    definir(bento, 100);
    assert.equal(ver(ana).orcamento.centavos, 50000);
  });

  test('recusa valor ou mês inválido com 400 e uma mensagem', () => {
    const { ana, definir } = preparar();
    for (const [centavos, mes] of [
      [0, '2026-05'],
      [-1, '2026-05'],
      [10.5, '2026-05'],
      ['500', '2026-05'],
      [500, 'maio'],
      [500, '2026-13'],
    ]) {
      const resposta = definir(ana, centavos, mes);
      assert.equal(resposta.status, 400, `aceitou ${JSON.stringify([centavos, mes])}`);
      assert.ok(resposta.corpo.erro.length > 5);
    }
  });

  test('sem sessão, responde 401', () => {
    const { definir } = preparar();
    assert.equal(definir(undefined, 50000).status, 401);
  });
}
