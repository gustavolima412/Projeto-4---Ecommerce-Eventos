import { Order } from '../domain/Order';

//Define as operações para salvar e buscar pedidos.
export interface IOrderRepository {
  save(order: any): Promise<any>;
  //Retorna null quando o pedido não é encontrado.
  findById(id: number): Promise<Order | null>;
}
