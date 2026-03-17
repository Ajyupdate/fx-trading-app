import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import type { RedisClientType } from 'redis';
import { REDIS_CLIENT } from '../redis/redis.module';
import { SUPPORTED_CURRENCIES } from '../common/enums/currency.enum';

export interface FxRateResponse {
  [currency: string]: number;
}

@Injectable()
export class FxService {
  private readonly logger = new Logger(FxService.name);
  private readonly supportedCurrencies = SUPPORTED_CURRENCIES;
  private readonly cacheTTL = 600; // 10 minutes in seconds

  constructor(
    private configService: ConfigService,
    @Inject(REDIS_CLIENT) private redisClient: RedisClientType,
  ) {}

  async getRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
      return 1;
    }

    const cacheKey = `fx_rate:${fromCurrency}`;
    
    try {
      const cachedRates = await this.redisClient.get(cacheKey);
      if (cachedRates) {
        const rates: FxRateResponse = JSON.parse(cachedRates);
        if (rates[toCurrency]) {
          return rates[toCurrency];
        }
      }
    } catch (error) {
      this.logger.warn('Failed to get rates from Redis:', error);
    }

    const freshRates = await this.fetchFreshRates(fromCurrency);
    
    try {
      await this.redisClient.setEx(
        cacheKey,
        this.cacheTTL,
        JSON.stringify(freshRates),
      );
    } catch (error) {
      this.logger.warn('Failed to cache rates to Redis:', error);
    }

    if (!freshRates[toCurrency]) {
      throw new ServiceUnavailableException(
        `FX rate not available for ${fromCurrency} to ${toCurrency}`,
      );
    }

    return freshRates[toCurrency];
  }

  async getAllRates(): Promise<{ [base: string]: FxRateResponse }> {
    const allRates: { [base: string]: FxRateResponse } = {};

    for (const baseCurrency of this.supportedCurrencies) {
      try {
        const cacheKey = `fx_rate:${baseCurrency}`;
        const cachedRates = await this.redisClient.get(cacheKey);
        
        if (cachedRates) {
          allRates[baseCurrency] = JSON.parse(cachedRates);
        } else {
          const freshRates = await this.fetchFreshRates(baseCurrency);
          allRates[baseCurrency] = freshRates;
          
          try {
            await this.redisClient.setEx(
              cacheKey,
              this.cacheTTL,
              JSON.stringify(freshRates),
            );
          } catch (error) {
            this.logger.warn('Failed to cache rates to Redis:', error);
          }
        }
      } catch (error) {
        this.logger.error(`Failed to get rates for ${baseCurrency}:`, error);
        throw new ServiceUnavailableException(
          `FX rates temporarily unavailable for ${baseCurrency}`,
        );
      }
    }

    return allRates;
  }

  private async fetchFreshRates(baseCurrency: string): Promise<FxRateResponse> {
    const apiKey = this.configService.get<string>('FX_API_KEY');
    const baseUrl = this.configService.get<string>('FX_API_BASE_URL');

    if (!apiKey || !baseUrl) {
      throw new ServiceUnavailableException(
        'FX API configuration is missing',
      );
    }

    const url = `${baseUrl}/${apiKey}/latest/${baseCurrency}`;

    try {
      const response = await fetch(url);
     
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.result !== 'success') {
        throw new Error(`FX API error: ${data['error-type'] || 'Unknown error'}`);
      }

      const rates: FxRateResponse = {};
      
      for (const currency of this.supportedCurrencies) {
        if (currency !== baseCurrency && data.conversion_rates[currency]) {
          rates[currency] = data.conversion_rates[currency];
        }
      }

      return rates;
    } catch (error) {
      this.logger.error(`Failed to fetch fresh rates for ${baseCurrency}:`, error);
      
      try {
        const cacheKey = `fx_rate:${baseCurrency}`;
        const cachedRates = await this.redisClient.get(cacheKey);
        if (cachedRates) {
          this.logger.warn(`Using fallback cached rates for ${baseCurrency}`);
          return JSON.parse(cachedRates);
        }
      } catch (cacheError) {
        this.logger.error('Failed to get fallback rates from cache:', cacheError);
      }

      throw new ServiceUnavailableException(
        `FX rates temporarily unavailable for ${baseCurrency}. Please try again later.`,
      );
    }
  }
}
