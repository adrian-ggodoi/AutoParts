const Produto = require('../models/produtoModel');
const Entrada = require('../models/entradaModel');
const Saida = require('../models/saidaModel');

module.exports = {
  async index(req, res) {
    const tipo = req.query.tipo || 'estoque';
    const inicio = req.query.inicio || '';
    const fim = req.query.fim || '';

    let dados = [];
    let titulo = '';

    if (tipo === 'estoque') {
      titulo = 'Estoque atual';
      dados = await Produto.listar();
    } else if (tipo === 'baixo') {
      titulo = 'Estoque baixo';
      dados = await Produto.estoqueBaixo();
    } else if (tipo === 'entradas') {
      titulo = 'Entradas do periodo';
      dados = await Entrada.listar({ inicio, fim });
    } else if (tipo === 'saidas') {
      titulo = 'Saidas do periodo';
      dados = await Saida.listar({ inicio, fim });
    } else if (tipo === 'mais_vendidos') {
      titulo = 'Produtos mais vendidos';
      dados = await Saida.maisVendidos(10);
    }

    res.render('relatorios', { tipo, titulo, dados, inicio, fim });
  }
};
