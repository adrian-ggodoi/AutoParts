const Categoria = require('../models/categoriaModel');

module.exports = {
  async index(req, res) {
    const categorias = await Categoria.listar();
    const editando = req.query.editar ? await Categoria.buscarPorId(req.query.editar) : null;
    res.render('categorias', { categorias, editando, erro: req.query.erro || null });
  },
  async salvar(req, res) {
    const { id, nome } = req.body;
    if (!nome) return res.redirect('/categorias?erro=' + encodeURIComponent('Informe o nome da categoria.'));
    try {
      if (id) await Categoria.atualizar(id, nome);
      else await Categoria.criar(nome);
    } catch (e) {
      return res.redirect('/categorias?erro=' + encodeURIComponent('Categoria ja cadastrada.'));
    }
    res.redirect('/categorias');
  },
  async excluir(req, res) {
    await Categoria.excluir(req.params.id);
    res.redirect('/categorias');
  }
};
