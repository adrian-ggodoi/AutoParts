function exigirLogin(req, res, next) {
  if (!req.session.usuario) return res.redirect('/login');
  next();
}

function exigirAdmin(req, res, next) {
  if (!req.session.usuario) return res.redirect('/login');
  if (req.session.usuario.tipo !== 'admin') {
    return res.status(403).render('erro', {
      titulo: 'Acesso negado',
      mensagem: 'Apenas administradores podem acessar esta area.'
    });
  }
  next();
}

module.exports = { exigirLogin, exigirAdmin };
