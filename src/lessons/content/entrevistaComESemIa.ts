import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'Numa empresa, abrir uma IA durante o teste elimina você. Em outra, não usar também conta contra. As duas estão avaliando a mesma coisa: como você pensa quando não sabe a resposta. Aqui você treina os dois formatos, com exercícios parecidos com os reais.',
  sections: [
    {
      id: 'descubra-as-regras',
      title: 'Primeiro, descubra as regras',
      blocks: [
        {
          type: 'text',
          text: 'Não adivinhe e não esconda. Pergunte por escrito, antes: “Posso usar ferramentas de IA nesta etapa? Se sim, vocês querem ver como uso?”. A pergunta mostra maturidade e protege você. Segundo a imprensa, o Google testa nos Estados Unidos uma etapa em que a pessoa lê, depura e melhora código pronto com ajuda de IA. Outras empresas proíbem.',
        },
        {
          type: 'classify',
          prompt: 'A regra é “sem IA”. O que pode?',
          buckets: ['Pode', 'Não pode', 'Pergunte antes'],
          items: [
            { text: 'Pensar em voz alta e errar', bucket: 0 },
            { text: 'Pedir para repetirem o enunciado', bucket: 0 },
            { text: 'Consultar a documentação de `Array`', bucket: 2 },
            { text: 'Colar o enunciado num chat “só para conferir”', bucket: 1 },
            { text: 'Autocompletar do editor com sugestões de IA ligado', bucket: 2 },
          ],
          explanation:
            'Na dúvida, pergunte na hora, em voz alta. Ninguém perde vaga por perguntar; muita gente perde por ser vista escondendo.',
        },
        {
          type: 'quiz',
          question: 'Perguntam: “você usou IA neste projeto?”. Usou bastante. O que responder?',
          options: [
            {
              text: '“Não, fiz tudo sozinho.”',
              feedback:
                'Duas perguntas sobre uma decisão do código derrubam isso, e aí o assunto vira confiança.',
            },
            {
              text: '“Usei. Ela escreveu a primeira versão do filtro; recusei a parte que apagava a lista em caso de erro. Posso mostrar.”',
              correct: true,
              feedback:
                'Isso. Diz o que foi delegado, o que você decidiu e tem prova. É o que o seu registro de decisões guarda.',
            },
            {
              text: '“Usei, todo mundo usa.”',
              feedback: 'É honesto, mas não conta nada sobre você. Diga o que **você** decidiu.',
            },
          ],
        },
      ],
    },
    {
      id: 'sem-ia',
      title: 'Sem IA: pense em voz alta',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Repita', text: '“Então recebo uma lista e devolvo os repetidos, certo?”' },
            {
              title: 'Dê um exemplo',
              text: '“Com `[1, 2, 1]`, o resultado é `[1]`. E se for vazia?”',
            },
            { title: 'Diga o plano', text: '“Vou guardar os que já vi e anotar quando repetir.”' },
            {
              title: 'Escreva narrando',
              text: 'Uma frase por linha. Se travar, diga onde travou.',
            },
            { title: 'Teste você', text: 'Rode o exemplo e o vazio antes que peçam.' },
          ],
        },
        {
          type: 'playground',
          title: 'Entrevista: encontre os repetidos',
          task: 'Escreva falando em voz alta, de verdade. Devolva cada valor repetido **uma vez**, na ordem em que a repetição aparece.',
          js: `function repetidos(lista) {
  // Diga o plano em voz alta antes de escrever.
  return [];
}

console.log(repetidos([1, 2, 1, 3, 2, 1]));`,
          checks: [
            {
              label: '[1, 2, 1, 3, 2, 1] devolve 1 e 2',
              test: "return repetidos([1, 2, 1, 3, 2, 1]).join(', ') === '1, 2';",
            },
            {
              label: 'Sem repetição, devolve lista vazia',
              test: "return repetidos(['a', 'b']).length === 0;",
            },
            {
              label: 'Funciona com texto e não muda a lista recebida',
              test: "const lista = ['x', 'y', 'x']; const saida = repetidos(lista).join(); return saida + lista.join('') === 'xxyx';",
            },
          ],
          hints: [
            'Percorra a lista uma vez, guardando num lugar o que você já viu.',
            'Um `Set` responde rápido se um valor já apareceu: `vistos.has(item)`.',
            'Use dois: `vistos` e `saida`. Se já foi visto e ainda não está em `saida`, acrescente. Um `Set` também guarda a ordem de entrada.',
          ],
          solution: {
            js: `function repetidos(lista) {
  const vistos = new Set();
  const saida = new Set();
  for (const item of lista) {
    if (vistos.has(item)) saida.add(item);
    vistos.add(item);
  }
  return [...saida];
}

console.log(repetidos([1, 2, 1, 3, 2, 1]));`,
          },
        },
        {
          type: 'explain',
          prompt:
            'Quem entrevista pergunta: “por que você usou essa estrutura, e quando ela seria uma má escolha?”. Responda.',
          points: [
            'Diz por que a busca fica rápida com um `Set`, ou assume o custo de `includes` numa lista',
            'Diz quanto percorre a lista',
            'Aponta uma situação em que outra solução serviria melhor',
          ],
          model:
            'Usei um `Set` porque perguntar se um valor já apareceu é rápido, então percorro a lista uma vez só. Com `includes` eu percorreria a lista de novo a cada item. Se a lista tivesse dez itens, tanto faz, e eu escolheria a versão mais fácil de ler. E `Set` não reconhece dois objetos iguais como repetidos.',
        },
      ],
    },
    {
      id: 'codigo-pronto',
      title: 'Código pronto para ler e consertar',
      blocks: [
        {
          type: 'text',
          text: 'Este formato cresce porque se parece com o trabalho. Você recebe código que funciona quase sempre. Antes de tocar nele, diga o que acha que ele faz e peça para rodar.',
        },
        {
          type: 'playground',
          title: 'Entrevista: o cupom que vale demais',
          task: 'Narre os quatro passos da depuração enquanto resolve.',
          report: {
            steps: 'Aplicar um cupom de R$ 50 numa compra de R$ 30.',
            expected: 'Total: R$ 0',
            observed: 'Total: R$ -20, e o cupom de 10% não desconta nada.',
          },
          js: `const cupons = {
  MENOS50: { tipo: 'fixo', valor: 50 },
  DEZ: { tipo: 'porcento', valor: 10 },
};

function aplicar(total, codigo) {
  const cupom = cupons[codigo];
  if (!cupom) return total;
  if (cupom.tipo === 'fixo') return total - cupom.valor;
  if (cupom.tipo === 'percentual') return total - (total * cupom.valor) / 100;
  return total;
}

console.log(aplicar(30, 'MENOS50'));
console.log(aplicar(200, 'DEZ'));`,
          checks: [
            {
              label: 'O total nunca fica negativo',
              test: "return aplicar(30, 'MENOS50') === 0;",
            },
            {
              label: 'O cupom de 10% desconta 10%',
              test: "return aplicar(200, 'DEZ') === 180;",
            },
            {
              label: 'Cupom fixo menor que a compra continua certo',
              test: "return aplicar(80, 'MENOS50') === 30;",
            },
            {
              label: 'Cupom desconhecido não muda o total',
              test: "return aplicar(80, 'NADA') === 80;",
            },
          ],
          hints: [
            'São dois defeitos independentes. Resolva um, confira, e só depois vá para o outro.',
            'Siga o cupom `DEZ`: que texto está em `tipo`, e com que texto ele é comparado?',
            'Para nunca ficar negativo: `Math.max(0, total - cupom.valor)`.',
          ],
          solution: {
            js: `const cupons = {
  MENOS50: { tipo: 'fixo', valor: 50 },
  DEZ: { tipo: 'porcento', valor: 10 },
};

function aplicar(total, codigo) {
  const cupom = cupons[codigo];
  if (!cupom) return total;
  if (cupom.tipo === 'fixo') return Math.max(0, total - cupom.valor);
  if (cupom.tipo === 'porcento') return total - (total * cupom.valor) / 100;
  return total;
}

console.log(aplicar(30, 'MENOS50'));
console.log(aplicar(200, 'DEZ'));`,
          },
        },
      ],
    },
    {
      id: 'com-ia',
      title: 'Com IA: conduza, não siga',
      blocks: [
        {
          type: 'text',
          text: 'Quando a IA é permitida, ninguém avalia se ela escreve bem. Avaliam se você **dirige**: divide o problema, pede com contexto, desconfia e confere. Diga em voz alta por que aceitou ou recusou cada sugestão.',
        },
        {
          type: 'review',
          title: 'A sugestão que veio na hora da entrevista',
          context:
            'Você pediu: “ordene as pessoas por nome e, depois, me dê a mais nova”. A lista original é usada em outra parte da tela. Marque o que você recusaria em voz alta.',
          file: 'pessoas.js',
          language: 'js',
          lines: [
            { kind: 'add', text: 'export function ordenadas(pessoas) {' },
            {
              kind: 'add',
              text: '  return pessoas.sort((a, b) => a.nome.localeCompare(b.nome));',
              issue:
                '`sort` reordena a lista original, que é usada em outro lugar. Peça uma cópia: `[...pessoas].sort(...)`.',
            },
            { kind: 'add', text: '}' },
            { text: '' },
            { kind: 'add', text: 'export function maisNova(pessoas) {' },
            {
              kind: 'add',
              text: '  if (pessoas.length === 0) return undefined;',
              fine: 'Certa: decide o que fazer com a lista vazia antes de continuar.',
            },
            {
              kind: 'add',
              text: '  return pessoas.reduce((a, b) => (a.nascimento < b.nascimento ? a : b));',
              issue:
                'Fica com a data **menor**, ou seja, a pessoa mais velha. Um exemplo com duas pessoas mostra na hora.',
            },
            { kind: 'add', text: '}' },
          ],
          explanation:
            'As duas funções rodam sem erro nenhum. Só quem leu com o pedido na mão percebe.',
        },
        {
          type: 'order',
          prompt: 'Uma etapa com IA permitida. Coloque em ordem.',
          items: [
            'Repetir o problema e combinar os exemplos com quem entrevista',
            'Dizer qual parte você vai fazer e qual vai pedir à IA',
            'Pedir um trecho pequeno, com os exemplos',
            'Ler o resultado em voz alta e apontar o que mudaria',
            'Rodar os exemplos e um caso que a IA não citou',
          ],
          explanation:
            'O erro mais comum é colar o enunciado inteiro e ficar em silêncio lendo a resposta. Você vira plateia da própria entrevista.',
        },
      ],
    },
  ],
  recap: [
    'Pergunto por escrito se IA é permitida e sigo a regra sem esconder nada.',
    'Sem IA, repito o problema, dou exemplo, digo o plano, narro e testo.',
    'Com IA, eu divido, peço pouco, leio em voz alta e confiro com um caso meu.',
    'Quando falo de um projeto, digo o que deleguei, o que recusei e por quê.',
  ],
  cards: [
    {
      id: 'regra-da-ia',
      front: 'O que perguntar antes de uma etapa técnica?',
      back: '“Posso usar ferramentas de IA nesta etapa? Se sim, vocês querem ver como uso?”',
    },
    {
      id: 'cinco-passos',
      front: 'Quais são os cinco passos para pensar em voz alta?',
      back: 'Repetir, dar um exemplo, dizer o plano, escrever narrando e testar.',
    },
    {
      id: 'usou-ia',
      front: '“Você usou IA neste projeto?” O que uma boa resposta traz?',
      back: 'O que foi delegado, o que você decidiu ou recusou, e uma prova.',
    },
    {
      id: 'travou',
      front: 'O que fazer quando trava ao vivo?',
      back: 'Dizer onde travou, voltar ao menor exemplo e seguir dali. Silêncio não dá pista a quem quer ajudar.',
    },
    {
      id: 'set',
      front: 'Quando um `Set` é melhor que uma lista?',
      back: 'Quando você pergunta muitas vezes se um valor já apareceu.',
    },
  ],
  mission: {
    title: 'O mesmo exercício, duas vezes',
    text: 'Grave só para você. Dói um pouco e ensina muito.',
    steps: [
      'Escolha um exercício de código que ainda não fez nesta trilha',
      'Resolva em voz alta, sem IA, com 25 minutos no relógio',
      'No dia seguinte, faça outro com IA, explicando cada sugestão aceita ou recusada',
      'Assista aos dois e escolha uma única coisa para melhorar',
    ],
  },
  sources: [
    {
      title: 'Entrevista com IA no Google, segundo a imprensa (em inglês)',
      url: 'https://finance.yahoo.com/sectors/technology/articles/asking-kid-math-test-without-151500986.html',
    },
    {
      title: 'MDN: Set',
      url: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set',
    },
  ],
};
