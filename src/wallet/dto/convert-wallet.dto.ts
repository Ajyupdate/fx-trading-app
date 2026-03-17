import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, Min, MaxLength, IsEnum } from 'class-validator';
import { Currency } from '../../common/enums/currency.enum';

export class ConvertWalletDto {
  @ApiProperty({
    example: Currency.NGN,
    description: 'Source currency to convert from',
    enum: Object.values(Currency),
    maxLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(3)
  @IsEnum(Currency)
  fromCurrency: Currency;

  @ApiProperty({
    example: Currency.USD,
    description: 'Target currency to convert to',
    enum: Object.values(Currency),
    maxLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(3)
  @IsEnum(Currency)
  toCurrency: Currency;

  @ApiProperty({
    example: 50000,
    description: 'Amount to convert (must be greater than 0)',
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  amount: number;
}
