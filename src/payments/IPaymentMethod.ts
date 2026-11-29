export interface IPaymentMethod {
  //Identifica a forma de pagamento.

  name: string;
  process(amount: number, details: any): void;
}
