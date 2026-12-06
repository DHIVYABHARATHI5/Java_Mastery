import type { Lesson } from '../types'

export const executorService: Lesson = {
  slug: 'm7-executorservice',
  javaVersion: 'Java 5+ (close(): Java 19+, virtual threads: Java 21+)',
  readMinutes: 22,
  kidExplanation:
    'Think of a restaurant. The owner does not hire a brand-new cook every time a customer orders a dosa and fire the cook after one plate. That would be slow and silly. Instead, the restaurant keeps a few cooks in the kitchen. Orders go onto a board, and whichever cook is free takes the next order. At closing time the manager says "no new orders, but finish the ones on the board", and then everyone goes home. An ExecutorService is that kitchen manager: you hand it jobs, it gives them to its cooks (threads), and you must tell it when the restaurant is closing.',
  simplerExplanation:
    'You have homework, and three older cousins who are happy to help. You do not call a new cousin for every single question; you put the questions in a pile and the cousins keep taking one from the pile until it is empty. When the pile is done you say "thank you, you can go home now". If you forget to say it, they sit at your table forever. Another example: a taxi stand. Taxis wait at the stand and take passengers one after another, instead of a new car being built for every trip.',
  definition:
    'ExecutorService (java.util.concurrent) is an interface that runs tasks on threads it manages, so you describe the work (Runnable or Callable) instead of creating and starting Thread objects yourself. It extends Executor (just execute(Runnable)) with submit() returning a Future, invokeAll/invokeAny, and a lifecycle: shutdown(), shutdownNow(), awaitTermination(), isShutdown(), isTerminated(). ScheduledExecutorService extends it further with delayed and periodic execution. Instances are usually created through the Executors factory class.',
  why: [
    'Creating a platform thread is expensive: each one is backed by an operating-system thread with its own stack (often around 1 MB reserved by default on 64-bit HotSpot). Creating one per task wastes time and memory.',
    'new Thread(...) per task has no upper limit. A traffic spike can create thousands of threads and crash the JVM with OutOfMemoryError: unable to create native thread.',
    'An executor separates "what to run" (the task) from "how to run it" (how many threads, which queue, which policy), so you can change the threading strategy without touching business code.',
    'It gives you results and errors back through Future, which a bare Thread cannot do.',
    'It gives you a clean shutdown: stop accepting work, finish what is queued, and wait for it, so data is not lost when the application stops.',
  ],
  realWorld: {
    title: 'A nightly report service',
    text: 'At midnight a bank generates PDF statements for 50,000 customers. Starting 50,000 threads would overwhelm the server. Instead the job creates an ExecutorService with 8 threads and submits 50,000 small tasks. Eight statements are produced at a time, the rest wait in the queue, and when all are submitted the job calls shutdown() and awaitTermination(1, HOURS). A ScheduledExecutorService (or Spring\'s @Scheduled) triggers the whole job every night.',
  },
  internal: [
    'Interfaces form a ladder: Executor has only execute(Runnable). ExecutorService adds submit, invokeAll/invokeAny and lifecycle methods. ScheduledExecutorService adds schedule, scheduleAtFixedRate and scheduleWithFixedDelay. Since Java 19, ExecutorService also extends AutoCloseable.',
    'Executors.newFixedThreadPool, newCachedThreadPool and newSingleThreadExecutor all return a ThreadPoolExecutor configured differently; newScheduledThreadPool returns a ScheduledThreadPoolExecutor. The thread-pools lesson covers their parameters.',
    'execute(Runnable) hands the task straight to a worker. If it throws, the exception escapes run(), the worker thread dies (the pool replaces it) and the thread\'s UncaughtExceptionHandler prints the stack trace to System.err by default.',
    'submit(task) wraps the task in a FutureTask first. FutureTask.run() catches everything the task throws and stores it in the Future. Nothing is printed. The error only surfaces when someone calls get(), which throws ExecutionException.',
    'Pool threads created by the default thread factory are non-daemon. The JVM only exits when all non-daemon threads have ended, so an executor that is never shut down keeps the program running after main() returns.',
    'shutdown(): stop accepting new tasks (submit then throws RejectedExecutionException), but run every task already submitted, including queued ones. It returns immediately; it does not wait.',
    'shutdownNow(): stop accepting tasks, remove the tasks still waiting in the queue and return them as List<Runnable>, and interrupt the running workers. Running tasks only stop if they respond to interruption.',
    'awaitTermination(timeout, unit) blocks until all tasks have finished after a shutdown, or the timeout passes, and returns true or false. Called without shutdown() first, it just waits the full timeout and returns false.',
    'close() (Java 19+) calls shutdown() and then waits until all tasks finish, so try-with-resources gives you a safe lifecycle. If the waiting thread is interrupted, close() calls shutdownNow().',
    'Executors.newVirtualThreadPerTaskExecutor() (Java 21) starts a new virtual thread for each task. Virtual threads are cheap JVM-managed threads, so there is no pool to size; they shine for blocking I/O tasks.',
  ],
  syntax: {
    code: `ExecutorService pool = Executors.newFixedThreadPool(4);

pool.execute(runnable);                 // fire and forget, no result
Future<T> f = pool.submit(callable);    // result or exception via f.get()

pool.shutdown();                        // no new tasks, finish queued ones
if (!pool.awaitTermination(30, TimeUnit.SECONDS)) {
    pool.shutdownNow();                 // interrupt the stragglers
}

// Java 19+: close() = shutdown + wait
try (ExecutorService vts = Executors.newVirtualThreadPerTaskExecutor()) {
    vts.submit(task);
}

ScheduledExecutorService s = Executors.newScheduledThreadPool(1);
s.schedule(task, 5, TimeUnit.SECONDS);                       // once, later
s.scheduleAtFixedRate(task, 0, 1, TimeUnit.MINUTES);         // every minute
s.scheduleWithFixedDelay(task, 0, 1, TimeUnit.MINUTES);      // 1 min after each run ends`,
    note: 'The shutdown → awaitTermination → shutdownNow sequence is the pattern shown in the ExecutorService Javadoc.',
  },
  example: {
    title: 'Running report jobs: submit, shutdown, virtual threads and scheduling',
    code: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ReportJobs {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<String> report = pool.submit(() -> "report for " + "March");
        System.out.println(report.get());

        Runnable badJob = () -> { throw new IllegalStateException("bad row 42"); };
        Future<?> swallowed = pool.submit(badJob);   // nothing printed yet!
        try {
            swallowed.get();
        } catch (ExecutionException e) {
            System.out.println("Found only via get(): " + e.getCause().getMessage());
        }

        pool.shutdown();                              // no new tasks; queued ones finish
        boolean finished = pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("terminated = " + finished + ", isShutdown = " + pool.isShutdown());
        try {
            pool.submit(() -> "too late");
        } catch (RejectedExecutionException e) {
            System.out.println("Rejected after shutdown");
        }

        try (ExecutorService vts = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<Integer>> parts = new ArrayList<>();
            for (int i = 1; i <= 1000; i++) {
                int n = i;
                parts.add(vts.submit(() -> { Thread.sleep(10); return n; }));
            }
            long sum = 0;
            for (Future<Integer> f : parts) sum += f.get();
            System.out.println("1000 virtual-thread tasks, sum = " + sum);
        }                                             // close() = shutdown + wait

        ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
        ScheduledFuture<String> once = scheduler.schedule(() -> "reminder sent", 100, TimeUnit.MILLISECONDS);
        System.out.println(once.get());

        List<String> ticks = new CopyOnWriteArrayList<>();
        AtomicInteger runs = new AtomicInteger();
        CountDownLatch threeRuns = new CountDownLatch(3);
        ScheduledFuture<?> heartbeat = scheduler.scheduleAtFixedRate(() -> {
            int n = runs.incrementAndGet();
            if (n <= 3) { ticks.add("heartbeat " + n); threeRuns.countDown(); }
        }, 0, 50, TimeUnit.MILLISECONDS);
        threeRuns.await();
        heartbeat.cancel(false);
        scheduler.shutdown();
        System.out.println(ticks);
    }
}`,
    output: `report for March
Found only via get(): bad row 42
terminated = true, isShutdown = true
Rejected after shutdown
1000 virtual-thread tasks, sum = 500500
reminder sent
[heartbeat 1, heartbeat 2, heartbeat 3]`,
    lineByLine: [
      { lines: '7', text: 'A pool of 2 reusable worker threads. No Thread object is created by our code.' },
      { lines: '8-9', text: 'submit() with a value-returning lambda (a Callable). get() waits for and prints the result. The Callable and Future lesson covers get() in detail.' },
      { lines: '11', text: 'A Runnable that fails. Declaring it as Runnable makes it clear that it returns nothing.' },
      { lines: '12', text: 'With submit(), the exception is caught and stored inside the Future. No stack trace appears anywhere. With execute() it would be printed to System.err by the worker thread.' },
      { lines: '13-17', text: 'The failure only becomes visible when someone calls get(). If this code did not call get(), the error would be lost silently.' },
      { lines: '19', text: 'shutdown(): stop accepting tasks, let already-submitted ones finish. It does not wait.' },
      { lines: '20', text: 'awaitTermination waits up to 5 seconds for everything to finish and returns true because the pool emptied quickly.' },
      { lines: '22-26', text: 'Submitting to a shut-down executor throws RejectedExecutionException.' },
      { lines: '28', text: 'Java 21: one new virtual thread per task. try-with-resources works because ExecutorService is AutoCloseable since Java 19.' },
      { lines: '30-33', text: '1000 tasks that each block for 10 ms. With virtual threads they all sleep at the same time without needing 1000 OS threads. n is a copy because lambdas need effectively final variables.' },
      { lines: '34-36', text: 'Collect results in submission order from the main thread: 1 + 2 + ... + 1000 = 500500.' },
      { lines: '37', text: 'Leaving the try block calls close(): shutdown() and wait for all tasks.' },
      { lines: '39-41', text: 'A scheduled executor with one thread. schedule() runs the Callable once after 100 ms and returns a ScheduledFuture.' },
      { lines: '43-45', text: 'Thread-safe list and counter, plus a latch that opens after 3 runs. This is how the example keeps its output identical on every run.' },
      { lines: '46-49', text: 'scheduleAtFixedRate starts immediately (delay 0) and repeats every 50 ms. Runs of the same periodic task never overlap. Only the first 3 runs record anything, even if a 4th sneaks in before cancel.' },
      { lines: '50-52', text: 'Main waits for 3 runs, cancels the periodic task (periodic tasks never end on their own), then shuts the scheduler down.' },
      { lines: '53', text: 'Main prints the collected ticks in order.' },
    ],
  },
  execution: [
    'A fixed pool with 2 non-daemon worker threads is created (threads start lazily as tasks arrive).',
    'The Callable runs on worker 1; main blocks in get() and prints "report for March".',
    'badJob is wrapped in a FutureTask. It throws on a worker; FutureTask stores the exception. main\'s get() throws ExecutionException and main prints the cause\'s message.',
    'shutdown() moves the pool to SHUTDOWN state. With no tasks left, workers exit, the pool becomes TERMINATED and awaitTermination returns true.',
    'The late submit() is refused with RejectedExecutionException.',
    'The virtual-thread executor starts 1000 virtual threads; they sleep 10 ms concurrently on a few carrier threads. main sums the Futures in order (500500). close() waits for all of them.',
    'The scheduler runs "reminder sent" after 100 ms; main prints it from get().',
    'The heartbeat runs at 0, 50 and 100 ms. After the third run the latch opens, main cancels the periodic task, shuts down the scheduler and prints the list.',
    'All executors are shut down, no non-daemon threads remain, and the JVM exits.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Executor family and the shutdown lifecycle',
    ascii: `          Executor               execute(Runnable)
              ▲
       ExecutorService           submit, invokeAll/Any, shutdown*, awaitTermination, close (19+)
              ▲
  ScheduledExecutorService       schedule, scheduleAtFixedRate, scheduleWithFixedDelay

  Lifecycle of a pool:
  ┌─────────┐ shutdown()  ┌──────────┐ queue empty + ┌──────────┐
  │ RUNNING │────────────▶│ SHUTDOWN │ workers done ▶│TERMINATED│
  └─────────┘             └──────────┘               └──────────┘
       │ shutdownNow()          ▲ new submit → RejectedExecutionException
       └──────▶ STOP: queued tasks returned, workers interrupted ──▶ TERMINATED

  execute(task) ── throws ──▶ stack trace on System.err, worker replaced
  submit(task)  ── throws ──▶ stored in Future, silent until get()`,
  },
  mistakes: [
    {
      mistake: 'Forgetting to call shutdown(): main() finishes but the program never exits.',
      fix: 'Pool threads are non-daemon, so they keep the JVM alive. Always shut executors down in a finally block, use try-with-resources (Java 19+), or let a framework like Spring manage the executor bean.',
    },
    {
      mistake: 'Using submit() for fire-and-forget tasks and never calling get().',
      fix: 'Exceptions disappear silently. Use execute() for fire-and-forget (errors reach the UncaughtExceptionHandler), or catch and log inside the task, or check the Future.',
    },
    {
      mistake: 'Creating a new ExecutorService inside a method that is called for every request.',
      fix: 'Each call creates new threads and, if never shut down, leaks them. Create one executor per purpose at application start (for example a Spring bean) and reuse it.',
    },
    {
      mistake: 'Calling shutdown() and assuming the tasks are done on the next line.',
      fix: 'shutdown() returns immediately. Follow it with awaitTermination(timeout) if you need to wait.',
    },
    {
      mistake: 'Using scheduleAtFixedRate for a task that may throw.',
      fix: 'If one run throws, all later runs are silently cancelled. Wrap the body in try/catch and log the error so the schedule keeps going.',
    },
    {
      mistake: 'Pooling virtual threads, or limiting concurrency by creating a small fixed pool of virtual threads.',
      fix: 'Virtual threads are meant to be created per task. To limit access to a scarce resource (e.g. 10 DB connections), use a Semaphore or the connection pool itself.',
    },
  ],
  realTimeUsage: [
    'Spring Boot defines an applicationTaskExecutor (a ThreadPoolTaskExecutor, which wraps a ThreadPoolExecutor) used by @Async, and a ThreadPoolTaskScheduler used by @Scheduled. Spring shuts these beans down when the application context closes, which is why Spring apps rarely call shutdown() themselves.',
    '@Scheduled(fixedRate = 60000) and @Scheduled(fixedDelay = 60000) in Spring map to the same ideas as scheduleAtFixedRate and scheduleWithFixedDelay; cron expressions are also supported.',
    'Java 21 + Spring Boot 3.2+: spring.threads.virtual.enabled=true makes Tomcat and the async executor use virtual threads, which is effectively a virtual-thread-per-task executor for request handling.',
    'Graceful shutdown in services: on SIGTERM, a @PreDestroy method (or Spring itself) calls shutdown(), awaits termination for a few seconds, then shutdownNow(), so in-flight jobs finish before Kubernetes kills the pod.',
    'Kafka and message consumers commonly hand records to an ExecutorService so that slow processing does not block the polling thread.',
    'Libraries such as Resilience4j (bulkhead) and Caffeine (async refresh) accept an Executor so the application decides which threads run their work.',
  ],
  interview: [
    {
      q: 'Why use an ExecutorService instead of creating threads with new Thread()?',
      a: 'Platform threads are expensive to create and each needs an OS thread and a stack. An executor reuses a bounded set of threads, queues extra work, gives you results and exceptions via Future, and has a defined shutdown. It also decouples task submission from execution policy, so you can change pool size or switch to virtual threads without touching the tasks.',
      followUps: ['What happens if you create 10,000 platform threads?', 'Does this advice change with virtual threads?'],
    },
    {
      q: 'What is the difference between execute() and submit()?',
      a: 'execute(Runnable) is defined on Executor, returns void, and if the task throws, the exception propagates to the worker thread\'s UncaughtExceptionHandler (printed to System.err by default). submit() is on ExecutorService, accepts Runnable or Callable, returns a Future, and captures any exception inside the Future, so it is only seen when get() is called (as ExecutionException).',
      followUps: ['How can you make sure exceptions from submitted tasks are logged?', 'What does Future.get() return for submit(Runnable)?'],
    },
    {
      q: 'Explain shutdown(), shutdownNow() and awaitTermination().',
      a: 'shutdown() stops accepting new tasks but lets submitted and queued tasks complete; it returns immediately. shutdownNow() also stops accepting tasks, drains the queue and returns the never-started tasks, and interrupts running workers. awaitTermination(timeout) blocks until all tasks have finished after a shutdown request or until the timeout, returning whether it terminated. The recommended pattern is shutdown(), awaitTermination, then shutdownNow() if it did not finish.',
      followUps: ['Why might a task keep running after shutdownNow()?', 'What does close() do in Java 19+?', 'Why does a program with an executor sometimes never exit?'],
    },
    {
      q: 'scheduleAtFixedRate vs scheduleWithFixedDelay?',
      a: 'scheduleAtFixedRate tries to start runs at fixed times (initialDelay, initialDelay + period, ...). If a run takes longer than the period, the next run starts late, right after the previous one; runs never overlap. scheduleWithFixedDelay waits the given delay after each run finishes before starting the next. In both, an exception in one run cancels all future runs.',
      followUps: ['Which one would you use to poll an API without overloading it?', 'How do you stop a periodic task?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which interface adds submit() and shutdown() on top of Executor?',
      options: ['Runnable', 'ExecutorService', 'ThreadFactory', 'Future'],
      answer: 1,
      explanation: 'Executor has only execute(Runnable). ExecutorService extends it with submit, invokeAll/invokeAny and lifecycle methods.',
      whyWrong: ['Runnable is a task, not an executor.', '', 'ThreadFactory only creates threads for an executor.', 'Future is the result handle returned by submit.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What does shutdown() do?',
      options: [
        'Immediately stops all running tasks',
        'Waits until all tasks finish and then returns',
        'Stops accepting new tasks but lets already-submitted tasks finish',
        'Deletes the tasks waiting in the queue',
      ],
      answer: 2,
      explanation: 'shutdown() is a graceful stop. It returns immediately; use awaitTermination to wait.',
      whyWrong: ['That is closer to shutdownNow(), and even that only interrupts.', 'shutdown() does not wait.', '', 'Queued tasks still run; shutdownNow() is the one that removes them.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Running this program prints "main ends" and "hi". What happens next?',
      code: `public static void main(String[] args) {
    ExecutorService pool = Executors.newFixedThreadPool(2);
    pool.submit(() -> System.out.println("hi"));
    System.out.println("main ends");
}`,
      options: [
        'The JVM exits normally',
        'A RejectedExecutionException is thrown',
        'The program prints "hi" forever',
        'The JVM keeps running because the pool\'s non-daemon threads are still alive',
      ],
      answer: 3,
      explanation: 'The executor was never shut down. Its idle worker threads are non-daemon and wait for more work, so the process does not exit.',
      whyWrong: ['The JVM only exits when all non-daemon threads end.', 'The pool is still running, so the task is accepted.', 'The task runs only once.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `ExecutorService pool = Executors.newSingleThreadExecutor();
pool.submit(() -> { throw new RuntimeException("oops"); });
pool.shutdown();
pool.awaitTermination(1, TimeUnit.SECONDS);
System.out.println("done");`,
      options: [
        'Only "done"',
        'A stack trace for "oops", then "done"',
        'A RuntimeException in main, "done" is not printed',
        'Nothing, because awaitTermination throws',
      ],
      answer: 0,
      explanation: 'submit() stores the exception in the returned Future, which is ignored here. Nothing is printed for the failure.',
      whyWrong: ['', 'That would happen with execute(), not submit().', 'The exception happens on a worker thread and is captured; main is unaffected.', 'awaitTermination returns true normally.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `ExecutorService one = Executors.newSingleThreadExecutor();
one.submit(() -> { Thread.sleep(2000); return 0; });
one.submit(() -> 1);
one.submit(() -> 2);
one.submit(() -> 3);
System.out.println(one.shutdownNow().size());`,
      options: ['0', '4', '1', '3'],
      answer: 3,
      explanation: 'The first task is held by the single worker (it is not in the queue). The other three are waiting in the queue; shutdownNow() removes and returns them, and interrupts the sleeping first task.',
      whyWrong: ['Three tasks never started.', 'The first task is not in the queue, it was given directly to the worker.', 'Only the running task is excluded.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `ExecutorService p = Executors.newSingleThreadExecutor();
p.submit(() -> 1);
System.out.println(p.awaitTermination(100, TimeUnit.MILLISECONDS));
p.shutdown();`,
      options: ['true', 'false', 'IllegalStateException', 'It blocks forever'],
      answer: 1,
      explanation: 'awaitTermination only returns true once the executor is terminated, which requires a shutdown request first. Here shutdown() comes later, so it waits 100 ms and returns false.',
      whyWrong: ['The task finished, but the executor itself is not terminated.', '', 'It is legal to call it before shutdown, it just times out.', 'It has a 100 ms timeout.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed (Java 21)?',
      code: `ExecutorService ref;
try (ExecutorService e = Executors.newFixedThreadPool(2)) {
    ref = e;
    e.submit(() -> 42);
}
System.out.println(ref.isTerminated());`,
      options: ['false', 'Compilation error: ExecutorService is not AutoCloseable', 'true', 'It depends on timing'],
      answer: 2,
      explanation: 'Since Java 19, ExecutorService extends AutoCloseable. close() calls shutdown() and waits until all tasks complete, so after the block the executor is terminated.',
      whyWrong: ['close() waits for termination before returning.', 'That was true before Java 19 only.', '', 'close() blocks until termination, so the result is always true.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'A task scheduled with scheduleAtFixedRate throws an exception on its 5th run. What happens?',
      options: [
        'The exception is logged and the 6th run happens on time',
        'The scheduler thread dies and the JVM exits',
        'The task is retried immediately',
        'No further runs happen, and the exception is only visible through the ScheduledFuture',
      ],
      answer: 3,
      explanation: 'The Javadoc says that if any execution throws, subsequent executions are suppressed. The ScheduledFuture completes exceptionally. Catch exceptions inside periodic tasks.',
      whyWrong: ['Nothing is logged automatically and runs stop.', 'The scheduler keeps running other tasks.', 'There is no automatic retry.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which is the recommended way to stop an executor gracefully in a service?',
      options: [
        'Call shutdownNow() immediately',
        'Call shutdown(), then awaitTermination(timeout); if it returns false, call shutdownNow()',
        'Call System.exit(0)',
        'Set the executor variable to null and let GC stop it',
      ],
      answer: 1,
      explanation: 'This lets in-flight work finish, with a hard limit. It is the pattern in the ExecutorService Javadoc and what Spring\'s executor beans do with awaitTerminationSeconds.',
      whyWrong: ['That interrupts running tasks and drops queued ones.', '', 'That kills the whole JVM without letting tasks finish.', 'Running threads are GC roots; the pool will not be collected or stopped.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A Java 21 service makes 10,000 concurrent blocking HTTP calls. Which executor fits best?',
      options: [
        'Executors.newVirtualThreadPerTaskExecutor()',
        'Executors.newFixedThreadPool(10000)',
        'Executors.newSingleThreadExecutor()',
        'ForkJoinPool.commonPool()',
      ],
      answer: 0,
      explanation: 'Blocking I/O is the sweet spot of virtual threads: each call gets its own cheap virtual thread, and a blocked virtual thread releases its carrier OS thread.',
      whyWrong: ['', '10,000 platform threads use a lot of memory and OS resources.', 'One thread would make the calls one by one.', 'The common pool is small (about the number of cores) and meant for CPU-bound work.'],
    },
  ],
  keyDefinitions: [
    { term: 'Executor', meaning: 'Interface with one method, execute(Runnable): runs a task somehow.' },
    { term: 'ExecutorService', meaning: 'Executor plus submit/invokeAll/invokeAny and lifecycle (shutdown, shutdownNow, awaitTermination, close).' },
    { term: 'ScheduledExecutorService', meaning: 'ExecutorService that can run tasks after a delay or periodically.' },
    { term: 'Executors', meaning: 'Factory class with static methods such as newFixedThreadPool and newVirtualThreadPerTaskExecutor.' },
    { term: 'RejectedExecutionException', meaning: 'Thrown when a task is submitted to an executor that is shut down (or saturated).' },
    { term: 'Non-daemon thread', meaning: 'A thread that keeps the JVM alive while it runs; default pool threads are non-daemon.' },
  ],
  importantNotes: [
    'Always shut down executors you create, or the JVM may never exit.',
    'submit() hides exceptions in the Future; execute() lets them reach the UncaughtExceptionHandler.',
    'shutdown() does not wait. awaitTermination() waits. close() (19+) does both.',
    'shutdownNow() interrupts; tasks that ignore interruption keep running.',
    'A periodic task that throws is cancelled silently, so catch exceptions inside it.',
    'Do not pool virtual threads; create one per task (Java 21+).',
  ],
  quickRevision: [
    'Executor → ExecutorService → ScheduledExecutorService.',
    'execute(Runnable): void. submit(Runnable/Callable): Future.',
    'shutdown → awaitTermination → shutdownNow (graceful pattern).',
    'try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { ... } waits for tasks on close.',
    'schedule (once), scheduleAtFixedRate (fixed start times), scheduleWithFixedDelay (gap after each run).',
  ],
}
