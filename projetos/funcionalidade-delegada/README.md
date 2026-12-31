# Funcionalidade delegada

Projeto da etapa **Delegar e revisar** da trilha Primeira vaga em dev.

Aqui a IA escreve a primeira versão e **você responde por ela**. A base é o controle de despesas pronto. Pode usar o seu, se ele passar em `npm test`.

## Como rodar

Precisa do Node 22.13 ou mais novo. Não há nada para instalar.

    npm start                  abre em http://localhost:3000
    npm test                   o que já funcionava precisa continuar funcionando
    npm run conferir           a sua versão do orçamento
    npm run conferir:proposta  a versão da pasta proposta

## O pedido

Leia `PEDIDO.md`. Ele é vago de propósito.

## O que fazer, nesta ordem

1. Preencha `ESPECIFICACAO.md`. A seção "Combinado" responde às dúvidas que você deveria ter; leia **depois** de escrever as suas perguntas.
2. Delegue a um agente de código, com a sua especificação.
   **Sem acesso a um?** Use `proposta/api.js`: ela imita uma versão gerada e tem cinco problemas. Nem todos aparecem na mesma conferência.
3. Revise o diff na ordem da aula: pedido, arquivos, testes, código, execução.
   Para ver o diff da proposta: `git diff --no-index api.js proposta/api.js`
4. Para cada problema: um comentário com motivo e um teste que falha.
5. Corrija, ou peça a correção, até `npm test` e `npm run conferir` passarem.
6. Preencha `DECISOES.md`. É ele que você vai mostrar numa entrevista.

## Pronto quando

- [ ] a especificação tem exemplos com números
- [ ] você recusou ou mudou pelo menos uma coisa, com motivo escrito
- [ ] `npm test` e `npm run conferir` passam
- [ ] você explica qualquer linha do diff
