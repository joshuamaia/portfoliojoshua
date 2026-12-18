import { l } from '../../lab.model';
import { PatternInfo } from './pattern.model';

/** Padrões arquiteturais e de sistemas distribuídos (separados dos GoF) */
export const DISTRIBUTED_PATTERNS: PatternInfo[] = [
  {
    id: 'saga', name: 'Saga', category: 'architectural',
    summary: l('Coordena uma transação entre serviços com passos locais e compensações.', 'Coordinates a transaction across services with local steps and compensations.'),
    problem: l('Não há uma transação única cobrindo pedido, pagamento, estoque e entrega.', 'There is no single transaction covering order, payment, stock and delivery.'),
    without: l('Se o estoque falhar, o pagamento já foi cobrado e ninguém estorna.', 'If stock fails, the payment was already charged and nobody refunds it.'),
    with: l('O orquestrador compensa os passos concluídos, na ordem inversa.', 'The orchestrator compensates the completed steps in reverse order.'),
    pros: [l('Consistência sem bloquear recursos entre serviços', 'Consistency without locking resources across services'), l('O fluxo e as falhas ficam explícitos', 'The flow and its failures are explicit')],
    cons: [l('Há estados intermediários visíveis', 'Intermediate states are visible'), l('Cada passo precisa de uma compensação idempotente', 'Each step needs an idempotent compensation')],
    uses: [l('Checkout, reservas de viagem, abertura de conta', 'Checkout, travel bookings, account opening'), l('Processos BPMN com eventos de compensação', 'BPMN processes with compensation events')],
    avoid: l('Se tudo está no mesmo banco: uma transação ACID é mais simples.', 'If everything is in the same database: an ACID transaction is simpler.'),
    java: `class SagaOrchestrator {
  boolean run(List<SagaStep> steps) {
    Deque<SagaStep> done = new ArrayDeque<>();
    for (SagaStep step : steps) {
      try {
        step.execute();
        done.push(step);
      } catch (Exception e) {
        done.forEach(SagaStep::compensate); // pilha: ordem inversa
        return false;
      }
    }
    return true;
  }
}`,
  },
  {
    id: 'cqrs', name: 'CQRS', category: 'architectural',
    summary: l('Separa o modelo que altera dados do modelo que responde consultas.', 'Separates the model that changes data from the model that answers queries.'),
    problem: l('O modelo ideal para validar uma venda é péssimo para somar totais por cliente.', 'The ideal model for validating a sale is terrible for summing totals per customer.'),
    without: l('Cada relatório percorre todas as vendas.', 'Each report scans every sale.'),
    with: l('Uma projeção mantém o total pronto: a consulta lê um registro.', 'A projection keeps the total ready: the query reads one record.'),
    pros: [l('Leitura e escrita escalam separadas', 'Reads and writes scale separately'), l('Cada modelo é simples para o seu fim', 'Each model is simple for its purpose')],
    cons: [l('Consistência eventual entre os modelos', 'Eventual consistency between the models'), l('Mais peças para operar', 'More moving parts')],
    uses: [l('Painéis e buscas sobre dados transacionais', 'Dashboards and search on transactional data'), l('Combinado com Event Sourcing', 'Combined with Event Sourcing')],
    avoid: l('CRUD simples: a separação só acrescenta atraso e código.', 'Simple CRUD: the split only adds delay and code.'),
    java: `// comando: valida e grava no modelo de escrita
@Transactional
public void handle(RegisterSale cmd) {
  sales.save(Sale.register(cmd.customer(), cmd.amount()));
  events.publishEvent(new SaleRegistered(cmd.customer(), cmd.amount()));
}

// projeção: atualiza o modelo de leitura depois do commit
@TransactionalEventListener
public void on(SaleRegistered e) {
  jdbc.update("UPDATE customer_totals SET total = total + ? WHERE customer = ?",
      e.amount(), e.customer());
}`,
  },
  {
    id: 'event-sourcing', name: 'Event Sourcing', category: 'architectural',
    summary: l('Guarda os eventos que aconteceram e calcula o estado a partir deles.', 'Stores the events that happened and derives the state from them.'),
    problem: l('O saldo atual não explica como se chegou até ele.', 'The current balance does not explain how it came to be.'),
    without: l('Cada operação sobrescreve o valor: o histórico se perde.', 'Each operation overwrites the value: history is lost.'),
    with: l('Os eventos são imutáveis; o estado de qualquer versão pode ser reconstruído.', 'Events are immutable; the state at any version can be rebuilt.'),
    pros: [l('Auditoria completa e viagem no tempo', 'Full audit trail and time travel'), l('Novas projeções a partir de eventos antigos', 'New projections from old events')],
    cons: [l('Mudar o formato dos eventos exige versionamento', 'Changing event formats requires versioning'), l('Muitos eventos pedem snapshots', 'Many events call for snapshots')],
    uses: [l('Contas, apólices, estoques com auditoria', 'Accounts, insurance policies, audited inventories'), l('Integração por eventos', 'Event-based integration')],
    avoid: l('Quando só o estado atual interessa e não há exigência de auditoria.', 'When only the current state matters and there is no audit requirement.'),
    java: `class Account {
  private final List<AccountEvent> events = new ArrayList<>();

  void withdraw(BigDecimal amount) {
    if (amount.compareTo(balance()) > 0) throw new InsufficientFunds();
    events.add(new Withdrawn(amount));
  }

  BigDecimal balance() {
    return events.stream()
        .map(e -> switch (e) {
          case Deposited d -> d.amount();
          case Withdrawn w -> w.amount().negate();
        })
        .reduce(BigDecimal.ZERO, BigDecimal::add);
  }
}`,
  },
  {
    id: 'transactional-outbox', name: 'Transactional Outbox', category: 'architectural',
    summary: l('Grava o evento na mesma transação do dado e o publica depois.', 'Stores the event in the same transaction as the data and publishes it later.'),
    problem: l('Banco e broker não dividem uma transação: um pode confirmar e o outro falhar.', 'Database and broker do not share a transaction: one may commit while the other fails.'),
    without: l('Pedido gravado, broker fora do ar: o evento se perde para sempre.', 'Order stored, broker down: the event is lost forever.'),
    with: l('A linha da outbox é reenviada até ser confirmada; o consumidor descarta repetições.', 'The outbox row is resent until acknowledged; the consumer discards repeats.'),
    pros: [l('Nenhum evento perdido', 'No lost events'), l('Não exige transação distribuída (2PC)', 'No distributed transaction (2PC) required')],
    cons: [l('Entrega "pelo menos uma vez": o consumidor precisa ser idempotente', 'At-least-once delivery: the consumer must be idempotent'), l('Um relay a mais para operar', 'One more relay to operate')],
    uses: [l('Publicação de eventos de domínio', 'Publishing domain events'), l('Debezium lendo a tabela outbox (CDC)', 'Debezium reading the outbox table (CDC)')],
    avoid: l('Se perder um evento é aceitável, como em métricas de navegação.', 'If losing an event is acceptable, as in navigation metrics.'),
    java: `@Transactional // uma única transação local
public void placeOrder(Order order) {
  orders.save(order);
  outbox.save(new OutboxRow(UUID.randomUUID(), "OrderPlaced", toJson(order)));
}

@Scheduled(fixedDelay = 500)
public void relay() {
  for (OutboxRow row : outbox.findPendingOrderByCreatedAt(100)) {
    kafka.send("orders", row.id().toString(), row.payload()).join();
    outbox.markSent(row.id()); // se cair aqui, o evento é reenviado
  }
}`,
  },
  {
    id: 'circuit-breaker', name: 'Circuit Breaker', category: 'architectural',
    summary: l('Interrompe chamadas a um serviço que está falhando e testa a volta aos poucos.', 'Stops calling a failing service and probes its recovery gradually.'),
    problem: l('Esperar o timeout de um serviço caído consome threads e derruba quem chama.', 'Waiting for a dead service to time out burns threads and takes the caller down.'),
    without: l('Toda chamada espera 2.000 ms para falhar.', 'Every call waits 2,000 ms to fail.'),
    with: l('Depois de algumas falhas o circuito abre e responde na hora com o fallback.', 'After a few failures the circuit opens and answers immediately with the fallback.'),
    pros: [l('Falha rápida e proteção em cascata', 'Fails fast and prevents cascading failures'), l('Dá tempo para o serviço se recuperar', 'Gives the service time to recover')],
    cons: [l('Limites mal ajustados abrem o circuito sem motivo', 'Badly tuned thresholds open the circuit for no reason')],
    uses: [l('Integrações externas e serviços críticos', 'External integrations and critical services'), l('Resilience4j, service meshes', 'Resilience4j, service meshes')],
    avoid: l('Chamadas locais ou sem alternativa de resposta.', 'Local calls, or calls with no alternative answer.'),
    java: `@CircuitBreaker(name = "credit", fallbackMethod = "cachedScore")
public Score score(String customerId) {
  return creditClient.score(customerId);
}

Score cachedScore(String customerId, CallNotPermittedException e) {
  return cache.lastKnown(customerId); // circuito aberto: resposta imediata
}

/* application.yml
resilience4j.circuitbreaker.instances.credit:
  slidingWindowSize: 20
  failureRateThreshold: 50
  waitDurationInOpenState: 10s */`,
  },
  {
    id: 'retry', name: 'Retry', category: 'architectural',
    summary: l('Repete uma operação que falhou por um motivo passageiro, esperando cada vez mais.', 'Repeats an operation that failed for a transient reason, waiting longer each time.'),
    problem: l('Uma instabilidade de poucos milissegundos vira erro para o usuário.', 'A glitch of a few milliseconds becomes an error for the user.'),
    without: l('Todas as tentativas acontecem na hora, antes de o serviço voltar.', 'All attempts happen at once, before the service is back.'),
    with: l('Espera exponencial com jitter dá tempo de recuperação e espalha os clientes.', 'Exponential backoff with jitter gives time to recover and spreads the clients out.'),
    pros: [l('Absorve falhas transitórias', 'Absorbs transient failures')],
    cons: [l('Aumenta a carga de quem já está em dificuldade', 'Adds load to a service already struggling'), l('Aumenta a latência total', 'Adds to the total latency')],
    uses: [l('Rede, filas, bloqueios de banco', 'Network, queues, database locks'), l('Spring Retry, Resilience4j', 'Spring Retry, Resilience4j')],
    avoid: l('Operações não idempotentes e erros permanentes (400, 403, validação).', 'Non-idempotent operations and permanent errors (400, 403, validation).'),
    java: `@Retryable(
    retryFor = TransientDataAccessException.class,
    maxAttempts = 5,
    backoff = @Backoff(delay = 200, multiplier = 2, random = true)) // jitter
public Quote quote(long id) {
  return client.quote(id);
}

@Recover
Quote recover(TransientDataAccessException e, long id) {
  throw new QuoteUnavailable(id, e);
}`,
  },
  {
    id: 'bulkhead', name: 'Bulkhead', category: 'architectural',
    summary: l('Isola recursos por dependência, como os compartimentos de um navio.', 'Isolates resources per dependency, like the compartments of a ship.'),
    problem: l('Um serviço lento ocupa o pool inteiro e derruba funcionalidades saudáveis.', 'A slow service fills the whole pool and takes healthy features down.'),
    without: l('Dez threads compartilhadas: pagamentos fica com todas.', 'Ten shared threads: payments takes them all.'),
    with: l('Cada dependência tem cinco; o catálogo continua atendendo.', 'Each dependency has five; the catalog keeps serving.'),
    pros: [l('A falha fica contida', 'Failure stays contained'), l('Rejeição imediata em vez de espera', 'Immediate rejection instead of waiting')],
    cons: [l('Capacidade ociosa num compartimento não ajuda o outro', 'Idle capacity in one compartment does not help the other')],
    uses: [l('Pools de threads e conexões por integração', 'Thread and connection pools per integration'), l('Limites de CPU e memória por contêiner', 'CPU and memory limits per container')],
    avoid: l('Com uma única dependência: não há o que isolar.', 'With a single dependency: there is nothing to isolate.'),
    java: `@Bulkhead(name = "payments", type = Bulkhead.Type.SEMAPHORE, fallbackMethod = "busy")
public Receipt pay(Order order) {
  return paymentsClient.pay(order);
}

Receipt busy(Order order, BulkheadFullException e) {
  return Receipt.pending(order.id()); // rejeição imediata
}

/* resilience4j.bulkhead.instances:
  payments: { maxConcurrentCalls: 5, maxWaitDuration: 0 }
  catalog:  { maxConcurrentCalls: 5, maxWaitDuration: 0 } */`,
  },
  {
    id: 'cache-aside', name: 'Cache Aside', category: 'architectural',
    summary: l('A aplicação consulta o cache, preenche na falta e invalida ao escrever.', 'The application checks the cache, fills it on a miss and invalidates it on writes.'),
    problem: l('As mesmas leituras chegam ao banco repetidas vezes.', 'The same reads hit the database over and over.'),
    without: l('Toda leitura vai ao banco.', 'Every read goes to the database.'),
    with: l('Só a primeira leitura vai ao banco; escrever apaga a chave.', 'Only the first read reaches the database; writing deletes the key.'),
    pros: [l('Só guarda o que é usado', 'Only stores what is used'), l('Se o cache cair, o banco ainda responde', 'If the cache goes down, the database still answers')],
    cons: [l('Janela de dado desatualizado', 'A window of stale data'), l('Chave popular expirando causa Cache Stampede', 'A popular key expiring causes a cache stampede')],
    uses: [l('Catálogos, perfis, configurações', 'Catalogs, profiles, settings'), l('Redis na frente de um banco relacional', 'Redis in front of a relational database')],
    avoid: l('Dados que mudam a cada leitura ou que nunca podem estar atrasados.', 'Data that changes on every read or that can never be stale.'),
    java: `public Price price(long id) {
  String key = "price:" + id;
  Price cached = redis.get(key);
  if (cached != null) return cached;           // hit

  Price fresh = repository.findPrice(id);       // miss
  redis.set(key, fresh, Duration.ofSeconds(30));
  return fresh;
}

@Transactional
public void update(long id, BigDecimal value) {
  repository.updatePrice(id, value);
  redis.delete("price:" + id); // invalida em vez de atualizar
}`,
  },
];
