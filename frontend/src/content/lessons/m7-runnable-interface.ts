import type { Lesson } from '../types'

export const runnableInterface: Lesson = {
  slug: 'm7-runnable-interface',
  javaVersion: 'Java 1.0+ (lambda form: Java 8)',
  readMinutes: 19,
  kidExplanation:
    'Think of a recipe card that says "make a sandwich". The card is not a person; it is just the job written down. You can give the same card to your brother, to your sister, or to the school cook, and each of them can follow it. In Java, a Runnable is that recipe card: it describes a job. A Thread is the person who does the job. Keeping the job (card) separate from the worker (person) means any worker can pick it up.',
  simplerExplanation:
    'Runnable = "what to do". Thread = "who does it". You write the "what" once and hand it to any "who". Another example: a homework sheet. The teacher prints one sheet (Runnable) and gives copies to many students (threads). If the teacher instead had to create a special student for every sheet (extending Thread), it would be silly and wasteful. And if all students write on the SAME sheet at the same time, they must be careful not to scribble over each other\'s answers.',
  definition:
    'java.lang.Runnable is a functional interface with a single method, public void run(). It represents a task that can be executed by a thread. You implement it in a class or write it as a lambda, then pass it to new Thread(runnable), a Thread builder, or an Executor. Runnable\'s run() returns nothing and cannot throw checked exceptions; for tasks that must return a result or throw, Java provides Callable.',
  why: [
    'Java allows only single inheritance of classes. Implementing Runnable leaves your class free to extend another class, which extending Thread would not.',
    'Separation of concerns: the task (what to do) is kept apart from the execution mechanism (a new thread, a thread pool, a virtual thread, or just a direct call in a test).',
    'Reuse with executors: ExecutorService, Spring\'s TaskExecutor and CompletableFuture.runAsync all accept a Runnable, so the same task runs on pooled threads without creating a Thread per task.',
    'Lambdas: since Runnable is a functional interface, a task can be one line: () -> sendEmail(order).',
    'One task object can be shared by many threads when they should work on the same data (with proper thread safety).',
  ],
  realWorld: {
    title: 'Delivery orders and delivery partners',
    text: 'A food-delivery app writes each order as a job ticket: pick up from restaurant X, drop at address Y (a Runnable). The ticket does not care who delivers it. The dispatch system (an executor) hands tickets to whichever delivery partner (thread) is free. Partners are reused for many tickets, and new tickets never require hiring a new partner. That is exactly why Java code prefers Runnable tasks plus a pool of threads over a new Thread subclass for every job.',
  },
  internal: [
    'Runnable is declared as @FunctionalInterface public interface Runnable { void run(); }. One abstract method means a lambda or method reference can implement it.',
    'Thread itself implements Runnable. When you write new Thread(task), the Thread stores task as its target; Thread\'s own run() simply calls target.run() if a target was given.',
    'When start() is called, the new thread executes Thread.run(), which delegates to your Runnable. So the code inside your run() executes on the new thread.',
    'Calling task.run() directly is just a method call on the current thread, exactly like calling run() on a Thread.',
    'Sharing: if several Thread objects are created with the same Runnable instance, they all execute the same object\'s run(), so they share its fields. Fields then need thread-safe handling (AtomicInteger, synchronized, locks); local variables inside run() stay private to each thread.',
    'Executors: ExecutorService.execute(Runnable) runs a task with no feedback; submit(Runnable) returns a Future<?> whose get() returns null on success or throws ExecutionException if the task failed.',
    'Limitations: run() returns void, so results must be passed back through shared state, and run() cannot declare checked exceptions, so code like Thread.sleep() must be wrapped in try/catch inside the lambda. Callable<V> with V call() throws Exception solves both (see the Callable and Future lesson).',
  ],
  syntax: {
    code: `// 1. A named class
class EmailTask implements Runnable {
    @Override
    public void run() {
        // task code
    }
}
new Thread(new EmailTask(), "email-1").start();

// 2. A lambda (Java 8+)
Runnable task = () -> System.out.println("working");
new Thread(task).start();

// 3. A method reference
Runnable cleanup = cache::clear;

// 4. Hand the same task to an executor or a virtual thread
executor.execute(task);
Thread.ofVirtual().start(task);`,
    note: 'Runnable describes the work; something else (Thread, Executor) decides where and when it runs.',
  },
  example: {
    title: 'One Runnable shared by two threads, reused by a pool, and written as a lambda',
    code: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class RunnableDemo {

    static class TicketCounter implements Runnable {
        private final AtomicInteger sold = new AtomicInteger();
        private final int perRun;

        TicketCounter(int perRun) {
            this.perRun = perRun;
        }

        @Override
        public void run() {
            for (int i = 0; i < perRun; i++) {
                sold.incrementAndGet();
            }
        }

        int sold() {
            return sold.get();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        TicketCounter counter = new TicketCounter(1000);
        Thread t1 = new Thread(counter, "counter-1");
        Thread t2 = new Thread(counter, "counter-2");
        t1.start();
        t2.start();
        t1.join();
        t2.join();
        System.out.println("Sold by two threads: " + counter.sold());

        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            pool.submit(counter);
            pool.submit(counter);
        }
        System.out.println("After pool reuse   : " + counter.sold());

        Runnable greet = () -> System.out.println("Hello from " + Thread.currentThread().getName());
        Thread t3 = new Thread(greet, "greeter");
        t3.start();
        t3.join();
        greet.run();
    }
}`,
    output: `Sold by two threads: 2000
After pool reuse   : 4000
Hello from greeter
Hello from main`,
    lineByLine: [
      { lines: '7', text: 'TicketCounter implements Runnable. It is a plain task class; it could still extend another class if needed.' },
      { lines: '8', text: 'The shared counter is an AtomicInteger, because two threads will update the same field at the same time. With a plain int and sold++, updates would be lost (the result would often be less than 2000).' },
      { lines: '9-13', text: 'perRun is final and set once in the constructor, so reading it from many threads is safe.' },
      { lines: '15-20', text: 'run() holds the task. The loop variable i is a local variable, so each thread has its own copy on its own stack.' },
      { lines: '22-24', text: 'A getter that reads the current atomic value.' },
      { lines: '28', text: 'Only ONE TicketCounter object is created.' },
      { lines: '29-30', text: 'Two Thread objects get the same Runnable. Both will execute run() on the same object, sharing sold.' },
      { lines: '31-34', text: 'Start both, then wait for both. Main prints only after the joins, so the output is fixed.' },
      { lines: '35', text: 'Each thread added 1000, and atomic increments never lose updates: 2000.' },
      { lines: '37-40', text: 'The same task is reused by a thread pool, without creating Thread objects ourselves. Since Java 19, ExecutorService is AutoCloseable: closing it waits for submitted tasks to finish.' },
      { lines: '41', text: 'Two more runs of 1000 each: 4000.' },
      { lines: '43', text: 'A Runnable written as a lambda. It prints the name of whichever thread runs it.' },
      { lines: '44-46', text: 'Run it on a new thread named greeter and wait for it, so its line is printed before the next one.' },
      { lines: '47', text: 'Calling run() directly runs the same task on the main thread, with no new thread.' },
    ],
  },
  execution: [
    'main creates one TicketCounter with perRun = 1000.',
    't1 and t2 are created with that same Runnable and started. Both execute counter.run() at the same time, each incrementing the shared AtomicInteger 1000 times.',
    'main joins both threads, then prints 2000.',
    'A fixed pool of 2 threads runs the same task twice. The try-with-resources close() waits for both tasks; the count is now 4000 and main prints it.',
    'The greet lambda runs on the greeter thread, which prints "Hello from greeter". main waits with join().',
    'greet.run() executes on main and prints "Hello from main". No non-daemon threads remain, so the program ends.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Task vs runner, and Runnable vs extending Thread',
    ascii: `            ONE task object (heap)
          ┌───────────────────────────┐
          │ TicketCounter (Runnable)  │
          │   sold = AtomicInteger    │◀── shared by everyone running it
          │   run() { loop ... }      │
          └───────────▲───────────────┘
        ┌─────────────┼───────────────┬─────────────────┐
        │             │               │                 │
   Thread counter-1  Thread counter-2  pool-1-thread-1  pool-1-thread-2
   (own stack, own i) (own stack, own i)  (reused worker threads)

 ┌──────────────────────┬──────────────────────────┬───────────────────────────┐
 │                      │ implements Runnable      │ extends Thread            │
 ├──────────────────────┼──────────────────────────┼───────────────────────────┤
 │ Can extend another   │ Yes                      │ No (single inheritance)   │
 │ class?               │                          │                           │
 │ Task vs runner       │ Separated                │ Mixed in one object       │
 │ Works with executors │ Yes, directly            │ Only as a Runnable (waste)│
 │ Lambda possible?     │ Yes                      │ No                        │
 │ Share one task       │ Easy: pass same object   │ Need a separate shared obj│
 │ Thread control       │ Via the Thread you wrap  │ Methods inherited directly│
 │ Returns a value?     │ No (use Callable)        │ No                        │
 └──────────────────────┴──────────────────────────┴───────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Calling task.run() and thinking it runs in the background.', fix: 'A Runnable does nothing by itself. Pass it to new Thread(task).start(), an Executor, or Thread.ofVirtual().start(task).' },
    { mistake: 'Sharing one Runnable between threads while it updates a plain int field.', fix: 'All threads mutate the same object. Use AtomicInteger, synchronized or a Lock, or give each thread its own Runnable instance.' },
    { mistake: 'Writing Thread.sleep(100) inside a Runnable lambda without try/catch.', fix: 'run() cannot throw checked exceptions, so it does not compile. Catch InterruptedException (and restore the flag), or use a Callable.' },
    { mistake: 'Returning a result from a Runnable via a static field and reading it immediately.', fix: 'Use a Callable with Future.get(), or at least join()/a latch before reading, so the result is ready and visible.' },
    { mistake: 'Extending Thread just to put code in run().', fix: 'Implement Runnable (or use a lambda). Extend Thread only if you really change thread behaviour, which is rare.' },
    { mistake: 'Assuming exceptions thrown in a Runnable submitted with submit() are printed.', fix: 'submit() captures the exception in the Future; it surfaces only when you call get(). With execute() it goes to the thread\'s uncaught exception handler instead.' },
  ],
  realTimeUsage: [
    'Spring\'s TaskExecutor (e.g. ThreadPoolTaskExecutor) extends java.util.concurrent.Executor; its execute(Runnable) method runs tasks on a managed pool.',
    'Spring\'s TaskScheduler schedules Runnable tasks: scheduler.scheduleAtFixedRate(runnable, Duration.ofMinutes(5)). @Scheduled methods are wrapped into Runnables internally.',
    'CompletableFuture.runAsync(() -> auditService.log(event), executor) runs fire-and-forget Runnable work, e.g. audit logging or sending notifications after an order is saved.',
    'Runtime.getRuntime().addShutdownHook(new Thread(runnable)) runs cleanup when the JVM shuts down; Spring Boot registers such a hook to close the application context.',
    'Spring Security\'s DelegatingSecurityContextRunnable and similar wrappers decorate a Runnable so it carries context (security, MDC logging) onto another thread.',
  ],
  interview: [
    {
      q: 'Why is implementing Runnable preferred over extending Thread?',
      a: 'Java supports single inheritance, so extending Thread uses up your only superclass. Runnable separates the task from the thread that runs it, so the same task can run on a new Thread, a thread pool, a virtual thread or directly in a unit test. Executors accept Runnable, so tasks can be reused without creating a thread per task, and Runnable can be written as a lambda. Extending Thread is only justified when you actually customise thread behaviour.',
      followUps: ['Does Thread implement Runnable?', 'Can you pass a Thread object to another Thread\'s constructor?', 'How do executors reuse threads?'],
    },
    {
      q: 'What happens when two threads are created with the same Runnable instance?',
      a: 'Both threads execute run() on the same object, so they share its instance fields. Local variables in run() are still per-thread. Any mutable shared field must be made thread-safe (AtomicInteger, synchronized, locks, concurrent collections), otherwise race conditions cause lost updates. If threads should not share state, give each its own Runnable instance.',
      followUps: ['Why is count++ not atomic?', 'When would sharing a Runnable be useful?'],
    },
    {
      q: 'What are the limitations of Runnable, and what do you use instead?',
      a: 'run() returns void and cannot throw checked exceptions. To get a result or propagate a checked exception, use Callable<V>, whose call() returns V and throws Exception. Submit it to an ExecutorService and read the result with Future.get(), which wraps task failures in ExecutionException. CompletableFuture.supplyAsync is the functional alternative.',
      followUps: ['What does submit(Runnable) return?', 'Difference between execute() and submit()?'],
    },
    {
      q: 'Is Runnable a functional interface? How does that help?',
      a: 'Yes. It has exactly one abstract method, run(), and is annotated @FunctionalInterface. So you can write tasks as lambdas or method references, e.g. new Thread(() -> process(order)).start() or executor.execute(cache::refresh), instead of anonymous inner classes.',
      followUps: ['Which other functional interface looks like Runnable but returns a value?', 'Can a lambda Runnable access local variables?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method does the Runnable interface declare?',
      options: ['public void start()', 'public Object call()', 'public void run()', 'public void execute()'], answer: 2,
      explanation: 'Runnable has a single abstract method: void run().',
      whyWrong: ['start() belongs to Thread.', 'call() belongs to Callable and returns a value.', '', 'execute() belongs to Executor.'],
    },
    {
      difficulty: 'BASIC', question: 'Why can a Runnable be written as a lambda?',
      options: ['It is a functional interface with one abstract method', 'Thread is final', 'It extends Thread', 'All interfaces can be lambdas'], answer: 0,
      explanation: 'A lambda can implement any interface with exactly one abstract method.',
      whyWrong: ['', 'Thread is not final, and that has nothing to do with lambdas.', 'Runnable is an interface; Thread implements it, not the other way round.', 'Only functional interfaces (one abstract method) can be lambda targets.'],
    },
    {
      difficulty: 'BASIC', question: 'Given Runnable r = () -> work(); which line runs r on a NEW thread?',
      options: ['r.run();', 'r.start();', 'Thread.run(r);', 'new Thread(r).start();'], answer: 3,
      explanation: 'Wrap the task in a Thread and call start().',
      whyWrong: ['That runs work() on the current thread.', 'Runnable has no start() method: compile error.', 'There is no static Thread.run(Runnable).', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed (run in main)?',
      code: `Runnable r = () -> System.out.print(Thread.currentThread().getName() + " ");
Thread t = new Thread(r, "T1");
t.start();
t.join();
r.run();`,
      options: ['main T1', 'T1 main', 'T1 T1', 'main main'], answer: 1,
      explanation: 'The new thread T1 runs r first; join() makes main wait. Then r.run() executes on main.',
      whyWrong: ['join() guarantees T1 prints first.', '', 'r.run() runs on main, not T1.', 't.start() runs r on T1.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `Runnable r = () -> {
    Thread.sleep(100);
};`,
      options: ['Compiles and sleeps when run', 'Compiles, but throws at runtime', 'Compilation error: unreported InterruptedException', 'Compiles only inside main() declared throws Exception'], answer: 2,
      explanation: 'run() declares no checked exceptions, so the lambda body cannot throw InterruptedException. Catch it inside, or use a Callable.',
      whyWrong: ['It does not compile.', 'The problem is detected at compile time.', '', 'The enclosing method\'s throws clause does not apply to the lambda body.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Class Report already extends BaseJob. How can Report\'s work run on a separate thread?',
      options: ['Make Report implement Runnable', 'Make Report also extend Thread', 'It is impossible', 'Mark Report as static'], answer: 0,
      explanation: 'A class can extend one class and implement any number of interfaces, so implementing Runnable works.',
      whyWrong: ['', 'Java does not allow extending two classes.', 'Implementing Runnable solves it.', 'Top-level classes cannot be static, and static has nothing to do with threads.'],
    },
    {
      difficulty: 'ADVANCED', question: 'One Runnable with a plain int field count does count++ 1000 times in run(). Two threads run the SAME instance and are joined. What does count hold?',
      options: ['Always 2000', 'Always 1000', 'Always 0, each thread has its own copy', 'Any value up to 2000; 2000 is not guaranteed'], answer: 3,
      explanation: 'Both threads share the same field and count++ is a non-atomic read-modify-write, so increments can be lost. Use AtomicInteger or synchronization for a guaranteed 2000.',
      whyWrong: ['Lost updates make 2000 unreliable.', 'Both threads do increment the field; there is no rule that limits it to 1000.', 'Fields are shared; only local variables are per-thread.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Runnable r = new Thread(() -> System.out.println("X"));
r.run();`,
      options: ['Compilation error: Thread is not a Runnable', 'X', 'Nothing, the thread was never started', 'IllegalThreadStateException'], answer: 1,
      explanation: 'Thread implements Runnable, so the assignment compiles. Thread.run() calls its target, printing X on the current thread (no new thread is started).',
      whyWrong: ['Thread implements Runnable.', '', 'run() is called directly, and it delegates to the lambda.', 'Only a second start() throws that.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A background task must compute a total and give it back, possibly failing with a checked exception. What should you use?',
      options: ['A Runnable that writes to a static field', 'A daemon Thread subclass', 'A Callable submitted to an ExecutorService, read with Future.get()', 'Runnable with throws Exception added to run()'], answer: 2,
      explanation: 'Callable.call() returns a value and can throw checked exceptions; Future.get() delivers the result or an ExecutionException.',
      whyWrong: ['Static fields need extra synchronization and give no error propagation.', 'Daemon status does not help return values.', '', 'An override cannot add checked exceptions that Runnable.run() does not declare.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What type does Spring\'s TaskExecutor.execute(...) accept?',
      options: ['Callable', 'Runnable', 'Thread', 'Supplier'], answer: 1,
      explanation: 'TaskExecutor extends java.util.concurrent.Executor, whose single method is execute(Runnable).',
      whyWrong: ['Callables go to submit() on an ExecutorService / AsyncTaskExecutor.', '', 'You pass the task, not a Thread; the executor owns its threads.', 'Supplier is used with CompletableFuture.supplyAsync, not TaskExecutor.execute.'],
    },
  ],
  keyDefinitions: [
    { term: 'Runnable', meaning: 'Functional interface with void run(): a task with no result and no checked exceptions.' },
    { term: 'Task', meaning: 'A unit of work, separate from the thread that executes it.' },
    { term: 'Target', meaning: 'The Runnable stored inside a Thread; Thread.run() calls target.run().' },
    { term: 'Executor', meaning: 'An object that runs Runnable tasks, usually on pooled threads.' },
    { term: 'Callable', meaning: 'Task interface whose call() returns a value and may throw checked exceptions.' },
  ],
  importantNotes: [
    'Runnable = what to do; Thread = who does it.',
    'Prefer implementing Runnable (or a lambda) over extending Thread.',
    'Thread implements Runnable.',
    'Same Runnable on many threads → shared fields → make them thread-safe.',
    'run() returns void and cannot throw checked exceptions → use Callable for results.',
  ],
  quickRevision: [
    'class Task implements Runnable { public void run() { ... } }',
    'new Thread(task, "name").start();  or  executor.execute(task);',
    'Lambda: Runnable r = () -> doWork();',
    'Shared instance = shared state; local variables stay per thread.',
    'Need a result? Callable + Future.',
  ],
}
