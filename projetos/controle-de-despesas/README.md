# Controle de despesas

Projeto da etapa **Construir** da trilha Primeira vaga em dev.

Um produto completo: conta, login, despesas de cada pessoa, filtro por mês e total. O cadastro e o login já funcionam. O resto é seu.

## Como rodar

Precisa do Node 22.13 ou mais novo, que já traz um banco SQLite. Não há nada para instalar.

    npm start    abre em http://localhost:3000
    npm test     o contrato da API

O Node pode avisar que o SQLite é experimental. Pode ignorar.

## Como as peças se encaixam

| Arquivo | O que faz | Você mexe? |
| --- | --- | --- |
| `banco.js` | cria as tabelas | quando precisar de uma coluna |
| `senha.js` | hash com sal | não |
| `api.js` | recebe um pedido, devolve status e corpo | **sim, aqui está o trabalho** |
| `servidor.js` | liga a API ao HTTP e aos cookies | não |
| `publico/` | a tela | **sim** |
| `test/api.js` | o contrato: o que a API promete | leia antes de começar |

`api.js` não conhece HTTP: é uma função que recebe um objeto e devolve outro. Por isso os testes rodam em milissegundos.

## O que fazer, nesta ordem

1. Leia `test/api.js` inteiro. Ele é a especificação.
2. Faça passar um teste por vez: criar, listar, filtrar, total, apagar.
3. Só então monte a tela em `publico/`. Trate espera, erro e lista vazia.
4. Crie duas contas e tente ler e apagar a despesa da outra.
5. Coloque os testes para rodar a cada pull request, com GitHub Actions.
6. Publique e escreva no README uma decisão sua e o motivo.

Quer usar React ou Express? Pode, depois que a API passar nos testes. Trocar a casca com os testes verdes é um ótimo exercício.

## Uso de IA nesta etapa

Um trecho por vez: você pede, lê, roda o teste e só então segue. Se não consegue explicar uma linha, ela não entra.

## Pronto quando

- [ ] todos os testes passam
- [ ] uma pessoa não vê nem apaga a despesa da outra
- [ ] entradas inválidas mostram uma mensagem clara na tela
- [ ] os testes rodam a cada pull request
- [ ] está publicado, com README
