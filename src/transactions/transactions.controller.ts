import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { QueryTransactionsDto, PaginatedTransactionsResponse } from './dto/query-transactions.dto';
import { Transaction } from './entities/transaction.entity';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TransactionsValidationPipe } from './validation/transactions-validation.pipe';
import { queryTransactionsSchema } from './validation/schemas';

interface AuthenticatedRequest extends Request {
  user: { sub: string; email: string };
}

@ApiTags('transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions for authenticated user with pagination' })
  @ApiQuery({ name: 'type', required: false, enum: ['FUNDING', 'CONVERSION', 'TRADE'] })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING', 'SUCCESS', 'FAILED'] })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20, max: 100)' })
  @ApiResponse({
    status: 200,
    description: 'Transactions retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: { type: 'array', items: { $ref: '#/components/schemas/Transaction' } },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactions(
    @Request() req: AuthenticatedRequest,
    @Query(new TransactionsValidationPipe(queryTransactionsSchema)) queryDto: QueryTransactionsDto,
  ): Promise<PaginatedTransactionsResponse> {
    return this.transactionsService.getUserTransactions(req.user.sub, queryDto);
  }

  @Get(':reference')
  @ApiOperation({ summary: 'Get transaction by reference' })
  @ApiResponse({
    status: 200,
    description: 'Transaction retrieved successfully',
    type: Transaction,
  })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactionByReference(
    @Param('reference', ParseUUIDPipe) reference: string,
  ): Promise<Transaction | null> {
    return this.transactionsService.getTransactionByReference(reference);
  }
}
