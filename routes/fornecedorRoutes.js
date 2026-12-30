const express = require('express');
const router = express.Router();
const c = require('../controllers/fornecedorController');
const { exigirLogin } = require('../middleware/autenticacaoMiddleware');

router.use(exigirLogin);
router.get('/', c.index);
router.post('/salvar', c.salvar);
router.get('/excluir/:id', c.excluir);

module.exports = router;
