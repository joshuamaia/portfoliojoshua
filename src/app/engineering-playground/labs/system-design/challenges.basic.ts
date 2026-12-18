import { Challenge, no, ok, t } from './challenge.model';

/** 20 desafios básicos, originais, escritos para este laboratório */
export const BASIC_CHALLENGES: Challenge[] = [
  {
    id: 'java-hashcode',
    category: 'java',
    difficulty: 'basic',
    title: t('Chave de HashMap inconsistente', 'Inconsistent HashMap key'),
    context: t(
      'A classe Cliente é usada como chave de um HashMap. O equals foi sobrescrito para comparar o número do documento, mas o hashCode não foi.',
      'The Customer class is used as a HashMap key. equals was overridden to compare the document number, but hashCode was not.',
    ),
    question: t(
      'O que tende a acontecer ao buscar com map.get(new Cliente("123")), sendo que uma chave igual já foi inserida?',
      'What tends to happen when calling map.get(new Customer("123")) after an equal key was inserted?',
    ),
    options: [
      ok(t('Retorna null na maioria das vezes, porque o hashCode herdado leva a outro bucket.', 'It returns null most of the time, because the inherited hashCode points to another bucket.')),
      no(
        t('Lança ConcurrentModificationException.', 'It throws ConcurrentModificationException.'),
        t('Essa exceção surge ao modificar uma coleção durante a iteração, não em buscas.', 'That exception comes from modifying a collection while iterating, not from lookups.'),
      ),
      no(
        t('Encontra a chave sempre, pois o HashMap usa apenas equals.', 'It always finds the key, because HashMap only uses equals.'),
        t('O HashMap usa o hashCode primeiro para escolher o bucket; o equals só desempata dentro dele.', 'HashMap uses hashCode first to pick the bucket; equals only compares entries inside it.'),
      ),
      no(
        t('Não compila: equals e hashCode precisam ser sobrescritos juntos.', 'It does not compile: equals and hashCode must be overridden together.'),
        t('É um contrato documentado, não uma regra do compilador.', 'It is a documented contract, not a compiler rule.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Objetos iguais pelo equals devem ter o mesmo hashCode. Sem isso, cada instância usa o hashCode de Object e a busca cai em outro bucket.',
      'Objects equal by equals must have the same hashCode. Without it, each instance uses Object\'s hashCode and the lookup lands in another bucket.',
    ),
  },
  {
    id: 'java-string-equals',
    category: 'java',
    difficulty: 'basic',
    title: t('Comparando Strings', 'Comparing Strings'),
    context: t(
      'Duas Strings com o mesmo conteúdo foram lidas de uma requisição HTTP em momentos diferentes e comparadas com ==.',
      'Two Strings with the same content were read from an HTTP request at different moments and compared with ==.',
    ),
    question: t('Qual é o resultado esperado e por quê?', 'What is the expected result, and why?'),
    options: [
      no(
        t('true, porque Strings são imutáveis.', 'true, because Strings are immutable.'),
        t('Imutabilidade não faz duas instâncias criadas em tempo de execução serem o mesmo objeto.', 'Immutability does not make two instances created at runtime the same object.'),
      ),
      ok(t('Em geral false: == compara referências; para o conteúdo usa-se equals.', 'Usually false: == compares references; equals compares content.')),
      no(
        t('Erro de compilação: Strings não aceitam ==.', 'Compile error: Strings cannot be compared with ==.'),
        t('O operador == é válido para qualquer referência.', 'The == operator is valid for any reference.'),
      ),
      no(
        t('NullPointerException.', 'NullPointerException.'),
        t('Comparar duas referências não nulas com == nunca lança exceção.', 'Comparing two non-null references with == never throws.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Só literais internados (ou Strings explicitamente internadas) costumam coincidir em ==. Conteúdo se compara com equals.',
      'Only interned literals (or explicitly interned Strings) tend to match with ==. Content is compared with equals.',
    ),
  },
  {
    id: 'angular-onpush-mutation',
    category: 'angular',
    difficulty: 'basic',
    title: t('Lista que não atualiza', 'A list that does not refresh'),
    context: t(
      'Um componente filho com ChangeDetectionStrategy.OnPush recebe um array via input. O pai adiciona itens com this.itens.push(novo).',
      'A child component with ChangeDetectionStrategy.OnPush receives an array input. The parent adds items with this.items.push(newItem).',
    ),
    question: t('Por que o filho não mostra o novo item, e qual é a correção mais adequada?', 'Why does the child not show the new item, and what is the best fix?'),
    options: [
      no(
        t('OnPush só funciona com strings; troque para Default.', 'OnPush only works with strings; switch to Default.'),
        t('OnPush funciona com qualquer tipo; trocar para Default esconde o problema e custa desempenho.', 'OnPush works with any type; switching to Default hides the issue and costs performance.'),
      ),
      no(
        t('Falta chamar ngOnInit de novo no filho.', 'ngOnInit must be called again in the child.'),
        t('Hooks de ciclo de vida não devem ser chamados manualmente e não disparam renderização.', 'Lifecycle hooks must not be called manually and do not trigger rendering.'),
      ),
      ok(t('A referência do array não mudou; crie um novo array (ex.: [...itens, novo]) ou use um signal.', 'The array reference did not change; create a new array (e.g. [...items, newItem]) or use a signal.')),
      no(
        t('Inputs não aceitam arrays.', 'Inputs do not accept arrays.'),
        t('Inputs aceitam qualquer valor.', 'Inputs accept any value.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Com OnPush, o Angular verifica o filho quando a referência de um input muda (entre outros gatilhos). push altera o conteúdo, não a referência.',
      'With OnPush, Angular checks the child when an input reference changes (among other triggers). push changes the content, not the reference.',
    ),
  },
  {
    id: 'angular-lazy-routes',
    category: 'angular',
    difficulty: 'basic',
    title: t('Rotas lazy', 'Lazy routes'),
    context: t(
      'O bundle inicial de uma aplicação cresceu porque todas as telas administrativas são importadas no módulo raiz.',
      'An application\'s initial bundle grew because every admin screen is imported in the root module.',
    ),
    question: t('Qual é o principal ganho de usar loadComponent/loadChildren nessas rotas?', 'What is the main gain of using loadComponent/loadChildren on those routes?'),
    options: [
      ok(t('O código dessas telas vira chunks separados, baixados só quando a rota é acessada.', 'Those screens become separate chunks, downloaded only when the route is visited.')),
      no(
        t('As telas passam a ser renderizadas no servidor.', 'The screens become server-side rendered.'),
        t('Renderização no servidor é outro recurso, independente do carregamento lazy.', 'Server-side rendering is a separate feature, unrelated to lazy loading.'),
      ),
      no(
        t('As respostas das APIs dessas telas passam a ser armazenadas em cache.', 'The API responses of those screens get cached.'),
        t('Carregamento lazy trata do código JavaScript, não dos dados.', 'Lazy loading is about JavaScript code, not data.'),
      ),
      no(
        t('Os componentes deixam de precisar de testes.', 'The components no longer need tests.'),
        t('A forma de carregamento não muda a necessidade de testes.', 'How code is loaded does not change the need for tests.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'O carregamento lazy divide o bundle: quem nunca abre a área administrativa não paga por ela no carregamento inicial.',
      'Lazy loading splits the bundle: users who never open the admin area do not pay for it on first load.',
    ),
  },
  {
    id: 'ts-unknown',
    category: 'typescript',
    difficulty: 'basic',
    title: t('unknown × any', 'unknown vs any'),
    context: t('Uma função recebe o resultado de JSON.parse e precisa processá-lo com segurança.', 'A function receives the result of JSON.parse and must process it safely.'),
    question: t('Por que tipar esse valor como unknown em vez de any?', 'Why type that value as unknown instead of any?'),
    options: [
      no(
        t('unknown é mais rápido em tempo de execução.', 'unknown is faster at runtime.'),
        t('Tipos não existem em tempo de execução; não há diferença de desempenho.', 'Types do not exist at runtime; there is no performance difference.'),
      ),
      no(
        t('unknown valida o JSON automaticamente.', 'unknown validates the JSON automatically.'),
        t('Nenhum tipo valida dados sozinho; a validação precisa ser escrita.', 'No type validates data by itself; validation must be written.'),
      ),
      ok(t('unknown obriga a estreitar o tipo (typeof, guards) antes de usar o valor; any desliga a verificação.', 'unknown forces narrowing (typeof, guards) before using the value; any turns checking off.')),
      no(
        t('any não pode receber objetos.', 'any cannot hold objects.'),
        t('any aceita qualquer valor, inclusive objetos.', 'any accepts any value, objects included.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'unknown é o "qualquer coisa" seguro: o compilador só deixa usar o valor depois de uma verificação que prove seu formato.',
      'unknown is the safe "anything": the compiler only lets you use the value after a check proves its shape.',
    ),
  },
  {
    id: 'ts-type-assertion',
    category: 'typescript',
    difficulty: 'basic',
    title: t('Asserção de tipo', 'Type assertion'),
    context: t(
      'A resposta de uma API é convertida com const pedido = resposta as Pedido; e o código acessa pedido.itens.length.',
      'An API response is converted with const order = response as Order; and the code reads order.items.length.',
    ),
    question: t('O que o "as Pedido" garante em tempo de execução?', 'What does "as Order" guarantee at runtime?'),
    options: [
      no(
        t('Que o objeto tem todas as propriedades de Pedido.', 'That the object has every Order property.'),
        t('O compilador apenas confia na afirmação; nada é verificado.', 'The compiler just trusts the assertion; nothing is checked.'),
      ),
      ok(t('Nada: é uma instrução apenas para o compilador, apagada na compilação.', 'Nothing: it is a compiler-only instruction, erased at build time.')),
      no(
        t('Que propriedades extras serão removidas.', 'That extra properties will be removed.'),
        t('O objeto continua exatamente como chegou.', 'The object stays exactly as it arrived.'),
      ),
      no(
        t('Que uma exceção será lançada se o formato estiver errado.', 'That an exception is thrown if the shape is wrong.'),
        t('Não existe verificação gerada; o erro aparece depois, ao acessar algo ausente.', 'No check is generated; the error shows up later, when reading something missing.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Tipos do TypeScript são apagados. Dados externos precisam de validação em tempo de execução (type guards ou bibliotecas de schema).',
      'TypeScript types are erased. External data needs runtime validation (type guards or schema libraries).',
    ),
  },
  {
    id: 'spring-constructor-injection',
    category: 'spring',
    difficulty: 'basic',
    title: t('Injeção por construtor', 'Constructor injection'),
    context: t('Um serviço Spring usa @Autowired em campos privados para receber três dependências.', 'A Spring service uses @Autowired on private fields to receive three dependencies.'),
    question: t('Qual vantagem principal a injeção pelo construtor traz?', 'What is the main advantage of constructor injection?'),
    options: [
      no(
        t('Deixa a aplicação subir mais rápido.', 'It makes the application start faster.'),
        t('O tempo de inicialização praticamente não muda.', 'Startup time barely changes.'),
      ),
      no(
        t('Dispensa as anotações de componente (@Service).', 'It removes the need for component annotations (@Service).'),
        t('O bean continua precisando ser registrado.', 'The bean still has to be registered.'),
      ),
      no(
        t('Permite dependências circulares sem configuração.', 'It allows circular dependencies without configuration.'),
        t('Pelo contrário: com construtores, ciclos falham na inicialização e ficam evidentes.', 'The opposite: with constructors, cycles fail at startup and become visible.'),
      ),
      ok(t('Dependências explícitas e finais, objeto sempre completo e testável sem o contêiner.', 'Explicit, final dependencies, an always-complete object, testable without the container.')),
    ],
    answer: 3,
    explanation: t(
      'Com o construtor, a classe declara o que precisa, os campos podem ser final e um teste instancia o serviço com new, passando dublês.',
      'With a constructor, the class declares what it needs, fields can be final and a test can create the service with new, passing test doubles.',
    ),
  },
  {
    id: 'arch-modular-monolith',
    category: 'architecture',
    difficulty: 'basic',
    scenario: true,
    title: t('Produto novo, equipe pequena', 'New product, small team'),
    context: t(
      'Uma equipe de 4 pessoas começa um produto cujo domínio ainda está sendo descoberto. Há uma única implantação e nenhum requisito de escalar partes de forma independente.',
      'A team of 4 starts a product whose domain is still being discovered. There is a single deployment and no requirement to scale parts independently.',
    ),
    question: t('Qual arquitetura inicial é mais adequada?', 'Which initial architecture fits best?'),
    options: [
      ok(t('Um monólito modular, com fronteiras claras entre módulos.', 'A modular monolith with clear boundaries between modules.')),
      no(
        t('Dez microsserviços, um por entidade.', 'Ten microservices, one per entity.'),
        t('Fronteiras erradas no início ficam caras de mudar entre serviços, e o custo operacional não se paga.', 'Wrong early boundaries are expensive to change across services, and the operational cost does not pay off.'),
      ),
      no(
        t('Funções serverless para cada endpoint, sem módulos.', 'Serverless functions per endpoint, without modules.'),
        t('Espalha o domínio sem fronteiras e não resolve a descoberta do modelo.', 'It scatters the domain without boundaries and does not help with discovering the model.'),
      ),
      no(
        t('Um monólito sem divisão interna, para ir mais rápido.', 'A monolith without internal division, to go faster.'),
        t('Sem fronteiras, o código se acopla e futuras extrações ficam difíceis.', 'Without boundaries, code couples and later extractions become hard.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'O monólito modular mantém uma implantação simples e, com módulos bem separados, permite extrair serviços depois, quando houver motivo real.',
      'A modular monolith keeps deployment simple and, with well-separated modules, allows extracting services later, when there is a real reason.',
    ),
  },
  {
    id: 'ms-database-per-service',
    category: 'microservices',
    difficulty: 'basic',
    scenario: true,
    title: t('Banco compartilhado', 'Shared database'),
    context: t(
      'Os serviços de Pedidos e de Estoque leem e alteram as mesmas tabelas em um único banco. Toda mudança de esquema exige coordenar as duas equipes.',
      'The Orders and Inventory services read and write the same tables in one database. Every schema change requires coordinating both teams.',
    ),
    question: t('Qual princípio de microsserviços está sendo violado?', 'Which microservices principle is being violated?'),
    options: [
      no(
        t('Cada serviço deve usar uma linguagem diferente.', 'Each service must use a different language.'),
        t('Não existe essa exigência; a linguagem é escolha de cada equipe.', 'There is no such rule; language is each team\'s choice.'),
      ),
      ok(t('Cada serviço deve ser dono dos próprios dados e expô-los só pela sua API ou por eventos.', 'Each service should own its data and expose it only through its API or events.')),
      no(
        t('Serviços não podem usar bancos relacionais.', 'Services cannot use relational databases.'),
        t('Bancos relacionais são comuns em microsserviços.', 'Relational databases are common in microservices.'),
      ),
      no(
        t('Todo serviço precisa de um cache distribuído.', 'Every service needs a distributed cache.'),
        t('Cache é otimização, não o problema descrito.', 'Caching is an optimization, not the problem described.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'O banco compartilhado vira um contrato oculto entre serviços. Com um banco por serviço, cada um evolui o esquema sem quebrar os outros.',
      'A shared database becomes a hidden contract between services. With a database per service, each evolves its schema without breaking the others.',
    ),
  },
  {
    id: 'db-index',
    category: 'databases',
    difficulty: 'basic',
    title: t('Busca por e-mail lenta', 'Slow lookup by email'),
    context: t(
      'A consulta SELECT * FROM clientes WHERE email = ? demora segundos em uma tabela com 10 milhões de linhas.',
      'The query SELECT * FROM customers WHERE email = ? takes seconds on a table with 10 million rows.',
    ),
    question: t('Qual é a primeira medida mais eficaz?', 'What is the most effective first step?'),
    options: [
      no(
        t('Aumentar a memória do servidor da aplicação.', 'Add memory to the application server.'),
        t('O custo está no banco, que percorre a tabela inteira.', 'The cost is in the database, which scans the whole table.'),
      ),
      no(
        t('Trocar SELECT * por SELECT email.', 'Replace SELECT * with SELECT email.'),
        t('Reduz bytes transferidos, mas o banco continua lendo todas as linhas.', 'It reduces transferred bytes, but the database still reads every row.'),
      ),
      ok(t('Criar um índice (de preferência único) na coluna email.', 'Create an index (ideally unique) on the email column.')),
      no(
        t('Paginar o resultado.', 'Paginate the result.'),
        t('A consulta retorna uma linha; o problema é encontrá-la.', 'The query returns one row; the problem is finding it.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Sem índice, o banco faz uma varredura completa (O(n)). Um índice B-tree encontra a linha em O(log n).',
      'Without an index, the database does a full scan (O(n)). A B-tree index finds the row in O(log n).',
    ),
  },
  {
    id: 'db-atomicity',
    category: 'databases',
    difficulty: 'basic',
    title: t('Transferência pela metade', 'Half a transfer'),
    context: t(
      'Uma transferência debita a conta A e credita a conta B. O servidor cai entre os dois comandos.',
      'A transfer debits account A and credits account B. The server crashes between the two statements.',
    ),
    question: t('Qual propriedade de uma transação evita que só o débito permaneça?', 'Which transaction property prevents only the debit from persisting?'),
    options: [
      ok(t('Atomicidade: ou tudo é efetivado, ou nada.', 'Atomicity: either everything is committed, or nothing is.')),
      no(
        t('Isolamento.', 'Isolation.'),
        t('Isolamento trata da visibilidade entre transações concorrentes.', 'Isolation is about visibility between concurrent transactions.'),
      ),
      no(
        t('Durabilidade.', 'Durability.'),
        t('Durabilidade garante que o que foi efetivado sobrevive a falhas, não que operações sejam indivisíveis.', 'Durability makes committed data survive failures; it does not make operations indivisible.'),
      ),
      no(
        t('Normalização.', 'Normalization.'),
        t('Normalização é sobre modelagem de tabelas, não sobre transações.', 'Normalization is about table design, not transactions.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Com os dois comandos na mesma transação, a queda antes do commit desfaz o débito na recuperação.',
      'With both statements in one transaction, a crash before commit rolls the debit back during recovery.',
    ),
  },
  {
    id: 'msg-competing-consumers',
    category: 'messaging',
    difficulty: 'basic',
    title: t('Um trabalho, vários workers', 'One job, many workers'),
    context: t(
      'Cinco instâncias de um worker geram notas fiscais. Cada pedido deve gerar exatamente um processamento, distribuído entre as instâncias.',
      'Five worker instances generate invoices. Each order must be processed once, spread across the instances.',
    ),
    question: t('Qual modelo de mensageria se encaixa?', 'Which messaging model fits?'),
    options: [
      no(
        t('Publish/subscribe, com cada instância assinando o tópico separadamente.', 'Publish/subscribe, with each instance subscribing separately.'),
        t('Cada assinante recebe sua cópia: cada pedido seria processado cinco vezes.', 'Each subscriber gets its own copy: every order would be processed five times.'),
      ),
      ok(t('Fila com consumidores concorrentes: cada mensagem vai para uma instância.', 'A queue with competing consumers: each message goes to one instance.')),
      no(
        t('Chamadas HTTP síncronas do serviço de pedidos para as cinco instâncias.', 'Synchronous HTTP calls from the order service to the five instances.'),
        t('Acopla os serviços e exige balanceamento e reprocessamento manuais.', 'It couples the services and requires manual balancing and retries.'),
      ),
      no(
        t('Gravar os pedidos em arquivo e cada instância ler o arquivo inteiro.', 'Write orders to a file and have each instance read it all.'),
        t('Todas processariam tudo, além de não haver controle de confirmação.', 'All would process everything, with no acknowledgment control.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Em uma fila, os consumidores competem pelas mensagens: a carga se distribui e cada mensagem confirmada é processada por um só.',
      'In a queue, consumers compete for messages: load spreads out and each acknowledged message is handled by one consumer.',
    ),
  },
  {
    id: 'sec-sql-injection',
    category: 'security',
    difficulty: 'basic',
    title: t('Login concatenado', 'Concatenated login'),
    context: t(
      'O código monta "SELECT * FROM usuarios WHERE login = \'" + login + "\'" com o texto digitado pelo usuário.',
      'The code builds "SELECT * FROM users WHERE login = \'" + login + "\'" with the text typed by the user.',
    ),
    question: t('Qual é a correção adequada?', 'What is the proper fix?'),
    options: [
      no(
        t('Remover aspas simples do texto com replace.', 'Strip single quotes from the text with replace.'),
        t('Filtros manuais são contornáveis (codificações, outros contextos) e quebram entradas legítimas.', 'Manual filters can be bypassed (encodings, other contexts) and break legitimate input.'),
      ),
      no(
        t('Validar o login apenas no frontend.', 'Validate the login only in the frontend.'),
        t('Qualquer cliente pode enviar requisições sem passar pelo frontend.', 'Any client can send requests without going through the frontend.'),
      ),
      ok(t('Usar consulta parametrizada (PreparedStatement ou parâmetros do ORM).', 'Use a parameterized query (PreparedStatement or ORM parameters).')),
      no(
        t('Criptografar a conexão com TLS.', 'Encrypt the connection with TLS.'),
        t('TLS protege o tráfego, não a montagem da consulta.', 'TLS protects traffic, not query construction.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Com parâmetros, o valor é enviado separado do comando e nunca é interpretado como SQL.',
      'With parameters, the value travels separately from the statement and is never interpreted as SQL.',
    ),
  },
  {
    id: 'sec-password-hash',
    category: 'security',
    difficulty: 'basic',
    title: t('Armazenando senhas', 'Storing passwords'),
    context: t('Um sistema precisa guardar senhas de usuários para autenticação.', 'A system needs to store user passwords for authentication.'),
    question: t('Qual forma de armazenamento é adequada?', 'Which storage approach is appropriate?'),
    options: [
      no(
        t('Criptografia AES com a chave no arquivo de configuração.', 'AES encryption with the key in the configuration file.'),
        t('É reversível: quem obtém a chave obtém todas as senhas.', 'It is reversible: whoever gets the key gets every password.'),
      ),
      no(
        t('SHA-256 da senha, sem sal.', 'SHA-256 of the password, unsalted.'),
        t('É rápido demais e sem sal: senhas iguais geram o mesmo hash e caem com tabelas pré-calculadas.', 'It is too fast and unsalted: equal passwords share a hash and fall to precomputed tables.'),
      ),
      no(
        t('Base64 da senha.', 'Base64 of the password.'),
        t('Base64 é codificação, não proteção; qualquer um decodifica.', 'Base64 is encoding, not protection; anyone can decode it.'),
      ),
      ok(t('Um hash lento e com sal próprio para senhas, como Argon2id ou bcrypt.', 'A slow, salted password hash such as Argon2id or bcrypt.')),
    ],
    answer: 3,
    explanation: t(
      'Algoritmos de hash de senha são deliberadamente custosos e usam sal único por usuário, tornando ataques de força bruta caros.',
      'Password hashing algorithms are deliberately expensive and use a unique salt per user, making brute force costly.',
    ),
  },
  {
    id: 'patterns-strategy',
    category: 'patterns',
    difficulty: 'basic',
    title: t('Cálculo de frete crescente', 'Growing shipping calculation'),
    context: t(
      'O método calcularFrete tem um if/else com uma regra por transportadora, e cada nova transportadora exige editar esse método.',
      'The calculateShipping method has an if/else with one rule per carrier, and every new carrier requires editing it.',
    ),
    question: t('Qual padrão resolve melhor?', 'Which pattern solves this best?'),
    options: [
      ok(t('Strategy: uma implementação por transportadora atrás de uma interface comum.', 'Strategy: one implementation per carrier behind a common interface.')),
      no(
        t('Singleton.', 'Singleton.'),
        t('Controla o número de instâncias, não a variação de algoritmos.', 'It controls the number of instances, not algorithm variation.'),
      ),
      no(
        t('Observer.', 'Observer.'),
        t('Serve para notificar interessados sobre eventos, não para escolher um cálculo.', 'It notifies interested parties about events; it does not select a calculation.'),
      ),
      no(
        t('Facade.', 'Facade.'),
        t('Simplifica o acesso a um subsistema, mas as regras continuariam no mesmo if/else.', 'It simplifies access to a subsystem, but the rules would remain in the same if/else.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Com Strategy, cada regra vive na própria classe e uma nova transportadora é uma nova implementação, sem alterar o código existente.',
      'With Strategy, each rule lives in its own class and a new carrier is a new implementation, without changing existing code.',
    ),
  },
  {
    id: 'solid-srp',
    category: 'solid',
    difficulty: 'basic',
    title: t('Pedido faz tudo', 'Order does everything'),
    context: t(
      'A classe Pedido calcula o total, grava a si mesma no banco e envia o e-mail de confirmação.',
      'The Order class computes the total, saves itself to the database and sends the confirmation email.',
    ),
    question: t('Qual princípio é violado mais diretamente?', 'Which principle is most directly violated?'),
    options: [
      no(
        t('Substituição de Liskov.', 'Liskov Substitution.'),
        t('Não há hierarquia de herança no cenário.', 'There is no inheritance hierarchy in the scenario.'),
      ),
      ok(t('Responsabilidade Única: a classe muda por motivos diferentes (regra, persistência, notificação).', 'Single Responsibility: the class changes for different reasons (rules, persistence, notification).')),
      no(
        t('Segregação de Interfaces.', 'Interface Segregation.'),
        t('O cenário não fala de interfaces grandes impostas a clientes.', 'The scenario is not about large interfaces imposed on clients.'),
      ),
      no(
        t('Nenhum: concentrar facilita a manutenção.', 'None: concentrating makes maintenance easier.'),
        t('Concentrar responsabilidades aumenta o acoplamento e o impacto de cada mudança.', 'Concentrating responsibilities increases coupling and the impact of each change.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Regra de negócio, persistência e notificação mudam por motivos e pessoas diferentes; separá-las isola cada mudança.',
      'Business rules, persistence and notification change for different reasons and people; separating them isolates each change.',
    ),
  },
  {
    id: 'conc-counter',
    category: 'concurrency',
    difficulty: 'basic',
    title: t('Contador que perde visitas', 'A counter that loses visits'),
    context: t(
      'Várias threads executam contador++ em um campo int compartilhado. Após um milhão de incrementos, o valor final fica menor.',
      'Several threads run counter++ on a shared int field. After a million increments, the final value is lower.',
    ),
    question: t('Qual é a causa e a correção?', 'What is the cause and the fix?'),
    options: [
      no(
        t('Estouro de inteiro; usar long resolve.', 'Integer overflow; using long fixes it.'),
        t('Um milhão cabe em int; a perda vem da concorrência.', 'A million fits in an int; the loss comes from concurrency.'),
      ),
      no(
        t('O coletor de lixo removeu incrementos; chamar System.gc() resolve.', 'The garbage collector removed increments; calling System.gc() fixes it.'),
        t('O GC não altera valores de campos.', 'The GC does not change field values.'),
      ),
      ok(t('++ é ler-somar-gravar, não atômico; usar AtomicInteger/LongAdder ou sincronizar.', '++ is read-add-write, not atomic; use AtomicInteger/LongAdder or synchronize.')),
      no(
        t('Faltou declarar o campo como final.', 'The field should be final.'),
        t('Um campo final não pode ser incrementado.', 'A final field cannot be incremented.'),
      ),
    ],
    answer: 2,
    explanation: t(
      'Duas threads podem ler o mesmo valor e gravar o mesmo resultado, perdendo um incremento (condição de corrida).',
      'Two threads can read the same value and write the same result, losing an increment (race condition).',
    ),
  },
  {
    id: 'perf-measure-first',
    category: 'performance',
    difficulty: 'basic',
    title: t('Tela lenta após o deploy', 'Slow screen after a deploy'),
    context: t('Após um deploy, uma tela passou de 300 ms para 4 s. Ninguém sabe onde o tempo é gasto.', 'After a deploy, a screen went from 300 ms to 4 s. Nobody knows where the time goes.'),
    question: t('Qual deve ser o primeiro passo?', 'What should the first step be?'),
    options: [
      no(
        t('Adicionar cache em todas as consultas.', 'Add caching to every query.'),
        t('Otimiza às cegas, adiciona complexidade e pode não atingir o gargalo.', 'It optimizes blindly, adds complexity and may miss the bottleneck.'),
      ),
      no(
        t('Dobrar o número de instâncias.', 'Double the number of instances.'),
        t('Se o gargalo for uma consulta ou dependência, mais instâncias não reduzem a latência.', 'If the bottleneck is a query or dependency, more instances do not reduce latency.'),
      ),
      no(
        t('Reescrever a tela em outro framework.', 'Rewrite the screen in another framework.'),
        t('Muda tudo sem saber o que causou a regressão.', 'It changes everything without knowing what caused the regression.'),
      ),
      ok(t('Medir: tracing, APM ou profiler para localizar onde o tempo é gasto.', 'Measure: tracing, APM or a profiler to find where the time goes.')),
    ],
    answer: 3,
    explanation: t(
      'Otimização começa por medição. Com o gargalo identificado (e o diff do deploy), a correção é direcionada e verificável.',
      'Optimization starts with measurement. Once the bottleneck is known (along with the deploy diff), the fix is targeted and verifiable.',
    ),
  },
  {
    id: 'res-timeout',
    category: 'resilience',
    difficulty: 'basic',
    title: t('Chamada sem timeout', 'A call without a timeout'),
    context: t(
      'Um serviço chama uma API de frete sem timeout. A API passa a responder em 2 minutos e as threads do serviço se esgotam.',
      'A service calls a shipping API without a timeout. The API starts taking 2 minutes and the service runs out of threads.',
    ),
    question: t('Qual medida básica faltou?', 'Which basic measure was missing?'),
    options: [
      ok(t('Definir timeouts de conexão e de leitura compatíveis com o tempo aceitável.', 'Set connection and read timeouts matching the acceptable time.')),
      no(
        t('Aumentar o pool de threads para 10 mil.', 'Raise the thread pool to 10,000.'),
        t('Só adia o esgotamento e consome mais memória.', 'It only delays exhaustion and uses more memory.'),
      ),
      no(
        t('Repetir a chamada imediatamente até responder.', 'Retry immediately until it responds.'),
        t('Retries sem timeout nem backoff multiplicam a carga sobre a API lenta.', 'Retries without timeout or backoff multiply the load on the slow API.'),
      ),
      no(
        t('Registrar logs mais detalhados.', 'Write more detailed logs.'),
        t('Ajuda a diagnosticar, mas não impede o esgotamento.', 'It helps diagnosis but does not prevent exhaustion.'),
      ),
    ],
    answer: 0,
    explanation: t(
      'Sem timeout, uma dependência lenta prende recursos indefinidamente. O timeout limita o dano e permite fallback ou erro rápido.',
      'Without a timeout, a slow dependency holds resources indefinitely. A timeout limits the damage and enables a fallback or fast failure.',
    ),
  },
  {
    id: 'dist-cap',
    category: 'distributed',
    difficulty: 'basic',
    title: t('Partição de rede', 'Network partition'),
    context: t(
      'Um banco replicado em dois data centers perde a comunicação entre eles, mas ambos continuam recebendo requisições.',
      'A database replicated across two data centers loses connectivity between them, but both keep receiving requests.',
    ),
    question: t('Segundo o teorema CAP, qual escolha o sistema precisa fazer durante a partição?', 'According to the CAP theorem, what choice must the system make during the partition?'),
    options: [
      no(
        t('Entre latência e throughput.', 'Between latency and throughput.'),
        t('É um trade-off real, mas não é o que o CAP descreve.', 'It is a real trade-off, but not what CAP describes.'),
      ),
      ok(t('Entre consistência (recusar ou bloquear) e disponibilidade (responder com dados possivelmente divergentes).', 'Between consistency (refuse or block) and availability (answer with possibly divergent data).')),
      no(
        t('Nenhuma: com replicação síncrona é possível ter as três propriedades.', 'None: synchronous replication provides all three properties.'),
        t('Replicação síncrona não funciona sem comunicação; ela abre mão da disponibilidade.', 'Synchronous replication cannot work without connectivity; it gives up availability.'),
      ),
      no(
        t('Entre SQL e NoSQL.', 'Between SQL and NoSQL.'),
        t('O CAP se aplica a qualquer sistema distribuído, independentemente do modelo de dados.', 'CAP applies to any distributed system, regardless of the data model.'),
      ),
    ],
    answer: 1,
    explanation: t(
      'Com a rede particionada, cada lado ou responde (arriscando divergência) ou recusa/espera (preservando consistência).',
      'With the network partitioned, each side either answers (risking divergence) or refuses/waits (preserving consistency).',
    ),
  },
];
