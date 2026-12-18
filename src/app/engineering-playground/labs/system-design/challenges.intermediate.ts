import { Challenge, no, ok, t } from './challenge.model';

/** 20 desafios intermediários, originais, escritos para este laboratório */
export const INTERMEDIATE_CHALLENGES: Challenge[] = [
  {
    id: 'java-stream-lazy',
    category: 'java',
    difficulty: 'intermediate',
    title: t('Stream que não roda', 'A stream that never runs'),
    context: t(
      'O código executa pedidos.stream().filter(p -> { log(p); return p.ativo(); }).map(Pedido::total); e nada aparece no log.',
      'The code runs orders.stream().filter(o -> { log(o); return o.active(); }).map(Order::total); and nothing shows up in the log.',
    ),
    question: t('Por quê?', 'Why?'),
    options: [
      no(
        t('filter só executa em streams paralelos.', 'filter only runs on parallel streams.'),
        t('filter funciona igualmente em streams sequenciais.', 'filter works the same on sequential streams.'),
      ),
      ok(t('Operações intermediárias são preguiçosas: nada roda sem uma operação terminal (sum, toList, forEach…).', 'Intermediate operations are lazy: nothing runs without a terminal operation (sum, toList, forEach…).')),
      no(
        t('O map descarta os elementos antes do filter.', 'map discards the elements before filter.'),
        t('A ordem do pipeline é respeitada; o map viria depois do filter.', 'Pipeline order is respected; map would come after filter.'),
      ),
      no(
        t('Lambdas não podem chamar métodos com efeito colateral.', 'Lambdas cannot call methods with side effects.'),
        t('Podem (embora não seja recomendado em streams); o problema é outro.', 'They can (though it is discouraged in streams); the problem is something else.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O stream só monta o pipeline. A operação terminal é que puxa os elementos, um a um, por todas as etapas.',
      'The stream only builds the pipeline. The terminal operation pulls the elements, one by one, through every stage.',
    ),
  },
  {
    id: 'angular-switchmap',
    category: 'angular',
    difficulty: 'intermediate',
    title: t('Busca enquanto digita', 'Search as you type'),
    context: t(
      'Um campo de busca dispara uma requisição HTTP a cada tecla (com debounce). Às vezes a lista mostra o resultado de um termo antigo.',
      'A search field fires an HTTP request on each keystroke (with debounce). Sometimes the list shows results for an old term.',
    ),
    question: t('Qual operador RxJS resolve, e por quê?', 'Which RxJS operator fixes it, and why?'),
    options: [
      no(
        t('mergeMap, para processar as respostas em paralelo.', 'mergeMap, to process responses in parallel.'),
        t('É exatamente o que causa o bug: respostas antigas podem chegar depois das novas.', 'That is exactly what causes the bug: old responses may arrive after new ones.'),
      ),
      no(
        t('concatMap, para enfileirar as buscas.', 'concatMap, to queue the searches.'),
        t('Mantém a ordem, mas espera buscas obsoletas terminarem, atrasando o resultado atual.', 'It keeps order but waits for obsolete searches, delaying the current result.'),
      ),
      ok(t('switchMap, que cancela a requisição anterior quando chega um novo termo.', 'switchMap, which cancels the previous request when a new term arrives.')),
      no(
        t('exhaustMap, que ignora termos novos até a busca atual terminar.', 'exhaustMap, which ignores new terms until the current search ends.'),
        t('Descartaria justamente o termo mais recente digitado.', 'It would drop the most recently typed term.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'switchMap mantém só a busca mais recente ativa; ao cancelar a anterior, o HttpClient aborta a requisição e respostas fora de ordem não chegam.',
      'switchMap keeps only the latest search active; cancelling the previous one makes HttpClient abort it, so out-of-order responses never arrive.',
    ),
  },
  {
    id: 'ts-exhaustive-never',
    category: 'typescript',
    difficulty: 'intermediate',
    title: t('switch exaustivo', 'Exhaustive switch'),
    context: t(
      'type Evento = { tipo: "criado" } | { tipo: "pago" } | { tipo: "enviado" }. O switch(evento.tipo) termina com default: const nunca: never = evento;',
      'type Event = { kind: "created" } | { kind: "paid" } | { kind: "shipped" }. The switch(event.kind) ends with default: const unreachable: never = event;',
    ),
    question: t('Para que serve essa linha no default?', 'What is that line in default for?'),
    options: [
      ok(t('Se um novo tipo de evento for criado e não tratado, o código deixa de compilar.', 'If a new event kind is added and not handled, the code stops compiling.')),
      no(
        t('Lança uma exceção em tempo de execução para eventos desconhecidos.', 'It throws a runtime exception for unknown events.'),
        t('A atribuição não lança nada; a proteção é em tempo de compilação.', 'The assignment throws nothing; the protection is at compile time.'),
      ),
      no(
        t('Melhora o desempenho do switch.', 'It speeds up the switch.'),
        t('Tipos são apagados; não há efeito em desempenho.', 'Types are erased; there is no performance effect.'),
      ),
      no(
        t('Converte o evento para o tipo never, liberando memória.', 'It converts the event to never, freeing memory.'),
        t('Tipos não afetam memória; never apenas representa "impossível".', 'Types do not affect memory; never just represents "impossible".'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Com todos os casos tratados, o tipo no default é never. Um caso novo deixa de ser never e a atribuição vira erro de compilação.',
      'With every case handled, the type in default is never. A new case is no longer never and the assignment becomes a compile error.',
    ),
  },
  {
    id: 'spring-self-invocation',
    category: 'spring',
    difficulty: 'intermediate',
    title: t('@Transactional ignorado', '@Transactional ignored'),
    context: t(
      'No mesmo bean, o método público processar() chama this.salvarTudo(), que tem @Transactional. Uma falha no meio deixa dados gravados pela metade.',
      'In the same bean, the public method process() calls this.saveAll(), annotated with @Transactional. A failure midway leaves half the data saved.',
    ),
    question: t('Por que a transação não foi aplicada?', 'Why was the transaction not applied?'),
    options: [
      no(
        t('@Transactional só funciona em interfaces.', '@Transactional only works on interfaces.'),
        t('Funciona em classes; o Spring cria proxies de classe.', 'It works on classes; Spring creates class proxies.'),
      ),
      no(
        t('Faltou rollbackFor = Exception.class.', 'rollbackFor = Exception.class was missing.'),
        t('Isso altera quais exceções causam rollback, mas aqui não havia transação alguma.', 'That changes which exceptions cause rollback, but here there was no transaction at all.'),
      ),
      ok(t('A chamada via this não passa pelo proxy do Spring, que é quem abre a transação.', 'A call through this bypasses the Spring proxy, which is what opens the transaction.')),
      no(
        t('O banco não suporta transações.', 'The database does not support transactions.'),
        t('O cenário funciona quando o método é chamado de outro bean; o banco não é o problema.', 'The same method works when called from another bean; the database is not the issue.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'O comportamento transacional fica no proxy. Mova o método para outro bean, anote o método de entrada ou use TransactionTemplate.',
      'Transactional behavior lives in the proxy. Move the method to another bean, annotate the entry method or use TransactionTemplate.',
    ),
  },
  {
    id: 'spring-n-plus-one',
    category: 'spring',
    difficulty: 'intermediate',
    title: t('101 consultas', '101 queries'),
    context: t(
      'Um endpoint lista 100 pedidos com Spring Data JPA e, para cada um, lê pedido.getItens() (associação LAZY). O log mostra 101 consultas.',
      'An endpoint lists 100 orders with Spring Data JPA and reads order.getItems() (LAZY association) for each. The log shows 101 queries.',
    ),
    question: t('Qual é a correção mais direta?', 'What is the most direct fix?'),
    options: [
      no(
        t('Trocar a associação para FetchType.EAGER.', 'Switch the association to FetchType.EAGER.'),
        t('Carrega itens em todos os usos da entidade e muitas vezes continua gerando N+1.', 'It loads items on every use of the entity and often still produces N+1.'),
      ),
      ok(t('Buscar pedidos e itens juntos: JOIN FETCH na consulta ou @EntityGraph no repositório.', 'Fetch orders and items together: JOIN FETCH in the query or @EntityGraph on the repository.')),
      no(
        t('Ativar o cache de segundo nível para itens.', 'Enable the second-level cache for items.'),
        t('Mascara o problema e não ajuda na primeira carga.', 'It masks the problem and does not help on the first load.'),
      ),
      no(
        t('Aumentar o pool de conexões.', 'Enlarge the connection pool.'),
        t('As 101 consultas continuam sendo feitas.', 'The 101 queries still happen.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O problema N+1 nasce de 1 consulta da lista + 1 por item. Buscar a associação na mesma consulta (ou em lote) resolve.',
      'The N+1 problem comes from 1 list query + 1 per element. Fetching the association in the same query (or in batches) solves it.',
    ),
  },
  {
    id: 'arch-hexagonal-port',
    category: 'architecture',
    difficulty: 'intermediate',
    scenario: true,
    title: t('Onde mora a interface?', 'Where does the interface live?'),
    context: t(
      'Em uma arquitetura hexagonal, o caso de uso FinalizarCompra precisa cobrar o cliente por um provedor de pagamentos externo.',
      'In a hexagonal architecture, the Checkout use case must charge the customer through an external payment provider.',
    ),
    question: t('Onde a interface GatewayDePagamento deve ser declarada?', 'Where should the PaymentGateway interface be declared?'),
    options: [
      no(
        t('Na camada de infraestrutura, junto do cliente HTTP do provedor.', 'In the infrastructure layer, next to the provider\'s HTTP client.'),
        t('O núcleo passaria a depender da infraestrutura, invertendo a regra de dependência.', 'The core would depend on infrastructure, inverting the dependency rule.'),
      ),
      no(
        t('No controller REST.', 'In the REST controller.'),
        t('O controller é um adaptador de entrada; não deve definir contratos de saída do núcleo.', 'The controller is an inbound adapter; it should not define the core\'s outbound contracts.'),
      ),
      no(
        t('Em uma biblioteca do próprio provedor de pagamentos.', 'In the payment provider\'s own library.'),
        t('Prenderia o domínio a um fornecedor específico.', 'It would tie the domain to a specific vendor.'),
      ),
      ok(t('No núcleo (aplicação/domínio), como porta; a infraestrutura fornece o adaptador que a implementa.', 'In the core (application/domain), as a port; infrastructure provides the adapter that implements it.')),
    ],
    answer: 3,
    explanation: t(
      'Portas pertencem ao núcleo e são escritas na linguagem do domínio. Adaptadores dependem delas, nunca o contrário.',
      'Ports belong to the core and are written in domain language. Adapters depend on them, never the other way around.',
    ),
  },
  {
    id: 'ms-bff',
    category: 'microservices',
    difficulty: 'intermediate',
    scenario: true,
    title: t('Web e mobile com necessidades diferentes', 'Web and mobile with different needs'),
    context: t(
      'O app mobile precisa de respostas compactas agregando três serviços; o site web precisa de dados detalhados de outros dois. Um único gateway genérico acumula regras de ambos.',
      'The mobile app needs compact responses aggregating three services; the website needs detailed data from two others. A single generic gateway accumulates rules for both.',
    ),
    question: t('Qual padrão atende melhor?', 'Which pattern fits best?'),
    options: [
      ok(t('Backend for Frontend: um backend de agregação por tipo de cliente.', 'Backend for Frontend: one aggregation backend per client type.')),
      no(
        t('Os clientes chamam os cinco serviços diretamente.', 'Clients call the five services directly.'),
        t('Aumenta chamadas pela rede do cliente e o acopla à organização interna dos serviços.', 'It increases client network calls and couples clients to the internal service layout.'),
      ),
      no(
        t('Um banco de dados compartilhado entre web e mobile.', 'A database shared between web and mobile.'),
        t('Clientes não devem acessar bancos; isso não trata a agregação.', 'Clients must not access databases; it does not address aggregation.'),
      ),
      no(
        t('Fundir os cinco serviços em um.', 'Merge the five services into one.'),
        t('Desfaz a separação de domínios por um problema de apresentação.', 'It undoes domain separation to solve a presentation problem.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Cada BFF é moldado para a experiência do seu cliente e mantido pela equipe desse frontend, sem inflar um gateway comum.',
      'Each BFF is shaped for its client\'s experience and owned by that frontend\'s team, without bloating a shared gateway.',
    ),
  },
  {
    id: 'db-composite-index',
    category: 'databases',
    difficulty: 'intermediate',
    title: t('Ordem do índice composto', 'Composite index order'),
    context: t(
      'Existe um índice em pedidos(cliente_id, criado_em). A consulta lenta é WHERE criado_em > ? (sem filtrar cliente_id).',
      'There is an index on orders(customer_id, created_at). The slow query is WHERE created_at > ? (without filtering customer_id).',
    ),
    question: t('Por que o índice não ajuda bem essa consulta?', 'Why does the index not help this query well?'),
    options: [
      no(
        t('Índices não funcionam com datas.', 'Indexes do not work with dates.'),
        t('Datas são indexáveis normalmente.', 'Dates are indexable as usual.'),
      ),
      no(
        t('Índices só servem para igualdade, nunca para intervalo.', 'Indexes only serve equality, never ranges.'),
        t('B-trees atendem intervalos muito bem, desde que a coluna seja prefixo do índice.', 'B-trees handle ranges very well, as long as the column is an index prefix.'),
      ),
      ok(t('O índice é ordenado primeiro por cliente_id; sem filtrar a primeira coluna, o banco não usa bem a ordenação por data.', 'The index is ordered by customer_id first; without filtering the leading column, the database cannot use the date order well.')),
      no(
        t('Porque o índice tem mais de uma coluna.', 'Because the index has more than one column.'),
        t('Índices compostos são úteis; a questão é a ordem das colunas.', 'Composite indexes are useful; the issue is column order.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Regra do prefixo à esquerda: o índice (a, b) serve filtros em a, ou em a e b. Para filtrar só b, é preciso um índice que comece por b.',
      'Leftmost-prefix rule: index (a, b) serves filters on a, or on a and b. To filter only b, you need an index starting with b.',
    ),
  },
  {
    id: 'msg-idempotent-consumer',
    category: 'messaging',
    difficulty: 'intermediate',
    title: t('Mensagem duplicada', 'Duplicate message'),
    context: t(
      'O broker garante entrega "pelo menos uma vez". O consumidor credita pontos de fidelidade e, após um reprocessamento, um cliente recebeu pontos em dobro.',
      'The broker guarantees "at-least-once" delivery. The consumer credits loyalty points and, after a redelivery, a customer got double points.',
    ),
    question: t('Qual é a solução adequada?', 'What is the proper solution?'),
    options: [
      no(
        t('Configurar o broker para "exatamente uma vez" e não mudar o consumidor.', 'Configure the broker for "exactly once" and leave the consumer unchanged.'),
        t('Mesmo quando existe, essa garantia raramente cobre efeitos fora do broker (como o banco do consumidor).', 'Even when available, that guarantee rarely covers effects outside the broker (such as the consumer\'s database).'),
      ),
      ok(t('Tornar o consumidor idempotente: registrar o ID da mensagem processada na mesma transação do crédito.', 'Make the consumer idempotent: record the processed message ID in the same transaction as the credit.')),
      no(
        t('Desligar as confirmações (acks).', 'Turn acknowledgments off.'),
        t('Trocaria duplicatas por perdas de mensagens.', 'It would trade duplicates for lost messages.'),
      ),
      no(
        t('Processar as mensagens duas vezes e descontar a diferença.', 'Process messages twice and subtract the difference.'),
        t('Não há como saber quantas entregas ocorrerão.', 'There is no way to know how many deliveries will happen.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Com entrega pelo menos uma vez, duplicatas são normais. Guardar o ID processado (com restrição de unicidade) torna o reprocessamento inofensivo.',
      'With at-least-once delivery, duplicates are normal. Storing the processed ID (with a uniqueness constraint) makes redelivery harmless.',
    ),
  },
  {
    id: 'msg-partition-order',
    category: 'messaging',
    difficulty: 'intermediate',
    scenario: true,
    title: t('Eventos fora de ordem', 'Out-of-order events'),
    context: t(
      'Eventos PedidoCriado, PedidoPago e PedidoEnviado são publicados em um tópico Kafka com 12 partições, sem chave. Consumidores às vezes veem "Enviado" antes de "Pago".',
      'OrderCreated, OrderPaid and OrderShipped events are published to a 12-partition Kafka topic, without a key. Consumers sometimes see "Shipped" before "Paid".',
    ),
    question: t('Como garantir a ordem dos eventos de um mesmo pedido?', 'How do you guarantee the order of events for the same order?'),
    options: [
      no(
        t('Reduzir o tópico para 1 partição.', 'Reduce the topic to 1 partition.'),
        t('Garante a ordem, mas elimina o paralelismo de consumo; é desproporcional.', 'It guarantees order but removes consumer parallelism; it is disproportionate.'),
      ),
      no(
        t('Ordenar no consumidor pelo horário do produtor.', 'Sort on the consumer by producer timestamp.'),
        t('Relógios de máquinas diferentes divergem e o consumidor não sabe quando esperar.', 'Clocks on different machines drift and the consumer cannot know how long to wait.'),
      ),
      ok(t('Publicar com o ID do pedido como chave: o Kafka ordena dentro de cada partição.', 'Publish with the order ID as the key: Kafka keeps order within each partition.')),
      no(
        t('Aumentar para 48 partições.', 'Increase to 48 partitions.'),
        t('Mais partições sem chave espalham ainda mais os eventos.', 'More partitions without a key spread events even further.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'O Kafka só garante ordem dentro de uma partição. A mesma chave sempre vai para a mesma partição, preservando a sequência por pedido.',
      'Kafka only guarantees order within a partition. The same key always lands on the same partition, preserving per-order sequence.',
    ),
  },
  {
    id: 'sec-token-storage',
    category: 'security',
    difficulty: 'intermediate',
    title: t('Token no localStorage', 'Token in localStorage'),
    context: t('Uma SPA guarda o access token no localStorage e o envia no cabeçalho Authorization.', 'A SPA stores the access token in localStorage and sends it in the Authorization header.'),
    question: t('Qual é o principal risco dessa escolha?', 'What is the main risk of this choice?'),
    options: [
      no(
        t('O token é enviado automaticamente a qualquer site, facilitando CSRF.', 'The token is sent automatically to any site, enabling CSRF.'),
        t('Envio automático é comportamento de cookies; o localStorage nunca é enviado sozinho.', 'Automatic sending is cookie behavior; localStorage is never sent on its own.'),
      ),
      no(
        t('O token some ao fechar a aba.', 'The token disappears when the tab closes.'),
        t('Esse é o comportamento do sessionStorage.', 'That is sessionStorage behavior.'),
      ),
      ok(t('Qualquer script injetado por XSS consegue ler e exfiltrar o token.', 'Any script injected through XSS can read and exfiltrate the token.')),
      no(
        t('O localStorage limita valores a 4 KB.', 'localStorage limits values to 4 KB.'),
        t('O limite de 4 KB é de cookies; o localStorage costuma oferecer alguns MB.', 'The 4 KB limit applies to cookies; localStorage usually offers a few MB.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'O localStorage é acessível a todo JavaScript da origem. Cookies HttpOnly (com SameSite e proteção CSRF) ou o padrão BFF reduzem a exposição.',
      'localStorage is readable by all JavaScript on the origin. HttpOnly cookies (with SameSite and CSRF protection) or the BFF pattern reduce exposure.',
    ),
  },
  {
    id: 'patterns-decorator',
    category: 'patterns',
    difficulty: 'intermediate',
    title: t('Comportamentos empilháveis', 'Stackable behaviors'),
    context: t(
      'Um RepositorioDeProdutos precisa ganhar, de forma opcional e em qualquer combinação, cache, métricas e retry, sem alterar a classe original.',
      'A ProductRepository must optionally gain caching, metrics and retry, in any combination, without changing the original class.',
    ),
    question: t('Qual padrão se encaixa?', 'Which pattern fits?'),
    options: [
      no(
        t('Template Method.', 'Template Method.'),
        t('Fixa as variações por herança em tempo de compilação; combinar três comportamentos exigiria uma subclasse por combinação.', 'It fixes variations through inheritance at compile time; combining three behaviors would need a subclass per combination.'),
      ),
      ok(t('Decorator: cada comportamento envolve a mesma interface e pode ser empilhado.', 'Decorator: each behavior wraps the same interface and can be stacked.')),
      no(
        t('Factory Method.', 'Factory Method.'),
        t('Decide qual objeto criar, não acrescenta comportamento a um existente.', 'It decides which object to create; it does not add behavior to an existing one.'),
      ),
      no(
        t('Singleton.', 'Singleton.'),
        t('Não tem relação com composição de comportamentos.', 'It is unrelated to composing behaviors.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Decorators implementam a mesma interface e delegam ao objeto envolvido; a combinação é montada na configuração, em qualquer ordem.',
      'Decorators implement the same interface and delegate to the wrapped object; the combination is assembled in configuration, in any order.',
    ),
  },
  {
    id: 'patterns-adapter',
    category: 'patterns',
    difficulty: 'intermediate',
    title: t('SDK com outra interface', 'An SDK with another interface'),
    context: t(
      'O sistema usa a interface Notificador.enviar(destino, mensagem). O SDK de um novo provedor de SMS expõe sendSms(SmsRequest) e retorna SmsResult.',
      'The system uses the Notifier.send(target, message) interface. A new SMS provider\'s SDK exposes sendSms(SmsRequest) and returns SmsResult.',
    ),
    question: t('Como integrar sem espalhar o SDK pelo código?', 'How do you integrate it without spreading the SDK through the code?'),
    options: [
      ok(t('Adapter: uma classe que implementa Notificador e traduz as chamadas para o SDK.', 'Adapter: a class that implements Notifier and translates calls to the SDK.')),
      no(
        t('Alterar Notificador para usar SmsRequest.', 'Change Notifier to use SmsRequest.'),
        t('Prende todos os usos ao formato de um fornecedor.', 'It ties every caller to one vendor\'s format.'),
      ),
      no(
        t('Observer.', 'Observer.'),
        t('Notifica interessados sobre eventos; não converte interfaces.', 'It notifies listeners about events; it does not convert interfaces.'),
      ),
      no(
        t('Chamar o SDK diretamente em cada serviço que envia SMS.', 'Call the SDK directly in every service that sends SMS.'),
        t('Espalha a dependência e dificulta trocar de provedor.', 'It spreads the dependency and makes switching providers hard.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'O Adapter isola o fornecedor em um ponto: trocar de provedor significa escrever outro adaptador.',
      'The Adapter isolates the vendor in one place: switching providers means writing another adapter.',
    ),
  },
  {
    id: 'solid-lsp',
    category: 'solid',
    difficulty: 'intermediate',
    title: t('Quadrado é um retângulo?', 'Is a square a rectangle?'),
    context: t(
      'Quadrado estende Retangulo e sobrescreve setLargura para também alterar a altura. Um teste que faz setLargura(5); setAltura(4) e espera área 20 falha com Quadrado.',
      'Square extends Rectangle and overrides setWidth to also change the height. A test doing setWidth(5); setHeight(4) expecting area 20 fails with Square.',
    ),
    question: t('Qual princípio foi violado?', 'Which principle was violated?'),
    options: [
      no(
        t('Responsabilidade Única.', 'Single Responsibility.'),
        t('A classe tem uma responsabilidade; o problema está na substituição.', 'The class has one responsibility; the problem is substitution.'),
      ),
      no(
        t('Inversão de Dependência.', 'Dependency Inversion.'),
        t('Não há dependência entre módulos de níveis diferentes envolvida.', 'No dependency between high- and low-level modules is involved.'),
      ),
      no(
        t('Aberto/Fechado.', 'Open/Closed.'),
        t('A extensão ocorreu sem editar a base; o problema é que ela quebrou o contrato.', 'The extension happened without editing the base; the problem is that it broke the contract.'),
      ),
      ok(t('Substituição de Liskov: a subclasse não pode ser usada onde a base é esperada.', 'Liskov Substitution: the subclass cannot be used where the base is expected.')),
    ],
    answer: 3,
    explanation: t(
      'Subtipos devem respeitar o contrato da base. Se largura e altura independentes fazem parte dele, Quadrado não deve herdar de Retangulo.',
      'Subtypes must honor the base contract. If independent width and height are part of it, Square should not inherit from Rectangle.',
    ),
  },
  {
    id: 'solid-dip',
    category: 'solid',
    difficulty: 'intermediate',
    title: t('new dentro do serviço', 'new inside the service'),
    context: t(
      'ServicoDeFaturas cria internamente new RepositorioMySql() e new ClienteSmtp(). Testar exige um banco MySQL e um servidor SMTP.',
      'InvoiceService internally creates new MySqlRepository() and new SmtpClient(). Testing requires a MySQL database and an SMTP server.',
    ),
    question: t('Qual mudança aplica a Inversão de Dependência?', 'Which change applies Dependency Inversion?'),
    options: [
      no(
        t('Tornar os dois objetos estáticos.', 'Make both objects static.'),
        t('Continua acoplado às implementações concretas, agora de forma global.', 'It remains coupled to concrete implementations, now globally.'),
      ),
      ok(t('Depender de abstrações (RepositorioDeFaturas, Notificador) recebidas pelo construtor.', 'Depend on abstractions (InvoiceRepository, Notifier) received through the constructor.')),
      no(
        t('Usar herança: ServicoDeFaturas estende RepositorioMySql.', 'Use inheritance: InvoiceService extends MySqlRepository.'),
        t('Aumenta o acoplamento em vez de invertê-lo.', 'It increases coupling instead of inverting it.'),
      ),
      no(
        t('Criar os objetos com reflection.', 'Create the objects with reflection.'),
        t('Muda a forma de criar, mas a dependência concreta continua.', 'It changes how objects are created, but the concrete dependency remains.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O serviço passa a depender de contratos; implementações reais ou dublês de teste são injetados de fora.',
      'The service now depends on contracts; real implementations or test doubles are injected from outside.',
    ),
  },
  {
    id: 'conc-deadlock',
    category: 'concurrency',
    difficulty: 'intermediate',
    title: t('Transferências travadas', 'Stuck transfers'),
    context: t(
      'transferir(origem, destino) bloqueia a conta origem e depois a destino. Duas transferências simultâneas A→B e B→A às vezes nunca terminam.',
      'transfer(from, to) locks the source account and then the target. Two simultaneous transfers A→B and B→A sometimes never finish.',
    ),
    question: t('Qual correção elimina o problema?', 'Which fix eliminates the problem?'),
    options: [
      ok(t('Adquirir os bloqueios sempre na mesma ordem global (por exemplo, pelo menor ID).', 'Always acquire locks in the same global order (e.g. lowest ID first).')),
      no(
        t('Aumentar o número de threads.', 'Increase the number of threads.'),
        t('Mais threads não desfazem uma espera circular.', 'More threads do not break a circular wait.'),
      ),
      no(
        t('Chamar Thread.sleep entre os dois bloqueios.', 'Call Thread.sleep between the two locks.'),
        t('Torna o deadlock menos frequente, não impossível.', 'It makes the deadlock rarer, not impossible.'),
      ),
      no(
        t('Declarar os saldos como volatile.', 'Declare balances as volatile.'),
        t('volatile trata de visibilidade; não altera a ordem dos bloqueios.', 'volatile is about visibility; it does not change lock order.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Deadlock exige espera circular. Com uma ordem global de aquisição, nenhuma thread espera por um bloqueio "anterior" ao que já tem.',
      'Deadlock requires a circular wait. With a global acquisition order, no thread waits for a lock "before" one it already holds.',
    ),
  },
  {
    id: 'perf-cache-aside',
    category: 'performance',
    difficulty: 'intermediate',
    scenario: true,
    title: t('Catálogo muito lido', 'A heavily read catalog'),
    context: t(
      'O catálogo de produtos recebe 5 mil leituras por segundo e muda poucas vezes por hora. O banco está saturado de consultas iguais.',
      'The product catalog receives 5,000 reads per second and changes a few times per hour. The database is saturated with identical queries.',
    ),
    question: t('Qual abordagem é mais adequada?', 'Which approach fits best?'),
    options: [
      no(
        t('Escrever no cache e no banco em uma transação distribuída.', 'Write to the cache and the database in a distributed transaction.'),
        t('Complexidade alta para dados que mudam pouco; a leitura é o gargalo.', 'High complexity for rarely changing data; reads are the bottleneck.'),
      ),
      no(
        t('Cache sem expiração, nunca invalidado.', 'A cache with no expiry, never invalidated.'),
        t('Mostraria preços e estoques desatualizados indefinidamente.', 'It would show stale prices and stock forever.'),
      ),
      ok(t('Cache-aside: ler do cache, buscar no banco em caso de miss, com TTL e invalidação ao alterar o produto.', 'Cache-aside: read from cache, fall back to the database on a miss, with a TTL and invalidation on product change.')),
      no(
        t('Criar uma réplica do banco para cada instância da aplicação.', 'Create a database replica for each application instance.'),
        t('Custo alto e replicação para cada instância; o cache resolve com muito menos.', 'Costly, with replication per instance; a cache solves it with much less.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Com leitura muito maior que escrita, o cache absorve quase todas as consultas. TTL e invalidação limitam a defasagem.',
      'With reads far outnumbering writes, the cache absorbs almost every query. TTL and invalidation bound staleness.',
    ),
  },
  {
    id: 'perf-virtual-scroll',
    category: 'performance',
    difficulty: 'intermediate',
    title: t('Tabela com 10 mil linhas', 'A table with 10,000 rows'),
    context: t('Uma tela Angular renderiza 10 mil linhas de uma vez; rolar e digitar ficam travados.', 'An Angular screen renders 10,000 rows at once; scrolling and typing lag.'),
    question: t('Qual técnica ataca a causa?', 'Which technique addresses the cause?'),
    options: [
      no(
        t('Trocar a tabela por divs.', 'Replace the table with divs.'),
        t('O número de elementos no DOM continua o mesmo.', 'The number of DOM elements stays the same.'),
      ),
      no(
        t('Envolver tudo em setTimeout.', 'Wrap everything in setTimeout.'),
        t('Apenas adia o mesmo custo de renderização.', 'It only postpones the same rendering cost.'),
      ),
      no(
        t('Usar ChangeDetectionStrategy.Default.', 'Use ChangeDetectionStrategy.Default.'),
        t('Aumenta as verificações em vez de reduzi-las.', 'It increases checks instead of reducing them.'),
      ),
      ok(t('Virtualização (ex.: CDK virtual scroll) ou paginação: renderizar só o que está visível.', 'Virtualization (e.g. CDK virtual scroll) or pagination: render only what is visible.')),
    ],
    answer: 3,
    explanation: t(
      'O custo está no tamanho do DOM. Virtualizar mantém algumas dezenas de linhas no DOM, independentemente do total.',
      'The cost is DOM size. Virtualization keeps a few dozen rows in the DOM, regardless of the total.',
    ),
  },
  {
    id: 'res-backoff-jitter',
    category: 'resilience',
    difficulty: 'intermediate',
    title: t('Retries sincronizados', 'Synchronized retries'),
    context: t(
      'Após uma queda de 10 s no serviço de estoque, 2 mil clientes repetem as chamadas exatamente a cada 1, 2 e 4 s. O serviço volta e cai de novo.',
      'After a 10 s outage of the inventory service, 2,000 clients retry exactly every 1, 2 and 4 s. The service comes back and falls over again.',
    ),
    question: t('O que falta na política de retry?', 'What is missing from the retry policy?'),
    options: [
      no(
        t('Diminuir o intervalo para 100 ms.', 'Reduce the interval to 100 ms.'),
        t('Aumentaria a pressão sobre o serviço que está se recuperando.', 'It would increase pressure on a recovering service.'),
      ),
      ok(t('Jitter: aleatoriedade nos intervalos para que os clientes não repitam ao mesmo tempo.', 'Jitter: randomness in the intervals so clients do not retry at the same time.')),
      no(
        t('Retry infinito.', 'Infinite retries.'),
        t('Sem limite, a carga extra nunca cessa.', 'Without a limit, the extra load never stops.'),
      ),
      no(
        t('Remover o backoff exponencial.', 'Remove exponential backoff.'),
        t('O backoff é parte da solução; o problema é a sincronização.', 'Backoff is part of the solution; the problem is synchronization.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Backoff exponencial sem jitter mantém os clientes em ondas sincronizadas. O jitter espalha as tentativas no tempo.',
      'Exponential backoff without jitter keeps clients in synchronized waves. Jitter spreads the attempts over time.',
    ),
  },
  {
    id: 'dist-idempotency-key',
    category: 'distributed',
    difficulty: 'intermediate',
    scenario: true,
    title: t('Pagamento cobrado duas vezes', 'Payment charged twice'),
    context: t(
      'O app envia POST /pagamentos, a conexão cai antes da resposta e o app repete a chamada. O cliente foi cobrado duas vezes.',
      'The app sends POST /payments, the connection drops before the response and the app retries. The customer was charged twice.',
    ),
    question: t('Como tornar a repetição segura?', 'How do you make the retry safe?'),
    options: [
      no(
        t('Trocar POST por GET.', 'Replace POST with GET.'),
        t('GET não deve ter efeitos colaterais; não serve para criar pagamentos.', 'GET must not have side effects; it is not for creating payments.'),
      ),
      no(
        t('Proibir o app de repetir chamadas.', 'Forbid the app from retrying.'),
        t('O cliente fica sem saber se pagou; falhas de rede são inevitáveis.', 'The customer would not know whether they paid; network failures are inevitable.'),
      ),
      ok(t('Chave de idempotência: o cliente gera um ID por operação e o servidor devolve o mesmo resultado ao recebê-lo de novo.', 'Idempotency key: the client generates one ID per operation and the server returns the same result when it sees it again.')),
      no(
        t('Aumentar o timeout do app para 5 minutos.', 'Raise the app timeout to 5 minutes.'),
        t('Quedas de conexão continuam acontecendo, e a experiência piora.', 'Connections still drop, and the experience gets worse.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'O servidor guarda chave e resultado. Uma repetição com a mesma chave recebe a resposta original, sem nova cobrança.',
      'The server stores the key and the result. A retry with the same key gets the original response, without a new charge.',
    ),
  },
];
