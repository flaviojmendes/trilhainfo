import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'Você corrige um defeito na sexta. Na outra semana alguém arruma outra coisa e o defeito volta. Quem achou foi o cliente, de novo. Existe um jeito barato de impedir isso: deixar um teste de guarda. E ele ainda é a prova mais forte de que você entendeu a causa.',
  sections: [
    {
      id: 'o-teste-que-falha-primeiro',
      title: 'Primeiro o teste que falha',
      blocks: [
        {
          type: 'text',
          text: 'Um **teste de regressão** repete, em código, o relato do defeito. A ordem importa: escreva o teste com o defeito ainda lá e veja-o falhar. Depois corrija e veja passar. Se ele já passa antes da correção, não está testando o que você pensa.',
        },
        {
          type: 'order',
          prompt: 'Coloque em ordem o conserto protegido por teste.',
          items: [
            'Reproduzir o defeito do relato',
            'Escrever um teste com os mesmos dados e o resultado esperado',
            'Rodar e ver o teste falhar pelo motivo certo',
            'Corrigir a causa com a menor mudança',
            'Rodar tudo e ver o teste novo e os antigos passarem',
          ],
          explanation:
            'Ver falhar “pelo motivo certo” é o passo que todo mundo pula. Um erro de digitação no teste também falha, e não prova nada.',
        },
        {
          type: 'code',
          language: 'js',
          caption: 'Com o testador que já vem no Node, sem instalar nada',
          code: `import test from 'node:test';
import assert from 'node:assert/strict';
import { frete } from './frete.js';

test('compra de exatamente 150 tem frete grátis', () => {
  assert.equal(frete(150), 0);
});`,
          output: `✖ compra de exatamente 150 tem frete grátis
  AssertionError: Expected values to be strictly equal:
  18 !== 0`,
        },
        {
          type: 'quiz',
          question:
            'Você escreveu o teste do defeito e ele passou de primeira, sem corrigir nada. E agora?',
          options: [
            {
              text: 'Ótimo, o defeito já estava resolvido',
              feedback:
                'Se o relato ainda se repete na tela, não estava. O teste é que não está passando pelo caminho do defeito.',
            },
            {
              text: 'Rever o teste: ele não reproduz o relato',
              correct: true,
              feedback:
                'Isso. Talvez os dados sejam diferentes, talvez ele chame outra função. Aproxime o teste do relato até vê-lo falhar.',
            },
            {
              text: 'Apagar o teste e corrigir direto',
              feedback: 'Você perderia a melhor pista: a diferença entre o teste e a vida real.',
            },
          ],
        },
      ],
    },
    {
      id: 'escolha-os-casos',
      title: 'Poucos casos, bem escolhidos',
      blocks: [
        {
          type: 'text',
          text: 'Dez testes parecidos valem um. Para cada regra, procure: um caso comum, o **limite** exato, um passo de cada lado dele e o vazio. É nas bordas que os defeitos moram.',
        },
        {
          type: 'classify',
          prompt: 'A regra: “senha precisa ter de 8 a 64 caracteres”. Que tipo de caso é cada um?',
          buckets: ['Comum', 'Limite', 'Repete outro caso'],
          items: [
            { text: 'Senha com 20 caracteres', bucket: 0 },
            { text: 'Senha com 8 caracteres', bucket: 1 },
            { text: 'Senha com 7 caracteres', bucket: 1 },
            { text: 'Senha com 65 caracteres', bucket: 1 },
            { text: 'Senha com 21, depois de já testar 20', bucket: 2 },
          ],
          explanation:
            '7, 8, 64 e 65 dizem se a comparação usa o sinal certo. Testar 20 e 21 só repete a mesma pergunta.',
        },
        {
          type: 'playground',
          title: 'Escreva os casos que pegam o defeito',
          task: 'Agora quem escreve os testes é você. Preencha `casos`: a página vai rodá-los contra a função certa e contra três versões com defeito. Seus casos precisam aceitar a certa e pegar as três.',
          js: `// Regra: de 0 a 12 anos paga 20; de 13 a 59 paga 40; 60 ou mais paga 20.
// Cada caso é [idade, preço esperado].
const casos = [
  [30, 40],
];

function passaEmTodos(preco) {
  return casos.every(([idade, esperado]) => preco(idade) === esperado);
}

console.log(casos.length + ' caso(s) escritos');`,
          checks: [
            {
              label: 'A função certa passa em todos os seus casos',
              test: 'return casos.length > 1 && passaEmTodos((i) => (i <= 12 || i >= 60 ? 20 : 40));',
            },
            {
              label: 'Pega a versão que cobra inteira de quem tem 12 anos',
              test: 'return !passaEmTodos((i) => (i < 12 || i >= 60 ? 20 : 40));',
            },
            {
              label: 'Pega a versão que cobra inteira de quem tem 60 anos',
              test: 'return !passaEmTodos((i) => (i <= 12 || i > 60 ? 20 : 40));',
            },
            {
              label: 'Pega a versão que dá desconto para quem tem 13 anos',
              test: 'return !passaEmTodos((i) => (i <= 13 || i >= 60 ? 20 : 40));',
            },
          ],
          hints: [
            'Releia a regra e circule os números onde o preço muda.',
            'Para cada mudança, teste o último valor de um lado e o primeiro do outro.',
            'Os casos que faltam são 12, 13 e 60. Que preço a regra diz para cada um?',
          ],
          solution: {
            js: `// Regra: de 0 a 12 anos paga 20; de 13 a 59 paga 40; 60 ou mais paga 20.
// Cada caso é [idade, preço esperado].
const casos = [
  [30, 40],
  [12, 20],
  [13, 40],
  [59, 40],
  [60, 20],
];

function passaEmTodos(preco) {
  return casos.every(([idade, esperado]) => preco(idade) === esperado);
}

console.log(casos.length + ' caso(s) escritos');`,
          },
        },
      ],
    },
    {
      id: 'teste-que-nao-testa',
      title: 'O teste que não testa nada',
      blocks: [
        {
          type: 'text',
          text: 'Teste verde dá confiança, e às vezes falsa. Desconfie de três tipos: o que não verifica nada, o que repete a conta do próprio código e o que foi mudado só para passar. IA escreve os três com facilidade.',
        },
        {
          type: 'review',
          title: 'Testes para o cálculo de parcelas',
          context:
            'Uma pessoa do time pediu a uma IA “testes para `parcelar`”. A função divide um total em parcelas e **a soma precisa dar o total exato**. Tudo está verde. Marque as linhas que não protegem nada.',
          file: 'parcelas.test.js',
          language: 'js',
          lines: [
            { text: "test('divide em partes iguais', () => {" },
            {
              kind: 'add',
              text: '  assert.deepEqual(parcelar(90, 3), [30, 30, 30]);',
              fine: 'Está certa: o esperado foi escrito à mão, a partir da regra.',
            },
            { text: '});' },
            { text: '' },
            { text: "test('divisão que não é exata', () => {" },
            {
              kind: 'add',
              text: '  assert.deepEqual(parcelar(100, 3), [100 / 3, 100 / 3, 100 / 3]);',
              issue:
                'Repete a conta do código em vez de cobrar a regra. Com centavos, a soma precisa dar 100: o esperado seria `[33.34, 33.33, 33.33]`.',
            },
            { text: '});' },
            { text: '' },
            { text: "test('aceita uma parcela', () => {" },
            {
              kind: 'add',
              text: '  parcelar(50, 1);',
              issue: 'Chama a função e não verifica nada. Passaria até se ela devolvesse `null`.',
            },
            { text: '});' },
            { text: '' },
            { text: "test('recusa zero parcelas', () => {" },
            {
              kind: 'add',
              text: '  assert.throws(() => parcelar(50, 0));',
              fine: 'Parece estranha por não olhar a mensagem, mas cobra o comportamento pedido: recusar.',
            },
            { text: '});' },
          ],
          explanation:
            'Pergunte de cada teste: “que defeito faria isto falhar?”. Se a resposta for nenhum, ele só ocupa espaço.',
        },
        {
          type: 'playground',
          title: 'Do relato ao teste, do teste à correção',
          task: 'Corrija `parcelar` para o teste escrito à mão passar. Trabalhe em centavos para não brigar com casas decimais.',
          report: {
            steps: 'Dividir R$ 100,00 em 3 parcelas.',
            expected: '33,34 + 33,33 + 33,33, que somam 100,00',
            observed: '33,33 três vezes: some um centavo.',
          },
          js: `// Recebe o total em centavos e devolve as parcelas em centavos.
function parcelar(total, quantas) {
  const parte = Math.floor(total / quantas);
  return Array.from({ length: quantas }, () => parte);
}

console.log(parcelar(10000, 3));`,
          checks: [
            {
              label: '10000 em 3 dá 3334, 3333 e 3333',
              test: "return parcelar(10000, 3).join(', ') === '3334, 3333, 3333';",
            },
            {
              label: 'Quando sobram dois centavos, as duas primeiras recebem um cada',
              test: "return parcelar(200, 6).join(', ') === '34, 34, 33, 33, 33, 33';",
            },
            {
              label: 'A divisão exata continua igual',
              test: "return parcelar(9000, 3).join(', ') === '3000, 3000, 3000';",
            },
          ],
          hints: [
            'Quanto sobra depois da divisão? O operador `%` responde: `10000 % 3`.',
            '`Array.from` entrega a posição como segundo parâmetro: `(_, posicao) => ...`.',
            'As primeiras `sobra` parcelas ganham um centavo: `parte + (posicao < sobra ? 1 : 0)`.',
          ],
          solution: {
            js: `// Recebe o total em centavos e devolve as parcelas em centavos.
function parcelar(total, quantas) {
  const parte = Math.floor(total / quantas);
  const sobra = total % quantas;
  return Array.from({ length: quantas }, (_, posicao) => parte + (posicao < sobra ? 1 : 0));
}

console.log(parcelar(10000, 3));`,
          },
        },
        {
          type: 'explain',
          prompt:
            'Por que ver o teste falhar antes de corrigir? Responda para quem acha perda de tempo.',
          points: [
            'Prova que o teste passa pelo caminho do defeito',
            'Um teste que nunca falhou pode não estar verificando nada',
            'Depois da correção, o verde passa a significar algo',
          ],
          model:
            'Porque é a única prova de que ele enxerga o defeito. Se nasce verde, pode estar testando outra coisa ou nada. Vendo falhar e depois passar, sei que foi a minha correção que fez a diferença.',
        },
      ],
    },
  ],
  recap: [
    'O teste de regressão repete o relato: escrevo, vejo falhar, corrijo, vejo passar.',
    'Escolho um caso comum, o limite exato, os vizinhos dele e o vazio.',
    'O valor esperado vem da regra, escrito à mão, nunca da mesma conta do código.',
    'De cada teste pergunto que defeito o faria falhar.',
  ],
  cards: [
    {
      id: 'regressao-ordem',
      front: 'Em que momento se escreve o teste de regressão?',
      back: 'Antes da correção, com o defeito ainda lá, para vê-lo falhar pelo motivo certo.',
    },
    {
      id: 'limites',
      front: 'Regra: “de 8 a 64 caracteres”. Quais casos de limite testar?',
      back: '7 e 8, 64 e 65: o último de fora e o primeiro de dentro em cada ponta.',
    },
    {
      id: 'esperado-a-mao',
      front: 'Por que não calcular o esperado com a mesma fórmula do código?',
      back: 'Porque o teste erra junto com o código. O esperado vem da regra, escrito à mão.',
    },
    {
      id: 'teste-inutil',
      front: 'Que pergunta revela um teste inútil?',
      back: '“Que defeito faria este teste falhar?” Se nenhum, ele não protege nada.',
    },
    {
      id: 'centavos',
      front: 'Como evitar problemas de arredondamento com dinheiro?',
      back: 'Guardar e calcular em centavos, com números inteiros, e formatar só na hora de mostrar.',
    },
  ],
  mission: {
    title: 'Um guarda para o seu último defeito',
    text: 'Volte ao defeito do seu diário, da aula de depuração.',
    steps: [
      'Desfaça a correção numa branch',
      'Escreva o teste com os dados do relato e veja-o falhar',
      'Traga a correção de volta e veja-o passar',
      'Faça um commit com os dois juntos e a causa na mensagem',
    ],
  },
  sources: [
    { title: 'Node.js: executor de testes (em inglês)', url: 'https://nodejs.org/api/test.html' },
    { title: 'Vitest: primeiros passos (em inglês)', url: 'https://vitest.dev/guide/' },
  ],
};
