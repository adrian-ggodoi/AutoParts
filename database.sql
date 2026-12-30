-- ==========================================================
-- AutoParts - MySQL (Banco de dados)
-- ==========================================================

CREATE DATABASE AutoParts CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE AutoParts;

-- ==========================================================
-- Tabela de usuarios
-- ==========================================================

CREATE TABLE usuarios (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
usuario VARCHAR(50) NOT NULL UNIQUE,
senha VARCHAR(100) NOT NULL,
tipo ENUM('admin', 'funcionario') NOT NULL DEFAULT 'funcionario',
criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================================
-- Tabela de categorias
-- ==========================================================

CREATE TABLE categorias (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(60) NOT NULL UNIQUE
);

-- ==========================================================
-- Tabela de clientes
-- ==========================================================

CREATE TABLE clientes (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(120) NOT NULL,
cpf VARCHAR(20),
telefone VARCHAR(20),
email VARCHAR(120),
cep VARCHAR(9),
estado VARCHAR(2),
cidade VARCHAR(100),
bairro VARCHAR(100),
rua VARCHAR(150),
numero VARCHAR(20)
);

-- ==========================================================
-- Tabela de fornecedores
-- ==========================================================

CREATE TABLE fornecedores (
id INT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(120) NOT NULL,
cnpj VARCHAR(20),
telefone VARCHAR(20),
email VARCHAR(120),
cep VARCHAR(9),
estado VARCHAR(2),
cidade VARCHAR(100),
bairro VARCHAR(100),
rua VARCHAR(150),
numero VARCHAR(20)
);

-- ==========================================================
-- Tabela de produtos
-- ==========================================================

CREATE TABLE produtos (
id INT AUTO_INCREMENT PRIMARY KEY,
codigo VARCHAR(30) NOT NULL UNIQUE,
nome VARCHAR(120) NOT NULL,
descricao TEXT,
marca VARCHAR(60),
categoria_id INT,
quantidade INT NOT NULL DEFAULT 0,
estoque_minimo INT NOT NULL DEFAULT 0,
porcentagem_lucro DECIMAL(5, 2) NOT NULL DEFAULT 0,
FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
);

-- ==========================================================
-- Tabela de entradas
-- ==========================================================

CREATE TABLE entradas (
id INT AUTO_INCREMENT PRIMARY KEY,
produto_id INT NOT NULL,
fornecedor_id INT,
usuario_id INT,
quantidade INT NOT NULL,
preco_compra DECIMAL(10, 2) NOT NULL DEFAULT 0,
data DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id) ON DELETE SET NULL,
FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ==========================================================
-- Tabela de saidas
-- ==========================================================

CREATE TABLE saidas (
id INT AUTO_INCREMENT PRIMARY KEY,
produto_id INT NOT NULL,
cliente_id INT,
usuario_id INT,
quantidade INT NOT NULL,
preco_venda DECIMAL(10, 2) NOT NULL DEFAULT 0,
data DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ==========================================================
-- Insercao dos usuarios iniciais
-- ==========================================================

INSERT INTO usuarios (nome, usuario, senha, tipo) VALUES
('Paulo Rogério', 'paulo', '1234', 'admin'),
('Adrian Godoi', 'adrian', '1234', 'funcionario'),
('Enzo Faionatto', 'enzo_faionatto', '1234', 'funcionario'),
('Enzo Sobral', 'enzo_sobral', '1234', 'funcionario'),
('Júlio Paulino', 'julio', '1234', 'funcionario'),
('Kayky Pereira', 'kayky', '1234', 'funcionario'),
('Miguel Souza', 'miguel', '1234', 'funcionario');

-- ==========================================================
-- Insercao das categorias iniciais
-- ==========================================================

INSERT INTO categorias (nome) VALUES
('Freios'),
('Motor'),
('Suspensao'),
('Eletrica'),
('Filtros'),
('Ignicao'),
('Correias'),
('Arrefecimento'),
('Embreagem'),
('Direcao'),
('Rolamentos'),
('Acessorios');

-- ==========================================================
-- Insercao dos clientes iniciais
-- ==========================================================

INSERT INTO clientes (nome, cpf, telefone, email, cep, estado, cidade, bairro, rua, numero) VALUES
('Cliente A', '12.345.678/0001-01', '(11) 98888-1001', 'clientea@email.com', '01001-000', 'SP', 'São Paulo', 'Centro', 'Rua A', '100'),
('Cliente B', '23.456.789/0001-02', '(11) 98888-1002', 'clienteb@email.com', '01002-000', 'SP', 'São Paulo', 'Bela Vista', 'Rua B', '200'),
('Cliente C', '34.567.890/0001-03', '(11) 98888-1003', 'clientec@email.com', '01003-000', 'SP', 'São Paulo', 'Liberdade', 'Rua C', '300'),
('Cliente D', '45.678.901/0001-04', '(11) 98888-1004', 'cliented@email.com', '01004-000', 'SP', 'São Paulo', 'Mooca', 'Rua D', '400'),
('Cliente E', '56.789.012/0001-05', '(11) 98888-1005', 'clientee@email.com', '01005-000', 'SP', 'São Paulo', 'Ipiranga', 'Rua E', '500');

-- ==========================================================
-- Insercao dos fornecedores iniciais
-- ==========================================================

INSERT INTO fornecedores (nome, cnpj, telefone, email, cep, estado, cidade, bairro, rua, numero) VALUES
('Fornecedor A', '11.222.333/0001-01', '(11) 4000-1001', 'fornecedora@email.com', '01101-000', 'SP', 'São Paulo', 'Centro', 'Avenida Industrial', '100'),
('Fornecedor B', '22.333.444/0001-02', '(11) 4000-1002', 'fornecedorb@email.com', '01102-000', 'SP', 'São Paulo', 'Barra Funda', 'Avenida Industrial', '200'),
('Fornecedor C', '33.444.555/0001-03', '(11) 4000-1003', 'fornecedorc@email.com', '01103-000', 'SP', 'São Paulo', 'Lapa', 'Avenida Industrial', '300'),
('Fornecedor D', '44.555.666/0001-04', '(11) 4000-1004', 'fornecedord@email.com', '01104-000', 'SP', 'São Paulo', 'Vila Leopoldina', 'Avenida Industrial', '400'),
('Fornecedor E', '55.666.777/0001-05', '(11) 4000-1005', 'fornecedore@email.com', '01105-000', 'SP', 'São Paulo', 'Pinheiros', 'Avenida Industrial', '500');

-- ==========================================================
-- Insercao dos produtos iniciais
-- ==========================================================

INSERT INTO produtos (codigo, nome, descricao, marca, categoria_id, quantidade, estoque_minimo, porcentagem_lucro) VALUES
('PF-001', 'Pastilha de Freio Dianteira', 'Pastilha de freio dianteira para reposição.', 'Fras-le', 1, 18, 6, 89.37),
('FO-002', 'Filtro de Óleo', 'Filtro de óleo para manutenção preventiva do motor.', 'Bosch', 5, 32, 10, 96.07),
('AM-003', 'Amortecedor Traseiro', 'Amortecedor traseiro para sistema de suspensão.', 'Cofap', 3, 8, 4, 88.51),
('VE-004', 'Vela de Ignição', 'Vela de ignição para sistema de combustão do motor.', 'NGK', 6, 45, 15, 93.89),
('BA-005', 'Bateria 60Ah', 'Bateria automotiva de 60Ah.', 'Moura', 4, 7, 3, 52.75),
('FA-006', 'Filtro de Ar do Motor', 'Filtro de ar para proteção do sistema de admissão.', 'Tecfil', 5, 25, 8, 83.95),
('FC-007', 'Filtro de Combustível', 'Filtro para retenção de impurezas do combustível.', 'Tecfil', 5, 22, 7, 90.24),
('CD-008', 'Kit Correia Dentada', 'Kit para manutenção do sincronismo do motor.', 'Gates', 7, 6, 3, 72.38),
('DF-009', 'Disco de Freio Dianteiro', 'Disco de freio dianteiro para reposição.', 'Fremax', 1, 10, 4, 84.16),
('PI-010', 'Pivô da Suspensão', 'Pivô para articulação do sistema de suspensão.', 'Nakata', 3, 14, 5, 86.53);

-- ==========================================================
-- Insercao das entradas iniciais
-- ==========================================================

INSERT INTO entradas (produto_id, fornecedor_id, usuario_id, quantidade, preco_compra) VALUES
(1, 2, 1, 20, 95.00),
(2, 1, 1, 40, 28.00),
(3, 3, 1, 10, 175.00),
(4, 5, 1, 50, 18.00),
(5, 4, 1, 8, 360.00),
(6, 1, 1, 30, 38.00),
(7, 2, 1, 25, 42.00),
(8, 3, 1, 8, 290.00),
(9, 2, 1, 12, 190.00),
(10, 3, 1, 20, 75.00);

-- ==========================================================
-- Insercao das saidas iniciais
-- ==========================================================

INSERT INTO saidas (produto_id, cliente_id, usuario_id, quantidade, preco_venda) VALUES
(1, 1, 2, 15, 179.90),
(1, 3, 2, 5, 179.90),
(2, 2, 2, 18, 54.90),
(2, 4, 2, 12, 54.90),
(3, 5, 2, 6, 329.90),
(3, 2, 2, 3, 329.90),
(4, 1, 2, 30, 34.90),
(4, 3, 2, 15, 34.90),
(5, 4, 2, 5, 549.90),
(5, 5, 2, 3, 549.90),
(6, 2, 2, 20, 69.90),
(6, 4, 2, 15, 69.90),
(7, 3, 2, 15, 79.90),
(7, 5, 2, 10, 79.90),
(8, 1, 2, 5, 499.90),
(8, 4, 2, 4, 499.90),
(9, 5, 2, 8, 349.90),
(9, 3, 2, 5, 349.90),
(10, 2, 2, 12, 139.90),
(10, 5, 2, 8, 139.90);

-- ==========================================================
-- Atualizacao do saldo de estoque dos produtos
-- ==========================================================

UPDATE produtos p SET p.quantidade = p.quantidade
  + COALESCE((SELECT SUM(e.quantidade) FROM entradas e WHERE e.produto_id = p.id), 0)
  - COALESCE((SELECT SUM(s.quantidade) FROM saidas s WHERE s.produto_id = p.id), 0);