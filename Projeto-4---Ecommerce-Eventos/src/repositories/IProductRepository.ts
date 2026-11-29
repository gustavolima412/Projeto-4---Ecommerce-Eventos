//Define a operação de busca de produtos.
export interface IProductRepository {
  findById(id: number): Promise<any>;
}
