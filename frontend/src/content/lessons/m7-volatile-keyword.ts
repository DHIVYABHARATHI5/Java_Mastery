import type { Lesson } from '../types'

export const volatileKeyword: Lesson = {
  slug: 'm7-volatile-keyword',
  readMinutes: 20,
  kidExplanation:
    'Imagine two children, Ravi and Meena, doing homework in different rooms. Mum writes "Dinner is ready, stop studying!" on a big whiteboard in the hall. Ravi is lazy: he copied the whiteboard into his notebook in the morning and only ever reads his notebook, so he never finds out that dinner is ready. Meena walks to the hall and reads the real whiteboard every time, so she stops as soon as Mum writes the message. The volatile keyword tells Java: "every thread must read this value from the real whiteboard, never from its own old notebook copy."',
  simplerExplanation:
    'Think of a railway signal. If the train driver uses a photo of the signal he took an hour ago, he may keep driving even after the signal turned red. A volatile variable is like a signal the driver must look at with his own eyes every single time. Second example: a shop puts the price on a digital screen. If a cashier memorised yesterday\'s price, the customer is charged wrongly. "volatile price" means every cashier must look at the screen each time. But note: looking at the screen is not the same as two cashiers safely changing the price at the same moment. volatile only fixes the "looking" part.',
  definition:
    'volatile is a field modifier. Every read of a volatile field sees the most recent write to that field by any thread (visibility), and the JVM may not move ordinary reads and writes across a volatile access in a way that breaks the happens-before rules (ordering). volatile does NOT make compound actions such as count++ atomic, and it does not give mutual exclusion. It can be applied only to instance or static fields, never to local variables, methods or classes, and never together with final.',
  why: [
    'Without it, a thread may keep using a stale value: the JIT compiler is allowed to read a plain field once and keep it in a CPU register, so a loop like while (running) { } may never see another thread set running = false.',
    'It is the lightest built-in tool for one-writer / many-reader data: a stop flag, a "ready" signal, a reference to the latest immutable configuration.',
    'It forbids harmful reordering. In double-checked locking, volatile stops another thread from seeing a non-null reference to an object whose constructor has not finished.',
    'It costs much less than a lock for reads and never blocks a thread, so it suits hot paths that read a flag millions of times.',
    'Interviewers love it because it tests whether you understand the difference between visibility and atomicity, which is the root of many real production bugs.',
  ],
  realWorld: {
    title: 'The "shop closed" sign',
    text: 'A shop owner flips a sign from OPEN to CLOSED. Every assistant must check the actual sign before serving a new customer, not remember what it said at 9 a.m. That sign is a volatile boolean: one person writes it, many people read it, and nobody does "read-modify-write" on it. If two owners both tried to add 1 to a "customers served" counter written on the sign at the same moment, the sign alone would not stop them from overwriting each other; that needs a lock or an atomic counter.',
  },
  internal: [
    'Modern CPUs have per-core caches and store buffers, and the JIT keeps hot values in registers. A write by core 1 may sit in its store buffer for a while, and a read by core 2 may be served from a register that is never reloaded. The Java Memory Model (next lesson) defines which values a read is allowed to return.',
    'For a plain field, the JIT may "hoist" the read out of a loop: while (running) { } can legally be compiled to if (running) { while (true) { } } because nothing inside the loop writes running. This is why a non-volatile stop flag can make a thread spin forever. Whether it actually happens depends on the JIT, the CPU and timing, which is exactly what makes the bug hard to reproduce.',
    'For a volatile field, every read must actually read memory and every write must become visible to other cores. In HotSpot this is implemented with memory barriers (fences). On x86 a volatile write is followed by a locked instruction or mfence; volatile reads are ordinary loads because x86 already orders loads strongly. On ARM, HotSpot uses load-acquire/store-release instructions. These are HotSpot implementation details, not language rules.',
    'Ordering rule (happens-before): a write to a volatile field happens-before every later read of that same field. Everything the writer thread did BEFORE the volatile write is visible to a reader thread AFTER it reads the new value. This is why a volatile flag can safely "publish" plain data written before it.',
    'Atomicity: reads and writes of a volatile long or double are atomic (JLS 17.7). A non-volatile long/double may, in theory, be written as two 32-bit halves on some JVMs. Beyond that single read or single write, volatile gives no atomicity: count++ is read, add, write, three steps, and two threads can interleave between them.',
    'volatile applies to the variable, not to the object it points to. A volatile int[] or volatile List makes the reference visible, not changes to the elements. Use AtomicIntegerArray, concurrent collections, or publish a new immutable object.',
  ],
  syntax: {
    code: `class Worker {
    private volatile boolean running = true;   // instance field
    private static volatile Config current;     // static field

    void stop() { running = false; }           // single write: fine
    void loop() { while (running) { /* work */ } }
}

// NOT allowed:
// volatile int x = 1;          (local variable)  -> compile error
// volatile final int y = 1;    (final + volatile) -> compile error
// volatile void m() { }        (method)          -> compile error`,
    note: 'Only fields. Safe for single reads and single writes. Not safe for check-then-act or read-modify-write (count++, if (x == null) x = ...).',
  },
  example: {
    title: 'A volatile stop flag and a double-checked locking singleton',
    code: `import java.util.concurrent.CountDownLatch;

public class VolatileDemo {
    private static volatile boolean running = true;

    static class Config {
        private static volatile Config instance;
        private Config() { }

        static Config getInstance() {
            Config local = instance;
            if (local == null) {
                synchronized (Config.class) {
                    local = instance;
                    if (local == null) {
                        instance = local = new Config();
                    }
                }
            }
            return local;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        CountDownLatch started = new CountDownLatch(1);
        Thread worker = new Thread(() -> {
            started.countDown();
            while (running) {
                Thread.onSpinWait();
            }
        });
        worker.start();
        started.await();
        System.out.println("Worker is spinning");

        Thread.sleep(50);
        running = false;
        System.out.println("Main wrote running = false");
        worker.join(2000);
        System.out.println("Worker still alive? " + worker.isAlive());

        Config[] seen = new Config[4];
        Thread[] callers = new Thread[4];
        for (int i = 0; i < 4; i++) {
            int idx = i;
            callers[i] = new Thread(() -> seen[idx] = Config.getInstance());
            callers[i].start();
        }
        for (Thread t : callers) t.join();
        boolean same = seen[0] == seen[1] && seen[1] == seen[2] && seen[2] == seen[3];
        System.out.println("All 4 threads got the same Config? " + same);
    }
}`,
    output: `Worker is spinning
Main wrote running = false
Worker still alive? false
All 4 threads got the same Config? true`,
    lineByLine: [
      { lines: '1', text: 'CountDownLatch lets main wait until the worker has really started, so the first message is printed at a predictable moment.' },
      { lines: '4', text: 'The stop flag. Because it is volatile, the worker is guaranteed to see main\'s write. Remove volatile and the loop on line 28 might never end (described below; we never run that version).' },
      { lines: '6-8', text: 'A nested Config class with a private constructor, so getInstance() is the only way to get an object.' },
      { lines: '7', text: 'The singleton reference MUST be volatile for double-checked locking to be correct (explained in the execution steps).' },
      { lines: '11', text: 'Reads the volatile field once into a local variable. This avoids a second volatile read on the fast path, a common optimisation.' },
      { lines: '12', text: 'First check, without a lock. After initialisation this is the path every caller takes: one volatile read, no locking.' },
      { lines: '13-14', text: 'Only the first callers get here. Inside the lock we read the field again, because another thread may have created the object while we waited.' },
      { lines: '15-16', text: 'Second check. If it is still null, create the object and write it to the volatile field. That volatile write publishes a fully constructed object.' },
      { lines: '24-25', text: 'main starts and creates a latch with a count of 1.' },
      { lines: '26-31', text: 'The worker counts the latch down, then spins while running is true. Thread.onSpinWait() (Java 9+) hints to the CPU that this is a busy-wait loop; it does not affect correctness.' },
      { lines: '32-34', text: 'Start the worker, wait for its signal, then print. Only main prints, so output order is fixed.' },
      { lines: '36-37', text: 'Let the worker spin for about 50 ms, then write false to the volatile flag.' },
      { lines: '39-40', text: 'join(2000) waits up to 2 seconds. Thanks to volatile, the worker sees false almost immediately and exits, so isAlive() is false. The timeout is only a safety net.' },
      { lines: '42-48', text: 'Four threads call getInstance() at the same time and store what they got in their own array slot.' },
      { lines: '49', text: 'join() each thread. After join, main is guaranteed to see the values they wrote into seen[].' },
      { lines: '50-51', text: 'Compare references with ==. All four are the same object, so the singleton worked.' },
    ],
  },
  execution: [
    'main creates the latch and the worker thread and starts it. The worker counts the latch down and enters the while (running) loop.',
    'main wakes from started.await() and prints "Worker is spinning".',
    'main sleeps 50 ms. During this time the worker reads the volatile running field on every loop iteration; it is true, so it keeps spinning.',
    'main writes running = false. Because the field is volatile, this write becomes visible to the worker, and the worker\'s next read returns false.',
    'The worker leaves the loop and its run() ends. main prints "Main wrote running = false", join returns well before 2 seconds, and "Worker still alive? false" is printed.',
    'Non-volatile version (described only, never run here): the JIT may compile the loop as "read running once, then loop forever", so the worker could spin at 100% CPU forever and join(2000) would time out. It may also happen to work on your laptop and hang in production, which is why it is so dangerous.',
    'Four caller threads race into getInstance(). One of them wins the lock, sees null twice, constructs Config and writes it to the volatile instance field. The others either wait for the lock and then see non-null on the second check, or arrive later and see non-null on the first check.',
    'Why volatile is required in double-checked locking: "instance = new Config()" is really (1) allocate memory, (2) run the constructor, (3) store the reference. Without volatile, the compiler or CPU may let another thread observe step 3 before step 2, so it could skip the lock and use a half-built object. The volatile write forbids that reordering: everything the constructor did happens-before any thread reads the non-null reference.',
    'main joins all four callers and prints "All 4 threads got the same Config? true".',
  ],
  animation: 'threads',
  diagram: {
    title: 'Visibility: stale register copy vs volatile read (mental model)',
    ascii: `  WITHOUT volatile                          WITH volatile
  ─────────────────                         ─────────────
  main thread        worker thread          main thread        worker thread
  running = false    reg = running (true)   running = false    read running ──┐
        │            while (reg) { }              │  (barrier)   (true, true,  │
        ▼              ▲   │                      ▼               ... false)  │
  ┌──────────────┐     └───┘ never reloads  ┌──────────────┐          ▲       │
  │ main memory  │       may spin forever   │ main memory  │──────────┘       │
  │ running=false│                          │ running=false│   every read     │
  └──────────────┘                          └──────────────┘   goes to memory │
                                                               → loop exits ◀─┘

  volatile vs synchronized vs Atomic
  ┌──────────────────┬────────────┬──────────────┬──────────────────┐
  │                  │ volatile   │ synchronized │ AtomicInteger    │
  ├──────────────────┼────────────┼──────────────┼──────────────────┤
  │ Visibility       │ yes        │ yes          │ yes              │
  │ Ordering (h-b)   │ yes        │ yes          │ yes              │
  │ Atomic count++   │ NO         │ yes          │ yes (CAS)        │
  │ Mutual exclusion │ no         │ yes          │ no (lock-free)   │
  │ Can block thread │ never      │ yes          │ never            │
  │ Scope            │ one field  │ block/method │ one variable     │
  │ Typical use      │ flags,     │ multi-field  │ counters,        │
  │                  │ DCL, config│ invariants   │ sequences        │
  └──────────────────┴────────────┴──────────────┴──────────────────┘`,
  },
  mistakes: [
    {
      mistake: 'Using "volatile int count" and doing count++ from many threads, believing volatile makes it thread-safe. Two threads read 5, both write 6, one increment is lost; the final total is often less than expected.',
      fix: 'Use AtomicInteger.incrementAndGet(), LongAdder, or a synchronized block. volatile is for single reads and single writes only.',
    },
    {
      mistake: 'Writing double-checked locking without volatile on the instance field.',
      fix: 'Declare the field volatile, or avoid DCL entirely: use the holder-class idiom (a static nested class with a static final field) or an enum singleton, both thread-safe because class initialisation is.',
    },
    {
      mistake: 'Check-then-act on a volatile: if (config == null) config = load(); executed by two threads at once.',
      fix: 'Both threads can see null and both load. Use synchronized, AtomicReference.compareAndSet, or computeIfAbsent on a ConcurrentHashMap.',
    },
    {
      mistake: 'Declaring "volatile List<String> items" and then calling items.add(...) from many threads.',
      fix: 'volatile only covers the reference. Use a concurrent collection, or build a new immutable list and assign it to the volatile field (copy-on-write).',
    },
    {
      mistake: 'Testing a non-volatile stop flag on a laptop, seeing it work, and shipping it.',
      fix: 'Visibility bugs depend on the JIT, CPU and timing. Code must be correct by the memory model, not by one lucky test run. Mark cross-thread flags volatile (or use AtomicBoolean).',
    },
    {
      mistake: 'Adding volatile to every field "just to be safe".',
      fix: 'It adds barriers on every access and hides the real design question. Prefer immutable objects, confinement to one thread, or higher-level concurrency utilities.',
    },
  ],
  realTimeUsage: [
    'Spring Framework itself relies on these primitives: many of its internal caches publish lazily computed state through volatile fields, and AbstractApplicationContext tracks its active/closed state with AtomicBoolean (the atomic cousin of a volatile flag).',
    'Background workers in Spring Boot services (Kafka consumers, polling loops, @Scheduled jobs you can pause) commonly use a volatile boolean running flag that a shutdown hook or @PreDestroy method sets to false.',
    'Refreshable configuration: a scheduler thread reloads feature flags or rates from a database and assigns a new immutable object to a volatile field; request threads only read the field. No locks on the request path.',
    'JDK classes use volatile internally: ConcurrentHashMap marks its table and node values volatile, FutureTask keeps its state in a volatile int, and the virtual-thread scheduler and java.util.concurrent locks are built on volatile state plus CAS.',
    'Connection pools such as HikariCP keep pool state (normal, suspended, shut down) in a volatile field that every borrowing thread reads.',
  ],
  interview: [
    {
      q: 'What does volatile guarantee, and what does it not guarantee?',
      a: 'It guarantees visibility (a read sees the latest write to that field by any thread) and ordering (a volatile write happens-before every later read of the same field, so writes made before the volatile write are visible after the read). It also makes reads/writes of long and double atomic. It does not make compound operations such as count++ or check-then-act atomic, and it provides no mutual exclusion.',
      followUps: ['Why is volatile count++ not thread-safe?', 'Is a volatile long write atomic? What about a plain long?', 'Can you declare a local variable volatile?'],
    },
    {
      q: 'Why must the instance field be volatile in double-checked locking?',
      a: 'Object creation is allocate, construct, assign. Without volatile, the JIT or CPU may make the assignment visible to another thread before the constructor\'s writes. That thread passes the first unsynchronized null check, sees a non-null reference, and uses a partially constructed object. Making the field volatile adds a happens-before edge from the write (after construction) to every read, so readers always see a fully built object. Since Java 5 this is correct; before Java 5 even volatile DCL was broken.',
      followUps: ['What is the holder-class idiom and why is it simpler?', 'Why is an enum singleton considered the safest?', 'Why copy the field into a local variable in getInstance()?'],
    },
    {
      q: 'Compare volatile, synchronized and AtomicInteger.',
      a: 'All three give visibility. volatile is a field modifier for single reads/writes, never blocks, and is cheapest. synchronized gives mutual exclusion plus visibility for a whole block, so it can protect invariants across several fields, but threads may block. AtomicInteger gives atomic read-modify-write on one variable using lock-free compare-and-set, so counters are correct without blocking. Choose volatile for flags and published references, Atomic for single-variable counters/updates, synchronized or Lock for multi-step or multi-field logic.',
      followUps: ['How would you implement a thread-safe counter that is incremented by 100 threads?', 'When would you choose ReentrantLock over synchronized?'],
    },
    {
      q: 'Your worker thread never stops even after another thread sets running = false. What is happening and how do you fix it?',
      a: 'The flag is a plain field, so the JIT is allowed to read it once and keep using the cached value (loop hoisting), and nothing forces the write to become visible to the worker. Fix: declare the field volatile or use AtomicBoolean. Alternatives: use Thread.interrupt() and check isInterrupted(), or submit the task to an ExecutorService and cancel it, which also wakes threads blocked in sleep/wait.',
      followUps: ['Why does the bug sometimes disappear when you add a System.out.println inside the loop?', 'How does interrupt() differ from a volatile flag?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What is the main guarantee of the volatile keyword?',
      options: ['Makes count++ atomic', 'Every thread sees the latest written value of the field', 'Only one thread can access the field at a time', 'The field is stored on the stack'],
      answer: 1,
      explanation: 'volatile is about visibility (and ordering): reads always see the most recent write by any thread.',
      whyWrong: ['count++ is still three steps and is not atomic with volatile.', '', 'That is mutual exclusion, which volatile does not provide.', 'Fields live in objects on the heap (or with the class), not on a thread stack.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Where can the volatile modifier be used?',
      options: ['On local variables', 'On methods', 'On instance and static fields', 'On classes'],
      answer: 2,
      explanation: 'volatile is a field modifier only. "volatile int x = 1;" inside a method fails with "illegal start of expression".',
      whyWrong: ['Local variables are confined to one thread, so volatile is not allowed (compile error).', '"modifier volatile not allowed here" compile error.', '', 'Classes cannot be volatile.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which is the most typical correct use of volatile?',
      options: ['A boolean flag written by one thread to tell another thread to stop', 'A shared counter incremented by 10 threads', 'A HashMap updated by many threads', 'A local loop variable'],
      answer: 0,
      explanation: 'A status/stop flag involves only single writes and single reads, exactly what volatile handles.',
      whyWrong: ['', 'Incrementing is read-modify-write; use AtomicInteger or LongAdder.', 'volatile would only cover the reference, not the map\'s internal state; use ConcurrentHashMap.', 'Local variables cannot be volatile.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Two threads each run this loop 1000 times on the same object. What is true about the final value of count?',
      code: `class Counter {
    volatile int count = 0;
    void inc() { count++; }
}`,
      options: ['It is always exactly 2000', 'Compilation error: ++ not allowed on volatile', 'It may be less than 2000 because count++ is not atomic', 'It may be more than 2000'],
      answer: 2,
      explanation: 'count++ reads, adds and writes. Two threads can read the same value and both write value+1, losing an update. volatile does not prevent that.',
      whyWrong: ['volatile gives visibility, not atomicity, so 2000 is not guaranteed.', 'It compiles fine.', '', 'Lost updates only reduce the total; there is no way to add extra increments.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when you compile this?',
      code: `public class VFinal {
    volatile final int x = 1;
}`,
      options: ['Compiles; x is visible to all threads', 'Compiles with a warning', 'Runtime error when x is read', 'Compilation error: illegal combination of modifiers'],
      answer: 3,
      explanation: 'javac reports "illegal combination of modifiers: final and volatile". A final field never changes, so volatile would be meaningless; final fields already have their own visibility guarantee.',
      whyWrong: ['It does not compile.', 'It is an error, not a warning.', 'The error is at compile time.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'In double-checked locking WITHOUT volatile, what can go wrong?',
      options: ['Two different instances are always created', 'Another thread may see a non-null reference to an object whose constructor has not finished', 'The synchronized block causes a deadlock', 'The class fails to compile'],
      answer: 1,
      explanation: 'The reference assignment can become visible before the constructor\'s field writes, so a thread skipping the lock may use a half-initialised object.',
      whyWrong: ['The second check inside the lock prevents duplicate creation; the real problem is a partially built object.', '', 'A single lock cannot deadlock here.', 'It compiles; the bug is at run time and rare.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Which statement about long and double fields is correct according to the JLS?',
      options: ['Writes to any long are always atomic', 'volatile has no effect on long or double', 'Writes to a long are never atomic, even if volatile', 'Reads and writes of a volatile long or double are always atomic'],
      answer: 3,
      explanation: 'JLS 17.7: a non-volatile long/double may be written as two 32-bit halves (word tearing). Declaring it volatile makes each single read and write atomic. Most 64-bit JVMs write longs atomically anyway, but only volatile guarantees it.',
      whyWrong: ['The JLS allows non-volatile long writes to be split into two halves.', 'volatile adds both atomic single access and visibility.', 'volatile long reads/writes are atomic.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'A field is declared "volatile int[] scores". Thread A runs scores[0] = 99. What does volatile guarantee about thread B seeing 99?',
      options: ['Nothing: volatile covers the array reference, not its elements', 'B always sees 99 immediately', 'B sees 99 only after A exits', 'It is a compile error to make an array volatile'],
      answer: 0,
      explanation: 'Writing an element does not write the volatile field itself. For element-level visibility and atomic updates use AtomicIntegerArray (or reassign a new array to the volatile field).',
      whyWrong: ['', 'Element writes are plain writes with no volatile semantics.', 'Thread exit gives no guarantee unless B calls A.join().', 'Arrays can be volatile; it just applies to the reference.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which pairing is correct?',
      options: ['volatile for a request counter; synchronized for a stop flag', 'AtomicInteger for updating two related fields together', 'volatile for a stop flag; AtomicInteger for a counter; synchronized for updating several fields as one unit', 'synchronized is never needed since Java 8'],
      answer: 2,
      explanation: 'Match the tool to the operation: single read/write → volatile; single-variable read-modify-write → Atomic; multi-step or multi-field invariant → lock.',
      whyWrong: ['volatile cannot make a counter correct; synchronized for a flag works but is heavier than needed.', 'An atomic covers one variable; two related fields need a lock or one immutable object in an AtomicReference.', '', 'synchronized is still widely used and correct.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A Spring singleton bean holds the current exchange rates. A @Scheduled job refreshes them every minute and hundreds of request threads read them. What is a clean, lock-free design?',
      options: ['A plain HashMap field updated in place by the job', 'Build a new immutable Rates object in the job and assign it to a volatile field; requests just read the field', 'Mark every getter synchronized', 'Store rates in a ThreadLocal'],
      answer: 1,
      explanation: 'Copy-on-write publication: the job constructs a complete immutable snapshot, then a single volatile write publishes it. Readers always see either the old or the new snapshot, never a half-updated one.',
      whyWrong: ['In-place updates of a HashMap race with readers and give no visibility guarantee.', '', 'Works but makes every request contend on one lock for no benefit.', 'Each thread would have its own copy and never see the refresh.'],
    },
  ],
  keyDefinitions: [
    { term: 'volatile', meaning: 'Field modifier guaranteeing visibility of the latest write and happens-before ordering; not atomicity for compound actions.' },
    { term: 'Visibility', meaning: 'Whether a write made by one thread can be seen by a read in another thread.' },
    { term: 'Atomicity', meaning: 'An operation happens as one indivisible step; no other thread can see or interleave a partial state.' },
    { term: 'Loop hoisting', meaning: 'A JIT optimisation that moves a field read out of a loop; legal for plain fields, forbidden for volatile ones.' },
    { term: 'Double-checked locking (DCL)', meaning: 'Lazy singleton pattern: check without lock, lock, check again, create. Correct only with a volatile field.' },
    { term: 'Memory barrier (fence)', meaning: 'A CPU/compiler instruction that limits reordering and forces visibility; HotSpot emits them around volatile accesses.' },
  ],
  importantNotes: [
    'volatile = visibility + ordering. NOT atomicity for count++ and NOT mutual exclusion.',
    'Only fields can be volatile. Not locals, methods, classes. Not together with final.',
    'Use volatile when exactly one thread writes, or when writes do not depend on the current value.',
    'DCL needs volatile; the holder-class idiom or enum singleton avoid the issue entirely.',
    'volatile on a reference does not make the referenced object or array elements thread-safe.',
    'A non-volatile stop flag might hang forever, might work: never rely on testing to prove visibility.',
  ],
  quickRevision: [
    'Stale value problem: caches/registers/JIT hoisting → thread never sees the new value.',
    'volatile write → happens-before → later volatile read of the same field.',
    'volatile count++ is broken → AtomicInteger / LongAdder / synchronized.',
    'Typical uses: stop flags, ready flags, DCL singleton, publishing an immutable config snapshot.',
    'volatile long/double reads and writes are atomic (JLS 17.7).',
  ],
}
