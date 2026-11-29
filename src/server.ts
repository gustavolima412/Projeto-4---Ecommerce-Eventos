import 'reflect-metadata'; //@reflect-metadata precisa ser carregado antes do Inversify.
//Carrega as variáveis definidas no arquivo .env.
import 'dotenv/config';
import app from './app';

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server rodando em http://localhost:${PORT}`);
});