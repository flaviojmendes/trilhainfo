# Especificação: orçamento do mês

## Problema

<!-- Quem precisa disto e o que não consegue fazer hoje? -->

## Minhas perguntas

<!-- Escreva pelo menos três antes de ler a seção Combinado. -->

## Comportamento

## Exemplos

| Orçamento | Total do mês | Resposta |
| --- | --- | --- |

## O que não muda

## Como conferir

---

## Combinado

Respostas de quem fez o pedido:

- O orçamento é de cada pessoa e de cada mês. Maio não muda junho.
- `PUT /api/orcamento` recebe `{ "mes": "2026-05", "centavos": 50000 }`, responde 200 e devolve o mesmo. Enviar de novo troca o valor.
- `centavos` é um inteiro maior que zero, como nas despesas. Mês ou valor inválido responde 400 com mensagem.
- `GET /api/despesas?mes=...` ganha o campo `orcamento`: `null` quando não há, ou `{ "centavos": 50000, "passou": 0 }`.
- `passou` é quanto o total ficou **acima** do orçamento. Gastar exatamente o orçamento não é passar: `passou` é 0.
- Sem sessão, 401. O resto da API não muda.
