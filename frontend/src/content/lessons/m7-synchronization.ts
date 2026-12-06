import type { Lesson } from '../types'

export const synchronization: Lesson = {
  slug: 'm7-synchronization',
  javaVersion: 'Java 1.0+ (virtual-thread notes: Java 21 and Java 24)',
  readMinutes: 24,
  kidExplanation:
    'A classroom has one toilet with one key hanging by the door. Whoever takes the key can go in; everyone else waits in a line until the key comes back. Nobody can walk in while someone is inside. In Java every object has one invisible key like that. When code is marked synchronized, a thread must grab that object\'s key before running it, and gives it back when it is done. That way only one thread at a time is "inside".',
  simplerExplanation:
    'Think of a talking stick in a circle: only the child holding the stick may speak. Everyone else listens and waits. When she finishes, she passes the stick on. synchronized is the talking stick for threads. A second picture for wait/notify: a bakery counter with a shelf that holds only 2 cakes. If the shelf is full, the baker sits down and waits (wait) until a customer takes a cake and rings a bell (notifyAll). If the shelf is empty, customers wait until the baker puts a cake there and rings the bell.',
  definition:
    'Synchronization is the mechanism that controls access to shared data by multiple threads. In Java the built-in form is the synchronized keyword, which uses the intrinsic lock (also called the monitor) that every object has. A synchronized method or block lets only one thread at a time hold a given monitor (mutual exclusion) and guarantees that changes made before releasing the monitor are visible to the next thread that acquires it (visibility, via the happens-before rule). Object.wait(), notify() and notifyAll() let threads coordinate while holding that monitor.',
  why: [
    'It fixes race conditions such as lost updates on counters or balances by making compound actions atomic.',
    'It fixes visibility problems: without it, one thread may never see another thread\'s writes because of CPU caches and compiler reordering.',
    'wait/notify lets threads cooperate (producer-consumer) without wasting CPU in busy loops.',
    'It is built into the language: no imports, the lock is released automatically even if an exception is thrown.',
    'It is the foundation for understanding java.util.concurrent (Lock, Condition, BlockingQueue), which are frequently asked about in interviews.',
  ],
  realWorld: {
    title: 'ATM and a joint bank account',
    text: 'A husband and wife share one account with Rs 5,000. Both try to withdraw Rs 4,000 at two ATMs at the same time. The bank\'s system must treat "check balance and deduct" as one locked operation on that account: the first ATM locks the account record, checks, deducts and unlocks; the second ATM waits, then sees Rs 1,000 and refuses. In Java, synchronized on the Account object (or a synchronized withdraw method) gives exactly this one-at-a-time behaviour for a single JVM.',
  },
  internal: [
    'Every Java object has an associated monitor. The JVM uses the bytecodes monitorenter and monitorexit for synchronized blocks; synchronized methods are marked with the ACC_SYNCHRONIZED flag and the JVM acquires the monitor on entry.',
    'Which lock is used: a synchronized instance method locks "this"; a static synchronized method locks the Class object (e.g. Counter.class); a synchronized (obj) block locks whatever object you pass.',
    'Instance lock and class lock are different locks. A thread inside a static synchronized method does not block another thread from entering an instance synchronized method of the same class.',
    'Reentrancy: a thread that already holds a monitor can enter another block synchronized on the same monitor without blocking. The JVM keeps a hold count and frees the lock only when the count goes back to zero. Without this, a synchronized method calling another synchronized method on the same object would deadlock with itself.',
    'Happens-before: an unlock of a monitor happens-before every subsequent lock of that same monitor (Java Memory Model, JLS 17.4). So writes done inside the block become visible to the next thread that synchronizes on the same object. Reading shared data without the lock gives no such guarantee.',
    'wait() must be called while holding the monitor. It atomically releases the monitor and suspends the thread (state WAITING or TIMED_WAITING). After notify/notifyAll it must re-acquire the monitor before returning. Calling it without holding the monitor throws IllegalMonitorStateException.',
    'Spurious wakeups: the specification allows a thread to wake from wait() without any notify. Another thread might also have consumed the condition first. Therefore always re-check the condition in a while loop, never an if.',
    'HotSpot implementation detail: uncontended locking is very cheap; contended monitors become "inflated" and blocked threads are parked by the OS. Biased locking was deprecated in JDK 15 and removed in later releases (JDK 18). These are optimisations, not language guarantees.',
    'Virtual threads (Java 21): in Java 21 to 23, a virtual thread that blocks while inside synchronized is pinned to its carrier platform thread, so the carrier cannot run other virtual threads. JEP 491 in Java 24 removed this for synchronized in almost all cases; pinning can still happen, for example during native/foreign calls. On Java 21 the common advice was to use ReentrantLock around blocking I/O; the JFR event jdk.VirtualThreadPinned helps you find pinning.',
  ],
  syntax: {
    code: `class Account {
    private int balance;
    private static int totalAccounts;
    private final Object lock = new Object();

    public synchronized void deposit(int amt) {   // locks "this"
        balance += amt;
    }

    public static synchronized void open() {      // locks Account.class
        totalAccounts++;
    }

    public void withdraw(int amt) {
        // ...non-shared work outside the lock...
        synchronized (lock) {                     // locks only what is needed
            if (balance >= amt) balance -= amt;
        }
    }

    public synchronized void waitForMoney(int amt) throws InterruptedException {
        while (balance < amt) {   // ALWAYS a while loop
            wait();               // releases "this" and sleeps
        }
        balance -= amt;
        notifyAll();              // wake others waiting on "this"
    }
}`,
    note: 'wait/notify/notifyAll must be called on the object whose monitor you hold. A private final lock object stops outside code from locking on your object.',
  },
  example: {
    title: 'Producer-consumer with wait/notifyAll, plus a reentrant counter',
    code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

public class SyncDemo {
    static class BoundedBuffer {
        private final Queue<Integer> items = new ArrayDeque<>();
        private final int capacity;

        BoundedBuffer(int capacity) { this.capacity = capacity; }

        public synchronized void put(int item) throws InterruptedException {
            while (items.size() == capacity) {
                wait();                  // releases the lock while waiting
            }
            items.add(item);
            notifyAll();                 // wake up waiting consumers
        }

        public synchronized int take() throws InterruptedException {
            while (items.isEmpty()) {
                wait();
            }
            int item = items.remove();
            notifyAll();                 // wake up waiting producers
            return item;
        }
    }

    static class Counter {
        private int value;
        public synchronized void increment() { value++; }
        public synchronized void incrementTwice() {
            increment();                 // reentrant: same thread re-enters
            increment();
        }
        public synchronized int get() { return value; }
    }

    public static void main(String[] args) throws InterruptedException {
        BoundedBuffer buffer = new BoundedBuffer(2);
        List<Integer> consumed = new ArrayList<>();

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) buffer.put(i * 10);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < 5; i++) consumed.add(buffer.take());
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
        System.out.println("Consumed in order: " + consumed);

        Counter counter = new Counter();
        Thread a = new Thread(() -> { for (int i = 0; i < 1000; i++) counter.incrementTwice(); });
        Thread b = new Thread(() -> { for (int i = 0; i < 1000; i++) counter.incrementTwice(); });
        a.start(); b.start();
        a.join(); b.join();
        System.out.println("Counter value: " + counter.get());
    }
}`,
    output: `Consumed in order: [10, 20, 30, 40, 50]
Counter value: 4000`,
    lineByLine: [
      { lines: '7-9', text: 'A bounded buffer: an ArrayDeque that may hold at most "capacity" items. The queue itself is not thread-safe, so every access goes through synchronized methods.' },
      { lines: '13', text: 'put() is a synchronized instance method, so it locks the BoundedBuffer object ("this").' },
      { lines: '14-16', text: 'If the buffer is full, the producer calls wait(). wait() releases the lock so the consumer can get in. A while loop re-checks the condition after waking (spurious wakeups, or another producer filled it first).' },
      { lines: '17-18', text: 'Add the item, then notifyAll() wakes every thread waiting on this object so a waiting consumer can proceed.' },
      { lines: '21-24', text: 'take() is the mirror image: wait while the buffer is empty.' },
      { lines: '25-27', text: 'Remove the oldest item (FIFO), wake waiting producers, return the item. The lock is released when the method returns.' },
      { lines: '33', text: 'A synchronized increment: the read-modify-write happens under the lock on this Counter.' },
      { lines: '34-37', text: 'incrementTwice() already holds the lock and calls increment(), which needs the same lock. Because monitors are reentrant, the thread simply enters again instead of blocking itself.' },
      { lines: '38', text: 'get() is synchronized too, so the reader is guaranteed to see the latest value (visibility).' },
      { lines: '42-43', text: 'A buffer with room for only 2 items, and a list that only the consumer thread writes to.' },
      { lines: '45-49', text: 'The producer puts 10, 20, 30, 40, 50. It will block whenever 2 items are already waiting.' },
      { lines: '50-54', text: 'The consumer takes 5 items and records them in order. InterruptedException is handled by restoring the interrupt flag.' },
      { lines: '55-58', text: 'Start both threads, then wait for both with join(). join() also makes the consumer\'s writes to "consumed" visible to main.' },
      { lines: '59', text: 'Printed from main after both threads finished, so the output is always the same. FIFO order means the items arrive in the order produced.' },
      { lines: '61-66', text: 'Two threads each call incrementTwice() 1000 times: 2 x 1000 x 2 = 4000, never less, because every increment holds the lock.' },
    ],
  },
  execution: [
    'main creates a buffer with capacity 2 and starts the producer and consumer threads.',
    'Whichever thread runs first takes the buffer\'s monitor. If the consumer goes first, the buffer is empty, so it calls wait(), which releases the monitor and parks the consumer.',
    'The producer acquires the monitor, adds 10, calls notifyAll() (the consumer becomes runnable but must re-acquire the monitor) and returns, releasing the lock.',
    'If the producer adds 2 items before the consumer runs, the third put() finds the buffer full and the producer waits. The consumer then takes 10, notifies, and the producer continues.',
    'Because the queue is FIFO and there is one producer and one consumer, the consumer always receives 10, 20, 30, 40, 50 in that order, no matter how the threads are scheduled.',
    'main waits at join() for both threads, then prints the list.',
    'Next, threads a and b call incrementTwice(). Each call takes the Counter monitor once, re-enters it twice for increment() (hold count goes 1 → 2 → 1), and releases it at the end.',
    'Only one thread can be inside any synchronized method of the same Counter at a time, so all 4000 increments are kept. main prints "Counter value: 4000".',
  ],
  animation: 'threads',
  diagram: {
    title: 'Monitor = lock + entry set + wait set',
    ascii: `                 ┌──────────────── Monitor of buffer ────────────────┐
  BLOCKED        │                                                    │
  (want lock)    │     ┌─────────────┐                                │
 ┌──────────┐    │     │   OWNER     │   only ONE thread at a time    │
 │ Entry set│────┼────▶│  Thread P   │                                │
 │  T3  T4  │◀───┼──┐  └──────┬──────┘                                │
 └──────────┘    │  │         │ wait(): release lock + sleep          │
                 │  │         ▼                                       │
                 │  │  ┌─────────────┐                                │
                 │  └──│  Wait set   │  WAITING                       │
                 │ notify│  Thread C  │  (woken by notify/notifyAll,  │
                 │ All  └─────────────┘   then must re-acquire lock)  │
                 └────────────────────────────────────────────────────┘

  synchronized void m()        -> locks this
  static synchronized void s() -> locks MyClass.class   (a DIFFERENT lock)
  synchronized (obj) { }       -> locks obj

  Visibility:  Thread A: x = 1; unlock(M) ──happens-before──▶ Thread B: lock(M); read x == 1`,
  },
  mistakes: [
    { mistake: 'Using if instead of while around wait().', fix: 'Always while (!condition) wait(); — threads can wake spuriously or find the condition already used up by another thread.' },
    { mistake: 'Calling wait()/notify() outside a synchronized block, or on a different object than the one locked.', fix: 'You get IllegalMonitorStateException. Call lock.wait() only inside synchronized (lock).' },
    { mistake: 'Protecting writes with synchronized but reading the field without it.', fix: 'Readers also need the same lock (or the field must be volatile/atomic), otherwise they may see stale values.' },
    { mistake: 'Assuming a static synchronized method and an instance synchronized method exclude each other.', fix: 'They use different locks (Class object vs this). Use one shared lock if they touch the same data.' },
    { mistake: 'Synchronizing whole methods that do slow I/O (HTTP calls, DB queries) while holding the lock.', fix: 'Keep critical sections small: do slow work outside, lock only around the shared state change. Over-synchronizing serialises your threads and kills throughput.' },
    { mistake: 'Locking on a String literal, a boxed Integer, or a public object others can also lock.', fix: 'Interned strings and cached Integers are shared JVM-wide. Use a private final Object lock = new Object().' },
    { mistake: 'Using notify() when several kinds of waiters share one monitor (producers and consumers).', fix: 'notify() may wake the wrong kind of thread and everyone stalls. Prefer notifyAll(), or use Lock with separate Conditions.' },
  ],
  realTimeUsage: [
    'In Spring Boot you rarely write synchronized in controllers or services: beans are shared singletons, so the usual rule is to keep them stateless. When shared state is unavoidable (an in-memory rate limiter, a local cache refresh), a small synchronized block or a concurrent collection is used.',
    'Older JDK classes such as Vector, Hashtable, StringBuffer and Collections.synchronizedList use synchronized methods internally. Modern code prefers ArrayList/StringBuilder (no sharing) or ConcurrentHashMap/CopyOnWriteArrayList (sharing).',
    'You almost never hand-write wait/notify in application code today. BlockingQueue (ArrayBlockingQueue, LinkedBlockingQueue) implements the same producer-consumer pattern and is used inside ThreadPoolExecutor, which backs Spring\'s @Async and task executors.',
    'Lazy singletons and caches: double-checked locking uses a synchronized block plus a volatile field. Many libraries use it; an enum singleton or a holder class is simpler.',
    'Virtual threads in Spring Boot 3.2+ (spring.threads.virtual.enabled=true): on Java 21 to 23, libraries that held a monitor during blocking I/O could pin carrier threads, which is why many drivers (for example some JDBC drivers) replaced synchronized with ReentrantLock. On Java 24+ this is largely solved by JEP 491.',
  ],
  interview: [
    {
      q: 'What is the difference between a synchronized method and a synchronized block? Which lock does each use?',
      a: 'A synchronized instance method locks "this" for the whole method; a static synchronized method locks the Class object. A synchronized block locks any object you choose and covers only the statements inside it. Blocks are preferred because they let you keep the critical section small and use a private lock object that outside code cannot interfere with.',
      followUps: ['Can two threads run a static synchronized method and an instance synchronized method of the same class at the same time?', 'Why lock on a private final Object instead of this?'],
    },
    {
      q: 'What two guarantees does synchronized give?',
      a: 'Mutual exclusion: only one thread can hold a given monitor at a time, so compound actions inside are atomic with respect to other code synchronized on the same lock. Visibility/ordering: by the Java Memory Model, releasing a monitor happens-before any later acquire of the same monitor, so all writes done before the unlock are visible to the next thread that locks it. Without synchronization (or volatile, atomics, etc.) a thread may see stale values.',
      followUps: ['What is a happens-before relationship?', 'How is volatile different from synchronized?'],
    },
    {
      q: 'Explain wait(), notify() and notifyAll(). Why must wait() be in a loop?',
      a: 'They are methods of Object used for coordination. wait() must be called while holding the object\'s monitor: it releases the monitor and suspends the thread until notified (or interrupted, or timed out). notify() wakes one arbitrary waiting thread, notifyAll() wakes all of them; woken threads must re-acquire the monitor before continuing. wait() must be in a while loop because of spurious wakeups and because another thread may change the condition between the notify and the moment this thread gets the lock back.',
      followUps: ['Difference between wait() and Thread.sleep()?', 'Why are wait/notify in Object and not in Thread?', 'When is notify() unsafe?'],
    },
    {
      q: 'What is reentrancy and what does synchronized have to do with virtual threads?',
      a: 'Reentrancy means a thread that holds a lock can acquire it again: a synchronized method can call another synchronized method on the same object without deadlocking itself; the JVM tracks a hold count. For virtual threads (Java 21), blocking inside synchronized pinned the virtual thread to its carrier platform thread in Java 21 to 23, reducing scalability, so ReentrantLock was recommended around blocking calls. JEP 491 in Java 24 lets virtual threads block inside synchronized without pinning in almost all cases; native or foreign calls can still pin.',
      followUps: ['How would you detect pinning?', 'Is ReentrantLock reentrant too?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which lock does a synchronized instance method acquire?',
      options: ['The Class object', 'The object the method is called on (this)', 'A new lock each call', 'No lock; it only marks the method'], answer: 1,
      explanation: 'A non-static synchronized method locks the monitor of "this".',
      whyWrong: ['That is for static synchronized methods.', '', 'The same object always uses the same monitor.', 'It really acquires the monitor.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens if a thread calls obj.wait() without holding obj\'s monitor?',
      options: ['It waits normally', 'Compile-time error', 'It returns immediately', 'IllegalMonitorStateException is thrown'], answer: 3,
      explanation: 'wait(), notify() and notifyAll() require the caller to own the monitor; otherwise the JVM throws IllegalMonitorStateException at runtime.',
      whyWrong: ['It cannot wait on a monitor it does not own.', 'The compiler does not check lock ownership.', 'It throws, it does not silently return.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which lock does a static synchronized method acquire?',
      options: ['The Class object, e.g. Counter.class', 'this', 'The main thread\'s lock', 'A lock on every instance of the class'], answer: 0,
      explanation: 'Static methods have no "this", so they lock the Class object.',
      whyWrong: ['', 'Static methods have no this.', 'There is no such lock.', 'Instances each have their own monitor; static methods do not lock them.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Q {
    synchronized void a() { System.out.print("a"); b(); }
    synchronized void b() { System.out.print("b"); }
    public static void main(String[] args) {
        new Q().a();
        System.out.println("!");
    }
}`,
      options: ['a, then the program hangs', 'Compilation error', 'ab!', 'b!'], answer: 2,
      explanation: 'Monitors are reentrant: the thread already owns the lock on the Q object, so it re-enters for b() without blocking.',
      whyWrong: ['A thread never blocks on a monitor it already holds.', 'Calling one synchronized method from another is legal.', '', 'a() prints "a" before calling b().'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why should the condition around wait() be checked in a while loop?',
      options: [
        'Spurious wakeups can happen, and another thread may change the condition before this one re-acquires the lock',
        'Because wait() only works inside loops',
        'A while loop makes wait() faster',
        'To avoid a compile-time warning',
      ], answer: 0,
      explanation: 'Being woken up does not mean the condition is true. Re-checking in a loop is the documented idiom.',
      whyWrong: ['', 'wait() works anywhere the monitor is held; the loop is about correctness.', 'Performance is not the reason.', 'The compiler does not warn about it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Thread T1 is inside a static synchronized method of class Bank. Can T2 enter an instance synchronized method on a Bank object at the same time?',
      options: ['No, all synchronized methods of a class share one lock', 'Only if T2 has higher priority', 'No, it throws an exception', 'Yes, because they use different locks (Bank.class vs the instance)'], answer: 3,
      explanation: 'The class lock and the instance lock are independent monitors.',
      whyWrong: ['Static and instance synchronized methods lock different objects.', 'Priority does not affect lock ownership.', 'No exception; it simply proceeds.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about wait() and Thread.sleep() is correct?',
      options: [
        'Both release the monitor',
        'wait() releases the monitor it is called on; sleep() keeps any monitors the thread holds',
        'sleep() releases the monitor; wait() does not',
        'Neither can be interrupted',
      ], answer: 1,
      explanation: 'wait() gives up the monitor so other threads can change the condition. sleep() just pauses and keeps holding every lock.',
      whyWrong: ['sleep() never releases locks.', '', 'It is the other way round.', 'Both throw InterruptedException when interrupted.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Thread A writes a field inside synchronized (lock) and Thread B reads it WITHOUT any synchronization. What does the Java Memory Model guarantee about B?',
      options: [
        'B always sees the latest value because A used synchronized',
        'B gets a compile error',
        'Nothing: without acquiring the same lock (or another happens-before edge), B may see a stale value',
        'B blocks until A releases the lock',
      ], answer: 2,
      explanation: 'Happens-before is created between an unlock and a later lock of the SAME monitor. A reader that does not lock gets no visibility guarantee.',
      whyWrong: ['Visibility needs both sides to synchronize.', 'The code compiles fine.', '', 'B does not touch the lock, so it never blocks.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A service runs blocking JDBC calls inside synchronized blocks on virtual threads. What is accurate?',
      options: [
        'synchronized is not allowed on virtual threads',
        'On Java 21 to 23 the virtual thread pins its carrier while blocked inside synchronized; Java 24 (JEP 491) largely removes this pinning',
        'Virtual threads ignore synchronized completely',
        'Pinning makes the code faster',
      ], answer: 1,
      explanation: 'Pinning reduced scalability in Java 21 to 23, which is why ReentrantLock was recommended. JEP 491 in Java 24 lets virtual threads release their carrier while waiting on or inside monitors, except in a few cases such as native calls.',
      whyWrong: ['synchronized works on virtual threads; mutual exclusion is still enforced.', '', 'Mutual exclusion still applies.', 'Pinning blocks a carrier thread, which hurts throughput.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the main downside of over-synchronizing (for example making every service method synchronized)?',
      options: [
        'Threads queue up on the lock, so throughput drops and latency rises (and deadlock risk grows)',
        'The code no longer compiles',
        'Memory leaks are guaranteed',
        'Exceptions are swallowed',
      ], answer: 0,
      explanation: 'Locks serialize work. Large critical sections turn a multi-threaded server into an effectively single-threaded one and increase the chance of lock-ordering deadlocks.',
      whyWrong: ['', 'Synchronized methods compile fine.', 'Synchronization does not cause leaks by itself.', 'Exceptions still propagate and the lock is released.'],
    },
  ],
  keyDefinitions: [
    { term: 'Monitor / intrinsic lock', meaning: 'The built-in lock every Java object has, used by synchronized.' },
    { term: 'Critical section', meaning: 'Code that accesses shared data and must run by one thread at a time.' },
    { term: 'Mutual exclusion', meaning: 'Guarantee that only one thread holds a lock at a time.' },
    { term: 'Happens-before', meaning: 'JMM rule that makes one action\'s effects visible to another; unlock of M happens-before a later lock of M.' },
    { term: 'Reentrancy', meaning: 'A thread can re-acquire a lock it already holds; the hold count is tracked.' },
    { term: 'Spurious wakeup', meaning: 'A thread returns from wait() without being notified; the reason wait() goes in a while loop.' },
    { term: 'Pinning', meaning: 'A virtual thread cannot unmount from its carrier platform thread while blocked (synchronized in Java 21 to 23, native calls).' },
  ],
  importantNotes: [
    'Instance synchronized → this. Static synchronized → ClassName.class. Different locks.',
    'synchronized = mutual exclusion + visibility. Readers must synchronize too.',
    'wait() releases the lock; sleep() does not.',
    'Always: synchronized (lock) { while (!cond) lock.wait(); ... }',
    'Prefer notifyAll() unless you are sure every waiter waits for the same condition.',
    'Keep critical sections small; never do slow I/O while holding a lock if you can avoid it.',
    'In real projects prefer BlockingQueue and other java.util.concurrent tools over hand-written wait/notify.',
  ],
  quickRevision: [
    'Every object has one monitor; synchronized grabs it.',
    'Reentrant: same thread can enter again.',
    'Unlock happens-before the next lock of the same monitor.',
    'wait/notify/notifyAll: only while holding the monitor, wait in a while loop.',
    'Virtual threads: synchronized pinned carriers in 21 to 23; mostly fixed in 24 (JEP 491).',
  ],
}
