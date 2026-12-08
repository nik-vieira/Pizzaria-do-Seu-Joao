const express = require('express');
const { calcularTotal, ErroPedido, TAMANHOS } = require('../services/calcularTotal');

const router = express.Router();

const TIPOS = ['retirada', 'entrega'];
const pedidos = [];   // em memória: some quando o servidor reinicia (V4 resolve)
let proximoId = 1;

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

// POST /api/pedidos
router.post('/', function (req, res) {
  const corpo = req.body || {};

  const erros = validarCorpo(corpo);
  if (erros.length > 0) {
    return res.status(400).json({ erros: erros });
  }

  try {
    // Note: corpo.total (se vier) é IGNORADO. O servidor recalcula.
    const total = calcularTotal(corpo.itens, corpo.tipo);

    const pedido = {
      id: proximoId++,
      nome: corpo.nome.trim(),
      telefone: '55' + String(corpo.telefone).replace(/\D/g, ''),
      tipo: corpo.tipo,
      endereco: corpo.tipo === 'entrega' ? corpo.endereco.trim() : null,
      itens: corpo.itens.map(function (i) {
        return { saborId: i.saborId, tamanho: i.tamanho, quantidade: i.quantidade };
      }),
      total: total,
      status: 'novo',
    };
    pedidos.push(pedido);

    return res.status(201).json(pedido);
  } catch (erro) {
    if (erro instanceof ErroPedido) {
      return res.status(erro.status).json({ erro: erro.message });
    }
    throw erro; // erro inesperado: deixa o Express tratar (500)
  }
});

module.exports = router;