import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FxService, FxRateResponse } from './fx.service';

@ApiTags('fx')
@Controller('fx')
export class FxController {
  constructor(private readonly fxService: FxService) {}

  @Get('rates')
  @ApiOperation({ summary: 'Get current FX rates for all supported currencies' })
  @ApiResponse({
    status: 200,
    description: 'FX rates retrieved successfully',
    schema: {
      type: 'object',
      example: {
        NGN: {
          USD: 0.00067,
          EUR: 0.00061,
          GBP: 0.00053,
          CAD: 0.00091,
          JPY: 0.098,
        },
        USD: {
          NGN: 1492.5,
          EUR: 0.91,
          GBP: 0.79,
          CAD: 1.36,
          JPY: 146.8,
        },
      },
    },
  })
  @ApiResponse({ status: 503, description: 'FX rates temporarily unavailable' })
  async getRates(): Promise<{ [base: string]: FxRateResponse }> {
    return this.fxService.getAllRates();
  }
}
