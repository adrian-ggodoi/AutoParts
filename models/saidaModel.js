const db = require('../config/database');

module.exports = {
  async registrarVenda({ cliente_id, usuario_id, itens }) {
    const itensAgrupados = new Map();

    if (!Array.isArray(itens) || !itens.length) {
      throw new Error('Adicione pelo menos um produto ao carrinho.');
    }

    for (const item of itens) {
      const produtoId = Number(item.produto_id);
      const quantidade = Number(item.quantidade);

      if (!Number.isInteger(produtoId) || produtoId <= 0 || !Number.isInteger(quantidade) || quantidade <= 0) {
        throw new Error('Existe um item invalido no carrinho.');
      }

      itensAgrupados.set(produtoId, (itensAgrupados.get(produtoId) || 0) + quantidade);
    }

    const avisosEstoque = [];
    const conexao = await db.getConnection();

    try {
      await conexao.beginTransaction();

      for (const [produtoId, quantidade] of itensAgrupados) {
        const [produtos] = await conexao.query(`
          SELECT p.id, p.nome, p.quantidade, p.estoque_minimo, p.porcentagem_lucro,
                 COALESCE((
                   SELECT e.preco_compra
                   FROM entradas e
                   WHERE e.produto_id = p.id
                   ORDER BY e.data DESC, e.id DESC
                   LIMIT 1
                 ), 0) AS ultimo_preco_compra
          FROM produtos p
          WHERE p.id = ?
          FOR UPDATE`, [produtoId]);

        const produto = produtos[0];
        if (!produto) throw new Error('Produto nao encontrado.');
        if (quantidade > Number(produto.quantidade)) {
          throw new Error(`Estoque insuficiente para ${produto.nome}. Disponivel: ${produto.quantidade} unidade(s).`);
        }

        const precoCompra = Number(produto.ultimo_preco_compra) || 0;
        if (precoCompra <= 0) {
          throw new Error(`O produto ${produto.nome} ainda nao possui preco de compra registrado em uma entrada.`);
        }

        const lucro = Number(produto.porcentagem_lucro) || 0;
        const precoUnitario = Number((precoCompra * (1 + lucro / 100)).toFixed(2));
        const quantidadeFinal = Number(produto.quantidade) - quantidade;

        await conexao.query(
          `INSERT INTO saidas (produto_id, cliente_id, usuario_id, quantidade, preco_venda)
           VALUES (?,?,?,?,?)`,
          [produtoId, cliente_id, usuario_id, quantidade, precoUnitario]
        );

        const [resultado] = await conexao.query(
          'UPDATE produtos SET quantidade = quantidade - ? WHERE id = ? AND quantidade >= ?',
          [quantidade, produtoId, quantidade]
        );

        if (resultado.affectedRows !== 1) {
          throw new Error(`Nao foi possivel atualizar o estoque de ${produto.nome}. Atualize a pagina e tente novamente.`);
        }

        if (quantidadeFinal <= Number(produto.estoque_minimo)) {
          avisosEstoque.push({
            nome: produto.nome,
            quantidade: quantidadeFinal,
            minimo: Number(produto.estoque_minimo)
          });
        }
      }

      await conexao.commit();
      return avisosEstoque;
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  },

  async listar(filtros = {}) {
    let sql = `
      SELECT s.*, p.nome AS produto, p.codigo, c.nome AS cliente, u.nome AS usuario
      FROM saidas s
      JOIN produtos p ON p.id = s.produto_id
      LEFT JOIN clientes c ON c.id = s.cliente_id
      LEFT JOIN usuarios u ON u.id = s.usuario_id
      WHERE 1=1`;
    const params = [];
    if (filtros.produto_id) { sql += ' AND s.produto_id = ?'; params.push(filtros.produto_id); }
    if (filtros.inicio) { sql += ' AND DATE(s.data) >= ?'; params.push(filtros.inicio); }
    if (filtros.fim) { sql += ' AND DATE(s.data) <= ?'; params.push(filtros.fim); }
    sql += ' ORDER BY s.data DESC';
    const [linhas] = await db.query(sql, params);
    return linhas;
  },

  async maisVendidos(limite = 10) {
    const [linhas] = await db.query(`
      SELECT p.codigo, p.nome AS produto, p.marca, SUM(s.quantidade) AS total_vendido
      FROM saidas s JOIN produtos p ON p.id = s.produto_id
      GROUP BY p.id ORDER BY total_vendido DESC LIMIT ?`, [limite]);
    return linhas;
  }
};
