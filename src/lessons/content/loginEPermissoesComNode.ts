import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'O login funciona, a tela está bonita, tudo certo. Aí alguém troca `/despesas/7` por `/despesas/8` no endereço e lê o gasto de outra pessoa. Este é o defeito de segurança mais comum em APIs, e aparece até em código de gente experiente. Aqui você vai causá-lo, consertá-lo e aprender a enxergá-lo num diff.',
  sections: [
    {
      id: 'duas-perguntas',
      title: 'Duas perguntas diferentes',
      blocks: [
        {
          type: 'analogy',
          title: 'O crachá e a porta',
          text: 'Na portaria do prédio conferem seu documento: **quem é você?** Lá dentro, o crachá abre o seu andar e não abre o cofre: **o que você pode fazer?** Passar pela portaria não dá direito ao cofre.',
        },
        {
          type: 'table',
          caption: 'Cada pergunta tem nome e resposta própria',
          head: ['Pergunta', 'Nome', 'Quando falha'],
          rows: [
            ['Quem é você?', 'Autenticação', '401: entre de novo'],
            [
              'Você pode fazer isto?',
              'Autorização',
              '403: você não pode, ou 404: não existe para você',
            ],
          ],
        },
        {
          type: 'classify',
          prompt: 'Que resposta a API deve dar?',
          buckets: ['401', '403 ou 404', '200'],
          items: [
            { text: 'Pedido sem nenhuma sessão', bucket: 0 },
            { text: 'Sessão vencida ontem', bucket: 0 },
            { text: 'Ana, com sessão válida, pede a despesa de Bento', bucket: 1 },
            { text: 'Ana, com sessão válida, pede a própria despesa', bucket: 2 },
          ],
          explanation:
            '401 é “não sei quem você é”. 403 é “sei, e não pode”. Muitas APIs usam 404 no lugar do 403 para nem revelar que aquele dado existe.',
        },
      ],
    },
    {
      id: 'senha',
      title: 'Guardar senha sem conhecer a senha',
      blocks: [
        {
          type: 'text',
          text: 'Se o banco vazar, ninguém pode ler as senhas, nem você. Por isso se guarda um **hash**: o resultado de uma conta fácil de fazer e inviável de desfazer. No login, refaz-se a conta com o que a pessoa digitou e comparam-se os resultados.',
        },
        {
          type: 'code',
          language: 'js',
          caption: 'Com o módulo `crypto`, que já vem no Node',
          code: `import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function criarHash(senha) {
  const sal = randomBytes(16).toString('hex');
  const hash = scryptSync(senha, sal, 64).toString('hex');
  return sal + ':' + hash;
}

export function confere(senha, guardado) {
  const [sal, hash] = guardado.split(':');
  const tentativa = scryptSync(senha, sal, 64);
  return timingSafeEqual(tentativa, Buffer.from(hash, 'hex'));
}`,
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Sal',
              text: 'Um texto aleatório por pessoa. Faz duas senhas iguais virarem hashes diferentes.',
            },
            {
              term: 'Conta lenta de propósito',
              text: '`scrypt`, `bcrypt` e `argon2` demoram um pouco. Para uma pessoa não faz diferença; para quem testa milhões de senhas, faz.',
            },
            {
              term: '`timingSafeEqual`',
              text: 'Compara sem dar pistas pelo tempo de resposta.',
            },
          ],
        },
        {
          type: 'quiz',
          question: 'Uma pessoa esqueceu a senha. O que um sistema bem feito consegue fazer?',
          options: [
            {
              text: 'Enviar a senha antiga por e-mail',
              feedback:
                'Se ele consegue enviar, é porque guarda a senha legível. É um sinal de alerta em qualquer site.',
            },
            {
              text: 'Enviar um link de uso único para criar uma senha nova',
              correct: true,
              feedback: 'Isso. Ninguém sabe a senha antiga, então só resta trocar.',
            },
            {
              text: 'Desfazer o hash para descobrir a senha',
              feedback: 'O hash foi escolhido justamente porque não dá para desfazer.',
            },
          ],
        },
      ],
    },
    {
      id: 'dono-do-dado',
      title: 'Confira o dono em toda rota',
      blocks: [
        {
          type: 'text',
          text: 'Nos exercícios abaixo, cada rota é uma função comum: recebe o pedido e devolve status e corpo. Assim você testa a regra sem ligar servidor. `req.usuario` já vem da sessão, então é confiável. O que está em `req.params` e `req.body` foi digitado por alguém, então **não é**.',
        },
        {
          type: 'playground',
          title: 'A despesa do vizinho',
          task: 'Feche a brecha. Responda 404 para dado de outra pessoa, como se ele não existisse.',
          report: {
            steps: 'Entrar como Ana e abrir `/despesas/2`, que é de Bento.',
            expected: '404, sem nenhum dado',
            observed: '200, com a farmácia de Bento',
          },
          js: `const despesas = [
  { id: 1, dono: 'ana', descricao: 'Mercado' },
  { id: 2, dono: 'bento', descricao: 'Farmácia' },
];

function verDespesa(req) {
  if (!req.usuario) return { status: 401 };
  const despesa = despesas.find((d) => d.id === Number(req.params.id));
  if (!despesa) return { status: 404 };
  return { status: 200, corpo: despesa };
}

console.log(verDespesa({ usuario: 'ana', params: { id: '2' } }));`,
          checks: [
            {
              label: 'Ana não vê a despesa de Bento',
              test: "return verDespesa({ usuario: 'ana', params: { id: '2' } }).status === 404;",
            },
            {
              label: 'Ana continua vendo a própria despesa',
              test: "return verDespesa({ usuario: 'ana', params: { id: '1' } }).status === 200;",
            },
            {
              label: 'Sem sessão continua dando 401',
              test: "return verDespesa({ params: { id: '1' } }).status === 401;",
            },
          ],
          hints: [
            'A função confere se há alguém logado. Ela confere **quem**?',
            'Você tem os dois lados: `despesa.dono` e `req.usuario`.',
            'Junte à condição do 404: `if (!despesa || despesa.dono !== req.usuario)`.',
          ],
          solution: {
            js: `const despesas = [
  { id: 1, dono: 'ana', descricao: 'Mercado' },
  { id: 2, dono: 'bento', descricao: 'Farmácia' },
];

function verDespesa(req) {
  if (!req.usuario) return { status: 401 };
  const despesa = despesas.find((d) => d.id === Number(req.params.id));
  if (!despesa || despesa.dono !== req.usuario) return { status: 404 };
  return { status: 200, corpo: despesa };
}

console.log(verDespesa({ usuario: 'ana', params: { id: '2' } }));`,
          },
        },
        {
          type: 'playground',
          title: 'Quem disse que você é o Bento?',
          task: 'O dono do dado não pode vir de quem está pedindo.',
          report: {
            steps:
              'Entrar como Ana e enviar `{ "dono": "bento", "descricao": "Pegadinha", "valor": 1 }`.',
            expected: 'A despesa é criada para Ana.',
            observed: 'A despesa aparece na conta de Bento.',
          },
          js: `const banco = [];

function criarDespesa(req) {
  if (!req.usuario) return { status: 401 };
  const { valor } = req.body;
  if (typeof valor !== 'number' || valor <= 0) return { status: 400 };
  const despesa = { dono: req.usuario, id: banco.length + 1, ...req.body };
  banco.push(despesa);
  return { status: 201, corpo: despesa };
}

console.log(
  criarDespesa({
    usuario: 'ana',
    body: { dono: 'bento', descricao: 'Pegadinha', valor: 1 },
  }),
);`,
          checks: [
            {
              label: 'A despesa fica com quem está logado',
              test: "return criarDespesa({ usuario: 'ana', body: { dono: 'bento', descricao: 'x', valor: 1 } }).corpo.dono === 'ana';",
            },
            {
              label: 'O id também não pode ser escolhido no pedido',
              test: "return criarDespesa({ usuario: 'ana', body: { id: 999, descricao: 'x', valor: 1 } }).corpo.id !== 999;",
            },
            {
              label: 'A descrição e o valor continuam sendo gravados',
              test: "const { corpo } = criarDespesa({ usuario: 'ana', body: { descricao: 'Café', valor: 7 } }); return corpo.descricao + corpo.valor === 'Café7';",
            },
          ],
          hints: [
            'Imprima a despesa criada. Quem escreveu `dono` por último?',
            '`...req.body` espalha **tudo** que veio no pedido por cima do que você definiu.',
            'Pegue só o que aceita: `const { descricao, valor } = req.body;` e monte o objeto campo a campo.',
          ],
          solution: {
            js: `const banco = [];

function criarDespesa(req) {
  if (!req.usuario) return { status: 401 };
  const { descricao, valor } = req.body;
  if (typeof valor !== 'number' || valor <= 0) return { status: 400 };
  const despesa = { id: banco.length + 1, dono: req.usuario, descricao, valor };
  banco.push(despesa);
  return { status: 201, corpo: despesa };
}

console.log(
  criarDespesa({
    usuario: 'ana',
    body: { dono: 'bento', descricao: 'Pegadinha', valor: 1 },
  }),
);`,
          },
        },
      ],
    },
    {
      id: 'ache-no-diff',
      title: 'Ache a brecha no diff',
      blocks: [
        {
          type: 'review',
          title: 'Rota para apagar despesa',
          context:
            'Uma IA implementou o pedido “rota para apagar despesa”. A tela só mostra o botão nas despesas da própria pessoa. `exigirLogin` recusa quem não tem sessão. Marque as linhas com problema.',
          file: 'rotas/despesas.js',
          language: 'js',
          lines: [
            { text: "import { banco } from '../banco.js';" },
            { text: '' },
            {
              kind: 'add',
              text: "rotas.delete('/despesas/:id', exigirLogin, async (req, res) => {",
              fine: 'Certa: a rota exige sessão antes de qualquer coisa.',
            },
            { kind: 'add', text: '  const id = Number(req.params.id);' },
            {
              kind: 'add',
              text: "  await banco.query('DELETE FROM despesas WHERE id = $1', [id]);",
              issue:
                'Apaga a despesa de qualquer pessoa. Falta o dono: `WHERE id = $1 AND usuario_id = $2`. Esconder o botão na tela não protege a API.',
            },
            {
              kind: 'add',
              text: '  console.log(req.headers.cookie);',
              issue: 'Grava a sessão da pessoa no log. Quem lê o log pode entrar na conta dela.',
            },
            {
              kind: 'add',
              text: '  res.status(204).end();',
              fine: '204 quer dizer “feito, sem corpo”. É a resposta comum para apagar.',
            },
            { kind: 'add', text: '});' },
          ],
          explanation:
            'Em toda rota com `:id`, procure o dono na consulta. Se ele não aparece no SQL nem numa conferência antes, a brecha está ali.',
        },
        {
          type: 'review',
          title: 'Login com mensagem mais clara',
          context:
            'O pedido era “melhorar as mensagens do login”. `confere` compara a senha com o hash guardado. Marque o que não deveria ser aprovado.',
          file: 'rotas/login.js',
          language: 'js',
          lines: [
            { text: "rotas.post('/login', async (req, res) => {" },
            { text: '  const pessoa = await buscarPorEmail(req.body.email);' },
            { kind: 'del', text: '  if (!pessoa || !confere(req.body.senha, pessoa.hash)) {' },
            {
              kind: 'del',
              text: "    return res.status(401).json({ erro: 'E-mail ou senha inválidos' });",
            },
            { kind: 'del', text: '  }' },
            {
              kind: 'add',
              text: "  if (!pessoa) return res.status(401).json({ erro: 'E-mail não cadastrado' });",
              issue:
                'Conta a qualquer um quais e-mails têm conta. A mensagem antiga, igual nos dois casos, era de propósito.',
            },
            {
              kind: 'add',
              text: '  if (!confere(req.body.senha, pessoa.hash)) {',
              fine: 'A comparação continua usando o hash. O problema está na mensagem, não aqui.',
            },
            {
              kind: 'add',
              text: "    return res.status(401).json({ erro: 'Senha errada, a conta é de ' + pessoa.nome });",
              issue: 'Revela o nome de quem é dono do e-mail para quem nem entrou.',
            },
            { kind: 'add', text: '  }' },
            {
              kind: 'add',
              text: '  req.session.usuarioId = pessoa.id;',
              fine: 'Certa: a sessão guarda só o id, e só depois de conferir a senha.',
            },
            { text: '  res.status(204).end();' },
            { text: '});' },
          ],
          explanation:
            'Mensagem clara para a pessoa e silêncio para quem ataca: “E-mail ou senha inválidos” e um link para redefinir a senha resolvem os dois.',
        },
        {
          type: 'explain',
          prompt:
            'Escreva o comentário de revisão para a primeira rota: o que acontece, como reproduzir e o que você pede.',
          points: [
            'Descreve o efeito: qualquer pessoa logada apaga dado de outra',
            'Mostra como reproduzir com duas contas',
            'Pede uma mudança concreta e um teste',
          ],
          model:
            'Com duas contas dá para reproduzir: Ana cria uma despesa, Bento envia `DELETE /despesas/ID` com o id dela, e a despesa some. A consulta precisa filtrar também pelo dono e responder 404 quando nada for apagado. Pode incluir um teste com as duas contas?',
        },
      ],
    },
  ],
  recap: [
    'Autenticação responde quem é a pessoa; autorização responde o que ela pode fazer.',
    'Senha se guarda como hash com sal, numa conta lenta de propósito.',
    'O dono do dado vem da sessão, nunca do que a pessoa enviou.',
    'Esconder o botão não protege: a regra precisa estar na API, em toda rota.',
  ],
  cards: [
    {
      id: '401-403',
      front: 'Qual é a diferença entre 401 e 403?',
      back: '401: não sei quem você é. 403: sei quem é, e você não pode.',
    },
    {
      id: 'dono-no-sql',
      front: 'O que procurar em toda rota com `:id`?',
      back: 'A conferência do dono, no SQL (`AND usuario_id = $2`) ou antes de responder.',
    },
    {
      id: 'sal',
      front: 'Para que serve o sal no hash da senha?',
      back: 'Para que senhas iguais virem hashes diferentes e tabelas prontas de hashes não sirvam.',
    },
    {
      id: 'body-espalhado',
      front: 'Por que `{ dono: usuario, ...req.body }` é perigoso?',
      back: 'Porque o corpo do pedido sobrescreve o que você definiu, inclusive o dono. Escolha campo a campo.',
    },
    {
      id: 'mensagem-login',
      front: 'Por que o login não deve dizer “e-mail não cadastrado”?',
      back: 'Porque revela quais e-mails têm conta. Use a mesma mensagem para e-mail ou senha errados.',
    },
  ],
  mission: {
    title: 'Ataque o seu próprio projeto',
    text: 'Só no seu projeto e com contas criadas por você.',
    steps: [
      'Crie duas contas e uma despesa em cada',
      'Com a primeira, tente ler, mudar e apagar a despesa da segunda pelo endereço da API',
      'Envie um pedido de criação com o `dono` da outra conta no corpo',
      'Para cada tentativa que passou, escreva o teste e corrija',
    ],
  },
  sources: [
    {
      title: 'OWASP: falha de autorização em nível de objeto (em inglês)',
      url: 'https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/',
    },
    {
      title: 'OWASP: como guardar senhas (em inglês)',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
    },
    { title: 'Node.js: crypto (em inglês)', url: 'https://nodejs.org/api/crypto.html' },
  ],
};
