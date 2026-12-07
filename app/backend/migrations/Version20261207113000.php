<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261207113000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the care catalogue and planned visit cares.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE care (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(255) NOT NULL, default_duration_minutes INT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE visit_care (planned_duration_minutes INT NOT NULL, visit_id INT NOT NULL, care_id INT NOT NULL, INDEX IDX_BE4B558775FA0FF2 (visit_id), INDEX IDX_BE4B5587F270FD45 (care_id), PRIMARY KEY (visit_id, care_id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE visit_care ADD CONSTRAINT FK_BE4B558775FA0FF2 FOREIGN KEY (visit_id) REFERENCES visit (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE visit_care ADD CONSTRAINT FK_BE4B5587F270FD45 FOREIGN KEY (care_id) REFERENCES care (id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE visit_care');
        $this->addSql('DROP TABLE care');
    }
}
