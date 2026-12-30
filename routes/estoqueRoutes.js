const express = require('express');
const router = express.Router();
const c = require('../controllers/estoqueController');
const { exigirLogin } = require('../middleware/autenticacaoMiddleware');

router.use(exigirLogin);
router.get('/entrada', c.telaEntrada);
router.post('/entrada', c.salvarEntrada);
router.get('/saida', c.telaSaida);
router.post('/saida', c.salvarSaida);

module.exports = router;
