import { confere, criarHash } from './senha.js';

const erro = (status, mensagem) => ({ status, corpo: { erro: mensagem } });

/**
 * Recebe { metodo, caminho, busca, corpo, pessoaId } e devolve { status, corpo }.
 * `pessoaId` vem da sessão, então é confiável. `corpo` e `busca` foram digitados por alguém.
 */
export function criarApi(banco) {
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

  return function tratar(pedido) {
    const { metodo, caminho, pessoaId } = pedido;
    if (metodo === 'POST' && caminho === '/api/contas') return cadastrar(pedido);
    if (metodo === 'POST' && caminho === '/api/entrar') return entrar(pedido);
    if (!pessoaId) return erro(401, 'Entre para continuar.');

    // Seu trabalho começa aqui. Leia test/api.js e crie uma função para cada rota:
    //   POST   /api/despesas            cria
    //   GET    /api/despesas?mes=2026-05 lista do mês, com o total
    //   DELETE /api/despesas/:id        apaga

    return erro(404, 'Este endereço não existe.');
  };
}
