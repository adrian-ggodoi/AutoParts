const Produto = require('../models/produtoModel');
const Categoria = require('../models/categoriaModel');

module.exports = {
  async index(req, res) {
    const filtros = { busca: req.query.busca, categoria_id: req.query.categoria_id };
    const produtos = await Produto.listar(filtros);
    const categorias = await Categoria.listar();
    const editando = req.query.editar ? await Produto.buscarPorId(req.query.editar) : null;
    res.render('produtos', { produtos, categorias, editando, filtros, erro: req.query.erro || null });
  },

  async salvar(req, res) {
    const { id, codigo, nome, descricao, marca, categoria_id, estoque_minimo, porcentagem_lucro } = req.body;

    const codigoLimpo = String(codigo || '').trim();
    const nomeLimpo = String(nome || '').trim();
    const estoqueMinimo = Number(estoque_minimo || 0);
    const lucro = Number(String(porcentagem_lucro || '0').replace(',', '.'));

    if (!codigoLimpo || !nomeLimpo) return res.redirect('/produtos?erro=' + encodeURIComponent('Codigo e nome sao obrigatorios.'));
    if (!Number.isInteger(estoqueMinimo) || estoqueMinimo < 0)
      return res.redirect('/produtos?erro=' + encodeURIComponent('O estoque minimo deve ser um numero inteiro igual ou maior que zero.'));
    if (!Number.isFinite(lucro) || lucro < 0)
      return res.redirect('/produtos?erro=' + encodeURIComponent('A porcentagem de lucro deve ser um numero valido igual ou maior que zero.'));
    if (await Produto.existeCodigo(codigoLimpo, id || 0))
      return res.redirect('/produtos?erro=' + encodeURIComponent('Ja existe um produto com este codigo.'));

    const dados = {
      codigo: codigoLimpo,
      nome: nomeLimpo,
      descricao: descricao || '',
      marca,
      categoria_id: categoria_id || null,
      estoque_minimo: estoqueMinimo,
      porcentagem_lucro: lucro
    };

    if (id) await Produto.atualizar(id, dados);
    else await Produto.criar(dados);

    res.redirect('/produtos');
  },

  async excluir(req, res) {
    await Produto.excluir(req.params.id);
    res.redirect('/produtos');
  },

  // Tela de consulta de estoque (somente leitura + filtros)
  async consulta(req, res) {
    const filtros = { busca: req.query.busca, categoria_id: req.query.categoria_id };
    const produtos = await Produto.listar(filtros);
    const produtosSugestoes = await Produto.listar();
    const categorias = await Categoria.listar();
    res.render('consulta', { produtos, produtosSugestoes, categorias, filtros });
  }
};
