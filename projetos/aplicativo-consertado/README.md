# Conta da casa

Projeto da etapa **Ler e consertar** da trilha Primeira vaga em dev.

Quatro pessoas dividem uma casa e usam este aplicativo para anotar os gastos. Quem escreveu saiu do projeto. Os testes passam, e mesmo assim chegaram cinco reclamações.

## Como rodar

Precisa do Node 22 ou mais novo. Não há nada para instalar.

    npm start           abre em http://localhost:3000
    npm test            os testes que já existiam, e os seus
    npm run conferir    a conferência final, para usar só no fim

## O que fazer

Leia `RELATOS.md`. Para **cada** relato:

1. Reproduza na tela. Anote esperado e observado.
2. Escreva em `test/contas.js` um teste que falha por causa do defeito.
3. Ache a causa e faça a menor correção.
4. Veja todos os testes passarem.
5. Faça um commit só dessa correção, com a causa na mensagem.

`npm run conferir` diz se os cinco foram resolvidos. Se você abrir a pasta `conferencia` antes, vai ler as respostas e perder o treino.

## Uso de IA nesta etapa

Peça hipóteses e formas de testá-las. Não peça a correção: confirme a causa você.

## Pronto quando

- [ ] os cinco relatos têm um teste seu que falhava antes
- [ ] há um commit por correção
- [ ] `npm run conferir` passa inteiro
- [ ] você conta a causa de cada um sem olhar o código
