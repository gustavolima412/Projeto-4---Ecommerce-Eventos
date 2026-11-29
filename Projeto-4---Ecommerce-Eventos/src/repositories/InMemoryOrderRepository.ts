import { injectable } from 'inversify';
import { IOrderRepository } from './IOrderRepository';
import { Order } from '../domain/Order';

//Armazena os pedidos em memória durante a execução da aplicação.
@injectable()
export class InMemoryOrderRepository implements IOrderRepository {
  private orders: Order[] = [];

  async save(order: any) {
    //Gera o identificador com base na quantidade de pedidos armazenados.
    const savedOrder: Order = {
      id: this.orders.length + 1,
      customer: order.customer,
      items: order.items,
      total: order.total,
      status: order.status,
    };
    this.orders.push(savedOrder);
    return savedOrder;
  }

  //Procura um pedido pelo identificador.
  async findById(id: number): Promise<Order | null> {
    return this.orders.find((order) => order.id === id) ?? null;
  }
}
