// Os mesmos sabores da V1. Preços em centavos.
const pool = require('./db');

// Devolve no mesmo formato da V3: { id, nome, disponivel, precos: { P, M, G } }
async function listarSabores() {
  const [linhas] = await pool.execute(
    `SELECT s.id, s.nome, s.disponivel, p.tamanho, p.valor
       FROM sabores s
       JOIN precos p ON p.sabor_id = s.id
      ORDER BY s.id`
  );

  const porId = new Map();
  for (const linha of linhas) {
    if (!porId.has(linha.id)) {
      porId.set(linha.id, {
        id: linha.id,
        nome: linha.nome,
        disponivel: Boolean(linha.disponivel),   // o MySQL devolve 1 ou 0
        precos: {},
      });
    }
    porId.get(linha.id).precos[linha.tamanho] = linha.valor;
  }
  return [...porId.values()];
}

module.exports = { listarSabores };