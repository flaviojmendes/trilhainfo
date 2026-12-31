import { LessonContent } from '../types';

export const content: LessonContent = {
  hook: 'Você já deve ter ouvido duas frases opostas: “sobra vaga em tecnologia” e “a IA acabou com o júnior”. Nenhuma das duas ajuda a decidir o que estudar amanhã. Esta aula mostra o que anúncios brasileiros de entrada pedem, o que mudou de verdade e, no meio do caminho, você já conserta o seu primeiro defeito.',
  sections: [
    {
      id: 'o-que-as-vagas-pedem',
      title: 'O que as vagas de entrada pedem',
      blocks: [
        {
          type: 'text',
          text: 'Em vez de opinião, contamos. Lemos 63 anúncios de estágio e vaga júnior publicados em dois murais abertos da comunidade brasileira, um de frontend e um de backend, entre julho de 2025 e dezembro de 2026. Esta é a parte que se repete:',
        },
        {
          type: 'table',
          caption: 'Em quantos dos 63 anúncios cada assunto aparece',
          head: ['Assunto', 'Aparece em', 'Onde você treina aqui'],
          rows: [
            ['Git', '49%', 'Etapa Base'],
            ['JavaScript ou TypeScript', '46%', 'Etapa Base'],
            ['API e REST', '46%', 'Etapa Construir'],
            ['SQL', '41%', 'Etapa Construir'],
            ['Testes', '38%', 'Etapa Ler e consertar'],
            ['Node', '34%', 'Etapa Construir'],
            ['React', '31%', 'Etapa Construir'],
            ['Inglês', '19%', 'Leitura de documentação, aos poucos'],
          ],
        },
        {
          type: 'callout',
          tone: 'note',
          title: 'O limite desta conta',
          text: 'São poucos anúncios, de dois murais, contados por palavra. Serve para escolher por onde começar, não para descrever o país inteiro. Python (23%) e Java (11%) também aparecem: são caminhos válidos, só não cabem todos ao mesmo tempo.',
        },
        {
          type: 'quiz',
          question:
            'Um anúncio de estágio lista 14 tecnologias. Você conhece 4. O que faz mais sentido?',
          options: [
            {
              text: 'Estudar as outras 10 antes de se candidatar',
              feedback:
                'Quando terminar, a vaga já fechou e a próxima pedirá outra lista. Anúncio costuma misturar o necessário com o desejado.',
            },
            {
              text: 'Ver se as 4 são as do dia a dia da vaga e, se forem, se candidatar mostrando um projeto que as usa',
              correct: true,
              feedback:
                'Isso. O que decide é o miolo da vaga. Um projeto que você sabe explicar vale mais que dez palavras na lista.',
            },
            {
              text: 'Colocar as 14 no currículo para passar no filtro',
              feedback:
                'Na entrevista alguém vai perguntar sobre elas. Escreva só o que você consegue defender.',
            },
          ],
        },
      ],
    },
    {
      id: 'seu-primeiro-conserto',
      title: 'Seu primeiro conserto',
      blocks: [
        {
          type: 'text',
          text: 'Boa parte do trabalho de quem começa é receber um relato de problema em algo que já existe. Vamos fazer isso agora, sem teoria. À esquerda está o código de uma página; ao lado, como ela aparece. Você só precisa achar o texto errado e corrigir.',
        },
        {
          type: 'playground',
          title: 'A padaria está perdendo venda',
          task: 'Encontre no código os dois textos errados e corrija. O que está entre `<` e `>` é marcação: não mexa nela por enquanto.',
          report: {
            steps: 'A dona da padaria abriu o site pelo celular.',
            expected: 'O título diz “Pão quentinho” e o preço é R$ 1,20.',
            observed: 'O título diz “Pão quentino” e o preço aparece como R$ 12,0.',
          },
          html: `<h1>Pão quentino</h1>
<p>Sai do forno às 7h e às 17h.</p>
<p>Unidade: <strong id="preco">R$ 12,0</strong></p>`,
          css: `body { font-family: sans-serif; padding: 16px; }
strong { color: #a33b00; }`,
          checks: [
            {
              label: 'O título está escrito certo',
              test: "return document.querySelector('h1').textContent.trim() === 'Pão quentinho';",
            },
            {
              label: 'O preço da unidade é R$ 1,20',
              test: "return document.querySelector('#preco').textContent.trim() === 'R$ 1,20';",
            },
          ],
          hints: [
            'Compare letra por letra o título do relato com o que está entre `<h1>` e `</h1>`.',
            'O preço fica entre `<strong id="preco">` e `</strong>`. A vírgula está no lugar errado.',
            'O título certo é `Pão quentinho`, com “nh”. O preço certo é `R$ 1,20`.',
          ],
          solution: {
            html: `<h1>Pão quentinho</h1>
<p>Sai do forno às 7h e às 17h.</p>
<p>Unidade: <strong id="preco">R$ 1,20</strong></p>`,
          },
        },
        {
          type: 'text',
          text: 'Repare no que você fez: leu um relato, comparou o **esperado** com o **observado**, achou o ponto e conferiu o resultado. É o mesmo ciclo de um defeito difícil. Muda o tamanho do código, não o método.',
        },
      ],
    },
    {
      id: 'o-que-mudou-com-a-ia',
      title: 'O que mudou com a IA',
      blocks: [
        {
          type: 'text',
          text: 'Ferramentas de IA escrevem código simples em segundos. Por isso “sei escrever um formulário” prova menos do que provava. E há sinais de que a entrada ficou mais apertada: uma pesquisa da Anthropic estima que a contratação de pessoas de 22 a 25 anos em profissões mais expostas à IA caiu cerca de 14% em relação a 2022. O próprio estudo avisa que o resultado está no limite do que a estatística permite afirmar, e ele olha para os Estados Unidos.',
        },
        {
          type: 'text',
          text: 'O outro lado: alguém precisa saber se aquele código está certo. Num experimento com 52 pessoas, a maioria em começo de carreira, quem aprendeu uma biblioteca nova com IA acertou em média 50% da prova; quem aprendeu sem IA acertou 67%. A maior diferença foi em **depuração**, justamente achar o que está errado. Quem usou a IA para perguntar conceitos, e não para receber pronto, foi bem.',
        },
        {
          type: 'classify',
          prompt: 'Você está aprendendo. O que fazer com a IA em cada situação?',
          buckets: ['Pedir ajuda ajuda', 'Pedir pronto atrapalha'],
          items: [
            { text: '“Explique com outro exemplo o que é um array”', bucket: 0 },
            { text: '“Faça o exercício da aula para mim”', bucket: 1 },
            {
              text: '“Meu código dá este erro. Que perguntas eu deveria fazer para achar a causa?”',
              bucket: 0,
            },
            { text: '“Corrija e me devolva só o código final”', bucket: 1 },
            { text: '“Me faça três perguntas para ver se entendi”', bucket: 0 },
          ],
          explanation:
            'A regra desta trilha: enquanto você aprende algo, a IA explica e pergunta. Quando você já sabe fazer, ela pode fazer e você revisa. A etapa Delegar e revisar treina exatamente isso.',
        },
      ],
    },
    {
      id: 'o-que-serve-de-prova',
      title: 'O que serve de prova',
      blocks: [
        {
          type: 'text',
          text: 'Certificado diz que você assistiu. Quem contrata quer saber se você **faz** e se você **explica**. Por isso cada etapa desta trilha termina em algo que dá para abrir, testar e discutir.',
        },
        {
          type: 'cards',
          columns: 2,
          items: [
            {
              title: 'Projeto no ar',
              text: 'Um endereço que a pessoa abre no celular dela em cinco segundos.',
            },
            {
              title: 'Histórico no Git',
              text: 'Mudanças pequenas, com mensagens que contam o que você decidiu.',
            },
            {
              title: 'Defeito consertado',
              text: 'O relato, a causa que você encontrou e o teste que impede a volta.',
            },
            {
              title: 'Revisão com motivo',
              text: 'O que você recusou de um código gerado por IA, e por quê.',
            },
          ],
        },
        {
          type: 'order',
          prompt: 'Coloque as etapas desta trilha em ordem.',
          items: [
            'Base: publicar uma página que você sabe explicar',
            'Ler e consertar: resolver defeitos em código de outra pessoa',
            'Construir: um produto com tela, API, banco e login',
            'Delegar e revisar: a IA escreve, você responde pelo resultado',
            'Candidatura: currículo, leitura de vaga e entrevista',
          ],
          explanation:
            'Ler vem antes de construir porque é o que mais falta em quem só seguiu tutorial, e revisar vem depois porque só se revisa bem o que já se sabe fazer.',
        },
        {
          type: 'explain',
          prompt:
            'Uma amiga pergunta: “se a IA já programa, por que você vai estudar isso?”. Responda em duas ou três frases, como você falaria.',
          points: [
            'Alguém precisa saber se o código gerado está certo',
            'Ler, depurar e explicar são habilidades que se treinam fazendo',
            'Não promete emprego garantido',
          ],
          model:
            'Porque escrever ficou mais rápido, mas saber se está certo continua com gente. Vou treinar justamente ler, achar erro e explicar decisões. Não é garantia de vaga, mas é o que me deixa capaz de responder pelo que entrego.',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'O que ninguém pode prometer',
          text: 'Nenhum curso garante contratação, e desconfie de quem promete prazo. O que está na sua mão é ter o que mostrar e saber conversar sobre isso.',
        },
      ],
    },
  ],
  recap: [
    'Git, JavaScript, APIs, SQL e testes são o que mais se repete nos anúncios de entrada que contamos.',
    'Escrever código simples prova menos do que antes; ler, depurar, revisar e explicar prova mais.',
    'Enquanto aprendo, a IA explica e pergunta. Quando já sei fazer, ela faz e eu reviso.',
    'Consertar é comparar o esperado com o observado, achar o ponto, mudar e conferir.',
  ],
  cards: [
    {
      id: 'esperado-observado',
      front: 'Quais são as duas informações que todo relato de defeito precisa ter?',
      back: 'O que era esperado e o que foi observado. A distância entre os dois é o defeito.',
    },
    {
      id: 'ia-aprendendo',
      front: 'Como usar IA enquanto você ainda está aprendendo um assunto?',
      back: 'Para explicar, dar outro exemplo e fazer perguntas. Não para entregar o exercício pronto.',
    },
    {
      id: 'experimento',
      front: 'No experimento da Anthropic, em que quem usou IA mais ficou para trás?',
      back: 'Em depuração: achar e entender o que está errado no código.',
    },
    {
      id: 'lista-da-vaga',
      front: 'A vaga lista 14 tecnologias e você sabe 4. O que olhar primeiro?',
      back: 'Se as 4 são as do dia a dia da vaga. Se forem, candidate-se com um projeto que as usa.',
    },
    {
      id: 'prova',
      front: 'O que serve de prova melhor que um certificado?',
      back: 'Algo que abre, roda e que você explica: projeto no ar, histórico no Git, defeito consertado, revisão com motivo.',
    },
  ],
  mission: {
    title: 'Faça a sua própria conta',
    text: 'Os números desta aula são do Brasil todo. Os seus são os da sua cidade, ou do trabalho remoto que você aceitaria.',
    steps: [
      'Abra cinco anúncios de estágio ou vaga júnior que você aceitaria',
      'Anote o que aparece em três ou mais deles',
      'Marque o que você já sabe mostrar e escolha uma única lacuna para começar',
      'Escolha em Meu progresso quantos dias por semana cabem na sua vida',
    ],
  },
  sources: [
    { title: 'Vagas de frontend da comunidade', url: 'https://github.com/frontendbr/vagas/issues' },
    { title: 'Vagas de backend da comunidade', url: 'https://github.com/backend-br/vagas/issues' },
    {
      title: 'Anthropic: como a IA afeta o aprendizado de programação (em inglês)',
      url: 'https://www.anthropic.com/research/AI-assistance-coding-skills',
    },
    {
      title: 'Anthropic: IA e mercado de trabalho (em inglês)',
      url: 'https://www.anthropic.com/research/labor-market-impacts',
    },
  ],
};
