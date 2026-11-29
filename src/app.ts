import express from 'express';
import { container } from './container/container';
import { TYPES } from './container/types';
import { OrderController } from './controllers/OrderController';

//Obtém o controller pelo container.
const orderController = container.get<OrderController>(TYPES.OrderController);

const app = express();
app.use(express.json());

//Encaminha a requisição para o método correspondente do controller.

app.post('/orders', function (req, res) {
  orderController.processOrder(req, res);
});

//Consulta um pedido pelo identificador.
app.get('/orders/:id', function (req, res) {
  orderController.getOrder(req, res);
});

export default app;
