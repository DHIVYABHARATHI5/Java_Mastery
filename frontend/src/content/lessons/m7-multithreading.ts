import type { Lesson } from '../types'

export const multithreading: Lesson = {
  slug: 'm7-multithreading',
  javaVersion: 'Java 1.0+ (virtual threads: Java 21)',
  readMinutes: 22,
  kidExplanation:
    'Imagine your mom is cooking dinner alone. She boils rice, then chops vegetables, then fries them, one job after another. Dinner takes a long time. Now your dad and your big sister help: one boils rice while another chops vegetables at the same time. Dinner is ready much faster. The kitchen is the program, and each helper is a thread. They all share the same kitchen, the same knife and the same stove, so they must be careful not to grab the same knife at the same moment!',
  simplerExplanation:
    'A program normally does one thing at a time, like a single shop with one cashier. A long queue forms. Multithreading opens more cashier counters inside the same shop, so many customers are served together. Another example: a music app plays a song while you scroll the playlist. One thread plays music, another listens to your finger. If there were only one thread, the music would stop every time you scrolled.',
  definition:
    'A thread is the smallest unit of execution inside a process: a separate path of code with its own call stack and program counter. Multithreading means running two or more threads inside one Java process at the same time. All threads of a process share its heap memory (objects, static fields), which makes communication cheap but also makes shared data unsafe unless it is protected.',
  why: [
    'Responsiveness: a slow job (file upload, report generation) runs on a background thread, so the main flow or UI stays usable.',
    'Throughput: while one thread waits for a database or HTTP response, other threads can keep the CPU busy serving other requests.',
    'Multi-core usage: modern CPUs have 4, 8 or more cores. A single thread can use only one core at a time; several threads can truly run in parallel.',
    'Natural fit for servers: a web server handles thousands of independent requests; giving each request its own thread keeps the code simple and sequential to read.',
    'Background housekeeping: the JVM itself uses threads for garbage collection, JIT compilation and finalization-like cleanup work.',
  ],
  realWorld: {
    title: 'A restaurant kitchen',
    text: 'The restaurant (process) has one kitchen, one fridge and one set of pans (shared heap memory). Each cook (thread) has their own order slip and their own place in the recipe (their own stack). Cooks work at the same time, so ten orders are cooked together instead of one by one. But if two cooks reach for the last tomato at once, or each holds one pan and waits for the other\'s pan, the kitchen gets into trouble. That is exactly what race conditions and deadlocks are in software.',
  },
  internal: [
    'Process vs thread: a process is a running program with its own memory space given by the operating system (each java command starts one JVM process). A thread lives inside a process. Processes are isolated from each other; threads of the same process share the heap, the loaded classes and open files.',
    'Each thread gets its own JVM stack (method frames and local variables) and its own program counter. Objects created with new live on the shared heap, so any thread holding a reference can read or change them.',
    'Concurrency vs parallelism: concurrency means several tasks are in progress during the same period, possibly by switching quickly on one core. Parallelism means tasks literally execute at the same instant on different cores. Multithreading gives you concurrency always, and parallelism when there are free cores.',
    'Scheduling: a classic Java thread (a platform thread) is a thin wrapper around an operating system thread. The OS scheduler decides which thread runs on which core and for how long, so the order in which threads run is not predictable.',
    'The main thread: when you run java MyApp, the JVM creates a thread named "main" and calls main() on it. The JVM also starts its own system threads (GC, JIT compiler, signal handling); these are HotSpot implementation details you see in a thread dump.',
    'JVM exit rule: the JVM keeps running until every non-daemon thread has finished (or System.exit() is called). Daemon threads do not keep it alive.',
    'Risks of shared memory: (1) race conditions, when two threads read-modify-write the same data and updates are lost; (2) visibility problems, when one thread\'s write is not seen by another because of CPU caches and reordering; (3) deadlock, when threads wait forever for locks held by each other. These are covered in the Race conditions, Volatile keyword, Java Memory Model, Synchronization, Locks and Deadlock lessons.',
    'Platform vs virtual threads (Java 21): a platform thread maps 1:1 to an OS thread, uses about 1 MB of reserved stack by default (HotSpot, configurable) and is expensive to create in large numbers. A virtual thread is managed by the JVM and mounted on a small pool of carrier platform threads only while it runs. When it blocks on I/O it is unmounted, so you can have millions of them. They help I/O-heavy code scale; they do not make CPU-heavy work faster.',
  ],
  syntax: {
    code: `// 1. Describe the work (a Runnable, here as a lambda)
Runnable task = () -> System.out.println("working");

// 2. Create a thread for it (optionally give it a name)
Thread worker = new Thread(task, "worker-1");

// 3. Start it: the JVM creates a new call stack and calls run() there
worker.start();

// 4. Wait for it to finish before using its results
worker.join();

// Java 21: a virtual thread
Thread v = Thread.ofVirtual().start(task);`,
    note: 'Always call start(), not run(), to get a new thread. join() makes the caller wait and also guarantees it sees everything the finished thread wrote.',
  },
  example: {
    title: 'Two workers sum half a range each; main joins and prints in a fixed order',
    code: `public class TwoWorkers {
    public static void main(String[] args) throws InterruptedException {
        System.out.println("main runs in: " + Thread.currentThread().getName());

        long[] partial = new long[2];

        Thread w1 = new Thread(() -> partial[0] = sum(1, 500), "worker-1");
        Thread w2 = new Thread(() -> partial[1] = sum(501, 1000), "worker-2");

        w1.start();
        w2.start();
        System.out.println("Both workers started");

        w1.join();
        w2.join();

        System.out.println(w1.getName() + " sum = " + partial[0]);
        System.out.println(w2.getName() + " sum = " + partial[1]);
        System.out.println("Total = " + (partial[0] + partial[1]));
        System.out.println("worker-1 still alive? " + w1.isAlive());

        Thread v = Thread.ofVirtual().name("virtual-1").start(() -> partial[0] = sum(1, 10));
        v.join();
        System.out.println(v.getName() + " is virtual? " + v.isVirtual() + ", sum = " + partial[0]);
    }

    static long sum(int from, int to) {
        long s = 0;
        for (int i = from; i <= to; i++) {
            s += i;
        }
        return s;
    }
}`,
    output: `main runs in: main
Both workers started
worker-1 sum = 125250
worker-2 sum = 375250
Total = 500500
worker-1 still alive? false
virtual-1 is virtual? true, sum = 55`,
    lineByLine: [
      { lines: '2', text: 'main() is declared to throw InterruptedException because join() can be interrupted.' },
      { lines: '3', text: 'Thread.currentThread() returns the thread running this line. The JVM names it "main".' },
      { lines: '5', text: 'A small array on the heap. Each worker writes only its own slot, so the two threads never touch the same element.' },
      { lines: '7-8', text: 'Two Thread objects are created with a lambda (the task) and a name. Nothing runs yet: both are in the NEW state.' },
      { lines: '10-11', text: 'start() asks the JVM to create a real thread with its own stack and call the lambda there. From now on three threads run at once.' },
      { lines: '12', text: 'Printed by main. The workers print nothing, so the output stays in a fixed order no matter how the OS schedules them.' },
      { lines: '14-15', text: 'join() blocks main until each worker has finished. It also guarantees main sees the values the workers wrote (a happens-before edge).' },
      { lines: '17-19', text: 'Main prints the results in a fixed order: 1..500 = 125250, 501..1000 = 375250, total 500500.' },
      { lines: '20', text: 'isAlive() is false because the worker\'s run() has completed.' },
      { lines: '22', text: 'Java 21 builder: Thread.ofVirtual() creates a virtual thread, names it and starts it in one call.' },
      { lines: '23-24', text: 'Join the virtual thread exactly like a platform thread, then print. isVirtual() confirms its kind; 1..10 = 55.' },
      { lines: '27-33', text: 'A plain helper method. Its local variables (s, i) live on the stack of whichever thread calls it, so each worker has its own copy.' },
    ],
  },
  execution: [
    'The JVM starts, creates the "main" thread and calls main(). Line 3 prints "main runs in: main".',
    'Two Thread objects are created. They are just Java objects in the NEW state; no OS thread exists yet.',
    'w1.start() and w2.start() create two OS threads. Now main, worker-1 and worker-2 can run at the same time on different cores.',
    'Main prints "Both workers started". Meanwhile worker-1 computes 125250 into partial[0] and worker-2 computes 375250 into partial[1]. Which finishes first does not matter.',
    'w1.join() waits until worker-1 ends; w2.join() waits until worker-2 ends. After both joins, main is guaranteed to see both results.',
    'Main prints the two sums, the total 500500 and isAlive() = false.',
    'A virtual thread is started, computes 55 into partial[0], and main joins it before printing. The JVM then exits because no non-daemon thread is left.',
  ],
  animation: 'threads',
  diagram: {
    title: 'One process, many threads, one shared heap',
    ascii: `                 JVM PROCESS  (java TwoWorkers)
 ┌──────────────────────────────────────────────────────────┐
 │  HEAP (shared by all threads)                            │
 │   partial = [125250, 375250]   Thread objects, Strings   │
 │        ▲                ▲                ▲               │
 │        │                │                │               │
 │  ┌───────────┐   ┌────────────┐   ┌────────────┐         │
 │  │ main      │   │ worker-1   │   │ worker-2   │         │
 │  │ stack     │   │ stack      │   │ stack      │         │
 │  │ PC        │   │ s, i (own) │   │ s, i (own) │         │
 │  └───────────┘   └────────────┘   └────────────┘         │
 └──────────────────────────────────────────────────────────┘

 time ─────────────────────────────────────────────────────▶
 main     : start w1, start w2 ── print ── join ...... join ── print results
 worker-1 :                  ███ sum(1,500) ███ done
 worker-2 :                   ████ sum(501,1000) ████ done

 Concurrency: 1 core, tasks take turns   [A][B][A][B][A]
 Parallelism: 2 cores, tasks run at once  core1 [AAAAA]
                                          core2 [BBBBB]`,
  },
  mistakes: [
    { mistake: 'Calling worker.run() and believing a new thread was started.', fix: 'run() is an ordinary method call on the current thread. Only start() creates a new thread.' },
    { mistake: 'Reading a worker\'s result right after start() without waiting.', fix: 'The worker may not have finished (or its write may not be visible). Use join(), a CountDownLatch or Future.get() before reading results.' },
    { mistake: 'Printing from several threads and expecting a fixed order.', fix: 'Thread scheduling is decided by the OS and changes from run to run. Collect results and print them from one thread in a fixed order.' },
    { mistake: 'Letting many threads update the same field (count++) without protection.', fix: 'count++ is read-modify-write and not atomic. Use synchronized, a Lock or AtomicInteger (see the Synchronization and Atomic classes lessons).' },
    { mistake: 'Creating a new platform thread for every small task in a loop.', fix: 'Platform threads are expensive. Use an ExecutorService thread pool, or virtual threads (Java 21) for many blocking tasks.' },
    { mistake: 'Expecting more threads to always mean more speed.', fix: 'For CPU-bound work, more threads than cores only adds switching overhead. Threads help most when work waits on I/O or can be split across cores.' },
  ],
  realTimeUsage: [
    'Spring Boot with embedded Tomcat serves each HTTP request on a worker thread from Tomcat\'s pool (default maximum 200, set with server.tomcat.threads.max). Your @RestController method runs on that request thread.',
    'Because one controller or service bean (a singleton) is called by many request threads at once, Spring beans should be stateless or keep shared state in thread-safe types.',
    'Spring Boot 3.2+ on Java 21 can run request handling on virtual threads with spring.threads.virtual.enabled=true, which helps blocking JDBC/HTTP code handle many more concurrent requests.',
    '@Async (with @EnableAsync) runs a method on a separate thread from a TaskExecutor, e.g. sending a confirmation email without making the user wait.',
    '@Scheduled (with @EnableScheduling) runs jobs such as nightly report generation or cache refresh on a scheduler thread.',
    'Connection pools such as HikariCP, Kafka consumers and JMS listeners all run their work on dedicated threads; JPA EntityManagers and Hibernate Sessions are not thread-safe and are bound to the current thread/transaction.',
  ],
  interview: [
    {
      q: 'What is the difference between a process and a thread?',
      a: 'A process is an independent running program with its own memory space, created by the OS; processes do not share memory by default and switching between them is relatively expensive. A thread is a path of execution inside a process. Threads of the same process share the heap and resources but each has its own stack and program counter, so they are cheaper to create and communicate through shared objects, which also means shared data needs synchronization.',
      followUps: ['What does each thread own, and what does it share?', 'How do two processes communicate?', 'Is one JVM one process?'],
    },
    {
      q: 'What is the difference between concurrency and parallelism?',
      a: 'Concurrency is about dealing with many tasks during overlapping time periods, possibly by interleaving them on one core. Parallelism is about executing tasks at the exact same moment on multiple cores. A multithreaded program is concurrent; it runs in parallel only if hardware cores are available and the OS schedules threads on them.',
      followUps: ['Can you have concurrency without parallelism?', 'Do parallel streams use threads? Which pool?'],
    },
    {
      q: 'Where does a Spring Boot application use multiple threads, and what does it mean for your beans?',
      a: 'Embedded Tomcat handles each request on a pool thread, @Async methods run on a TaskExecutor, @Scheduled jobs run on a scheduler thread, and message listeners run on consumer threads. Since beans are singletons by default, the same instance is used by many threads at once, so beans should not keep request-specific data in mutable fields; use local variables, method parameters or thread-safe types instead.',
      followUps: ['What is the default Tomcat max thread count?', 'How do virtual threads change this in Spring Boot 3.2+?', 'Is a @Service bean thread-safe by default?'],
    },
    {
      q: 'What are virtual threads and when would you use them?',
      a: 'Virtual threads (final in Java 21) are lightweight threads managed by the JVM rather than the OS. Many virtual threads are multiplexed onto a few carrier platform threads; when a virtual thread blocks on I/O it is unmounted so the carrier can run another one. They let you write simple blocking, thread-per-request code that scales to very large numbers of concurrent tasks. They suit I/O-bound workloads; for CPU-bound work they give no speedup, and you should not pool them.',
      followUps: ['What is a carrier thread?', 'What is pinning?', 'Should virtual threads be pooled?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about threads of the same process is correct?',
      options: ['Each thread has its own heap', 'Threads share the heap but each has its own stack', 'Threads share their stacks but not the heap', 'Threads share nothing'], answer: 1,
      explanation: 'Objects on the heap are visible to every thread of the process; local variables live on each thread\'s private stack.',
      whyWrong: ['There is one heap per JVM process, shared by all threads.', '', 'It is the opposite: stacks are private, the heap is shared.', 'Sharing the heap is the defining feature (and danger) of threads.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the name of the thread that runs main() in a plain Java program?',
      options: ['Thread-0', 'worker', 'main', 'system'], answer: 2,
      explanation: 'The JVM creates a thread named "main" and invokes main() on it.',
      whyWrong: ['Thread-0 is the default name of the first thread you create yourself.', 'worker is not a JVM default name.', '', '"system" is a thread group name, not the thread running main().'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these truly requires more than one CPU core?',
      options: ['Parallelism', 'Concurrency', 'Multitasking by time-slicing', 'Using two threads'], answer: 0,
      explanation: 'Parallelism means two tasks execute at the same instant, which needs at least two cores. Concurrency can happen on one core by switching.',
      whyWrong: ['', 'Concurrency works on a single core by interleaving.', 'Time-slicing is how one core runs many tasks.', 'Two threads can run on one core; they just take turns.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Thread t = new Thread(() -> System.out.println("B"));
t.start();
t.join();
System.out.println("A");`,
      options: ['A then B', 'B then A', 'Either order, it varies', 'Only A'], answer: 1,
      explanation: 'join() makes the main thread wait until t has finished, so "B" is always printed before "A".',
      whyWrong: ['main cannot print A until t has finished.', '', 'Without join() the order would vary; join() fixes it.', 't is started and joined, so B is printed.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why are race conditions possible in a multithreaded Java program?',
      options: ['Because each thread copies all objects', 'Because the JVM runs threads one at a time', 'Because local variables are shared', 'Because threads share heap objects and their operations can interleave'], answer: 3,
      explanation: 'Two threads can read and update the same object at overlapping times; non-atomic steps like count++ can then lose updates.',
      whyWrong: ['Objects are not copied per thread; references point to the same heap object.', 'Threads can run simultaneously on multiple cores and interleave on one core.', 'Local variables are private to each thread\'s stack.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'By default, how does Spring Boot\'s embedded Tomcat handle incoming HTTP requests?',
      options: ['Each request runs on a worker thread taken from a pool (default max 200)', 'All requests run on the main thread', 'A new process is started per request', 'Requests are queued and processed one by one'], answer: 0,
      explanation: 'Tomcat uses a thread pool; server.tomcat.threads.max defaults to 200.',
      whyWrong: ['', 'The main thread only boots the application.', 'Java web servers use threads, not processes, per request.', 'Requests are processed concurrently by the pool.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[] x = {0};
Thread t = new Thread(() -> x[0] = 42);
t.start();
t.join();
System.out.println(x[0]);`,
      options: ['0', '0 or 42, it varies', 'Compilation error', '42'], answer: 3,
      explanation: 'join() waits for t and creates a happens-before relationship, so main is guaranteed to see the write of 42.',
      whyWrong: ['The write completes before join() returns and is guaranteed visible.', 'It would vary only without join().', 'x is effectively final; changing an array element inside a lambda is allowed.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about Java 21 virtual threads is correct?',
      options: ['They make CPU-heavy calculations run faster', 'Each virtual thread is one OS thread', 'They are mounted on carrier platform threads and unmounted while blocked on I/O', 'They must be pooled like platform threads'], answer: 2,
      explanation: 'The JVM schedules virtual threads on a small set of carrier threads; blocking I/O unmounts them, freeing the carrier.',
      whyWrong: ['They improve scalability of blocking code, not raw CPU speed.', 'That describes platform threads.', '', 'They are cheap; create one per task instead of pooling.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'When does the JVM exit on its own?',
      options: ['When main() returns, always', 'When all non-daemon threads have finished', 'When all daemon threads have finished', 'Only when System.exit() is called'], answer: 1,
      explanation: 'The JVM waits for every non-daemon (user) thread. Daemon threads are abandoned when the last user thread ends.',
      whyWrong: ['If another non-daemon thread is still running, the JVM keeps going after main() returns.', '', 'Daemon threads never keep the JVM alive.', 'System.exit() is one way, but not the only one.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A @Service bean keeps the current user in a private non-final field set at the start of each request. What is the problem?',
      options: ['No problem, each request gets its own bean', 'Spring will refuse to start', 'The singleton bean is shared by many request threads, so one request can see another user\'s value', 'Fields in beans are automatically thread-local'], answer: 2,
      explanation: 'Beans are singletons by default and are called concurrently by Tomcat request threads; mutable instance fields become shared state.',
      whyWrong: ['Singleton scope means one instance for the whole application.', 'Spring does not detect this at startup.', '', 'Nothing is thread-local unless you use ThreadLocal or request scope.'],
    },
  ],
  keyDefinitions: [
    { term: 'Process', meaning: 'A running program with its own OS-given memory space; one JVM is one process.' },
    { term: 'Thread', meaning: 'An independent path of execution inside a process with its own stack and program counter.' },
    { term: 'Multithreading', meaning: 'Running several threads inside one process at the same time.' },
    { term: 'Concurrency', meaning: 'Several tasks in progress during the same period, possibly interleaved on one core.' },
    { term: 'Parallelism', meaning: 'Several tasks executing at the same instant on different cores.' },
    { term: 'Main thread', meaning: 'The thread the JVM creates to run main().' },
    { term: 'Platform thread', meaning: 'A Thread backed 1:1 by an operating system thread.' },
    { term: 'Virtual thread', meaning: 'A lightweight JVM-managed thread (Java 21) run on carrier platform threads.' },
  ],
  importantNotes: [
    'start() creates a new thread; run() does not.',
    'Thread execution order is not guaranteed. Never rely on it; use join(), latches or futures.',
    'Heap is shared, stacks are private. Shared mutable data needs protection.',
    'The JVM exits when all non-daemon threads finish.',
    'Virtual threads help I/O-bound concurrency, not CPU-bound speed.',
    'In Spring Boot, singleton beans are used by many request threads at once: keep them stateless.',
  ],
  quickRevision: [
    'Process = own memory. Thread = path inside a process, shares heap, owns stack.',
    'Concurrency = overlapping in time. Parallelism = same instant on multiple cores.',
    'Why: responsiveness, throughput, multi-core usage.',
    'Risks: race conditions, visibility problems, deadlock.',
    'new Thread(task, name) → start() → join().',
    'Spring: Tomcat request threads, @Async, @Scheduled; Java 21: spring.threads.virtual.enabled=true.',
  ],
}
