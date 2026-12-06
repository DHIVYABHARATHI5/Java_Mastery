import type { Lesson } from '../types'

export const locks: Lesson = {
  slug: 'm7-locks',
  javaVersion: 'Java 5+ (StampedLock: Java 8)',
  readMinutes: 23,
  kidExplanation:
    'The synchronized key from the last lesson is like a toilet key that you must wait for, however long it takes. A Lock is a smarter key box. You can still wait in line for the key, but you can also say "I will wait 2 minutes, and if I don\'t get it I will do something else" (tryLock with a timeout). You can stop waiting if your teacher calls you (lockInterruptibly). And the key box can be fair: whoever came first gets the key first. There is even a special library key: many children may READ books together, but when the librarian wants to REARRANGE the shelf, everyone must step out (read-write lock).',
  simplerExplanation:
    'Think of a single-seat swing. With synchronized you stand in the queue and cannot leave until it is your turn. With a Lock you can peek ("is it free right now?"), wait a little and give up, or leave the queue when your mum calls you. Another example: a museum painting. Hundreds of visitors can look at it at the same time (read lock), but when the restorer wants to touch it, the room is cleared and only the restorer is allowed in (write lock).',
  definition:
    'The java.util.concurrent.locks package provides explicit lock objects. The Lock interface (lock, unlock, tryLock, tryLock(timeout), lockInterruptibly, newCondition) is implemented by ReentrantLock, which has the same mutual-exclusion and memory-visibility semantics as synchronized but adds timed and interruptible acquisition, optional fairness and multiple Condition objects. ReadWriteLock (ReentrantReadWriteLock) allows many concurrent readers or one writer. StampedLock (Java 8) adds an optimistic read mode. Unlike synchronized, an explicit lock must always be released in a finally block.',
  why: [
    'synchronized waits forever. tryLock(timeout) lets a thread give up, log, retry or return an error, which is a key tool for avoiding deadlocks.',
    'lockInterruptibly() lets a waiting thread be cancelled (for example on application shutdown), which synchronized cannot do.',
    'A fair ReentrantLock grants the lock in roughly arrival order, preventing starvation when that matters.',
    'One lock can have several Condition objects (notFull, notEmpty), so you wake only the threads that care, instead of notifyAll on one monitor.',
    'ReadWriteLock gives much better throughput for read-heavy data such as configuration or reference-data caches.',
    'Interviewers routinely ask "synchronized vs ReentrantLock" and "when would you use a ReadWriteLock".',
  ],
  realWorld: {
    title: 'A shared printer in an office',
    text: 'With synchronized, an employee who sends a job to a busy printer stands there until it is free, even if the printer is stuck for an hour. With a ReentrantLock the employee can say tryLock(30 seconds): if the printer is still busy, they send the job to another printer or come back later. The office manager can also tap them on the shoulder to stop waiting (interrupt). A product catalogue cache in an online store works like a read-write lock: thousands of customers read prices at the same time, and once an hour an admin job takes the write lock to refresh them.',
  },
  internal: [
    'ReentrantLock, ReentrantReadWriteLock, Semaphore and CountDownLatch are built on AbstractQueuedSynchronizer (AQS): an int state plus a FIFO queue of waiting threads. Acquiring tries a CAS on the state; on failure the thread is queued and parked (LockSupport.park).',
    'Reentrancy: ReentrantLock records the owner thread and a hold count. Each lock() by the owner increments the count; each unlock() decrements it; the lock is free only when the count reaches 0. getHoldCount() and isHeldByCurrentThread() expose this.',
    'Visibility: the Lock interface documents that a successful lock has the same memory effects as entering a synchronized block, and unlock the same as leaving one. So it also gives happens-before guarantees.',
    'Fairness: new ReentrantLock(true) hands the lock to the longest-waiting thread. The default (false) allows "barging": a newly arriving thread may grab a just-released lock before queued ones. Non-fair is usually much faster; fair prevents starvation. Note that untimed tryLock() barges even on a fair lock.',
    'Condition: lock.newCondition() creates a wait set tied to that lock. await() releases the lock and waits; signal()/signalAll() wake waiters. Like wait/notify, await() must be called while holding the lock, inside a while loop, and you can have several Conditions per lock.',
    'ReentrantReadWriteLock keeps a read hold count and a write hold count. Multiple threads may hold the read lock together; the write lock is exclusive. A writer can downgrade (take the read lock while holding the write lock, then release the write lock). Upgrading from read to write is NOT supported: calling writeLock().lock() while holding the read lock blocks forever.',
    'StampedLock (Java 8) returns a long stamp from each acquire. Its tryOptimisticRead() takes no lock at all; you read fields and then call validate(stamp) to check no writer came in between, falling back to a real read lock if it fails. StampedLock is NOT reentrant and has no Conditions, so it is for carefully written, read-dominated internal code.',
    'Explicit locks are not released automatically. If an exception happens between lock() and unlock() and there is no finally, the lock stays held forever and every other thread blocks.',
  ],
  syntax: {
    code: `Lock lock = new ReentrantLock();          // new ReentrantLock(true) = fair

lock.lock();                               // 1. wait as long as needed
try {
    // critical section
} finally {
    lock.unlock();                         // ALWAYS in finally
}

if (lock.tryLock(2, TimeUnit.SECONDS)) {   // 2. wait at most 2 seconds
    try { /* work */ } finally { lock.unlock(); }
} else {
    // could not get it: retry, back off, or report "busy"
}

lock.lockInterruptibly();                  // 3. waiting can be interrupted
try { /* work */ } finally { lock.unlock(); }

Condition notEmpty = lock.newCondition();  // 4. like wait/notify, per condition
// inside lock: while (queue.isEmpty()) notEmpty.await();  ...  notEmpty.signal();

ReadWriteLock rw = new ReentrantReadWriteLock();
rw.readLock().lock();   /* many readers */  rw.readLock().unlock();
rw.writeLock().lock();  /* one writer   */  rw.writeLock().unlock();`,
    note: 'Call lock() just BEFORE try, not inside it: if lock() itself fails, finally must not call unlock() on a lock you never acquired.',
  },
  example: {
    title: 'ReentrantLock, tryLock with timeout and a read-write cache',
    code: `import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class LocksDemo {
    static class Account {
        private final Lock lock = new ReentrantLock();
        private int balance = 0;

        void deposit(int amount) {
            lock.lock();
            try {
                balance += amount;
            } finally {
                lock.unlock();           // ALWAYS unlock in finally
            }
        }
        int balance() {
            lock.lock();
            try { return balance; } finally { lock.unlock(); }
        }
    }

    static class PriceCache {
        private final Map<String, Integer> prices = new HashMap<>();
        private final ReadWriteLock rw = new ReentrantReadWriteLock();

        Integer get(String key) {
            rw.readLock().lock();        // many readers at once
            try { return prices.get(key); } finally { rw.readLock().unlock(); }
        }
        void put(String key, int value) {
            rw.writeLock().lock();       // writer is exclusive
            try { prices.put(key, value); } finally { rw.writeLock().unlock(); }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account acc = new Account();
        Thread t1 = new Thread(() -> { for (int i = 0; i < 5000; i++) acc.deposit(1); });
        Thread t2 = new Thread(() -> { for (int i = 0; i < 5000; i++) acc.deposit(1); });
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("Balance: " + acc.balance());

        ReentrantLock printerLock = new ReentrantLock();
        CountDownLatch held = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        Thread holder = new Thread(() -> {
            printerLock.lock();
            try {
                held.countDown();        // tell main: I own the lock now
                release.await();         // keep it until main says so
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                printerLock.unlock();
            }
        });
        holder.start();
        held.await();

        boolean first = printerLock.tryLock(200, TimeUnit.MILLISECONDS);
        System.out.println("tryLock while busy: " + first);
        release.countDown();
        holder.join();
        boolean second = printerLock.tryLock(200, TimeUnit.MILLISECONDS);
        System.out.println("tryLock after release: " + second);
        if (second) printerLock.unlock();

        PriceCache cache = new PriceCache();
        cache.put("laptop", 55000);
        System.out.println("Cached laptop price: " + cache.get("laptop"));
        System.out.println("Fair lock? " + new ReentrantLock(true).isFair());
    }
}`,
    output: `Balance: 10000
tryLock while busy: false
tryLock after release: true
Cached laptop price: 55000
Fair lock? true`,
    lineByLine: [
      { lines: '1-8', text: 'Imports: the lock types live in java.util.concurrent.locks; CountDownLatch and TimeUnit in java.util.concurrent.' },
      { lines: '12', text: 'Each Account owns a private ReentrantLock, typed as the Lock interface.' },
      { lines: '15-22', text: 'The standard idiom: lock() right before try, the critical section inside, unlock() in finally so the lock is released even if an exception is thrown.' },
      { lines: '23-26', text: 'Reads also take the lock, so they see the latest balance (same visibility rule as synchronized).' },
      { lines: '29-31', text: 'A cache backed by a plain HashMap, protected by a ReentrantReadWriteLock.' },
      { lines: '33-36', text: 'get() takes the shared read lock: many threads can read at the same time as long as no writer holds the write lock.' },
      { lines: '37-40', text: 'put() takes the exclusive write lock: it waits until all readers leave, and blocks new readers while writing.' },
      { lines: '44-49', text: 'Two threads deposit 1 rupee 5000 times each. With the lock, no update is lost: 10000.' },
      { lines: '51-53', text: 'A second lock and two latches used to control timing exactly, so the output is deterministic.' },
      { lines: '54-64', text: 'The holder thread takes printerLock, signals "held", then keeps the lock until main counts down "release". unlock() is in finally.' },
      { lines: '65-66', text: 'main starts the holder and waits until it definitely owns the lock.' },
      { lines: '68-69', text: 'tryLock with a 200 ms timeout. The lock is busy for the whole period, so it returns false instead of waiting forever.' },
      { lines: '70-71', text: 'main lets the holder release the lock and waits for it to finish.' },
      { lines: '72-74', text: 'Now tryLock succeeds and returns true. Because main acquired it, main must unlock it.' },
      { lines: '76-78', text: 'Write once with the write lock, then read with the read lock.' },
      { lines: '79', text: 'new ReentrantLock(true) creates a fair lock; isFair() confirms it.' },
    ],
  },
  execution: [
    't1 and t2 call deposit() in parallel. Each call does lock() (CAS on the AQS state; if busy, the thread is queued and parked), adds 1, and unlocks in finally, waking the next queued thread.',
    'After both joins, main reads the balance under the lock and prints 10000.',
    'main starts the holder thread and blocks on held.await(). The holder locks printerLock and counts down, so main continues knowing the lock is taken.',
    'main calls tryLock(200 ms). The holder is parked on release.await() and still owns the lock, so after 200 ms tryLock gives up and returns false.',
    'main counts down release. The holder wakes, its finally block unlocks printerLock, and the thread ends. main\'s join() returns.',
    'The second tryLock finds the lock free and returns true immediately. main unlocks it.',
    'The cache put takes the write lock, the get takes the read lock, and 55000 is printed. Finally a fair lock is created and isFair() prints true.',
  ],
  animation: 'threads',
  diagram: {
    title: 'ReentrantLock acquisition paths and ReadWriteLock',
    ascii: `                 lock()            tryLock()          tryLock(200ms)       lockInterruptibly()
                   │                   │                    │                      │
                   ▼                   ▼                    ▼                      ▼
             ┌───────────┐       ┌───────────┐        ┌───────────┐          ┌───────────┐
   free? ───▶│  acquire  │       │  acquire  │        │  acquire  │          │  acquire  │
             └───────────┘       └───────────┘        └───────────┘          └───────────┘
   busy? ───▶ wait forever        return false        wait ≤ 200ms,          wait, but
              (not interruptible)  immediately         then return false      interrupt() →
                                                                              InterruptedException

  AQS inside ReentrantLock:  state=holdCount  owner=T1   queue: T2 ─▶ T3 ─▶ T4  (parked)

  ReentrantReadWriteLock
     readers:  R1 R2 R3  ──┐  can hold read lock TOGETHER
                           ├──▶ [ shared data ]
     writer:   W          ─┘  write lock = EXCLUSIVE (no readers, no other writers)
     write → read  (downgrade)  OK      read → write (upgrade)  BLOCKS FOREVER

  ┌────────────────────────┬───────────────────────┬─────────────────────────────┐
  │ Feature                │ synchronized          │ ReentrantLock               │
  ├────────────────────────┼───────────────────────┼─────────────────────────────┤
  │ Reentrant              │ yes                   │ yes                         │
  │ Release                │ automatic             │ manual, unlock() in finally │
  │ Timeout / try          │ no                    │ tryLock(), tryLock(t, unit) │
  │ Interruptible wait     │ no                    │ lockInterruptibly()         │
  │ Fairness option        │ no                    │ new ReentrantLock(true)     │
  │ Wait conditions        │ 1 (wait/notify)       │ many (newCondition())       │
  │ Inspect state          │ Thread.holdsLock(obj) │ isLocked, getHoldCount, ... │
  │ Scope                  │ block / method        │ can span methods            │
  │ Visibility guarantee   │ happens-before        │ happens-before (same)       │
  └────────────────────────┴───────────────────────┴─────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Forgetting unlock(), or calling it outside finally.', fix: 'Always lock(); try { ... } finally { unlock(); }. An exception without finally leaves the lock held forever.' },
    { mistake: 'Putting lock() inside the try block.', fix: 'Call lock() immediately before try. If lock() is inside try and fails, finally calls unlock() on a lock you do not hold and throws IllegalMonitorStateException, hiding the real error.' },
    { mistake: 'Ignoring the boolean returned by tryLock() and continuing as if you own the lock.', fix: 'Use if (lock.tryLock(...)) { try { ... } finally { unlock(); } } else { handle busy }. Only unlock what you acquired.' },
    { mistake: 'Calling unlock() as many times as you like.', fix: 'unlock() exactly once per successful lock(). Unlocking a lock you do not hold throws IllegalMonitorStateException.' },
    { mistake: 'Trying to upgrade a read lock to a write lock in ReentrantReadWriteLock.', fix: 'Release the read lock first, then take the write lock and re-check the state (or use StampedLock.tryConvertToWriteLock).' },
    { mistake: 'Using a fair lock everywhere "to be safe".', fix: 'Fair locks have much lower throughput. Use the default non-fair lock unless starvation is a measured problem.' },
    { mistake: 'Choosing ReadWriteLock for tiny critical sections or write-heavy data.', fix: 'Its bookkeeping costs more than a plain lock in those cases. It pays off only when reads dominate and reads take some time. For maps, ConcurrentHashMap is usually better.' },
  ],
  realTimeUsage: [
    'ThreadPoolExecutor (behind Spring\'s ThreadPoolTaskExecutor and @Async) uses a ReentrantLock internally to guard its worker set, and ArrayBlockingQueue/LinkedBlockingQueue use ReentrantLock with notEmpty/notFull Conditions.',
    'For virtual threads on Java 21 to 23, many libraries (several JDBC drivers, HTTP clients and parts of the JDK) replaced synchronized with ReentrantLock around blocking I/O so virtual threads would not pin their carrier. That was a common reason to choose ReentrantLock in Spring Boot 3.2+ apps with spring.threads.virtual.enabled=true.',
    'Read-heavy in-memory caches (feature flags, currency rates, product categories) are often guarded by ReentrantReadWriteLock: request threads read, a @Scheduled refresh job writes.',
    'tryLock with a timeout is used to protect expensive one-at-a-time jobs inside a single instance, for example "only one cache rebuild at a time; if busy, skip". Across several instances, teams use distributed locks such as ShedLock (database-based) or Redis-based locks instead.',
    'StampedLock appears in performance-sensitive library code (for example geometry/point classes in its Javadoc example), rarely in business code.',
  ],
  interview: [
    {
      q: 'synchronized vs ReentrantLock: what are the differences and when do you choose each?',
      a: 'Both are reentrant and give mutual exclusion plus the same memory-visibility guarantees. synchronized is simpler: block-structured, released automatically, no finally needed. ReentrantLock adds tryLock (immediate or with timeout), lockInterruptibly, an optional fairness policy, multiple Condition objects, and inspection methods like isLocked and getHoldCount; but you must unlock in finally. Use synchronized by default for simple critical sections; choose ReentrantLock when you need timeouts, interruptibility, fairness or several conditions. On Java 21 to 23 it was also the way to avoid virtual-thread pinning during blocking I/O, which Java 24 largely fixed for synchronized.',
      followUps: ['Is ReentrantLock faster than synchronized?', 'What happens if you forget unlock()?'],
    },
    {
      q: 'How does tryLock help avoid deadlock?',
      a: 'A deadlock needs threads to wait forever while holding locks. With tryLock(timeout), a thread that cannot get the second lock within the timeout gives up, releases the locks it already holds, backs off (ideally a random delay) and retries, or reports failure. Waiting is no longer unbounded, so the circular wait cannot stay permanent. Consistent lock ordering is still the primary prevention technique.',
      followUps: ['What is livelock and how can tryLock retries cause it?', 'Why add random back-off?'],
    },
    {
      q: 'What is a Condition and how is it better than wait/notify?',
      a: 'A Condition, created with lock.newCondition(), is a wait set bound to a Lock. await() releases the lock and waits; signal()/signalAll() wake waiters. Rules are the same as wait/notify (hold the lock, loop on the condition). The advantage is that one lock can have several conditions, e.g. notFull for producers and notEmpty for consumers, so you wake only threads that can make progress instead of waking everyone with notifyAll. It also supports awaitUninterruptibly and timed awaits with deadlines.',
      followUps: ['How does ArrayBlockingQueue use Conditions?', 'What happens if you call await() without holding the lock?'],
    },
    {
      q: 'When would you use ReentrantReadWriteLock, and what are its pitfalls?',
      a: 'When data is read far more often than written and reads take long enough to benefit from running in parallel, for example a configuration or reference-data cache refreshed periodically. Pitfalls: no read-to-write upgrade (it deadlocks the thread); writers can be delayed by a steady stream of readers in non-fair mode; overhead is higher than a simple lock for short critical sections. Alternatives include ConcurrentHashMap, copy-on-write with a volatile reference to an immutable map, or StampedLock optimistic reads.',
      followUps: ['What is lock downgrading?', 'How does StampedLock\'s optimistic read work?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Where should unlock() be called when using a ReentrantLock?',
      options: ['At the start of the method', 'Only when no exception occurs', 'Anywhere; the JVM releases it automatically', 'In a finally block right after the try that follows lock()'], answer: 3,
      explanation: 'Explicit locks are not released automatically. finally guarantees release even when an exception is thrown.',
      whyWrong: ['Unlocking before the work defeats the purpose.', 'Then an exception would leave the lock held forever.', 'Only synchronized is released automatically.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What does lock.tryLock(1, TimeUnit.SECONDS) return if the lock stays busy for that second?',
      options: ['It throws TimeoutException', 'false', 'true', 'It waits forever'], answer: 1,
      explanation: 'tryLock returns a boolean: true if acquired, false if the timeout elapsed.',
      whyWrong: ['It returns false; it does not throw TimeoutException (it can throw InterruptedException).', '', 'true means it got the lock.', 'The whole point of the timeout is not to wait forever.'],
    },
    {
      difficulty: 'BASIC', question: 'In which package are ReentrantLock and ReadWriteLock?',
      options: ['java.util.concurrent.locks', 'java.lang', 'java.util', 'java.lang.thread'], answer: 0,
      explanation: 'Lock, ReentrantLock, ReadWriteLock, ReentrantReadWriteLock, Condition and StampedLock are all in java.util.concurrent.locks.',
      whyWrong: ['', 'java.lang has Thread and Object, not these locks.', 'They are in a sub-package of java.util.concurrent.', 'There is no such package.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `ReentrantLock lock = new ReentrantLock();
lock.lock();
lock.lock();
System.out.print(lock.getHoldCount());
lock.unlock();
System.out.print(lock.getHoldCount());
System.out.println(lock.isLocked());`,
      options: ['21false', '11true', '21true', 'The second lock() deadlocks'], answer: 2,
      explanation: 'The lock is reentrant: the hold count goes to 2. After one unlock it is 1, so the lock is still held and isLocked() is true.',
      whyWrong: ['With hold count 1 the lock is still locked.', 'The second lock() by the same thread increases the count to 2.', '', 'A thread never blocks on a ReentrantLock it already holds.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'With a ReentrantReadWriteLock, which is true?',
      options: [
        'Only one reader at a time',
        'Many threads can hold the read lock at once, but the write lock is exclusive',
        'Readers and a writer can run together',
        'The write lock can be held by many threads',
      ], answer: 1,
      explanation: 'Read lock = shared, write lock = exclusive (no readers and no other writers).',
      whyWrong: ['Read locks are shared.', '', 'A writer excludes all readers.', 'Only one writer at a time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is a key advantage of Condition over wait/notify?',
      options: [
        'await() does not need the lock to be held',
        'Spurious wakeups cannot happen',
        'It works without any lock',
        'One Lock can have several Conditions, so you can wake only the right group of threads',
      ], answer: 3,
      explanation: 'For example a bounded queue uses notFull and notEmpty on the same lock.',
      whyWrong: ['await() must be called while holding the lock.', 'Spurious wakeups are still possible; use a while loop.', 'Conditions are created from and tied to a Lock.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `ReentrantLock lock = new ReentrantLock();
try {
    lock.unlock();
    System.out.println("unlocked");
} catch (IllegalMonitorStateException e) {
    System.out.println("IMSE");
}`,
      options: ['IMSE', 'unlocked', 'Nothing; unlock() is ignored', 'Compilation error'], answer: 0,
      explanation: 'Calling unlock() when the current thread does not hold the lock throws IllegalMonitorStateException.',
      whyWrong: ['', 'The exception is thrown before the print.', 'It is not ignored.', 'This compiles; the error is at runtime.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
rw.readLock().lock();
boolean upgraded = rw.writeLock().tryLock();
System.out.println("upgraded = " + upgraded);
rw.readLock().unlock();
rw.writeLock().lock();
boolean downgraded = rw.readLock().tryLock();
System.out.println("downgraded = " + downgraded);`,
      options: [
        'upgraded = true, downgraded = true',
        'upgraded = true, downgraded = false',
        'upgraded = false, downgraded = true',
        'upgraded = false, downgraded = false',
      ], answer: 2,
      explanation: 'Read-to-write upgrade is not supported, so tryLock() on the write lock fails (a plain writeLock().lock() would block forever). Write-to-read downgrade is allowed, so the read lock is acquired.',
      whyWrong: ['Upgrading from read to write is not allowed.', 'Upgrade fails, and downgrade succeeds.', '', 'A writer may acquire the read lock (downgrading).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which requirement is a good reason to choose ReentrantLock over synchronized?',
      options: [
        'You want the lock released automatically on exceptions',
        'You want the shortest possible code',
        'You need a static method lock',
        'You need to give up after a timeout or let a waiting thread be interrupted',
      ], answer: 3,
      explanation: 'tryLock(timeout) and lockInterruptibly() are features synchronized does not have.',
      whyWrong: ['That is an advantage of synchronized; ReentrantLock needs finally.', 'synchronized is shorter.', 'static synchronized already does that.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the trade-off of new ReentrantLock(true)?',
      options: [
        'It allows two owners at once',
        'Longest-waiting threads get the lock first (less starvation), but throughput is usually lower',
        'It makes the lock non-reentrant',
        'It removes the need for unlock()',
      ], answer: 1,
      explanation: 'Fair ordering costs performance because barging is not allowed and more thread hand-offs happen.',
      whyWrong: ['A ReentrantLock is always exclusive.', '', 'Fairness does not affect reentrancy.', 'You must still unlock in finally.'],
    },
  ],
  keyDefinitions: [
    { term: 'Lock', meaning: 'Interface for explicit locks: lock, unlock, tryLock, lockInterruptibly, newCondition.' },
    { term: 'ReentrantLock', meaning: 'Reentrant mutual-exclusion lock with optional fairness, timed and interruptible acquisition.' },
    { term: 'tryLock', meaning: 'Attempt to acquire immediately or within a timeout; returns true or false.' },
    { term: 'Fair lock', meaning: 'Grants the lock to the longest-waiting thread; avoids starvation at a throughput cost.' },
    { term: 'Condition', meaning: 'A wait set bound to a Lock: await(), signal(), signalAll().' },
    { term: 'ReadWriteLock', meaning: 'A pair of locks: shared read lock and exclusive write lock.' },
    { term: 'StampedLock', meaning: 'Java 8 lock with write, read and optimistic-read modes using long stamps; not reentrant.' },
    { term: 'AQS', meaning: 'AbstractQueuedSynchronizer: state + FIFO wait queue that most j.u.c. synchronizers are built on.' },
  ],
  importantNotes: [
    'lock(); try { ... } finally { unlock(); } — no exceptions to this rule.',
    'Only unlock if you actually acquired (check the tryLock result).',
    'ReentrantLock = same visibility guarantees as synchronized, plus extra features.',
    'Fairness is opt-in and slower.',
    'ReentrantReadWriteLock: downgrade OK, upgrade blocks forever.',
    'StampedLock is not reentrant; never re-acquire it in the same thread.',
    'Default choice for simple cases is still synchronized; reach for Lock when you need its features.',
  ],
  quickRevision: [
    'Lock API: lock, unlock, tryLock(), tryLock(t, unit), lockInterruptibly, newCondition.',
    'Condition: await/signal/signalAll, many per lock.',
    'ReadWriteLock: many readers OR one writer; good for read-heavy caches.',
    'synchronized: simple, auto-release. ReentrantLock: timeout, interruptible, fair, conditions, manual release.',
  ],
}
