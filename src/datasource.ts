import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from './users/entities/user.entity';
import { WalletBalance } from './wallet/entities/wallet-balance.entity';
import { Transaction } from './transactions/entities/transaction.entity';

// Load environment variables
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '3306'),
  username: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || '',
  database: process.env.DATABASE_NAME || 'fx_trading_app',
  entities: [User, WalletBalance, Transaction],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: true,
});
