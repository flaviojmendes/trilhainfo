/** Lê um valor digitado, como "35,90", e devolve o número de centavos. */
export function lerValor(texto) {
  const numero = Number(texto.trim().replace(',', '.'));
  if (!(numero > 0)) return null;
  return Math.round(numero * 100);
}

export function formatar(centavos) {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

let proximoId = 1;

export function adicionar(gastos, { pessoa, descricao, centavos, data }) {
  return [...gastos, { id: proximoId++, pessoa, descricao, centavos, data }];
}

export function total(gastos) {
  return gastos.reduce((soma, gasto) => soma + gasto.centavos, 0);
}

/** Quanto cada pessoa gastou, na ordem em que aparecem. */
export function porPessoa(gastos) {
  const resumo = {};
  for (const gasto of gastos) {
    resumo[gasto.pessoa] = (resumo[gasto.pessoa] || 0) + gasto.centavos;
  }
  return resumo;
}

export function maiores(gastos) {
  return gastos.sort((a, b) => b.centavos - a.centavos);
}

/** Gastos de um mês. `mes` vai de 1 a 12 e `data` é um texto como "2026-05-01". */
export function doMes(gastos, ano, mes) {
  return gastos.filter((gasto) => {
    const data = new Date(gasto.data);
    return data.getFullYear() === ano && data.getMonth() + 1 === mes;
  });
}

/** Apaga o gasto que está na linha clicada. `visiveis` é a lista na ordem da tela. */
export function apagarLinha(gastos, visiveis, linha) {
  return gastos.filter((_, posicao) => posicao !== linha);
}
