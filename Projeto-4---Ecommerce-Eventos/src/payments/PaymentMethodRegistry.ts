import { injectable, multiInject } from 'inversify';
import { IPaymentMethod } from './IPaymentMethod';
import { TYPES } from '../container/types';

//Localiza a forma de pagamento solicitada.


@injectable()
export class PaymentMethodRegistry {
  private methods: IPaymentMethod[];

  //@multiInject recebe todas as formas de pagamento registradas.

  constructor(@multiInject(TYPES.PaymentMethod) methods: IPaymentMethod[]) {
    this.methods = methods;
  }

  get(name: string): IPaymentMethod {
    for (const method of this.methods) {
      if (method.name === name) {
        return method;
      }
    }
    throw new Error('Método de pagamento não suportado');
  }
}
