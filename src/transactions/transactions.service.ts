import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { QueryTransactionsDto, PaginatedTransactionsResponse } from './dto/query-transactions.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
  ) {}

  async getUserTransactions(
    userId: string,
    queryDto: QueryTransactionsDto,
  ): Promise<PaginatedTransactionsResponse> {
    const { type, status, page = 1, limit = 20 } = queryDto;
    const skip = (page - 1) * limit;

    const whereConditions: any = { userId };

    if (type) {
      whereConditions.type = type;
    }

    if (status) {
      whereConditions.status = status;
    }

    const [transactions, total] = await this.transactionsRepository.findAndCount({
      where: whereConditions,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: transactions,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getTransactionByReference(reference: string): Promise<Transaction | null> {
    return this.transactionsRepository.findOne({
      where: { reference },
      relations: ['user'],
    });
  }

  async createTransaction(
    transactionData: Partial<Transaction>,
  ): Promise<Transaction> {
    const transaction = this.transactionsRepository.create(transactionData);
    return this.transactionsRepository.save(transaction);
  }

  async updateTransactionStatus(
    id: string,
    status: any,
  ): Promise<Transaction | null> {
    await this.transactionsRepository.update(id, { status });
    return this.transactionsRepository.findOne({ where: { id } });
  }
}
