const Usuario = require('../models/usuarioModel');

module.exports = {
  async index(req, res) {
    const usuarios = await Usuario.listar();
    const editando = req.query.editar ? await Usuario.buscarPorId(req.query.editar) : null;
    res.render('usuarios', { usuarios, editando, erro: req.query.erro || null });
  },
  async salvar(req, res) {
    const { id, senha, tipo } = req.body;
    const nome = String(req.body.nome || '').trim();
    const usuario = String(req.body.usuario || '').trim();
    if (!nome || !usuario) return res.redirect('/usuarios?erro=' + encodeURIComponent('Nome e usuario sao obrigatorios.'));
    if (!id && !senha) return res.redirect('/usuarios?erro=' + encodeURIComponent('Informe a senha do novo usuario.'));
    if (await Usuario.existeUsuario(usuario, id || 0))
      return res.redirect('/usuarios?erro=' + encodeURIComponent('Este nome de usuario ja existe.'));

    const dados = { nome, usuario, senha, tipo: tipo === 'admin' ? 'admin' : 'funcionario' };
    if (id) await Usuario.atualizar(id, dados); else await Usuario.criar(dados);
    res.redirect('/usuarios');
  },
  async excluir(req, res) {
    if (Number(req.params.id) === req.session.usuario.id)
      return res.redirect('/usuarios?erro=' + encodeURIComponent('Voce nao pode excluir o proprio usuario.'));
    await Usuario.excluir(req.params.id);
    res.redirect('/usuarios');
  }
};
