import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, Min, MaxLength, IsEnum } from 'class-validator';
import { Currency } from '../../common/enums/currency.enum';

export class FundWalletDto {
  @ApiProperty({
    example: Currency.NGN,
    description: 'Currency to fund (3-letter currency code)',
    enum: Object.values(Currency),
    maxLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(3)
  @IsEnum(Currency)
  currency: Currency;

  @ApiProperty({
    example: 100000,
    description: 'Amount to fund (must be greater than 100)',
    minimum: 100,
  })
  @IsNumber()
  @Min(100)
  amount: number;
}
