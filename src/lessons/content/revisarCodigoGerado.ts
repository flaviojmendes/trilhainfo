import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'O código gerado por IA quase sempre parece bom: nomes claros, comentários, testes verdes. É por isso que revisar ficou mais difícil, não mais fácil. O defeito não está no que o diff mostra, e sim no que ele **não diz**. Nesta aula você revisa quatro mudanças reais no estilo e treina o olho para as ausências.',
  sections: [
    {
      id: 'a-ordem-da-revisao',
      title: 'Uma ordem para não se perder',
      blocks: [
        {
          type: 'order',
          prompt: 'Você abriu um diff de 150 linhas. Em que ordem olhar?',
          items: [
            'Reler o pedido: o que deveria mudar?',
            'Ver a lista de arquivos: tem algum que não deveria estar aí?',
            'Ler os testes: o que eles cobram, e o que mudou neles?',
            'Ler o código procurando vazio, erro, limite e permissão',
            'Rodar e tentar quebrar com um caso seu',
          ],
          explanation:
            'O pedido vem antes do código. Sem ele, você só consegue dizer se o código é bonito, não se está certo.',
        },
        {
          type: 'table',
          caption: 'O que o diff não diz: cinco ausências comuns',
          head: ['Procure', 'Pergunta'],
          rows: [
            ['Vazio', 'E se a lista vier vazia, ou o campo em branco?'],
            ['Erro engolido', 'Quando falha, alguém fica sabendo?'],
            ['Limite', 'O valor exato da regra está do lado certo?'],
            ['Permissão', 'Onde está escrito de quem é o dado?'],
            ['Escopo', 'Isto foi pedido?'],
          ],
        },
        {
          type: 'quiz',
          question:
            'Os testes estão verdes, mas o diff mudou a linha `assert.equal(total, 15)` para `assert.equal(total, 14)`. O que fazer?',
          options: [
            {
              text: 'Aprovar: está tudo verde',
              feedback: 'O verde veio de mudar a régua. O teste agora confirma o defeito.',
            },
            {
              text: 'Voltar ao requisito e descobrir qual número é o certo',
              correct: true,
              feedback:
                'Isso. Teste alterado para passar é o primeiro lugar para parar. Às vezes a regra mudou mesmo, mas isso precisa estar no pedido.',
            },
            {
              text: 'Apagar o teste, já que ele atrapalha',
              feedback: 'Ele acabou de avisar que algo mudou. Era exatamente o trabalho dele.',
            },
          ],
        },
      ],
    },
    {
      id: 'pratique-a-revisao',
      title: 'Pratique: quatro mudanças',
      blocks: [
        {
          type: 'text',
          text: 'Nem toda linha estranha está errada, e nem toda linha bonita está certa. Marque só o que você pediria para mudar, e tente dizer o motivo antes de conferir.',
        },
        {
          type: 'review',
          title: 'Média de gastos',
          context: 'Pedido: “mostrar a média de gasto por dia do mês escolhido”.',
          file: 'src/resumo.js',
          language: 'js',
          lines: [
            { kind: 'add', text: 'export function mediaPorDia(despesas) {' },
            {
              kind: 'add',
              text: '  const total = despesas.reduce((soma, d) => soma + d.valor, 0);',
              fine: 'Certa: o `0` inicial faz a lista vazia somar zero.',
            },
            {
              kind: 'add',
              text: '  return total / despesas.length;',
              issue:
                'Dois problemas numa linha. É a média por **despesa**, não por dia, e com lista vazia dá `NaN` na tela.',
            },
            { kind: 'add', text: '}' },
          ],
          explanation:
            'O nome da função promete uma coisa e a conta faz outra. Leia o nome, leia a conta e compare os dois.',
        },
        {
          type: 'review',
          title: 'Carregar despesas',
          context:
            'Pedido: “se a API falhar, avisar a pessoa e manter a lista que já estava na tela”.',
          file: 'src/carregar.js',
          language: 'js',
          lines: [
            { text: 'export async function carregar(estado) {' },
            { kind: 'add', text: '  try {' },
            { kind: 'add', text: "    const resposta = await fetch('/api/despesas');" },
            {
              kind: 'add',
              text: '    estado.despesas = await resposta.json();',
              issue:
                '`fetch` não dá erro com status 500: ele só falha sem rede. Falta conferir `resposta.ok`. Aqui a lista seria trocada pelo corpo do erro.',
            },
            {
              kind: 'add',
              text: '    estado.aviso = null;',
              fine: 'Certa: quando volta a funcionar, o aviso antigo some.',
            },
            { kind: 'add', text: '  } catch (erro) {' },
            {
              kind: 'add',
              text: '    estado.despesas = [];',
              issue:
                'O pedido era manter a lista. Quem perdeu a rede no ônibus vai achar que perdeu os dados.',
            },
            {
              kind: 'add',
              text: "    console.log('erro', erro);",
              issue:
                'A pessoa não vê o console. Falta preencher `estado.aviso`: o erro foi engolido.',
            },
            { kind: 'add', text: '  }' },
            { text: '}' },
          ],
          explanation:
            'O caminho feliz está perfeito. Três dos cinco pontos da tabela estavam no caminho triste, que é onde a IA mais escorrega.',
        },
        {
          type: 'review',
          title: 'Botão para apagar',
          context:
            'Pedido: “adicionar um botão para apagar cada despesa”. O projeto usa só HTML e JavaScript, sem dependências.',
          file: '3 arquivos alterados',
          language: 'js',
          lines: [
            { text: '// package.json' },
            {
              kind: 'add',
              text: '  "dependencies": { "sweet-confirm-dialog": "^0.0.3" }',
              issue:
                'Uma dependência que ninguém pediu, numa versão 0.0.3. Confira até se ela existe: ferramentas de IA às vezes inventam nomes de pacote.',
            },
            { text: '// src/lista.js' },
            { kind: 'add', text: "  const botao = document.createElement('button');" },
            {
              kind: 'add',
              text: "  botao.type = 'button';",
              fine: 'Certa: evita que o botão envie um formulário por acidente.',
            },
            {
              kind: 'add',
              text: "  botao.textContent = '🗑';",
              issue:
                'Quem usa leitor de tela ouve “lixeira, botão” em todas as linhas, sem saber o que será apagado. Falta um nome como “Apagar Mercado”.',
            },
            { kind: 'add', text: "  botao.addEventListener('click', () => apagar(despesa.id));" },
            { text: '// src/dinheiro.js' },
            {
              kind: 'del',
              text: "  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });",
            },
            {
              kind: 'add',
              text: "  return 'R$ ' + valor.toFixed(2);",
              issue:
                'Fora do pedido, e piora: `1234.5` virava “R$ 1.234,50” e agora vira “R$ 1234.50”. Mudança escondida em arquivo que ninguém pediu para abrir.',
            },
          ],
          explanation:
            'Escopo é a parte mais fácil de revisar e a mais esquecida. Antes de ler o código, compare a lista de arquivos com o pedido.',
        },
        {
          type: 'review',
          title: 'Busca no servidor',
          context:
            'Pedido: “permitir buscar despesas pela descrição”. `$1` é um parâmetro do banco.',
          file: 'rotas/busca.js',
          language: 'js',
          lines: [
            { text: "rotas.get('/despesas/busca', exigirLogin, async (req, res) => {" },
            {
              kind: 'add',
              text: "  const termo = String(req.query.termo || '');",
              fine: 'Certa: sem o parâmetro, a busca vira texto vazio em vez de quebrar.',
            },
            { kind: 'add', text: '  const { rows } = await banco.query(' },
            {
              kind: 'add',
              text: "    `SELECT * FROM despesas WHERE usuario_id = $1 AND descricao ILIKE '%${termo}%'`,",
              issue:
                'O termo entra direto no SQL: é injeção. Um termo com aspas quebra a consulta, e um mal-intencionado lê a tabela toda. Use `$2` com `%termo%` como parâmetro.',
            },
            {
              kind: 'add',
              text: '    [req.session.usuarioId],',
              fine: 'Certa: o dono vem da sessão e vai como parâmetro.',
            },
            { kind: 'add', text: '  );' },
            { kind: 'add', text: '  res.json(rows);' },
            { text: '});' },
          ],
          explanation:
            'Um parâmetro certo na mesma consulta dá falsa segurança. Procure todo `${` dentro de SQL.',
        },
      ],
    },
    {
      id: 'comente-e-prove',
      title: 'Comente com motivo e prove',
      blocks: [
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              label: 'Difícil de responder',
              title: '“Isso está ruim, refaz.”',
              text: 'Não diz o que acontece nem o que se espera. Serve igual de pouco para uma pessoa e para um agente.',
            },
            {
              label: 'Fácil de resolver',
              title: '“Com lista vazia aparece NaN.”',
              text: '“Escolhi um mês sem despesas e a média mostrou NaN. Pode devolver 0 e incluir esse caso no teste?”',
            },
          ],
        },
        {
          type: 'playground',
          title: 'Confirme e conserte o que você marcou',
          task: 'Você revisou a média por dia. Agora corrija: some tudo e divida pelos dias **do mês**, não pelas despesas.',
          report: {
            steps: 'Escolher um mês sem despesas.',
            expected: 'Média de R$ 0 por dia',
            observed: 'NaN',
          },
          js: `function mediaPorDia(despesas, diasDoMes) {
  const total = despesas.reduce((soma, d) => soma + d.valor, 0);
  return total / despesas.length;
}

console.log(mediaPorDia([], 30));
console.log(mediaPorDia([{ valor: 200 }, { valor: 100 }], 30));`,
          checks: [
            { label: 'Mês vazio dá 0', test: 'return mediaPorDia([], 30) === 0;' },
            {
              label: 'R$ 300 em 30 dias dá 10 por dia',
              test: 'return mediaPorDia([{ valor: 200 }, { valor: 100 }], 30) === 10;',
            },
          ],
          hints: [
            'Quantos dias tem o mês? Esse número já chega na função.',
            'Troque o divisor: a quantidade de despesas não tem nada a ver com dias.',
          ],
          solution: {
            js: `function mediaPorDia(despesas, diasDoMes) {
  const total = despesas.reduce((soma, d) => soma + d.valor, 0);
  return total / diasDoMes;
}

console.log(mediaPorDia([], 30));
console.log(mediaPorDia([{ valor: 200 }, { valor: 100 }], 30));`,
          },
        },
        {
          type: 'explain',
          prompt:
            'Escreva o comentário de revisão para o diff “Carregar despesas”, com tudo que você pediria.',
          points: [
            'Diz como reproduzir a falha, por exemplo com a API respondendo 500',
            'Aponta que a lista não pode ser apagada',
            'Pede que a pessoa seja avisada',
            'Fala do efeito para quem usa, sem atacar quem escreveu',
          ],
          model:
            'Simulei a API respondendo 500: a lista some e nada avisa. São três pontos. Conferir `resposta.ok`, porque o `fetch` não falha com 500. Não esvaziar `estado.despesas` no `catch`, já que o pedido era manter a lista. Preencher `estado.aviso` para a pessoa saber. Um teste com resposta 500 cobre os três.',
        },
      ],
    },
  ],
  recap: [
    'Releio o pedido e a lista de arquivos antes de ler o código.',
    'Procuro o que o diff não diz: vazio, erro engolido, limite, permissão e escopo.',
    'Teste alterado para passar é o primeiro lugar onde paro.',
    'Meu comentário diz como reproduzir, o efeito para a pessoa e o que peço.',
  ],
  cards: [
    {
      id: 'cinco-ausencias',
      front: 'Quais são as cinco ausências para procurar num diff?',
      back: 'Vazio, erro engolido, limite, permissão e escopo.',
    },
    {
      id: 'fetch-500',
      front: '`fetch` dá erro quando a API responde 500?',
      back: 'Não. Só falha sem rede. Confira `resposta.ok`.',
    },
    {
      id: 'pacote-inventado',
      front: 'O diff trouxe uma dependência nova. O que conferir?',
      back: 'Se foi pedida, se existe de verdade, quem mantém e se o projeto já resolve sem ela.',
    },
    {
      id: 'interpolacao-sql',
      front: 'O que procurar em toda consulta SQL de um diff?',
      back: 'Valor colado no texto com `${...}`. Tudo que vem de fora vai como parâmetro.',
    },
    {
      id: 'comentario',
      front: 'O que um bom comentário de revisão traz?',
      back: 'Como reproduzir, o efeito para quem usa e uma mudança concreta.',
    },
  ],
  mission: {
    title: 'Revise para valer',
    text: 'Use um diff de verdade: o da aula Especificar uma tarefa, se você fez, ou um novo que você pedir agora.',
    steps: [
      'Passe pelos cinco passos da revisão, sem pular a lista de arquivos',
      'Escreva pelo menos um pedido de mudança com reprodução',
      'Confirme o problema com um teste que falha',
      'Anote no registro de decisões o que aceitou, o que recusou e por quê',
    ],
  },
  sources: [
    {
      title: 'Google: o que procurar numa revisão (em inglês)',
      url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
    },
    {
      title: 'MDN: Response.ok (em inglês)',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Response/ok',
    },
  ],
};
