import type { Lesson } from '../types'

export const callableAndFuture: Lesson = {
  slug: 'm7-callable-and-future',
  javaVersion: 'Java 5+ (CompletableFuture: Java 8+)',
  readMinutes: 22,
  kidExplanation:
    'Imagine you give your shirt to a laundry shop. The shop gives you a little token with a number on it. You do not stand there waiting; you go to school, play, have lunch. In the evening you come back, show the token, and get your clean shirt. If the shop burned the shirt, they tell you what went wrong when you show the token. In Java, a Callable is the job you hand over ("wash this shirt and give it back"), and a Future is the token: you use it later to collect the result, or to hear about the problem.',
  simplerExplanation:
    'You order a pizza on the phone. The pizza shop says "order number 17, it will be ready soon". Order number 17 is the Future. The cooking is the Callable. You can ask "is order 17 ready?" (isDone), wait at the counter until it is ready (get), wait only 5 minutes and then leave (get with a timeout), or phone and cancel the order (cancel). Another example: when you post a parcel, you get a tracking number. The tracking number is not the parcel, it is a promise that lets you find the parcel later.',
  definition:
    'Callable<V> is a functional interface (java.util.concurrent) whose single method V call() throws Exception returns a value and may throw checked exceptions, unlike Runnable whose run() returns void and cannot throw checked exceptions. When you submit a Callable to an ExecutorService you immediately get a Future<V>, a handle to the result that will exist later. Future lets you wait for the result (get), wait with a time limit, check completion (isDone) and cancel the task. CompletableFuture (Java 8) is a Future you can chain and combine without blocking.',
  why: [
    'Runnable cannot return a result. Before Callable, threads had to write results into shared fields, which needed extra synchronisation.',
    'Runnable.run() cannot throw checked exceptions such as IOException or SQLException, so real I/O work had to wrap everything in try/catch. Callable.call() declares throws Exception.',
    'A Future lets the caller start several slow jobs (HTTP calls, DB queries) at once and collect the results afterwards, so the total time is close to the slowest job instead of the sum of all jobs.',
    'get(timeout) and cancel() let you stop waiting for a slow dependency instead of hanging a request forever.',
    'CompletableFuture lets you describe a pipeline ("when price and tax are both ready, add them, then apply a discount") without blocking a thread at every step.',
  ],
  realWorld: {
    title: 'A product page that calls three services',
    text: 'An e-commerce product page needs the price, the stock level and the reviews. Each comes from a different microservice and takes about 200 ms. Calling them one after another costs 600 ms. Submitting three Callables to a thread pool returns three Futures at once; the page then calls get() on each. All three calls run at the same time, so the page is ready in about 200 ms. If the reviews service is slow, get(300, MILLISECONDS) gives up and the page shows "reviews unavailable" instead of hanging.',
  },
  internal: [
    'ExecutorService.submit(Callable) wraps your Callable in a FutureTask (which implements both Runnable and Future), puts it in the pool\'s work queue and returns that FutureTask to you as a Future.',
    'A worker thread later calls FutureTask.run(), which calls your call(). The return value, or the exception it threw, is stored inside the FutureTask and its state changes from NEW to NORMAL or EXCEPTIONAL.',
    'get() checks the state. If the task is not finished, the calling thread is parked (blocked) until a worker completes the task and wakes the waiting threads. If the task finished normally, get() returns the stored value.',
    'If call() threw an exception, get() throws ExecutionException with the original exception as its cause. That is why you use e.getCause() to see the real problem.',
    'get(timeout, unit) waits at most that long and then throws TimeoutException. The task keeps running; it is not cancelled automatically, so you call cancel() yourself if you no longer need it.',
    'cancel(true) marks the task CANCELLED and interrupts the worker thread if the task is already running. Code that sleeps, waits or blocks on interruptible I/O then gets InterruptedException. A later get() throws CancellationException. cancel returns false if the task had already completed.',
    'CompletableFuture.supplyAsync(supplier) runs the supplier on ForkJoinPool.commonPool() unless you pass your own Executor. Each thenApply/thenCombine registers a callback that runs when the previous stage completes. join() waits like get() but throws the unchecked CompletionException instead of the checked ExecutionException.',
  ],
  syntax: {
    code: `// 1. A Callable returns a value and may throw checked exceptions
Callable<Integer> task = () -> fetchPrice("laptop");

// 2. Submitting returns a Future immediately
Future<Integer> f = executor.submit(task);

Integer v = f.get();                          // blocks until done
Integer w = f.get(200, TimeUnit.MILLISECONDS); // TimeoutException if late
boolean done = f.isDone();
boolean cancelled = f.cancel(true);           // true = interrupt if running

// 3. Run many and collect
List<Future<Integer>> all = executor.invokeAll(listOfCallables);
Integer first = executor.invokeAny(listOfCallables);

// 4. CompletableFuture pipeline
int total = CompletableFuture.supplyAsync(() -> 500, executor)
        .thenCombine(otherFuture, Integer::sum)
        .thenApply(t -> t - 40)
        .exceptionally(ex -> 0)
        .join();`,
    note: 'Always handle InterruptedException and ExecutionException around get(). Prefer passing your own Executor to supplyAsync in server code.',
  },
  example: {
    title: 'Fetching prices with Callable, Future and CompletableFuture',
    code: `import java.io.IOException;
import java.util.List;
import java.util.concurrent.*;

public class PriceService {
    static int fetchPrice(String item) throws IOException, InterruptedException {
        Thread.sleep(100);                       // pretend this is a slow HTTP call
        if (item.equals("broken")) throw new IOException("price service down");
        return item.length() * 10;
    }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(3);
        try {
            Callable<Integer> task = () -> fetchPrice("laptop");
            Future<Integer> future = pool.submit(task);
            System.out.println("Submitted, main keeps working...");
            System.out.println("laptop = " + future.get());
            System.out.println("isDone = " + future.isDone());

            Future<Integer> bad = pool.submit(() -> fetchPrice("broken"));
            try {
                bad.get();
            } catch (ExecutionException e) {
                System.out.println("Failed: " + e.getCause());
            }

            Future<String> slow = pool.submit(() -> { Thread.sleep(5000); return "late"; });
            try {
                slow.get(200, TimeUnit.MILLISECONDS);
            } catch (TimeoutException e) {
                System.out.println("Timed out, cancel = " + slow.cancel(true));
            }
            System.out.println("isCancelled = " + slow.isCancelled());

            List<Callable<Integer>> jobs = List.of(
                    () -> fetchPrice("pen"), () -> fetchPrice("book"), () -> fetchPrice("mouse"));
            int sum = 0;
            for (Future<Integer> f : pool.invokeAll(jobs)) sum += f.get();
            System.out.println("invokeAll sum = " + sum);

            CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> 500, pool);
            CompletableFuture<Integer> tax = CompletableFuture.supplyAsync(() -> 90, pool);
            int total = price.thenCombine(tax, Integer::sum).thenApply(t -> t - 40).join();
            System.out.println("total after discount = " + total);

            String msg = CompletableFuture.supplyAsync(() -> 10 / 0, pool)
                    .thenApply(x -> "value " + x)
                    .exceptionally(ex -> "fallback: " + ex.getCause().getMessage())
                    .join();
            System.out.println(msg);
        } finally {
            pool.shutdown();
        }
    }
}`,
    output: `Submitted, main keeps working...
laptop = 60
isDone = true
Failed: java.io.IOException: price service down
Timed out, cancel = true
isCancelled = true
invokeAll sum = 120
total after discount = 550
fallback: / by zero`,
    lineByLine: [
      { lines: '1-3', text: 'Imports. java.util.concurrent.* brings in Callable, Future, ExecutorService, Executors, TimeUnit, the exception types and CompletableFuture.' },
      { lines: '6-10', text: 'A slow "remote call". It throws two checked exceptions. A Runnable could not call this without try/catch; a Callable can, because call() declares throws Exception.' },
      { lines: '13', text: 'A pool with 3 worker threads (the ExecutorService and thread-pool lessons go deeper).' },
      { lines: '15', text: 'The lambda returns a value, so the compiler treats it as Callable<Integer>.' },
      { lines: '16', text: 'submit() returns a Future at once. The work runs on a pool thread.' },
      { lines: '17', text: 'Main is free to do other work while the price is being fetched.' },
      { lines: '18', text: 'get() blocks main until the result is ready: "laptop".length() * 10 = 60.' },
      { lines: '19', text: 'After get() returns, the task is complete, so isDone() is true.' },
      { lines: '21', text: 'This task will throw IOException inside the worker thread.' },
      { lines: '22-26', text: 'The exception is not thrown at submit time. It is stored in the Future and re-thrown by get() wrapped in ExecutionException. getCause() is the original IOException.' },
      { lines: '28', text: 'A task that would take 5 seconds.' },
      { lines: '29-33', text: 'get(200 ms) gives up and throws TimeoutException. The task is still running, so we cancel it; cancel(true) interrupts its sleep and returns true.' },
      { lines: '34', text: 'The Future now reports cancelled. Calling get() on it would throw CancellationException.' },
      { lines: '36-37', text: 'Three Callables in a list.' },
      { lines: '39', text: 'invokeAll runs them all, waits for every one, and returns the Futures in the same order as the list. 30 + 40 + 50 = 120.' },
      { lines: '42-43', text: 'Two independent async computations started on our pool.' },
      { lines: '44', text: 'thenCombine waits for both and adds them (590); thenApply subtracts the discount (550); join() waits for the final value.' },
      { lines: '47-50', text: '10 / 0 throws ArithmeticException. thenApply is skipped. exceptionally receives a CompletionException whose cause is the ArithmeticException and returns a fallback value instead.' },
      { lines: '52-54', text: 'Always shut the pool down, otherwise its non-daemon threads keep the JVM alive.' },
    ],
  },
  execution: [
    'main creates a fixed pool of 3 worker threads.',
    'The laptop Callable is wrapped in a FutureTask and queued; a worker picks it up and starts sleeping 100 ms. main prints "Submitted..." right away.',
    'main calls future.get() and parks. After about 100 ms the worker stores 60 in the FutureTask and wakes main, which prints "laptop = 60" and "isDone = true".',
    'The "broken" task throws IOException on the worker. The FutureTask records it. main\'s get() throws ExecutionException; main prints its cause.',
    'The 5-second task starts. main waits 200 ms, gets TimeoutException, then cancel(true) interrupts the worker. The worker\'s sleep throws InterruptedException and the task ends cancelled.',
    'invokeAll submits pen, book and mouse, which run in parallel on the 3 workers, and returns only when all are done. main adds 30 + 40 + 50.',
    'supplyAsync starts the price and tax suppliers. thenCombine fires when both are complete, thenApply runs on the combined value, and join() returns 550.',
    'The last pipeline fails at 10 / 0, the failure skips thenApply and is turned into a fallback string by exceptionally.',
    'finally calls shutdown(); idle workers exit and the JVM ends.',
  ],
  animation: 'threads',
  diagram: {
    title: 'submit() returns a Future now; the value arrives later',
    ascii: `  main thread                       thread pool
  ───────────                       ───────────
  submit(callable) ──────────────▶  [ queue: FutureTask ]
       │  returns Future at once           │
       │                                   ▼
  ...other work...                  worker: call() runs
       │                                   │
  future.get() ── blocks ──┐               │ returns 60
                           │◀── wakes ─────┘ (or stores exception)
  prints "laptop = 60"     │
                           ▼
   Future states:  NEW ──▶ NORMAL      (get() returns value)
                       ├─▶ EXCEPTIONAL (get() throws ExecutionException)
                       └─▶ CANCELLED   (get() throws CancellationException)

  CompletableFuture:  price ─┐
                             ├─ thenCombine(+) ─▶ thenApply(-40) ─▶ join() = 550
                      tax  ──┘`,
  },
  mistakes: [
    {
      mistake: 'Calling get() immediately after each submit(): submit(a).get(); submit(b).get(); submit(c).get();',
      fix: 'That runs the tasks one after another, so you lose all parallelism. Submit everything first, keep the Futures in a list, then call get() on each (or use invokeAll).',
    },
    {
      mistake: 'Catching ExecutionException and logging only e.getMessage().',
      fix: 'The useful information is in e.getCause(). Log or rethrow the cause so you see the real IOException, SQLException or NullPointerException.',
    },
    {
      mistake: 'Using get() with no timeout on a call to a remote service.',
      fix: 'If the service hangs, your request thread hangs forever. Use get(timeout, unit), handle TimeoutException, and cancel(true) the task.',
    },
    {
      mistake: 'Swallowing InterruptedException around get() with an empty catch block.',
      fix: 'Restore the flag with Thread.currentThread().interrupt() (or rethrow), so the code that owns the thread knows it was asked to stop.',
    },
    {
      mistake: 'Running blocking work with supplyAsync(supplier) and no executor in a web application.',
      fix: 'The default is ForkJoinPool.commonPool(), which is shared by the whole JVM (including parallel streams) and sized for CPU work. Pass your own executor for blocking I/O.',
    },
    {
      mistake: 'Believing cancel(true) always stops the task.',
      fix: 'Cancellation is cooperative: it only interrupts the thread. A loop that never checks Thread.interrupted() or never blocks keeps running until it finishes.',
    },
  ],
  realTimeUsage: [
    'Spring @Async: with @EnableAsync on a configuration class, a method like @Async public CompletableFuture<User> findUser(long id) runs on Spring\'s task executor, and the method returns CompletableFuture.completedFuture(user). The caller gets the future immediately and can combine several with CompletableFuture.allOf(...).join().',
    'Spring Boot auto-configures a ThreadPoolTaskExecutor bean named applicationTaskExecutor for @Async; with spring.threads.virtual.enabled=true (Boot 3.2+ on Java 21) it uses virtual threads instead. @Async calls only work through the Spring proxy, so calling an @Async method from the same class runs it synchronously.',
    'Aggregator / "backend for frontend" services fan out to several microservices with CompletableFuture.supplyAsync(..., executor) and join the results, often with orTimeout or completeOnTimeout (Java 9) for slow dependencies.',
    'Spring MVC controllers may return CompletableFuture<ResponseEntity<T>>; the servlet thread is released and the response is written when the future completes.',
    'Batch jobs split a large file or table into chunks, submit a Callable per chunk with invokeAll, and add up the per-chunk counts from the Futures.',
    'HTTP clients: java.net.http.HttpClient.sendAsync returns a CompletableFuture<HttpResponse<T>>, and Spring\'s older AsyncRestTemplate / ListenableFuture APIs have been replaced by CompletableFuture-based ones.',
  ],
  interview: [
    {
      q: 'What is the difference between Runnable and Callable?',
      a: 'Runnable.run() returns void and cannot throw checked exceptions. Callable<V>.call() returns a value of type V and is declared throws Exception. Both can be given to an ExecutorService: execute() accepts only Runnable, while submit() accepts either and returns a Future. Thread\'s constructor accepts only Runnable, so to run a Callable on a plain Thread you wrap it in a FutureTask.',
      followUps: ['Which one would you use for a task that reads a file and returns its line count?', 'What does submit(Runnable) return when you call get() on its Future?', 'What is FutureTask?'],
    },
    {
      q: 'What happens when the task inside a Future throws an exception?',
      a: 'Nothing is thrown at submit time and nothing is printed. The worker catches the exception and stores it in the Future. When you call get(), it throws ExecutionException whose getCause() is the original exception. If nobody ever calls get(), the failure is silently lost, which is a common production bug.',
      followUps: ['How is this different from execute()?', 'What does join() throw on a CompletableFuture?', 'How would you log failures of tasks whose results you never read?'],
    },
    {
      q: 'Future vs CompletableFuture: why was CompletableFuture added?',
      a: 'A plain Future can only be polled (isDone) or blocked on (get). You cannot attach "do this when finished", combine two futures, or complete it yourself. CompletableFuture (Java 8) implements Future and CompletionStage: it supports callbacks (thenApply, thenAccept, thenCompose), combining (thenCombine, allOf, anyOf), error handling (exceptionally, handle) and manual completion (complete). Java 9 added orTimeout and completeOnTimeout.',
      followUps: ['Difference between thenApply and thenCompose?', 'Which thread runs a thenApply callback?', 'Which executor does supplyAsync use by default?'],
    },
    {
      q: 'Explain invokeAll and invokeAny.',
      a: 'invokeAll(tasks) submits every Callable, blocks until all of them have completed (normally or with an exception), and returns a List<Future> in the same order as the input. invokeAny(tasks) returns the result of one task that completed successfully and cancels the others; if all fail it throws ExecutionException. Both have timeout versions. invokeAny is useful for asking several replicas and taking the first good answer.',
      followUps: ['If one task in invokeAll throws, do the others still run?', 'What happens to the remaining tasks when invokeAny returns?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which statement about Callable is correct?',
      options: [
        'Its method is run() and returns void',
        'Its method call() returns a value and can throw checked exceptions',
        'It can only be run by creating a new Thread',
        'It was added in Java 8',
      ],
      answer: 1,
      explanation: 'Callable<V> has V call() throws Exception. It was added in Java 5 with java.util.concurrent.',
      whyWrong: ['That describes Runnable.', '', 'You usually submit it to an ExecutorService; Thread does not accept a Callable directly.', 'Callable arrived in Java 5. Java 8 only made it lambda-friendly.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What does Future.get() do if the task has not finished yet?',
      options: [
        'Returns null',
        'Throws IllegalStateException',
        'Returns a default value of 0',
        'Blocks the calling thread until the result is available',
      ],
      answer: 3,
      explanation: 'get() waits (blocks) until the task completes, is cancelled, or fails.',
      whyWrong: ['It never returns null just because the task is still running.', 'No exception is thrown for an unfinished task.', 'There is no default value.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `ExecutorService pool = Executors.newSingleThreadExecutor();
Future<Integer> f = pool.submit(() -> 2 + 3);
System.out.println(f.get() * 2);
pool.shutdown();`,
      options: ['10', '5', '23', 'Compilation error'],
      answer: 0,
      explanation: 'The Callable returns 5; get() gives 5 and main prints 5 * 2 = 10.',
      whyWrong: ['', 'The result is multiplied by 2.', 'This is integer arithmetic, not string concatenation.', 'The lambda is a valid Callable<Integer>.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `ExecutorService pool = Executors.newSingleThreadExecutor();
Future<Integer> f = pool.submit(() -> { throw new IOException("disk full"); });
try {
    f.get();
} catch (ExecutionException e) {
    System.out.println(e.getCause().getClass().getSimpleName());
}
pool.shutdown();`,
      options: ['ExecutionException', 'RuntimeException', 'IOException', 'Nothing, the exception is lost'],
      answer: 2,
      explanation: 'The lambda is a Callable (it may throw a checked exception). get() wraps the IOException in ExecutionException, and getCause() returns the original IOException.',
      whyWrong: ['That is the wrapper; the code prints the cause.', 'The checked IOException is not converted to RuntimeException.', '', 'It is stored in the Future and re-thrown by get().'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Which line does NOT compile?',
      code: `Callable<String> a = () -> { Thread.sleep(10); return "ok"; };   // A
Runnable b = () -> { Thread.sleep(10); };                         // B
Callable<Integer> c = () -> 42;                                     // C
Runnable d = () -> System.out.println("hi");                        // D`,
      options: ['A', 'B', 'C', 'D'],
      answer: 1,
      explanation: 'Thread.sleep throws the checked InterruptedException. Callable.call() declares throws Exception, so A is fine; Runnable.run() declares nothing, so B fails with "unreported exception InterruptedException".',
      whyWrong: ['call() is allowed to throw checked exceptions.', '', 'A value-returning lambda fits Callable<Integer>.', 'A void lambda with no checked exception fits Runnable.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'You call f.get(200, TimeUnit.MILLISECONDS) and the task needs 5 seconds. What happens?',
      options: [
        'get() throws TimeoutException and the task keeps running unless you cancel it',
        'get() returns null after 200 ms',
        'The task is automatically cancelled and get() returns null',
        'get() waits the full 5 seconds anyway',
      ],
      answer: 0,
      explanation: 'The timeout only limits how long the caller waits. Call f.cancel(true) if the result is no longer needed.',
      whyWrong: ['', 'It throws TimeoutException; it does not return null.', 'There is no automatic cancellation on timeout.', 'The caller stops waiting at 200 ms.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `int r = CompletableFuture
        .supplyAsync(() -> { if (true) throw new RuntimeException("x"); return 1; })
        .exceptionally(ex -> -1)
        .thenApply(x -> x * 10)
        .join();
System.out.println(r);`,
      options: ['10', 'A CompletionException stack trace', '-1', '-10'],
      answer: 3,
      explanation: 'The supplier fails, exceptionally recovers with -1, and the pipeline continues normally: thenApply turns -1 into -10.',
      whyWrong: ['The supplier never returns 1.', 'exceptionally handled the failure, so join() does not throw.', 'thenApply still runs after the recovery.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Which is true about join() compared with get() on a CompletableFuture?',
      options: [
        'join() never blocks',
        'join() throws the unchecked CompletionException, while get() throws the checked ExecutionException and InterruptedException',
        'join() returns null on failure',
        'join() runs the task on the calling thread',
      ],
      answer: 1,
      explanation: 'Both wait for the result. join() is convenient inside lambdas and streams because it throws no checked exceptions.',
      whyWrong: ['join() blocks just like get().', '', 'It throws CompletionException on failure.', 'The task still runs on its executor.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A service method annotated with @Async returns CompletableFuture<Report>, but when another method in the same class calls it, it runs synchronously. Why?',
      options: [
        '@Async only works on static methods',
        'CompletableFuture cannot be returned from @Async methods',
        'Spring applies @Async through a proxy, and a call from inside the same class (this.method()) bypasses the proxy',
        'The default executor has zero threads',
      ],
      answer: 2,
      explanation: 'Like @Transactional, @Async is implemented with a Spring AOP proxy. Self-invocation skips the proxy. Move the method to another bean (and enable it with @EnableAsync).',
      whyWrong: ['@Async does not work on static methods at all.', 'CompletableFuture is the recommended return type for @Async methods with results.', '', 'Spring Boot auto-configures an executor with threads.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A page must call 3 services that each take about 300 ms. Which code gives the fastest response?',
      options: [
        'Submit all three Callables first, then call get() on each Future',
        'submit(a).get(); submit(b).get(); submit(c).get();',
        'Call the three services directly in sequence on the request thread',
        'Use a single-thread executor and invokeAll',
      ],
      answer: 0,
      explanation: 'Submitting first lets the three calls run in parallel, so the total is about 300 ms. The other options run them one by one (about 900 ms).',
      whyWrong: ['', 'get() right after each submit waits before starting the next call.', 'This is fully sequential.', 'One thread can only run one task at a time, so it is still sequential.'],
    },
  ],
  keyDefinitions: [
    { term: 'Callable<V>', meaning: 'Task with V call() throws Exception: returns a value and may throw checked exceptions.' },
    { term: 'Future<V>', meaning: 'Handle to the result of an asynchronous task: get, get(timeout), isDone, cancel, isCancelled.' },
    { term: 'FutureTask', meaning: 'The standard Future implementation; it is also a Runnable, so a Thread or executor can run it.' },
    { term: 'ExecutionException', meaning: 'Checked exception thrown by get() when the task failed; getCause() is the original exception.' },
    { term: 'TimeoutException', meaning: 'Thrown by get(timeout, unit) when the result is not ready in time.' },
    { term: 'CompletableFuture', meaning: 'Java 8 Future that supports chaining, combining, error handling and manual completion.' },
    { term: 'invokeAll / invokeAny', meaning: 'Run a collection of Callables and wait for all of them, or for the first successful one.' },
  ],
  importantNotes: [
    'Exceptions inside a submitted task are stored in the Future. If you never call get(), you never see them.',
    'get() with no timeout can block forever. In server code, prefer get(timeout, unit) or orTimeout.',
    'cancel(true) only interrupts the thread; the task must respond to interruption to actually stop.',
    'invokeAll returns Futures in the same order as the input list, so results can be read in a fixed order.',
    'supplyAsync without an executor uses ForkJoinPool.commonPool(); pass your own executor for blocking I/O.',
    'Spring @Async methods should return void or CompletableFuture<T>; use CompletableFuture.completedFuture(value) to return a result.',
  ],
  quickRevision: [
    'Runnable: void run(), no checked exceptions. Callable<V>: V call() throws Exception.',
    'submit() returns Future at once; get() blocks; get(t, unit) throws TimeoutException.',
    'Task failure → get() throws ExecutionException → getCause() = real exception.',
    'cancel(true) → interrupt; later get() → CancellationException.',
    'invokeAll waits for all (ordered); invokeAny returns first success and cancels the rest.',
    'CompletableFuture: supplyAsync → thenApply / thenCombine → exceptionally → join().',
  ],
}
