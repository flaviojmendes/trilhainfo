import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: '“Coloca um filtro por mês.” Parece claro, até alguém perguntar: mês de quando a despesa foi feita ou lançada? E se não houver nenhuma? O total muda junto? Quem não pergunta, adivinha. Uma IA **sempre** adivinha, e entrega o palpite com cara de pronto. Saber pedir virou parte do trabalho de programar.',
  sections: [
    {
      id: 'o-que-falta-no-pedido',
      title: 'O que falta no pedido',
      blocks: [
        {
          type: 'text',
          text: 'Um pedido bom cabe em meia página e responde cinco coisas. Ele serve igual para uma colega e para um agente.',
        },
        {
          type: 'steps',
          items: [
            { title: 'Problema', text: 'Quem precisa disso e o que não consegue fazer hoje.' },
            {
              title: 'Comportamento',
              text: 'O que passa a acontecer, em frases que dá para conferir.',
            },
            { title: 'Exemplos', text: 'Entrada e saída, incluindo o vazio e o limite.' },
            {
              title: 'O que não muda',
              text: 'Arquivos, regras e telas que devem ficar como estão.',
            },
            {
              title: 'Como conferir',
              text: 'O comando, o teste ou os cliques que provam que ficou pronto.',
            },
          ],
        },
        {
          type: 'classify',
          prompt: 'Dá para conferir se cada frase foi cumprida?',
          buckets: ['Dá para conferir', 'Cada um entende de um jeito'],
          items: [
            { text: '“O filtro deve ser intuitivo”', bucket: 1 },
            { text: '“Sem despesas no mês, aparece ‘Nenhuma despesa em maio’”', bucket: 0 },
            { text: '“Deixar mais rápido”', bucket: 1 },
            { text: '“O total mostrado é o das despesas filtradas”', bucket: 0 },
            { text: '“Tratar os erros direito”', bucket: 1 },
            {
              text: '“Se a API falhar, a lista anterior continua na tela com um aviso”',
              bucket: 0,
            },
          ],
          explanation:
            'O truque é imaginar alguém discordando. Se duas pessoas podem olhar a mesma tela e discordar se ficou pronto, a frase ainda não é um requisito.',
        },
        {
          type: 'quiz',
          question: 'Qual pergunta vale mais fazer antes de começar o filtro por mês?',
          options: [
            {
              text: '“Que cor o botão deve ter?”',
              feedback: 'Dá para mudar depois em um minuto. Siga o padrão do projeto e avance.',
            },
            {
              text: '“Uma despesa de 31 de maio lançada em 2 de junho entra em qual mês?”',
              correct: true,
              feedback:
                'Isso. A resposta muda a consulta, o banco e o total. É caro descobrir depois de pronto.',
            },
            {
              text: '“Posso usar a biblioteca nova que vi ontem?”',
              feedback:
                'Isso é sobre você, não sobre o problema. Comece com o que o projeto já usa.',
            },
          ],
        },
      ],
    },
    {
      id: 'exemplos-fecham-brechas',
      title: 'Exemplos fecham as brechas',
      blocks: [
        {
          type: 'text',
          text: 'Frases têm brechas; exemplos não. Um bom exemplo é aquele que só a interpretação certa acerta. Abaixo, quatro pessoas leram o mesmo pedido, “mostre as despesas de maio”, e implementaram quatro coisas.',
        },
        {
          type: 'playground',
          title: 'Escolha os exemplos que eliminam os mal-entendidos',
          task: 'Complete `exemplos` com despesas e diga se cada uma entra no filtro **maio de 2026**. A página testa seus exemplos contra a leitura certa e três leituras erradas.',
          js: `// O que o time combinou: vale a data da compra, só maio de 2026.
// Cada exemplo: [data da compra, data do lançamento, entra no filtro?]
const exemplos = [
  ['2026-05-10', '2026-05-10', true],
];

function concorda(filtro) {
  return exemplos.every(([compra, lancamento, entra]) => filtro(compra, lancamento) === entra);
}

console.log(exemplos.length + ' exemplo(s)');`,
          checks: [
            {
              label: 'A leitura certa concorda com todos os exemplos',
              test: "return exemplos.length > 1 && concorda((compra) => compra.startsWith('2026-05'));",
            },
            {
              label: 'Elimina quem usou a data do lançamento',
              test: "return !concorda((compra, lancamento) => lancamento.startsWith('2026-05'));",
            },
            {
              label: 'Elimina quem esqueceu o ano',
              test: "return !concorda((compra) => compra.slice(5, 7) === '05');",
            },
            {
              label: 'Elimina quem perdeu o último dia do mês',
              test: "return !concorda((compra) => compra >= '2026-05-01' && compra < '2026-05-31');",
            },
          ],
          hints: [
            'Pense em cada leitura errada e invente uma despesa em que ela responde diferente do combinado.',
            'Para separar compra de lançamento, as duas datas precisam cair em meses diferentes.',
            "Faltam três: uma compra em `'2026-05-31'` lançada em junho, e uma compra em maio de 2025, que não entra.",
          ],
          solution: {
            js: `// O que o time combinou: vale a data da compra, só maio de 2026.
// Cada exemplo: [data da compra, data do lançamento, entra no filtro?]
const exemplos = [
  ['2026-05-10', '2026-05-10', true],
  ['2026-05-31', '2026-06-02', true],
  ['2026-04-30', '2026-05-02', false],
  ['2025-05-10', '2025-05-10', false],
];

function concorda(filtro) {
  return exemplos.every(([compra, lancamento, entra]) => filtro(compra, lancamento) === entra);
}

console.log(exemplos.length + ' exemplo(s)');`,
          },
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Os exemplos viram testes',
          text: 'Peça ao agente para transformar os seus exemplos em testes **antes** de implementar, e para não mudá-los depois. Se ele precisar mudar um exemplo para passar, é hora de conversar.',
        },
      ],
    },
    {
      id: 'limites-e-tamanho',
      title: 'Limites e tamanho',
      blocks: [
        {
          type: 'codeTabs',
          caption: 'O mesmo pedido, vago e pronto para delegar',
          tabs: [
            {
              label: 'Vago',
              language: 'text',
              code: 'Adicione um filtro por mês na lista de despesas. Capriche no código e trate os erros.',
            },
            {
              label: 'Pronto para delegar',
              language: 'text',
              code: `Problema: com 200 despesas, a pessoa não consegue ver só um mês.

Comportamento:
- Um seletor com os meses que têm despesa, o mais recente primeiro.
- Vale a data da compra, não a do lançamento.
- O total mostrado é o das despesas filtradas.

Exemplos:
- compra 2026-05-31, lançada 2026-06-02: entra em maio de 2026
- compra 2025-05-10: não entra em maio de 2026
- mês sem despesas: "Nenhuma despesa neste mês"

Não muda: a API, o formulário e as dependências do projeto.

Confira com: npm test, e abrindo a lista só com o teclado.
Antes de implementar, liste o que ficou ambíguo e espere a minha resposta.`,
            },
          ],
        },
        {
          type: 'text',
          text: 'Repare na última linha. Ela transforma o palpite em pergunta. E repare no tamanho: uma tarefa que você consegue **revisar em 15 minutos**. Se o diff passar de umas 200 linhas, divida.',
        },
        {
          type: 'order',
          prompt:
            'O pedido completo é “controle de despesas com filtro, gráfico e exportação”. Em que ordem dividir?',
          items: [
            'Filtro por mês, com os exemplos combinados',
            'Total do mês filtrado',
            'Gráfico que usa a mesma lista filtrada',
            'Exportação do que está na tela',
          ],
          explanation:
            'Cada parte funciona sozinha e a seguinte usa a anterior. Se o prazo acabar no meio, o que está pronto já serve.',
        },
        {
          type: 'explain',
          prompt:
            'Escreva uma especificação curta para: “avisar quando a pessoa passar do orçamento do mês”.',
          points: [
            'Diz quando o aviso aparece, inclusive no valor exato do orçamento',
            'Traz pelo menos um exemplo com números',
            'Diz o que acontece sem orçamento definido',
            'Diz o que não muda e como conferir',
          ],
          model:
            'Problema: a pessoa só percebe o excesso no fim do mês. Quando o total do mês **passar** do orçamento, mostrar “Você passou R$ X do orçamento” acima da lista. Orçamento 500 e total 500: sem aviso. Total 520: “Você passou R$ 20,00”. Sem orçamento definido, nada aparece. Não muda a API nem o cálculo do total. Conferir com os três casos nos testes.',
        },
      ],
    },
  ],
  recap: [
    'Um pedido bom diz problema, comportamento, exemplos, o que não muda e como conferir.',
    'Requisito é o que duas pessoas conseguem conferir sem discordar.',
    'O melhor exemplo é o que só a interpretação certa acerta.',
    'Peço as dúvidas antes do código e divido até caber numa revisão de 15 minutos.',
  ],
  cards: [
    {
      id: 'cinco-partes',
      front: 'Quais são as cinco partes de um pedido bem especificado?',
      back: 'Problema, comportamento, exemplos, o que não muda e como conferir.',
    },
    {
      id: 'requisito-conferivel',
      front: 'Como saber se uma frase é um requisito de verdade?',
      back: 'Duas pessoas olhando o resultado conseguem concordar se foi cumprida.',
    },
    {
      id: 'exemplo-bom',
      front: 'O que faz um exemplo ser bom?',
      back: 'As interpretações erradas falham nele. Limites, vazio e casos que separam duas leituras.',
    },
    {
      id: 'ambiguo',
      front: 'Que linha no fim do pedido evita palpites de um agente?',
      back: '“Antes de implementar, liste o que ficou ambíguo e espere a minha resposta.”',
    },
    {
      id: 'tamanho',
      front: 'Qual é o tamanho certo de uma tarefa para delegar?',
      back: 'O que você consegue revisar em cerca de 15 minutos. Passou disso, divida.',
    },
  ],
  mission: {
    title: 'O mesmo pedido, duas vezes',
    text: 'Use o seu controle de despesas, numa branch separada.',
    steps: [
      'Peça a um agente uma melhoria em uma frase só e guarde o diff',
      'Desfaça, escreva a especificação completa e peça de novo',
      'Compare: quantas decisões a ferramenta tomou sozinha em cada vez?',
      'Guarde a especificação no projeto; ela entra no registro de decisões',
    ],
  },
  sources: [
    {
      title: 'OpenAI: times de engenharia com agentes (em inglês)',
      url: 'https://developers.openai.com/codex/guides/build-ai-native-engineering-team',
    },
    {
      title: 'Claude Code: boas práticas (em inglês)',
      url: 'https://code.claude.com/docs/en/best-practices',
    },
  ],
};
