const express = require('express');
const router = express.Router();
const c = require('../controllers/relatorioController');
const { exigirLogin } = require('../middleware/autenticacaoMiddleware');

router.use(exigirLogin);
router.get('/', c.index);

module.exports = router;
