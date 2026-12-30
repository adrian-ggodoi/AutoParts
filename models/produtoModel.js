const db = require('../config/database');

const SELECT_BASE = `
  SELECT p.*, c.nome AS categoria_nome,
         COALESCE((
           SELECT e.preco_compra
           FROM entradas e
           WHERE e.produto_id = p.id
           ORDER BY e.data DESC, e.id DESC
           LIMIT 1
         ), 0) AS ultimo_preco_compra,
         ROUND(
           COALESCE((
             SELECT e.preco_compra
             FROM entradas e
             WHERE e.produto_id = p.id
             ORDER BY e.data DESC, e.id DESC
             LIMIT 1
           ), 0) * (1 + (p.porcentagem_lucro / 100)),
           2
         ) AS preco_venda_calculado
  FROM produtos p
  LEFT JOIN categorias c ON c.id = p.categoria_id
`;

module.exports = {
  async listar(filtros = {}) {
    let sql = SELECT_BASE + ' WHERE 1=1';
    const params = [];

    if (filtros.busca) {
      sql += ' AND (p.nome LIKE ? OR p.codigo LIKE ? OR p.marca LIKE ? OR p.descricao LIKE ?)';
      const b = '%' + filtros.busca + '%';
      params.push(b, b, b, b);
    }
    if (filtros.categoria_id) {
      sql += ' AND p.categoria_id = ?';
      params.push(filtros.categoria_id);
    }
    if (filtros.status === 'baixo') sql += ' AND p.quantidade > 0 AND p.quantidade <= p.estoque_minimo';
    if (filtros.status === 'sem') sql += ' AND p.quantidade <= 0';

    sql += ' ORDER BY p.nome';
    const [linhas] = await db.query(sql, params);
    return linhas;
  },
  async buscarPorId(id) {
    const [linhas] = await db.query(SELECT_BASE + ' WHERE p.id = ?', [id]);
    return linhas[0];
  },
  async existeCodigo(codigo, ignorarId = 0) {
    const [linhas] = await db.query('SELECT id FROM produtos WHERE codigo = ? AND id <> ?', [codigo, ignorarId]);
    return linhas.length > 0;
  },
  async criar(p) {
    await db.query(
      `INSERT INTO produtos (codigo, nome, descricao, marca, categoria_id, quantidade, estoque_minimo, porcentagem_lucro)
       VALUES (?,?,?,?,?,0,?,?)`,
      [p.codigo, p.nome, p.descricao, p.marca, p.categoria_id || null, p.estoque_minimo, p.porcentagem_lucro]);
  },
  async atualizar(id, p) {
    await db.query(
      `UPDATE produtos
       SET codigo=?, nome=?, descricao=?, marca=?, categoria_id=?, estoque_minimo=?, porcentagem_lucro=?
       WHERE id=?`,
      [p.codigo, p.nome, p.descricao, p.marca, p.categoria_id || null, p.estoque_minimo, p.porcentagem_lucro, id]);
  },
  async excluir(id) { await db.query('DELETE FROM produtos WHERE id = ?', [id]); },

  // Soma (entrada) ou subtrai (saida) a quantidade do estoque
  async alterarEstoque(id, diferenca) {
    await db.query('UPDATE produtos SET quantidade = quantidade + ? WHERE id = ?', [diferenca, id]);
  },

  async estoqueBaixo() {
    const [linhas] = await db.query(SELECT_BASE + ' WHERE p.quantidade <= p.estoque_minimo ORDER BY p.quantidade');
    return linhas;
  },

  // Numeros usados no dashboard
  async estatisticas() {
    const [linhas] = await db.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN quantidade > 0 AND quantidade <= estoque_minimo THEN 1 ELSE 0 END) AS baixo,
        SUM(CASE WHEN quantidade <= 0 THEN 1 ELSE 0 END) AS sem_estoque,
        COALESCE(SUM(quantidade),0) AS pecas
      FROM produtos`);
    return linhas[0];
  }
};
