const db = require('../config/database');

module.exports = {
  async listar(busca) {
    if (busca) {
      const b = '%' + busca + '%';
      const [linhas] = await db.query('SELECT * FROM fornecedores WHERE nome LIKE ? OR cnpj LIKE ? OR telefone LIKE ? OR email LIKE ? ORDER BY nome', [b, b, b, b]);
      return linhas;
    }
    const [linhas] = await db.query('SELECT * FROM fornecedores ORDER BY nome');
    return linhas;
  },
  async buscarPorId(id) {
    const [linhas] = await db.query('SELECT * FROM fornecedores WHERE id = ?', [id]);
    return linhas[0];
  },
  async criar(f) {
    await db.query('INSERT INTO fornecedores (nome, cnpj, telefone, email, cep, estado, cidade, bairro, rua, numero) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [f.nome, f.cnpj, f.telefone, f.email, f.cep, f.estado, f.cidade, f.bairro, f.rua, f.numero]);
  },
  async atualizar(id, f) {
    await db.query('UPDATE fornecedores SET nome=?, cnpj=?, telefone=?, email=?, cep=?, estado=?, cidade=?, bairro=?, rua=?, numero=? WHERE id=?',
      [f.nome, f.cnpj, f.telefone, f.email, f.cep, f.estado, f.cidade, f.bairro, f.rua, f.numero, id]);
  },
  async excluir(id) { await db.query('DELETE FROM fornecedores WHERE id = ?', [id]); },
  async contar() {
    const [linhas] = await db.query('SELECT COUNT(*) AS total FROM fornecedores');
    return linhas[0].total;
  }
};
