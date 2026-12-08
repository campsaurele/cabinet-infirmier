<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261208160000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Replace care round dates with recurring round names, preserving manually renamed columns.';
    }

    public function up(Schema $schema): void
    {
        $table = $schema->getTable('care_round');
        // La base locale peut déjà avoir été renommée manuellement : ne pas écraser ses noms.
        if ($table->hasColumn('name') && !$table->hasColumn('date')) {
            return;
        }

        $this->abortIf($table->hasColumn('name') || !$table->hasColumn('date'), 'Schéma care_round inattendu.');
        $this->addSql('ALTER TABLE care_round CHANGE date name TEXT NOT NULL');
        $this->addSql("UPDATE care_round SET name = CONCAT('Tournée du ', name)");
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException('Les noms libres ne permettent pas de retrouver les dates initiales.');
    }
}
