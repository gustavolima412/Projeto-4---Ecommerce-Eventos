import { injectable, inject } from 'inversify';
import { IProductRepository } from '../repositories/IProductRepository';
import { IOrderRepository } from '../repositories/IOrderRepository';
import { PaymentMethodRegistry } from '../payments/PaymentMethodRegistry';
import { IOrderQueue } from '../queues/IOrderQueue';
import { ProductFactory } from '../domain/ProductFactory';
import { OrderNotFoundError } from '../domain/errors';
import { Order } from '../domain/Order';
import { TYPES } from '../container/types';
import logger from '../lib/logger';

//Responsável pelo fluxo de criação do pedido.
//@injectable permite que o container crie esta classe.
@injectable()
export class OrderService {
  private productRepository: IProductRepository;
  private orderRepository: IOrderRepository;
  private paymentMethods: PaymentMethodRegistry;
  private orderQueue: IOrderQueue;

  //@inject recebe as dependências registradas no container.
  //O serviço depende das interfaces, sem conhecer as implementações.
  constructor(
    @inject(TYPES.ProductRepository) productRepository: IProductRepository,
    @inject(TYPES.OrderRepository) orderRepository: IOrderRepository,
    @inject(TYPES.PaymentMethodRegistry) paymentMethods: PaymentMethodRegistry,
    @inject(TYPES.OrderQueue) orderQueue: IOrderQueue
  ) {
    this.productRepository = productRepository;
    this.orderRepository = orderRepository;
    this.paymentMethods = paymentMethods;
    this.orderQueue = orderQueue;
  }

  async createOrder(data: any) {
    const { customer, items, paymentMethod, paymentDetails } = data;

    //1. VALIDAÇÃO
    if (!items || items.length === 0) {
      logger.error('Tentativa de pedido sem itens');
      throw new Error('Carrinho vazio');
    }

    //2. CÁLCULO DO TOTAL (preço + frete de cada produto)
    let totalAmount = 0;
    let productsDetails = [];

    for (const item of items) {
      //Busca os dados do produto pelo identificador.
      const productData = await this.productRepository.findById(item.productId);

      if (!productData) {
        throw new Error(`Produto ${item.productId} não encontrado`);
      }

      const product = ProductFactory.createProduct(productData);
      totalAmount += product.price * item.quantity;
      totalAmount += product.calculateFreight();

      productsDetails.push({ ...productData, quantity: item.quantity });
    }

    //3. PAGAMENTO
    //Busca a forma de pagamento informada.
    const payment = this.paymentMethods.get(paymentMethod);
    payment.process(totalAmount, paymentDetails);

    //4. SALVAR NO BANCO
    const order = await this.orderRepository.save({
      customer: customer,
      items: productsDetails,
      total: totalAmount,
      status: 'confirmed',
    });

    //5. FILA
    //Publica os dados do pedido para o worker enviar o e-mail.
    //A resposta da API não depende do envio do e-mail.
    await this.orderQueue.publish({
      id: order.id,
      customer: order.customer,
      total: totalAmount,
      items: productsDetails,
    });

    return { orderId: order.id, total: totalAmount };
  }

  //Busca um pedido pelo identificador.
  async getOrderById(id: number): Promise<Order> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }
}
