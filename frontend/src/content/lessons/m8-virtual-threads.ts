import type { Lesson } from '../types'

export const virtualThreads: Lesson = {
  slug: 'm8-virtual-threads',
  javaVersion: 'Java 21 (JEP 444; previews in 19 and 20). Pinning fix for synchronized: Java 24 (JEP 491). Scoped values final: Java 25',
  readMinutes: 22,
  kidExplanation:
    'Imagine a restaurant with only 4 cooks (the CPU cores). In the old system, every customer got their own waiter, and each waiter cost a lot of money, so the restaurant could only afford 200 waiters. When a waiter was waiting for food from the kitchen, he just stood there doing nothing. In the new system, the restaurant hands every customer a cheap paper order slip (a virtual thread). A few real waiters (carrier threads) carry whichever slips are ready to move. When an order is waiting for the kitchen, the slip is put on a hook, and the waiter picks up another slip. Now the restaurant can serve 10,000 customers with the same few waiters, because nobody stands around waiting.',
  simplerExplanation:
    'A virtual thread is a very light "pretend" thread. Java keeps millions of them as small notes in memory and lets a handful of real threads do the actual running. Whenever a virtual thread has to wait (for a database, a website, a file, or sleep), Java puts it aside and lets the real thread work on someone else. Another example: a library with 3 librarians and 1,000 readers. Readers who are just reading do not need a librarian. A librarian helps only those who are ready to borrow or return a book, so 3 librarians are enough for 1,000 readers.',
  definition:
    'A virtual thread is a lightweight java.lang.Thread managed by the JVM rather than by the operating system. Finalized in Java 21 by JEP 444, virtual threads are scheduled by the JDK onto a small pool of platform threads called carrier threads. When a virtual thread performs a blocking operation (sleep, socket or file I/O, lock waits), it is unmounted from its carrier and its stack is saved on the heap, freeing the carrier for other virtual threads. This lets simple, blocking, thread-per-request code scale to hundreds of thousands of concurrent tasks.',
  why: [
    'A platform thread is a thin wrapper around an OS thread. Each one reserves a large stack (often around 1 MB by default) and is expensive to create and switch, so a server can usually run only a few thousand of them.',
    'Typical enterprise code spends most of its time waiting for I/O (database, REST calls, message brokers). With platform threads, a waiting thread still occupies an OS thread, so throughput is limited by the thread pool size, not by the CPU.',
    'The usual workaround was asynchronous or reactive code (CompletableFuture chains, WebFlux, callbacks), which is harder to write, read, debug and profile.',
    'Virtual threads keep the simple blocking style (one thread per request, normal try/catch, readable stack traces) while scaling like asynchronous code for I/O-bound work.',
    'They are still java.lang.Thread, so existing APIs (ExecutorService, Future, locks, ThreadLocal) work, and most existing code can benefit with little or no change.',
  ],
  realWorld: {
    title: 'A call centre with hold music',
    text: 'A call centre has 10 agents but 1,000 callers. Most callers are on hold, waiting for some information to be looked up. Instead of assigning one agent per caller (who would sit silently while the lookup runs), the system parks a caller on hold and gives the agent the next caller who is ready to talk. When the lookup finishes, the parked caller is handed to whichever agent is free. Callers are virtual threads, agents are carrier threads, and putting a call on hold is unmounting.',
  },
  internal: [
    'Platform thread = 1:1 with an OS thread. Virtual thread = M:N: many virtual threads are multiplexed over a few carrier (platform) threads.',
    'The default scheduler is a dedicated ForkJoinPool working in FIFO mode. Its parallelism defaults to the number of available processors (it can be tuned with the system property jdk.virtualThreadScheduler.parallelism).',
    'Mounting: the scheduler runs a virtual thread on a free carrier thread. Unmounting: when the virtual thread blocks (Thread.sleep, socket read, BlockingQueue.take, ReentrantLock wait), its stack frames are copied to a heap object (a continuation) and the carrier is released. When the operation completes, the virtual thread is rescheduled and mounted again, possibly on a different carrier.',
    'Virtual threads are always daemon threads and always have normal priority. They have no name unless you give one (getName() returns an empty string).',
    'Pinning: in Java 21 to 23, a virtual thread that blocks while inside a synchronized block or method cannot unmount, so it pins (blocks) its carrier. JEP 491 in Java 24 removed this limitation for synchronized. Blocking inside native code (JNI) or a foreign function still pins. The JFR event jdk.VirtualThreadPinned helps find pinning.',
    'Virtual threads make waiting cheaper; they do not make the CPU faster. A CPU-bound task (hashing, image processing, big loops) occupies a carrier the whole time and gains nothing.',
    'History: preview in Java 19 (JEP 425) and Java 20 (JEP 436), final in Java 21 (JEP 444). Related: Scoped Values were preview in 21 (JEP 446) through 24 and became final in Java 25 (JEP 506). Structured Concurrency is still a preview API in Java 25.',
  ],
  syntax: {
    code: `// 1. Builder API (Java 21)
Thread t = Thread.ofVirtual().name("worker-1").start(() -> doWork());

// 2. Unstarted builder, start later
Thread u = Thread.ofVirtual().unstarted(() -> doWork());
u.start();

// 3. Static shortcut
Thread s = Thread.startVirtualThread(() -> doWork());

// 4. Executor: one NEW virtual thread per submitted task (preferred)
try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<String> f = ex.submit(() -> callRemoteService());
    String result = f.get();
}   // ExecutorService is AutoCloseable since Java 19: close() waits

// 5. Is the current thread virtual?
boolean v = Thread.currentThread().isVirtual();

// Spring Boot 3.2+ (application.properties)
// spring.threads.virtual.enabled=true`,
    note: 'Create a new virtual thread per task; never pool them. To limit how many tasks hit a slow resource at once, use a Semaphore, not a small pool.',
  },
  example: {
    title: '10,000 blocking tasks on virtual threads',
    code: `import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class VirtualThreadsDemo {

    static int fetchPrice(int productId) throws InterruptedException {
        Thread.sleep(Duration.ofMillis(100));   // pretend: a slow HTTP/DB call
        return productId % 10;
    }

    public static void main(String[] args) throws Exception {
        // 1. One virtual thread with the builder API
        Thread t1 = Thread.ofVirtual().name("vt-builder").start(
                () -> System.out.println("Hello from a virtual thread"));
        t1.join();
        System.out.println("t1 virtual? " + t1.isVirtual());

        // 2. The shortcut method
        Thread t2 = Thread.startVirtualThread(() -> { });
        t2.join();
        System.out.println("t2 virtual? " + t2.isVirtual());
        System.out.println("main virtual? " + Thread.currentThread().isVirtual());

        // 3. 10,000 blocking tasks, one virtual thread each
        int tasks = 10_000;
        List<Future<Integer>> futures = new ArrayList<>();
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < tasks; i++) {
                int id = i;
                futures.add(executor.submit(() -> fetchPrice(id)));
            }
        } // close() waits for every task to finish

        long total = 0;
        for (Future<Integer> f : futures) {
            total += f.get();
        }
        System.out.println("Tasks completed: " + futures.size());
        System.out.println("Sum of prices: " + total);
        System.out.println("All done");
    }
}`,
    output: `Hello from a virtual thread
t1 virtual? true
t2 virtual? true
main virtual? false
Tasks completed: 10000
Sum of prices: 45000
All done`,
    lineByLine: [
      { lines: '10-13', text: 'Simulates a blocking I/O call such as a REST or database request. Thread.sleep(Duration) exists since Java 19. Each call waits 100 ms and returns a small number.' },
      { lines: '11', text: 'When a virtual thread sleeps, it unmounts from its carrier thread, so the carrier is free to run other virtual threads during these 100 ms.' },
      { lines: '17-18', text: 'Thread.ofVirtual() returns a builder. name(...) sets the thread name and start(...) creates and starts the virtual thread with the given Runnable.' },
      { lines: '19', text: 'join() waits until t1 finishes, so its message is always printed before the next line. This keeps the output deterministic.' },
      { lines: '20', text: 'isVirtual() (Java 21) tells you which kind of thread you have.' },
      { lines: '23-24', text: 'Thread.startVirtualThread(...) is the shortest way to start a virtual thread. The empty lambda does nothing; we only check its type.' },
      { lines: '26', text: 'main itself runs on a normal platform thread, so this prints false.' },
      { lines: '31', text: 'newVirtualThreadPerTaskExecutor() starts a brand-new virtual thread for every submitted task. There is no pool and no queue limit. try-with-resources closes it at the end.' },
      { lines: '32-35', text: 'Submit 10,000 tasks. id is a fresh effectively final copy of i for the lambda. Each submit returns a Future that will hold the result.' },
      { lines: '36', text: 'Leaving the try block calls close(), which waits for all 10,000 tasks. Because they all sleep at the same time, this takes roughly the time of one sleep plus overhead, not 10,000 x 100 ms.' },
      { lines: '38-41', text: 'Collect the results in submission order from the main thread. f.get() returns immediately because every task is already done. The sum of id % 10 over 0..9999 is 1000 x 45 = 45000.' },
      { lines: '42-44', text: 'Print only the count and the result. Timings vary between machines, so they are not printed.' },
    ],
  },
  execution: [
    'main (a platform thread) builds a virtual thread named vt-builder and starts it. The scheduler mounts it on a carrier thread from its ForkJoinPool; it prints its greeting and ends. main\'s join() returns.',
    't1.isVirtual() prints true. A second virtual thread is started with startVirtualThread, joined, and reported as virtual. main reports false for itself.',
    'The virtual-thread-per-task executor is created. The loop submits 10,000 Callables; each submit creates a new virtual thread (a few hundred bytes to a few KB, not a 1 MB OS stack).',
    'Each virtual thread calls Thread.sleep(100 ms). Instead of blocking a carrier, it unmounts: its stack is parked on the heap and the carrier picks up the next virtual thread. In a few milliseconds all 10,000 are sleeping, using only a handful of carriers.',
    'As the sleeps end, the virtual threads are rescheduled, mounted on any free carrier, return productId % 10 and finish. Each Future is completed.',
    'Leaving the try block calls executor.close(), which waits until every task has finished. On a normal laptop the whole block takes well under a couple of seconds. With a fixed pool of 100 platform threads the same work would take about 10,000 / 100 x 100 ms = 10 seconds.',
    'main reads the 10,000 Futures in order, adds the results (45000), and prints the count, the sum and "All done".',
  ],
  animation: 'threads',
  diagram: {
    title: 'Virtual threads mounted on carrier threads',
    ascii: `  PLATFORM THREADS (1:1)                VIRTUAL THREADS (M:N)
  ───────────────────────               ─────────────────────────────────────
  Java Thread ──▶ OS thread              VT1  VT2  VT3  VT4 ... VT10000  (heap)
  Java Thread ──▶ OS thread                │    │    ╎    ╎
  Java Thread ──▶ OS thread              mounted   parked (blocked on I/O,
  ~1 MB stack each, a few thousand         │    │     stack saved on heap)
  max, blocking wastes an OS thread        ▼    ▼
                                      ┌─────────────────────────────────┐
                                      │ ForkJoinPool scheduler (FIFO)   │
                                      │ Carrier-1  Carrier-2 ... N=cores│
                                      └───────────────┬─────────────────┘
                                                      ▼
                                                  OS threads / CPU cores

  VT calls sleep()/socket read ──▶ UNMOUNT (carrier freed)
  I/O completes               ──▶ re-scheduled ──▶ MOUNT on any free carrier

  Pinned (Java 21-23): blocking inside synchronized keeps the carrier busy.
  Java 24 (JEP 491): synchronized no longer pins. JNI/native calls still do.`,
  },
  mistakes: [
    { mistake: 'Pooling virtual threads, e.g. a fixed pool of 100 threads built with a virtual thread factory, to "reuse" them.', fix: 'Virtual threads are cheap and meant to be created per task and thrown away. Use Executors.newVirtualThreadPerTaskExecutor(). To protect a slow downstream system, limit concurrency with a Semaphore.' },
    { mistake: 'Expecting CPU-heavy work (encryption, image resizing, big calculations) to run faster on virtual threads.', fix: 'Virtual threads help only when tasks wait. For CPU-bound work use a platform pool sized to the number of cores, or parallel streams.' },
    { mistake: 'On Java 21 to 23, holding a synchronized lock while doing slow I/O on a virtual thread.', fix: 'This pins the carrier thread and can starve the scheduler. Use ReentrantLock around blocking calls, or move to Java 24+, where JEP 491 removed pinning for synchronized.' },
    { mistake: 'Caching large objects in ThreadLocal (or relying on ThreadLocal as a per-thread cache) when running a million virtual threads.', fix: 'Every virtual thread gets its own copy, so memory explodes and the "cache" is never reused. Pass values explicitly, use a shared thread-safe cache, or use ScopedValue (final in Java 25; preview in 21 to 24).' },
    { mistake: 'Printing results from many threads directly, then being surprised by the order.', fix: 'Collect results through Futures, join() or invokeAll and print them from one thread in a fixed order.' },
    { mistake: 'Thinking a database connection pool limit disappears with virtual threads.', fix: 'If HikariCP has 10 connections, only 10 queries can run at once. The other virtual threads wait cheaply, but the database is still the bottleneck.' },
  ],
  realTimeUsage: [
    'Spring Boot 3.2+: setting spring.threads.virtual.enabled=true (on Java 21+) makes embedded Tomcat and Jetty handle each HTTP request on a virtual thread, and also configures the applicationTaskExecutor used by @Async, plus scheduling and several messaging listeners, to use virtual threads.',
    'Classic Spring MVC + JPA/Hibernate + JDBC services (blocking code) benefit the most: many concurrent requests waiting on the database or other microservices no longer need hundreds of Tomcat threads.',
    'RestClient / RestTemplate and JDBC calls are blocking; on virtual threads they become cheap to wait on, so fanning out several downstream calls with an executor is simple and readable.',
    'Spring WebFlux / Project Reactor remains useful for streaming, backpressure and existing reactive stacks; virtual threads are an alternative for request/response services that want to keep imperative code.',
    'Other frameworks also support them: Quarkus (@RunOnVirtualThread), Helidon 4 (built on virtual threads), Micronaut and Jetty 12 have virtual thread options.',
  ],
  interview: [
    {
      q: 'What is the difference between a platform thread and a virtual thread?',
      a: 'A platform thread is a thin wrapper over an OS thread (1:1): expensive to create, large reserved stack, limited to thousands. A virtual thread (Java 21, JEP 444) is managed by the JVM; many virtual threads run on a few carrier platform threads (M:N), scheduled by a ForkJoinPool. When it blocks on I/O, it unmounts and its stack is stored on the heap, so millions can exist. Both are java.lang.Thread; virtual threads are always daemon threads with normal priority.',
      followUps: ['What is a carrier thread?', 'Where is a virtual thread\'s stack stored while it is blocked?', 'How do you check if a thread is virtual?'],
    },
    {
      q: 'Why should you not pool virtual threads?',
      a: 'Pools exist to amortise the high cost of creating platform threads and to cap their number. Virtual threads cost almost nothing to create, so pooling adds complexity and can leak ThreadLocal state between tasks. The recommended model is one new virtual thread per task, using newVirtualThreadPerTaskExecutor(). If you need to limit concurrency (for example, at most 20 calls to a payment API), use a Semaphore.',
      followUps: ['How would you limit concurrent calls to a downstream service?', 'What happens to ThreadLocal values with a million virtual threads?'],
    },
    {
      q: 'What is pinning and how has it changed?',
      a: 'A virtual thread is pinned when it cannot unmount from its carrier while blocking. In Java 21 to 23 this happened when blocking inside a synchronized block or method, and when blocking in native code. A pinned thread blocks the carrier, which reduces scalability and can even cause deadlock-like starvation if all carriers are pinned. The usual fix was replacing synchronized with ReentrantLock around blocking code. JEP 491 in Java 24 made synchronized no longer pin; native or foreign calls still do. JFR\'s jdk.VirtualThreadPinned event shows where pinning happens.',
      followUps: ['Which JDK version fixed pinning for synchronized?', 'How do you detect pinning in production?'],
    },
    {
      q: 'When would you choose virtual threads over reactive programming (WebFlux), and when not?',
      a: 'Virtual threads fit request/response services with blocking libraries (JDBC, JPA, RestClient): you keep simple imperative code, readable stack traces and normal debugging, and in Spring Boot 3.2+ it is one property. Reactive is still a good fit for streaming data, backpressure, very large fan-out with operators such as merge and retry, or a stack that is already reactive end to end. Neither helps CPU-bound work, and both are limited by downstream resources such as connection pools.',
      followUps: ['Do virtual threads make a single request faster?', 'What are scoped values and why are they relevant?', 'What does spring.threads.virtual.enabled change?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'In which release did virtual threads become a final (non-preview) feature?',
      options: ['Java 17 (JEP 425)', 'Java 19 (JEP 425)', 'Java 21 (JEP 444)', 'Java 25 (JEP 491)'],
      answer: 2,
      explanation: 'They were previewed in Java 19 (JEP 425) and 20 (JEP 436) and finalized in Java 21 by JEP 444. Compiling Thread.ofVirtual() with --release 20 reports a preview API error.',
      whyWrong: ['Java 17 has no virtual threads.', 'Java 19 had only the first preview.', '', 'JEP 491 (Java 24) is the synchronized pinning fix, not the original feature.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which workload benefits MOST from virtual threads?',
      options: ['Many concurrent tasks that mostly wait for I/O (database, HTTP calls)', 'A single long CPU-heavy calculation', 'Sorting a large array in memory', 'A program with only one thread'],
      answer: 0,
      explanation: 'Virtual threads make blocking cheap, so they shine with many concurrent, mostly waiting tasks. They do not make CPU work faster.',
      whyWrong: ['', 'CPU-bound work keeps a carrier busy; no gain.', 'In-memory sorting is CPU-bound.', 'One thread gains nothing from cheap threads.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which line creates and starts a virtual thread?',
      options: ['new Thread(task).start();', 'Thread.ofVirtual().start(task);', 'Executors.newFixedThreadPool(10).submit(task);', 'Thread.ofPlatform().start(task);'],
      answer: 1,
      explanation: 'Thread.ofVirtual() returns a builder for virtual threads. Thread.startVirtualThread(task) and newVirtualThreadPerTaskExecutor() also create them.',
      whyWrong: ['new Thread(...) creates a platform thread.', '', 'A fixed thread pool uses platform threads.', 'ofPlatform() explicitly builds a platform thread.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Thread t = Thread.ofVirtual().unstarted(() -> {});
System.out.println(t.isVirtual() + " " + t.isDaemon() + " [" + t.getName() + "]");`,
      options: ['false false [Thread-0]', 'true false []', 'true true []', 'true true [VirtualThread-0]'],
      answer: 2,
      explanation: 'Virtual threads are always daemon threads, and unless you name them, getName() returns an empty string.',
      whyWrong: ['It is a virtual thread, and virtual threads do not get Thread-N names.', 'Virtual threads are always daemon.', '', 'Unnamed virtual threads have an empty name.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<Boolean> f = ex.submit(() -> Thread.currentThread().isVirtual());
    System.out.println(f.get());
}`,
      options: ['false', 'true', 'null', 'Compilation error: ExecutorService is not AutoCloseable'],
      answer: 1,
      explanation: 'The task runs on a new virtual thread, so isVirtual() is true. ExecutorService has been AutoCloseable since Java 19.',
      whyWrong: ['The task does not run on main.', '', 'f.get() returns the Boolean result, which is not null.', 'close() was added to ExecutorService in Java 19.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is a carrier thread?',
      options: ['A thread that carries exceptions to the main thread', 'A virtual thread that runs other virtual threads', 'A thread that only does garbage collection', 'A platform thread on which the scheduler mounts virtual threads to run them'],
      answer: 3,
      explanation: 'Virtual threads run by being mounted on carrier threads, which are platform threads from the scheduler\'s ForkJoinPool.',
      whyWrong: ['That is not a Java concept.', 'Carriers are platform threads, not virtual ones.', 'GC threads are unrelated.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens?',
      code: `Thread t = Thread.ofVirtual().unstarted(() -> {});
t.setDaemon(false);
System.out.println("ok");`,
      options: ['Prints ok', 'Throws IllegalArgumentException', 'Compilation error', 'Throws IllegalThreadStateException'],
      answer: 1,
      explanation: 'Virtual threads must be daemon threads. Calling setDaemon(false) throws IllegalArgumentException ("\'false\' not legal for virtual threads").',
      whyWrong: ['The call fails before println.', '', 'setDaemon is a normal Thread method, so it compiles.', 'That exception is for changing daemon status of a started thread; this one is unstarted.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'On Java 21, a virtual thread calls a slow JDBC query while inside a synchronized block. What is the effect, and what changed later?',
      options: ['The virtual thread is pinned to its carrier, blocking that carrier; JEP 491 in Java 24 removed pinning for synchronized', 'The virtual thread unmounts normally; nothing changed later', 'The JVM throws IllegalMonitorStateException', 'synchronized is not allowed in virtual threads'],
      answer: 0,
      explanation: 'In Java 21 to 23, blocking inside synchronized pins the carrier. The common fix was ReentrantLock. Java 24 (JEP 491) lets virtual threads unmount while holding a monitor.',
      whyWrong: ['', 'Unmounting inside synchronized was not possible before Java 24.', 'No exception is thrown; scalability just suffers.', 'synchronized works; it only pinned the carrier.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Your service must call a partner API that allows at most 20 concurrent requests. You use virtual threads. What is the best approach?',
      options: ['Create a fixed pool of 20 virtual threads', 'Switch back to platform threads for the whole application', 'Call Thread.sleep between requests', 'Keep one virtual thread per task and guard the call with a Semaphore(20)'],
      answer: 3,
      explanation: 'Virtual threads should not be pooled. A Semaphore limits concurrent access to the scarce resource while every task keeps its own cheap thread.',
      whyWrong: ['Pooling virtual threads goes against their design and limits all work, not just the API call.', 'Unnecessary; the limit is about one resource.', 'Sleeping does not guarantee a concurrency limit.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about virtual threads vs Spring WebFlux is most accurate?',
      options: ['Virtual threads let blocking, imperative code (Spring MVC + JPA) scale for I/O-bound work; WebFlux is still useful for streaming and backpressure', 'Virtual threads make WebFlux obsolete in every case', 'WebFlux is required to use virtual threads', 'Virtual threads make CPU-heavy endpoints faster than WebFlux'],
      answer: 0,
      explanation: 'With spring.threads.virtual.enabled=true (Spring Boot 3.2+), Spring MVC handles requests on virtual threads. Reactive stacks still have a place for streaming, backpressure and existing reactive code.',
      whyWrong: ['', 'Reactive still has use cases such as streaming and backpressure.', 'Virtual threads work with plain Spring MVC.', 'Neither model speeds up CPU-bound work.'],
    },
  ],
  keyDefinitions: [
    { term: 'Platform thread', meaning: 'A Java thread mapped 1:1 to an OS thread; expensive, limited in number.' },
    { term: 'Virtual thread', meaning: 'A lightweight JVM-managed thread (Java 21, JEP 444) that runs on carrier threads.' },
    { term: 'Carrier thread', meaning: 'A platform thread from the scheduler\'s ForkJoinPool on which virtual threads are mounted.' },
    { term: 'Mount / unmount', meaning: 'Attach a virtual thread to a carrier to run; detach it (stack saved on heap) when it blocks.' },
    { term: 'Pinning', meaning: 'A virtual thread that cannot unmount while blocking (synchronized in 21 to 23, native calls), so it blocks its carrier.' },
    { term: 'ScopedValue', meaning: 'An immutable, bounded alternative to ThreadLocal; preview in 21 (JEP 446), final in Java 25 (JEP 506).' },
  ],
  importantNotes: [
    'Final in Java 21 (JEP 444). Previews: Java 19 (JEP 425), Java 20 (JEP 436).',
    'Create one per task; never pool. Limit access to scarce resources with a Semaphore.',
    'Great for I/O-bound concurrency; no benefit for CPU-bound work.',
    'Java 21 to 23: avoid blocking inside synchronized (pinning); Java 24+ (JEP 491) fixes this for synchronized.',
    'Be careful with ThreadLocal: one copy per virtual thread. ScopedValue is final only from Java 25.',
    'Spring Boot 3.2+ on Java 21: spring.threads.virtual.enabled=true.',
  ],
  quickRevision: [
    'Thread.ofVirtual().start(r), Thread.startVirtualThread(r), Executors.newVirtualThreadPerTaskExecutor().',
    'Blocking -> unmount -> carrier free -> mount again when ready.',
    'Scheduler = ForkJoinPool (FIFO), parallelism = number of cores by default.',
    'Virtual threads are always daemon; isVirtual() tells them apart.',
    'Cheaper waiting, not faster computing.',
  ],
}
