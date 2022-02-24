-- phpMyAdmin SQL Dump
-- version 5.0.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 19-Jul-2020 às 00:28
-- Versão do servidor: 10.4.11-MariaDB
-- versão do PHP: 7.4.5

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `laravel`
--

-- --------------------------------------------------------

--
-- Estrutura da tabela `locais`
--

CREATE TABLE `locais` (
  `id` int(10) UNSIGNED NOT NULL,
  `id_predio` int(10) UNSIGNED NOT NULL,
  `local` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_responsavel` int(10) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `locais`
--

INSERT INTO `locais` (`id`, `id_predio`, `local`, `id_responsavel`, `created_at`, `updated_at`) VALUES
(1, 1, 'Sala de Aula', 22, NULL, NULL),
(2, 1, 'Sala de Informatica 1', 51, NULL, NULL),
(3, 1, 'Sala de Informatica 2', 51, NULL, NULL),
(4, 1, 'Sala de Informatica 3', 51, NULL, NULL),
(5, 1, 'Banheiro', 22, NULL, NULL),
(6, 2, 'Sala de Aula', 22, '2020-07-02 01:33:42', NULL),
(7, 2, 'Sala de Informatica 1', 51, '2020-07-02 01:33:54', NULL),
(8, 2, 'Sala de Informatica 2', 51, '2020-07-02 01:33:59', NULL),
(9, 2, 'Sala de Informatica 3', 51, '2020-07-02 01:34:06', NULL),
(10, 2, 'Banheiro', 22, '2020-07-02 01:34:25', NULL);

-- --------------------------------------------------------

--
-- Estrutura da tabela `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2014_10_12_000000_create_users_table', 1),
(2, '2019_03_17_165552_create_predio_table', 1),
(3, '2019_08_19_000000_create_locais_table', 1),
(4, '2020_03_16_184852_create_status_table', 1),
(5, '2020_03_17_165552_create_objetos_table', 1),
(6, '2020_05_16_165552_create_ocorrencia_table', 1);

-- --------------------------------------------------------

--
-- Estrutura da tabela `objetos`
--

CREATE TABLE `objetos` (
  `id` int(10) UNSIGNED NOT NULL,
  `id_locais` int(10) UNSIGNED NOT NULL,
  `objetos` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `objetos`
--

INSERT INTO `objetos` (`id`, `id_locais`, `objetos`, `created_at`, `updated_at`) VALUES
(1, 1, 'Janela', '2020-07-10 23:58:03', NULL),
(2, 1, 'Lousa', '2020-07-11 02:15:53', NULL),
(3, 1, 'Cadeira', '2020-07-11 02:15:53', NULL);

-- --------------------------------------------------------

--
-- Estrutura da tabela `ocorrencia`
--

CREATE TABLE `ocorrencia` (
  `id` int(10) UNSIGNED NOT NULL,
  `titulo_ocorrencia` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_criado` int(10) UNSIGNED NOT NULL,
  `id_responsavel` int(10) UNSIGNED NOT NULL,
  `desc_ocorrencia` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_status` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `id_local` int(10) NOT NULL,
  `id_objetos` int(10) UNSIGNED DEFAULT NULL,
  `comentario` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `ocorrencia`
--

INSERT INTO `ocorrencia` (`id`, `titulo_ocorrencia`, `id_criado`, `id_responsavel`, `desc_ocorrencia`, `id_status`, `created_at`, `updated_at`, `id_local`, `id_objetos`, `comentario`) VALUES
(2, 'Janela quebrada', 1, 22, 'Janela quebrada', 2, '2020-07-11 00:19:18', NULL, 0, 1, ''),
(10, 'arrumar o cu de quem ta lendo', 1, 51, 'tu quer ne', 2, '2020-07-15 02:00:56', NULL, 2, 2, ''),
(12, 'asdasdasd', 1, 51, 'jajajnela', 1, '2020-07-15 02:20:44', NULL, 2, 1, ''),
(13, 'asdad', 1, 51, 'asdada', 1, '2020-07-15 02:21:06', NULL, 0, 1, ''),
(17, 'adsad', 1, 22, 'adssda', 1, '2020-07-18 02:25:16', NULL, 0, 1, ''),
(18, 'sdasda', 1, 22, 'asdasdsad', 1, '2020-07-18 02:25:28', NULL, 0, 3, ''),
(19, 'asdasd', 1, 22, 'asdasda', 1, '2020-07-18 02:25:41', NULL, 0, 3, ''),
(20, 'asdsadasa', 1, 22, 'asdsada', 1, '2020-07-18 02:25:58', NULL, 0, 3, ''),
(21, 'asdasda', 1, 51, 'asdsada', 1, '2020-07-18 02:26:09', NULL, 0, 3, ''),
(22, 'asdsad', 1, 51, 'asda', 1, '2020-07-18 02:26:23', NULL, 7, 3, ''),
(23, 'qweqe', 1, 22, 'qewqeweq', 2, '2020-07-18 02:26:57', NULL, 10, 3, ''),
(24, 'TESTE SERIO ', 1, 51, 'FUDEU', 1, '2020-07-18 03:40:15', NULL, 3, 2, '');

-- --------------------------------------------------------

--
-- Estrutura da tabela `predio`
--

CREATE TABLE `predio` (
  `id` int(10) UNSIGNED NOT NULL,
  `desc_predio` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `predio`
--

INSERT INTO `predio` (`id`, `desc_predio`, `created_at`, `updated_at`) VALUES
(1, 'Etec Alberto Feres', '2020-07-02 01:22:57', NULL),
(2, 'Desentralizada Cesário Coimbra', '2020-07-02 01:23:27', NULL),
(3, 'Fatec', '0000-00-00 00:00:00', NULL);

-- --------------------------------------------------------

--
-- Estrutura da tabela `status`
--

CREATE TABLE `status` (
  `id` int(10) UNSIGNED NOT NULL,
  `descricao` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `status`
--

INSERT INTO `status` (`id`, `descricao`, `created_at`, `updated_at`) VALUES
(1, 'Pendente', NULL, NULL),
(2, 'Em Analise', NULL, NULL),
(3, 'Em Andamento', NULL, NULL),
(4, 'Concluida', NULL, NULL);

-- --------------------------------------------------------

--
-- Estrutura da tabela `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `nome` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sobrenome` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rm` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `senha` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel` int(11) NOT NULL DEFAULT 1,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `img` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Extraindo dados da tabela `users`
--

INSERT INTO `users` (`id`, `nome`, `sobrenome`, `rm`, `email`, `email_verified_at`, `senha`, `nivel`, `remember_token`, `created_at`, `updated_at`, `img`) VALUES
(1, 'Hettory', 'Silva', '60653', 'hettory.silva@etec.sp.gov.br', NULL, 'hettory12', 9, NULL, NULL, NULL, 'ScreenShot_20200626123943.png'),
(5, 'Livia', 'Meliato', '22643', 'livia.meliato@etec.sp.gov.br', NULL, 'livia123', 9, NULL, '2020-05-20 07:04:32', '2020-05-20 07:04:32', 'WhatsApp Image 2020-06-26 at 14.10.45.jpeg'),
(6, 'Mateus', 'Santo', '21081', 'mateus.santo@etec.sp.gov.br', NULL, 'mateus123', 9, NULL, '2020-05-20 18:49:53', '2020-05-20 18:49:53', 'WhatsApp Image 2020-06-26 at 14.17.10.jpeg'),
(22, 'John', 'Doe', '123456', 'johndoe@gmail.com', NULL, 'j123', 8, NULL, NULL, NULL, ''),
(51, 'teste', 'teste1', '123123', 'teste@123123', NULL, 'teste123', 1, NULL, '2020-07-01 22:22:30', NULL, '');

--
-- Índices para tabelas despejadas
--

--
-- Índices para tabela `locais`
--
ALTER TABLE `locais`
  ADD PRIMARY KEY (`id`),
  ADD KEY `locais_id_predio_foreign` (`id_predio`);

--
-- Índices para tabela `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Índices para tabela `objetos`
--
ALTER TABLE `objetos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `objetos_id_locais_foreign` (`id_locais`);

--
-- Índices para tabela `ocorrencia`
--
ALTER TABLE `ocorrencia`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ocorrencia_id_criado_foreign` (`id_criado`),
  ADD KEY `ocorrencia_id_responsavel_foreign` (`id_responsavel`),
  ADD KEY `fk_ocorrencia` (`id_status`),
  ADD KEY `fk_objetos` (`id_objetos`);

--
-- Índices para tabela `predio`
--
ALTER TABLE `predio`
  ADD PRIMARY KEY (`id`);

--
-- Índices para tabela `status`
--
ALTER TABLE `status`
  ADD PRIMARY KEY (`id`);

--
-- Índices para tabela `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT de tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `locais`
--
ALTER TABLE `locais`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de tabela `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de tabela `objetos`
--
ALTER TABLE `objetos`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de tabela `ocorrencia`
--
ALTER TABLE `ocorrencia`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT de tabela `predio`
--
ALTER TABLE `predio`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de tabela `status`
--
ALTER TABLE `status`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- Restrições para despejos de tabelas
--

--
-- Limitadores para a tabela `locais`
--
ALTER TABLE `locais`
  ADD CONSTRAINT `locais_id_predio_foreign` FOREIGN KEY (`id_predio`) REFERENCES `predio` (`id`);

--
-- Limitadores para a tabela `objetos`
--
ALTER TABLE `objetos`
  ADD CONSTRAINT `objetos_id_locais_foreign` FOREIGN KEY (`id_locais`) REFERENCES `locais` (`id`);

--
-- Limitadores para a tabela `ocorrencia`
--
ALTER TABLE `ocorrencia`
  ADD CONSTRAINT `fk_objetos` FOREIGN KEY (`id_objetos`) REFERENCES `objetos` (`id`),
  ADD CONSTRAINT `fk_ocorrencia` FOREIGN KEY (`id_status`) REFERENCES `status` (`id`),
  ADD CONSTRAINT `ocorrencia_id_criado_foreign` FOREIGN KEY (`id_criado`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `ocorrencia_id_responsavel_foreign` FOREIGN KEY (`id_responsavel`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `ocorrencia_id_status_foreign` FOREIGN KEY (`id_status`) REFERENCES `status` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
