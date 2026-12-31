import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'No primeiro dia de trabalho ninguém entrega uma pasta vazia. Entregam um projeto com centenas de arquivos, escritos por gente que talvez já tenha saído, e pedem uma mudança pequena. Quem tenta entender tudo trava. Quem sabe **seguir um fio** resolve antes do almoço. É esse jeito de ler que você treina aqui.',
  sections: [
    {
      id: 'ache-a-entrada',
      title: 'Ache a entrada, siga um dado',
      blocks: [
        {
          type: 'analogy',
          title: 'Metrô em cidade desconhecida',
          text: 'Você não decora o mapa inteiro do metrô para ir a um lugar. Acha onde está, acha onde quer chegar e segue uma linha. Código é igual: escolha um caminho e ignore o resto por enquanto.',
        },
        {
          type: 'steps',
          items: [
            {
              title: 'Entrada',
              text: 'O que começa tudo? Um clique, um pedido à API, o carregamento da página.',
            },
            {
              title: 'Dado',
              text: 'Que informação entra, e com que formato? Texto, número, lista?',
            },
            {
              title: 'Transformações',
              text: 'Por quais funções ela passa, e o que cada uma devolve?',
            },
            { title: 'Saída', text: 'Onde ela termina? Na tela, no banco, na resposta?' },
          ],
        },
        {
          type: 'trace',
          caption: 'Siga o texto digitado até ele virar uma despesa na lista',
          code: `function lerValor(texto) {
  return Number(texto.replace(',', '.'));
}

function adicionar(lista, descricao, texto) {
  const valor = lerValor(texto);
  return [...lista, { descricao, valor }];
}

const lista = adicionar([], 'Café', '7,50');`,
          steps: [
            {
              line: 10,
              note: 'A entrada: alguém chamou `adicionar` com um texto, `"7,50"`. Ainda não é número.',
              memory: [['texto', '"7,50"']],
            },
            {
              line: 6,
              note: 'O dado vai para `lerValor`. Siga só ele.',
              memory: [['texto', '"7,50"']],
            },
            {
              line: 2,
              note: 'A vírgula vira ponto e o texto vira número. Aqui o tipo muda.',
              memory: [
                ['texto', '"7,50"'],
                ['devolve', '7.5'],
              ],
            },
            {
              line: 7,
              note: 'Uma lista nova é criada com tudo que havia antes e mais um item. A lista antiga não mudou.',
              memory: [
                ['valor', '7.5'],
                ['devolve', '[{ descricao: "Café", valor: 7.5 }]'],
              ],
            },
            {
              line: 10,
              note: 'A saída: `lista` tem um item. Você entendeu o caminho sem ler mais nada do projeto.',
              memory: [['lista', '[{ descricao: "Café", valor: 7.5 }]']],
            },
          ],
        },
      ],
    },
    {
      id: 'preveja-antes-de-rodar',
      title: 'Preveja antes de rodar',
      blocks: [
        {
          type: 'text',
          text: 'Rodar o código e pensar “ah, claro” engana. Escreva o que você **acha** que sai e só depois confira. Quando errar, você achou exatamente o que ainda não entende.',
        },
        {
          type: 'predict',
          language: 'js',
          code: `const despesas = [
  { descricao: 'Mercado', valor: 230 },
  { descricao: 'Café', valor: 7 },
  { descricao: 'Ônibus', valor: 5 },
];

const caras = despesas.filter((d) => d.valor > 6);
console.log(caras.length);
console.log(caras[1].descricao);`,
          answer: '2\nCafé',
          explanation:
            '`filter` devolve uma lista nova só com quem passou no teste: Mercado e Café. A contagem começa em zero, então `caras[1]` é o segundo item.',
        },
        {
          type: 'predict',
          language: 'js',
          prompt: 'Este engana muita gente. O que aparece?',
          code: `const original = { nome: 'Lia', saldo: 10 };
const copia = original;
copia.saldo = 0;

console.log(original.saldo);`,
          answer: '0',
          explanation:
            '`copia = original` não copia o objeto: os dois nomes apontam para o mesmo. Para copiar de verdade, use `{ ...original }`. Muito defeito em código alheio nasce aqui.',
        },
        {
          type: 'predict',
          language: 'js',
          code: `function desconto(total, cupom) {
  if (cupom === 'VOLTA10') return total * 0.9;
  if (total > 100) return total - 5;
  return total;
}

console.log(desconto(200, 'VOLTA10'));
console.log(desconto(100));`,
          answer: '180\n100',
          explanation:
            'No primeiro caso o `return` do cupom encerra a função: a regra dos 5 reais nem é lida. No segundo, 100 não é **maior** que 100. Limites como esse merecem sempre uma conferida.',
        },
      ],
    },
    {
      id: 'pergunte-ao-codigo',
      title: 'Pergunte ao código, não reescreva',
      blocks: [
        {
          type: 'text',
          text: 'A vontade de quem chega é refazer “do jeito certo”. Resista. Código estranho às vezes guarda uma regra que alguém aprendeu do pior jeito. Antes de mudar uma linha, responda: quem usa isto, e o que quebra se eu mexer?',
        },
        {
          type: 'table',
          caption: 'Quatro perguntas e onde achar a resposta',
          head: ['Pergunta', 'Onde procurar'],
          rows: [
            ['Quem chama esta função?', 'Busca do editor pelo nome dela em todo o projeto'],
            ['Que valores chegam aqui?', '`console.log` na primeira linha, ou um breakpoint'],
            ['O que deveria acontecer?', 'Testes com o nome da função, README'],
            ['Por que está assim?', '`git log` ou `git blame` no arquivo'],
          ],
        },
        {
          type: 'quiz',
          question:
            'Você acha `if (dia === 31) dia = 30;` sem nenhum comentário, num cálculo de vencimento. O que fazer primeiro?',
          options: [
            {
              text: 'Apagar: é claramente um erro de quem escreveu',
              feedback:
                'Talvez seja, talvez seja a regra do banco para meses comerciais. Apagar sem saber é apostar com o dinheiro de outra pessoa.',
            },
            {
              text: 'Ver no `git blame` quando e por que a linha entrou, e quem usa o resultado',
              correct: true,
              feedback:
                'Isso. A mensagem do commit costuma contar a história. Se não contar, a pergunta para o time já vem pronta.',
            },
            {
              text: 'Pedir para a IA reescrever a função inteira',
              feedback:
                'Ela também não conhece a regra, e provavelmente vai apagá-la com uma explicação convincente.',
            },
          ],
        },
        {
          type: 'playground',
          title: 'Uma mudança pequena em código alheio',
          task: 'Você não precisa entender cada linha. Siga o caminho do `frete` e mude o mínimo.',
          report: {
            steps: 'Compra de exatamente R$ 150,00.',
            expected: 'Frete grátis: a regra do site diz “a partir de R$ 150”.',
            observed: 'O frete de R$ 18 foi cobrado.',
          },
          js: `const REGRAS = { freteGratisDesde: 150, freteFixo: 18 };

function subtotal(itens) {
  return itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function frete(valor) {
  // clientes do interior reclamaram em 2024, ver #218
  if (valor === 0) return 0;
  return valor > REGRAS.freteGratisDesde ? 0 : REGRAS.freteFixo;
}

function resumo(itens) {
  const produtos = subtotal(itens);
  const entrega = frete(produtos);
  return { produtos, entrega, total: produtos + entrega };
}

console.log(resumo([{ preco: 75, quantidade: 2 }]));`,
          checks: [
            {
              label: 'Compra de R$ 150 tem frete grátis',
              test: 'return resumo([{ preco: 75, quantidade: 2 }]).entrega === 0;',
            },
            {
              label: 'Compra de R$ 149 continua pagando R$ 18',
              test: 'return resumo([{ preco: 149, quantidade: 1 }]).entrega === 18;',
            },
            {
              label: 'Carrinho vazio continua sem frete',
              test: 'return resumo([]).total === 0;',
            },
          ],
          hints: [
            'Comece pela saída errada: quem calcula `entrega`? Vá até essa função e pare nela.',
            'Troque os nomes pelos valores do relato: `150 > 150` é verdadeiro ou falso?',
            '“A partir de” inclui o próprio valor. O operador que inclui é `>=`.',
          ],
          solution: {
            js: `const REGRAS = { freteGratisDesde: 150, freteFixo: 18 };

function subtotal(itens) {
  return itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function frete(valor) {
  // clientes do interior reclamaram em 2024, ver #218
  if (valor === 0) return 0;
  return valor >= REGRAS.freteGratisDesde ? 0 : REGRAS.freteFixo;
}

function resumo(itens) {
  const produtos = subtotal(itens);
  const entrega = frete(produtos);
  return { produtos, entrega, total: produtos + entrega };
}

console.log(resumo([{ preco: 75, quantidade: 2 }]));`,
          },
        },
      ],
    },
    {
      id: 'conte-o-que-leu',
      title: 'Conte o que leu',
      blocks: [
        {
          type: 'text',
          text: 'O teste final de leitura é explicar em voz alta para quem não viu o código. Se você precisou dizer “aí ele faz umas coisas”, ali está o trecho para reler.',
        },
        {
          type: 'playground',
          title: 'O filtro que esquece gente',
          task: 'Siga o texto da busca desde a entrada até a comparação e corrija onde ele se perde.',
          report: {
            steps: 'Digitar “ana” no campo de busca da agenda.',
            expected: 'Aparecem Ana Souza e Mariana Lima.',
            observed: 'Aparece só Mariana Lima.',
          },
          js: `const agenda = ['Ana Souza', 'Mariana Lima', 'Caio Reis'];

function preparar(texto) {
  return texto.trim().toLowerCase();
}

function combina(nome, busca) {
  return nome.includes(preparar(busca));
}

function buscar(lista, busca) {
  return lista.filter((nome) => combina(nome, busca));
}

console.log(buscar(agenda, 'ana'));`,
          checks: [
            {
              label: 'Buscar “ana” encontra as duas pessoas',
              test: "return buscar(agenda, 'ana').join(', ') === 'Ana Souza, Mariana Lima';",
            },
            {
              label: 'Letras maiúsculas e espaços na busca não atrapalham',
              test: "return buscar(agenda, '  CAIO ').join(', ') === 'Caio Reis';",
            },
            {
              label: 'Uma busca sem resultado devolve lista vazia',
              test: "return buscar(agenda, 'zé').length === 0;",
            },
          ],
          hints: [
            '`Mariana` contém “ana” em minúsculas. O que `Ana` tem de diferente?',
            'A busca passa por `preparar`. O nome passa também?',
            'Compare os dois lados já preparados: `preparar(nome).includes(preparar(busca))`.',
          ],
          solution: {
            js: `const agenda = ['Ana Souza', 'Mariana Lima', 'Caio Reis'];

function preparar(texto) {
  return texto.trim().toLowerCase();
}

function combina(nome, busca) {
  return preparar(nome).includes(preparar(busca));
}

function buscar(lista, busca) {
  return lista.filter((nome) => combina(nome, busca));
}

console.log(buscar(agenda, 'ana'));`,
          },
        },
        {
          type: 'explain',
          prompt:
            'Explique o caminho da busca que você acabou de consertar para alguém do time, sem ler o código: o que entra, por onde passa, o que sai e qual era o defeito.',
          points: [
            'Entra o texto digitado e a lista de nomes',
            'O texto é limpo e passado para minúsculas antes de comparar',
            'O nome não passava pela mesma preparação',
            'Sai uma lista nova só com os nomes que combinam',
          ],
          model:
            'A busca recebe o texto e a lista. O texto é limpo e vai para minúsculas, e cada nome é comparado com ele. O defeito era que só a busca era preparada: “Ana” com A maiúsculo nunca combinava com “ana”. Agora os dois lados passam pela mesma função, e sai a lista de quem combina.',
        },
      ],
    },
  ],
  recap: [
    'Para ler código grande, acho a entrada e sigo um dado até a saída, ignorando o resto.',
    'Escrevo minha previsão antes de rodar; o erro de previsão mostra o que falta entender.',
    'Antes de mudar uma linha estranha, descubro quem usa e por que ela existe.',
    'Só terminei de ler quando consigo contar o caminho sem olhar.',
  ],
  cards: [
    {
      id: 'fio',
      front: 'Quais são os quatro pontos para seguir um dado em código desconhecido?',
      back: 'Entrada, formato do dado, transformações e saída.',
    },
    {
      id: 'copia',
      front: 'Depois de `const b = a`, com `a` sendo objeto, mudar `b.x` muda `a.x`?',
      back: 'Sim. Os dois nomes apontam para o mesmo objeto. Para copiar: `{ ...a }`.',
    },
    {
      id: 'a-partir-de',
      front: '“A partir de 150” vira qual comparação?',
      back: '`valor >= 150`. O “a partir de” inclui o próprio limite.',
    },
    {
      id: 'blame',
      front: 'Como descobrir por que uma linha estranha existe?',
      back: '`git blame` no arquivo para achar o commit, e a mensagem ou o pull request dele para achar o motivo.',
    },
    {
      id: 'previsao',
      front: 'Por que escrever a previsão antes de rodar?',
      back: 'Porque ver o resultado primeiro dá a sensação de ter entendido. A previsão errada mostra onde está a lacuna.',
    },
  ],
  mission: {
    title: 'Siga um clique',
    text: 'Escolha um projeto pequeno que não seja seu, de um colega ou do GitHub.',
    steps: [
      'Rode o projeto e escolha uma única ação, como adicionar um item',
      'Siga o caminho do clique até a mudança no dado',
      'Escreva o caminho em cinco linhas, com o nome de cada função',
      'Mude um texto ou um limite, confira e desfaça com o Git',
    ],
  },
  sources: [
    {
      title: 'MDN: Array.prototype.filter()',
      url: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/filter',
    },
    { title: 'Git: git blame', url: 'https://git-scm.com/docs/git-blame/pt_BR' },
  ],
};
