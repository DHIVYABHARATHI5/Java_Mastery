import type { Lesson } from '../types'

export const threadLifecycle: Lesson = {
  slug: 'm7-thread-lifecycle',
  javaVersion: 'Java 5+ (Thread.State)',
  readMinutes: 20,
  kidExplanation:
    'Think about a runner in a school race. First the runner\'s name is written on the list but they have not run yet (NEW). The whistle blows and they start running (RUNNABLE). Halfway, the gate to the next track is closed because another runner is passing through, so they wait at the gate (BLOCKED). Sometimes the teacher says "wait until I call you" (WAITING), or "rest for exactly 2 minutes" (TIMED_WAITING). When the runner crosses the finish line, their race is over for good (TERMINATED). They cannot run the same race again; a new race needs a new entry.',
  simplerExplanation:
    'A thread\'s life is like a library book. NEW: the book is bought but not yet on the shelf. RUNNABLE: it is on the shelf and can be read. BLOCKED: someone else is reading it and you are standing in line for it. WAITING: you put your name on a hold list and wait until the librarian calls you. TIMED_WAITING: you wait, but only up to a fixed time. TERMINATED: the book is worn out and removed. Another example: a microwave. Plugged in but not started (NEW), heating (RUNNABLE), paused for 30 seconds (TIMED_WAITING), finished and beeped (TERMINATED).',
  definition:
    'The thread lifecycle is the set of states a java.lang.Thread passes through from creation to completion. Java defines exactly six states in the enum Thread.State: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED. A thread is in exactly one state at any moment, and you can read it with thread.getState().',
  why: [
    'Reading thread dumps: production issues (hangs, slow responses) are diagnosed by looking at which threads are BLOCKED or WAITING and on what.',
    'Choosing the right tool: knowing that sleep() keeps a lock but wait() releases it prevents subtle bugs.',
    'Avoiding IllegalThreadStateException: a thread can be started only once, from the NEW state.',
    'Interviews: "explain the thread lifecycle" and "difference between sleep and wait" are among the most common multithreading questions.',
  ],
  realWorld: {
    title: 'A customer at a bank branch',
    text: 'You take a token (NEW). Your token is called and you go to a counter (RUNNABLE). The only pen at the counter is being used by someone else, so you stand there until it is free (BLOCKED on a monitor). The cashier says "please wait until the manager approves" (WAITING, no time limit). Or "come back in 10 minutes" (TIMED_WAITING). Your work is done and you leave the bank (TERMINATED). If you need something else, you take a fresh token: you cannot reuse the old one.',
  },
  internal: [
    'NEW: the Thread object exists (new Thread(...)) but start() has not been called. No OS thread exists yet.',
    'RUNNABLE: after start(). Java does not separate "ready" from "running": a RUNNABLE thread may be executing on a core or waiting for the OS scheduler to give it one. A platform thread blocked in native I/O (e.g. reading a socket) is also reported as RUNNABLE.',
    'BLOCKED: the thread is trying to enter a synchronized block/method (or re-enter after wait()) and another thread holds that monitor lock. It leaves BLOCKED when the lock becomes free and it acquires it.',
    'WAITING: the thread waits indefinitely for another thread to act. Caused by Object.wait() with no timeout, Thread.join() with no timeout, and LockSupport.park(), which is used by ReentrantLock.lock(), CountDownLatch.await(), BlockingQueue.take() and similar java.util.concurrent tools.',
    'TIMED_WAITING: like WAITING but with a time limit. Caused by Thread.sleep(ms), Object.wait(ms), join(ms), LockSupport.parkNanos(...) and timed methods such as latch.await(1, SECONDS) or future.get(1, SECONDS).',
    'TERMINATED: run() has returned normally or thrown an uncaught exception. The Thread object still exists, but it can never run again.',
    'start() is legal only in NEW. Calling it again (even after TERMINATED) throws IllegalThreadStateException.',
    'Lock behaviour differs: sleep() and join() keep any monitors the thread already holds; wait() must be called while holding the object\'s monitor and releases it while waiting; after notify()/timeout it must reacquire the monitor, so it may pass through BLOCKED before becoming RUNNABLE again.',
    'interrupt() wakes a thread that is in sleep(), wait() or join() with an InterruptedException, moving it back to RUNNABLE. It does not wake a thread BLOCKED on a synchronized monitor.',
  ],
  syntax: {
    code: `Thread t = new Thread(task);   // NEW
t.getState();                  // Thread.State.NEW
t.start();                     // -> RUNNABLE

Thread.sleep(500);             // current thread -> TIMED_WAITING
t.join();                      // current thread -> WAITING until t ends
synchronized (lock) { ... }    // BLOCKED while another thread holds lock
lock.wait();                   // WAITING, releases lock (inside synchronized)

t.getState();                  // TERMINATED after run() ends
t.start();                     // IllegalThreadStateException`,
    note: 'getState() is a snapshot meant for monitoring and debugging. The state can change immediately after you read it, so do not use it for synchronization.',
  },
  example: {
    title: 'Observing all six states with a latch, sleep and a held monitor',
    code: `import java.util.concurrent.CountDownLatch;

public class StateDemo {
    private static final Object LOCK = new Object();

    public static void main(String[] args) throws InterruptedException {
        CountDownLatch gate = new CountDownLatch(1);

        Thread waiter = new Thread(() -> {
            try {
                gate.await();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "waiter");
        System.out.println("1. created        : " + waiter.getState());

        waiter.start();
        waitFor(waiter, Thread.State.WAITING);
        System.out.println("2. awaiting latch : " + waiter.getState());

        System.out.println("3. main itself    : " + Thread.currentThread().getState());

        Thread sleeper = new Thread(() -> {
            try {
                Thread.sleep(10_000);
            } catch (InterruptedException e) {
                // woken up early by interrupt(); just finish
            }
        }, "sleeper");
        sleeper.start();
        waitFor(sleeper, Thread.State.TIMED_WAITING);
        System.out.println("4. sleeping       : " + sleeper.getState());
        sleeper.interrupt();

        Thread blocked = new Thread(() -> {
            synchronized (LOCK) { }
        }, "blocked");
        synchronized (LOCK) {
            blocked.start();
            waitFor(blocked, Thread.State.BLOCKED);
            System.out.println("5. wants monitor  : " + blocked.getState());
        }

        gate.countDown();
        waiter.join();
        sleeper.join();
        blocked.join();
        System.out.println("6. after join     : " + waiter.getState());

        try {
            waiter.start();
        } catch (IllegalThreadStateException e) {
            System.out.println("7. start() again  : " + e.getClass().getSimpleName());
        }
    }

    static void waitFor(Thread t, Thread.State expected) throws InterruptedException {
        while (t.getState() != expected) {
            Thread.sleep(1);
        }
    }
}`,
    output: `1. created        : NEW
2. awaiting latch : WAITING
3. main itself    : RUNNABLE
4. sleeping       : TIMED_WAITING
5. wants monitor  : BLOCKED
6. after join     : TERMINATED
7. start() again  : IllegalThreadStateException`,
    lineByLine: [
      { lines: '4', text: 'A plain object used as a monitor lock for synchronized blocks.' },
      { lines: '7', text: 'A CountDownLatch with count 1: await() blocks until someone calls countDown() once.' },
      { lines: '9-15', text: 'The waiter thread will park on gate.await(). The catch restores the interrupt flag, the correct habit.' },
      { lines: '16', text: 'start() has not been called yet, so the state is NEW.' },
      { lines: '18-19', text: 'After start() the thread is RUNNABLE briefly, then parks in await(). waitFor() polls until the state is exactly WAITING, so the printed value is deterministic.' },
      { lines: '22', text: 'The main thread is executing this line, so its own state is RUNNABLE.' },
      { lines: '24-30', text: 'The sleeper sleeps for 10 seconds; an interrupt will end the sleep early with InterruptedException.' },
      { lines: '31-33', text: 'Wait until the sleeper is inside sleep(), then print TIMED_WAITING.' },
      { lines: '34', text: 'interrupt() wakes it immediately, so the program does not wait 10 seconds.' },
      { lines: '36-38', text: 'This thread only tries to enter a synchronized block on LOCK.' },
      { lines: '39-43', text: 'Main takes LOCK first, then starts the thread. The new thread cannot get the monitor, so it is BLOCKED. Leaving the block releases LOCK and lets it continue.' },
      { lines: '45', text: 'countDown() opens the gate, so the waiter returns from await() and finishes.' },
      { lines: '46-49', text: 'join() all three threads (main is WAITING meanwhile). A finished thread is TERMINATED.' },
      { lines: '51-55', text: 'A thread can be started only once. start() on a TERMINATED thread throws IllegalThreadStateException.' },
      { lines: '58-62', text: 'Helper that polls getState() every millisecond until the target state is reached. Fine for a demo; production code should use latches or futures instead of polling.' },
    ],
  },
  execution: [
    'main creates the waiter Thread object: state NEW (line 16 prints it).',
    'waiter.start() moves it to RUNNABLE; it reaches gate.await() and parks, which is WAITING. waitFor() returns once it sees WAITING, then line 20 prints it.',
    'Main prints its own state: RUNNABLE, because it is the thread doing the printing.',
    'The sleeper starts and enters Thread.sleep(10_000): TIMED_WAITING. Main prints it, then interrupts the sleeper, which wakes, catches InterruptedException and ends.',
    'Main enters synchronized (LOCK) and starts the blocked thread. That thread tries to enter the same monitor and becomes BLOCKED. Main prints it and leaves the synchronized block, releasing LOCK.',
    'gate.countDown() releases the waiter. Main joins all three threads; each ends and becomes TERMINATED. Line 49 prints TERMINATED.',
    'Calling start() again on the terminated waiter throws IllegalThreadStateException, which is caught and printed. All threads have ended, so the JVM exits.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Thread.State transitions',
    ascii: `                 new Thread(...)
                        │
                        ▼
                   ┌─────────┐
                   │   NEW   │
                   └────┬────┘
                        │ start()   (only once!)
                        ▼
    lock acquired  ┌───────────┐  wants a monitor held
   ┌──────────────▶│ RUNNABLE  │──── by another thread ──┐
   │               │(ready or  │                         ▼
   │               │ running)  │                  ┌────────────┐
   │               └─┬───┬───┬─┘                  │  BLOCKED   │
   │                 │   │   │                    └─────┬──────┘
   │  wait()         │   │   │ sleep(ms)                │
   │  join()         │   │   │ wait(ms), join(ms)       │
   │  park()/lock()  │   │   │ parkNanos, await(t)      │
   │                 ▼   │   ▼                          │
   │      ┌─────────┐    │  ┌───────────────┐           │
   │      │ WAITING │    │  │ TIMED_WAITING │           │
   │      └────┬────┘    │  └──────┬────────┘           │
   │  notify(), unpark,  │   time up, notify,           │
   │  target thread ends,│   interrupt()                │
   │  interrupt()        │         │                    │
   └───────┴─────────────┼─────────┴────────────────────┘
                         │ run() returns / throws
                         ▼
                   ┌────────────┐
                   │ TERMINATED │   start() again -> IllegalThreadStateException
                   └────────────┘

 After wait() is woken, the thread must re-acquire the monitor,
 so it may pass through BLOCKED before it is RUNNABLE again.`,
  },
  mistakes: [
    { mistake: 'Calling start() twice on the same Thread to "run it again".', fix: 'A Thread runs once. Create a new Thread for the same Runnable, or submit the task to an ExecutorService repeatedly.' },
    { mistake: 'Thinking sleep() releases the locks the thread holds.', fix: 'sleep() keeps every monitor it holds; other threads stay BLOCKED. Only wait() releases the monitor of the object it is called on.' },
    { mistake: 'Calling lock.wait() outside a synchronized(lock) block.', fix: 'It compiles but throws IllegalMonitorStateException at runtime. wait()/notify() need the caller to own the monitor.' },
    { mistake: 'Using getState() to coordinate threads (e.g. "if state == WAITING then notify").', fix: 'The state can change right after you read it. Use proper tools: join(), CountDownLatch, Future, locks with conditions.' },
    { mistake: 'Expecting a RUNNING state in Thread.State.', fix: 'Java has no separate RUNNING state; RUNNABLE covers both ready-to-run and running.' },
    { mistake: 'Assuming every thread waiting for a lock shows BLOCKED in a thread dump.', fix: 'Only synchronized monitors give BLOCKED. Threads waiting on ReentrantLock.lock() are parked and show WAITING (or TIMED_WAITING for tryLock with timeout).' },
  ],
  realTimeUsage: [
    'Diagnosing a hung Spring Boot service: take a thread dump with jstack <pid>, jcmd <pid> Thread.print or the Actuator /actuator/threaddump endpoint, and look for many http-nio-8080-exec-* threads in BLOCKED or WAITING state.',
    'Many Tomcat request threads WAITING inside HikariPool.getConnection() usually means the database connection pool is exhausted (slow queries or connections not released).',
    'Many threads BLOCKED on the same monitor points to a hot synchronized method, a common cause of throughput collapse under load.',
    'Monitoring tools (VisualVM, JDK Mission Control, Micrometer jvm.threads.states metric exposed by Spring Boot Actuator) show counts per thread state.',
    'Idle pool threads in an ExecutorService show WAITING (parked in a queue take()) in thread dumps: this is normal and not a problem.',
  ],
  interview: [
    {
      q: 'Explain the lifecycle of a thread in Java.',
      a: 'Thread.State has six values. NEW: created but not started. RUNNABLE: started and either running or ready to run. BLOCKED: waiting to acquire a synchronized monitor. WAITING: waiting indefinitely via wait(), join() or park(). TIMED_WAITING: the same with a timeout, e.g. sleep(ms), wait(ms), join(ms). TERMINATED: run() has finished. A thread moves NEW → RUNNABLE once via start(), may move between RUNNABLE and the three waiting states many times, and ends in TERMINATED.',
      followUps: ['Why is there no RUNNING state?', 'What state is a thread in during socket I/O?', 'Can a TERMINATED thread be restarted?'],
    },
    {
      q: 'What is the difference between sleep(), wait() and join()?',
      a: 'sleep(ms) is a static Thread method that pauses the current thread for a time and keeps any locks it holds (TIMED_WAITING). wait() is an Object method; it must be called while holding that object\'s monitor, releases the monitor and waits until notify()/notifyAll(), a timeout or an interrupt (WAITING or TIMED_WAITING). join() makes the current thread wait until another thread terminates; for platform threads it has traditionally been implemented with wait() on the Thread object. All three throw InterruptedException.',
      followUps: ['Why must wait() be called in a loop?', 'Why is wait() in Object and not in Thread?', 'Does join() release locks the caller holds?'],
    },
    {
      q: 'What is the difference between BLOCKED and WAITING?',
      a: 'BLOCKED means the thread wants to enter a synchronized block whose monitor is owned by another thread; it becomes RUNNABLE automatically as soon as it gets the lock. WAITING means the thread voluntarily waits for some other thread to do something specific: notify, unpark, or finish. BLOCKED is not interruptible, whereas a thread waiting in wait(), join() or sleep() can be woken by interrupt().',
      followUps: ['What state does a thread waiting on ReentrantLock.lock() show?', 'Which one does interrupt() wake?'],
    },
    {
      q: 'What happens if you call start() twice on the same thread?',
      a: 'The second call throws IllegalThreadStateException, because start() is only allowed in the NEW state. This is true whether the first run is still executing or already TERMINATED. To run the task again, create a new Thread or use an executor.',
      followUps: ['What happens if you call run() twice?', 'How does an ExecutorService reuse threads then?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the state of a thread right after new Thread(r), before start()?',
      options: ['NEW', 'RUNNABLE', 'WAITING', 'TERMINATED'], answer: 0,
      explanation: 'A created but not started thread is NEW.',
      whyWrong: ['', 'It becomes RUNNABLE only after start().', 'It is not waiting for anything; it has not started.', 'It has never run, so it cannot be terminated.'],
    },
    {
      difficulty: 'BASIC', question: 'How many constants does the Thread.State enum have?',
      options: ['4', '5', '6', '7'], answer: 2,
      explanation: 'NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED.',
      whyWrong: ['Too few: BLOCKED and TIMED_WAITING are separate states.', 'Still one short.', '', 'There is no separate RUNNING or READY state.'],
    },
    {
      difficulty: 'BASIC', question: 'A thread calls Thread.sleep(1000). Which state is it in during the sleep?',
      options: ['BLOCKED', 'WAITING', 'RUNNABLE', 'TIMED_WAITING'], answer: 3,
      explanation: 'sleep with a duration puts the current thread into TIMED_WAITING.',
      whyWrong: ['BLOCKED is only for waiting on a synchronized monitor.', 'WAITING has no time limit.', 'A sleeping thread is not eligible to run.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `Thread t = new Thread(() -> {});
t.start();
t.start();`,
      options: ['The task runs twice', 'Compilation error', 'IllegalThreadStateException at runtime', 'The second call is silently ignored'], answer: 2,
      explanation: 'start() is allowed only in the NEW state; the second call throws IllegalThreadStateException.',
      whyWrong: ['A Thread object can run only once.', 'It compiles fine; the check happens at runtime.', '', 'Java throws an exception instead of ignoring it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Thread A holds the monitor of obj inside synchronized(obj). Thread B reaches synchronized(obj). What is B\'s state?',
      options: ['WAITING', 'BLOCKED', 'TIMED_WAITING', 'RUNNABLE'], answer: 1,
      explanation: 'Waiting to enter a synchronized block whose monitor is owned by another thread is BLOCKED.',
      whyWrong: ['WAITING is for wait(), join() or park().', '', 'There is no timeout involved.', 'B cannot proceed, so it is not RUNNABLE.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about sleep() and wait() is correct?',
      options: ['Both release the monitor', 'wait() releases the monitor it is called on; sleep() keeps all monitors', 'sleep() releases monitors; wait() keeps them', 'Neither can be interrupted'], answer: 1,
      explanation: 'wait() gives up the object\'s monitor while waiting; sleep() just pauses and holds every lock.',
      whyWrong: ['sleep() does not release locks.', '', 'It is the reverse.', 'Both throw InterruptedException when interrupted.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Thread t = new Thread(() -> {});
t.start();
t.join();
System.out.println(t.getState() + " " + t.isAlive());`,
      options: ['TERMINATED false', 'RUNNABLE true', 'TERMINATED true', 'NEW false'], answer: 0,
      explanation: 'After join() returns, t has finished: TERMINATED and not alive.',
      whyWrong: ['', 'join() waits until the thread ends.', 'A terminated thread is never alive.', 'It was started, so it left NEW.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Thread A holds a ReentrantLock. Thread B calls lock.lock() on it and waits. What does B.getState() report?',
      options: ['BLOCKED', 'RUNNABLE', 'TIMED_WAITING', 'WAITING'], answer: 3,
      explanation: 'ReentrantLock parks waiting threads with LockSupport.park(), which is the WAITING state. BLOCKED is reserved for synchronized monitors.',
      whyWrong: ['BLOCKED applies only to intrinsic (synchronized) locks.', 'B is parked, not running.', 'lock() has no timeout; tryLock(time, unit) would give TIMED_WAITING.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A thread dump of a slow Spring Boot app shows 150 http-nio-8080-exec threads BLOCKED on the same object. What is the most likely cause?',
      options: ['The JVM is running garbage collection', 'Tomcat has too many threads configured', 'A synchronized method or block is a contention hotspot', 'The threads are idle and waiting for requests'], answer: 2,
      explanation: 'BLOCKED on one monitor means many threads queue for the same synchronized lock; the code inside it serialises all requests.',
      whyWrong: ['GC pauses do not show threads BLOCKED on a monitor.', 'Thread count alone does not cause BLOCKED on one object.', '', 'Idle pool threads appear WAITING/TIMED_WAITING in a queue, not BLOCKED on a monitor.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How do you run the same task again after its thread has TERMINATED?',
      options: ['Call start() again', 'Create a new Thread with the task (or submit it to an executor)', 'Call resume()', 'Call run() on the old thread to restart it as a thread'], answer: 1,
      explanation: 'A Thread object cannot be restarted. Wrap the Runnable in a new Thread or submit it to an ExecutorService, which reuses its own worker threads.',
      whyWrong: ['That throws IllegalThreadStateException.', '', 'resume() was deprecated long ago and removed in Java 23; it never restarted a finished thread anyway.', 'run() just executes the code in the calling thread; no new thread is created.'],
    },
  ],
  keyDefinitions: [
    { term: 'NEW', meaning: 'Thread object created, start() not yet called.' },
    { term: 'RUNNABLE', meaning: 'Started; running on a CPU or ready to run (includes native I/O for platform threads).' },
    { term: 'BLOCKED', meaning: 'Waiting to acquire a synchronized monitor held by another thread.' },
    { term: 'WAITING', meaning: 'Waiting without a time limit for another thread: wait(), join(), park().' },
    { term: 'TIMED_WAITING', meaning: 'Waiting with a time limit: sleep(ms), wait(ms), join(ms), parkNanos.' },
    { term: 'TERMINATED', meaning: 'run() finished normally or with an exception; cannot be restarted.' },
    { term: 'Monitor', meaning: 'The intrinsic lock every Java object has, used by synchronized, wait() and notify().' },
  ],
  importantNotes: [
    'Exactly six states; there is no RUNNING state.',
    'start() only from NEW; a second start() throws IllegalThreadStateException.',
    'sleep() keeps locks; wait() releases the monitor it is called on.',
    'BLOCKED = synchronized monitor. ReentrantLock waiters show WAITING.',
    'getState() is for monitoring, not for synchronization.',
    'interrupt() wakes sleep/wait/join, but not a thread BLOCKED on a monitor.',
  ],
  quickRevision: [
    'NEW → start() → RUNNABLE → (BLOCKED | WAITING | TIMED_WAITING)* → TERMINATED.',
    'sleep(ms) → TIMED_WAITING; join() / wait() / park() → WAITING.',
    'synchronized contention → BLOCKED.',
    'Thread dumps: jstack, jcmd Thread.print, /actuator/threaddump.',
    'One Thread object = one run. Reuse tasks, not threads (use executors).',
  ],
}
