//Identificadores usados para registrar e localizar as dependências.

export const TYPES = {
  PrismaClient: Symbol('PrismaClient'),
  ProductRepository: Symbol('ProductRepository'),
  OrderRepository: Symbol('OrderRepository'),
  MailProvider: Symbol('MailProvider'),
  OrderQueue: Symbol('OrderQueue'),
  PaymentMethod: Symbol('PaymentMethod'),
  PaymentMethodRegistry: Symbol('PaymentMethodRegistry'),
  NotificationService: Symbol('NotificationService'),
  OrderService: Symbol('OrderService'),
  OrderController: Symbol('OrderController'),
};
