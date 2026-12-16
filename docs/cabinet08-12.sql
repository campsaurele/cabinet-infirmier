-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : mar. 08 déc. 2026 à 21:58
-- Version du serveur : 8.4.7
-- Version de PHP : 8.4.15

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
-- Structure de la table `address`
--

DROP TABLE IF EXISTS `address`;
CREATE TABLE IF NOT EXISTS `address` (
  `id` int NOT NULL AUTO_INCREMENT,
  `adress_line` varchar(255) NOT NULL,
  `zip_code` varchar(255) NOT NULL,
  `city` varchar(255) NOT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `address`
--

INSERT INTO `address` (`id`, `adress_line`, `zip_code`, `city`, `latitude`, `longitude`) VALUES
(22, '1, esplanade Charles de Gaulle', '33190', 'La Réole', 44.581175, -0.030912),
(23, '11, rue des Menuts', '33190', 'La Réole', 44.584686, -0.03784),
(24, '46, avenue du Général-de-Gaulle', '33190', 'Gironde-sur-Dropt', 44.583991, -0.093195),
(25, '38, rue de la Mairie', '33190', 'Lamothe-Landerron', 44.558539, 0.059411),
(26, '263, route de l\'École', '33190', 'Saint-Hilaire-de-la-Noaille', 44.60369, 0.00035),
(27, '603, route du Pont-Doré', '33190', 'Pondaurat', 44.53802, -0.08691),
(28, '414, rue Jean Gaston Dumeste', '33190', 'Loupiac-de-la-Réole', 44.54028, -0.03577),
(29, '87, rue de la Mairie', '33190', 'Fontet', 44.55941, -0.03077),
(30, '27, route de l\'Église', '33190', 'Floudès', 44.57289, -0.06737),
(31, 'Le Bourg', '33190', 'Fossès-et-Baleyssac', 44.58333, 0.05);

-- --------------------------------------------------------

--
-- Structure de la table `care`
--

DROP TABLE IF EXISTS `care`;
CREATE TABLE IF NOT EXISTS `care` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `default_duration_minutes` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care`
--

INSERT INTO `care` (`id`, `name`, `default_duration_minutes`) VALUES
(1, 'Aide à la toilette', 35),
(2, 'Pansement', 15),
(3, 'Pansement complexe', 50),
(4, 'Distribution de médicament', 10),
(5, 'Injection', 10),
(6, 'Injection complexe', 20),
(9, 'Injection', 10),
(10, 'Prise de sang', 15),
(11, 'Surveillance des constantes', 10);

-- --------------------------------------------------------

--
-- Structure de la table `care_public`
--

DROP TABLE IF EXISTS `care_public`;
CREATE TABLE IF NOT EXISTS `care_public` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `subtitle` varchar(255) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `practical_information` varchar(255) NOT NULL,
  `display_order` int NOT NULL,
  `is_visible` tinyint NOT NULL,
  `slug` varchar(190) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care_public`
--

INSERT INTO `care_public` (`id`, `title`, `icon`, `subtitle`, `summary`, `description`, `practical_information`, `display_order`, `is_visible`, `slug`) VALUES
(1, 'Soins courants', 'careDaily.svg', 'Soins du quotidien', 'Injections, traitements et surveillance.', 'Injections, administration de traitements prescrits et surveillance adaptée à votre situation.', 'Les soins sont réalisés sur prescription médicale lorsque celle-ci est nécessaire.', 1, 1, 'soins-courants'),
(2, 'Prises de sang', 'careBlood.svg', 'Prélèvements biologiques', 'Prélèvements sur prescription médicale.', 'Des prélèvements sanguins réalisés avec attention, au cabinet ou à domicile selon les modalités proposées.', 'Pensez à vous munir de votre ordonnance et à vérifier les consignes du laboratoire.', 2, 1, 'prises-de-sang'),
(3, 'Pansements complexes', 'careBandage.svg', 'Soins et suivi des plaies', 'Soins des plaies et cicatrisation.', 'Une prise en charge des pansements et un suivi de la cicatrisation adaptés aux besoins de chaque patient.', 'Le protocole et la fréquence des soins suivent la prescription et l''évolution de la plaie.', 3, 1, 'pansements-complexes'),
(4, 'Maladies chroniques', 'careChronical.svg', 'Un accompagnement dans la durée', 'Un suivi régulier et personnalisé.', 'Un suivi infirmier régulier pour accompagner les personnes vivant avec une maladie chronique.', 'La surveillance et les gestes réalisés sont définis selon la prescription et votre situation.', 4, 1, 'maladies-chroniques'),
(5, 'Soins post-opératoires', 'carePostOp.svg', 'Le suivi après une intervention', 'Accompagnement après une intervention.', 'Des soins infirmiers pour accompagner votre retour à domicile après une intervention chirurgicale.', 'Selon les prescriptions : surveillance, pansements et autres soins nécessaires à la récupération.', 5, 1, 'soins-post-operatoires'),
(6, 'Soins palliatifs', 'carePalia.svg', 'Présence, confort et écoute', 'Écoute, confort et accompagnement.', 'Un accompagnement attentif, centré sur le confort, les besoins et la dignité de la personne.', 'Les soins sont coordonnés avec les professionnels de santé impliqués et les proches selon les souhaits du patient.', 6, 1, 'soins-palliatifs');

-- --------------------------------------------------------

--
-- Structure de la table `care_round`
--

DROP TABLE IF EXISTS `care_round`;
CREATE TABLE IF NOT EXISTS `care_round` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` text NOT NULL,
  `first_visit_time` time NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care_round`
--

INSERT INTO `care_round` (`id`, `name`, `first_visit_time`) VALUES
(3, 'Tournée du matin', '06:20:00');

-- --------------------------------------------------------

--
-- Structure de la table `contact_info`
--

DROP TABLE IF EXISTS `contact_info`;
CREATE TABLE IF NOT EXISTS `contact_info` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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

DROP TABLE IF EXISTS `doctrine_migration_versions`;
CREATE TABLE IF NOT EXISTS `doctrine_migration_versions` (
  `version` varchar(191) NOT NULL,
  `executed_at` datetime DEFAULT NULL,
  `execution_time` int DEFAULT NULL,
  PRIMARY KEY (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `doctrine_migration_versions`
--

INSERT INTO `doctrine_migration_versions` (`version`, `executed_at`, `execution_time`) VALUES
('DoctrineMigrations\\Version20261130103513', '2026-11-30 10:35:43', 5),
('DoctrineMigrations\\Version20261130132836', '2026-11-30 13:32:37', 92),
('DoctrineMigrations\\Version20261202080938', '2026-12-02 11:54:14', 95),
('DoctrineMigrations\\Version20261202081511', '2026-12-02 11:54:14', 20),
('DoctrineMigrations\\Version20261205161939', '2026-12-07 07:10:31', 20),
('DoctrineMigrations\\Version20261206184451', '2026-12-07 07:10:31', 9),
('DoctrineMigrations\\Version20261207094002', '2026-12-07 09:41:41', 75),
('DoctrineMigrations\\Version20261207105042', '2026-12-07 10:50:51', 32),
('DoctrineMigrations\\Version20261207110343', '2026-12-07 11:03:53', 94),
('DoctrineMigrations\\Version20261207113000', '2026-12-07 12:00:04', 61);

-- --------------------------------------------------------

--
-- Structure de la table `faq`
--

DROP TABLE IF EXISTS `faq`;
CREATE TABLE IF NOT EXISTS `faq` (
  `id` int NOT NULL AUTO_INCREMENT,
  `question` varchar(255) NOT NULL,
  `answer` varchar(255) NOT NULL,
  `display_order` int NOT NULL,
  `is_visible` tinyint NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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

DROP TABLE IF EXISTS `home`;
CREATE TABLE IF NOT EXISTS `home` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) NOT NULL,
  `care_title` varchar(255) NOT NULL,
  `team_title` varchar(255) NOT NULL,
  `care_subtitle` varchar(255) NOT NULL,
  `team_subtitle` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `home`
--

INSERT INTO `home` (`id`, `title`, `subtitle`, `care_title`, `team_title`, `care_subtitle`, `team_subtitle`) VALUES
(1, 'Des soins infirmiers de proximité, au service de votre santé', 'Notre cabinet infirmier vous accompagne à domicile ou au cabinet, avec professionnalisme et bienveillance.', 'Nos principaux soins', 'Notre équipe', 'Une prise en charge complète, adaptée à vos besoins, à domicile ou au cabinet.', 'Découvrez les infirmières qui vous accompagnent au quotidien.');

-- --------------------------------------------------------

--
-- Structure de la table `patient`
--

DROP TABLE IF EXISTS `patient`;
CREATE TABLE IF NOT EXISTS `patient` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `patient`
--

INSERT INTO `patient` (`id`, `first_name`, `last_name`) VALUES
(14, 'Bob', 'Ricoleur'),
(15, 'Stéphane', 'Plagiat'),
(16, 'Alain', 'Térieur'),
(17, 'Alex', 'Térieur'),
(18, 'Jean', 'Bon'),
(19, 'Annie', 'Versaire'),
(20, 'Sarah', 'Croche'),
(21, 'Test', 'Geocode');

-- --------------------------------------------------------

--
-- Structure de la table `patient_address`
--

DROP TABLE IF EXISTS `patient_address`;
CREATE TABLE IF NOT EXISTS `patient_address` (
  `patient_id` int NOT NULL,
  `address_id` int NOT NULL,
  PRIMARY KEY (`patient_id`,`address_id`),
  KEY `IDX_502D3A6A6B899279` (`patient_id`),
  KEY `IDX_502D3A6AF5B7AF75` (`address_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `patient_address`
--

INSERT INTO `patient_address` (`patient_id`, `address_id`) VALUES
(14, 23),
(15, 24),
(15, 25),
(16, 25),
(17, 26),
(18, 27),
(19, 28),
(19, 29),
(20, 25),
(20, 30),
(21, 29);

-- --------------------------------------------------------

--
-- Structure de la table `team`
--

DROP TABLE IF EXISTS `team`;
CREATE TABLE IF NOT EXISTS `team` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `job_title` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `image` varchar(255) NOT NULL,
  `image_alt` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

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

DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(180) NOT NULL,
  `roles` json NOT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UNIQ_IDENTIFIER_USERNAME` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `user`
--

INSERT INTO `user` (`id`, `username`, `roles`, `password`) VALUES
(1, 'admin', '[\"ROLE_ADMIN\"]', '$2y$13$FuC0PMiXzm2SdsjQ4AnOVOPGuM7ANX2YS3bpObwLvHKr4ZqEpgoRG');

-- --------------------------------------------------------

--
-- Structure de la table `visit`
--

DROP TABLE IF EXISTS `visit`;
CREATE TABLE IF NOT EXISTS `visit` (
  `id` int NOT NULL AUTO_INCREMENT,
  `position` int NOT NULL,
  `position_mode` varchar(16) NOT NULL,
  `care_round_id` int NOT NULL,
  `patient_id` int NOT NULL,
  `address_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_visit_round_position` (`care_round_id`,`position`),
  KEY `IDX_437EE939F0F3F91D` (`care_round_id`),
  KEY `IDX_437EE9396B899279` (`patient_id`),
  KEY `IDX_437EE939F5B7AF75` (`address_id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `visit`
--

INSERT INTO `visit` (`id`, `position`, `position_mode`, `care_round_id`, `patient_id`, `address_id`) VALUES
(10, 1, 'fixed', 3, 18, 27),
(11, 2, 'fixed', 3, 20, 30),
(12, 5, 'flexible', 3, 21, 29),
(13, 6, 'flexible', 3, 14, 23),
(14, 3, 'flexible', 3, 15, 24),
(15, 7, 'fixed', 3, 19, 28),
(20, 4, 'flexible', 3, 16, 25);

-- --------------------------------------------------------

--
-- Structure de la table `visit_care`
--

DROP TABLE IF EXISTS `visit_care`;
CREATE TABLE IF NOT EXISTS `visit_care` (
  `planned_duration_minutes` int NOT NULL,
  `visit_id` int NOT NULL,
  `care_id` int NOT NULL,
  PRIMARY KEY (`visit_id`,`care_id`),
  KEY `IDX_BE4B558775FA0FF2` (`visit_id`),
  KEY `IDX_BE4B5587F270FD45` (`care_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `visit_care`
--

INSERT INTO `visit_care` (`planned_duration_minutes`, `visit_id`, `care_id`) VALUES
(35, 10, 1),
(15, 10, 2),
(10, 11, 11),
(15, 12, 2),
(15, 13, 2),
(50, 14, 3),
(10, 14, 9),
(25, 14, 10),
(10, 14, 11),
(10, 15, 4),
(25, 20, 10);

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `patient_address`
--
ALTER TABLE `patient_address`
  ADD CONSTRAINT `FK_502D3A6A6B899279` FOREIGN KEY (`patient_id`) REFERENCES `patient` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_502D3A6AF5B7AF75` FOREIGN KEY (`address_id`) REFERENCES `address` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `visit`
--
ALTER TABLE `visit`
  ADD CONSTRAINT `FK_437EE9396B899279` FOREIGN KEY (`patient_id`) REFERENCES `patient` (`id`),
  ADD CONSTRAINT `FK_437EE939F0F3F91D` FOREIGN KEY (`care_round_id`) REFERENCES `care_round` (`id`),
  ADD CONSTRAINT `FK_437EE939F5B7AF75` FOREIGN KEY (`address_id`) REFERENCES `address` (`id`);

--
-- Contraintes pour la table `visit_care`
--
ALTER TABLE `visit_care`
  ADD CONSTRAINT `FK_BE4B558775FA0FF2` FOREIGN KEY (`visit_id`) REFERENCES `visit` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_BE4B5587F270FD45` FOREIGN KEY (`care_id`) REFERENCES `care` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
