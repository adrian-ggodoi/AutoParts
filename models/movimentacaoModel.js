const db = require('../config/database');

module.exports = {
  async listar(filtros = {}) {
    let sql = `
      SELECT * FROM (
        SELECT e.id, 'Entrada' AS tipo, e.produto_id, p.codigo, p.nome AS produto,
               e.quantidade, e.data, u.nome AS usuario, f.nome AS parceiro, 'Fornecedor' AS parceiro_tipo
        FROM entradas e
        JOIN produtos p ON p.id = e.produto_id
        LEFT JOIN usuarios u ON u.id = e.usuario_id
        LEFT JOIN fornecedores f ON f.id = e.fornecedor_id
        UNION ALL
        SELECT s.id, 'Saida' AS tipo, s.produto_id, p.codigo, p.nome AS produto,
               s.quantidade, s.data, u.nome AS usuario, c.nome AS parceiro, 'Cliente' AS parceiro_tipo
        FROM saidas s
        JOIN produtos p ON p.id = s.produto_id
        LEFT JOIN usuarios u ON u.id = s.usuario_id
        LEFT JOIN clientes c ON c.id = s.cliente_id
      ) AS mov WHERE 1=1`;
    const params = [];
    if (filtros.produto_id) { sql += ' AND mov.produto_id = ?'; params.push(filtros.produto_id); }
    if (filtros.tipo) { sql += ' AND mov.tipo = ?'; params.push(filtros.tipo); }
    if (filtros.inicio) { sql += ' AND DATE(mov.data) >= ?'; params.push(filtros.inicio); }
    if (filtros.fim) { sql += ' AND DATE(mov.data) <= ?'; params.push(filtros.fim); }
    sql += ' ORDER BY mov.data DESC';
    if (filtros.limite) { sql += ' LIMIT ?'; params.push(Number(filtros.limite)); }
    const [linhas] = await db.query(sql, params);
    return linhas;
  }
};
