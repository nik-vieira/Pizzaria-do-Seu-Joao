const pool = require('./db');

async function buscarTaxaEntrega() {
  const [linhas] = await pool.execute(
    'SELECT valor FROM configuracoes WHERE chave = ?',
    ['taxa_entrega']
  );
  if (linhas.length === 0) {
    throw new Error('Configuração taxa_entrega não encontrada.');
  }
  return Number(linhas[0].valor);
}

module.exports = { buscarTaxaEntrega };