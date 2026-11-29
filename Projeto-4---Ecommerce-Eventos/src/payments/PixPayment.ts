import { injectable } from 'inversify';
import { IPaymentMethod } from './IPaymentMethod';
import logger from '../lib/logger';

//@injectable permite que o container crie esta classe.
@injectable()
export class PixPayment implements IPaymentMethod {
  //Identificador usado para localizar esta forma de pagamento.
  name = 'pix';

  process(amount: number, details: any): void {
    logger.info('Processando Pix...');
  }
}
