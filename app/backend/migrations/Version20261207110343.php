<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261207110343 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE visit (id INT AUTO_INCREMENT NOT NULL, position INT NOT NULL, position_mode VARCHAR(16) NOT NULL, care_round_id INT NOT NULL, patient_id INT NOT NULL, address_id INT NOT NULL, UNIQUE INDEX uniq_visit_round_position (care_round_id, position), INDEX IDX_437EE939F0F3F91D (care_round_id), INDEX IDX_437EE9396B899279 (patient_id), INDEX IDX_437EE939F5B7AF75 (address_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE visit ADD CONSTRAINT FK_437EE939F0F3F91D FOREIGN KEY (care_round_id) REFERENCES care_round (id)');
        $this->addSql('ALTER TABLE visit ADD CONSTRAINT FK_437EE9396B899279 FOREIGN KEY (patient_id) REFERENCES patient (id)');
        $this->addSql('ALTER TABLE visit ADD CONSTRAINT FK_437EE939F5B7AF75 FOREIGN KEY (address_id) REFERENCES address (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE visit DROP FOREIGN KEY FK_437EE939F0F3F91D');
        $this->addSql('ALTER TABLE visit DROP FOREIGN KEY FK_437EE9396B899279');
        $this->addSql('ALTER TABLE visit DROP FOREIGN KEY FK_437EE939F5B7AF75');
        $this->addSql('DROP TABLE visit');
    }
}
