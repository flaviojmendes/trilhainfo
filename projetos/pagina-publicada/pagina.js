import { itens } from './itens.js';
import { filtrar } from './filtro.js';

const busca = document.querySelector('#busca');
const lista = document.querySelector('#lista');
const contagem = document.querySelector('#contagem');

function mostrar() {
  const achados = filtrar(itens, busca.value);
  lista.replaceChildren(
    ...achados.map((item) => {
      const linha = document.createElement('li');
      const nome = document.createElement('strong');
      nome.textContent = item.nome;
      linha.append(nome, ': ' + item.descricao);
      return linha;
    }),
  );
  contagem.textContent = achados.length ? '' : 'Nada encontrado. Tente outra palavra.';
}

busca.addEventListener('input', mostrar);
mostrar();
