import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
import { IOrderRepository } from './IOrderRepository';
import { Order } from '../domain/Order';
import { TYPES } from '../container/types';

//O identificador do pedido utiliza o tipo Int no PostgreSQL.
const MAX_INT = 2147483647;

//Salva os pedidos no PostgreSQL usando o Prisma.
@injectable()
export class PrismaOrderRepository implements IOrderRepository {
  private prisma: PrismaClient;

  //@inject recebe o PrismaClient registrado no container.
  constructor(@inject(TYPES.PrismaClient) prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async save(order: any) {
    return this.prisma.order.create({
      data: {
        customer: order.customer,
        items: JSON.stringify(order.items), 
        total: order.total,
        status: order.status,
      },
    });
  }

  //Busca o pedido pelo identificador. Os itens são armazenados como JSON.
  //Converte os itens para array para manter o mesmo formato do repositório em memória.
  async findById(id: number): Promise<Order | null> {
    //Verifica se o identificador está dentro do limite do tipo Int.
    if (id > MAX_INT) return null;

    const row = await this.prisma.order.findUnique({ where: { id } });
    if (!row) return null;

    return {
      id: row.id,
      customer: row.customer,
      items: JSON.parse(row.items),
      total: row.total,
      status: row.status,
    };
  }
}
