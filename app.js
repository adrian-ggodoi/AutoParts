// ============================================
// AutoParts - Express (Servidor e rotas)
// ============================================

require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo',
  resave: false,
  saveUninitialized: false
}));

app.use((req, res, next) => {
  res.locals.usuario = req.session.usuario || null;
  res.locals.rota = req.path;
  next();
});

app.use('/', require('./routes/autenticacaoRoutes'));
app.use('/produtos', require('./routes/produtoRoutes'));
app.use('/categorias', require('./routes/categoriaRoutes'));
app.use('/estoque', require('./routes/estoqueRoutes'));
app.use('/clientes', require('./routes/clienteRoutes'));
app.use('/fornecedores', require('./routes/fornecedorRoutes'));
app.use('/usuarios', require('./routes/usuarioRoutes'));
app.use('/historico', require('./routes/historicoRoutes'));
app.use('/relatorios', require('./routes/relatorioRoutes'));

app.use((req, res) => {
  res.status(404).render('erro', { titulo: 'Pagina nao encontrada', mensagem: 'A pagina que voce tentou acessar nao existe.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('erro', { titulo: 'Erro interno', mensagem: err.message });
});

app.listen(PORT, () => {
  console.log('Sistema de Estoque "AutoParts" rodando em http://localhost:' + PORT);
});