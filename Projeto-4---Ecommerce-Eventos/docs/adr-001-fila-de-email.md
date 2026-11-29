# ADR 001: Fila de e-mail com lista do Redis (LPUSH / BRPOP)

## Contexto

Até o Projeto 3, o `OrderService` chamava o `NotificationService` dentro do `POST /orders`. Isso trazia dois problemas:

* **A resposta demorava.** A API só respondia depois que o e-mail era enviado (no modo `dev`, pela internet, via Ethereal).
* **Uma falha no e-mail derrubava o pedido.** Se o envio falhasse, a requisição dava erro, mesmo com o pedido já gravado no banco.

Enviar e-mail não precisa acontecer durante a requisição. Basta acontecer logo depois. Por isso o envio sai da API: ela registra o pedido numa fila e um **worker**, em outro container, lê a fila e envia o e-mail. Também precisamos que:

* pedidos feitos com o worker parado **não se percam** e sejam enviados quando ele voltar;
* com vários workers, **cada pedido seja enviado uma única vez**.

## Decisão

Usar uma **lista do Redis** como fila: a API publica com `LPUSH` e o worker consome com `BRPOP`.

* A API só conhece a interface `IOrderQueue` (`publish(order)`). A `RedisOrderQueue`, que faz o `LPUSH`, é registrada no `container.ts`. Nenhum arquivo de `services/` ou `controllers/` importa o Redis.
* O worker (`src/worker.ts`) fica em loop com `BRPOP` e, para cada pedido, chama o `NotificationService` pego do container.
* O `redis` e o `worker` são serviços do Compose, com o mesmo `Dockerfile` da API. O Redis não publica porta.

**Por que lista (`LPUSH` / `BRPOP`) e não publish/subscribe (`PUBLISH` / `SUBSCRIBE`):**

1. **A mensagem fica guardada.** Numa lista, o pedido permanece no Redis até alguém retirá-lo. No pub/sub, a mensagem só é entregue a quem está inscrito *naquele momento*. Se o worker estiver parado, ela é descartada e o e-mail nunca sai. Isso quebraria o critério de que os pedidos esperam na fila.
2. **Cada pedido vai para um só worker.** O `BRPOP` retira o item da lista de forma atômica: dois workers nunca recebem o mesmo pedido. No pub/sub, todos os inscritos recebem uma cópia, e com dois workers o cliente receberia o e-mail duas vezes.
3. **Escalar é só subir mais workers.** Com `docker compose up -d --scale worker=2` os workers dividem o trabalho sem nenhuma configuração extra.
4. **É simples.** São dois comandos (`LPUSH` e `BRPOP`), e o `BRPOP` bloqueia esperando, sem ficar consultando o Redis em loop.

## Consequências

**Positivas**

* `POST /orders` responde sem esperar o e-mail, e uma falha de e-mail não derruba mais o pedido.
* Pedidos feitos com o worker parado esperam na fila e são enviados quando ele volta.
* Dá para escalar os workers de forma independente da API.
* Trocar o Redis por outra tecnologia só exige uma nova implementação de `IOrderQueue` e mudar o `container.ts`.

**Negativas / limitações**

* **O e-mail passa a ser assíncrono.** A API responde antes do envio, então não devolve mais o `emailPreview`. O link do e-mail agora aparece no log do worker.
* **Entrega "no máximo uma vez".** Depois do `BRPOP`, o pedido já saiu da lista. Se o worker cair no meio do envio, aquele e-mail se perde. Se o envio falhar, o worker registra o erro no log e segue para o próximo (não há tentativa nova).
* **A fila não é gravada em disco.** Sem configuração extra, se o container do Redis for recriado, os pedidos que estavam esperando se perdem. Para ter reenvio seria preciso um mecanismo de confirmação (por exemplo `BLMOVE` para uma lista de "em processamento", ou Redis Streams), que ficou fora do escopo.
* **Sem fila de mensagens com falha** (dead-letter): mensagens inválidas são só descartadas com um log de erro.
* **Um componente a mais para operar:** o Redis e o worker entram no Compose e precisam estar no ar para os e-mails saírem.
* **Pub/sub continua sendo a escolha certa para outro caso**: quando todos os consumidores precisam receber o mesmo evento (por exemplo, avisar vários serviços ao mesmo tempo) e perder uma mensagem é aceitável. Não é o caso do e-mail de confirmação.
