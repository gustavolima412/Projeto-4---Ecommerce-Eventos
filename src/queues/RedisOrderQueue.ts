import { injectable } from 'inversify';
import { createClient } from 'redis';
import { IOrderQueue } from './IOrderQueue';
import { ORDER_QUEUE_KEY } from './constants';
import logger from '../lib/logger';

//Implementa a fila de pedidos usando uma lista do Redis.
//A API adiciona pedidos com LPUSH e o worker os retira com BRPOP.
@injectable()
export class RedisOrderQueue implements IOrderQueue {
  private client = createClient({ url: process.env.REDIS_URL });

  constructor() {
    //Trata erros de conexão com o Redis.
    this.client.on('error', (err) => logger.error(`Erro no Redis: ${err.message}`));
  }

  async publish(order: any): Promise<void> {
    //Conecta ao Redis no primeiro uso.
    if (!this.client.isOpen) {
      await this.client.connect();
    }

    //Converte o pedido para JSON antes de adicioná-lo à fila.
    await this.client.lPush(ORDER_QUEUE_KEY, JSON.stringify(order));
    logger.info(`Pedido #${order.id} publicado na fila`);
  }
}
