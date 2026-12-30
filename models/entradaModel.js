const db = require('../config/database');

module.exports = {
  async criar(e) {
    await db.query(
      'INSERT INTO entradas (produto_id, fornecedor_id, usuario_id, quantidade, preco_compra) VALUES (?,?,?,?,?)',
      [e.produto_id, e.fornecedor_id || null, e.usuario_id, e.quantidade, e.preco_compra]
    );
  },

  async registrarCompra({ fornecedor_id, usuario_id, itens }) {
    if (!Array.isArray(itens) || !itens.length || itens.some(item =>
      !Number.isInteger(Number(item.produto_id)) || Number(item.produto_id) <= 0 ||
      !Number.isInteger(Number(item.quantidade)) || Number(item.quantidade) <= 0 ||
      !Number.isFinite(Number(item.preco_compra)) || Number(item.preco_compra) <= 0
    )) {
      throw new Error('Existe um item invalido no carrinho.');
    }

    const conexao = await db.getConnection();

    try {
      await conexao.beginTransaction();

      for (const item of itens) {
        await conexao.query(
          'INSERT INTO entradas (produto_id, fornecedor_id, usuario_id, quantidade, preco_compra) VALUES (?,?,?,?,?)',
          [item.produto_id, fornecedor_id, usuario_id, item.quantidade, item.preco_compra]
        );

        await conexao.query(
          'UPDATE produtos SET quantidade = quantidade + ? WHERE id = ?',
          [item.quantidade, item.produto_id]
        );
      }

      await conexao.commit();
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  },

  async listar(filtros = {}) {
    let sql = `
      SELECT e.*, p.nome AS produto, p.codigo, f.nome AS fornecedor, u.nome AS usuario
      FROM entradas e
      JOIN produtos p ON p.id = e.produto_id
      LEFT JOIN fornecedores f ON f.id = e.fornecedor_id
      LEFT JOIN usuarios u ON u.id = e.usuario_id
      WHERE 1=1`;
    const params = [];
    if (filtros.produto_id) { sql += ' AND e.produto_id = ?'; params.push(filtros.produto_id); }
    if (filtros.inicio) { sql += ' AND DATE(e.data) >= ?'; params.push(filtros.inicio); }
    if (filtros.fim) { sql += ' AND DATE(e.data) <= ?'; params.push(filtros.fim); }
    sql += ' ORDER BY e.data DESC';
    const [linhas] = await db.query(sql, params);
    return linhas;
  }
};