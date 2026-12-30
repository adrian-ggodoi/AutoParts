const Produto = require('../models/produtoModel');
const Entrada = require('../models/entradaModel');
const Saida = require('../models/saidaModel');
const Fornecedor = require('../models/fornecedorModel');
const Cliente = require('../models/clienteModel');

module.exports = {
  async telaEntrada(req, res) {
    const produtos = await Produto.listar();
    const fornecedores = await Fornecedor.listar();
    const ultimas = await Entrada.listar({});
    res.render('entrada', {
      produtos, fornecedores,
      ultimas: ultimas.slice(0, 10),
      erro: req.query.erro || null,
      sucesso: req.query.sucesso || null
    });
  },

  async salvarEntrada(req, res) {
    const fornecedorId = Number(req.body.fornecedor_id);
    const produtoIds = Array.isArray(req.body.produto_ids) ? req.body.produto_ids : [req.body.produto_ids].filter(Boolean);
    const quantidades = Array.isArray(req.body.quantidades) ? req.body.quantidades : [req.body.quantidades].filter(Boolean);
    const precosCompra = Array.isArray(req.body.precos_compra) ? req.body.precos_compra : [req.body.precos_compra].filter(Boolean);

    if (!Number.isInteger(fornecedorId) || fornecedorId <= 0) {
      return res.redirect('/estoque/entrada?erro=' + encodeURIComponent('Selecione um fornecedor para a compra.'));
    }

    if (!produtoIds.length || produtoIds.length !== quantidades.length || produtoIds.length !== precosCompra.length) {
      return res.redirect('/estoque/entrada?erro=' + encodeURIComponent('Adicione pelo menos um produto ao carrinho.'));
    }

    const itens = produtoIds.map((produtoId, indice) => ({
      produto_id: Number(produtoId),
      quantidade: Number(quantidades[indice]),
      preco_compra: Number(String(precosCompra[indice]).replace(',', '.'))
    }));

    if (itens.some(item => !Number.isInteger(item.produto_id) || item.produto_id <= 0 || !Number.isInteger(item.quantidade) || item.quantidade <= 0 || !Number.isFinite(item.preco_compra) || item.preco_compra <= 0)) {
      return res.redirect('/estoque/entrada?erro=' + encodeURIComponent('Existe um item invalido no carrinho.'));
    }

    try {
      await Entrada.registrarCompra({
        fornecedor_id: fornecedorId,
        usuario_id: req.session.usuario.id,
        itens
      });

      res.redirect('/estoque/entrada?sucesso=' + encodeURIComponent('Compra registrada com sucesso!'));
    } catch (erro) {
      res.redirect('/estoque/entrada?erro=' + encodeURIComponent(erro.message));
    }
  },

  async telaSaida(req, res) {
    const produtos = await Produto.listar();
    const clientes = await Cliente.listar();
    const ultimas = await Saida.listar({});
    res.render('saida', {
      produtos, clientes,
      ultimas: ultimas.slice(0, 10),
      erro: req.query.erro || null,
      sucesso: req.query.sucesso || null,
      aviso: req.query.aviso || null
    });
  },

  async salvarSaida(req, res) {
    const clienteId = Number(req.body.cliente_id);
    const produtoIds = Array.isArray(req.body.produto_ids) ? req.body.produto_ids : [req.body.produto_ids].filter(Boolean);
    const quantidades = Array.isArray(req.body.quantidades) ? req.body.quantidades : [req.body.quantidades].filter(Boolean);

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      return res.redirect('/estoque/saida?erro=' + encodeURIComponent('Selecione um cliente para a venda.'));
    }
    if (!produtoIds.length || produtoIds.length !== quantidades.length) {
      return res.redirect('/estoque/saida?erro=' + encodeURIComponent('Adicione pelo menos um produto ao carrinho.'));
    }

    const itens = produtoIds.map((produtoId, indice) => ({
      produto_id: Number(produtoId),
      quantidade: Number(quantidades[indice])
    }));

    if (itens.some(item => !Number.isInteger(item.produto_id) || item.produto_id <= 0 || !Number.isInteger(item.quantidade) || item.quantidade <= 0)) {
      return res.redirect('/estoque/saida?erro=' + encodeURIComponent('Existe um item invalido no carrinho.'));
    }

    try {
      const avisosEstoque = await Saida.registrarVenda({
        cliente_id: clienteId,
        usuario_id: req.session.usuario.id,
        itens
      });

      const aviso = avisosEstoque.length
        ? 'Atenção: estoque mínimo atingido ou ultrapassado. ' + avisosEstoque.map(item => `${item.nome}: restam ${item.quantidade} unidade(s), estoque mínimo: ${item.minimo}. Recomenda-se realizar uma nova compra.`).join(' ')
        : '';

      res.redirect('/estoque/saida?sucesso=' + encodeURIComponent('Venda registrada com sucesso!') + (aviso ? '&aviso=' + encodeURIComponent(aviso) : ''));
    } catch (erro) {
      res.redirect('/estoque/saida?erro=' + encodeURIComponent(erro.message));
    }
  }
};
