import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';

export class CardDto {
  @IsString()
  @Matches(/^\d{13,19}$/, { message: 'card number must be 13-19 digits' })
  number!: string;

  @IsString()
  @Matches(/^\d{3,4}$/, { message: 'cvc must be 3 or 4 digits' })
  cvc!: string;

  @IsString()
  @Matches(/^(0[1-9]|1[0-2])$/, { message: 'expMonth must be 01-12' })
  expMonth!: string;

  @IsString()
  @Matches(/^\d{2}$/, { message: 'expYear must be 2 digits' })
  expYear!: string;

  @IsString()
  @IsNotEmpty()
  holderName!: string;
}

export class TransactionItemDto {
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CreateTransactionDto {
  @ValidateNested({ each: true })
  @Type(() => TransactionItemDto)
  @ArrayMinSize(1)
  items!: TransactionItemDto[];

  @IsEmail()
  customerEmail!: string;

  @ValidateNested()
  @Type(() => CardDto)
  card!: CardDto;
}
