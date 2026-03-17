import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { WalletService, ConversionResult } from './wallet.service';
import { WalletBalance } from './entities/wallet-balance.entity';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ConvertWalletDto } from './dto/convert-wallet.dto';
import { TradeWalletDto } from './dto/trade-wallet.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WalletValidationPipe } from './validation/wallet-validation.pipe';
import { fundWalletSchema, convertWalletSchema, tradeWalletSchema } from './validation/schemas';
import { Currency, SUPPORTED_CURRENCIES } from '../common/enums/currency.enum';

interface AuthenticatedRequest extends Request {
  user: { sub: string; userId: string; email: string };
}

@ApiTags('wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get all wallet balances for authenticated user' })
  @ApiQuery({
    name: 'currency',
    required: false,
    description: 'Filter by specific currency code',
    enum: SUPPORTED_CURRENCIES,
    schema: { type: 'string', enum: SUPPORTED_CURRENCIES },
  })
  @ApiResponse({
    status: 200,
    description: 'Wallet balances retrieved successfully',
    type: [WalletBalance],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWallet(
    @Request() req: AuthenticatedRequest,
    @Query('currency') currency?: Currency,
  ): Promise<WalletBalance[]> {
    return this.walletService.getWalletBalances(req.user.userId, currency);
  }

  @Post('fund')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Fund wallet with specified currency and amount' })
  @ApiResponse({
    status: 200,
    description: 'Wallet funded successfully',
    type: [WalletBalance],
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async fundWallet(
    @Request() req: AuthenticatedRequest,
    @Body(new WalletValidationPipe(fundWalletSchema)) fundWalletDto: FundWalletDto,
  ): Promise<WalletBalance[]> {
 
    return this.walletService.fundWallet(req.user.userId, fundWalletDto);
  }

  @Post('convert')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Convert between currencies' })
  @ApiResponse({
    status: 200,
    description: 'Currency converted successfully',
    schema: {
      type: 'object',
      properties: {
        fromCurrency: { type: 'string' },
        toCurrency: { type: 'string' },
        fromAmount: { type: 'number' },
        toAmount: { type: 'number' },
        rate: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Insufficient balance or bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Wallet balance not found' })
  async convertCurrency(
    @Request() req: AuthenticatedRequest,
    @Body(new WalletValidationPipe(convertWalletSchema)) convertWalletDto: ConvertWalletDto,
  ): Promise<ConversionResult> {
    return this.walletService.convertCurrency(req.user.userId, convertWalletDto);
  }

  @Post('trade')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Trade currencies (at least one side must be NGN)' })
  @ApiResponse({
    status: 200,
    description: 'Trade executed successfully',
    schema: {
      type: 'object',
      properties: {
        fromCurrency: { type: 'string' },
        toCurrency: { type: 'string' },
        fromAmount: { type: 'number' },
        toAmount: { type: 'number' },
        rate: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Insufficient balance or invalid trade' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Wallet balance not found' })
  async tradeCurrency(
    @Request() req: AuthenticatedRequest,
    @Body(new WalletValidationPipe(tradeWalletSchema)) tradeWalletDto: TradeWalletDto,
  ): Promise<ConversionResult> {
    return this.walletService.tradeCurrency(req.user.userId, tradeWalletDto);
  }
}
