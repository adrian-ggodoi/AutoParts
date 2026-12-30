const express = require('express');

const router = express.Router();

const autenticacao = require('../controllers/autenticacaoController');

const { exigirLogin } = require('../middleware/autenticacaoMiddleware');

router.get('/', (req, res) => res.redirect('/dashboard'));

router.get('/login', autenticacao.telaLogin);
router.post('/login', autenticacao.entrar);

router.get('/cadastro', autenticacao.telaCadastro);
router.post('/cadastro', autenticacao.cadastrar);

router.get('/sair', autenticacao.sair);

router.get('/dashboard', exigirLogin, autenticacao.dashboard);

module.exports = router;
