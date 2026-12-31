import { LessonMeta } from '../types';

const updatedAt = '2026-12-31';

export const lessons: LessonMeta[] = [
  {
    id: 'primeira-vaga-hoje',
    title: 'Como se entra na área hoje',
    summary:
      'O que 63 anúncios brasileiros de entrada pedem, o que mudou com a IA, o que serve de prova e o seu primeiro defeito consertado.',
    minutes: 12,
    groupIds: ['primeiraVaga.como-se-entra-na-area'],
    objectives: [
      'Separar o que se repete nos anúncios do que é lista de desejos',
      'Consertar um defeito comparando o esperado com o observado',
      'Decidir quando a IA ajuda e quando atrapalha quem está aprendendo',
      'Escolher uma única lacuna para começar',
    ],
    updatedAt,
    load: () => import('../content/primeiraVagaHoje'),
  },
  {
    id: 'ler-codigo-de-outra-pessoa',
    title: 'Ler código de outra pessoa',
    summary:
      'Achar a entrada, seguir um dado até a saída, prever o resultado antes de rodar e fazer uma mudança pequena sem quebrar o resto.',
    minutes: 18,
    groupIds: ['primeiraVaga.ler-codigo', 'entrevistas.codigo-depuracao-e-revisao'],
    objectives: [
      'Seguir um dado da entrada à saída em código que você nunca viu',
      'Prever o que um trecho imprime e usar o erro para achar a lacuna',
      'Descobrir quem usa uma função antes de mudá-la',
      'Explicar o caminho de um dado sem olhar o código',
    ],
    updatedAt,
    load: () => import('../content/lerCodigoDeOutraPessoa'),
  },
  {
    id: 'depurar-com-metodo',
    title: 'Depurar com método',
    summary:
      'Reproduzir, isolar, confirmar a causa e provar a correção, em quatro defeitos: valor vazio, texto no lugar de número, lista alterada e espera esquecida.',
    minutes: 22,
    groupIds: ['primeiraVaga.depurar', 'entrevistas.codigo-depuracao-e-revisao'],
    objectives: [
      'Reproduzir e isolar um defeito antes de tentar corrigir',
      'Escrever uma hipótese que possa ser derrubada',
      'Ler uma mensagem de erro e achar quem mandou o valor errado',
      'Encontrar defeitos que não mostram mensagem nenhuma',
    ],
    updatedAt,
    load: () => import('../content/depurarComMetodo'),
  },
  {
    id: 'testes-que-seguram-a-correcao',
    title: 'Testes que seguram a correção',
    summary:
      'Escrever o teste que falha por causa do defeito, escolher poucos casos que pegam muito e reconhecer o teste que não testa nada.',
    minutes: 18,
    groupIds: ['primeiraVaga.testes'],
    objectives: [
      'Escrever um teste de regressão e vê-lo falhar pelo motivo certo',
      'Escolher casos de limite que pegam versões com defeito',
      'Reconhecer testes que passam sem proteger nada',
    ],
    updatedAt,
    load: () => import('../content/testesQueSeguramACorrecao'),
  },
  {
    id: 'login-e-permissoes-com-node',
    title: 'Login e permissões com Node',
    summary:
      'Quem é a pessoa e o que ela pode fazer, senha guardada com hash e a brecha mais comum em APIs: ler o dado do vizinho trocando um número.',
    minutes: 20,
    groupIds: ['primeiraVaga.login-e-permissoes', 'fullstack.sessoes-e-permissoes'],
    objectives: [
      'Separar autenticação de autorização e escolher entre 401, 403 e 404',
      'Explicar por que senha se guarda com hash e sal',
      'Conferir o dono do dado em toda rota da API',
      'Encontrar falhas de permissão num diff',
    ],
    updatedAt,
    load: () => import('../content/loginEPermissoesComNode'),
  },
  {
    id: 'especificar-uma-tarefa',
    title: 'Especificar uma tarefa',
    summary:
      'Transformar um pedido vago em algo que uma pessoa ou um agente implementa sem adivinhar, com exemplos que eliminam mal-entendidos.',
    minutes: 16,
    groupIds: ['primeiraVaga.especificar'],
    objectives: [
      'Escrever um pedido com problema, comportamento, exemplos, limites e verificação',
      'Distinguir requisito que dá para conferir de frase vaga',
      'Escolher exemplos que só a interpretação certa acerta',
      'Dividir um pedido até caber numa revisão curta',
    ],
    updatedAt,
    load: () => import('../content/especificarUmaTarefa'),
  },
  {
    id: 'revisar-codigo-gerado',
    title: 'Revisar código gerado por IA',
    summary:
      'Quatro diffs para revisar procurando o que eles não dizem: vazio, erro engolido, limite, permissão e mudança fora do pedido.',
    minutes: 20,
    groupIds: ['primeiraVaga.revisar', 'aiLearning.validar-trabalho-gerado-por-ia'],
    objectives: [
      'Revisar um diff a partir do pedido, na ordem que evita se perder',
      'Encontrar vazio, erro engolido, limite, permissão e escopo',
      'Escrever um comentário com reprodução, efeito e pedido',
      'Confirmar um problema com um teste',
    ],
    updatedAt,
    load: () => import('../content/revisarCodigoGerado'),
  },
  {
    id: 'entrevista-com-e-sem-ia',
    title: 'Entrevista com e sem IA',
    summary:
      'Descobrir as regras, pensar em voz alta, consertar código pronto e conduzir uma IA enquanto alguém observa.',
    minutes: 20,
    groupIds: ['primeiraVaga.entrevista', 'entrevistas.desafio-tecnico-e-conversa-com-a-equipe'],
    objectives: [
      'Perguntar e seguir a regra sobre IA em cada etapa',
      'Resolver um problema narrando o raciocínio',
      'Ler e consertar código pronto durante uma conversa',
      'Conduzir uma IA e recusar sugestões com motivo',
    ],
    updatedAt,
    load: () => import('../content/entrevistaComESemIa'),
  },
];
