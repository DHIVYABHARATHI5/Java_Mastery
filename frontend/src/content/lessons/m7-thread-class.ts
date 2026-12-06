import type { Lesson } from '../types'

export const threadClass: Lesson = {
  slug: 'm7-thread-class',
  javaVersion: 'Java 1.0+ (builders: Java 21)',
  readMinutes: 21,
  kidExplanation:
    'Imagine a toy robot. The robot has a remote control with buttons: "start", "sleep for a while", "what is your name?", "stop what you are doing, please". In Java, the Thread class is that robot plus its remote control. You teach the robot a job by writing its run() method. You press start() and the robot walks off and does the job by itself, while you keep doing your own things. If you just read the job card aloud yourself (calling run()), the robot never moves: you did the job yourself!',
  simplerExplanation:
    'Thread is a worker you can hire in Java. You write what the worker should do in run(). Pressing start() sends the worker off to do it alone. Calling run() yourself is like reading the worker\'s to-do list and doing it with your own hands: no extra worker is involved. Another example: a delivery boy. Giving him the parcel and saying "go" (start) means he travels while you stay in the shop. Walking to the customer yourself with the parcel (run) means you left the shop and nobody else helped.',
  definition:
    'java.lang.Thread is the class that represents a thread of execution in Java. You can create a thread by extending Thread and overriding run(), or by passing a Runnable to a Thread constructor or builder. Calling start() makes the JVM create a new thread and invoke run() on it. Thread also provides methods to name, pause, wait for, interrupt and configure threads (daemon status, priority), and since Java 21 the Thread.ofPlatform() and Thread.ofVirtual() builders.',
  why: [
    'It is the base of all Java concurrency: executors, CompletableFuture, Tomcat and Spring task executors all end up running code on Thread objects.',
    'Its methods (sleep, join, interrupt, currentThread) are used everywhere, even when you never extend Thread yourself.',
    'Understanding start() vs run() avoids the classic bug of code that "looks multithreaded" but runs on one thread.',
    'Correct interrupt handling is how you build cancellable tasks and clean shutdown (e.g. ExecutorService.shutdownNow() relies on it).',
  ],
  realWorld: {
    title: 'A courier company',
    text: 'Each courier (Thread) has a name badge (setName/getName), a delivery route (run()), and can be sent out (start()). The dispatcher can wait for a courier to come back (join()), or radio them to abandon the route (interrupt()), and a polite courier checks the radio and returns. Some staff are part-time helpers who simply go home when the last full-time courier leaves (daemon threads). The dispatcher can say "this one is urgent" (priority), but traffic (the OS scheduler) decides who actually arrives first.',
  },
  internal: [
    'Two ways to define the work: subclass Thread and override run(), or pass a Runnable (preferred, see the Runnable interface lesson). Thread itself implements Runnable; its default run() calls the Runnable target if one was given.',
    'start() is a native-backed method: for a platform thread it asks the OS to create a thread with a new stack, marks the Thread as started, and the new thread then calls run(). start() returns immediately to the caller.',
    'run() is a normal public method. Calling it directly runs the code on the current thread, with no new stack and no concurrency.',
    'Thread.currentThread() is static and returns the Thread object executing the current line. Thread.sleep(ms) and Thread.interrupted() are also static and always affect the current thread, even if you call them through another thread\'s reference.',
    'Names: threads get default names such as Thread-0, Thread-1. Use the Thread(Runnable, String) constructor, super(name) or setName() so logs and thread dumps are readable.',
    'join() waits until the target thread terminates; join(ms) waits at most that long. Everything the finished thread wrote is visible to the joining thread afterwards.',
    'Interruption is cooperative: t.interrupt() sets t\'s interrupt flag. If t is in sleep(), wait() or join(), that method throws InterruptedException and clears the flag. Code that cannot rethrow should call Thread.currentThread().interrupt() to restore it, so callers and executors can still see the request.',
    'isInterrupted() reads the flag without changing it; the static Thread.interrupted() reads AND clears the current thread\'s flag.',
    'setDaemon(true) must be called before start() (afterwards it throws IllegalThreadStateException if the thread is alive). Daemon threads are abandoned when the last non-daemon thread ends, so they must not do work that has to finish, such as writing a file.',
    'Priority (1 to 10, default inherited from the creating thread, usually 5) is only a hint to the OS scheduler. Many platforms ignore it; never rely on it for correctness.',
    'Java 21 builders: Thread.ofPlatform().name("p-", 0).daemon(false).start(r) and Thread.ofVirtual().name("v-1").start(r). unstarted(r) creates without starting. Virtual threads are always daemon threads and have a fixed priority of NORM_PRIORITY.',
    'Thread.stop(), suspend() and resume() were deprecated because they are unsafe; stop() now throws UnsupportedOperationException (Java 20+) and suspend()/resume() were removed in Java 23. Use interruption instead.',
  ],
  syntax: {
    code: `class Worker extends Thread {
    Worker(String name) { super(name); }

    @Override
    public void run() {
        // work done on the new thread
    }
}

Worker w = new Worker("worker-1");
w.start();                         // new thread calls run()
w.join();                          // wait for it

Thread.currentThread().getName();  // name of the running thread
Thread.sleep(200);                 // pause current thread
w.interrupt();                     // ask w to stop
w.setDaemon(true);                 // before start() only
Thread v = Thread.ofVirtual().name("v-1").start(() -> { });`,
    note: 'Override run(), call start(). sleep(), currentThread() and interrupted() are static and act on the current thread.',
  },
  example: {
    title: 'start() vs run(), interrupt handling, daemon, priority and Java 21 builders',
    code: `public class ThreadClassDemo {

    static class Downloader extends Thread {
        private final String file;
        private String result;

        Downloader(String name, String file) {
            super(name);
            this.file = file;
        }

        @Override
        public void run() {
            result = file + " handled by " + Thread.currentThread().getName();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread.currentThread().setName("main-thread");

        Downloader d1 = new Downloader("dl-1", "report.pdf");
        d1.run();
        System.out.println("run()   -> " + d1.result);

        Downloader d2 = new Downloader("dl-2", "photo.png");
        d2.start();
        d2.join();
        System.out.println("start() -> " + d2.result);

        boolean[] flagRestored = new boolean[1];
        Thread sleeper = new Thread(() -> {
            try {
                Thread.sleep(5_000);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                flagRestored[0] = Thread.currentThread().isInterrupted();
            }
        }, "sleeper");
        sleeper.start();
        sleeper.interrupt();
        sleeper.join();
        System.out.println("sleeper interrupted, flag restored = " + flagRestored[0]);

        Thread helper = new Thread(() -> { }, "helper");
        helper.setDaemon(true);
        System.out.println("helper daemon = " + helper.isDaemon()
                + ", priority = " + helper.getPriority());

        Thread v = Thread.ofVirtual().name("v-1").unstarted(() -> { });
        Thread p = Thread.ofPlatform().name("p-1").unstarted(() -> { });
        System.out.println(v.getName() + " virtual = " + v.isVirtual() + ", daemon = " + v.isDaemon());
        System.out.println(p.getName() + " virtual = " + p.isVirtual() + ", daemon = " + p.isDaemon());
    }
}`,
    output: `run()   -> report.pdf handled by main-thread
start() -> photo.png handled by dl-2
sleeper interrupted, flag restored = true
helper daemon = true, priority = 5
v-1 virtual = true, daemon = true
p-1 virtual = false, daemon = false`,
    lineByLine: [
      { lines: '3', text: 'Downloader extends Thread, so every Downloader object IS a thread.' },
      { lines: '7-10', text: 'super(name) passes the thread name to Thread\'s constructor. The file name is the task\'s data.' },
      { lines: '12-15', text: 'run() holds the work. It records which thread actually executed it, using Thread.currentThread().getName().' },
      { lines: '19', text: 'Renames the current (main) thread to "main-thread" so the output proves which thread ran what.' },
      { lines: '21-23', text: 'd1.run() is a plain method call: the code runs on main-thread, not on dl-1. No new thread is created.' },
      { lines: '25-28', text: 'd2.start() creates a real new thread named dl-2, which calls run(). join() waits for it and makes its result visible to main.' },
      { lines: '30', text: 'A one-element array lets the lambda report a value back to main (the reference is effectively final).' },
      { lines: '31-38', text: 'The sleeper would sleep for 5 seconds. When interrupted, sleep() throws InterruptedException and clears the flag; the catch restores it with interrupt() and records that the flag is set again.' },
      { lines: '39-41', text: 'Start, interrupt immediately, then join. Even if the interrupt arrives before sleep() begins, sleep() throws at once because the flag is already set.' },
      { lines: '42', text: 'Prints the recorded value: true, the flag was restored.' },
      { lines: '44-47', text: 'setDaemon(true) before start(). The priority is inherited from the creating thread: main\'s normal priority 5.' },
      { lines: '49-50', text: 'Java 21 builders. unstarted() creates the thread without running it. ofVirtual() makes a virtual thread, ofPlatform() a classic OS-backed one.' },
      { lines: '51-52', text: 'Virtual threads are always daemon. The platform thread inherits non-daemon status from main.' },
    ],
  },
  execution: [
    'main renames itself to main-thread.',
    'd1.run() executes Downloader.run() on main-thread; result is "report.pdf handled by main-thread". Main prints it.',
    'd2.start() asks the JVM for a new thread dl-2. dl-2 runs run() and stores "photo.png handled by dl-2". main waits in join(), then prints it.',
    'The sleeper starts and calls sleep(5000). Main calls sleeper.interrupt(): sleep() throws InterruptedException, the flag is cleared, the catch restores it and stores true. Main joins and prints the result. The program does not wait 5 seconds.',
    'The helper thread is configured as daemon (never started). Main prints daemon = true and the inherited priority 5.',
    'Two unstarted threads are built with the Java 21 builders; main prints their kind and daemon status. No non-daemon threads remain, so the JVM exits.',
  ],
  animation: 'threads',
  diagram: {
    title: 'run() vs start()',
    ascii: `  d1.run()  (plain method call)          d2.start()  (new thread)

  main-thread stack                       main-thread stack     dl-2 stack
  ┌──────────────────┐                    ┌────────────────┐    ┌──────────────┐
  │ Downloader.run() │ ◀─ runs here       │ main()         │    │ run()        │
  │ main()           │                    │  start() ──────┼───▶│ (new stack)  │
  └──────────────────┘                    │  join() waits  │    └──────────────┘
  one thread, no concurrency              └────────────────┘    runs in parallel

  Interrupt handshake
  main: sleeper.interrupt() ──▶ flag = true
  sleeper: Thread.sleep() ──▶ throws InterruptedException, flag = false
  sleeper: catch { Thread.currentThread().interrupt(); }  ──▶ flag = true again

  Thread kinds (Java 21)
  Thread.ofPlatform() ─▶ 1:1 OS thread   (daemon: inherited)
  Thread.ofVirtual()  ─▶ JVM-scheduled   (always daemon, priority fixed at 5)`,
  },
  mistakes: [
    { mistake: 'Calling run() instead of start().', fix: 'run() executes on the current thread. Call start() to get a new thread; Thread.currentThread().getName() inside run() tells you which one you are on.' },
    { mistake: 'Writing catch (InterruptedException e) { } and moving on.', fix: 'That swallows the cancellation request. Either rethrow it, or restore the flag with Thread.currentThread().interrupt() and exit the task quickly.' },
    { mistake: 'Calling otherThread.sleep(1000) to pause another thread.', fix: 'sleep() is static: it always pauses the current thread. There is no safe way to pause another thread; signal it instead (interrupt, flags, queues).' },
    { mistake: 'Calling setDaemon(true) after start().', fix: 'Configure daemon status before start(); on a live thread it throws IllegalThreadStateException.' },
    { mistake: 'Using setPriority(10) to make a thread "go first".', fix: 'Priority is only a hint and often ignored. Use proper coordination (join, latches, queues) to control ordering.' },
    { mistake: 'Using Thread.stop() to kill a thread.', fix: 'stop() is unsafe and throws UnsupportedOperationException since Java 20. Interrupt the thread and let it finish cleanly.' },
    { mistake: 'Doing important writes in a daemon thread.', fix: 'Daemon threads are dropped when the JVM exits, without running finally blocks. Use a non-daemon thread or an executor that you shut down properly.' },
  ],
  realTimeUsage: [
    'Thread names appear in every log line in Spring Boot (the [http-nio-8080-exec-3] or [task-1] part of the default Logback pattern), which is why naming threads matters for debugging.',
    'ThreadPoolTaskExecutor.setThreadNamePrefix("email-") in Spring gives @Async worker threads meaningful names.',
    'ExecutorService.shutdownNow() and Spring\'s graceful shutdown interrupt worker threads; tasks that restore and honour the interrupt flag stop cleanly, tasks that swallow it keep running.',
    'Libraries and the JVM use daemon threads for background housekeeping, e.g. timer and cleaner threads, so they never prevent the application from exiting.',
    'Thread.ofVirtual() and Executors.newVirtualThreadPerTaskExecutor() (Java 21) are used for high-concurrency blocking work; Spring Boot 3.2+ configures them for you when spring.threads.virtual.enabled=true.',
  ],
  interview: [
    {
      q: 'What is the difference between start() and run()?',
      a: 'start() creates a new thread of execution and the JVM then calls run() on that new thread; it can be called only once per Thread object. run() is an ordinary method: calling it directly executes the code on the current thread with no new thread and no concurrency, and it can be called any number of times.',
      followUps: ['What happens if you override start()?', 'What does Thread\'s default run() do?', 'What if you call start() twice?'],
    },
    {
      q: 'How do you correctly stop a thread in Java?',
      a: 'Use cooperative cancellation. Call thread.interrupt() (or Future.cancel(true) / executor.shutdownNow()), and in the task check Thread.currentThread().isInterrupted() in loops and handle InterruptedException from blocking calls by cleaning up and exiting. If you catch InterruptedException and cannot rethrow it, restore the flag with Thread.currentThread().interrupt(). Thread.stop() is unsafe and no longer works.',
      followUps: ['Why is Thread.stop() unsafe?', 'Can interrupt() stop a thread blocked on a synchronized lock?', 'What is a volatile running flag?'],
    },
    {
      q: 'What is a daemon thread?',
      a: 'A background service thread that does not keep the JVM alive. When the last non-daemon thread finishes, the JVM exits and abandons daemon threads without running their finally blocks. You set it with setDaemon(true) before start(). Threads inherit daemon status from their creator; virtual threads are always daemon.',
      followUps: ['Is the main thread a daemon?', 'Give examples of daemon threads in the JVM.'],
    },
    {
      q: 'What is the difference between isInterrupted() and Thread.interrupted()?',
      a: 'isInterrupted() is an instance method that returns the target thread\'s interrupt flag without changing it. Thread.interrupted() is static, checks the current thread\'s flag and clears it. So calling Thread.interrupted() twice after one interrupt returns true and then false.',
      followUps: ['Why does InterruptedException clear the flag?', 'When would you use Thread.interrupted()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method makes the JVM create a new thread and run its code there?',
      options: ['run()', 'execute()', 'begin()', 'start()'], answer: 3,
      explanation: 'start() creates the new thread, which then calls run().',
      whyWrong: ['run() runs on the current thread.', 'Thread has no execute() method (that belongs to Executor).', 'There is no begin() method.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed when this runs in main()?',
      code: `Thread t = new Thread(
    () -> System.out.println(Thread.currentThread().getName()), "worker");
t.run();`,
      options: ['main', 'worker', 'Thread-0', 'Nothing'], answer: 0,
      explanation: 't.run() is a normal method call, so the lambda executes on the main thread.',
      whyWrong: ['', 'worker would print only if t.start() were called.', 'The thread was named worker, and it is not even used.', 'run() executes the lambda, so a name is printed.'],
    },
    {
      difficulty: 'BASIC', question: 'Which thread sleeps for one second?',
      code: `Thread t = new Thread(() -> { });
t.start();
t.sleep(1000);   // called in main()`,
      options: ['t', 'Both threads', 'The main thread', 'It does not compile'], answer: 2,
      explanation: 'sleep() is static and always pauses the current thread. Calling it through t is misleading but compiles (IDEs and javac -Xlint:static warn about it).',
      whyWrong: ['The reference t is ignored for a static call.', 'Only the calling thread sleeps.', '', 'Calling a static method through an instance compiles.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens to a thread\'s interrupt flag when Thread.sleep() throws InterruptedException?',
      options: ['It stays true', 'It is cleared (false)', 'The thread terminates immediately', 'It is set to true for all threads'], answer: 1,
      explanation: 'Throwing InterruptedException clears the flag. That is why catch blocks should restore it with Thread.currentThread().interrupt().',
      whyWrong: ['The flag is reset when the exception is thrown.', '', 'The exception can be caught; the thread continues.', 'Interrupt flags are per thread.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'When must setDaemon(true) be called?',
      options: ['Before start()', 'Inside run()', 'After start(), at any time', 'After join()'], answer: 0,
      explanation: 'Daemon status must be set before the thread starts; on a live thread setDaemon throws IllegalThreadStateException.',
      whyWrong: ['', 'Inside run() the thread is already alive.', 'A live thread throws IllegalThreadStateException.', 'After join() the thread is finished, so setting it is pointless.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does t.setPriority(Thread.MAX_PRIORITY) guarantee?',
      options: ['t always runs before lower-priority threads', 't gets a whole CPU core', 'Nothing: it is only a hint to the scheduler', 't can never be interrupted'], answer: 2,
      explanation: 'Thread priority is a hint; the OS may ignore it. Correctness must never depend on priority.',
      whyWrong: ['No ordering is guaranteed.', 'Priority does not reserve cores.', '', 'Priority and interruption are unrelated.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Thread.currentThread().interrupt();
System.out.println(Thread.interrupted());
System.out.println(Thread.interrupted());`,
      options: ['true true', 'true false', 'false false', 'InterruptedException is thrown'], answer: 1,
      explanation: 'The static Thread.interrupted() returns the flag and clears it, so the second call sees false.',
      whyWrong: ['The first call clears the flag.', '', 'The flag was set by interrupt().', 'No blocking method is called, so nothing throws.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about Thread.ofVirtual() threads is true?',
      options: ['setDaemon(false) makes them keep the JVM alive', 'They must be created with new Thread()', 'setPriority(10) makes them run first', 'They are always daemon threads'], answer: 3,
      explanation: 'Virtual threads are always daemon; setDaemon(false) throws IllegalArgumentException, and setPriority is ignored (priority stays NORM_PRIORITY).',
      whyWrong: ['setDaemon(false) on a virtual thread throws IllegalArgumentException.', 'They are created through Thread.ofVirtual() or Executors.newVirtualThreadPerTaskExecutor(); there is no public constructor for them.', 'Their priority is fixed at 5; setPriority has no effect.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the recommended way to stop a running thread?',
      options: ['Call thread.stop()', 'Call System.gc()', 'Interrupt it and have the task check the flag / handle InterruptedException', 'Set its priority to 1'], answer: 2,
      explanation: 'Cancellation in Java is cooperative: interrupt the thread and let the task exit cleanly.',
      whyWrong: ['stop() is unsafe and throws UnsupportedOperationException since Java 20.', 'GC never stops live threads.', '', 'Low priority does not stop anything.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A task does catch (InterruptedException e) { } and keeps looping. What problem does this cause?',
      options: ['A compilation error', 'executor.shutdownNow() or Future.cancel(true) cannot stop it, because the interrupt is lost', 'The JVM exits immediately', 'The thread becomes a daemon'], answer: 1,
      explanation: 'Swallowing the exception clears the flag and ignores the cancellation request, so shutdowns hang or leak threads.',
      whyWrong: ['It compiles fine.', '', 'Nothing forces the JVM to exit.', 'Daemon status never changes after start.'],
    },
  ],
  keyDefinitions: [
    { term: 'Thread', meaning: 'java.lang class representing one thread of execution; implements Runnable.' },
    { term: 'start()', meaning: 'Creates a new thread and calls run() on it; allowed once.' },
    { term: 'run()', meaning: 'The method holding the thread\'s work; calling it directly runs on the current thread.' },
    { term: 'join()', meaning: 'Waits until the target thread terminates.' },
    { term: 'interrupt()', meaning: 'Sets a thread\'s interrupt flag and wakes it from sleep/wait/join with InterruptedException.' },
    { term: 'Daemon thread', meaning: 'Background thread that does not keep the JVM alive.' },
    { term: 'Priority', meaning: 'Value 1-10 given to the scheduler as a hint; default inherited (usually 5).' },
    { term: 'Thread.Builder', meaning: 'Java 21 API: Thread.ofPlatform() / Thread.ofVirtual() to configure and create threads.' },
  ],
  importantNotes: [
    'Override run(), call start().',
    'sleep(), currentThread() and interrupted() are static and act on the current thread.',
    'Never swallow InterruptedException: rethrow or restore with Thread.currentThread().interrupt().',
    'setDaemon() before start(). Virtual threads are always daemon.',
    'Priority is a hint, not a guarantee.',
    'stop() no longer works (Java 20+); suspend()/resume() are gone (Java 23).',
  ],
  quickRevision: [
    'Extend Thread → override run() → new MyThread().start().',
    'Name threads: new Thread(r, "name"), super(name), setName().',
    'join() waits and makes results visible.',
    'interrupt() = polite request; InterruptedException clears the flag.',
    'isInterrupted() reads; Thread.interrupted() reads and clears.',
    'Thread.ofPlatform() / Thread.ofVirtual() builders (Java 21).',
  ],
}
