import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class InitialCreate1647480000001 implements MigrationInterface {
  name = 'InitialCreate1647480000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'isVerified',
            type: 'boolean',
            default: false,
          },
          {
            name: 'otp',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'otpExpiresAt',
            type: 'datetime',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'wallet_balances',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'user_id',
            type: 'varchar',
            length: '36',
          },
          {
            name: 'currency',
            type: 'varchar',
            length: '3',
          },
          {
            name: 'balance',
            type: 'decimal',
            precision: 18,
            scale: 6,
            default: 0,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'wallet_balances',
      new TableIndex({
        name: 'IDX_wallet_balances_user_currency',
        columnNames: ['user_id', 'currency'],
        isUnique: true,
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'transactions',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'user_id',
            type: 'varchar',
            length: '36',
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['FUNDING', 'CONVERSION', 'TRADE'],
          },
          {
            name: 'from_currency',
            type: 'varchar',
            length: '3',
            isNullable: true,
          },
          {
            name: 'to_currency',
            type: 'varchar',
            length: '3',
            isNullable: true,
          },
          {
            name: 'from_amount',
            type: 'decimal',
            precision: 18,
            scale: 6,
            isNullable: true,
          },
          {
            name: 'to_amount',
            type: 'decimal',
            precision: 18,
            scale: 6,
            isNullable: true,
          },
          {
            name: 'rate',
            type: 'decimal',
            precision: 18,
            scale: 6,
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['PENDING', 'SUCCESS', 'FAILED'],
            default: "'PENDING'",
          },
          {
            name: 'reference',
            type: 'varchar',
            length: '36',
            isUnique: true,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'transactions',
      new TableIndex({
        name: 'IDX_transactions_user_id',
        columnNames: ['user_id'],
      }),
    );

    // Add foreign key constraints
    await queryRunner.createForeignKey(
      'wallet_balances',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'transactions',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('transactions');
    await queryRunner.dropTable('wallet_balances');
    await queryRunner.dropTable('users');
  }
}
