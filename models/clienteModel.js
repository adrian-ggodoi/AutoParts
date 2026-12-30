const db = require('../config/database');

module.exports = {
  async listar(busca) {
    if (busca) {
      const b = '%' + busca + '%';
      const [linhas] = await db.query('SELECT * FROM clientes WHERE nome LIKE ? OR cpf LIKE ? OR telefone LIKE ? OR email LIKE ? ORDER BY nome', [b, b, b, b]);
      return linhas;
    }
    const [linhas] = await db.query('SELECT * FROM clientes ORDER BY nome');
    return linhas;
  },
  async buscarPorId(id) {
    const [linhas] = await db.query('SELECT * FROM clientes WHERE id = ?', [id]);
    return linhas[0];
  },
  async criar(c) {
    await db.query('INSERT INTO clientes (nome, cpf, telefone, email, cep, estado, cidade, bairro, rua, numero) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [c.nome, c.cpf, c.telefone, c.email, c.cep, c.estado, c.cidade, c.bairro, c.rua, c.numero]);
  },
  async atualizar(id, c) {
    await db.query('UPDATE clientes SET nome=?, cpf=?, telefone=?, email=?, cep=?, estado=?, cidade=?, bairro=?, rua=?, numero=? WHERE id=?',
      [c.nome, c.cpf, c.telefone, c.email, c.cep, c.estado, c.cidade, c.bairro, c.rua, c.numero, id]);
  },
  async excluir(id) { await db.query('DELETE FROM clientes WHERE id = ?', [id]); },
  async contar() {
    const [linhas] = await db.query('SELECT COUNT(*) AS total FROM clientes');
    return linhas[0].total;
  }
};
