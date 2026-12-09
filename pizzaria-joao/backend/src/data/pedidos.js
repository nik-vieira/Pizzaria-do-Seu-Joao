const pool = require('./db');

// Grava o pedido e os itens JUNTOS: ou entram os dois, ou nenhum.
async function criarPedido(pedido, itens) {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.execute(
      `INSERT INTO pedidos (nome, telefone, tipo, endereco, taxa, total, status)
       VALUES (?, ?, ?, ?, ?, ?, 'novo')`,
      [pedido.nome, pedido.telefone, pedido.tipo, pedido.endereco,
       pedido.taxa, pedido.total]
    );
    const pedidoId = resultado.insertId;

    for (const item of itens) {
      await conexao.execute(
        `INSERT INTO itens_pedido
           (pedido_id, sabor_id, tamanho, quantidade, preco_unitario)
         VALUES (?, ?, ?, ?, ?)`,
        [pedidoId, item.saborId, item.tamanho, item.quantidade, item.precoUnitario]
      );
    }

    await conexao.commit();
    return pedidoId;
  } catch (erro) {
    await conexao.rollback();   // desfaz tudo o que foi feito desde o beginTransaction
    throw erro;
  } finally {
    conexao.release();          // devolve a conexão ao pool, dê certo ou erre
  }
}

module.exports = { criarPedido };