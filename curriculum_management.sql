-- Criação da Base de Dados e Tabelas para o Sistema de Gestão de Currículos

-- Criação da base de dados (se não existir)
CREATE DATABASE IF NOT EXISTS `curriculum_management`;
USE `curriculum_management`;

-- Tabela: `candidatos`
CREATE TABLE IF NOT EXISTS `candidatos` (
    `id_candidato` INT AUTO_INCREMENT PRIMARY KEY,
    `nome` VARCHAR(255) NOT NULL,
    `cpf` VARCHAR(14) UNIQUE NOT NULL,
    `telefone` VARCHAR(20) NOT NULL,
    `email` VARCHAR(255) UNIQUE NOT NULL,
    `data_nascimento` DATE NOT NULL,
    `sexo` ENUM('M', 'F', 'O') NOT NULL,
    `local` VARCHAR(255),
    `observacoes` TEXT,
    `curriculo_path` VARCHAR(255),
    `foto_path` VARCHAR(255),
    `id_vaga_selecionada` INT,
    `status_candidato` ENUM('Apto', 'Inapto', 'Em Análise') DEFAULT 'Em Análise',
    `nunca_contratar` BOOLEAN DEFAULT FALSE,
    `data_cadastro` DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela: `documentos_candidato`
CREATE TABLE IF NOT EXISTS `documentos_candidato` (
    `id_documento` INT AUTO_INCREMENT PRIMARY KEY,
    `id_candidato` INT NOT NULL,
    `nome_documento` VARCHAR(255) NOT NULL,
    `documento_path` VARCHAR(255) NOT NULL,
    `data_upload` DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela: `vagas`
CREATE TABLE IF NOT EXISTS `vagas` (
    `id_vaga` INT AUTO_INCREMENT PRIMARY KEY,
    `titulo` VARCHAR(255) NOT NULL,
    `descricao` TEXT,
    `status_vaga` ENUM('Aberta', 'Fechada', 'Em Pausa') DEFAULT 'Aberta',
    `data_abertura` DATE NOT NULL,
    `data_fechamento` DATE,
    `local_vaga` VARCHAR(255),
    `requisitos` TEXT,
    `salario` DECIMAL(10, 2)
);

-- Tabela: `entrevistas`
CREATE TABLE IF NOT EXISTS `entrevistas` (
    `id_entrevista` INT AUTO_INCREMENT PRIMARY KEY,
    `id_candidato` INT NOT NULL,
    `id_vaga` INT NOT NULL,
    `data_entrevista` DATETIME,
    `tipo_entrevista` VARCHAR(100),
    `realizada` BOOLEAN DEFAULT FALSE,
    `observacoes_entrevista` TEXT,
    `proxima_entrevista` BOOLEAN DEFAULT FALSE,
    `data_proxima_entrevista` DATETIME
);

-- Tabela: `funil_selecao`
CREATE TABLE IF NOT EXISTS `funil_selecao` (
    `id_funil` INT AUTO_INCREMENT PRIMARY KEY,
    `id_candidato` INT NOT NULL,
    `id_vaga` INT NOT NULL,
    `etapa` ENUM('Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado') NOT NULL,
    `data_atualizacao` DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Adição de Chaves Estrangeiras
ALTER TABLE `candidatos`
ADD CONSTRAINT `fk_candidatos_vaga` FOREIGN KEY (`id_vaga_selecionada`) REFERENCES `vagas`(`id_vaga`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `documentos_candidato`
ADD CONSTRAINT `fk_documentos_candidato` FOREIGN KEY (`id_candidato`) REFERENCES `candidatos`(`id_candidato`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `entrevistas`
ADD CONSTRAINT `fk_entrevistas_candidato` FOREIGN KEY (`id_candidato`) REFERENCES `candidatos`(`id_candidato`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_entrevistas_vaga` FOREIGN KEY (`id_vaga`) REFERENCES `vagas`(`id_vaga`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `funil_selecao`
ADD CONSTRAINT `fk_funil_candidato` FOREIGN KEY (`id_candidato`) REFERENCES `candidatos`(`id_candidato`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_funil_vaga` FOREIGN KEY (`id_vaga`) REFERENCES `vagas`(`id_vaga`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Criação de índices para campos frequentemente pesquisados
CREATE INDEX `idx_candidatos_cpf` ON `candidatos` (`cpf`);
CREATE INDEX `idx_candidatos_email` ON `candidatos` (`email`);
CREATE INDEX `idx_vagas_titulo` ON `vagas` (`titulo`);
CREATE INDEX `idx_funil_selecao_etapa` ON `funil_selecao` (`etapa`);

