import { injectable } from 'inversify';
import { IPaymentMethod } from './IPaymentMethod';
import logger from '../lib/logger';

//@injectable permite que o container crie esta classe.
@injectable()
export class CreditCardPayment implements IPaymentMethod {
  //Identificador usado para localizar esta forma de pagamento.
  name = 'credit_card';

  process(amount: number, details: any): void {
    logger.info(`Processando cartão final ${details.cardNumber.slice(-4)}`);
    //Simula o processamento pelo gateway de pagamento.
    if (details.cvv === '000') throw new Error('Cartão recusado');
  }
}
