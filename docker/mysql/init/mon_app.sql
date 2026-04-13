-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 29 mars 2026 à 20:53
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `mon_app`
--

-- --------------------------------------------------------

--
-- Structure de la table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `conversations`
--

CREATE TABLE `conversations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('privee','groupe') NOT NULL DEFAULT 'privee',
  `cree_par` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `conversations`
--

INSERT INTO `conversations` (`id`, `type`, `cree_par`, `nom`, `photo`, `created_at`, `updated_at`) VALUES
(4, 'privee', 2, NULL, NULL, '2026-03-26 00:19:49', '2026-03-26 00:19:49'),
(5, 'privee', 2, NULL, NULL, '2026-03-26 00:21:50', '2026-03-26 00:21:50'),
(7, 'groupe', 2, 'PFC GL', 'group-photos/OzCmfSf2CO1UA2bmyDAjixUNdEeSnVESFDC3LfTo.jpg', '2026-03-26 00:54:56', '2026-03-26 18:51:19'),
(9, 'privee', 1, NULL, NULL, '2026-03-26 16:44:50', '2026-03-26 16:44:50');

-- --------------------------------------------------------

--
-- Structure de la table `conversation_user`
--

CREATE TABLE `conversation_user` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `conversation_user`
--

INSERT INTO `conversation_user` (`id`, `conversation_id`, `user_id`, `created_at`, `updated_at`) VALUES
(7, 4, 1, NULL, NULL),
(8, 4, 2, NULL, NULL),
(9, 5, 3, NULL, NULL),
(10, 5, 2, NULL, NULL),
(14, 7, 1, NULL, NULL),
(15, 7, 3, NULL, NULL),
(16, 7, 2, NULL, NULL),
(19, 9, 7, NULL, NULL),
(20, 9, 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `invitations`
--

CREATE TABLE `invitations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `prenom` varchar(255) NOT NULL,
  `poste` varchar(255) DEFAULT NULL,
  `service` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `invite_par` bigint(20) UNSIGNED NOT NULL,
  `accepte_a` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `invitations`
--

INSERT INTO `invitations` (`id`, `nom`, `prenom`, `poste`, `service`, `email`, `invite_par`, `accepte_a`, `created_at`, `updated_at`) VALUES
(10, 'sall', 'ousmane', 'gardien', 'securite', 'ousmane.sall1@univ-thies.sn', 2, '2026-03-27 23:01:48', '2026-03-27 23:01:18', '2026-03-27 23:01:48');

-- --------------------------------------------------------

--
-- Structure de la table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `messages`
--

CREATE TABLE `messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `expediteur_id` bigint(20) UNSIGNED NOT NULL,
  `message` text DEFAULT NULL,
  `fichier` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `messages`
--

INSERT INTO `messages` (`id`, `conversation_id`, `expediteur_id`, `message`, `fichier`, `created_at`, `updated_at`) VALUES
(1, 4, 2, 'slt cv', NULL, '2026-03-26 00:21:39', '2026-03-26 00:21:39'),
(2, 5, 2, 'boy', NULL, '2026-03-26 00:21:56', '2026-03-26 00:21:56'),
(3, 5, 2, '😀b', NULL, '2026-03-26 00:25:51', '2026-03-26 00:25:51'),
(5, 5, 2, 'kk', NULL, '2026-03-26 00:27:35', '2026-03-26 00:27:35'),
(10, 4, 1, 'oui comment tu va', NULL, '2026-03-26 01:40:35', '2026-03-26 01:40:35'),
(12, 4, 1, 'boy reponds', NULL, '2026-03-26 15:12:00', '2026-03-26 15:12:00'),
(13, 4, 1, 'stp', NULL, '2026-03-26 15:20:41', '2026-03-26 15:20:41'),
(14, 4, 2, 'c\'est bon maintenant😀', 'messages/sSGU3DfcurowR0ihSkalFx1RHcbvpPRG0mFedrK9.jpg', '2026-03-26 15:52:18', '2026-03-26 15:52:18'),
(15, 4, 1, 'ok', NULL, '2026-03-26 16:04:41', '2026-03-26 16:04:41'),
(16, 4, 1, 'ok', NULL, '2026-03-26 16:04:43', '2026-03-26 16:04:43'),
(17, 7, 2, 'salam wa groupe bi', NULL, '2026-03-26 16:13:39', '2026-03-26 16:13:39'),
(18, 7, 1, 'slt boy', NULL, '2026-03-26 16:18:44', '2026-03-26 16:18:44'),
(19, 9, 1, 'fils', NULL, '2026-03-26 16:45:12', '2026-03-26 16:45:12'),
(20, 7, 2, 'bonsoir', NULL, '2026-03-27 22:55:13', '2026-03-27 22:55:13'),
(21, 4, 2, 'demain inchallah😂', NULL, '2026-03-27 22:55:59', '2026-03-27 22:55:59');

-- --------------------------------------------------------

--
-- Structure de la table `message_user`
--

CREATE TABLE `message_user` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `message_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `lu_a` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `message_user`
--

INSERT INTO `message_user` (`id`, `message_id`, `user_id`, `lu_a`, `created_at`, `updated_at`) VALUES
(1, 10, 2, '2026-03-27 22:55:46', '2026-03-26 15:10:57', '2026-03-27 22:55:46'),
(2, 1, 1, '2026-03-27 23:03:51', '2026-03-26 15:11:42', '2026-03-27 23:03:51'),
(3, 12, 2, '2026-03-27 22:55:46', '2026-03-26 15:12:39', '2026-03-27 22:55:46'),
(4, 13, 2, '2026-03-27 22:55:46', '2026-03-26 15:51:51', '2026-03-27 22:55:46'),
(5, 14, 1, '2026-03-27 23:03:51', '2026-03-26 15:52:58', '2026-03-27 23:03:51'),
(6, 15, 2, '2026-03-27 22:55:46', '2026-03-26 16:05:37', '2026-03-27 22:55:46'),
(7, 16, 2, '2026-03-27 22:55:46', '2026-03-26 16:05:37', '2026-03-27 22:55:46'),
(8, 17, 1, '2026-03-27 23:03:19', '2026-03-26 16:14:13', '2026-03-27 23:03:19'),
(9, 18, 2, '2026-03-27 22:55:09', '2026-03-26 16:23:43', '2026-03-27 22:55:09'),
(10, 20, 1, '2026-03-27 23:03:19', '2026-03-27 23:03:19', '2026-03-27 23:03:19'),
(11, 21, 1, '2026-03-27 23:03:51', '2026-03-27 23:03:51', '2026-03-27 23:03:51');

-- --------------------------------------------------------

--
-- Structure de la table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_03_14_124647_create_conversations_table', 1),
(5, '2026_03_14_124744_create_messages_table', 1),
(6, '2026_03_14_124805_create_reactions_table', 1),
(7, '2026_03_14_125848_create_conversation_user_table', 1),
(8, '2026_03_14_152046_create_notifications_table', 1),
(9, '2026_03_14_155022_create_invitations_table', 1),
(10, '2026_03_16_014515_create_personal_access_tokens_table', 1),
(11, '2026_03_16_120013_create_message_user_table', 1),
(12, '2026_03_26_120000_add_conversation_id_to_notifications_table', 2),
(13, '2026_03_26_130000_add_message_id_to_notifications_table', 3),
(14, '2026_03_25_000001_add_profile_fields_to_invitations_table', 4),
(15, '2026_03_26_120000_backfill_group_names_in_conversations_table', 4);

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `message_id` bigint(20) UNSIGNED DEFAULT NULL,
  `message` text NOT NULL,
  `est_lu` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `conversation_id`, `message_id`, `message`, `est_lu`, `created_at`, `updated_at`) VALUES
(1, 2, NULL, NULL, 'Birama lamine Sow vous a envoyé un message', 1, '2026-03-26 15:20:41', '2026-03-26 15:35:28'),
(3, 2, 4, NULL, 'Birama lamine Sow vous a envoyé un message', 1, '2026-03-26 16:04:41', '2026-03-26 16:05:37'),
(4, 2, 4, NULL, 'Birama lamine Sow vous a envoyé un message', 1, '2026-03-26 16:04:43', '2026-03-26 16:05:37'),
(5, 1, 7, NULL, 'Alioune Ndiaye a envoyé un message dans PFC GL', 1, '2026-03-26 16:13:39', '2026-03-26 16:14:12'),
(6, 3, 7, NULL, 'Alioune Ndiaye a envoyé un message dans PFC GL', 0, '2026-03-26 16:13:39', '2026-03-26 16:13:39'),
(7, 3, 7, 18, 'Birama lamine Sow a envoyé un message dans PFC GL', 0, '2026-03-26 16:18:44', '2026-03-26 16:18:44'),
(8, 2, 7, 18, 'Birama lamine Sow a envoyé un message dans PFC GL', 1, '2026-03-26 16:18:44', '2026-03-26 16:23:42'),
(9, 7, 9, 19, 'Birama lamine Sow vous a envoyé un message', 0, '2026-03-26 16:45:12', '2026-03-26 16:45:12'),
(10, 1, 7, 20, 'Alioune Ndiaye a envoyé un message dans PFC GL', 1, '2026-03-27 22:55:13', '2026-03-27 23:03:19'),
(11, 3, 7, 20, 'Alioune Ndiaye a envoyé un message dans PFC GL', 0, '2026-03-27 22:55:13', '2026-03-27 22:55:13'),
(12, 1, 4, 21, 'Alioune Ndiaye vous a envoyé un message', 1, '2026-03-27 22:55:59', '2026-03-27 23:03:43');

-- --------------------------------------------------------

--
-- Structure de la table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 1, 'api-token', '41a049e1901c6130c13abf3d8e2811361851357233f47fc89075a6a0bf86683e', '[\"*\"]', NULL, NULL, '2026-03-19 14:15:41', '2026-03-19 14:15:41'),
(2, 'App\\Models\\User', 1, 'api-token', 'd1c0fb125c6e1f4076340ecb2c62dc44d1436d59b32290e669f41ef9a2ce2da9', '[\"*\"]', NULL, NULL, '2026-03-19 14:16:15', '2026-03-19 14:16:15'),
(3, 'App\\Models\\User', 1, 'api-token', 'ff2eb45f5ebdde2eb1d44cdc4e86d5ff12fd9b2bbf0569b7b1e9171a86d3d559', '[\"*\"]', NULL, NULL, '2026-03-19 18:04:31', '2026-03-19 18:04:31'),
(4, 'App\\Models\\User', 1, 'api-token', '80afc2593bdf9bbcadbcb1d9140386e2cccf5aeaba6a51355b70733221cdd39b', '[\"*\"]', NULL, NULL, '2026-03-20 00:54:25', '2026-03-20 00:54:25'),
(5, 'App\\Models\\User', 1, 'api-token', 'a7b8f406cf6d88da2fe3cebc96ab4dac6c37c675171485ae5d2f89b8c176f4f2', '[\"*\"]', '2026-03-20 01:01:57', NULL, '2026-03-20 00:54:35', '2026-03-20 01:01:57'),
(6, 'App\\Models\\User', 1, 'api-token', '562ea05fcecbcd5c6859406cb8c6739166cd2e09666309c1d1ab591da76554be', '[\"*\"]', '2026-03-20 01:10:22', NULL, '2026-03-20 01:10:20', '2026-03-20 01:10:22'),
(7, 'App\\Models\\User', 1, 'api-token', '92b71cef60a8dac00f4e5c42178ca3048e034cdcb477f06fe1c8ecda6d284932', '[\"*\"]', '2026-03-20 01:13:20', NULL, '2026-03-20 01:13:18', '2026-03-20 01:13:20'),
(8, 'App\\Models\\User', 1, 'api-token', 'a3d01c7a0a209714436e087c0dbfa24d4f561554d53286e928dbc21c1e31cf4d', '[\"*\"]', '2026-03-20 01:15:07', NULL, '2026-03-20 01:15:05', '2026-03-20 01:15:07'),
(9, 'App\\Models\\User', 1, 'api-token', '673fb64fffdefb739e83d7a7df6a148cad0988d914b618f9c84c331fef1a73bb', '[\"*\"]', '2026-03-20 05:49:10', NULL, '2026-03-20 05:45:36', '2026-03-20 05:49:10'),
(10, 'App\\Models\\User', 1, 'api-token', '6f2753909c114841928895dc4415246fc61040b9f602d5706f4316f79e445280', '[\"*\"]', '2026-03-20 05:58:32', NULL, '2026-03-20 05:49:17', '2026-03-20 05:58:32'),
(11, 'App\\Models\\User', 1, 'api-token', '736415394f16dbe3f66573749a109a5d7e00d4973985ba42cc483b969b362682', '[\"*\"]', '2026-03-20 06:00:35', NULL, '2026-03-20 05:58:41', '2026-03-20 06:00:35'),
(12, 'App\\Models\\User', 1, 'api-token', 'a0e00e944886b3245a0c7ce52045ad3234d7fad5c3ffe5dfae2ddff57809ee90', '[\"*\"]', '2026-03-20 06:11:58', NULL, '2026-03-20 06:00:41', '2026-03-20 06:11:58'),
(13, 'App\\Models\\User', 1, 'api-token', '27b0aad560b174c40d34c4ffbae220f6d74bb891a5953473e8960cf82b190a79', '[\"*\"]', '2026-03-20 06:45:00', NULL, '2026-03-20 06:12:05', '2026-03-20 06:45:00'),
(14, 'App\\Models\\User', 2, 'api-token', 'c1ea2a29c0b936517965b1d06487319ba7b3912661cae07893bb68a1fb8ec14a', '[\"*\"]', '2026-03-20 07:35:41', NULL, '2026-03-20 06:45:26', '2026-03-20 07:35:41'),
(15, 'App\\Models\\User', 1, 'api-token', '92dd56b06ceb207c7d74103ba7e6754658eac7f568e768f129e23388f5ee803c', '[\"*\"]', '2026-03-20 07:36:30', NULL, '2026-03-20 07:36:28', '2026-03-20 07:36:30'),
(16, 'App\\Models\\User', 2, 'api-token', 'e4775fd2b8c4fda01a06e27fcefb82284c969a8e86952dbd6cfb7fb93dc27bb3', '[\"*\"]', '2026-03-20 08:02:36', NULL, '2026-03-20 07:38:29', '2026-03-20 08:02:36'),
(17, 'App\\Models\\User', 1, 'api-token', 'b34f9ae886e045dd858ee8991b9039084aa834668affec946c4d06c5121ea698', '[\"*\"]', NULL, NULL, '2026-03-20 07:57:49', '2026-03-20 07:57:49'),
(18, 'App\\Models\\User', 1, 'api-token', 'f6db906207f38044076e9d8a302f3cdd50c93e9f01478ef133546733674bd2e0', '[\"*\"]', '2026-03-20 08:03:10', NULL, '2026-03-20 08:03:08', '2026-03-20 08:03:10'),
(19, 'App\\Models\\User', 2, 'api-token', '0759a3da6e1240c8283534201db3d10b5bea585cf53ed0921a3bb002c2dd4942', '[\"*\"]', '2026-03-20 08:05:46', NULL, '2026-03-20 08:03:27', '2026-03-20 08:05:46'),
(20, 'App\\Models\\User', 2, 'api-token', '6b6279df5364967897c6222adcb3ab04f3317908225f0650f6f6d5754bd432a3', '[\"*\"]', '2026-03-20 16:06:09', NULL, '2026-03-20 08:05:59', '2026-03-20 16:06:09'),
(21, 'App\\Models\\User', 2, 'api-token', '77e45f75c6c13ca3d425fbafc981977789697bba399d92984cc64a2d81bd5df1', '[\"*\"]', '2026-03-20 22:34:09', NULL, '2026-03-20 18:37:53', '2026-03-20 22:34:09'),
(22, 'App\\Models\\User', 2, 'api-token', 'e3506dd03f3d6ff775ff6d05c5e7c9bf7ef61c53ae8559984f83396ca13cdf7e', '[\"*\"]', '2026-03-20 22:48:26', NULL, '2026-03-20 22:48:20', '2026-03-20 22:48:26'),
(23, 'App\\Models\\User', 2, 'api-token', '92777e247c914fd28fd46f8ce7de03bf246925fe9c74c007dcdb9ab466c7338b', '[\"*\"]', '2026-03-21 14:28:19', NULL, '2026-03-21 14:25:26', '2026-03-21 14:28:19'),
(24, 'App\\Models\\User', 2, 'api-token', 'c951f5d8e186548a5e08b7eea99d0c8c838295707e495aa5358bb58424d0bdfa', '[\"*\"]', '2026-03-22 00:29:39', NULL, '2026-03-22 00:28:34', '2026-03-22 00:29:39'),
(25, 'App\\Models\\User', 1, 'api-token', '02a0a3766b76a863be14cd502286f7774dc6417d42c38f2892f993eb3da7c925', '[\"*\"]', '2026-03-22 00:34:12', NULL, '2026-03-22 00:33:10', '2026-03-22 00:34:12'),
(26, 'App\\Models\\User', 2, 'api-token', '742f4aaaaf7d1aa72ad6dd8d4d1713feb4251723446135ce4f6ec3bc191d0ac3', '[\"*\"]', '2026-03-22 00:34:29', NULL, '2026-03-22 00:34:26', '2026-03-22 00:34:29'),
(27, 'App\\Models\\User', 2, 'api-token', '5a8dc026e4253b24922f37d020f3f83f0c5bfe54bf653d6baf514774e015cf67', '[\"*\"]', '2026-03-23 00:29:53', NULL, '2026-03-23 00:28:06', '2026-03-23 00:29:53'),
(28, 'App\\Models\\User', 2, 'api-token', '8b23bbe9496d1b1888d1ac95a81d0c1bae6398ab51bae6991249c943618047c6', '[\"*\"]', '2026-03-23 00:43:32', NULL, '2026-03-23 00:43:28', '2026-03-23 00:43:32'),
(29, 'App\\Models\\User', 2, 'api-token', '43f03330c376a09b4d955b5a8bfc5ec27623465b9c674c281b6f3336ef471e42', '[\"*\"]', '2026-03-25 17:34:04', NULL, '2026-03-25 14:59:40', '2026-03-25 17:34:04'),
(30, 'App\\Models\\User', 2, 'api-token', '71989b9a261a746bdc88f993aa43327d09e12f84e7b90e295fe8d91ca7a14f90', '[\"*\"]', '2026-03-26 01:38:37', NULL, '2026-03-25 17:43:14', '2026-03-26 01:38:37'),
(31, 'App\\Models\\User', 1, 'api-token', '303ad9ab4ff0429c4da2334b78b92d8bd56bf7e9db426d7d92e5ed807d0bb386', '[\"*\"]', '2026-03-26 01:40:35', NULL, '2026-03-26 01:40:08', '2026-03-26 01:40:35'),
(32, 'App\\Models\\User', 2, 'api-token', '452a1d4b7e506942ff1f264d76b30905a8b3a17804a09790a108a3bcdf8f2b3f', '[\"*\"]', '2026-03-26 01:41:00', NULL, '2026-03-26 01:40:51', '2026-03-26 01:41:00'),
(33, 'App\\Models\\User', 2, 'api-token', '22507a599be2ec4e1f6d3b85f6dc0d220a71082dc34d4ab9b248d2510ba2d857', '[\"*\"]', '2026-03-26 08:20:44', NULL, '2026-03-26 08:16:12', '2026-03-26 08:20:44'),
(35, 'App\\Models\\User', 2, 'api-token', '89f088b75f660860141a467e66a028b51a9d99a92312b0e366be9718a67644e1', '[\"*\"]', '2026-03-26 15:10:59', NULL, '2026-03-26 14:54:22', '2026-03-26 15:10:59'),
(36, 'App\\Models\\User', 1, 'api-token', '2d7e640d76defd2497412143a95ed12fa7d56b3b99cfcfc767b70a646ddc5c71', '[\"*\"]', '2026-03-26 15:12:00', NULL, '2026-03-26 15:11:33', '2026-03-26 15:12:00'),
(37, 'App\\Models\\User', 2, 'api-token', '29bb59e5ca1d2c700605cd59855a2c1934c23f2c58eee6fe3b558f5e9abffaea', '[\"*\"]', '2026-03-26 15:20:12', NULL, '2026-03-26 15:12:26', '2026-03-26 15:20:12'),
(38, 'App\\Models\\User', 1, 'api-token', 'b2532baac419d00b1651184a32ab1f8163b318c6ace18e8152c573cc40336698', '[\"*\"]', '2026-03-26 15:20:44', NULL, '2026-03-26 15:20:30', '2026-03-26 15:20:44'),
(39, 'App\\Models\\User', 2, 'api-token', '10c8b31e72ca06995e7c0467386cfb4ac72f36cea8c777aaef5e680233b7f5ef', '[\"*\"]', '2026-03-26 15:52:27', NULL, '2026-03-26 15:20:55', '2026-03-26 15:52:27'),
(40, 'App\\Models\\User', 1, 'api-token', '3e5d41a54e2a528f8c791371f7625e1d11f1ac2baf865be1f2c401cebb74e365', '[\"*\"]', '2026-03-26 16:04:47', NULL, '2026-03-26 15:52:43', '2026-03-26 16:04:47'),
(41, 'App\\Models\\User', 2, 'api-token', '051833cccac97d886e099f1eab70e66f5cc72aabe715d9eb15206a1369ae6638', '[\"*\"]', '2026-03-26 16:08:50', NULL, '2026-03-26 16:05:03', '2026-03-26 16:08:50'),
(42, 'App\\Models\\User', 1, 'api-token', '9f9092f6bc2b842510b4496b1ac25439d5033bbc36ea60aa5915c1ff99ad2657', '[\"*\"]', '2026-03-26 16:12:28', NULL, '2026-03-26 16:09:23', '2026-03-26 16:12:28'),
(43, 'App\\Models\\User', 2, 'api-token', '8762889e688fec2890af98032c121e29db191401906efb6dfad51cb4f046a00f', '[\"*\"]', '2026-03-26 16:13:42', NULL, '2026-03-26 16:12:43', '2026-03-26 16:13:42'),
(44, 'App\\Models\\User', 1, 'api-token', '189f33111494f5f2e94e4fe5e6c20f760e487d4da7b9d8af331d92ce165cb897', '[\"*\"]', '2026-03-26 16:18:46', NULL, '2026-03-26 16:13:57', '2026-03-26 16:18:46'),
(45, 'App\\Models\\User', 2, 'api-token', 'a48be49fab4f4cc1ee304e2831ccb652a41cc74f2077e4e415f9f6634c37da12', '[\"*\"]', '2026-03-26 16:35:51', NULL, '2026-03-26 16:18:55', '2026-03-26 16:35:51'),
(46, 'App\\Models\\User', 1, 'api-token', '167e98508018b0041c4a295d84f9f9b877a28fe7eacedd4b6cabb192fbc63648', '[\"*\"]', '2026-03-26 16:47:35', NULL, '2026-03-26 16:36:05', '2026-03-26 16:47:35'),
(47, 'App\\Models\\User', 2, 'api-token', 'c188012c2220ba80c48df67b9506e2c4093469e6f19d372697a15cc4499f6ce8', '[\"*\"]', '2026-03-26 19:13:18', NULL, '2026-03-26 16:47:51', '2026-03-26 19:13:18'),
(48, 'App\\Models\\User', 1, 'api-token', '3d8d7287993727445af960f4fd1aea84671ff747a52c348779de03c0523f746d', '[\"*\"]', '2026-03-26 19:55:35', NULL, '2026-03-26 19:13:27', '2026-03-26 19:55:35'),
(49, 'App\\Models\\User', 2, 'api-token', '5043f2f6a95bfc6099cd0f2c5058d6d1e920cf6322838e476ce0c9a3e75063aa', '[\"*\"]', '2026-03-26 21:27:58', NULL, '2026-03-26 20:01:42', '2026-03-26 21:27:58'),
(50, 'App\\Models\\User', 2, 'api-token', 'e77f9cd9d199ab2b021ed59edeed8c6e9ea319cd7f4fba3eb924c916e1f5198c', '[\"*\"]', '2026-03-26 23:28:16', NULL, '2026-03-26 21:55:24', '2026-03-26 23:28:16'),
(51, 'App\\Models\\User', 2, 'api-token', '2ca890e6e05a1a006ef0d6490210675c42eb0c838ae1997fed5e7e16b1397f6f', '[\"*\"]', '2026-03-27 22:53:58', NULL, '2026-03-27 20:02:43', '2026-03-27 22:53:58'),
(52, 'App\\Models\\User', 2, 'api-token', '79f83a7df2d9a548ae7a245bf4faf507ee9b34e000fc90780a55d7eaad3d756d', '[\"*\"]', '2026-03-27 23:01:23', NULL, '2026-03-27 22:54:47', '2026-03-27 23:01:23'),
(53, 'App\\Models\\User', 8, 'api-token', '38f997cee135cd3a4e1813e22e3c47667beda35555b82e22cd4ea4bb0667d4fc', '[\"*\"]', NULL, NULL, '2026-03-27 23:01:48', '2026-03-27 23:01:48'),
(54, 'App\\Models\\User', 8, 'api-token', 'cc718a7c5488043413128f1525e0db7d02b3f9576075b589ca3adf3611b5fccc', '[\"*\"]', '2026-03-27 23:02:39', NULL, '2026-03-27 23:02:04', '2026-03-27 23:02:39'),
(55, 'App\\Models\\User', 1, 'api-token', '8f8f466753cd47f66ba0b332eee73d8b8cbe943d2955366d56c5226799efa56b', '[\"*\"]', '2026-03-27 23:04:03', NULL, '2026-03-27 23:02:48', '2026-03-27 23:04:03'),
(56, 'App\\Models\\User', 2, 'api-token', '19a42fe7d2a8d3cbb7ae646255034ffbbea1cb7b6b03c3af3100bb44f2c425c3', '[\"*\"]', '2026-03-27 23:05:10', NULL, '2026-03-27 23:04:23', '2026-03-27 23:05:10');

-- --------------------------------------------------------

--
-- Structure de la table `reactions`
--

CREATE TABLE `reactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `message_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `emoji` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `poste` varchar(255) NOT NULL,
  `photo_profil` varchar(255) DEFAULT NULL,
  `statut` tinyint(1) NOT NULL DEFAULT 0,
  `service` text NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'user',
  `vue_dernierement` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `poste`, `photo_profil`, `statut`, `service`, `role`, `vue_dernierement`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Birama lamine Sow', 'blamine.sow@univ-thies.sn', NULL, '$2y$12$97EgG6LsidZoyiTomi.xDuGtEGZzN4dp9gd1dovdw5WzCTIlPzYcq', 'DRH', NULL, 0, 'ressources humaines', 'user', NULL, NULL, '2026-03-19 13:09:10', '2026-03-19 13:09:10'),
(2, 'Alioune Ndiaye', 'aliounendiaye@gmail.com', NULL, '$2y$12$TDHfi7Ekr0iGAE9y4Y6CNOyAjMU0lBqd9ZRYE3rU2f.eh2mPZCJeG', 'Admin', NULL, 0, 'Direction', 'admin', NULL, NULL, '2026-03-20 06:44:38', '2026-03-20 07:53:23'),
(3, 'Awa Diouf', 'awadiouf@gmail.com', NULL, '$2y$12$Ga7t51B650JK.4/LTMqrVe4JexfRC2NXgEYJShiVsUDV9LMhD5vYa', 'Membre', NULL, 0, 'Support', 'user', NULL, NULL, '2026-03-20 06:44:38', '2026-03-20 07:53:23'),
(4, 'Fallou Thioune', 'fallouthioune@gmail.com', NULL, '$2y$12$o71oeSCUJ/9PNzEfHMAUcOwSemt6.v.kE8YrpQ.H3hl.OCBNkmuRy', 'Membre', NULL, 0, 'Commercial', 'user', NULL, NULL, '2026-03-20 06:44:38', '2026-03-20 07:53:23'),
(5, 'Ngone Fall Sow', 'ngonefallsow@gmail.com', NULL, '$2y$12$Y5woRM0XdyOe9smb4S6EYuHVFb1rwMBa5J5gnbWpN91lx0jWc0P52', 'Membre', NULL, 0, 'Marketing', 'user', NULL, NULL, '2026-03-20 06:44:38', '2026-03-20 07:53:23'),
(6, 'Ndeye Khady Syll', 'ndeyekhadysyll@gmail.com', NULL, '$2y$12$w3B58yM5kMrR8p4zRIqIoOvU4Mqo6z3.3LCMeY0NPKFR8hapyJCSm', 'Membre', NULL, 0, 'Marketing', 'user', NULL, NULL, '2026-03-20 07:53:23', '2026-03-20 07:53:23'),
(7, 'Mohamed Ndiaye', 'mohamedndiaye@gmail.com', NULL, '$2y$12$9hx3teMt1.BZCcppdUTIQu1I21nctNdBA0STPpd0sba4bTP1kvI5G', 'Membre', NULL, 0, 'Marketing', 'user', NULL, NULL, '2026-03-20 07:53:23', '2026-03-20 07:53:23'),
(8, 'ousmane sall', 'ousmane.sall1@univ-thies.sn', NULL, '$2y$12$VQDKeXLgKgLUyXKwJEAnGOh7VfAv7m5yMHe7nO4MVrrcq4lIqLGqC', 'gardien', NULL, 0, 'securite', 'user', NULL, NULL, '2026-03-27 23:01:48', '2026-03-27 23:01:48');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Index pour la table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Index pour la table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `conversations_cree_par_foreign` (`cree_par`);

--
-- Index pour la table `conversation_user`
--
ALTER TABLE `conversation_user`
  ADD PRIMARY KEY (`id`),
  ADD KEY `conversation_user_conversation_id_foreign` (`conversation_id`),
  ADD KEY `conversation_user_user_id_foreign` (`user_id`);

--
-- Index pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Index pour la table `invitations`
--
ALTER TABLE `invitations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invitations_email_unique` (`email`),
  ADD KEY `invitations_invite_par_foreign` (`invite_par`);

--
-- Index pour la table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_reserved_at_available_at_index` (`queue`,`reserved_at`,`available_at`);

--
-- Index pour la table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `messages_conversation_id_foreign` (`conversation_id`),
  ADD KEY `messages_expediteur_id_foreign` (`expediteur_id`);

--
-- Index pour la table `message_user`
--
ALTER TABLE `message_user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `message_user_message_id_user_id_unique` (`message_id`,`user_id`),
  ADD KEY `message_user_user_id_foreign` (`user_id`);

--
-- Index pour la table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_user_id_foreign` (`user_id`),
  ADD KEY `notifications_conversation_id_foreign` (`conversation_id`),
  ADD KEY `notifications_message_id_foreign` (`message_id`);

--
-- Index pour la table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Index pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Index pour la table `reactions`
--
ALTER TABLE `reactions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reactions_message_id_user_id_emoji_unique` (`message_id`,`user_id`,`emoji`),
  ADD KEY `reactions_user_id_foreign` (`user_id`);

--
-- Index pour la table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `conversation_user`
--
ALTER TABLE `conversation_user`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `invitations`
--
ALTER TABLE `invitations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT pour la table `message_user`
--
ALTER TABLE `message_user`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT pour la table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT pour la table `reactions`
--
ALTER TABLE `reactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `conversations`
--
ALTER TABLE `conversations`
  ADD CONSTRAINT `conversations_cree_par_foreign` FOREIGN KEY (`cree_par`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `conversation_user`
--
ALTER TABLE `conversation_user`
  ADD CONSTRAINT `conversation_user_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `conversation_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `invitations`
--
ALTER TABLE `invitations`
  ADD CONSTRAINT `invitations_invite_par_foreign` FOREIGN KEY (`invite_par`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_expediteur_id_foreign` FOREIGN KEY (`expediteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `message_user`
--
ALTER TABLE `message_user`
  ADD CONSTRAINT `message_user_message_id_foreign` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `message_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `notifications_message_id_foreign` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `reactions`
--
ALTER TABLE `reactions`
  ADD CONSTRAINT `reactions_message_id_foreign` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reactions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
