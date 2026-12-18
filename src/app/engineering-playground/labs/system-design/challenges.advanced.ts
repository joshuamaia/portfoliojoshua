import { Challenge, no, ok, t } from './challenge.model';

/** 20 desafios avançados, originais, escritos para este laboratório */
export const ADVANCED_CHALLENGES: Challenge[] = [
  {
    id: 'java-virtual-thread-pinning',
    category: 'java',
    difficulty: 'advanced',
    title: t('Threads virtuais presas', 'Pinned virtual threads'),
    context: t(
      'Um serviço em Java 21 migrou para threads virtuais, mas a vazão não melhorou. Um profiler mostra chamadas JDBC bloqueantes dentro de blocos synchronized.',
      'A Java 21 service moved to virtual threads, but throughput did not improve. A profiler shows blocking JDBC calls inside synchronized blocks.',
    ),
    question: t('Qual ajuste resolve a causa no Java 21?', 'Which change addresses the cause on Java 21?'),
    options: [
      no(
        t('Aumentar o pool de threads de plataforma da aplicação.', 'Enlarge the application\'s platform thread pool.'),
        t('O problema é a thread virtual ficar fixada (pinned) à portadora durante o bloqueio, não o tamanho de um pool.', 'The problem is the virtual thread being pinned to its carrier while blocking, not a pool size.'),
      ),
      ok(t('Trocar synchronized por ReentrantLock nos trechos que fazem I/O bloqueante.', 'Replace synchronized with ReentrantLock in sections that do blocking I/O.')),
      no(
        t('Chamar Thread.yield() antes de cada consulta.', 'Call Thread.yield() before each query.'),
        t('Não libera a portadora durante o bloqueio dentro do synchronized.', 'It does not release the carrier while blocked inside synchronized.'),
      ),
      no(
        t('Guardar a conexão JDBC em um ThreadLocal.', 'Store the JDBC connection in a ThreadLocal.'),
        t('Com milhões de threads virtuais, isso multiplica conexões e memória, sem tratar a fixação.', 'With millions of virtual threads, it multiplies connections and memory without addressing pinning.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'No Java 21, bloquear dentro de synchronized fixa a thread virtual à thread portadora. Com ReentrantLock ela é desmontada e a portadora fica livre. O JDK 24 (JEP 491) removeu a maior parte dessa limitação.',
      'On Java 21, blocking inside synchronized pins the virtual thread to its carrier. With ReentrantLock it unmounts and frees the carrier. JDK 24 (JEP 491) removed most of this limitation.',
    ),
  },
  {
    id: 'angular-zoneless',
    category: 'angular',
    difficulty: 'advanced',
    title: t('Aplicação sem Zone.js', 'An app without Zone.js'),
    context: t(
      'Em uma aplicação zoneless, um componente faz setTimeout(() => this.status = "pronto", 1000), com status sendo um campo comum. A tela não muda.',
      'In a zoneless app, a component runs setTimeout(() => this.status = "ready", 1000), status being a plain field. The screen does not change.',
    ),
    question: t('Qual é a causa e a correção?', 'What is the cause and the fix?'),
    options: [
      ok(t('Sem Zone.js nada agenda a detecção para essa mutação; use um signal (ou markForCheck).', 'Without Zone.js nothing schedules change detection for this mutation; use a signal (or markForCheck).')),
      no(
        t('setTimeout é proibido em aplicações zoneless.', 'setTimeout is forbidden in zoneless apps.'),
        t('setTimeout funciona normalmente; ele só não notifica o Angular.', 'setTimeout works normally; it just does not notify Angular.'),
      ),
      no(
        t('Faltou ChangeDetectionStrategy.OnPush.', 'ChangeDetectionStrategy.OnPush was missing.'),
        t('OnPush reduz verificações; não agenda uma nova.', 'OnPush reduces checks; it does not schedule a new one.'),
      ),
      no(
        t('O campo precisa ser public.', 'The field must be public.'),
        t('A visibilidade só afeta o acesso pelo template, não o agendamento.', 'Visibility only affects template access, not scheduling.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'No modo zoneless, a detecção é agendada por signals lidos no template, markForCheck, eventos do template e AsyncPipe. Uma atribuição comum dentro de um callback não avisa ninguém.',
      'In zoneless mode, detection is scheduled by signals read in templates, markForCheck, template events and AsyncPipe. A plain assignment inside a callback notifies nobody.',
    ),
  },
  {
    id: 'ts-satisfies',
    category: 'typescript',
    difficulty: 'advanced',
    title: t('Anotação × satisfies', 'Annotation vs satisfies'),
    context: t(
      'const rotas: Record<string, Rota> = { home: {...}, perfil: {...} }; Depois, rotas.perfi (com erro de digitação) compila sem aviso.',
      'const routes: Record<string, Route> = { home: {...}, profile: {...} }; Later, routes.profil (a typo) compiles without warning.',
    ),
    question: t('O que muda ao escrever const rotas = { ... } satisfies Record<string, Rota>?', 'What changes when writing const routes = { ... } satisfies Record<string, Route>?'),
    options: [
      no(
        t('Nada: satisfies é sinônimo de anotação.', 'Nothing: satisfies is a synonym for an annotation.'),
        t('A anotação substitui o tipo inferido; satisfies apenas verifica.', 'An annotation replaces the inferred type; satisfies only checks.'),
      ),
      no(
        t('O objeto é validado em tempo de execução.', 'The object is validated at runtime.'),
        t('satisfies é só de compilação, como todo tipo.', 'satisfies is compile-time only, like every type.'),
      ),
      ok(t('O compilador verifica a compatibilidade mas mantém o tipo inferido: só home e perfil existem, e rotas.perfi vira erro.', 'The compiler checks compatibility but keeps the inferred type: only home and profile exist, and routes.profil becomes an error.')),
      no(
        t('O objeto se torna imutável.', 'The object becomes immutable.'),
        t('Imutabilidade exige readonly, as const ou Object.freeze.', 'Immutability needs readonly, as const or Object.freeze.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Com a anotação, o tipo passa a ser Record<string, Rota> e qualquer chave é aceita. satisfies valida o formato sem alargar o tipo.',
      'With the annotation, the type becomes Record<string, Route> and any key is accepted. satisfies validates the shape without widening the type.',
    ),
  },
  {
    id: 'spring-after-commit',
    category: 'spring',
    difficulty: 'advanced',
    title: t('E-mail de pedido que não existe', 'Email for an order that does not exist'),
    context: t(
      'Dentro de um método @Transactional, o serviço publica PedidoCriadoEvent. Um @EventListener envia o e-mail de confirmação. Depois, a transação sofre rollback, mas o e-mail já saiu.',
      'Inside a @Transactional method, the service publishes OrderCreatedEvent. An @EventListener sends the confirmation email. Then the transaction rolls back, but the email is already out.',
    ),
    question: t('Qual ajuste resolve?', 'Which change fixes it?'),
    options: [
      no(
        t('Marcar o listener com @Async.', 'Mark the listener with @Async.'),
        t('Roda em outra thread, mas ainda pode rodar antes do commit (ou mesmo sem ele).', 'It runs on another thread, but may still run before the commit (or without one).'),
      ),
      no(
        t('Enviar o e-mail antes de gravar o pedido.', 'Send the email before saving the order.'),
        t('Piora: o e-mail sai mesmo que a gravação falhe.', 'Worse: the email goes out even if saving fails.'),
      ),
      no(
        t('Usar Propagation.REQUIRES_NEW no listener.', 'Use Propagation.REQUIRES_NEW on the listener.'),
        t('Abre outra transação, mas continua disparando antes do resultado da original.', 'It opens another transaction but still fires before the original\'s outcome.'),
      ),
      ok(t('Usar @TransactionalEventListener(phase = AFTER_COMMIT).', 'Use @TransactionalEventListener(phase = AFTER_COMMIT).')),
    ],
    answer: 3,
    explanation: t(
      'Com AFTER_COMMIT, o listener só executa se a transação foi efetivada. Para garantia de entrega, combine com o padrão outbox.',
      'With AFTER_COMMIT, the listener only runs if the transaction committed. For delivery guarantees, combine it with the outbox pattern.',
    ),
  },
  {
    id: 'arch-cqrs',
    category: 'architecture',
    difficulty: 'advanced',
    scenario: true,
    title: t('Relatórios sufocando o transacional', 'Reports choking the transactional database'),
    context: t(
      'Um sistema tem 100 leituras para cada escrita. Consultas de relatório com muitos joins disputam o mesmo banco das gravações e aumentam a latência delas. Uma defasagem de alguns segundos nos relatórios é aceitável.',
      'A system has 100 reads per write. Join-heavy report queries share the database with writes and slow them down. A few seconds of staleness in reports is acceptable.',
    ),
    question: t('Qual abordagem é mais adequada?', 'Which approach fits best?'),
    options: [
      ok(t('CQRS: um modelo de leitura separado, atualizado por eventos, aceitando consistência eventual.', 'CQRS: a separate read model, updated through events, accepting eventual consistency.')),
      no(
        t('Adotar Event Sourcing obrigatoriamente, pois CQRS depende dele.', 'Adopt Event Sourcing, because CQRS requires it.'),
        t('CQRS não exige Event Sourcing; são padrões independentes.', 'CQRS does not require Event Sourcing; they are independent patterns.'),
      ),
      no(
        t('Transação distribuída (2PC) entre o modelo de escrita e o de leitura.', 'A distributed transaction (2PC) between write and read models.'),
        t('Acopla a disponibilidade dos dois lados e é desnecessário quando a defasagem é aceitável.', 'It couples the availability of both sides and is unnecessary when staleness is acceptable.'),
      ),
      no(
        t('Criar índices em todas as colunas.', 'Index every column.'),
        t('Encarece as escritas e não separa as cargas.', 'It makes writes more expensive and does not separate the workloads.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Separar leitura e escrita permite modelar cada lado para sua carga. O custo é a consistência eventual, aceitável aqui.',
      'Separating reads and writes lets each side be modeled for its load. The cost is eventual consistency, which is acceptable here.',
    ),
  },
  {
    id: 'arch-strangler',
    category: 'architecture',
    difficulty: 'advanced',
    scenario: true,
    title: t('Legado crítico', 'Critical legacy'),
    context: t(
      'Um monólito de 15 anos sustenta o faturamento. A empresa quer modernizá-lo, mas não pode parar e uma reescrita total levaria anos.',
      'A 15-year-old monolith runs billing. The company wants to modernize it, but cannot stop and a full rewrite would take years.',
    ),
    question: t('Qual estratégia reduz o risco?', 'Which strategy reduces risk?'),
    options: [
      no(
        t('Reescrever tudo em paralelo e trocar em um único fim de semana.', 'Rewrite everything in parallel and switch over in one weekend.'),
        t('Big bang concentra o risco e adia o valor até o fim.', 'Big bang concentrates risk and delays value until the end.'),
      ),
      ok(t('Strangler Fig: um roteador na frente do legado desvia, funcionalidade por funcionalidade, para o código novo.', 'Strangler Fig: a router in front of the legacy diverts traffic, feature by feature, to new code.')),
      no(
        t('Congelar o legado e só corrigir bugs para sempre.', 'Freeze the legacy and only fix bugs forever.'),
        t('Não moderniza nada e o custo de manutenção continua crescendo.', 'It modernizes nothing and maintenance cost keeps rising.'),
      ),
      no(
        t('Copiar o banco do legado e deixar os novos serviços gravarem nele diretamente.', 'Copy the legacy database and let new services write to it directly.'),
        t('Cria dupla escrita sem dono claro, uma fonte de inconsistências.', 'It creates dual writes without a clear owner, a source of inconsistency.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O legado é "estrangulado" aos poucos: cada fatia migrada entrega valor, pode ser revertida e reduz o que resta.',
      'The legacy is "strangled" gradually: each migrated slice delivers value, can be rolled back and shrinks what remains.',
    ),
  },
  {
    id: 'ms-saga',
    category: 'microservices',
    difficulty: 'advanced',
    scenario: true,
    title: t('Pedido em três serviços', 'An order across three services'),
    context: t(
      'Fechar um pedido envolve Pagamentos, Estoque e Entregas, cada um com seu banco. Se Entregas falha, o pagamento e a reserva já foram feitos.',
      'Placing an order involves Payments, Inventory and Shipping, each with its own database. If Shipping fails, payment and reservation have already happened.',
    ),
    question: t('Qual padrão mantém a consistência?', 'Which pattern keeps consistency?'),
    options: [
      no(
        t('Two-phase commit (XA) entre os três bancos.', 'Two-phase commit (XA) across the three databases.'),
        t('Acopla a disponibilidade de todos, bloqueia recursos e nem sempre é suportado por brokers e bancos NoSQL.', 'It couples everyone\'s availability, locks resources and is not always supported by brokers and NoSQL stores.'),
      ),
      no(
        t('Repetir a chamada a Entregas até funcionar.', 'Retry the Shipping call until it works.'),
        t('Falhas de negócio (endereço inválido) nunca vão funcionar.', 'Business failures (invalid address) will never succeed.'),
      ),
      ok(t('Saga: passos locais com transações compensatórias (estornar, liberar reserva) em caso de falha.', 'Saga: local steps with compensating transactions (refund, release reservation) on failure.')),
      no(
        t('Voltar a usar um banco único compartilhado.', 'Go back to a single shared database.'),
        t('Desfaz a autonomia dos serviços.', 'It undoes service autonomy.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Em uma saga (orquestrada ou coreografada), cada passo é uma transação local e cada passo tem uma compensação. A consistência é eventual.',
      'In a saga (orchestrated or choreographed), each step is a local transaction with a compensation. Consistency is eventual.',
    ),
  },
  {
    id: 'ms-distributed-tracing',
    category: 'microservices',
    difficulty: 'advanced',
    scenario: true,
    title: t('Onde está a lentidão?', 'Where is the slowness?'),
    context: t(
      'Uma requisição passa por 6 serviços e leva 3 s. Cada serviço tem seus logs, mas não há como saber quais linhas pertencem à mesma requisição.',
      'A request goes through 6 services and takes 3 s. Each service has its own logs, but there is no way to tell which lines belong to the same request.',
    ),
    question: t('O que resolve?', 'What solves this?'),
    options: [
      no(
        t('Aumentar o nível de log para DEBUG em todos os serviços.', 'Set every service\'s log level to DEBUG.'),
        t('Mais volume sem correlação não mostra o caminho da requisição.', 'More volume without correlation does not show the request path.'),
      ),
      ok(t('Tracing distribuído: propagar o contexto (ex.: traceparent do W3C via OpenTelemetry) e registrar spans por serviço.', 'Distributed tracing: propagate context (e.g. W3C traceparent via OpenTelemetry) and record spans per service.')),
      no(
        t('Sincronizar os relógios e cruzar os logs pelo horário.', 'Sync clocks and match logs by timestamp.'),
        t('Requisições concorrentes se misturam; horário não identifica uma requisição.', 'Concurrent requests overlap; time does not identify a request.'),
      ),
      no(
        t('Juntar os seis serviços em um.', 'Merge the six services into one.'),
        t('Desfaz a arquitetura para resolver um problema de observabilidade.', 'It undoes the architecture to fix an observability problem.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Um trace liga todos os spans de uma requisição pelo mesmo ID, com duração de cada etapa, mostrando onde o tempo é gasto.',
      'A trace links every span of a request through the same ID, with each step\'s duration, showing where the time goes.',
    ),
  },
  {
    id: 'db-lost-update',
    category: 'databases',
    difficulty: 'advanced',
    title: t('Atualização perdida', 'Lost update'),
    context: t(
      'Duas transações leem saldo = 100, cada uma calcula 100 − 30 na aplicação e grava 70. O saldo correto seria 40.',
      'Two transactions read balance = 100, each computes 100 − 30 in the application and writes 70. The correct balance would be 40.',
    ),
    question: t('Qual opção evita o problema?', 'Which option prevents the problem?'),
    options: [
      no(
        t('Usar o nível READ UNCOMMITTED.', 'Use READ UNCOMMITTED.'),
        t('Relaxa ainda mais o isolamento e não impede a sobrescrita.', 'It relaxes isolation further and does not prevent the overwrite.'),
      ),
      no(
        t('Criar um índice na coluna saldo.', 'Index the balance column.'),
        t('Índices aceleram buscas; não coordenam escritas concorrentes.', 'Indexes speed up lookups; they do not coordinate concurrent writes.'),
      ),
      no(
        t('Guardar o saldo em cache na aplicação.', 'Cache the balance in the application.'),
        t('Cada instância teria sua cópia, agravando a divergência.', 'Each instance would have its own copy, making divergence worse.'),
      ),
      ok(t('Atualização atômica no banco: UPDATE contas SET saldo = saldo - 30 WHERE id = ? AND saldo >= 30.', 'An atomic update in the database: UPDATE accounts SET balance = balance - 30 WHERE id = ? AND balance >= 30.')),
    ],
    answer: 3,
    explanation: t(
      'O cálculo acontece dentro do banco, sob o bloqueio da linha. Alternativas equivalentes: SELECT … FOR UPDATE ou bloqueio otimista com coluna de versão.',
      'The computation happens inside the database, under the row lock. Equivalent alternatives: SELECT … FOR UPDATE or optimistic locking with a version column.',
    ),
  },
  {
    id: 'msg-outbox',
    category: 'messaging',
    difficulty: 'advanced',
    scenario: true,
    title: t('Gravou, mas não publicou', 'Saved, but not published'),
    context: t(
      'O serviço grava o pedido no PostgreSQL e depois publica PedidoCriado no Kafka. Se o processo cai entre os dois passos, o pedido existe e ninguém é avisado.',
      'The service saves the order in PostgreSQL and then publishes OrderCreated to Kafka. If the process dies between the two steps, the order exists and nobody is notified.',
    ),
    question: t('Qual padrão resolve?', 'Which pattern solves this?'),
    options: [
      no(
        t('Publicar no Kafka antes de gravar.', 'Publish to Kafka before saving.'),
        t('Inverte o problema: evento publicado de um pedido que pode não ser gravado.', 'It inverts the problem: an event published for an order that may never be saved.'),
      ),
      ok(t('Transactional Outbox: gravar o evento em uma tabela na mesma transação e publicá-lo por um relay ou CDC.', 'Transactional Outbox: save the event in a table within the same transaction and publish it through a relay or CDC.')),
      no(
        t('Envolver as duas operações em try/catch.', 'Wrap both operations in try/catch.'),
        t('Uma queda do processo não passa pelo catch.', 'A process crash never reaches the catch.'),
      ),
      no(
        t('Aumentar os retries do produtor Kafka.', 'Increase Kafka producer retries.'),
        t('Retries não ajudam se o processo morreu antes de tentar.', 'Retries do not help if the process died before trying.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O banco garante que pedido e evento são gravados juntos. O relay publica o evento depois, com entrega pelo menos uma vez (consumidores idempotentes).',
      'The database guarantees that order and event are saved together. The relay publishes the event later, at least once (with idempotent consumers).',
    ),
  },
  {
    id: 'sec-pkce',
    category: 'security',
    difficulty: 'advanced',
    title: t('Login OAuth 2.0 em uma SPA', 'OAuth 2.0 login in a SPA'),
    context: t('Uma SPA sem backend próprio precisa autenticar usuários em um provedor OAuth 2.0 / OpenID Connect.', 'A SPA without its own backend must authenticate users with an OAuth 2.0 / OpenID Connect provider.'),
    question: t('Qual fluxo é o recomendado atualmente?', 'Which flow is currently recommended?'),
    options: [
      no(
        t('Implicit flow, com o token devolvido no fragmento da URL.', 'Implicit flow, with the token returned in the URL fragment.'),
        t('Desaconselhado: o token trafega na URL e pode vazar pelo histórico e por referers.', 'Discouraged: the token travels in the URL and can leak through history and referrers.'),
      ),
      no(
        t('Resource Owner Password: a SPA coleta usuário e senha.', 'Resource Owner Password: the SPA collects username and password.'),
        t('Expõe a senha ao aplicativo e foi removido das recomendações atuais.', 'It exposes the password to the app and was removed from current recommendations.'),
      ),
      ok(t('Authorization Code com PKCE.', 'Authorization Code with PKCE.')),
      no(
        t('Client Credentials com o client secret no JavaScript.', 'Client Credentials with the client secret in JavaScript.'),
        t('Um segredo em código público não é segredo; e esse fluxo é para máquina-a-máquina.', 'A secret in public code is not a secret; that flow is machine-to-machine anyway.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'PKCE vincula o código de autorização a um verificador gerado pelo cliente, impedindo que um código interceptado seja trocado por tokens.',
      'PKCE binds the authorization code to a verifier generated by the client, so an intercepted code cannot be exchanged for tokens.',
    ),
  },
  {
    id: 'patterns-singleton-state',
    category: 'patterns',
    difficulty: 'advanced',
    title: t('Singleton com estado', 'A stateful Singleton'),
    context: t(
      'Em um serviço web multithread, um Singleton clássico (getInstance estático) guarda um cache em HashMap que várias requisições leem e alteram.',
      'In a multithreaded web service, a classic Singleton (static getInstance) holds a HashMap cache that many requests read and modify.',
    ),
    question: t('Quais problemas esse desenho introduz?', 'Which problems does this design introduce?'),
    options: [
      no(
        t('Nenhum: Singleton é sempre thread-safe.', 'None: a Singleton is always thread-safe.'),
        t('O padrão controla quantas instâncias existem, não o acesso concorrente ao estado.', 'The pattern controls how many instances exist, not concurrent access to state.'),
      ),
      no(
        t('Apenas consumo de memória.', 'Only memory usage.'),
        t('Ignora a corrupção do HashMap e o acoplamento global.', 'It ignores HashMap corruption and global coupling.'),
      ),
      ok(t('Condição de corrida no HashMap e acoplamento oculto que dificulta testes; prefira um bean injetado com estrutura thread-safe.', 'A race condition on the HashMap and hidden coupling that hinders tests; prefer an injected bean with a thread-safe structure.')),
      no(
        t('Exceção na inicialização da classe.', 'An exception at class initialization.'),
        t('Não há nada no cenário que falhe na inicialização.', 'Nothing in the scenario fails at initialization.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'HashMap não é seguro para escrita concorrente, e o acesso estático esconde a dependência. Um bean singleton injetado com ConcurrentHashMap (ou uma biblioteca de cache) resolve ambos.',
      'HashMap is unsafe for concurrent writes, and static access hides the dependency. An injected singleton bean with ConcurrentHashMap (or a cache library) solves both.',
    ),
  },
  {
    id: 'solid-ocp-registry',
    category: 'solid',
    difficulty: 'advanced',
    title: t('switch em cinco lugares', 'A switch in five places'),
    context: t(
      'Cada nova forma de pagamento exige editar um switch(tipo) repetido em cinco classes (validação, taxa, estorno, relatório, recibo).',
      'Each new payment method requires editing a switch(type) repeated in five classes (validation, fee, refund, report, receipt).',
    ),
    question: t('Qual mudança aplica o princípio Aberto/Fechado?', 'Which change applies the Open/Closed principle?'),
    options: [
      ok(t('Uma interface FormaDePagamento com as cinco operações; cada forma é uma implementação, descoberta por injeção (ex.: List<FormaDePagamento>).', 'A PaymentMethod interface with the five operations; each method is an implementation, discovered through injection (e.g. List<PaymentMethod>).')),
      no(
        t('Centralizar os cinco switches em uma classe utilitária estática.', 'Centralize the five switches in a static utility class.'),
        t('Ainda é preciso editá-la a cada nova forma de pagamento.', 'It still has to be edited for each new payment method.'),
      ),
      no(
        t('Trocar switch por if/else.', 'Replace switch with if/else.'),
        t('Muda a sintaxe, não a necessidade de editar.', 'It changes the syntax, not the need to edit.'),
      ),
      no(
        t('Guardar o tipo como String em vez de enum.', 'Store the type as a String instead of an enum.'),
        t('Perde a verificação do compilador e mantém os switches.', 'It loses compiler checks and keeps the switches.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Com polimorfismo, adicionar uma forma de pagamento é criar uma classe nova; o código existente fica fechado para modificação.',
      'With polymorphism, adding a payment method means creating a new class; existing code stays closed for modification.',
    ),
  },
  {
    id: 'conc-volatile',
    category: 'concurrency',
    difficulty: 'advanced',
    title: t('O que volatile garante', 'What volatile guarantees'),
    context: t('Um campo volatile boolean rodando controla um laço; um campo volatile int total é incrementado por várias threads.', 'A volatile boolean running field controls a loop; a volatile int total field is incremented by several threads.'),
    question: t('Qual afirmação é correta?', 'Which statement is correct?'),
    options: [
      no(
        t('volatile torna total++ atômico.', 'volatile makes total++ atomic.'),
        t('Ler-modificar-gravar continua sendo três passos interrompíveis.', 'Read-modify-write is still three interruptible steps.'),
      ),
      no(
        t('volatile é desnecessário para a flag: toda thread sempre vê o último valor.', 'volatile is unnecessary for the flag: every thread always sees the latest value.'),
        t('Sem volatile (ou outra sincronização), a JVM pode nunca mostrar a mudança à outra thread.', 'Without volatile (or other synchronization), the JVM may never show the change to the other thread.'),
      ),
      ok(t('volatile garante visibilidade e ordenação: serve para a flag, mas não torna total++ atômico.', 'volatile guarantees visibility and ordering: it works for the flag, but does not make total++ atomic.')),
      no(
        t('volatile equivale a synchronized.', 'volatile is equivalent to synchronized.'),
        t('synchronized também dá exclusão mútua; volatile não.', 'synchronized also gives mutual exclusion; volatile does not.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'volatile cria uma relação happens-before entre escrita e leitura. Para operações compostas, use classes atômicas ou bloqueios.',
      'volatile creates a happens-before relation between write and read. For compound operations, use atomic classes or locks.',
    ),
  },
  {
    id: 'conc-common-pool',
    category: 'concurrency',
    difficulty: 'advanced',
    scenario: true,
    title: t('CompletableFuture travando tudo', 'CompletableFuture freezing everything'),
    context: t(
      'O serviço usa CompletableFuture.supplyAsync(() -> clienteHttp.buscar(...)) sem executor. Sob carga, até tarefas não relacionadas que usam parallel streams ficam lentas.',
      'The service uses CompletableFuture.supplyAsync(() -> httpClient.fetch(...)) without an executor. Under load, even unrelated tasks using parallel streams slow down.',
    ),
    question: t('Qual é a causa provável e a correção?', 'What is the likely cause and the fix?'),
    options: [
      ok(t('As chamadas bloqueantes ocupam o ForkJoinPool comum; use um executor dedicado (ou threads virtuais) para I/O.', 'Blocking calls occupy the common ForkJoinPool; use a dedicated executor (or virtual threads) for I/O.')),
      no(
        t('O CompletableFuture tem limite fixo de 10 tarefas.', 'CompletableFuture has a fixed limit of 10 tasks.'),
        t('Não existe esse limite; o gargalo é o pool usado.', 'There is no such limit; the bottleneck is the pool used.'),
      ),
      no(
        t('Falta chamar join() imediatamente após supplyAsync.', 'join() should be called right after supplyAsync.'),
        t('Bloqueia a thread chamadora e elimina o benefício assíncrono.', 'It blocks the calling thread and removes the async benefit.'),
      ),
      no(
        t('O coletor de lixo está pausando as threads.', 'The garbage collector is pausing the threads.'),
        t('Não explica a relação entre as chamadas HTTP e os parallel streams.', 'It does not explain the link between HTTP calls and parallel streams.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Sem executor, supplyAsync usa o ForkJoinPool.commonPool, dimensionado para CPU e compartilhado pela JVM. I/O bloqueante nele esgota as threads de todos.',
      'Without an executor, supplyAsync uses ForkJoinPool.commonPool, sized for CPU work and shared across the JVM. Blocking I/O there starves everyone.',
    ),
  },
  {
    id: 'perf-keyset-pagination',
    category: 'performance',
    difficulty: 'advanced',
    title: t('Página 50 mil', 'Page 50,000'),
    context: t(
      'A listagem usa ORDER BY id LIMIT 20 OFFSET ?. As primeiras páginas são rápidas, mas OFFSET 1000000 leva segundos.',
      'The listing uses ORDER BY id LIMIT 20 OFFSET ?. The first pages are fast, but OFFSET 1000000 takes seconds.',
    ),
    question: t('Qual técnica mantém o custo constante?', 'Which technique keeps the cost constant?'),
    options: [
      no(
        t('Aumentar o LIMIT para 1000.', 'Raise LIMIT to 1000.'),
        t('O banco continua descartando um milhão de linhas antes de responder.', 'The database still discards a million rows before answering.'),
      ),
      no(
        t('Contar o total com COUNT(*) a cada página.', 'Run COUNT(*) on every page.'),
        t('Adiciona outra varredura cara.', 'It adds another expensive scan.'),
      ),
      ok(t('Paginação por chave (keyset): WHERE id > :ultimoId ORDER BY id LIMIT 20.', 'Keyset pagination: WHERE id > :lastId ORDER BY id LIMIT 20.')),
      no(
        t('Ordenar por uma coluna aleatória.', 'Order by a random column.'),
        t('Torna a paginação instável e não usa o índice.', 'It makes pagination unstable and does not use the index.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'OFFSET obriga o banco a ler e descartar todas as linhas anteriores. Com keyset, o índice salta direto para o ponto de continuação.',
      'OFFSET forces the database to read and discard every previous row. With keyset, the index jumps straight to the continuation point.',
    ),
  },
  {
    id: 'res-half-open',
    category: 'resilience',
    difficulty: 'advanced',
    title: t('Circuit breaker meio aberto', 'Half-open circuit breaker'),
    context: t(
      'O circuit breaker do serviço de recomendações abriu após 50% de falhas. Passados 30 s, ele entra no estado meio aberto (half-open).',
      'The recommendations service\'s circuit breaker opened after 50% failures. After 30 s, it moves to the half-open state.',
    ),
    question: t('Como ele se comporta nesse estado?', 'How does it behave in that state?'),
    options: [
      no(
        t('Libera todo o tráfego e volta a contar do zero.', 'It lets all traffic through and starts counting from zero.'),
        t('Isso pode derrubar de novo um serviço que ainda se recupera.', 'That may knock down a service that is still recovering.'),
      ),
      ok(t('Permite um número limitado de chamadas de teste: se passam, fecha; se falham, volta a abrir.', 'It allows a limited number of trial calls: if they succeed it closes; if they fail it opens again.')),
      no(
        t('Continua rejeitando tudo até um operador intervir.', 'It keeps rejecting everything until an operator intervenes.'),
        t('O objetivo do half-open é justamente a recuperação automática.', 'The purpose of half-open is automatic recovery.'),
      ),
      no(
        t('Envia as chamadas a outro serviço aleatório.', 'It sends calls to another random service.'),
        t('Fallback é uma estratégia separada, definida pela aplicação.', 'Fallback is a separate strategy defined by the application.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Fechado → aberto (falhas acima do limite) → meio aberto (após a espera) → fechado ou aberto, conforme as chamadas de teste.',
      'Closed → open (failures above threshold) → half-open (after the wait) → closed or open, depending on the trial calls.',
    ),
  },
  {
    id: 'res-bulkhead',
    category: 'resilience',
    difficulty: 'advanced',
    scenario: true,
    title: t('Uma dependência derruba todas', 'One dependency takes down all'),
    context: t(
      'O serviço de checkout chama Frete, Antifraude e Cupons usando o mesmo pool de 200 threads. Quando Cupons fica lento, até o pagamento para de responder.',
      'The checkout service calls Shipping, Antifraud and Coupons using the same 200-thread pool. When Coupons slows down, even payment stops responding.',
    ),
    question: t('Qual padrão isola o problema?', 'Which pattern isolates the problem?'),
    options: [
      no(
        t('Retry com backoff nas chamadas a Cupons.', 'Retry with backoff on Coupons calls.'),
        t('Mais tentativas prendem ainda mais threads no serviço lento.', 'More attempts tie up even more threads on the slow service.'),
      ),
      no(
        t('Aumentar o pool compartilhado para 2000 threads.', 'Grow the shared pool to 2000 threads.'),
        t('Adia o esgotamento e aumenta o consumo de memória.', 'It postpones exhaustion and increases memory use.'),
      ),
      no(
        t('Cache de 24 h para o cálculo de frete.', 'A 24-hour cache for shipping calculation.'),
        t('Não trata a dependência lenta (Cupons) nem o pool compartilhado.', 'It does not address the slow dependency (Coupons) or the shared pool.'),
      ),
      ok(t('Bulkhead: limites separados (pools ou semáforos) por dependência, com timeout e fallback para Cupons.', 'Bulkhead: separate limits (pools or semaphores) per dependency, with a timeout and fallback for Coupons.')),
    ],
    answer: 3,
    explanation: t(
      'Como os compartimentos de um navio, cada dependência só pode ocupar sua parte dos recursos; a lentidão de uma não afunda as outras.',
      'Like a ship\'s compartments, each dependency can only use its share of resources; one slowing down does not sink the others.',
    ),
  },
  {
    id: 'dist-logical-clocks',
    category: 'distributed',
    difficulty: 'advanced',
    title: t('Qual evento veio antes?', 'Which event came first?'),
    context: t(
      'Três nós registram eventos com System.currentTimeMillis(). Uma auditoria mostra uma resposta com horário anterior à pergunta que a originou.',
      'Three nodes record events with System.currentTimeMillis(). An audit shows a reply timestamped before the question that caused it.',
    ),
    question: t('Como ordenar eventos causalmente relacionados de forma confiável?', 'How do you reliably order causally related events?'),
    options: [
      no(
        t('Sincronizar os relógios com NTP e confiar no horário.', 'Synchronize clocks with NTP and trust the time.'),
        t('NTP reduz o desvio, mas não o elimina; milissegundos bastam para inverter eventos.', 'NTP reduces drift but does not eliminate it; milliseconds are enough to flip events.'),
      ),
      ok(t('Relógios lógicos (Lamport ou vetoriais), que capturam a relação "aconteceu antes".', 'Logical clocks (Lamport or vector), which capture the "happened before" relation.')),
      no(
        t('Usar nanoTime() em vez de currentTimeMillis().', 'Use nanoTime() instead of currentTimeMillis().'),
        t('nanoTime só é comparável dentro da mesma JVM.', 'nanoTime is only comparable within the same JVM.'),
      ),
      no(
        t('Ordenar pelo ID do nó.', 'Order by node ID.'),
        t('Não tem relação com causalidade.', 'It has nothing to do with causality.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Relógios lógicos avançam a cada evento e a cada mensagem recebida, garantindo que causa venha antes de efeito sem depender de relógios físicos.',
      'Logical clocks advance on every event and every received message, ensuring cause precedes effect without relying on physical clocks.',
    ),
  },
  {
    id: 'dist-consistent-hashing',
    category: 'distributed',
    difficulty: 'advanced',
    scenario: true,
    title: t('Adicionando um nó de cache', 'Adding a cache node'),
    context: t(
      'Chaves são distribuídas entre 4 nós de cache com hash(chave) % 4. Ao adicionar um quinto nó, a taxa de acerto despenca e o banco é sobrecarregado.',
      'Keys are spread over 4 cache nodes with hash(key) % 4. When a fifth node is added, the hit rate collapses and the database is overloaded.',
    ),
    question: t('Qual técnica reduz esse impacto?', 'Which technique reduces this impact?'),
    options: [
      no(
        t('Usar uma função de hash mais rápida.', 'Use a faster hash function.'),
        t('O problema é o remapeamento, não a velocidade do hash.', 'The problem is remapping, not hash speed.'),
      ),
      no(
        t('Dobrar a memória dos quatro nós em vez de adicionar um.', 'Double the memory of the four nodes instead of adding one.'),
        t('Evita o problema só desta vez e não resolve a próxima mudança.', 'It avoids the problem only this time and does not solve the next change.'),
      ),
      ok(t('Hashing consistente (com nós virtuais): ao adicionar um nó, só cerca de 1/N das chaves muda de lugar.', 'Consistent hashing (with virtual nodes): adding a node moves only about 1/N of the keys.')),
      no(
        t('Limpar todo o cache antes de adicionar o nó.', 'Flush the whole cache before adding the node.'),
        t('Provoca exatamente a mesma avalanche de misses.', 'It causes exactly the same avalanche of misses.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Com módulo, mudar N remapeia quase todas as chaves. No anel de hashing consistente, só as chaves do trecho assumido pelo novo nó mudam.',
      'With modulo, changing N remaps almost every key. On a consistent hashing ring, only the keys in the arc taken by the new node move.',
    ),
  },
];
