==========================================================
AutoParts - Sistema Web de Controle de Estoque (TCC)
Node.js + Express + EJS + MySQL
==========================================================

1) INSTALAR OS PROGRAMAS
   - Node.js (https://nodejs.org)
   - MySQL (pode ser o do XAMPP, com phpMyAdmin)

2) CRIAR O BANCO DE DADOS
   - Abra o phpMyAdmin (ou o MySQL Workbench)
   - Importe / execute o arquivo "database.sql"
   - Ele cria o banco "AutoParts", todas as tabelas e dados de exemplo

3) CONFIGURAR O ARQUIVO .env
   Abra o arquivo .env e ajuste conforme o seu MySQL:

   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD= (no XAMPP normalmente fica vazio)
   DB_NAME=AutoParts
   DB_PORT=3306
   SESSION_SECRET=AutoParts_tcc_2026

4) INSTALAR AS DEPENDENCIAS
   Abra o terminal na pasta do projeto e digite:

   npm install

   (Se quiser instalar manualmente:
    npm install express ejs mysql2 dotenv express-session)

5) INICIAR O SERVIDOR

   npm start

   Depois abra no navegador: http://localhost:3000

6) LOGIN DE TESTE
   Administrador -> usuario: admin, senha: 1234
   Funcionario   -> usuario: funcionario, senha: 1234

----------------------------------------------------------
ESTRUTURA DO PROJETO
----------------------------------------------------------
app.js                  -> servidor Express, configuracoes e rotas principais
config/database.js      -> conexao com o MySQL (mysql2)
middleware/             -> verificacao de login e de administrador
models/                 -> consultas ao banco de dados
controllers/            -> regras de negocio e respostas das rotas
routes/                 -> enderecos URLs do sistema
views/                  -> telas e paginas EJS
views/partials/         -> header, menu e footer reaproveitados
public/css/style.css    -> estilo visual
public/js/script.js     -> validacoes no navegador
database.sql            -> script do banco de dados

----------------------------------------------------------
OBSERVACAO IMPORTANTE PARA A APRESENTACAO
----------------------------------------------------------
As senhas sao gravadas em texto simples para facilitar o
entendimento do codigo. Em um sistema real usaria-se uma
biblioteca de criptografia (ex.: bcrypt).


## Atualizações solicitadas
- Alternância entre tema escuro e claro, com preferência salva no navegador.
- Consulta de CEP via ViaCEP para preencher endereço automaticamente.
- Validações de formato para CPF, telefone e e-mail; consulta de CNPJ via BrasilAPI.
- Pesquisa por texto nas telas de entrada e saída, com listas de sugestões.
- Ordenação dos relatórios de estoque por itens normais ou baixos primeiro.

As consultas externas de CEP e CNPJ dependem de conexão com a internet. Os dados do rascunho ficam no navegador e não substituem o registro definitivo no banco de dados.
