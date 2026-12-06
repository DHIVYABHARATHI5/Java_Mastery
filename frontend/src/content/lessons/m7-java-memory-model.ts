import type { Lesson } from '../types'

export const javaMemoryModel: Lesson = {
  slug: 'm7-java-memory-model',
  readMinutes: 24,
  kidExplanation:
    'Imagine a class where every child has a small slate, and there is one big blackboard at the front. To work faster, children copy things from the blackboard onto their slates and scribble on their slates. Sometimes a child changes something on their slate but forgets to copy it back to the blackboard, so other children still see the old answer. The teacher makes a few clear rules: "When you hand the chalk to someone, first copy your slate to the blackboard," and "When you receive the chalk, first look at the blackboard." The Java Memory Model is that rule book: it says exactly when one thread\'s writing is guaranteed to be seen by another thread.',
  simplerExplanation:
    'Think of a relay race. The first runner can run however he likes, but when he passes the baton, everything he carried is handed over. The second runner is guaranteed to have it once he holds the baton. In Java, "passing the baton" is things like unlocking a lock, writing a volatile variable, starting a thread or finishing a thread that someone joins. Second example: posting a letter. Whatever you put inside the envelope before you seal and post it is guaranteed to be there when your friend opens it. Things you write after posting it are not. The JMM calls this "happens-before".',
  definition:
    'The Java Memory Model (JMM, Chapter 17 of the Java Language Specification, revised in Java 5 by JSR-133) defines which values a read of a shared variable may return when several threads run at the same time. Its central idea is the happens-before relation: if action A happens-before action B, then the effects of A are visible to B and A is ordered before B. If two threads access the same variable, at least one access is a write, and there is no happens-before between them, the program has a data race and may see surprising values.',
  why: [
    'Compilers (javac, the JIT) reorder and remove instructions to run faster, as long as a single thread cannot tell the difference.',
    'CPUs execute out of order, buffer writes in store buffers, and keep data in per-core caches, so another core may see writes late or in a different order.',
    'Without a common contract, the same Java program would behave differently on x86, ARM and different JVMs. The JMM gives "write once, run anywhere" for concurrency: if your code is correctly synchronized, it behaves the same everywhere.',
    'It explains WHY volatile, synchronized, final, Thread.join() and the java.util.concurrent classes work, instead of treating them as magic.',
    'Interviewers at product companies use JMM questions (happens-before, safe publication, DCL) to separate people who memorised APIs from people who understand concurrency.',
  ],
  realWorld: {
    title: 'A shared office notice board',
    text: 'Each employee keeps personal sticky notes on their own desk (fast but private) and there is one shared notice board (slow but everybody sees it). The office rule: "Before you leave the meeting room key at reception, pin your notes on the board. When you pick up the key, read the board first." Anyone who follows the key rule always sees up-to-date notes. Anyone who skips it might act on yesterday\'s information. The key handover is a lock release and acquire; the rule is happens-before.',
  },
  internal: [
    'Mental model, not hardware: each thread is pictured as having a "working memory" (registers, CPU caches, store buffers, compiler temporaries) and there is a shared "main memory" (the heap). Reads may come from the working copy; writes may sit there before reaching main memory. Real hardware is more complicated, and the JLS itself is defined in terms of happens-before, not caches, but the picture helps.',
    'Reordering: within one thread, the compiler and CPU may reorder independent statements. "a = 1; flag = true;" may become visible to another thread as flag first, then a. Rule of thumb: as-if-serial semantics protect the thread itself, never other threads.',
    'Happens-before rules (JLS 17.4.5): (1) Program order: each action in a thread happens-before every later action in that same thread. (2) Monitor lock: an unlock of a monitor happens-before every later lock of that same monitor. (3) Volatile: a write to a volatile field happens-before every later read of that field. (4) Thread start: a call to t.start() happens-before any action in thread t. (5) Thread termination: all actions in t happen-before another thread detects that t ended, e.g. t.join() returning or t.isAlive() returning false. (6) Interruption: t.interrupt() happens-before t detects the interrupt. (7) Finalizer and default-value rules also exist.',
    'Transitivity: if A happens-before B and B happens-before C, then A happens-before C. This is how a volatile flag publishes ordinary data: write data (program order) → volatile write → volatile read in another thread → read data (program order).',
    'java.util.concurrent extends these rules in its Javadoc: putting an object into a BlockingQueue or ConcurrentHashMap happens-before taking it out; actions before submitting a task to an Executor happen-before the task runs; actions in a task happen-before Future.get() returns; CountDownLatch.countDown() happens-before await() returns.',
    'Final field semantics (JLS 17.5): when a constructor finishes, its final fields are "frozen". Any thread that obtains a reference to the object AFTER construction sees the correctly initialised final fields (and objects reachable through them as they were at the freeze), even if the reference was passed through a data race. This holds only if "this" does not escape the constructor.',
    'Safe publication means making an object reference available to other threads together with a happens-before edge, so they see a fully constructed object. Safe ways: initialise it in a static initializer; store it in a volatile field or an AtomicReference; store it in a final field of a properly constructed object; store it in a field guarded by a lock; put it into a thread-safe collection (ConcurrentHashMap, BlockingQueue).',
    'The classic x/y reordering puzzle (described, not run): shared x = 0, y = 0. Thread 1 does "x = 1; r1 = y;" and Thread 2 does "y = 1; r2 = x;". Intuition says at least one of r1, r2 must be 1. The JMM allows r1 == 0 AND r2 == 0, because each thread\'s write may still be in its store buffer (or reordered after its read) when the other thread reads. Making x and y volatile forbids the (0, 0) outcome. Results of such a test vary by CPU and run, which is why this lesson never relies on it for output.',
  ],
  syntax: {
    code: `// Publishing data through a volatile flag (rule 3 + program order + transitivity)
int payload;                 // plain field
volatile boolean ready;      // the "baton"

// writer thread                 // reader thread
payload = 42;                    // while (!ready) { }   // waits for the baton
ready = true;  // release ──────▶// int v = payload;     // guaranteed 42

// Publishing through start / join (rules 4 and 5)
config = load();      t.start();     // t sees config
t.join();             use(result);   // main sees everything t wrote

// Immutable object: final fields, no "this" escape, defensive copy
record Order(String id, List<String> items) {
    Order { items = List.copyOf(items); }
}`,
    note: 'Ask "which happens-before edge connects my write to the other thread\'s read?" If you cannot name one, you have a data race.',
  },
  example: {
    title: 'Three happens-before edges in action: start/join, volatile publication, immutable record',
    code: `import java.util.List;

public class MemoryModelDemo {
    record Order(String id, List<String> items) {
        Order {
            items = List.copyOf(items);
        }
    }

    static int payload;
    static volatile boolean ready;

    static Order published;
    static int seenPayload;
    static String seenOrder;
    static int workerResult;

    public static void main(String[] args) throws InterruptedException {
        int[] input = {3, 4, 5};
        Thread squarer = new Thread(() -> {
            int sum = 0;
            for (int v : input) sum += v * v;
            workerResult = sum;
        });
        squarer.start();
        squarer.join();
        System.out.println("Rule start/join: result = " + workerResult);

        Thread reader = new Thread(() -> {
            while (!ready) {
                Thread.onSpinWait();
            }
            seenPayload = payload;
            seenOrder = published.id() + " " + published.items();
        });
        Thread writer = new Thread(() -> {
            payload = 42;
            published = new Order("ORD-7", List.of("pen", "book"));
            ready = true;
        });
        reader.start();
        writer.start();
        writer.join();
        reader.join();
        System.out.println("Rule volatile write->read: payload = " + seenPayload);
        System.out.println("Safely published order: " + seenOrder);
    }
}`,
    output: `Rule start/join: result = 50
Rule volatile write->read: payload = 42
Safely published order: ORD-7 [pen, book]`,
    lineByLine: [
      { lines: '4-8', text: 'A record: its fields are private and final, so it is an immutable object. The compact constructor makes a defensive, unmodifiable copy of the list so nobody can change it from outside.' },
      { lines: '10', text: 'payload is a plain (non-volatile) field. On its own, another thread has no guarantee of seeing writes to it.' },
      { lines: '11', text: 'ready is volatile. It acts as the baton that carries payload and published across threads.' },
      { lines: '13-16', text: 'Plain static fields used to pass data between threads. Each one is safe only because of a happens-before edge we create below.' },
      { lines: '19', text: 'main fills an array BEFORE starting the thread.' },
      { lines: '20-24', text: 'The squarer thread reads input and writes workerResult = 9 + 16 + 25 = 50.' },
      { lines: '25', text: 'Thread start rule: everything main did before start() (filling input) is visible inside squarer.' },
      { lines: '26-27', text: 'Thread termination rule: after join() returns, main sees everything squarer wrote, so it prints 50, always.' },
      { lines: '29-35', text: 'The reader spins until it sees ready == true, then copies payload and the order into plain fields. The loop is guaranteed to end because ready is volatile.' },
      { lines: '36-40', text: 'The writer writes payload, then publishes a new Order, then performs the volatile write ready = true. Program order puts both plain writes before the volatile write.' },
      { lines: '41-42', text: 'The reader may start first and spin, or the writer may finish first; either order gives the same result.' },
      { lines: '43-44', text: 'main joins both threads, which makes the reader\'s writes to seenPayload and seenOrder visible to main.' },
      { lines: '45-46', text: 'Chain: payload = 42 → (program order) → ready = true → (volatile rule) → reader sees true → (program order) → reads payload. By transitivity the reader must see 42 and the complete Order.' },
    ],
  },
  execution: [
    'main writes {3, 4, 5} into input, then calls squarer.start(). The start rule makes the array contents visible to squarer.',
    'squarer computes 50 and writes workerResult. When it finishes, main\'s join() returns; the termination rule makes workerResult visible. main prints "Rule start/join: result = 50".',
    'main starts reader and writer. Suppose reader runs first: it reads ready (false) again and again. The volatile read is never hoisted out of the loop.',
    'writer runs: payload = 42, creates Order("ORD-7", [pen, book]) and stores it in published, then writes ready = true. The volatile write acts like a release: earlier writes cannot be moved after it.',
    'reader\'s next volatile read sees true (acquire). Everything the writer did before its volatile write is now visible, so payload is 42 and published is fully constructed. reader copies them into seenPayload and seenOrder.',
    'main joins writer and reader, then prints the two remaining lines. Output is identical on every run because every cross-thread read is backed by a happens-before edge, and only main prints.',
    'If ready were NOT volatile (not run here): the reader might loop forever, or might see ready == true but payload == 0, because nothing would order or publish the writes. That is a data race.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Mental model: thread working memory vs main memory, and happens-before edges',
    ascii: `  MENTAL MODEL ONLY (real CPUs: registers, store buffers, L1/L2/L3 caches)

   Thread A                         Thread B
  ┌──────────────────┐             ┌──────────────────┐
  │ working memory   │             │ working memory   │
  │ payload = 42     │             │ payload = 0 (old)│
  │ ready   = true   │             │ ready   = false  │
  └───────┬──────────┘             └──────────▲───────┘
   flush  │  on volatile write /     refresh  │  on volatile read /
          │  unlock / thread end              │  lock / after join
          ▼                                   │
  ┌──────────────────────────────────────────────────────┐
  │              MAIN MEMORY (shared heap)                │
  │        payload = 42        ready = true               │
  └──────────────────────────────────────────────────────┘

  Happens-before chain for the example:

  Thread A:  payload = 42 ──po──▶ published = order ──po──▶ ready = true (volatile write)
                                                                  │
                                                         volatile │ hb
                                                                  ▼
  Thread B:          read payload (=42) ◀──po── read ready == true (volatile read)

  po = program order    hb = happens-before    (hb is transitive)

  Other edges:  unlock(m) ──▶ lock(m)    t.start() ──▶ t's first action
                t's last action ──▶ t.join() returns    final fields frozen at end of constructor`,
  },
  mistakes: [
    {
      mistake: 'Believing "it works on my machine" proves code is thread-safe. x86 has a strong memory model and hides many reorderings that appear on ARM servers (AWS Graviton, Apple Silicon).',
      fix: 'Reason with happens-before: for every shared variable, name the edge between write and read. Use tools such as jcstress (OpenJDK concurrency stress tests) for low-level code.',
    },
    {
      mistake: 'Letting "this" escape from a constructor: registering a listener or starting a thread inside the constructor with this.',
      fix: 'Another thread may see the object before its fields (even final ones) are set. Finish construction first, then register or start threads from a factory method or an init method (Spring: @PostConstruct or SmartLifecycle).',
    },
    {
      mistake: 'Publishing a mutable object through a plain field: "static Settings settings;" set by one thread, read by others.',
      fix: 'Use a safe publication method: volatile/AtomicReference field, a final field, a lock, a static initializer, or a concurrent collection. Better still, make Settings immutable.',
    },
    {
      mistake: 'Thinking final makes the whole object graph immutable: final List<String> items = new ArrayList<>() and then items.add(...) later from other threads.',
      fix: 'final freezes the reference and what it pointed to at the end of the constructor. Later modifications need their own synchronization. Use List.copyOf / unmodifiable collections inside records and immutable classes.',
    },
    {
      mistake: 'Writing a data race on purpose because "a slightly stale value is fine", e.g. a lazily computed cache with no synchronization.',
      fix: 'Only immutable objects with all-final fields (like String) tolerate racy publication safely. For anything else add volatile or use the holder-class idiom.',
    },
    {
      mistake: 'Running the x/y reordering test once, seeing no (0, 0), and concluding reordering never happens.',
      fix: 'The outcome is allowed by the JMM; whether you observe it depends on CPU, JIT and timing. Allowed behaviour is what you must design for.',
    },
  ],
  realTimeUsage: [
    'Spring singleton beans: the container builds beans on startup and registers them in DefaultSingletonBeanRegistry, which uses a ConcurrentHashMap and synchronized blocks. Those provide the happens-before edges that make your fully injected bean visible to every request thread. Mutable state you add to a singleton bean after startup is your responsibility.',
    'Constructor injection with final fields (recommended by Spring) gives you the final-field guarantee for free: once a bean is constructed, every thread sees its injected dependencies.',
    'Immutable DTOs and value objects (Java records, String, LocalDate, BigDecimal) can be shared between threads, cached in Caffeine/Redis clients, or passed to @Async methods without locking.',
    'ExecutorService and @Async: values you set before submitting a task are visible inside it, and the task\'s result is visible after Future.get() / CompletableFuture.join(). These guarantees come from the java.util.concurrent memory-consistency rules.',
    'Kafka and message consumers hand records from a poller thread to worker threads through BlockingQueues or executors, relying on the "put happens-before take" rule rather than ad-hoc volatile fields.',
    'Libraries such as Netty, Caffeine and the JDK\'s ConcurrentHashMap are written against the JMM using VarHandle acquire/release modes (Java 9+), a finer-grained tool than volatile.',
  ],
  interview: [
    {
      q: 'What is the Java Memory Model and why does Java need one?',
      a: 'The JMM (JLS chapter 17, JSR-133 since Java 5) is the contract that defines which writes a read in one thread is allowed to see when threads share memory. It exists because compilers reorder instructions, CPUs execute out of order and buffer writes, and caches are per core. The JMM lets the JVM and hardware optimise freely, while guaranteeing that a correctly synchronized program (one without data races) behaves as if all actions happened in some sequential order, on every platform.',
      followUps: ['What is a data race according to the JMM?', 'What is sequential consistency?', 'What changed in JSR-133?'],
    },
    {
      q: 'Explain happens-before and list the main rules.',
      a: 'If A happens-before B, then A\'s effects are visible to B and A is ordered before B. Main rules: program order within a thread; unlock of a monitor happens-before a later lock of the same monitor; a volatile write happens-before a later read of that field; Thread.start() happens-before the started thread\'s actions; a thread\'s actions happen-before another thread returns from join() on it; interrupt happens-before detecting the interrupt; the end of a constructor freezes final fields. The relation is transitive, and java.util.concurrent adds more edges (queues, executors, futures, latches).',
      followUps: ['Does happens-before mean "happens earlier in time"?', 'Which happens-before edge does CountDownLatch provide?', 'How does transitivity let a volatile flag publish non-volatile data?'],
    },
    {
      q: 'What is safe publication? Give ways to achieve it.',
      a: 'Safely publishing an object means making its reference visible to other threads in a way that also guarantees they see its fully constructed state. Ways: initialise from a static initializer; store the reference in a volatile field or AtomicReference; store it in a final field of a properly constructed object; store it in a field guarded by a lock that readers also take; or hand it over through a thread-safe collection such as ConcurrentHashMap or BlockingQueue. Effectively immutable objects need safe publication; truly immutable objects with final fields are safe even when published through a race.',
      followUps: ['Why is the holder-class singleton idiom thread-safe?', 'What does "this escape" mean and why is it dangerous?'],
    },
    {
      q: 'Why are immutable objects automatically thread-safe? What exactly do final fields guarantee?',
      a: 'An immutable object\'s state cannot change after construction, so there are no writes to race with. JLS 17.5 adds a visibility guarantee: when a constructor completes, final fields are frozen, and any thread that later obtains a reference to the object sees those fields (and the objects they reference, as of the freeze) correctly initialised, even without synchronization. Conditions: all fields final, "this" does not escape during construction, and mutable components are defensively copied. Records make the first condition automatic.',
      followUps: ['Is a record with a List component automatically immutable?', 'Why is String immutable and why does that matter for thread safety?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Why does Java need a memory model?',
      options: ['To decide how much heap memory the JVM uses', 'Because compilers and CPUs reorder and cache memory operations, so rules are needed for what one thread sees of another\'s writes', 'To manage garbage collection between threads', 'To limit the number of threads a program can create'],
      answer: 1,
      explanation: 'The JMM defines cross-thread visibility and ordering in the presence of compiler/CPU optimisations.',
      whyWrong: ['Heap size is configured with -Xmx; that is not the JMM.', '', 'GC is a separate topic (memory management, not the memory model).', 'Thread limits come from the OS and memory, not the JMM.'],
    },
    {
      difficulty: 'BASIC',
      question: 'If action A happens-before action B, what does that guarantee?',
      options: ['A runs on a faster CPU than B', 'A and B run on the same thread', 'A finishes at an earlier clock time than B, nothing more', 'The effects of A are visible to B, and A is ordered before B'],
      answer: 3,
      explanation: 'happens-before is about visibility and ordering, not wall-clock time or which thread runs where.',
      whyWrong: ['CPU speed is irrelevant.', 'Many happens-before rules connect different threads (volatile, locks, start, join).', 'It is not about clock time; it guarantees visibility.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'After t.join() returns in the main thread, what is guaranteed?',
      options: ['main sees all writes that thread t made before it finished', 'Nothing about visibility, only that t is no longer running', 't will be restarted', 'Only volatile fields written by t are visible'],
      answer: 0,
      explanation: 'Thread termination rule: all actions in t happen-before another thread returns from t.join().',
      whyWrong: ['', 'join also gives a visibility guarantee, not just a timing one.', 'A terminated thread cannot be restarted.', 'All writes, volatile or not, are visible after join.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Two threads start with x = y = 0. Thread 1: x = 1; r1 = y;  Thread 2: y = 1; r2 = x;  With x and y as plain (non-volatile) fields, which results does the JMM allow?',
      options: ['Only r1=1, r2=1', 'Only (0,1) or (1,0)', '(0,1), (1,0), (1,1) and also (0,0)', 'Only (0,0)'],
      answer: 2,
      explanation: 'Writes may be buffered or reordered after the reads, so both threads can read the old 0. Making x and y volatile forbids (0,0).',
      whyWrong: ['That is just one possible interleaving.', 'This is the intuitive sequential answer, but reordering also allows (0,0).', '', '(0,0) is allowed, not forced.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'A class has only final fields, and the constructor does not let "this" escape. Another thread gets a reference to the object through a plain (non-volatile) field. What will it see in the final fields?',
      options: ['Possibly default values like 0 or null', 'The values set by the constructor, guaranteed by final-field semantics', 'A compile error, because final fields cannot be shared', 'An exception at runtime'],
      answer: 1,
      explanation: 'JLS 17.5: final fields are frozen at the end of the constructor and are seen correctly by any thread that obtains the reference afterwards.',
      whyWrong: ['That risk applies to non-final fields of racily published objects.', '', 'Sharing objects with final fields is perfectly legal.', 'No exception is involved.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What does this program print?',
      code: `public class S {
    static int value;
    static int result;
    public static void main(String[] args) throws InterruptedException {
        value = 10;
        Thread t = new Thread(() -> result = value);
        t.start();
        t.join();
        System.out.println(result);
    }
}`,
      options: ['0 or 10, it is not guaranteed', 'Always 0', '10, guaranteed by the thread start and join rules', 'Compilation error: lambda cannot assign a static field'],
      answer: 2,
      explanation: 'value = 10 happens-before t.start(), which happens-before t reading value; t\'s write happens-before join() returning. No volatile is needed.',
      whyWrong: ['start and join create happens-before edges, so the result is guaranteed.', 't reads value after start(), and the start rule makes 10 visible.', '', 'Lambdas can assign static fields; only captured local variables must be effectively final.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Writer: data = 7; flag = true; (flag is volatile, data is not). Reader: if (flag) print(data). If the reader sees flag == true, what can it print?',
      options: ['0 or 7', 'Always 0', 'Nothing; it throws an exception', 'Always 7'],
      answer: 3,
      explanation: 'data = 7 is before the volatile write in program order; the volatile write happens-before the read that sees true; then the read of data follows. Transitivity guarantees 7.',
      whyWrong: ['The happens-before chain rules out 0 once flag is seen as true.', 'The chain guarantees the new value.', 'Reading an int never throws.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'A constructor does EventBus.register(this) before assigning its final fields. A listener thread receives an event immediately. What can it see?',
      options: ['Always the final values, because fields are final', 'Default values (0/null) in the final fields, because "this" escaped before construction finished', 'A compile error prevents register(this) in a constructor', 'The JVM delays the event until the constructor ends'],
      answer: 1,
      explanation: 'Final-field guarantees only hold for threads that obtain the reference after the constructor completes. Escaping this breaks them.',
      whyWrong: ['The freeze happens at the end of the constructor, which has not happened yet.', '', 'It compiles; the compiler does not stop this-escape.', 'The JVM does no such thing.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which of these is NOT a safe way to publish an object to other threads?',
      options: ['Assign it in a static initializer', 'Store it in a volatile field', 'Store it in a final field of a properly constructed object', 'Assign it to a plain non-volatile field in one thread and read it in another without any synchronization'],
      answer: 3,
      explanation: 'Without a happens-before edge, readers may see null, a stale object, or a partially constructed one.',
      whyWrong: ['Class initialisation is synchronized by the JVM, so it is safe.', 'The volatile write/read creates the edge.', 'Final-field semantics make this safe.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Why can hundreds of request threads safely use a Spring singleton service whose dependencies were injected through its constructor into final fields?',
      options: ['Bean creation and registration go through synchronized/concurrent structures, and final fields are frozen, so every thread sees the fully built bean; only later mutable state needs extra care', 'Spring creates a separate copy of the bean for every thread', 'Spring wraps every method in synchronized', 'Request threads never run at the same time'],
      answer: 0,
      explanation: 'The container publishes beans safely (ConcurrentHashMap and locks in the singleton registry) and final fields add their own guarantee. Mutable fields you change at runtime still need synchronization.',
      whyWrong: ['', 'That would be prototype or request scope, not singleton.', 'Spring does not synchronize your methods.', 'Servlet containers run requests concurrently on a thread pool.'],
    },
  ],
  keyDefinitions: [
    { term: 'Java Memory Model (JMM)', meaning: 'JLS chapter 17: rules for which values reads may return when threads share memory.' },
    { term: 'Happens-before', meaning: 'A relation guaranteeing that the effects of one action are visible to, and ordered before, another.' },
    { term: 'Data race', meaning: 'Two threads access the same variable, at least one writes, and no happens-before orders them.' },
    { term: 'Safe publication', meaning: 'Making an object reference visible to other threads together with a happens-before edge.' },
    { term: 'Final field freeze', meaning: 'At the end of a constructor, final fields become guaranteed-visible to threads that later get the reference.' },
    { term: 'Reordering', meaning: 'The compiler or CPU executing or exposing memory operations in a different order than written.' },
  ],
  importantNotes: [
    'The "working memory vs main memory" picture is a mental model; the JLS defines rules via happens-before.',
    'Correctly synchronized (data-race-free) programs behave sequentially consistent on every JVM and CPU.',
    'Key edges: program order, unlock→lock, volatile write→read, start, join, final freeze; all transitive.',
    'happens-before is about visibility and ordering, not wall-clock time.',
    'Never let "this" escape a constructor; it voids final-field guarantees.',
    'Immutable objects (records with defensive copies, String) are the simplest route to thread safety.',
  ],
  quickRevision: [
    'Why JMM: compiler/JIT reordering + CPU out-of-order execution + per-core caches.',
    'No happens-before edge between write and read = data race = surprising values.',
    'x/y puzzle: (0,0) is allowed for plain fields, forbidden with volatile.',
    'Safe publication: static init, volatile/AtomicReference, final field, lock, concurrent collection.',
    'java.util.concurrent adds edges: queue put→take, submit→run, task→Future.get, countDown→await.',
  ],
}
