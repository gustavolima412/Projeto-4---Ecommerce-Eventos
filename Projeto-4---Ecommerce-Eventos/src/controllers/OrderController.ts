import { injectable, inject } from 'inversify';
import { Request, Response } from 'express';
import { OrderService } from '../services/OrderService';
import { OrderNotFoundError } from '../domain/errors';
import { TYPES } from '../container/types';
import logger from '../lib/logger';

//cuida só do HTTP: recebe a requisição, chama o OrderService e devolve a resposta
//projeto 2 (parte 2): @injectable deixa o container criar esta classe
@injectable()
export class OrderController {
  private orderService: OrderService;

  //projeto 2 (parte 2): o @inject pede o OrderService ao container.
  //antes, as peças eram montadas com new no topo deste arquivo
  constructor(@inject(TYPES.OrderService) orderService: OrderService) {
    this.orderService = orderService;
  }

  async processOrder(req: Request, res: Response) {
    try {
      const result = await this.orderService.createOrder(req.body);

      return res.json({
        message: 'Pedido processado com sucesso',
        orderId: result.orderId,
        total: result.total, // projeto 2: total devolvido para conferir os valores
      });
    } catch (error: any) {
      logger.error(`Erro ao processar pedido: ${error.message}`);
      return res.status(400).json({ error: error.message });
    }
  }

  //projeto 3: GET /orders/:id. Só HTTP: lê o id, chama o service e devolve 200, 400 ou 404
  async getOrder(req: Request, res: Response) {
    const rawId = String(req.params.id);

    if (!/^\d+$/.test(rawId)) {
      return res.status(400).json({ error: 'id inválido' });
    }

    try {
      const order = await this.orderService.getOrderById(Number(rawId));
      return res.json(order);
    } catch (error: any) {
      if (error instanceof OrderNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      logger.error(`Erro ao buscar pedido: ${error.message}`);
      return res.status(500).json({ error: 'Erro interno' });
    }
  }
}
