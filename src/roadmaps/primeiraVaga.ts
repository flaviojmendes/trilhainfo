import { withAILearning } from './aiLearning';
import { Level } from '../entity/RoadmapModel';
import {
  accessibility,
  career,
  css,
  delivery,
  git,
  html,
  javascript,
  project,
  sql,
  topic,
  typescript,
  web,
} from './curriculum';
import { resources as r } from './resources';

/**
 * One stack from start to finish (JavaScript/TypeScript, Node and SQL) and one order: read, fix,
 * build, review. Every stage ends in something the learner can show.
 */
export const data: Level[] = withAILearning(
  [
    {
      id: 'primeiraVaga.pe-no-chao',
      label: 'Comece com o pé no chão',
      description:
        'Entenda o que as vagas de entrada pedem hoje e como a web funciona. Nesta etapa a IA só explica: quem escreve é você.',
      items: [
        topic(
          'Como se entra na área hoje',
          'Veja o que anúncios brasileiros de entrada pedem, o que mudou com a IA e por que ler, depurar e explicar código pesam tanto. Nenhuma trilha garante contratação; esta mostra o que treinar e como provar.',
          [r.contribute, r.ai],
          'Abra cinco anúncios de estágio ou vaga júnior da sua região. Anote o que se repete, marque o que você já sabe e escolha uma única lacuna para começar.',
          'primeiraVaga.como-se-entra-na-area',
        ),
        web,
      ],
    },
    {
      id: 'primeiraVaga.primeira-pagina',
      label: 'Sua primeira página',
      description: 'Estrutura, aparência e histórico do código. Publique cedo, mesmo simples.',
      items: [html, css, git],
    },
    {
      id: 'primeiraVaga.javascript',
      label: 'JavaScript que você consegue explicar',
      description: 'Escreva à mão antes de pedir ajuda. É esta base que permite revisar uma IA.',
      items: [javascript],
    },
    project(
      'Página publicada',
      'Publique uma página para um serviço ou iniciativa real, com uma lista que filtra enquanto a pessoa digita.',
      'A página abre por um endereço público, funciona no celular e pelo teclado, e o README conta o problema, como rodar e uma decisão sua. Você explica cada linha sem consultar ninguém.',
      [r.html, r.css, r.pages],
      'primeiraVaga.pagina-publicada',
      'pagina-publicada',
    ),
    {
      id: 'primeiraVaga.ferramentas',
      label: 'Ferramentas de quem trabalha com código',
      description: 'Abra um projeto que não é seu, instale e rode. Tipos avisam antes do erro.',
      items: [
        topic(
          'Projeto na sua máquina',
          'Entenda package.json, dependências, scripts e o servidor local. Saiba instalar, rodar e ler a mensagem quando algo não sobe.',
          [r.vite, r.js],
          'Clone um projeto pequeno, rode os scripts e descreva o que cada um faz antes de mudar qualquer arquivo.',
          'primeiraVaga.projeto-na-sua-maquina',
        ),
        typescript,
      ],
    },
    {
      id: 'primeiraVaga.ler-e-consertar',
      label: 'Ler e consertar',
      description:
        'O primeiro trabalho costuma ser em código que já existe. Aqui a IA sugere hipóteses; quem confirma a causa é você.',
      items: [
        topic(
          'Ler código de outra pessoa',
          'Encontre a entrada, siga um dado do começo ao fim e preveja o resultado antes de rodar. Faça perguntas ao código em vez de reescrevê-lo.',
          [r.js, r.contribute],
          'Escolha um projeto aberto pequeno. Siga um clique da tela até a mudança no dado e escreva o caminho em cinco linhas.',
          'primeiraVaga.ler-codigo',
        ),
        topic(
          'Depurar com método',
          'Reproduza, isole, levante uma hipótese, teste uma coisa por vez e prove a correção. Leia a mensagem de erro inteira, da última linha para cima.',
          [r.js, r.ai],
          'Provoque um erro no seu projeto, registre esperado e observado e confirme a causa com um log ou breakpoint antes de corrigir.',
          'primeiraVaga.depurar',
        ),
        topic(
          'Testes que protegem a correção',
          'Escreva o teste que falha por causa do defeito, corrija e veja passar. Assim o defeito não volta sem avisar.',
          [r.testingLibrary, r.js],
          'Pegue um defeito que você já corrigiu e escreva o teste que o teria encontrado.',
          'primeiraVaga.testes',
        ),
      ],
    },
    project(
      'Aplicativo consertado',
      'Receba um aplicativo pequeno com defeitos plantados e relatos de usuários. Reproduza, corrija e proteja cada correção com um teste.',
      'Cada defeito tem reprodução, causa, menor correção e teste que falhava antes. O histórico do Git conta uma correção por commit.',
      [r.testingLibrary, r.git],
      'primeiraVaga.aplicativo-consertado',
      'aplicativo-consertado',
    ),
    {
      id: 'primeiraVaga.interface',
      label: 'Interface com React',
      description:
        'Componentes, estado e dados de uma API, um trecho por vez com a IA em parceria.',
      items: [
        topic(
          'React na medida do projeto',
          'Aprenda componentes, props, estado, formulários e requisições. Deixe recursos avançados para quando o projeto pedir.',
          [r.react, r.vite],
          'Construa a lista e o formulário de despesas com dados de mentira. Explique onde mora cada estado e por quê.',
          'primeiraVaga.react',
        ),
        accessibility,
      ],
    },
    {
      id: 'primeiraVaga.api-e-dados',
      label: 'API, banco e login',
      description: 'O outro lado da tela: receber, validar, guardar e proteger.',
      items: [
        topic(
          'API com Node',
          'Receba requisições, valide a entrada, responda com o status certo e fale com o banco usando parâmetros.',
          [r.node, r.http],
          'Crie as rotas de listar, criar e apagar despesas. Teste cada uma com entrada certa, errada e vazia.',
          'primeiraVaga.api-com-node',
        ),
        sql,
        topic(
          'Login e permissões',
          'Separe quem é a pessoa do que ela pode fazer. Guarde senha com hash e confira o dono do dado em toda rota.',
          [r.security, r.http],
          'Crie duas contas e tente ler e apagar a despesa da outra pelo endereço. As duas tentativas precisam falhar.',
          'primeiraVaga.login-e-permissoes',
        ),
        topic(
          'Tela e API conversando',
          'Trate espera, erro e lista vazia. Mostre a mensagem da API e não perca o que a pessoa digitou.',
          [r.fetch, r.react],
          'Desligue a API no meio do uso. A tela explica o que houve e permite tentar de novo?',
          'primeiraVaga.tela-e-api',
        ),
      ],
    },
    {
      id: 'primeiraVaga.publicar',
      label: 'Publicar com segurança',
      items: [delivery],
    },
    project(
      'Controle de despesas',
      'Construa um produto completo: cadastro, login, despesas por pessoa, filtro por mês e total.',
      'Uma pessoa não vê a despesa da outra, entradas inválidas têm mensagem clara, os testes rodam a cada pull request e o projeto está publicado com README.',
      [r.react, r.node, r.sql],
      'primeiraVaga.controle-de-despesas',
      'controle-de-despesas',
    ),
    {
      id: 'primeiraVaga.do-pedido-ao-diff',
      label: 'Do pedido ao diff',
      description: 'Agora a IA escreve a primeira versão, e você responde por ela.',
      items: [
        topic(
          'Especificar uma tarefa',
          'Escreva o que muda, o que não muda, exemplos de entrada e saída e como conferir. Um pedido claro serve para uma pessoa e para um agente.',
          [r.codexPrompts, r.claudePractices],
          'Peça a mesma mudança duas vezes: uma em uma linha e outra com exemplos e limites. Compare os dois diffs.',
          'primeiraVaga.especificar',
        ),
        topic(
          'Revisar código gerado',
          'Leia o diff procurando o que ele não diz: caso vazio, erro engolido, permissão esquecida, teste que não testa. Peça mudança com motivo.',
          [r.claudePractices, r.git],
          'Revise um diff gerado por IA no seu projeto. Encontre um problema, escreva o comentário e confirme com um teste.',
          'primeiraVaga.revisar',
        ),
      ],
    },
    project(
      'Funcionalidade delegada',
      'Especifique uma funcionalidade do controle de despesas, delegue a um agente e revise o resultado até poder defendê-lo.',
      'O registro mostra o pedido, o que você recusou ou corrigiu, o motivo e a verificação que rodou. Você explica qualquer linha do diff.',
      [r.git, r.claudePractices, r.codexPrompts],
      'primeiraVaga.funcionalidade-delegada',
      'funcionalidade-delegada',
    ),
    {
      ...career,
      items: [
        ...career.items,
        topic(
          'Currículo e leitura de vaga',
          'Separe requisito de desejo, conte projetos com problema e resultado e escreva só o que consegue defender.',
          [r.contribute, r.git],
          'Escolha uma vaga real, ligue cada requisito a uma evidência sua e reescreva três linhas do currículo.',
          'primeiraVaga.curriculo-e-vaga',
        ),
        topic(
          'Entrevista com e sem IA',
          'Algumas etapas proíbem IA, outras pedem que você use uma. Treine as duas: pensar em voz alta e conduzir a ferramenta.',
          [r.ai, r.codexPrompts],
          'Faça o mesmo exercício duas vezes: sozinho, em voz alta, e com IA, explicando cada sugestão que aceitou ou recusou.',
          'primeiraVaga.entrevista',
        ),
      ],
    },
    project(
      'Simulação de processo seletivo',
      'Passe por uma simulação completa: apresentação do projeto, código para ler e consertar e uma conversa sobre decisões.',
      'Você grava ou faz com alguém, recebe feedback por escrito, escolhe uma lacuna e repete a etapa mais fraca uma semana depois.',
      [r.git, r.ai],
      'primeiraVaga.simulacao',
    ),
    {
      id: 'primeiraVaga.contribuicao',
      label: 'Contribuição em projeto aberto (opcional)',
      optional: true,
      description:
        'Depois da entrega, aprofunde a área de que mais gostou nas outras trilhas ou pratique em código de verdade.',
      items: [
        topic(
          'Sua primeira contribuição',
          'Ler um projeto grande, combinar a mudança com quem mantém e receber revisão é a prática mais parecida com o trabalho.',
          [r.contribute, r.git],
          'Escolha uma issue marcada para iniciantes, comente antes de começar e envie um pull request pequeno.',
          'primeiraVaga.primeira-contribuicao',
        ),
      ],
    },
  ],
  'primeira-vaga',
);
