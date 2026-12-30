const Cliente = require('../models/clienteModel');

module.exports = {
  async index(req, res) {
    const clientes = await Cliente.listar(req.query.busca);
    const editando = req.query.editar ? await Cliente.buscarPorId(req.query.editar) : null;
    res.render('clientes', { clientes, editando, busca: req.query.busca || '', erro: req.query.erro || null });
  },
  async salvar(req, res) {
    const { id, nome, cpf, telefone, email, cep, estado, cidade, bairro, rua, numero } = req.body;
    if (!nome) return res.redirect('/clientes?erro=' + encodeURIComponent('O nome e obrigatorio.'));
    const dados = { nome, cpf, telefone, email, cep, estado, cidade, bairro, rua, numero };
    if (id) await Cliente.atualizar(id, dados); else await Cliente.criar(dados);
    res.redirect('/clientes');
  },
  async excluir(req, res) {
    await Cliente.excluir(req.params.id);
    res.redirect('/clientes');
  }
};
