//Define o formato dos pedidos retornados pelos repositórios.
export interface Order {
  id: number;
  customer: string;
  items: any[];
  total: number;
  status: string;
}
