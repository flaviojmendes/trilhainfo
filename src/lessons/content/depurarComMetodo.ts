import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'Quem está começando costuma depurar no chute: muda uma linha, roda, muda outra, roda. Às vezes funciona, e ninguém sabe por quê. Quem tem método parece mágico, mas só faz quatro coisas, sempre na mesma ordem. Nesta aula você resolve quatro defeitos de verdade usando essa ordem.',
  sections: [
    {
      id: 'a-ordem',
      title: 'Quatro passos, sempre na mesma ordem',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Reproduzir',
              text: 'Faça o erro acontecer quando você quiser. Sem isso, não dá para saber se consertou.',
            },
            {
              title: 'Isolar',
              text: 'Diminua até sobrar o menor trecho e o menor dado que ainda falham.',
            },
            {
              title: 'Confirmar a causa',
              text: 'Escreva uma hipótese e um teste que possa **derrubá-la**. Mude uma coisa por vez.',
            },
            {
              title: 'Corrigir e provar',
              text: 'A menor mudança que resolve. Depois, repita os passos do relato e os casos vizinhos.',
            },
          ],
        },
        {
          type: 'order',
          prompt:
            'O relato: “o total do carrinho às vezes vem errado”. Coloque as ações na ordem certa.',
          items: [
            'Perguntar quais itens estavam no carrinho e repetir a compra',
            'Tirar itens um a um até achar o menor carrinho que ainda falha',
            'Supor que o preço chega como texto e imprimir `typeof preco` para conferir',
            'Converter o preço para número onde ele é lido',
            'Refazer a compra do relato e outra com carrinho vazio',
          ],
          explanation:
            'A correção é só o quarto passo. Quem começa por ela conserta o sintoma e descobre a causa na semana seguinte.',
        },
        {
          type: 'quiz',
          question: 'Qual destas é uma hipótese útil?',
          options: [
            {
              text: '“Tem alguma coisa estranha no JavaScript”',
              feedback: 'Não dá para testar. Nenhum resultado provaria que ela está errada.',
            },
            {
              text: '“O preço chega como texto; se for isso, `typeof preco` imprime `string`”',
              correct: true,
              feedback:
                'Isso. Ela diz a causa e o que você veria se fosse verdade. Se imprimir `number`, você descartou uma possibilidade e aprendeu algo.',
            },
            {
              text: '“Vou trocar tudo por `let` e ver se melhora”',
              feedback:
                'Isso é uma tentativa, não uma hipótese. Se funcionar, você não saberá por quê.',
            },
          ],
        },
      ],
    },
    {
      id: 'leia-a-mensagem',
      title: 'A mensagem já diz quase tudo',
      blocks: [
        {
          type: 'anatomy',
          caption: 'Uma mensagem de erro, parte por parte',
          language: 'text',
          parts: [
            {
              text: 'TypeError',
              label: 'Tipo',
              note: 'A família do problema. `TypeError`: usou um valor de um jeito que ele não permite. `ReferenceError`: usou um nome que não existe. `SyntaxError`: o texto do código está malformado.',
            },
            { text: ': ' },
            {
              text: "Cannot read properties of undefined (reading 'nome')",
              label: 'Mensagem',
              note: 'Alguém pediu `.nome` de algo que é `undefined`. A pergunta não é “o que é nome?”, e sim “por que o que vem antes do ponto está vazio?”.',
            },
            { text: '\n    at ' },
            {
              text: 'saudacao (perfil.js:4:22)',
              label: 'Onde estourou',
              note: 'Função, arquivo, linha 4, coluna 22. É onde o erro **apareceu**.',
            },
            { text: '\n    at ' },
            {
              text: 'mostrar (perfil.js:9:3)',
              label: 'Quem chamou',
              note: 'A causa muitas vezes está aqui, em quem mandou o valor vazio. Suba a lista até achar código seu.',
            },
          ],
        },
        {
          type: 'playground',
          title: 'Quem mandou o valor vazio?',
          task: 'Leia a mensagem no console, ache quem chamou e corrija a causa.',
          report: {
            steps: 'Abrir o perfil da pessoa de código 2.',
            expected: '“Olá, Bento!”',
            observed: 'A tela fica em branco e o console mostra um `TypeError`.',
          },
          js: `const pessoas = [
  { id: 1, nome: 'Ana' },
  { id: 2, nome: 'Bento' },
];

function saudacao(pessoa) {
  return 'Olá, ' + pessoa.nome + '!';
}

function abrirPerfil(id) {
  const pessoa = pessoas[id];
  return saudacao(pessoa);
}

console.log(abrirPerfil(2));`,
          checks: [
            {
              label: 'O perfil 2 mostra Bento',
              test: "return abrirPerfil(2) === 'Olá, Bento!';",
            },
            { label: 'O perfil 1 mostra Ana', test: "return abrirPerfil(1) === 'Olá, Ana!';" },
          ],
          hints: [
            'O erro estoura em `saudacao`, mas ela só usa o que recebeu. Quem chamou?',
            '`pessoas[id]` pega pela **posição** na lista, que começa em zero. O `id` é outra coisa.',
            'Procure pelo campo: `pessoas.find((p) => p.id === id)`.',
          ],
          solution: {
            js: `const pessoas = [
  { id: 1, nome: 'Ana' },
  { id: 2, nome: 'Bento' },
];

function saudacao(pessoa) {
  return 'Olá, ' + pessoa.nome + '!';
}

function abrirPerfil(id) {
  const pessoa = pessoas.find((p) => p.id === id);
  return saudacao(pessoa);
}

console.log(abrirPerfil(2));`,
          },
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Calar o erro não é consertar',
          text: 'Escrever `pessoa?.nome` faria o erro sumir e a tela dizer “Olá, undefined!”. O perfil errado continuaria sendo aberto, agora em silêncio.',
        },
      ],
    },
    {
      id: 'sem-mensagem',
      title: 'Quando não há mensagem nenhuma',
      blocks: [
        {
          type: 'text',
          text: 'Os defeitos mais caros não quebram nada: só dão o número errado. Aí o método é **cortar ao meio**. Imprima o valor na metade do caminho. Se já está errado, o defeito vem antes; se está certo, vem depois. Repita na metade que sobrou.',
        },
        {
          type: 'playground',
          title: 'O total que cola os números',
          task: 'Descubra em que ponto o valor deixa de ser número.',
          report: {
            steps: 'Digitar 10 e depois 5 no formulário de despesas.',
            expected: 'Total: 15',
            observed: 'Total: 0105',
          },
          js: `// O que vem de um campo de formulário é sempre texto.
const digitados = ['10', '5'];

function lerDespesas(textos) {
  return textos.map((texto) => ({ valor: texto }));
}

function total(despesas) {
  let soma = 0;
  for (const despesa of despesas) {
    soma = soma + despesa.valor;
  }
  return soma;
}

console.log('Total:', total(lerDespesas(digitados)));`,
          checks: [
            {
              label: 'O total de 10 e 5 é 15',
              test: "return total(lerDespesas(['10', '5'])) === 15;",
            },
            {
              label: 'A despesa já sai da leitura como número',
              test: "return typeof lerDespesas(['7'])[0].valor === 'number';",
            },
            { label: 'Sem despesas, o total é 0', test: 'return total([]) === 0;' },
          ],
          hints: [
            'Imprima `typeof despesa.valor` dentro do laço. É o que você esperava?',
            'Com texto, `+` junta em vez de somar: `0 + "10"` vira `"010"`.',
            'Converta na entrada, dentro de `lerDespesas`: `Number(texto)`. Assim o resto do programa só vê números.',
          ],
          solution: {
            js: `// O que vem de um campo de formulário é sempre texto.
const digitados = ['10', '5'];

function lerDespesas(textos) {
  return textos.map((texto) => ({ valor: Number(texto) }));
}

function total(despesas) {
  let soma = 0;
  for (const despesa of despesas) {
    soma = soma + despesa.valor;
  }
  return soma;
}

console.log('Total:', total(lerDespesas(digitados)));`,
          },
        },
        {
          type: 'playground',
          title: 'A lista que muda sozinha',
          task: 'O defeito aparece na segunda função, mas a causa está na primeira. Prove antes de mudar.',
          report: {
            steps: 'Abrir “Maiores despesas” e voltar para o extrato.',
            expected: 'O extrato continua na ordem em que as despesas foram lançadas.',
            observed: 'O extrato volta embaralhado, do maior para o menor.',
          },
          js: `const extrato = [
  { dia: 1, valor: 40 },
  { dia: 2, valor: 300 },
  { dia: 3, valor: 120 },
];

function maiores(despesas, quantas) {
  return despesas.sort((a, b) => b.valor - a.valor).slice(0, quantas);
}

function dias(despesas) {
  return despesas.map((despesa) => despesa.dia).join(', ');
}

console.log('Maiores:', dias(maiores(extrato, 2)));
console.log('Extrato:', dias(extrato));`,
          checks: [
            {
              label: 'As maiores continuam certas',
              test: "return dias(maiores([{ dia: 1, valor: 40 }, { dia: 2, valor: 300 }, { dia: 3, valor: 120 }], 2)) === '2, 3';",
            },
            {
              label: 'O extrato mantém a ordem depois da consulta',
              test: "const lista = [{ dia: 1, valor: 1 }, { dia: 2, valor: 9 }]; maiores(lista, 1); return dias(lista) === '1, 2';",
            },
          ],
          hints: [
            'Imprima `dias(extrato)` antes e depois de chamar `maiores`. O que mudou entre as duas linhas?',
            '`sort` não devolve uma lista nova: ele reordena a própria lista que recebeu.',
            'Ordene uma cópia: `[...despesas].sort(...)`.',
          ],
          solution: {
            js: `const extrato = [
  { dia: 1, valor: 40 },
  { dia: 2, valor: 300 },
  { dia: 3, valor: 120 },
];

function maiores(despesas, quantas) {
  return [...despesas].sort((a, b) => b.valor - a.valor).slice(0, quantas);
}

function dias(despesas) {
  return despesas.map((despesa) => despesa.dia).join(', ');
}

console.log('Maiores:', dias(maiores(extrato, 2)));
console.log('Extrato:', dias(extrato));`,
          },
        },
      ],
    },
    {
      id: 'tempo',
      title: 'Defeitos que dependem do tempo',
      blocks: [
        {
          type: 'text',
          text: 'Quando há espera (rede, banco, temporizador), o código de baixo pode rodar **antes** do de cima terminar. O sinal clássico: funciona com `console.log` aberto, na segunda tentativa, ou só na sua máquina.',
        },
        {
          type: 'predict',
          language: 'js',
          prompt: 'Em que ordem as mensagens aparecem?',
          code: `console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');`,
          answer: 'A\nC\nB',
          explanation:
            'Mesmo com zero milissegundo, `setTimeout` entra na fila e espera o código atual terminar. Por isso `C` vem antes de `B`.',
        },
        {
          type: 'playground',
          title: 'Salvou, mas não salvou',
          task: 'Imprima o que `salvar` devolve antes de mudar qualquer coisa.',
          report: {
            steps: 'Salvar uma despesa sem descrição.',
            expected: '“Descreva a despesa.”',
            observed: '“Despesa salva!”, mas nada foi gravado.',
          },
          js: `// Imita a API: demora um pouco e recusa despesa sem descrição.
function enviar(despesa) {
  return new Promise((ok, erro) => {
    setTimeout(() => {
      if (!despesa.descricao) erro(new Error('Descreva a despesa.'));
      else ok({ id: 1 });
    }, 20);
  });
}

async function salvar(despesa) {
  try {
    enviar(despesa);
    return 'Despesa salva!';
  } catch (erro) {
    return erro.message;
  }
}

salvar({ descricao: '' }).then((texto) => console.log(texto));`,
          checks: [
            {
              label: 'Sem descrição, mostra o motivo',
              test: "return (await salvar({ descricao: '' })) === 'Descreva a despesa.';",
            },
            {
              label: 'Com descrição, confirma que salvou',
              test: "return (await salvar({ descricao: 'Café' })) === 'Despesa salva!';",
            },
          ],
          hints: [
            '`enviar` devolve uma promessa: o resultado ainda não chegou quando a linha seguinte roda.',
            'O `try` só pega o erro de uma promessa se a função **esperar** por ela.',
            'Escreva `await enviar(despesa);`.',
          ],
          solution: {
            js: `// Imita a API: demora um pouco e recusa despesa sem descrição.
function enviar(despesa) {
  return new Promise((ok, erro) => {
    setTimeout(() => {
      if (!despesa.descricao) erro(new Error('Descreva a despesa.'));
      else ok({ id: 1 });
    }, 20);
  });
}

async function salvar(despesa) {
  try {
    await enviar(despesa);
    return 'Despesa salva!';
  } catch (erro) {
    return erro.message;
  }
}

salvar({ descricao: '' }).then((texto) => console.log(texto));`,
          },
        },
        {
          type: 'explain',
          prompt:
            'Escolha um dos quatro defeitos que você resolveu e escreva a mensagem do commit como se fosse para o time: o que acontecia, a causa e a correção.',
          points: [
            'Diz o que a pessoa via, não só o que mudou no código',
            'Aponta a causa, não o sintoma',
            'Descreve a menor correção',
          ],
          model:
            'Corrige extrato fora de ordem depois de abrir “Maiores despesas”. A função ordenava a própria lista recebida, e o extrato usa a mesma lista. Agora ela ordena uma cópia.',
        },
      ],
    },
  ],
  recap: [
    'Reproduzo, isolo, confirmo a causa e só então corrijo e provo.',
    'Uma hipótese boa diz o que eu veria se ela fosse verdade, e pode ser derrubada.',
    'O erro aparece em um lugar e nasce em outro: subo a lista de chamadas até achar quem mandou o valor.',
    'Sem mensagem, corto o caminho ao meio e confiro o valor no ponto do corte.',
  ],
  cards: [
    {
      id: 'quatro-passos',
      front: 'Quais são os quatro passos para depurar, em ordem?',
      back: 'Reproduzir, isolar, confirmar a causa, corrigir e provar.',
    },
    {
      id: 'undefined',
      front: "`Cannot read properties of undefined (reading 'nome')`: qual é a pergunta certa?",
      back: 'Por que o valor antes do ponto está vazio? A causa costuma estar em quem chamou a função.',
    },
    {
      id: 'texto-numero',
      front: 'Quanto dá `0 + "10" + "5"` em JavaScript, e por quê?',
      back: '`"0105"`. Com texto, `+` junta. Converta na entrada com `Number(texto)`.',
    },
    {
      id: 'sort',
      front: '`lista.sort(...)` muda a lista original?',
      back: 'Sim. Para preservar, ordene uma cópia: `[...lista].sort(...)`.',
    },
    {
      id: 'await',
      front: 'Por que o `try/catch` não pegou o erro de uma promessa?',
      back: 'Porque faltou o `await`. Sem esperar, a função segue em frente antes de o erro acontecer.',
    },
    {
      id: 'cortar-ao-meio',
      front: 'O resultado está errado e não há mensagem. Como procurar?',
      back: 'Cortando ao meio: imprimo o valor na metade do caminho e sigo na metade onde ele já está errado.',
    },
  ],
  mission: {
    title: 'Diário de um defeito',
    text: 'Use o próximo erro que aparecer no seu projeto. Vai aparecer.',
    steps: [
      'Anote os passos, o esperado e o observado antes de mexer no código',
      'Escreva a sua hipótese e o que você veria se ela fosse verdade',
      'Confirme com um `console.log` ou breakpoint, mudando uma coisa por vez',
      'Guarde a causa e a correção num arquivo: isso vira resposta de entrevista',
    ],
  },
  sources: [
    {
      title: 'MDN: o que deu errado? Depurando JavaScript',
      url: 'https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/What_went_wrong',
    },
    {
      title: 'Chrome: depurar JavaScript no DevTools',
      url: 'https://developer.chrome.com/docs/devtools/javascript?hl=pt-br',
    },
  ],
};
