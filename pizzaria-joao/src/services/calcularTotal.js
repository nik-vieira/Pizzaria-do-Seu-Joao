const { sabores } = require('../data/sabores');

const TAXA_ENTREGA = 500; // R$ 5,00, em centavos
const TAMANHOS = ['P', 'M', 'G'];

// Erro com código HTTP embutido, para a rota saber o que responder
class ErroPedido extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

// itens: [{ saborId, tamanho, quantidade }]  |  tipo: 'retirada' ou 'entrega'
// Os preços vêm SEMPRE da lista do servidor, nunca do cliente.
function calcularTotal(itens, tipo) {
  let total = 0;

  for (const item of itens) {
    const sabor = sabores.find(function (s) { return s.id === item.saborId; });

    if (!sabor) {
      throw new ErroPedido(404, 'Sabor ' + item.saborId + ' não existe.');
    }
    if (!sabor.disponivel) {
      throw new ErroPedido(409, 'O sabor ' + sabor.nome + ' está esgotado.');
    }
    if (!TAMANHOS.includes(item.tamanho)) {
      throw new ErroPedido(400, 'Tamanho inválido: ' + item.tamanho + '.');
    }

    total += sabor.precos[item.tamanho] * item.quantidade;
  }

  if (tipo === 'entrega') {
    total += TAXA_ENTREGA;
  }
  return total;
}

module.exports = { calcularTotal, ErroPedido, TAXA_ENTREGA, TAMANHOS };