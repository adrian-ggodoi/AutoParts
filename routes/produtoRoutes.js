const express = require('express');
const router = express.Router();
const c = require('../controllers/produtoController');
const { exigirLogin, exigirAdmin } = require('../middleware/autenticacaoMiddleware');

// Consulta fica disponivel para qualquer usuario autenticado.
router.get('/consulta', exigirLogin, c.consulta);

// Cadastro, edicao e exclusao de produtos ficam restritos ao administrador.
router.use(exigirAdmin);
router.get('/', c.index);
router.post('/salvar', c.salvar);
router.get('/excluir/:id', c.excluir);

module.exports = router;
