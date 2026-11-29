//Define as operações disponíveis na fila de pedidos.

export interface IOrderQueue {
  //Publica o pedido para processamento posterior.
  publish(order: any): Promise<void>;
}
