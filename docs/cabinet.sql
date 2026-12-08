-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:8889
-- Généré le : lun. 07 déc. 2026 à 14:19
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
-- Structure de la table `address`
--

CREATE TABLE `address` (
  `id` int NOT NULL,
  `adress_line` varchar(255) NOT NULL,
  `zip_code` varchar(255) NOT NULL,
  `city` varchar(255) NOT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `address`
--

INSERT INTO `address` (`id`, `adress_line`, `zip_code`, `city`, `latitude`, `longitude`) VALUES
(1, '12 rue du marais', '33124', 'Auros', NULL, NULL),
(2, '13 rue de l\'églisesss', '33230', 'Langon', NULL, NULL),
(3, '3 rue st Catherine', '33000', 'Bordo', NULL, NULL),
(4, '4 rue Bopilote', '33421', 'Bopilote', NULL, NULL),
(5, '12 rue des Lilas Fictifs', '31480', 'Laréole', NULL, NULL),
(6, '8 allée des Érables Fictifs', '31480', 'Cadours', NULL, NULL),
(7, '25 chemin des Jardins Fictifs', '31480', 'Cox', NULL, NULL),
(8, '3 impasse des Sources Fictives', '31480', 'Puysségur', NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `care`
--

CREATE TABLE `care` (
  `id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `default_duration_minutes` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care`
--

INSERT INTO `care` (`id`, `name`, `default_duration_minutes`) VALUES
(1, 'BSI', 35),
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

CREATE TABLE `care_public` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `subtitle` varchar(255) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `practical_information` varchar(255) NOT NULL,
  `display_order` int NOT NULL,
  `is_visible` tinyint NOT NULL,
  `slug` varchar(190) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care_public`
--

INSERT INTO `care_public` (`id`, `title`, `icon`, `subtitle`, `summary`, `description`, `practical_information`, `display_order`, `is_visible`, `slug`) VALUES
(1, 'Soins courants', 'careDaily.svg', 'Soins du quotidien', 'Injections, traitements et surveillance.', 'Injections, administration de traitements prescrits et surveillance adaptée à votre situation.', 'Les soins sont réalisés sur prescription médicale lorsque celle-ci est nécessaire.', 1, 1, 'soins-courants'),
(2, 'Prises de sang', 'careBlood.svg', 'Prélèvements biologiques', 'Prélèvements sur prescription médicale.', 'Des prélèvements sanguins réalisés avec attention, au cabinet ou à domicile selon les modalités proposées.', 'Pensez à vous munir de votre ordonnance et à vérifier les consignes du laboratoire.', 2, 1, 'prises-de-sang'),
(3, 'Pansements complexes', 'careBandage.svg', 'Soins et suivi des plaies', 'Soins des plaies et cicatrisation.', 'Une prise en charge des pansements et un suivi de la cicatrisation adaptés aux besoins de chaque patient.', 'Le protocole et la fréquence des soins suivent la prescription et l’évolution de la plaie.', 3, 1, 'pansements-complexes'),
(4, 'Maladies chroniques', 'careChronical.svg', 'Un accompagnement dans la durée', 'Un suivi régulier et personnalisé.', 'Un suivi infirmier régulier pour accompagner les personnes vivant avec une maladie chronique.', 'La surveillance et les gestes réalisés sont définis selon la prescription et votre situation.', 4, 1, 'maladies-chroniques'),
(5, 'Soins post-opératoires', 'carePostOp.svg', 'Le suivi après une intervention', 'Accompagnement après une intervention.', 'Des soins infirmiers pour accompagner votre retour à domicile après une intervention chirurgicale.', 'Selon les prescriptions : surveillance, pansements et autres soins nécessaires à la récupération.', 5, 1, 'soins-post-operatoires'),
(6, 'Soins palliatifs', 'carePalia.svg', 'Présence, confort et écoute', 'Écoute, confort et accompagnement.', 'Un accompagnement attentif, centré sur le confort, les besoins et la dignité de la personne.', 'Les soins sont coordonnés avec les professionnels de santé impliqués et les proches selon les souhaits du patient.', 6, 1, 'soins-palliatifs');

-- --------------------------------------------------------

--
-- Structure de la table `care_round`
--

CREATE TABLE `care_round` (
  `id` int NOT NULL,
  `date` date NOT NULL,
  `first_visit_time` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `care_round`
--

INSERT INTO `care_round` (`id`, `date`, `first_visit_time`) VALUES
(1, '2026-12-14', '06:30:00'),
(2, '2026-12-16', '06:00:00');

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
(1, 'Des soins infirmiers de proximité, au service de votre santé', 'Notre cabinet infirmier vous accompagne à domicile ou au cabinet, avec professionnalisme et bienveillance.', 'Nos principaux soins', 'Notre équipe', 'Une prise en charge complète, adaptée à vos besoins, à domicile ou au cabinet.', 'Découvrez les infirmières qui vous accompagnent au quotidien.');

-- --------------------------------------------------------

--
-- Structure de la table `patient`
--

CREATE TABLE `patient` (
  `id` int NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `patient`
--

INSERT INTO `patient` (`id`, `first_name`, `last_name`) VALUES
(2, 'Tim', 'Bard'),
(3, 'Jean', 'Bern'),
(4, 'John', 'Durand'),
(5, 'Johnatan', 'Doe'),
(6, 'Camille', 'Exemple'),
(7, 'Noa', 'Exemple'),
(8, 'Lina', 'Test'),
(9, 'Sacha', 'Test'),
(10, 'Lou', 'Démo');

-- --------------------------------------------------------

--
-- Structure de la table `patient_address`
--

CREATE TABLE `patient_address` (
  `patient_id` int NOT NULL,
  `address_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `patient_address`
--

INSERT INTO `patient_address` (`patient_id`, `address_id`) VALUES
(2, 1),
(2, 2),
(3, 1),
(4, 1),
(4, 3),
(4, 4),
(5, 2),
(6, 5),
(6, 6),
(7, 5),
(8, 6),
(9, 7),
(10, 8);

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
  `username` varchar(180) NOT NULL,
  `roles` json NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `user`
--

INSERT INTO `user` (`id`, `username`, `roles`, `password`) VALUES
(1, 'admin', '[\"ROLE_ADMIN\"]', '$2y$13$FuC0PMiXzm2SdsjQ4AnOVOPGuM7ANX2YS3bpObwLvHKr4ZqEpgoRG');

-- --------------------------------------------------------

--
-- Structure de la table `visit`
--

CREATE TABLE `visit` (
  `id` int NOT NULL,
  `position` int NOT NULL,
  `position_mode` varchar(16) NOT NULL,
  `care_round_id` int NOT NULL,
  `patient_id` int NOT NULL,
  `address_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `visit`
--

INSERT INTO `visit` (`id`, `position`, `position_mode`, `care_round_id`, `patient_id`, `address_id`) VALUES
(2, 1, 'fixed', 1, 3, 1),
(3, 2, 'fixed', 1, 2, 1),
(5, 4, 'flexible', 1, 2, 1),
(6, 5, 'flexible', 1, 4, 3),
(8, 3, 'flexible', 1, 4, 3);

-- --------------------------------------------------------

--
-- Structure de la table `visit_care`
--

CREATE TABLE `visit_care` (
  `planned_duration_minutes` int NOT NULL,
  `visit_id` int NOT NULL,
  `care_id` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `visit_care`
--

INSERT INTO `visit_care` (`planned_duration_minutes`, `visit_id`, `care_id`) VALUES
(10, 6, 5),
(10, 8, 4),
(10, 8, 5);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `address`
--
ALTER TABLE `address`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `care`
--
ALTER TABLE `care`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `care_public`
--
ALTER TABLE `care_public`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `care_round`
--
ALTER TABLE `care_round`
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
-- Index pour la table `patient`
--
ALTER TABLE `patient`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `patient_address`
--
ALTER TABLE `patient_address`
  ADD PRIMARY KEY (`patient_id`,`address_id`),
  ADD KEY `IDX_502D3A6A6B899279` (`patient_id`),
  ADD KEY `IDX_502D3A6AF5B7AF75` (`address_id`);

--
-- Index pour la table `team`
--
ALTER TABLE `team`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UNIQ_IDENTIFIER_USERNAME` (`username`);

--
-- Index pour la table `visit`
--
ALTER TABLE `visit`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_visit_round_position` (`care_round_id`,`position`),
  ADD KEY `IDX_437EE939F0F3F91D` (`care_round_id`),
  ADD KEY `IDX_437EE9396B899279` (`patient_id`),
  ADD KEY `IDX_437EE939F5B7AF75` (`address_id`);

--
-- Index pour la table `visit_care`
--
ALTER TABLE `visit_care`
  ADD PRIMARY KEY (`visit_id`,`care_id`),
  ADD KEY `IDX_BE4B558775FA0FF2` (`visit_id`),
  ADD KEY `IDX_BE4B5587F270FD45` (`care_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `address`
--
ALTER TABLE `address`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `care`
--
ALTER TABLE `care`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `care_public`
--
ALTER TABLE `care_public`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `care_round`
--
ALTER TABLE `care_round`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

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
-- AUTO_INCREMENT pour la table `patient`
--
ALTER TABLE `patient`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `team`
--
ALTER TABLE `team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `user`
--
ALTER TABLE `user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `visit`
--
ALTER TABLE `visit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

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
