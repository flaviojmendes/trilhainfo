const preparar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

export function filtrar(itens, busca) {
  const termo = preparar(busca);
  return itens.filter((item) => preparar(item.nome + ' ' + item.descricao).includes(termo));
}
