const express = require('express');
const router = express.Router();
const c = require('../controllers/categoriaController');
const { exigirAdmin } = require('../middleware/autenticacaoMiddleware');

router.use(exigirAdmin);
router.get('/', c.index);
router.post('/salvar', c.salvar);
router.get('/excluir/:id', c.excluir);

module.exports = router;
