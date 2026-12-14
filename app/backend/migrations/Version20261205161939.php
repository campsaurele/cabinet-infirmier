<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261205161939 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Migrate existing users to the Symfony authentication schema';
    }

    public function isTransactional(): bool
    {
        return false;
    }

    public function up(Schema $schema): void
    {
        $userTable = $schema->getTable('user');

        if ($userTable->hasColumn('username') && $userTable->hasColumn('roles')
            && $userTable->hasColumn('password') && !$userTable->hasColumn('login')) {
            return;
        }

        $this->abortIf(
            (bool) $this->connection->fetchOne(
                'SELECT 1 FROM user WHERE is_active <> 1 OR CHAR_LENGTH(login) > 180 LIMIT 1'
            ),
            'Resolve inactive users or logins longer than 180 characters before migrating users.'
        );
        $this->abortIf(
            (bool) $this->connection->fetchOne(
                'SELECT 1 FROM user GROUP BY login HAVING COUNT(*) > 1 LIMIT 1'
            ),
            'Resolve duplicate logins before adding the unique username index.'
        );

        if (!$userTable->hasColumn('roles')) {
            $this->addSql('ALTER TABLE user ADD roles JSON DEFAULT NULL');
        }

        $this->addSql('UPDATE user SET roles = JSON_ARRAY(`role`)');
        $this->addSql('ALTER TABLE user
            CHANGE login username VARCHAR(180) NOT NULL,
            CHANGE password_hashed password VARCHAR(255) NOT NULL,
            MODIFY roles JSON NOT NULL,
            DROP COLUMN `role`,
            DROP COLUMN is_active,
            ADD UNIQUE INDEX UNIQ_IDENTIFIER_USERNAME (username)');
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException('The legacy user schema stored only one role per user.');
    }
}
