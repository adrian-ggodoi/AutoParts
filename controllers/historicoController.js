const Movimentacao = require('../models/movimentacaoModel');
const Produto = require('../models/produtoModel');

module.exports = {
  async index(req, res) {
    const filtros = {
      produto_id: req.query.produto_id,
      tipo: req.query.tipo,
      inicio: req.query.inicio,
      fim: req.query.fim
    };
    const movimentacoes = await Movimentacao.listar(filtros);
    const produtos = await Produto.listar();
    res.render('historico', { movimentacoes, produtos, filtros });
  }
};
