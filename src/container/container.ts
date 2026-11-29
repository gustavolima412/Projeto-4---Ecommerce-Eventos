//Aqui são registradas as dependências e escolhido o modo de execução.

import { Container } from 'inversify';
import { PrismaClient } from '@prisma/client';
import logger from '../lib/logger';
import { TYPES } from './types';

import { OrderController } from '../controllers/OrderController';
import { OrderService } from '../services/OrderService';
import { NotificationService } from '../services/NotificationService';

import { IProductRepository } from '../repositories/IProductRepository';
import { IOrderRepository } from '../repositories/IOrderRepository';
import { PrismaProductRepository } from '../repositories/PrismaProductRepository';
import { PrismaOrderRepository } from '../repositories/PrismaOrderRepository';
import { InMemoryOrderRepository } from '../repositories/InMemoryOrderRepository';

import { IOrderQueue } from '../queues/IOrderQueue';
import { RedisOrderQueue } from '../queues/RedisOrderQueue';

import { IMailProvider } from '../providers/IMailProvider';
import { EtherealMailProvider } from '../providers/EtherealMailProvider';
import { ConsoleMailProvider } from '../providers/ConsoleMailProvider';

import { IPaymentMethod } from '../payments/IPaymentMethod';
import { PaymentMethodRegistry } from '../payments/PaymentMethodRegistry';
import { CreditCardPayment } from '../payments/CreditCardPayment';
import { DebitCardPayment } from '../payments/DebitCardPayment';
import { PixPayment } from '../payments/PixPayment';

const container = new Container();

//Lê o modo de execução definido no .env. Se não houver valor, usa dev.

const appEnv = process.env.APP_ENV || 'dev';

//Dependências utilizadas nos dois modos:

//Compartilha a mesma instância do PrismaClient entre os repositórios.
container.bind(TYPES.PrismaClient).toConstantValue(new PrismaClient());

//Mantém uma única instância do repositório de produtos.
container.bind<IProductRepository>(TYPES.ProductRepository).to(PrismaProductRepository).inSingletonScope();

//Registra as formas de pagamento com o mesmo identificador.
//O PaymentMethodRegistry recebe todas as formas registradas.
container.bind<IPaymentMethod>(TYPES.PaymentMethod).to(CreditCardPayment);
container.bind<IPaymentMethod>(TYPES.PaymentMethod).to(DebitCardPayment);
container.bind<IPaymentMethod>(TYPES.PaymentMethod).to(PixPayment);
container.bind(TYPES.PaymentMethodRegistry).to(PaymentMethodRegistry);

//A API publica os pedidos e o worker consulta a mesma fila.
container.bind<IOrderQueue>(TYPES.OrderQueue).to(RedisOrderQueue).inSingletonScope();

container.bind(TYPES.NotificationService).to(NotificationService);
container.bind(TYPES.OrderService).to(OrderService);
container.bind(TYPES.OrderController).to(OrderController);

//Dependências específicas de cada modo:

if (appEnv === 'dev') {
  //Configuração do modo dev.
  container.bind<IMailProvider>(TYPES.MailProvider).to(EtherealMailProvider).inSingletonScope();
  container.bind<IOrderRepository>(TYPES.OrderRepository).to(PrismaOrderRepository).inSingletonScope();
} else if (appEnv === 'test') {
  //Configuração do modo test.
  //Mantém os pedidos no mesmo array durante a execução dos testes.
  container.bind<IMailProvider>(TYPES.MailProvider).to(ConsoleMailProvider).inSingletonScope();
  container.bind<IOrderRepository>(TYPES.OrderRepository).to(InMemoryOrderRepository).inSingletonScope();
} else {
  //Não permite iniciar com um modo diferente dos previstos.
  throw new Error(`APP_ENV inválido: "${appEnv}". Use "dev" ou "test".`);
}

logger.info(`Modo de execução: ${appEnv}`);

export { container };
