import * as contas from './contas.js';

const campo = (seletor) => document.querySelector(seletor);
let ordenarPorValor = false;

let gastos = [
  ['Ana', 'Internet', 9990, '2026-05-10'],
  ['Caio', 'Lâmpadas', 4200, '2026-05-20'],
  ['Bia', 'Gás', 12000, '2026-05-12'],
  ['caio ', 'Mercado', 31550, '2026-05-01'],
].reduce(
  (lista, [pessoa, descricao, centavos, data]) =>
    contas.adicionar(lista, { pessoa, descricao, centavos, data }),
  [],
);

function celula(texto) {
  const td = document.createElement('td');
  td.append(texto);
  return td;
}

function mostrar() {
  const [ano, mes] = campo('#mes').value.split('-').map(Number);
  let visiveis = ano ? contas.doMes(gastos, ano, mes) : gastos;
  if (ordenarPorValor) visiveis = contas.maiores(visiveis);

  campo('#ordem').textContent = ordenarPorValor ? 'Voltar ao extrato' : 'Ver maiores gastos';
  campo('#gastos').replaceChildren(
    ...visiveis.map((gasto, linha) => {
      const tr = document.createElement('tr');
      const apagar = document.createElement('button');
      apagar.type = 'button';
      apagar.textContent = 'Apagar';
      apagar.setAttribute('aria-label', 'Apagar ' + gasto.descricao);
      apagar.addEventListener('click', () => {
        gastos = contas.apagarLinha(gastos, visiveis, linha);
        mostrar();
      });
      const dia = gasto.data.split('-').reverse().join('/');
      tr.append(
        celula(dia),
        celula(gasto.pessoa),
        celula(gasto.descricao),
        celula(contas.formatar(gasto.centavos)),
        celula(apagar),
      );
      return tr;
    }),
  );
  campo('#resumo').replaceChildren(
    ...Object.entries(contas.porPessoa(visiveis)).map(([pessoa, centavos]) => {
      const li = document.createElement('li');
      li.textContent = pessoa + ': ' + contas.formatar(centavos);
      return li;
    }),
  );
}

campo('#novo').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(evento.target));
  const centavos = contas.lerValor(dados.valor);
  campo('#aviso').textContent = centavos ? '' : 'Informe um valor maior que zero.';
  if (!centavos) return;
  gastos = contas.adicionar(gastos, { ...dados, centavos });
  evento.target.reset();
  mostrar();
});
campo('#mes').addEventListener('input', mostrar);
campo('#ordem').addEventListener('click', () => {
  ordenarPorValor = !ordenarPorValor;
  mostrar();
});
mostrar();
