import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
import { IProductRepository } from './IProductRepository';
import { TYPES } from '../container/types';

//Busca os produtos no banco usando o Prisma.
//@injectable permite que o container crie esta classe.
@injectable()
export class PrismaProductRepository implements IProductRepository {
  private prisma: PrismaClient;

  //@inject recebe o PrismaClient registrado no container.
  constructor(@inject(TYPES.PrismaClient) prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async findById(id: number) {
    return this.prisma.product.findUnique({ where: { id: id } });
  }
}
