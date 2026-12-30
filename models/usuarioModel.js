const db = require('../config/database');

module.exports = {
  async listar() {
    const [linhas] = await db.query('SELECT id, nome, usuario, tipo, criado_em FROM usuarios ORDER BY nome');
    return linhas;
  },
  async buscarPorId(id) {
    const [linhas] = await db.query('SELECT * FROM usuarios WHERE id = ?', [id]);
    return linhas[0];
  },
  async buscarPorLogin(usuario, senha) {
    const [linhas] = await db.query('SELECT * FROM usuarios WHERE usuario = ? AND senha = ?', [usuario, senha]);
    return linhas[0];
  },
  async existeUsuario(usuario, ignorarId = 0) {
    const [linhas] = await db.query('SELECT id FROM usuarios WHERE usuario = ? AND id <> ?', [usuario, ignorarId]);
    return linhas.length > 0;
  },
  async criar(u) {
    await db.query('INSERT INTO usuarios (nome, usuario, senha, tipo) VALUES (?,?,?,?)', [u.nome, u.usuario, u.senha, u.tipo]);
  },
  async atualizar(id, u) {
    if (u.senha) {
      await db.query('UPDATE usuarios SET nome=?, usuario=?, senha=?, tipo=? WHERE id=?', [u.nome, u.usuario, u.senha, u.tipo, id]);
    } else {
      await db.query('UPDATE usuarios SET nome=?, usuario=?, tipo=? WHERE id=?', [u.nome, u.usuario, u.tipo, id]);
    }
  },
  async excluir(id) {
    await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
  },
  async contar() {
    const [linhas] = await db.query('SELECT COUNT(*) AS total FROM usuarios');
    return linhas[0].total;
  }
};
