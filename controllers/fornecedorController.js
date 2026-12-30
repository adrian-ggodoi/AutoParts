const Fornecedor = require('../models/fornecedorModel');

module.exports = {
  async index(req, res) {
    const fornecedores = await Fornecedor.listar(req.query.busca);
    const editando = req.query.editar ? await Fornecedor.buscarPorId(req.query.editar) : null;
    res.render('fornecedores', { fornecedores, editando, busca: req.query.busca || '', erro: req.query.erro || null });
  },
  async salvar(req, res) {
    const { id, nome, cnpj, telefone, email, cep, estado, cidade, bairro, rua, numero } = req.body;
    if (!nome) return res.redirect('/fornecedores?erro=' + encodeURIComponent('O nome e obrigatorio.'));
    const dados = { nome, cnpj, telefone, email, cep, estado, cidade, bairro, rua, numero };
    if (id) await Fornecedor.atualizar(id, dados); else await Fornecedor.criar(dados);
    res.redirect('/fornecedores');
  },
  async excluir(req, res) {
    await Fornecedor.excluir(req.params.id);
    res.redirect('/fornecedores');
  }
};
