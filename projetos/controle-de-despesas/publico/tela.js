/** Fala com a API. Em caso de erro, lança a mensagem que ela mandou. */
export async function api(metodo, caminho, corpo) {
  const resposta = await fetch('/api' + caminho, {
    method: metodo,
    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = resposta.status === 204 ? undefined : await resposta.json();
  if (!resposta.ok) throw new Error(dados?.erro || 'Algo deu errado.');
  return dados;
}

const conta = document.querySelector('#conta');
const aviso = document.querySelector('#aviso');

conta.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  aviso.textContent = '';
  try {
    const dados = Object.fromEntries(new FormData(conta));
    await api('POST', '/' + (evento.submitter?.value || 'entrar'), dados);
    conta.hidden = true;
    document.querySelector('#despesas').hidden = false;
    // Próximo passo: buscar e mostrar as despesas.
  } catch (erro) {
    aviso.textContent = erro.message;
  }
});
