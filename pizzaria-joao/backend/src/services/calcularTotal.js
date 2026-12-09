const TAMANHOS = ['P', 'M', 'G'];

class ErroPedido extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

// Confere cada item contra o catálogo (vindo do banco) e "congela" o preço
function resolverItens(itens, catalogo) {
  return itens.map(function (item) {
    const sabor = catalogo.find(function (s) { return s.id === item.saborId; });

    if (!sabor) {
      throw new ErroPedido(404, 'Sabor ' + item.saborId + ' não existe.');
    }
    if (!sabor.disponivel) {
      throw new ErroPedido(409, 'O sabor ' + sabor.nome + ' está esgotado.');
    }
    if (!TAMANHOS.includes(item.tamanho)) {
      throw new ErroPedido(400, 'Tamanho inválido: ' + item.tamanho + '.');
    }

    return {
      saborId: sabor.id,
      nome: sabor.nome,
      tamanho: item.tamanho,
      quantidade: item.quantidade,
      precoUnitario: sabor.precos[item.tamanho],
    };
  });
}

// Só soma. Não sabe de banco, de HTTP nem de tela.
function calcularTotal(itensResolvidos, tipo, taxaEntrega) {
  let total = 0;
  itensResolvidos.forEach(function (item) {
    total += item.precoUnitario * item.quantidade;
  });
  if (tipo === 'entrega') {
    total += taxaEntrega;
  }
  return total;
}

module.exports = { resolverItens, calcularTotal, ErroPedido, TAMANHOS };