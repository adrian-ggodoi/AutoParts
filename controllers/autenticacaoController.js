const Usuario = require('../models/usuarioModel');
const Produto = require('../models/produtoModel');
const Cliente = require('../models/clienteModel');
const Fornecedor = require('../models/fornecedorModel');
const Movimentacao = require('../models/movimentacaoModel');

module.exports = {
  telaLogin(req, res) {
    if (req.session.usuario) return res.redirect('/dashboard');
    res.render('login', { erro: null });
  },

  async entrar(req, res) {
    const { usuario, senha } = req.body;
    if (!usuario || !senha) return res.render('login', { erro: 'Preencha usuario e senha.' });

    const encontrado = await Usuario.buscarPorLogin(usuario.trim(), senha);
    if (!encontrado) return res.render('login', { erro: 'Usuario ou senha incorretos.' });

    req.session.usuario = { id: encontrado.id, nome: encontrado.nome, usuario: encontrado.usuario, tipo: encontrado.tipo };
    res.redirect('/dashboard');
  },

  telaCadastro(req, res) {
    if (req.session.usuario) return res.redirect('/dashboard');
    res.render('cadastro', { erro: null });
  },

  async cadastrar(req, res) {
    const { nome, usuario, senha, confirmarSenha } = req.body;

    if (!nome || !usuario || !senha || !confirmarSenha) {
      return res.render('cadastro', { erro: 'Preencha todos os campos.' });
    }

    if (senha !== confirmarSenha) {
      return res.render('cadastro', { erro: 'As senhas nao coincidem.' });
    }

    const usuarioLimpo = usuario.trim();

    if (await Usuario.existeUsuario(usuarioLimpo)) {
      return res.render('cadastro', { erro: 'Esse usuario ja esta cadastrado.' });
    }

    await Usuario.criar({
      nome: nome.trim(),
      usuario: usuarioLimpo,
      senha: senha,
      tipo: 'funcionario'
    });

    res.redirect('/login');
  },

  sair(req, res) {
    req.session.destroy(() => res.redirect('/login'));
  },

  async dashboard(req, res) {
    const stats = await Produto.estatisticas();
    const [clientes, fornecedores, usuarios] = await Promise.all([
      Cliente.contar(), Fornecedor.contar(), Usuario.contar()
    ]);
    const baixo = await Produto.estoqueBaixo();
    const movimentacoes = await Movimentacao.listar({ limite: 8 });

    res.render('dashboard', {
      stats, clientes, fornecedores, usuarios,
      produtosBaixo: baixo, movimentacoes
    });
  }
};
