import { ScenarioId } from './scenarios';

/** Exemplos educacionais em Java (não são executados no site) */
export const JAVA: Record<ScenarioId, string> = {
  race: `class Counter {
  private int total;

  void unsafe() { total++; }             // ler, somar e gravar: três passos

  synchronized void safe() { total++; }  // uma thread por vez
}`,
  deadlock: `void transfer(Account from, Account to, BigDecimal amount) {
  // Ordem global pelo id: A→B e B→A bloqueiam na mesma sequência
  Account first = from.id() < to.id() ? from : to;
  Account second = first == from ? to : from;
  synchronized (first) {
    synchronized (second) {
      from.debit(amount);
      to.credit(amount);
    }
  }
}`,
  starvation: `// O construtor com true entrega o bloqueio em ordem de chegada
private final ReentrantLock lock = new ReentrantLock(true);

void run() {
  lock.lock();
  try { process(); } finally { lock.unlock(); }
}`,
  livelock: `boolean acquireBoth(Lock a, Lock b) throws InterruptedException {
  while (true) {
    if (a.tryLock()) {
      if (b.tryLock()) return true;
      a.unlock();
    }
    // Intervalo aleatório: as threads deixam de repetir juntas
    Thread.sleep(ThreadLocalRandom.current().nextLong(1, 20));
  }
}`,
  mutex: `private final ReentrantLock printer = new ReentrantLock();

void print(String line) {
  printer.lock();
  try {
    out.println(line);
  } finally {
    printer.unlock();   // liberado mesmo se println falhar
  }
}`,
  semaphore: `private final Semaphore permits = new Semaphore(3);

Report query(String sql) throws InterruptedException {
  permits.acquire();
  try { return database.run(sql); } finally { permits.release(); }
}`,
  producer: `BlockingQueue<Order> queue = new ArrayBlockingQueue<>(3);

// Produtor: espera quando a fila está cheia
queue.put(order);

// Consumidor: espera quando a fila está vazia
while (!Thread.currentThread().isInterrupted()) {
  process(queue.take());
}`,
  readers: `private final ReadWriteLock lock = new ReentrantReadWriteLock();

Price read() {
  lock.readLock().lock();      // vários leitores ao mesmo tempo
  try { return price; } finally { lock.readLock().unlock(); }
}

void write(Price next) {
  lock.writeLock().lock();     // exclusivo
  try { price = next; } finally { lock.writeLock().unlock(); }
}`,
  pool: `ExecutorService pool = new ThreadPoolExecutor(
    2, 2, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(5),                  // fila limitada
    new ThreadPoolExecutor.CallerRunsPolicy());   // contrapressão

pool.submit(() -> process(order));`,
  atomic: `private final AtomicInteger total = new AtomicInteger();

void add() { total.incrementAndGet(); }

// O mesmo com compare-and-swap explícito
void addWithCas() {
  int value;
  do { value = total.get(); } while (!total.compareAndSet(value, value + 1));
}`,
  parallel: `long primes = LongStream.range(2, 2_000_000)
    .parallel()                 // divide entre os núcleos (ForkJoinPool)
    .filter(Numbers::isPrime)
    .count();`,
  locking: `@Entity
class Product {
  @Id Long id;
  @Version Long version;   // otimista: UPDATE … WHERE id = ? AND version = ?
  int stock;
}

// Pessimista: SELECT … FOR UPDATE
@Lock(LockModeType.PESSIMISTIC_WRITE)
Optional<Product> findWithLockById(Long id);`,
};
