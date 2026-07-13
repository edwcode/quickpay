import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { PAYMENT_GATEWAY } from './domain/payment-gateway.port';
import { CardPaymentGateway } from './infrastructure/card-payment.gateway';

@Module({
  imports: [HttpModule.register({ timeout: 15000 })],
  providers: [{ provide: PAYMENT_GATEWAY, useClass: CardPaymentGateway }],
  exports: [PAYMENT_GATEWAY],
})
export class PaymentsModule {}
