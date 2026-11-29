import 'reflect-metadata'; // tem que ser o primeiro import, o Inversify depende dele
import 'dotenv/config';
import { createClient } from 'redis';
import { container } from './container/container';
import { TYPES } from './container/types';
import { NotificationService } from './services/NotificationService';
import { ORDER_QUEUE_KEY } from './queues/constants';
import logger from './lib/logger';

//Lê os pedidos da fila e solicita o envio dos e-mails de confirmação.
//Obtém o NotificationService pelo container.
const notificationService = container.get<NotificationService>(TYPES.NotificationService);

//O worker usa uma conexão Redis própria porque o BRPOP aguarda novos pedidos.
const redis = createClient({ url: process.env.REDIS_URL });
redis.on('error', (err) => logger.error(`Erro no Redis: ${err.message}`));

async function main() {
  await redis.connect();
  logger.info(`Worker pronto. Esperando pedidos na fila "${ORDER_QUEUE_KEY}"...`);

  while (true) {
    //Aguarda um pedido na fila sem limite de tempo.
    const item = await redis.brPop(ORDER_QUEUE_KEY, 0);
    if (!item) continue;

    try {
      const order = JSON.parse(item.element);
      logger.info(`Pedido #${order.id} recebido do cliente ${order.customer}`);

      await notificationService.orderConfirmed(order.customer, order.id, order.total, order.items);
      logger.info(`Pedido #${order.id} processado: e-mail enviado`);
    } catch (error: any) {
      //Registra o erro e continua processando a fila.
      logger.error(`Falha ao enviar e-mail: ${error.message}`);
    }
  }
}

main();
