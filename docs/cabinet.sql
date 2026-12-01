-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:8889
-- Généré le : mar. 01 déc. 2026 à 17:25
-- Version du serveur : 8.0.46
-- Version de PHP : 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `cabinet`
--

-- --------------------------------------------------------

--
-- Structure de la table `care_public`
--

CREATE TABLE `care_public` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `subtitle` varchar(255) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `practical_information` varchar(255) NOT NULL,
  `display_order` int NOT NULL,
  `is_visible` tinyint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care_public`
--

INSERT INTO `care_public` (`id`, `title`, `icon`, `subtitle`, `summary`, `description`, `practical_information`, `display_order`, `is_visible`) VALUES
(1, 'Soins courants', 'careDaily.svg', 'Soins du quotidien', 'Injections, traitements et surveillance.', 'Injections, administration de traitements prescrits et surveillance adaptée à votre situation.', 'Les soins sont réalisés sur prescription médicale lorsque celle-ci est nécessaire.', 1, 1),
(2, 'Prises de sang', 'careBlood.svg', 'Prélèvements biologiques', 'Prélèvements sur prescription médicale.', 'Des prélèvements sanguins réalisés avec attention, au cabinet ou à domicile selon les modalités proposées.', 'Pensez à vous munir de votre ordonnance et à vérifier les consignes du laboratoire.', 2, 1),
(3, 'Pansements complexes', 'careBandage.svg', 'Soins et suivi des plaies', 'Soins des plaies et cicatrisation.', 'Une prise en charge des pansements et un suivi de la cicatrisation adaptés aux besoins de chaque patient.', 'Le protocole et la fréquence des soins suivent la prescription et l’évolution de la plaie.', 3, 1),
(4, 'Maladies chroniques', 'careChronical.svg', 'Un accompagnement dans la durée', 'Un suivi régulier et personnalisé.', 'Un suivi infirmier régulier pour accompagner les personnes vivant avec une maladie chronique.', 'La surveillance et les gestes réalisés sont définis selon la prescription et votre situation.', 4, 1),
(5, 'Soins post-opératoires', 'carePostOp.svg', 'Le suivi après une intervention', 'Accompagnement après une intervention.', 'Des soins infirmiers pour accompagner votre retour à domicile après une intervention chirurgicale.', 'Selon les prescriptions : surveillance, pansements et autres soins nécessaires à la récupération.', 5, 1),
(6, 'Soins palliatifs', 'carePalia.svg', 'Présence, confort et écoute', 'Écoute, confort et accompagnement.', 'Un accompagnement attentif, centré sur le confort, les besoins et la dignité de la personne.', 'Les soins sont coordonnés avec les professionnels de santé impliqués et les proches selon les souhaits du patient.', 6, 1);

-- --------------------------------------------------------

--
-- Structure de la table `contact_info`
--

CREATE TABLE `contact_info` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `contact_info`
--

INSERT INTO `contact_info` (`id`, `title`, `icon`, `description`) VALUES
(1, 'Secteur', 'infoLocation.svg', 'La Réole'),
(2, 'Horaires', 'infoClock.svg', ' 7j/7 - 6h/20h'),
(3, 'Contact', 'infoPhone.svg', '05.00.00.00.00');

-- --------------------------------------------------------

--
-- Structure de la table `doctrine_migration_versions`
--

CREATE TABLE `doctrine_migration_versions` (
  `version` varchar(191) NOT NULL,
  `executed_at` datetime DEFAULT NULL,
  `execution_time` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `doctrine_migration_versions`
--

INSERT INTO `doctrine_migration_versions` (`version`, `executed_at`, `execution_time`) VALUES
('DoctrineMigrations\\Version20261130103513', '2026-11-30 10:35:43', 5),
('DoctrineMigrations\\Version20261130132836', '2026-11-30 13:32:37', 92);

-- --------------------------------------------------------

--
-- Structure de la table `faq`
--

CREATE TABLE `faq` (
  `id` int NOT NULL,
  `question` varchar(255) NOT NULL,
  `answer` varchar(255) NOT NULL,
  `display_order` int NOT NULL,
  `is_visible` tinyint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `faq`
--

INSERT INTO `faq` (`id`, `question`, `answer`, `display_order`, `is_visible`) VALUES
(1, 'Question 1', 'Answer 1', 24, 1),
(2, 'Question 2', 'Question 2', 5, 1),
(3, 'Question 3', 'Question 3', 3, 0),
(4, 'Question 4', 'Question 4', 4, 1),
(5, 'Question 5', 'Question 5', 2, 1);

-- --------------------------------------------------------

--
-- Structure de la table `home`
--

CREATE TABLE `home` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) NOT NULL,
  `care_title` varchar(255) NOT NULL,
  `team_title` varchar(255) NOT NULL,
  `care_subtitle` varchar(255) NOT NULL,
  `team_subtitle` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `home`
--

INSERT INTO `home` (`id`, `title`, `subtitle`, `care_title`, `team_title`, `care_subtitle`, `team_subtitle`) VALUES
(1, 'Des soins infirmiers de proximité, au service de votre santé', 'Notre cabinet infirmier vous accompagne à domicile ou au cabinet, avec professionnalisme et bienveillance.\r\n\r\n', 'Nos principaux soins', 'Notre équipe', 'Une prise en charge complète, adaptée à vos besoins, à domicile ou au cabinet.', 'Découvrez les infirmières qui vous accompagnent au quotidien.');

-- --------------------------------------------------------

--
-- Structure de la table `team`
--

CREATE TABLE `team` (
  `id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `job_title` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `image` varchar(255) NOT NULL,
  `image_alt` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `team`
--

INSERT INTO `team` (`id`, `name`, `job_title`, `description`, `image`, `image_alt`) VALUES
(1, 'Sophie Martin', 'Infirmière diplômée d\'État', 'Attentive aux besoins de chaque patient…', 'nurseProfil1.svg', 'Nurse Profile Picture'),
(2, 'Marina Parina', 'Infirmière diplômée d\'État', 'Attentive aux besoins de chaque patient…', 'nurseProfil1.svg', 'Nurse Profile Picture'),
(3, 'Victoria Tuti', 'Infirmière diplômée d\'État', 'Attentive aux besoins de chaque patient…', 'nurseProfil2.svg', 'Nurse Profil Picture'),
(4, 'Martine Fournier', 'Infirmière diplômée d\'État', 'Attentive aux besoins de chaque patient…', 'nurseProfil2.svg', 'Nurse profile picture');

-- --------------------------------------------------------

--
-- Structure de la table `user`
--

CREATE TABLE `user` (
  `id` int NOT NULL,
  `login` varchar(255) NOT NULL,
  `password_hashed` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `is_active` tinyint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `care_public`
--
ALTER TABLE `care_public`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `contact_info`
--
ALTER TABLE `contact_info`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `doctrine_migration_versions`
--
ALTER TABLE `doctrine_migration_versions`
  ADD PRIMARY KEY (`version`);

--
-- Index pour la table `faq`
--
ALTER TABLE `faq`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `home`
--
ALTER TABLE `home`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `team`
--
ALTER TABLE `team`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `care_public`
--
ALTER TABLE `care_public`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `contact_info`
--
ALTER TABLE `contact_info`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `faq`
--
ALTER TABLE `faq`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT pour la table `home`
--
ALTER TABLE `home`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `team`
--
ALTER TABLE `team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `user`
--
ALTER TABLE `user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
