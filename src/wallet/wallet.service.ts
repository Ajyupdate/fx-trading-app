import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { WalletBalance } from './entities/wallet-balance.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { TransactionType, TransactionStatus } from '../transactions/entities/transaction.entity';
import { FxService } from '../fx/fx.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ConvertWalletDto } from './dto/convert-wallet.dto';
import { TradeWalletDto } from './dto/trade-wallet.dto';
import { User } from '../users/entities/user.entity';
import { v4 as uuidv4 } from 'uuid';
import { Currency } from '../common/enums/currency.enum';

export interface ConversionResult {
  fromCurrency: string;
  toCurrency: string;
  fromAmount: number;
  toAmount: number;
  rate: number;
}

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(WalletBalance)
    private walletBalanceRepository: Repository<WalletBalance>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    private fxService: FxService,
    private dataSource: DataSource,
  ) {}

  async getWalletBalances(userId: string, currency?: Currency): Promise<WalletBalance[]> {
    const whereClause: any = { userId };
    
    if (currency) {
      whereClause.currency = currency;
    }
    
    return this.walletBalanceRepository.find({
      where: whereClause,
      order: { currency: 'ASC' },
    });
  }

  async fundWallet(
    userId: string,
    fundWalletDto: FundWalletDto,
  ): Promise<WalletBalance[]> {
    const { currency, amount } = fundWalletDto;
    const reference = uuidv4();

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const walletBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency },
        lock: { mode: 'pessimistic_write' },
      });

      let updatedBalance: WalletBalance;

      if (walletBalance) {
        walletBalance.balance = Number(walletBalance.balance) + amount;
        updatedBalance = await queryRunner.manager.save(walletBalance);
      } else {
       
        const newBalance = queryRunner.manager.create(WalletBalance, {
          user: { id: userId } as User,
          currency,
          balance: amount,
        });
        updatedBalance = await queryRunner.manager.save(newBalance);
      }

      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.FUNDING,
        fromCurrency: currency,
        toCurrency: currency,
        fromAmount: amount,
        toAmount: amount,
        rate: 1,
        status: TransactionStatus.SUCCESS,
        reference,
      });

      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return this.getWalletBalances(userId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async convertCurrency(
    userId: string,
    convertWalletDto: ConvertWalletDto,
  ): Promise<ConversionResult> {
    const { fromCurrency, toCurrency, amount } = convertWalletDto;

    if (fromCurrency === toCurrency) {
      throw new BadRequestException('Cannot convert to the same currency');
    }

    const rate = await this.fxService.getRate(fromCurrency, toCurrency);
    const toAmount = amount * rate;
    const reference = uuidv4();

 

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const fromBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: fromCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (!fromBalance) {
        throw new NotFoundException(`No wallet balance found for ${fromCurrency}`);
      }

      if (Number(fromBalance.balance) < amount) {
        throw new BadRequestException(
          `Insufficient balance in ${fromCurrency}. Available: ${fromBalance.balance}, Required: ${amount}`,
        );
      }

      fromBalance.balance = Number(fromBalance.balance) - amount;
      await queryRunner.manager.save(fromBalance);

      const toBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: toCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (toBalance) {
        toBalance.balance = Number(toBalance.balance) + toAmount;
        await queryRunner.manager.save(toBalance);
      } else {
        const newBalance = queryRunner.manager.create(WalletBalance, {
          userId,
          currency: toCurrency,
          balance: toAmount,
        });
        await queryRunner.manager.save(newBalance);
      }

      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.CONVERSION,
        fromCurrency,
        toCurrency,
        fromAmount: amount,
        toAmount,
        rate,
        status: TransactionStatus.SUCCESS,
        reference,
      });

      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return {
        fromCurrency,
        toCurrency,
        fromAmount: amount,
        toAmount,
        rate,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async tradeCurrency(
    userId: string,
    tradeWalletDto: TradeWalletDto,
  ): Promise<ConversionResult> {
    const { fromCurrency, toCurrency, amount } = tradeWalletDto;

    if (fromCurrency !== 'NGN' && toCurrency !== 'NGN') {
      throw new BadRequestException(
        'At least one side of the trade must be NGN (NGN → X or X → NGN)',
      );
    }

    if (fromCurrency === toCurrency) {
      throw new BadRequestException('Cannot trade to the same currency');
    }

    const rate = await this.fxService.getRate(fromCurrency, toCurrency);
    const toAmount = amount * rate;
    const reference = uuidv4();

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const fromBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: fromCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (!fromBalance) {
        throw new NotFoundException(`No wallet balance found for ${fromCurrency}`);
      }

      if (Number(fromBalance.balance) < amount) {
        throw new BadRequestException(
          `Insufficient balance in ${fromCurrency}. Available: ${fromBalance.balance}, Required: ${amount}`,
        );
      }

      fromBalance.balance = Number(fromBalance.balance) - amount;
      await queryRunner.manager.save(fromBalance);

      const toBalance = await queryRunner.manager.findOne(WalletBalance, {
        where: { userId, currency: toCurrency },
        lock: { mode: 'pessimistic_write' },
      });

      if (toBalance) {
        toBalance.balance = Number(toBalance.balance) + toAmount;
        await queryRunner.manager.save(toBalance);
      } else {
        const newBalance = queryRunner.manager.create(WalletBalance, {
          userId,
          currency: toCurrency,
          balance: toAmount,
        });
        await queryRunner.manager.save(newBalance);
      }

      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        type: TransactionType.TRADE,
        fromCurrency,
        toCurrency,
        fromAmount: amount,
        toAmount,
        rate,
        status: TransactionStatus.SUCCESS,
        reference,
      });

      await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      return {
        fromCurrency,
        toCurrency,
        fromAmount: amount,
        toAmount,
        rate,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
