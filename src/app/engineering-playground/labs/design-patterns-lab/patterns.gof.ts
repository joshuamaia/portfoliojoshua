import { l } from '../../lab.model';
import { PatternInfo } from './pattern.model';

/** Textos e exemplos Java dos 22 padrões GoF (o TypeScript exibido é o código executado na demonstração) */
export const GOF_PATTERNS: PatternInfo[] = [
  {
    id: 'singleton', name: 'Singleton', category: 'creational',
    summary: l('Garante uma única instância de uma classe, com um ponto de acesso conhecido.', 'Guarantees a single instance of a class, with a known access point.'),
    problem: l('Vários módulos precisam enxergar o mesmo recurso (configuração, registro, pool), mas cada um cria o seu.', 'Several modules need to see the same resource (configuration, registry, pool), but each one creates its own.'),
    without: l('Cada módulo instancia AppConfig: uma alteração feita por um não chega ao outro.', 'Each module instantiates AppConfig: a change made by one never reaches the other.'),
    with: l('O construtor é privado e get() devolve sempre a mesma instância.', 'The constructor is private and get() always returns the same instance.'),
    pros: [l('Estado único e consistente', 'Single, consistent state'), l('Criação adiada até o primeiro uso', 'Creation deferred until first use')],
    cons: [l('É estado global: dificulta testes e esconde dependências', 'It is global state: it hurts testing and hides dependencies'), l('Em Java, exige cuidado com concorrência', 'In Java, it needs care with concurrency')],
    uses: [l('Configuração carregada uma vez', 'Configuration loaded once'), l('Beans de escopo singleton do Spring, gerenciados pelo contêiner', 'Spring singleton-scoped beans, managed by the container')],
    avoid: l('Quando há injeção de dependências: deixe o contêiner controlar o ciclo de vida em vez de chamar get() pelo código.', 'When dependency injection is available: let the container own the lifecycle instead of calling get() all over the code.'),
    java: `public enum ConfigRegistry {
  INSTANCE; // a JVM garante uma única instância, inclusive com threads

  private volatile int timeout = 10;

  public int timeout() { return timeout; }
  public void setTimeout(int seconds) { this.timeout = seconds; }
}

// uso
int t = ConfigRegistry.INSTANCE.timeout();`,
  },
  {
    id: 'factory-method', name: 'Factory Method', category: 'creational',
    summary: l('Deixa as subclasses decidirem qual objeto criar, mantendo o fluxo comum na classe base.', 'Lets subclasses decide which object to create, keeping the shared flow in the base class.'),
    problem: l('O mesmo switch de criação aparece em vários pontos e sempre falta um caso em algum deles.', 'The same creation switch shows up in several places and one of them always misses a case.'),
    without: l('Enviar e pré-visualizar têm, cada um, o seu switch. "Push" foi esquecido na pré-visualização.', 'Send and preview each have their own switch. "Push" was forgotten in the preview.'),
    with: l('Cada Notifier sabe criar o seu canal; o cliente usa só a abstração.', 'Each Notifier knows how to create its channel; the client only uses the abstraction.'),
    pros: [l('Tipo novo sem alterar o código existente', 'New types without changing existing code'), l('A criação fica em um só lugar', 'Creation lives in one place')],
    cons: [l('Uma subclasse a mais para cada produto', 'One more subclass per product')],
    uses: [l('Frameworks que delegam a criação à aplicação', 'Frameworks that delegate creation to the application'), l('Canais de notificação, exportadores, conectores', 'Notification channels, exporters, connectors')],
    avoid: l('Se só existe um tipo de produto, ou se uma função simples que devolve o objeto já resolve.', 'If there is only one kind of product, or if a simple function returning the object is enough.'),
    java: `abstract class Notifier {
  protected abstract Channel createChannel();

  public final String preview(String text) {
    return createChannel().render(text);
  }
}

class PushNotifier extends Notifier {
  @Override
  protected Channel createChannel() {
    return text -> "Push: " + text.substring(0, Math.min(40, text.length()));
  }
}`,
  },
  {
    id: 'abstract-factory', name: 'Abstract Factory', category: 'creational',
    summary: l('Cria famílias de objetos relacionados que precisam ser usados juntos.', 'Creates families of related objects that must be used together.'),
    problem: l('Imposto e formato da fatura dependem da região; trocar um e esquecer o outro gera uma fatura errada.', 'Invoice tax and format depend on the region; switching one and forgetting the other produces a wrong invoice.'),
    without: l('Cada parte é trocada separadamente: imposto europeu com formato brasileiro.', 'Each part is switched separately: European tax with the Brazilian format.'),
    with: l('A fábrica da região entrega a família completa, sempre coerente.', "The region's factory delivers the whole family, always coherent."),
    pros: [l('Famílias consistentes por construção', 'Consistent families by construction'), l('Trocar a família é trocar um objeto', 'Switching the family means switching one object')],
    cons: [l('Incluir um produto novo muda todas as fábricas', 'Adding a new product changes every factory')],
    uses: [l('Regras por país ou por cliente', 'Rules per country or per customer'), l('Kits de interface e drivers de banco', 'UI kits and database drivers')],
    avoid: l('Quando os objetos não precisam combinar entre si: use fábricas independentes.', 'When the objects do not need to match each other: use independent factories.'),
    java: `interface RegionFactory {
  TaxRule createTax();
  InvoiceFormatter createFormatter();
}

class EuropeFactory implements RegionFactory {
  public TaxRule createTax() { return v -> v.multiply(new BigDecimal("0.21")); }
  public InvoiceFormatter createFormatter() { return v -> "EUR " + v; }
}

class Checkout {
  private final RegionFactory factory;
  Checkout(RegionFactory factory) { this.factory = factory; }

  String invoice(BigDecimal total) {
    var tax = factory.createTax().apply(total);
    return factory.createFormatter().format(total.add(tax));
  }
}`,
  },
  {
    id: 'builder', name: 'Builder', category: 'creational',
    summary: l('Monta um objeto complexo passo a passo e só o entrega quando é válido.', 'Assembles a complex object step by step and only delivers it when it is valid.'),
    problem: l('Construtores com muitos parâmetros do mesmo tipo são fáceis de chamar na ordem errada.', 'Constructors with many parameters of the same type are easy to call in the wrong order.'),
    without: l('Timeout e tentativas trocados de lugar: o código compila e falha em produção.', 'Timeout and retries swapped: the code compiles and fails in production.'),
    with: l('Cada valor tem nome, e build() valida antes de criar o objeto imutável.', 'Each value has a name, and build() validates before creating the immutable object.'),
    pros: [l('Leitura clara na chamada', 'Clear at the call site'), l('Objeto final imutável e validado', 'Immutable, validated result')],
    cons: [l('Mais código para manter', 'More code to maintain')],
    uses: [l('Requisições HTTP, consultas, objetos de teste', 'HTTP requests, queries, test objects'), l('Lombok @Builder, StringBuilder, HttpRequest.newBuilder()', 'Lombok @Builder, StringBuilder, HttpRequest.newBuilder()')],
    avoid: l('Objetos com dois ou três campos obrigatórios: um record ou construtor basta.', 'Objects with two or three required fields: a record or constructor is enough.'),
    java: `HttpRequest request = new RequestBuilder("POST", "/orders")
    .withBody("{\\"id\\":1}")
    .withTimeout(Duration.ofSeconds(3))
    .withRetries(2)
    .build();

// dentro do builder
public HttpRequest build() {
  if (method.equals("GET") && body != null) {
    throw new IllegalStateException("GET does not accept a body");
  }
  return new HttpRequest(method, url, body, timeout, retries); // record imutável
}`,
  },
  {
    id: 'prototype', name: 'Prototype', category: 'creational',
    summary: l('Cria objetos copiando um modelo existente, que sabe se clonar corretamente.', 'Creates objects by copying an existing template that knows how to clone itself correctly.'),
    problem: l('Copiar um objeto por fora costuma copiar só as referências internas.', 'Copying an object from the outside usually copies only the inner references.'),
    without: l('A cópia rasa divide a lista de filtros com o original: editar uma muda as duas.', 'The shallow copy shares the filter list with the original: editing one changes both.'),
    with: l('clone() copia também as partes internas.', 'clone() also copies the inner parts.'),
    pros: [l('Evita reconstruir objetos caros', 'Avoids rebuilding expensive objects'), l('A regra de cópia fica no próprio objeto', 'The copy rule lives in the object itself')],
    cons: [l('Referências circulares complicam a cópia profunda', 'Circular references complicate deep copies')],
    uses: [l('Modelos de relatório e documentos', 'Report and document templates'), l('Configurações de base com pequenas variações', 'Base configurations with small variations')],
    avoid: l('Com objetos imutáveis: podem ser compartilhados sem cópia.', 'With immutable objects: they can be shared without copying.'),
    java: `class ReportTemplate {
  private final String title;
  private final List<String> filters;

  ReportTemplate(String title, List<String> filters) {
    this.title = title;
    this.filters = new ArrayList<>(filters); // cópia defensiva
  }

  // construtor de cópia: preferível a Object.clone()
  ReportTemplate copy() { return new ReportTemplate(title, filters); }
}`,
  },
  {
    id: 'adapter', name: 'Adapter', category: 'structural',
    summary: l('Converte a interface de uma classe na interface que o cliente espera.', 'Converts the interface of a class into the one the client expects.'),
    problem: l('Uma biblioteca legada usa outras unidades, nomes e códigos de resposta.', 'A legacy library uses different units, names and response codes.'),
    without: l('O cliente envia reais onde a biblioteca espera centavos e não entende a resposta.', 'The client sends reais where the library expects cents, and misreads the answer.'),
    with: l('O adaptador converte a unidade e traduz o código num só lugar.', 'The adapter converts the unit and translates the code in a single place.'),
    pros: [l('Isola o legado do domínio', 'Isolates legacy code from the domain'), l('Trocar de fornecedor muda só o adaptador', 'Changing vendors only changes the adapter')],
    cons: [l('Mais uma camada de indireção', 'One more layer of indirection')],
    uses: [l('Integração com sistemas legados e SDKs', 'Integration with legacy systems and SDKs'), l('Portas e adaptadores (arquitetura hexagonal)', 'Ports and adapters (hexagonal architecture)')],
    avoid: l('Se você controla as duas pontas: ajuste a interface original.', 'If you control both ends: change the original interface.'),
    java: `@Component
class LegacyPaymentsAdapter implements PaymentGateway {
  private final LegacyPayments legacy;

  LegacyPaymentsAdapter(LegacyPayments legacy) { this.legacy = legacy; }

  @Override
  public PaymentResult pay(BigDecimal reais) {
    long cents = reais.movePointRight(2).longValueExact();
    String code = legacy.executar(cents);
    return new PaymentResult("COD:00".equals(code));
  }
}`,
  },
  {
    id: 'bridge', name: 'Bridge', category: 'structural',
    summary: l('Separa duas dimensões que variam de forma independente e as liga por composição.', 'Separates two dimensions that vary independently and links them by composition.'),
    problem: l('Tipos de mensagem × canais de envio: com herança, o número de classes se multiplica.', 'Message types × delivery channels: with inheritance, the number of classes multiplies.'),
    without: l('Uma classe para cada combinação; as de SMS ainda não foram escritas.', 'One class per combination; the SMS ones have not been written yet.'),
    with: l('A mensagem recebe o transporte: qualquer tipo funciona com qualquer canal.', 'The message receives the transport: any type works with any channel.'),
    pros: [l('m + n classes em vez de m × n', 'm + n classes instead of m × n'), l('As duas dimensões evoluem separadas', 'Both dimensions evolve separately')],
    cons: [l('Exige reconhecer as duas dimensões cedo', 'Requires spotting both dimensions early')],
    uses: [l('JDBC: API única, drivers por banco', 'JDBC: a single API, one driver per database'), l('Notificações, relatórios, renderização', 'Notifications, reports, rendering')],
    avoid: l('Quando só uma das dimensões varia de fato.', 'When only one of the dimensions really varies.'),
    java: `abstract class Message {
  protected final Transport transport;
  protected Message(Transport transport) { this.transport = transport; }
  abstract String send(String text);
}

class Alert extends Message {
  Alert(Transport transport) { super(transport); }
  String send(String text) { return transport.deliver("[!] " + text); }
}

new Alert(new SmsTransport()).send("CPU 97%");`,
  },
  {
    id: 'composite', name: 'Composite', category: 'structural',
    summary: l('Trata objetos individuais e grupos de objetos pela mesma interface.', 'Treats individual objects and groups of objects through the same interface.'),
    problem: l('O total de um pedido com caixas dentro de caixas exige percorrer uma árvore.', 'The total of an order with boxes inside boxes requires walking a tree.'),
    without: l('Laços aninhados até certo nível: o que estiver mais fundo é ignorado.', 'Nested loops down to a certain level: anything deeper is ignored.'),
    with: l('Produto e caixa têm total(): a recursão cobre qualquer profundidade.', 'Products and boxes both have total(): recursion covers any depth.'),
    pros: [l('O cliente não distingue folha de grupo', 'The client does not tell leaves from groups'), l('Novos tipos de item sem mudar o cliente', 'New item types without changing the client')],
    cons: [l('Difícil restringir quais itens cabem em cada grupo', 'Hard to restrict which items fit in each group')],
    uses: [l('Menus, organogramas, sistemas de arquivos', 'Menus, org charts, file systems'), l('Árvore de componentes do Angular e do DOM', 'The Angular component tree and the DOM')],
    avoid: l('Se a estrutura é plana: uma lista resolve.', 'If the structure is flat: a list is enough.'),
    java: `sealed interface OrderPart permits Product, Box {
  BigDecimal total();
}

record Product(BigDecimal price) implements OrderPart {
  public BigDecimal total() { return price; }
}

record Box(List<OrderPart> parts) implements OrderPart {
  public BigDecimal total() {
    return parts.stream().map(OrderPart::total).reduce(BigDecimal.ZERO, BigDecimal::add);
  }
}`,
  },
  {
    id: 'decorator', name: 'Decorator', category: 'structural',
    summary: l('Acrescenta comportamentos a um objeto envolvendo-o em outros com a mesma interface.', 'Adds behavior to an object by wrapping it in others with the same interface.'),
    problem: l('Cache, retry e métricas são opcionais e combináveis; com flags, a função vira um emaranhado.', 'Cache, retry and metrics are optional and combinable; with flags, the function becomes a tangle.'),
    without: l('Um parâmetro e um if para cada comportamento, dentro da mesma função.', 'One parameter and one if per behavior, inside the same function.'),
    with: l('Cada comportamento é uma camada; a composição é decidida em tempo de execução.', 'Each behavior is a layer; the composition is decided at run time.'),
    pros: [l('Responsabilidades separadas e combináveis', 'Separate, combinable responsibilities'), l('Não altera a classe original', 'Does not change the original class')],
    cons: [l('A ordem das camadas muda o resultado', 'The order of the layers changes the result'), l('Muitas camadas dificultam a depuração', 'Many layers make debugging harder')],
    uses: [l('InputStream do Java, interceptors HTTP do Angular', "Java's InputStream, Angular HTTP interceptors"), l('@Cacheable e @Transactional (via proxies)', '@Cacheable and @Transactional (through proxies)')],
    avoid: l('Quando a combinação é fixa: escreva uma classe só.', 'When the combination is fixed: write a single class.'),
    java: `class CacheClient implements HttpClient {
  private final HttpClient inner;
  private final Map<String, String> entries = new ConcurrentHashMap<>();

  CacheClient(HttpClient inner) { this.inner = inner; }

  public String get(String url) {
    return entries.computeIfAbsent(url, inner::get);
  }
}

HttpClient client = new MetricsClient(new CacheClient(new RetryClient(new RealClient())));`,
  },
  {
    id: 'facade', name: 'Facade', category: 'structural',
    summary: l('Oferece uma interface simples para um conjunto de subsistemas.', 'Offers a simple interface to a set of subsystems.'),
    problem: l('Comprar envolve estoque, pagamento e envio, numa ordem certa e com tratamento de falha.', 'Buying involves stock, payment and shipping, in a given order and with failure handling.'),
    without: l('Cada tela repete a sequência; esta não devolve o estoque quando o cartão é recusado.', 'Each screen repeats the sequence; this one does not return the stock when the card is declined.'),
    with: l('CheckoutFacade.buy() concentra a ordem e a compensação.', 'CheckoutFacade.buy() holds the order of calls and the compensation.'),
    pros: [l('Cliente simples e desacoplado', 'Simple, decoupled client'), l('A regra de orquestração fica em um lugar', 'The orchestration rule lives in one place')],
    cons: [l('Pode virar um "objeto deus"', 'It may become a "god object"')],
    uses: [l('Serviços de aplicação', 'Application services'), l('SLF4J (fachada de logging)', 'SLF4J (a logging facade)')],
    avoid: l('Se só repassa a chamada para um único método.', 'If it just forwards the call to a single method.'),
    java: `@Service
class CheckoutFacade {
  private final Stock stock; private final Payments payments; private final Shipping shipping;
  // construtor omitido

  public boolean buy(Order order) {
    stock.reserve(order);
    try {
      payments.charge(order);
    } catch (DeclinedException e) {
      stock.release(order);
      return false;
    }
    shipping.schedule(order);
    return true;
  }
}`,
  },
  {
    id: 'flyweight', name: 'Flyweight', category: 'structural',
    summary: l('Compartilha o estado comum entre muitos objetos para gastar menos memória.', 'Shares the common state among many objects to use less memory.'),
    problem: l('Milhares de marcadores de mapa carregam, cada um, uma cópia da mesma textura.', 'Thousands of map markers each carry a copy of the same texture.'),
    without: l('Uma textura de 1 KiB alocada para cada marcador.', 'A 1 KiB texture allocated for every marker.'),
    with: l('O estilo é compartilhado; só a posição fica em cada marcador.', 'The style is shared; only the position stays in each marker.'),
    pros: [l('Menos memória e menos trabalho para o GC', 'Less memory and less work for the GC')],
    cons: [l('Separar estado interno e externo complica o modelo', 'Splitting intrinsic and extrinsic state complicates the model'), l('O estado compartilhado precisa ser imutável', 'The shared state must be immutable')],
    uses: [l('Integer.valueOf e o pool de strings do Java', "Java's Integer.valueOf and string pool"), l('Sprites em jogos, estilos de célula em planilhas', 'Game sprites, spreadsheet cell styles')],
    avoid: l('Com poucas instâncias: meça a memória antes de otimizar.', 'With few instances: measure memory before optimizing.'),
    java: `final class MarkerStyleFactory {
  private final Map<String, MarkerStyle> styles = new ConcurrentHashMap<>();

  MarkerStyle get(String kind) {
    return styles.computeIfAbsent(kind, MarkerStyle::load);
  }
}

// estado extrínseco em cada marcador; o intrínseco é compartilhado
record Marker(int x, int y, MarkerStyle style) {}`,
  },
  {
    id: 'proxy', name: 'Proxy', category: 'structural',
    summary: l('Coloca um substituto na frente de um objeto para controlar o acesso a ele.', 'Places a substitute in front of an object to control access to it.'),
    problem: l('Um relatório pesado é carregado sempre, e para qualquer perfil.', 'A heavy report is always loaded, and for any role.'),
    without: l('A consulta roda a cada abertura e ninguém confere a permissão.', 'The query runs on every opening and nobody checks the permission.'),
    with: l('O proxy confere o perfil e só carrega o relatório no primeiro acesso autorizado.', 'The proxy checks the role and only loads the report on the first authorized access.'),
    pros: [l('Controle de acesso e carga tardia sem tocar no objeto real', 'Access control and lazy loading without touching the real object')],
    cons: [l('Esconde custo: uma chamada simples pode disparar I/O', 'Hides cost: a simple call may trigger I/O')],
    uses: [l('Lazy loading do Hibernate', 'Hibernate lazy loading'), l('Proxies do Spring para segurança e transações', 'Spring proxies for security and transactions')],
    avoid: l('Se não há nada a controlar: a indireção só atrapalha.', 'If there is nothing to control: the indirection only gets in the way.'),
    java: `class SalaryReportProxy implements Report {
  private final Supplier<Report> loader;
  private final Security security;
  private Report real;

  // construtor omitido
  public synchronized String read() {
    security.require("MANAGER");          // proxy de proteção
    if (real == null) real = loader.get(); // proxy virtual
    return real.read();
  }
}`,
  },
  {
    id: 'chain-of-responsibility', name: 'Chain of Responsibility', category: 'behavioral',
    summary: l('Passa um pedido por uma cadeia de objetos até que um deles o resolva.', 'Passes a request along a chain of objects until one of them handles it.'),
    problem: l('A regra de aprovação muda com alçadas, férias e exceções.', 'The approval rule changes with limits, vacations and exceptions.'),
    without: l('Um if/else fixo envia o pedido ao gerente mesmo quando ele está de férias.', 'A fixed if/else sends the request to the manager even when they are on vacation.'),
    with: l('A cadeia é remontada sem o gerente e o pedido segue para o próximo.', 'The chain is rebuilt without the manager and the request moves on to the next one.'),
    pros: [l('Quem pede não conhece quem resolve', 'The requester does not know who handles it'), l('Ordem configurável', 'Configurable order')],
    cons: [l('Um pedido pode chegar ao fim sem tratamento', 'A request may reach the end unhandled')],
    uses: [l('Filtros do Spring Security e servlets', 'Spring Security and servlet filters'), l('Alçadas de aprovação, middlewares', 'Approval limits, middlewares')],
    avoid: l('Quando há sempre um único tratador conhecido.', 'When there is always a single, known handler.'),
    java: `abstract class Approver {
  private Approver next;

  Approver setNext(Approver next) { this.next = next; return next; }

  final Optional<String> handle(BigDecimal amount) {
    if (amount.compareTo(limit()) <= 0) return Optional.of(name());
    return next == null ? Optional.empty() : next.handle(amount);
  }

  abstract BigDecimal limit();
  abstract String name();
}`,
  },
  {
    id: 'command', name: 'Command', category: 'behavioral',
    summary: l('Transforma uma ação em objeto, que pode ser guardado, desfeito e refeito.', 'Turns an action into an object that can be stored, undone and redone.'),
    problem: l('Desfazer exige saber o que foi feito, não só o estado anterior.', 'Undo requires knowing what was done, not just the previous state.'),
    without: l('Guarda apenas um estado anterior: o segundo desfazer não faz nada, e não existe refazer.', 'Keeps only one previous state: the second undo does nothing, and there is no redo.'),
    with: l('Cada comando sabe se executar e se desfazer; duas pilhas dão o histórico.', 'Each command knows how to run and undo itself; two stacks provide the history.'),
    pros: [l('Desfazer, refazer, filas e auditoria', 'Undo, redo, queues and auditing'), l('Separa quem pede de quem executa', 'Separates the requester from the executor')],
    cons: [l('Uma classe por ação', 'One class per action')],
    uses: [l('Editores, filas de trabalho, macros', 'Editors, job queues, macros'), l('Lado de comando do CQRS', 'The command side of CQRS')],
    avoid: l('Ações simples, sem histórico nem fila.', 'Simple actions with no history or queue.'),
    java: `interface Command { void execute(); void undo(); }

class Editor {
  private final Deque<Command> done = new ArrayDeque<>();
  private final Deque<Command> undone = new ArrayDeque<>();

  void run(Command c) { c.execute(); done.push(c); undone.clear(); }

  void undo() {
    if (done.isEmpty()) return;
    Command c = done.pop();
    c.undo();
    undone.push(c);
  }
}`,
  },
  {
    id: 'iterator', name: 'Iterator', category: 'behavioral',
    summary: l('Percorre uma coleção sem expor como ela é armazenada.', 'Walks a collection without exposing how it is stored.'),
    problem: l('Uma API paginada obriga cada cliente a fazer a conta das páginas.', 'A paginated API forces every client to do the page math.'),
    without: l('A divisão inteira descarta a última página, incompleta.', 'Integer division drops the last, incomplete page.'),
    with: l('for…of pede item a item; as páginas são buscadas sob demanda.', 'for…of asks item by item; pages are fetched on demand.'),
    pros: [l('O cliente não conhece páginas nem índices', 'The client knows nothing about pages or indexes'), l('Avaliação preguiçosa: busca só o necessário', 'Lazy evaluation: fetches only what is needed')],
    cons: [l('Esconde o custo de cada busca', 'Hides the cost of each fetch')],
    uses: [l('Iterable do Java, geradores do JavaScript', "Java's Iterable, JavaScript generators"), l('Cursores de banco e APIs paginadas', 'Database cursors and paginated APIs')],
    avoid: l('Para um array em memória: o laço nativo já é um iterador.', 'For an in-memory array: the native loop is already an iterator.'),
    java: `class PagedCollection implements Iterable<Integer> {
  public Iterator<Integer> iterator() {
    return new Iterator<>() {
      private int page = 0;
      private Iterator<Integer> current = api.page(page).iterator();

      public boolean hasNext() {
        if (!current.hasNext()) current = api.page(++page).iterator();
        return current.hasNext();
      }

      public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        return current.next();
      }
    };
  }
}`,
  },
  {
    id: 'mediator', name: 'Mediator', category: 'behavioral',
    summary: l('Centraliza a comunicação entre objetos que não precisam se conhecer.', 'Centralizes communication between objects that do not need to know each other.'),
    problem: l('Aviões que combinam o pouso entre si trocam mensagens com todos os outros.', 'Planes that arrange landings among themselves exchange messages with every other plane.'),
    without: l('n × (n − 1) conexões, e ninguém avisa quando a pista é liberada.', 'n × (n − 1) links, and nobody tells the others when the runway is free.'),
    with: l('Só a torre conhece a fila e chama o próximo.', 'Only the tower knows the queue and calls the next plane.'),
    pros: [l('Menos acoplamento entre os participantes', 'Less coupling among participants'), l('A regra de coordenação fica em um lugar', 'The coordination rule lives in one place')],
    cons: [l('O mediador pode concentrar lógica demais', 'The mediator may collect too much logic')],
    uses: [l('Formulários com campos dependentes', 'Forms with dependent fields'), l('Barramentos de comandos, controle de tráfego', 'Command buses, traffic control')],
    avoid: l('Com dois objetos que só falam entre si.', 'With two objects that only talk to each other.'),
    java: `class Tower {
  private final Queue<String> queue = new ArrayDeque<>();
  private String current;

  synchronized boolean request(String plane) {
    if (current == null) { current = plane; return true; }
    queue.offer(plane);
    return false;
  }

  synchronized Optional<String> release() {
    current = queue.poll();
    return Optional.ofNullable(current);
  }
}`,
  },
  {
    id: 'memento', name: 'Memento', category: 'behavioral',
    summary: l('Guarda e restaura o estado de um objeto sem expor seus detalhes.', "Stores and restores an object's state without exposing its details."),
    problem: l('Salvar "o objeto" guarda só a referência: ao restaurar, nada muda.', 'Saving "the object" only keeps the reference: restoring changes nothing.'),
    without: l('save() e o formulário apontam para o mesmo objeto.', 'save() and the form point to the same object.'),
    with: l('O memento guarda uma cópia, que só o formulário sabe abrir.', 'The memento keeps a copy that only the form knows how to open.'),
    pros: [l('Preserva o encapsulamento', 'Preserves encapsulation'), l('Restauração simples de versões', 'Simple version restore')],
    cons: [l('Cópias grandes ou frequentes custam memória', 'Large or frequent copies cost memory')],
    uses: [l('Rascunhos, pontos de salvamento, snapshots', 'Drafts, save points, snapshots'), l('Snapshots em Event Sourcing', 'Snapshots in Event Sourcing')],
    avoid: l('Estados enormes: guarde só as diferenças (Command).', 'Huge states: store only the differences (Command).'),
    java: `class Form {
  private String name;
  private BigDecimal limit;

  record Memento(String name, BigDecimal limit) {} // imutável

  Memento save() { return new Memento(name, limit); }

  void restore(Memento m) {
    this.name = m.name();
    this.limit = m.limit();
  }
}`,
  },
  {
    id: 'observer', name: 'Observer', category: 'behavioral',
    summary: l('Avisa automaticamente todos os interessados quando algo muda.', 'Automatically notifies every interested party when something changes.'),
    problem: l('Quem muda o preço precisa conhecer e chamar cada sistema interessado.', 'Whoever changes the price has to know and call every interested system.'),
    without: l('As chamadas estão fixas no código: um interessado novo não recebe nada.', 'The calls are hard-coded: a new interested party receives nothing.'),
    with: l('Quem publica só conhece a lista de inscritos, que muda em tempo de execução.', 'The publisher only knows the subscriber list, which changes at run time.'),
    pros: [l('Baixo acoplamento entre emissor e receptores', 'Low coupling between sender and receivers'), l('Inscrição dinâmica', 'Dynamic subscription')],
    cons: [l('Esquecer de cancelar a inscrição causa vazamento de memória', 'Forgetting to unsubscribe leaks memory'), l('A ordem das notificações não deve ser presumida', 'The notification order should not be assumed')],
    uses: [l('RxJS e Signals no Angular', 'RxJS and Signals in Angular'), l('ApplicationEventPublisher do Spring, eventos de domínio', "Spring's ApplicationEventPublisher, domain events")],
    avoid: l('Quando a ordem e o resultado de cada chamada importam: chame diretamente.', 'When the order and result of each call matter: call directly.'),
    java: `// Spring: o publicador não conhece os ouvintes
record PriceChanged(long productId, BigDecimal price) {}

@Service
class Catalog {
  private final ApplicationEventPublisher events;
  Catalog(ApplicationEventPublisher events) { this.events = events; }

  void changePrice(long id, BigDecimal price) {
    events.publishEvent(new PriceChanged(id, price));
  }
}

@Component
class SearchIndex {
  @EventListener
  void on(PriceChanged event) { /* reindexa o produto */ }
}`,
  },
  {
    id: 'state', name: 'State', category: 'behavioral',
    summary: l('Muda o comportamento do objeto conforme o seu estado interno.', "Changes an object's behavior according to its internal state."),
    problem: l('Booleanos soltos permitem combinações que não existem no negócio.', 'Loose booleans allow combinations that do not exist in the business.'),
    without: l('Um pedido pode ficar "enviado" e "cancelado" ao mesmo tempo.', 'An order can be "shipped" and "cancelled" at the same time.'),
    with: l('Cada estado declara suas transições; as demais são recusadas.', 'Each state declares its transitions; the others are refused.'),
    pros: [l('Transições explícitas e testáveis', 'Explicit, testable transitions'), l('Estados impossíveis não são representáveis', 'Impossible states cannot be represented')],
    cons: [l('Mais estrutura para poucos estados', 'More structure for just a few states')],
    uses: [l('Pedidos, chamados, conexões, players', 'Orders, tickets, connections, players'), l('Spring Statemachine, motores BPM', 'Spring Statemachine, BPM engines')],
    avoid: l('Com dois estados e uma transição: um booleano basta.', 'With two states and one transition: a boolean is enough.'),
    java: `enum OrderState {
  CREATED   { OrderState on(Event e) { return switch (e) { case PAY -> PAID; case CANCEL -> CANCELLED; default -> invalid(e); }; } },
  PAID      { OrderState on(Event e) { return switch (e) { case SHIP -> SHIPPED; case CANCEL -> CANCELLED; default -> invalid(e); }; } },
  SHIPPED   { OrderState on(Event e) { return e == Event.DELIVER ? DELIVERED : invalid(e); } },
  DELIVERED { OrderState on(Event e) { return invalid(e); } },
  CANCELLED { OrderState on(Event e) { return invalid(e); } };

  abstract OrderState on(Event e);

  OrderState invalid(Event e) {
    throw new IllegalStateException(this + " does not accept " + e);
  }
}`,
  },
  {
    id: 'strategy', name: 'Strategy', category: 'behavioral',
    summary: l('Encapsula algoritmos intercambiáveis atrás de uma interface comum.', 'Encapsulates interchangeable algorithms behind a common interface.'),
    problem: l('O cálculo de frete tem várias regras, e cada tela precisa conhecer todas.', 'Freight has several rules, and every screen needs to know them all.'),
    without: l('O if/else calcula certo, mas a lista usada na comparação não inclui a retirada.', 'The if/else computes correctly, but the list used for comparing leaves pickup out.'),
    with: l('As estratégias são objetos: calcular, trocar e comparar usam a mesma lista.', 'Strategies are objects: quoting, switching and comparing use the same list.'),
    pros: [l('Regra nova sem alterar quem a usa', 'New rules without changing their users'), l('Cada algoritmo é testado sozinho', 'Each algorithm is tested on its own')],
    cons: [l('O cliente precisa escolher a estratégia', 'The client has to choose the strategy')],
    uses: [l('Frete, descontos, meios de pagamento', 'Freight, discounts, payment methods'), l('Comparator do Java', "Java's Comparator")],
    avoid: l('Se as regras nunca mudam: um switch exaustivo é mais direto.', 'If the rules never change: an exhaustive switch is more direct.'),
    java: `interface FreightStrategy {
  String id();
  BigDecimal cost(int kg, int km);
}

@Service
class FreightCalculator {
  private final Map<String, FreightStrategy> strategies;

  // o Spring injeta todas as implementações encontradas
  FreightCalculator(List<FreightStrategy> all) {
    this.strategies = all.stream().collect(Collectors.toMap(FreightStrategy::id, s -> s));
  }

  BigDecimal quote(String id, int kg, int km) {
    return strategies.get(id).cost(kg, km);
  }
}`,
  },
  {
    id: 'template-method', name: 'Template Method', category: 'behavioral',
    summary: l('Define o esqueleto de um algoritmo e deixa alguns passos para as subclasses.', 'Defines the skeleton of an algorithm and leaves some steps to the subclasses.'),
    problem: l('Importadores copiados e colados perdem passos importantes pelo caminho.', 'Copy-pasted importers lose important steps along the way.'),
    without: l('A versão JSON ficou sem validação e grava valores inválidos.', 'The JSON version lost its validation and saves invalid values.'),
    with: l('A classe base fixa a sequência; cada formato só implementa parse().', 'The base class fixes the sequence; each format only implements parse().'),
    pros: [l('Passos obrigatórios não podem ser pulados', 'Mandatory steps cannot be skipped'), l('Elimina duplicação', 'Removes duplication')],
    cons: [l('Herança acopla as subclasses ao esqueleto', 'Inheritance couples subclasses to the skeleton')],
    uses: [l('JdbcTemplate, AbstractController, testes de integração', 'JdbcTemplate, AbstractController, integration tests'), l('Importações e processamento em lote', 'Imports and batch processing')],
    avoid: l('Se os passos variam muito: prefira composição (Strategy).', 'If the steps vary a lot: prefer composition (Strategy).'),
    java: `abstract class Importer {
  // final: ninguém altera a sequência
  public final List<Integer> importFile(String raw) {
    return parse(raw).stream().filter(this::isValid).toList();
  }

  protected abstract List<Integer> parse(String raw);

  private boolean isValid(int n) { return n > 0; }
}`,
  },
  {
    id: 'visitor', name: 'Visitor', category: 'behavioral',
    summary: l('Acrescenta operações a uma hierarquia de classes sem modificá-las.', 'Adds operations to a class hierarchy without modifying the classes.'),
    problem: l('Imposto, total e exportação precisam tratar cada tipo de item de um jeito.', 'Tax, total and export must treat each kind of item differently.'),
    without: l('Uma sequência de instanceof: o tipo novo cai no "return 0", em silêncio.', 'A chain of instanceof: the new type silently falls into "return 0".'),
    with: l('O compilador exige que todo visitante trate todos os tipos.', 'The compiler requires every visitor to handle every type.'),
    pros: [l('Operação nova sem tocar nos itens', 'New operations without touching the items'), l('Tipo esquecido vira erro de compilação', 'A forgotten type becomes a compile error')],
    cons: [l('Um tipo novo obriga a mudar todos os visitantes', 'A new type forces a change in every visitor')],
    uses: [l('Compiladores e árvores sintáticas', 'Compilers and syntax trees'), l('Exportação de documentos', 'Document export')],
    avoid: l('Quando os tipos mudam mais que as operações. Em Java 21, sealed + switch resolve boa parte dos casos.', 'When types change more often than operations. In Java 21, sealed + switch covers most cases.'),
    java: `// Java 21: sealed interface + pattern matching dá a mesma garantia
sealed interface Item permits Goods, Service, Subscription {}
record Goods(double price) implements Item {}
record Service(int hours, double rate) implements Item {}
record Subscription(int months, double monthly) implements Item {}

static double tax(Item item) {
  return switch (item) { // sem default: faltar um tipo não compila
    case Goods g        -> g.price() * 0.17;
    case Service s      -> s.hours() * s.rate() * 0.05;
    case Subscription u -> u.months() * u.monthly() * 0.10;
  };
}`,
  },
];
