const db = require('../config/database');

module.exports = {
  async listar() {
    const [linhas] = await db.query(
      `SELECT c.*, (SELECT COUNT(*) FROM produtos p WHERE p.categoria_id = c.id) AS total_produtos
       FROM categorias c ORDER BY c.nome`);
    return linhas;
  },
  async buscarPorId(id) {
    const [linhas] = await db.query('SELECT * FROM categorias WHERE id = ?', [id]);
    return linhas[0];
  },
  async criar(nome) { await db.query('INSERT INTO categorias (nome) VALUES (?)', [nome]); },
  async atualizar(id, nome) { await db.query('UPDATE categorias SET nome=? WHERE id=?', [nome, id]); },
  async excluir(id) { await db.query('DELETE FROM categorias WHERE id = ?', [id]); }
};
