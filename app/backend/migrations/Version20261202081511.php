<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261202081511 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
    UPDATE care_public
    SET slug = CASE title
        WHEN 'Soins courants' THEN 'soins-courants'
        WHEN 'Prises de sang' THEN 'prises-de-sang'
        WHEN 'Pansements complexes' THEN 'pansements-complexes'
        WHEN 'Maladies chroniques' THEN 'maladies-chroniques'
        WHEN 'Soins post-opératoires' THEN 'soins-post-operatoires'
        WHEN 'Soins palliatifs' THEN 'soins-palliatifs'
    END
    WHERE slug IS NULL
    SQL);
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE care_public CHANGE slug slug VARCHAR(190) NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE care_public CHANGE slug slug VARCHAR(190) DEFAULT NULL');
    }
}
