import type { Lesson } from '../types'

export const threadPools: Lesson = {
  slug: 'm7-thread-pools',
  javaVersion: 'Java 5+ (virtual threads: Java 21+)',
  readMinutes: 24,
  kidExplanation:
    'A bank has 1 cashier who is always at the counter. When a customer comes and the cashier is busy, the customer sits on the waiting bench. The bench has only 1 seat. If the bench is also full, the manager calls a second, part-time cashier to open another counter. If both cashiers are busy and the bench is full, the guard at the door says "sorry, come back later". When things are quiet again, the part-time cashier goes home after a while. A thread pool works exactly like this bank: permanent workers, a waiting bench (queue), extra workers only when the bench is full, and a guard who turns people away.',
  simplerExplanation:
    'Think of a school canteen with 2 aunties serving lunch. Children stand in a line. Each auntie serves one child, then calls "next!". The aunties do not go home after one plate; they keep serving the line. That is a pool: a few workers, one line of jobs. Another example: a car-wash with 3 washing bays and a parking lot for 5 waiting cars. When the bays and the parking lot are both full, new cars are told to go somewhere else. The size of the line and what you do when it is full are the important choices.',
  definition:
    'A thread pool is a set of reusable worker threads that take tasks from a shared work queue. In Java the main implementation is java.util.concurrent.ThreadPoolExecutor, configured by corePoolSize, maximumPoolSize, keepAliveTime, a BlockingQueue workQueue, a ThreadFactory and a RejectedExecutionHandler. The Executors factory methods (newFixedThreadPool, newCachedThreadPool and others) are pre-configured ThreadPoolExecutors.',
  why: [
    'Reusing threads avoids the cost of creating and destroying an OS-backed platform thread for every task.',
    'A bounded pool caps how many tasks run at once, protecting the CPU, memory, and downstream resources such as the database connection pool.',
    'A bounded queue plus a rejection policy gives back-pressure: when the system is overloaded it fails fast or slows callers down instead of growing until OutOfMemoryError.',
    'Named threads (via a ThreadFactory) make thread dumps, logs and profilers readable: "order-worker-3" instead of "pool-7-thread-3".',
    'Separate pools for separate kinds of work (bulkheads) stop one slow dependency from using every thread in the application.',
  ],
  realWorld: {
    title: 'Sending order-confirmation emails',
    text: 'An order service sends an email after each purchase. The email provider allows about 20 parallel connections. The team configures a pool with core 10, max 20 and a queue of 500. Normally 10 threads are enough. During a sale the queue fills up, so the pool grows to 20 threads. If even that is not enough and the queue is full, CallerRunsPolicy makes the HTTP request thread send the email itself, which slows down incoming orders a little instead of losing emails or crashing the server.',
  },
  internal: [
    'A ThreadPoolExecutor holds a set of Worker objects (each owns one thread) and one BlockingQueue of tasks. Each worker runs its first task, then loops: take a task from the queue, run it, repeat.',
    'execute(task) decides in this exact order: (1) if fewer than corePoolSize threads exist, start a new thread with this task, even if other threads are idle; (2) otherwise try to offer the task to the queue; (3) if the queue is full and fewer than maximumPoolSize threads exist, start a new thread with this task; (4) otherwise reject it with the RejectedExecutionHandler.',
    'Consequence: the pool only grows beyond corePoolSize when the queue is full. With an unbounded queue (LinkedBlockingQueue with no capacity) the queue is never full, so maximumPoolSize is never used.',
    'keepAliveTime: threads above corePoolSize that stay idle this long are stopped. allowCoreThreadTimeOut(true) applies it to core threads too. prestartAllCoreThreads() creates core threads before any task arrives.',
    'Queue choices: ArrayBlockingQueue(n) is bounded; LinkedBlockingQueue() is unbounded by default (Integer.MAX_VALUE capacity); SynchronousQueue has no capacity at all and hands each task directly to a free thread; PriorityBlockingQueue orders tasks.',
    'Rejection policies (nested classes of ThreadPoolExecutor): AbortPolicy (default) throws RejectedExecutionException; CallerRunsPolicy runs the task in the thread that called execute, which slows the producer down; DiscardPolicy drops the task silently; DiscardOldestPolicy drops the oldest queued task and retries the new one.',
    'Executors.newFixedThreadPool(n) = core n, max n, unbounded LinkedBlockingQueue. newSingleThreadExecutor() = the same with 1 thread. newCachedThreadPool() = core 0, max Integer.MAX_VALUE, keepAlive 60 s, SynchronousQueue. newScheduledThreadPool(n) uses an unbounded delay queue. newWorkStealingPool() is a ForkJoinPool, not a ThreadPoolExecutor.',
    'Virtual threads (Java 21) are scheduled by the JVM onto a small ForkJoinPool of carrier threads. When a virtual thread blocks on I/O, it is unmounted and the carrier runs another one. Because they are cheap, you create one per task instead of pooling them, and you limit concurrency with a Semaphore when a resource is scarce.',
  ],
  syntax: {
    code: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
        4,                                   // corePoolSize
        8,                                   // maximumPoolSize
        60, TimeUnit.SECONDS,                // keepAliveTime for threads above core
        new ArrayBlockingQueue<>(100),       // bounded workQueue
        r -> new Thread(r, "report-" + counter.incrementAndGet()),  // threadFactory
        new ThreadPoolExecutor.CallerRunsPolicy());                 // rejection handler

int cores = Runtime.getRuntime().availableProcessors();
// CPU-bound:  threads ≈ cores (or cores + 1)
// I/O-bound:  threads ≈ cores * (1 + waitTime / computeTime)`,
    note: 'Prefer constructing ThreadPoolExecutor yourself (or Spring\'s ThreadPoolTaskExecutor) so the queue is bounded and the threads are named.',
  },
  example: {
    title: 'Watching the core → queue → max → reject order',
    code: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class PoolOrder {
    public static void main(String[] args) throws Exception {
        AtomicInteger threadNo = new AtomicInteger();
        ThreadFactory named = r -> new Thread(r, "order-worker-" + threadNo.incrementAndGet());
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
                1, 2,                                  // corePoolSize, maximumPoolSize
                30, TimeUnit.SECONDS,                  // keepAliveTime for extra threads
                new ArrayBlockingQueue<>(1),           // bounded queue: 1 slot
                named,
                new ThreadPoolExecutor.AbortPolicy()); // default: throw on overload

        CountDownLatch gate = new CountDownLatch(1);
        String[] ranOn = new String[5];
        for (int i = 1; i <= 4; i++) {
            int id = i;
            try {
                pool.execute(() -> {
                    ranOn[id] = Thread.currentThread().getName();
                    try { gate.await(); } catch (InterruptedException e) { }
                });
                System.out.printf("task-%d accepted: threads=%d, queued=%d%n",
                        id, pool.getPoolSize(), pool.getQueue().size());
            } catch (RejectedExecutionException e) {
                System.out.printf("task-%d REJECTED: threads=%d, queued=%d%n",
                        id, pool.getPoolSize(), pool.getQueue().size());
            }
        }

        pool.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        pool.execute(() -> System.out.println("task-5 ran on: " + Thread.currentThread().getName()));

        gate.countDown();                              // let the blocked tasks finish
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("task-1 ran on " + ranOn[1] + ", task-3 ran on " + ranOn[3]);
        System.out.println("task-2 waited in the queue, then ran on a free worker");
        System.out.println("completed in pool = " + pool.getCompletedTaskCount()
                + ", largest pool size = " + pool.getLargestPoolSize());
    }
}`,
    output: `task-1 accepted: threads=1, queued=0
task-2 accepted: threads=1, queued=1
task-3 accepted: threads=2, queued=1
task-4 REJECTED: threads=2, queued=1
task-5 ran on: main
task-1 ran on order-worker-1, task-3 ran on order-worker-2
task-2 waited in the queue, then ran on a free worker
completed in pool = 3, largest pool size = 2`,
    lineByLine: [
      { lines: '6-7', text: 'A ThreadFactory that gives every new thread a readable name. The counter is atomic because factories can be called from different threads.' },
      { lines: '8-13', text: 'A deliberately tiny pool: 1 core thread, at most 2 threads, a queue with 1 slot, and AbortPolicy (the default) for overload.' },
      { lines: '15', text: 'A latch that keeps every task blocked until main opens it, so the pool stays full while we watch.' },
      { lines: '16', text: 'Each task records which thread ran it. Slots 1 to 4 are used; reading them after awaitTermination is safe because termination happens-before awaitTermination returns.' },
      { lines: '17-23', text: 'Submit 4 blocking tasks. id is a copy of i because lambdas need effectively final variables.' },
      { lines: '24-25', text: 'After each accepted task, print the number of threads and queued tasks. These numbers are updated synchronously inside execute(), so they are the same on every run.' },
      { lines: '26-29', text: 'task-4 finds 2 threads (the max) and a full queue, so AbortPolicy throws RejectedExecutionException.' },
      { lines: '32-33', text: 'Switch to CallerRunsPolicy. The pool is still saturated, so task-5 is run by the caller, the main thread, instead of being rejected.' },
      { lines: '35', text: 'Open the gate: task-1 and task-3 finish, a free worker takes task-2 from the queue.' },
      { lines: '36-37', text: 'Graceful stop and wait (see the ExecutorService lesson).' },
      { lines: '38', text: 'task-1 started the core thread (worker-1); task-3 started the extra thread (worker-2). Which worker later ran task-2 depends on timing, so the example does not print it.' },
      { lines: '40-41', text: 'Only 3 tasks completed inside the pool (task-5 ran on main). The pool never had more than 2 threads.' },
    ],
  },
  execution: [
    'task-1: 0 threads < core (1), so a new thread order-worker-1 is created with task-1 as its first task. It blocks on the latch.',
    'task-2: threads = core, so the task is offered to the queue. The single slot takes it.',
    'task-3: the queue is full and threads (1) < max (2), so a new thread order-worker-2 is created and runs task-3 directly. task-3 jumps ahead of task-2!',
    'task-4: threads = max and the queue is full, so the rejection handler (AbortPolicy) throws RejectedExecutionException.',
    'task-5: the handler is now CallerRunsPolicy, so execute() runs the task on main before returning. It prints "task-5 ran on: main".',
    'The latch opens. task-1 and task-3 end; whichever worker is free first takes task-2 from the queue and runs it.',
    'shutdown() and awaitTermination() wait for all three pool tasks. main prints the recorded names and the statistics.',
  ],
  animation: 'threads',
  diagram: {
    title: 'How ThreadPoolExecutor.execute() decides',
    ascii: `                 execute(task)
                       │
          threads < corePoolSize ? ──yes──▶ start new core thread with task
                       │ no
          queue.offer(task) ok ?  ──yes──▶ task waits in queue
                       │ no (queue full)
          threads < maximumPoolSize ? ─yes─▶ start extra thread with task
                       │ no
                       ▼
             RejectedExecutionHandler
   Abort(throw) | CallerRuns(run on caller) | Discard(drop) | DiscardOldest

   ┌──────────────── ThreadPoolExecutor ────────────────┐
   │  workQueue: [ t2 ]          (capacity 1)            │
   │  worker-1 (core)  ── running t1                     │
   │  worker-2 (extra) ── running t3  ← idle > keepAlive │
   │                                     = removed       │
   └─────────────────────────────────────────────────────┘

   newFixedThreadPool : core=max=n, queue UNBOUNDED   → queue can grow → OOM
   newCachedThreadPool: core=0, max=MAX_VALUE, SynchronousQueue → threads grow → OOM`,
  },
  mistakes: [
    {
      mistake: 'Setting maximumPoolSize to 50 with an unbounded LinkedBlockingQueue and expecting 50 threads under load.',
      fix: 'Extra threads are only created when the queue is full, and an unbounded queue is never full. Use a bounded queue, or set core equal to the size you want.',
    },
    {
      mistake: 'Using Executors.newFixedThreadPool for a high-traffic service.',
      fix: 'Its queue is unbounded: if tasks arrive faster than they finish, millions of tasks pile up in memory until OutOfMemoryError. Build a ThreadPoolExecutor with a bounded queue and an explicit rejection policy.',
    },
    {
      mistake: 'Using Executors.newCachedThreadPool for slow, blocking tasks under heavy load.',
      fix: 'It creates a new thread whenever no thread is free, with no upper limit, which can exhaust memory or OS thread limits. Bound it, or on Java 21 use virtual threads for blocking I/O.',
    },
    {
      mistake: 'Choosing DiscardPolicy to "avoid errors".',
      fix: 'Tasks disappear without any log. Use it only when losing work is truly acceptable (e.g. sampling metrics); otherwise use AbortPolicy and handle the exception, or CallerRunsPolicy for back-pressure.',
    },
    {
      mistake: 'One shared pool for everything, so a slow external API blocks all threads.',
      fix: 'Use separate pools (bulkheads) per dependency or per kind of work, each sized for its job.',
    },
    {
      mistake: 'Sizing a pool of CPU-heavy tasks at 200 threads.',
      fix: 'More threads than cores only adds context switching for CPU-bound work. Start near availableProcessors() and measure.',
    },
  ],
  realTimeUsage: [
    'Spring @Async: define a ThreadPoolTaskExecutor bean, e.g. setCorePoolSize(10), setMaxPoolSize(20), setQueueCapacity(500), setThreadNamePrefix("async-"), setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy()), setWaitForTasksToCompleteOnShutdown(true), and refer to it with @Async("emailExecutor").',
    'Spring Boot\'s auto-configured executor is tuned with spring.task.execution.pool.core-size (default 8), max-size, queue-capacity and keep-alive, and spring.task.execution.thread-name-prefix (default "task-"). Its default queue capacity is unbounded, so max-size has no effect until you set queue-capacity.',
    'Embedded Tomcat uses its own thread pool for HTTP requests: server.tomcat.threads.max (default 200) and server.tomcat.threads.min-spare. With spring.threads.virtual.enabled=true (Boot 3.2+, Java 21) requests run on virtual threads instead.',
    'HikariCP (Spring Boot\'s default JDBC pool) is the same idea for database connections: maximumPoolSize defaults to 10. An async thread pool much larger than the connection pool just makes threads wait for connections.',
    'Several company coding standards (for example the Alibaba Java Coding Guidelines) forbid the Executors factory methods for exactly the unbounded-queue / unbounded-thread reasons above and require explicit ThreadPoolExecutor construction.',
    'Thread dumps (jstack, VisualVM, Spring Boot Actuator /threaddump) are far easier to read when pools use named thread factories such as Guava\'s ThreadFactoryBuilder or Spring\'s thread-name prefix.',
  ],
  interview: [
    {
      q: 'Explain the parameters of ThreadPoolExecutor and the order in which they are used.',
      a: 'corePoolSize is the number of threads kept alive; maximumPoolSize is the upper limit; keepAliveTime is how long threads above core may stay idle; workQueue holds tasks waiting for a thread; threadFactory creates threads (names, daemon flag); the handler decides what to do with tasks that cannot be accepted. On execute: if fewer than core threads exist, start a new thread; else queue the task; if the queue is full and fewer than max threads exist, start a new thread; else reject.',
      followUps: ['Why does a pool with an unbounded queue never reach maximumPoolSize?', 'Can core threads time out?', 'What does prestartAllCoreThreads do?'],
    },
    {
      q: 'What are the four built-in rejection policies?',
      a: 'AbortPolicy (default) throws RejectedExecutionException. CallerRunsPolicy runs the task on the submitting thread, which naturally slows down producers (back-pressure); if the executor is shut down the task is discarded. DiscardPolicy silently drops the new task. DiscardOldestPolicy removes the oldest waiting task from the queue and retries the new one. You can also implement RejectedExecutionHandler yourself, e.g. to log and store the task for retry.',
      followUps: ['Which policy would you choose for payment processing?', 'What is the risk of CallerRunsPolicy in a web request thread?'],
    },
    {
      q: 'Why are Executors.newFixedThreadPool and newCachedThreadPool considered dangerous in production?',
      a: 'newFixedThreadPool uses an unbounded LinkedBlockingQueue, so under sustained overload the queue grows without limit and can cause OutOfMemoryError while latency grows. newCachedThreadPool has maximumPoolSize Integer.MAX_VALUE and a SynchronousQueue, so it creates a new thread whenever none is idle; a burst of slow tasks can create thousands of threads and fail with "unable to create native thread". Building ThreadPoolExecutor explicitly with bounded limits avoids both.',
      followUps: ['When is newCachedThreadPool acceptable?', 'What does newSingleThreadExecutor guarantee about ordering?'],
    },
    {
      q: 'How do you size a thread pool? Do virtual threads change the answer?',
      a: 'For CPU-bound work, about the number of cores (availableProcessors(), sometimes +1). For I/O-bound work, more threads because they spend time waiting: roughly cores × (1 + wait time / compute time), from Java Concurrency in Practice, then tune by load testing. Also respect downstream limits such as the DB connection pool. With Java 21 virtual threads, blocking I/O tasks no longer need a large pool: you create a virtual thread per task and limit concurrency with a Semaphore or the resource\'s own pool. CPU-bound work still benefits from a pool sized to the cores.',
      followUps: ['What is thread pinning with virtual threads?', 'What metrics would you watch to tune a pool?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What is the main benefit of a thread pool?',
      options: [
        'Tasks run faster on a single core',
        'Threads are reused, and the number of concurrent threads is limited',
        'It removes the need for synchronization',
        'It makes every task run in order',
      ],
      answer: 1,
      explanation: 'A pool avoids creating a thread per task and caps concurrency.',
      whyWrong: ['A pool does not speed up a single core.', '', 'Shared data still needs synchronization.', 'Only a single-thread pool guarantees order.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which rejection policy is the default for ThreadPoolExecutor?',
      options: ['CallerRunsPolicy', 'DiscardPolicy', 'AbortPolicy', 'DiscardOldestPolicy'],
      answer: 2,
      explanation: 'AbortPolicy throws RejectedExecutionException when the pool and queue are full (or the pool is shut down).',
      whyWrong: ['It must be chosen explicitly.', 'It must be chosen explicitly, and it hides lost tasks.', '', 'It must be chosen explicitly.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which queue does Executors.newFixedThreadPool(n) use?',
      options: ['An unbounded LinkedBlockingQueue', 'A SynchronousQueue', 'An ArrayBlockingQueue of size n', 'No queue'],
      answer: 0,
      explanation: 'core = max = n with an unbounded LinkedBlockingQueue, which is why it can run out of memory under overload.',
      whyWrong: ['', 'That is newCachedThreadPool.', 'The queue is not bounded.', 'Extra tasks must wait somewhere.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'core=2, max=4, unbounded LinkedBlockingQueue. Ten tasks that block forever are submitted. What does this print?',
      code: `ThreadPoolExecutor p = new ThreadPoolExecutor(2, 4, 30, TimeUnit.SECONDS,
        new LinkedBlockingQueue<>());
for (int i = 0; i < 10; i++) p.execute(blockingTask);
System.out.println(p.getPoolSize() + " " + p.getQueue().size());`,
      options: ['4 6', '10 0', '2 10', '2 8'],
      answer: 3,
      explanation: 'Two core threads take the first two tasks. The unbounded queue never fills, so no extra threads are created: 8 tasks wait.',
      whyWrong: ['Extra threads appear only when the queue is full.', 'max is 4, and the queue is used first.', 'Two tasks are running, not queued.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'core=2, max=4, ArrayBlockingQueue(2). Blocking tasks are submitted until one is rejected. What is printed?',
      code: `ThreadPoolExecutor q = new ThreadPoolExecutor(2, 4, 30, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(2));
int accepted = 0;
try {
    for (int i = 0; i < 10; i++) { q.execute(blockingTask); accepted++; }
} catch (RejectedExecutionException e) { }
System.out.println(accepted + " " + q.getPoolSize() + " " + q.getQueue().size());`,
      options: ['4 4 0', '6 4 2', '4 2 2', '10 4 6'],
      answer: 1,
      explanation: 'Tasks 1-2 start core threads, 3-4 fill the queue, 5-6 start extra threads up to max 4, and task 7 is rejected. Capacity = max + queue = 6.',
      whyWrong: ['The queue is filled before extra threads are created.', '', 'Extra threads are added after the queue is full.', 'The queue holds only 2.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What does CallerRunsPolicy do when the pool is saturated?',
      options: [
        'Throws RejectedExecutionException to the caller',
        'Creates a thread beyond maximumPoolSize',
        'Runs the task in the thread that called execute()',
        'Puts the task back at the front of the queue',
      ],
      answer: 2,
      explanation: 'The submitting thread runs the task itself, which slows the producer down and gives natural back-pressure.',
      whyWrong: ['That is AbortPolicy.', 'maximumPoolSize is never exceeded.', '', 'No policy does that; DiscardOldestPolicy removes the oldest task.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Why can newCachedThreadPool cause "OutOfMemoryError: unable to create native thread"?',
      options: [
        'Its queue is unbounded',
        'It never reuses threads',
        'Its keepAliveTime is 0',
        'maximumPoolSize is Integer.MAX_VALUE and its SynchronousQueue cannot hold tasks, so each task without an idle thread gets a new thread',
      ],
      answer: 3,
      explanation: 'With slow tasks and a burst of submissions, it keeps creating platform threads until the OS or memory limit is hit.',
      whyWrong: ['A SynchronousQueue has no capacity at all; the unbounded queue problem is newFixedThreadPool.', 'It reuses idle threads for up to 60 seconds.', 'Its keepAliveTime is 60 seconds.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'With core=1, max=2 and a queue of capacity 1, tasks A, B and C (all long-running) are submitted in that order. Which one starts running last?',
      options: ['A', 'B', 'C', 'They all start at once'],
      answer: 1,
      explanation: 'A starts the core thread, B goes into the queue, C finds the queue full and starts the extra thread immediately. B waits until a thread becomes free, so the queue is not strictly first-come-first-served across the whole pool.',
      whyWrong: ['A starts first on the core thread.', '', 'C gets its own new thread right away.', 'B has to wait in the queue.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A Spring Boot app sets spring.task.execution.pool.max-size=50 but never sees more than 8 async threads. Why?',
      options: [
        'The default queue-capacity is unbounded, so the pool never grows beyond core-size (8)',
        '@Async ignores the pool settings',
        'Spring limits async threads to the number of CPU cores',
        'max-size only applies to virtual threads',
      ],
      answer: 0,
      explanation: 'It is the same ThreadPoolExecutor rule: threads above core are created only when the queue is full. Set queue-capacity to a finite value.',
      whyWrong: ['', '@Async uses this executor.', 'There is no such CPU-core limit.', 'It applies to the platform-thread pool.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'An 8-core server runs image-resizing tasks that are almost pure CPU work. Which pool size is the best starting point?',
      options: ['1', 'About 8 (the number of cores)', '200', 'Integer.MAX_VALUE'],
      answer: 1,
      explanation: 'CPU-bound work cannot use more cores than exist; extra threads add context switches. Start at availableProcessors() (or +1) and measure.',
      whyWrong: ['That leaves 7 cores idle.', '', 'That only makes sense for heavily I/O-bound work.', 'Unbounded threads would exhaust memory.'],
    },
  ],
  keyDefinitions: [
    { term: 'Thread pool', meaning: 'Reusable worker threads that take tasks from a shared queue.' },
    { term: 'corePoolSize', meaning: 'Number of threads the pool keeps, and creates first, before using the queue.' },
    { term: 'maximumPoolSize', meaning: 'Upper limit on threads; extra threads are created only when the queue is full.' },
    { term: 'keepAliveTime', meaning: 'How long an idle thread above core (or a core thread with allowCoreThreadTimeOut) lives.' },
    { term: 'workQueue', meaning: 'BlockingQueue holding tasks waiting for a thread (bounded or unbounded).' },
    { term: 'ThreadFactory', meaning: 'Creates the pool\'s threads; used to set names, daemon status and priority.' },
    { term: 'RejectedExecutionHandler', meaning: 'Policy for tasks that cannot be accepted: Abort, CallerRuns, Discard, DiscardOldest or custom.' },
  ],
  importantNotes: [
    'Order on execute: core threads → queue → extra threads up to max → reject.',
    'With an unbounded queue, maximumPoolSize has no effect.',
    'newFixedThreadPool: unbounded queue. newCachedThreadPool: unbounded threads. Both can cause OOM.',
    'Always use a bounded queue, named threads and a deliberate rejection policy in production.',
    'CPU-bound ≈ cores; I/O-bound ≈ cores × (1 + wait/compute), then measure.',
    'Java 21: do not pool virtual threads; pool platform threads for CPU work and use Semaphores to limit access to scarce resources.',
  ],
  quickRevision: [
    'ThreadPoolExecutor(core, max, keepAlive, unit, queue, factory, handler).',
    'Capacity before rejection = maximumPoolSize + queue capacity.',
    'Abort (throw, default) | CallerRuns (back-pressure) | Discard (silent) | DiscardOldest.',
    'Fixed = unbounded queue; Cached = unbounded threads; Single = 1 thread, ordered.',
    'Spring: ThreadPoolTaskExecutor core/max/queueCapacity/threadNamePrefix for @Async.',
  ],
}
