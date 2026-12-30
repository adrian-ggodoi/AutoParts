const express = require('express');
const router = express.Router();
const c = require('../controllers/usuarioController');
const { exigirAdmin } = require('../middleware/autenticacaoMiddleware');

// Somente administradores gerenciam usuarios
router.use(exigirAdmin);
router.get('/', c.index);
router.post('/salvar', c.salvar);
router.get('/excluir/:id', c.excluir);

module.exports = router;
