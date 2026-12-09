const express = require('express');
const { resolverItens, calcularTotal, ErroPedido, TAMANHOS }
  = require('../services/calcularTotal');
const { listarSabores } = require('../data/sabores');
const { buscarTaxaEntrega } = require('../data/configuracoes');
const { criarPedido } = require('../data/pedidos');

const router = express.Router();
const TIPOS = ['retirada', 'entrega'];
// Devolve uma lista de erros de formato (lista vazia = ok)
function validarCorpo(corpo) {
  const erros = [];

  if (typeof corpo.nome !== 'string' || corpo.nome.trim() === '') {
    erros.push('Informe o nome.');
  }

  const digitos = String(corpo.telefone || '').replace(/\D/g, '');
  if (digitos.length < 10 || digitos.length > 11) {
    erros.push('Telefone inválido. Use DDD + número (10 ou 11 dígitos).');
  }

  if (!TIPOS.includes(corpo.tipo)) {
    erros.push('Tipo deve ser "retirada" ou "entrega".');
  } else if (corpo.tipo === 'entrega'
      && (typeof corpo.endereco !== 'string' || corpo.endereco.trim() === '')) {
    erros.push('Informe o endereço para entrega.');
  }

  if (!Array.isArray(corpo.itens) || corpo.itens.length === 0) {
    erros.push('O pedido precisa de pelo menos um item.');
  } else {
    corpo.itens.forEach(function (item, i) {
      const n = i + 1;
      if (!Number.isInteger(item.saborId)) {
        erros.push('Item ' + n + ': saborId inválido.');
      }
      if (!TAMANHOS.includes(item.tamanho)) {
        erros.push('Item ' + n + ': tamanho deve ser P, M ou G.');
      }
      if (!Number.isInteger(item.quantidade) || item.quantidade < 1) {
        erros.push('Item ' + n + ': quantidade deve ser um inteiro maior que zero.');
      }
    });
  }

  return erros;
}

router.post('/', async function (req, res, next) {
  const corpo = req.body || {};

  const erros = validarCorpo(corpo);
  if (erros.length > 0) {
    return res.status(400).json({ erros: erros });
  }

  try {
    // Preços e taxa vêm do BANCO. Qualquer total enviado pelo cliente é ignorado.
    const catalogo = await listarSabores();
    const taxaEntrega = await buscarTaxaEntrega();

    const itens = resolverItens(corpo.itens, catalogo);
    const total = calcularTotal(itens, corpo.tipo, taxaEntrega);
    const taxa = corpo.tipo === 'entrega' ? taxaEntrega : 0;

    const pedidoId = await criarPedido({
      nome: corpo.nome.trim(),
      telefone: '55' + String(corpo.telefone).replace(/\D/g, ''),
      tipo: corpo.tipo,
      endereco: corpo.tipo === 'entrega' ? corpo.endereco.trim() : null,
      taxa: taxa,
      total: total,
    }, itens);

    return res.status(201).json({
      id: pedidoId,
      tipo: corpo.tipo,
      itens: itens,
      taxa: taxa,
      total: total,
      status: 'novo',
    });
  } catch (erro) {
    if (erro instanceof ErroPedido) {
      return res.status(erro.status).json({ erro: erro.message });
    }
    next(erro);
  }
});

module.exports = router;