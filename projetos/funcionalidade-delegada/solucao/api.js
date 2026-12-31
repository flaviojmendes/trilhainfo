import { confere, criarHash } from './senha.js';

const erro = (status, mensagem) => ({ status, corpo: { erro: mensagem } });

/** "2026-02-31" tem o formato certo e não existe: por isso a volta por Date. */
function dataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const lida = new Date(data + 'T00:00:00Z');
  return !Number.isNaN(lida.getTime()) && lida.toISOString().startsWith(data);
}

const mesValido = (mes) => /^\d{4}-(0[1-9]|1[0-2])$/.test(mes);

/**
 * Recebe { metodo, caminho, busca, corpo, pessoaId } e devolve { status, corpo }.
 * `pessoaId` vem da sessão, então é confiável. `corpo` e `busca` foram digitados por alguém.
 */
export function criarApi(banco) {
  banco.exec(`
    CREATE TABLE IF NOT EXISTS orcamentos (
      pessoa_id INTEGER NOT NULL REFERENCES pessoas(id),
      mes TEXT NOT NULL,
      centavos INTEGER NOT NULL CHECK (centavos > 0),
      PRIMARY KEY (pessoa_id, mes)
    );
  `);

  function cadastrar({ corpo }) {
    const email = String(corpo?.email || '')
      .trim()
      .toLowerCase();
    const senha = String(corpo?.senha || '');
    if (!email.includes('@')) return erro(400, 'Informe um e-mail válido.');
    if (senha.length < 8) return erro(400, 'A senha precisa ter pelo menos 8 caracteres.');
    if (banco.prepare('SELECT 1 FROM pessoas WHERE email = ?').get(email))
      return erro(409, 'Não foi possível criar a conta com este e-mail.');
    const { lastInsertRowid } = banco
      .prepare('INSERT INTO pessoas (email, hash) VALUES (?, ?)')
      .run(email, criarHash(senha));
    return { status: 201, corpo: { email }, entrarComo: Number(lastInsertRowid) };
  }

  function entrar({ corpo }) {
    const email = String(corpo?.email || '')
      .trim()
      .toLowerCase();
    const pessoa = banco.prepare('SELECT id, hash FROM pessoas WHERE email = ?').get(email);
    if (!pessoa || !confere(String(corpo?.senha || ''), pessoa.hash))
      return erro(401, 'E-mail ou senha inválidos.');
    return { status: 200, corpo: { email }, entrarComo: pessoa.id };
  }

  function criar({ corpo, pessoaId }) {
    const descricao = String(corpo?.descricao || '').trim();
    const { centavos, data } = corpo || {};
    if (!descricao) return erro(400, 'Descreva a despesa.');
    if (!Number.isInteger(centavos) || centavos <= 0)
      return erro(400, 'O valor precisa ser maior que zero.');
    if (!dataValida(data)) return erro(400, 'Informe uma data válida.');
    const { lastInsertRowid } = banco
      .prepare('INSERT INTO despesas (pessoa_id, descricao, centavos, data) VALUES (?, ?, ?, ?)')
      .run(pessoaId, descricao, centavos, data);
    return { status: 201, corpo: { id: Number(lastInsertRowid), descricao, centavos, data } };
  }

  function listar({ busca, pessoaId }) {
    const mes = String(busca?.mes || '');
    if (!mesValido(mes)) return erro(400, 'Informe o mês como 2026-05.');
    const despesas = banco
      .prepare(
        `SELECT id, descricao, centavos, data FROM despesas
         WHERE pessoa_id = ? AND substr(data, 1, 7) = ?
         ORDER BY data DESC, id DESC`,
      )
      .all(pessoaId, mes)
      .map((linha) => ({ ...linha }));
    const total = despesas.reduce((soma, despesa) => soma + despesa.centavos, 0);
    return {
      status: 200,
      corpo: { despesas, total, orcamento: orcamentoDe(pessoaId, mes, total) },
    };
  }

  function apagar({ pessoaId }, id) {
    const { changes } = banco
      .prepare('DELETE FROM despesas WHERE id = ? AND pessoa_id = ?')
      .run(id, pessoaId);
    return Number(changes) ? { status: 204 } : erro(404, 'Esta despesa não existe.');
  }

  function definirOrcamento({ corpo, pessoaId }) {
    const mes = String(corpo?.mes || '');
    const centavos = corpo?.centavos;
    if (!mesValido(mes)) return erro(400, 'Informe o mês como 2026-05.');
    if (!Number.isInteger(centavos) || centavos <= 0)
      return erro(400, 'O orçamento precisa ser maior que zero.');
    banco
      .prepare(
        `INSERT INTO orcamentos (pessoa_id, mes, centavos) VALUES (?, ?, ?)
         ON CONFLICT (pessoa_id, mes) DO UPDATE SET centavos = excluded.centavos`,
      )
      .run(pessoaId, mes, centavos);
    return { status: 200, corpo: { mes, centavos } };
  }

  function orcamentoDe(pessoaId, mes, total) {
    const linha = banco
      .prepare('SELECT centavos FROM orcamentos WHERE pessoa_id = ? AND mes = ?')
      .get(pessoaId, mes);
    if (!linha) return null;
    return { centavos: linha.centavos, passou: Math.max(0, total - linha.centavos) };
  }

  return function tratar(pedido) {
    const { metodo, caminho, pessoaId } = pedido;
    if (metodo === 'POST' && caminho === '/api/contas') return cadastrar(pedido);
    if (metodo === 'POST' && caminho === '/api/entrar') return entrar(pedido);
    if (!pessoaId) return erro(401, 'Entre para continuar.');

    if (caminho === '/api/despesas' && metodo === 'POST') return criar(pedido);
    if (caminho === '/api/despesas' && metodo === 'GET') return listar(pedido);
    if (caminho === '/api/orcamento' && metodo === 'PUT') return definirOrcamento(pedido);
    const id = /^\/api\/despesas\/(\d+)$/.exec(caminho)?.[1];
    if (id && metodo === 'DELETE') return apagar(pedido, Number(id));

    return erro(404, 'Este endereço não existe.');
  };
}
