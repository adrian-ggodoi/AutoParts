const express = require('express');
const router = express.Router();
const c = require('../controllers/historicoController');
const { exigirLogin } = require('../middleware/autenticacaoMiddleware');

router.use(exigirLogin);
router.get('/', c.index);

module.exports = router;
