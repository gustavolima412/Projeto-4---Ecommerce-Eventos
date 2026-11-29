//Erros de negócio tratados pelo controller.
export class OrderNotFoundError extends Error {
  constructor(id: number) {
    super(`Pedido ${id} não encontrado`);
    this.name = 'OrderNotFoundError';
  }
}
