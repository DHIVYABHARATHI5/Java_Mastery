import type { Lesson } from '../types'

export const raceConditions: Lesson = {
  slug: 'm7-race-conditions',
  javaVersion: 'Java 5+ (java.util.concurrent), examples run on Java 21/25',
  readMinutes: 22,
  kidExplanation:
    'Two kids share one piggy bank and a notebook where they write how many coins are inside. The notebook says 10. Riya reads "10", walks away to find a pencil, and plans to write "11" after adding her coin. While she is away, Arjun also reads "10", adds his coin and writes "11". Riya comes back and also writes "11". Two coins went in, but the notebook says 11, not 12. One coin "disappeared" from the count. That is a race condition: two people raced to update the same thing, and because they did not take turns, one update was lost.',
  simplerExplanation:
    'Imagine one whiteboard in a classroom showing "Chocolates left: 1". Two kids look at it at the same moment, both see 1, both run to the box, and both promise their friends a chocolate. Only one chocolate exists. The problem is not the kids, it is that "looking" and "taking" were two separate steps with a gap in between. Second example: two cashiers sell the last concert ticket at the same second because both screens showed "1 seat left". The fix in both cases is a rule: only one person may look-and-take at a time (a lock), or the taking must happen in one single unbreakable step (an atomic operation).',
  definition:
    'A race condition is a bug where the correctness of a program depends on the timing or interleaving of two or more threads that access shared mutable data, and at least one of them writes. Typical shapes are read-modify-write (count++) and check-then-act (if (!map.containsKey(k)) map.put(k, v)). Because the steps are not atomic, another thread can run in the gap and the result becomes wrong, usually only sometimes.',
  why: [
    'Race conditions are the most common concurrency bug in real back-end systems: lost updates, duplicate records, negative stock and double bookings all come from them.',
    'They are intermittent: the code passes every unit test on your laptop and fails under real production load, which makes them expensive to find later.',
    'Understanding "read-modify-write" and "check-then-act" lets you spot unsafe code during code review, before it ships.',
    'Every fix you will learn later (synchronized, Lock, Atomic classes, ConcurrentHashMap, database locking) exists to solve exactly this problem.',
    'Interviewers almost always ask "Is count++ thread-safe?" and "How do you prevent overselling?" in Java back-end rounds.',
  ],
  realWorld: {
    title: 'Overselling the last phone in a flash sale',
    text: 'An e-commerce site has 1 phone left. Two requests arrive on two different server threads at the same millisecond. Both run "SELECT stock" and see 1. Both check "stock > 0" (true), both create an order, and both run "UPDATE stock = 0". Two customers paid for one phone. The same pattern causes double-booked hotel rooms, cinema seats sold twice and wallets that go negative. Inside one JVM you fix it with synchronized, AtomicInteger or ConcurrentHashMap.merge. Across many servers sharing a database you need database-level protection: an atomic UPDATE ... SET stock = stock - 1 WHERE id = ? AND stock > 0, a pessimistic row lock (SELECT ... FOR UPDATE), a unique constraint, or optimistic locking with a @Version column in JPA.',
  },
  internal: [
    'count++ looks like one statement but compiles to several bytecodes. For a static field it is: getstatic (READ the current value), iconst_1 + iadd (MODIFY: add 1), putstatic (WRITE the new value back). A thread can be paused between any of them.',
    'Threads are scheduled by the operating system. A thread can be pre-empted after the READ and before the WRITE; meanwhile another thread reads the same old value. When both write back, one increment is overwritten. This is called a lost update.',
    'On multi-core CPUs each core has caches and the JIT compiler may keep a field in a register. Without synchronization there is no guarantee that one thread even sees another thread\'s latest write (a visibility problem). So unsafe code can be wrong for two reasons: interleaving AND stale values.',
    'synchronized makes the whole block mutually exclusive (one thread at a time per lock object) and also creates a happens-before edge: everything a thread did before releasing the lock is visible to the next thread that acquires it.',
    'AtomicInteger.incrementAndGet() does not use a lock. It uses a CPU compare-and-swap (CAS) instruction: "set to 11 only if it is still 10". If another thread changed it, the CAS fails and the operation retries. The read-modify-write becomes one indivisible step. (On HotSpot/x86 it typically compiles down to a single LOCK XADD instruction.)',
    'ConcurrentHashMap.merge(key, 1, Integer::sum) and compute/computeIfAbsent run the whole read-modify-write for one key atomically inside the map, so two threads cannot both see the old value for that key.',
    'Check-then-act races cannot be fixed by making each call thread-safe on its own. containsKey() and put() are each safe on a ConcurrentHashMap, but the gap between them is not. You need one atomic call (putIfAbsent, computeIfAbsent) or a lock around both.',
    'volatile only fixes visibility, not atomicity. A volatile int count with count++ still loses updates, because read and write are still two separate steps.',
  ],
  syntax: {
    code: `// 1. Read-modify-write: count++ is really three steps
int tmp = count;     // READ
tmp = tmp + 1;       // MODIFY
count = tmp;         // WRITE   <- another thread may run between any two lines

// 2. Check-then-act (broken even on a ConcurrentHashMap)
if (!map.containsKey(user)) {      // CHECK
    map.put(user, new Session());  // ACT  <- another thread may put in between
}

// Fixes
synchronized (lock) { count++; }                 // lock: one thread at a time
atomicCount.incrementAndGet();                   // lock-free atomic CAS
map.merge(key, 1, Integer::sum);                 // atomic per-key update
map.computeIfAbsent(user, u -> new Session());   // atomic check-then-act`,
    note: 'Ask two questions about any shared variable: "Is more than one thread touching it?" and "Is anyone writing?". If both are yes, the update must be atomic and visible.',
  },
  example: {
    title: 'Two threads, 20,000 increments: three correct fixes',
    code: `import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class RaceFixes {
    static int unsafeCount = 0;          // count++ here is NOT atomic
    static int syncCount = 0;
    static final Object LOCK = new Object();
    static final AtomicInteger atomicCount = new AtomicInteger();
    static final ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>();

    static void work() {
        for (int i = 0; i < 10_000; i++) {
            unsafeCount++;                       // read, add 1, write back
            synchronized (LOCK) { syncCount++; } // one thread at a time
            atomicCount.incrementAndGet();       // hardware compare-and-swap
            stock.merge("apple", 1, Integer::sum); // atomic per key
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(RaceFixes::work);
        Thread t2 = new Thread(RaceFixes::work);
        t1.start();
        t2.start();
        t1.join();
        t2.join();

        // unsafeCount is often less than 20000 and changes every run,
        // so we deliberately do not print its value here.
        System.out.println("Expected      : 20000");
        System.out.println("synchronized  : " + syncCount);
        System.out.println("AtomicInteger : " + atomicCount.get());
        System.out.println("merge()       : " + stock.get("apple"));
        System.out.println("Unsafe <= 20000? " + (unsafeCount <= 20000));
    }
}`,
    output: `Expected      : 20000
synchronized  : 20000
AtomicInteger : 20000
merge()       : 20000
Unsafe <= 20000? true`,
    lineByLine: [
      { lines: '1-2', text: 'Imports the two thread-safe helpers from java.util.concurrent.' },
      { lines: '5', text: 'A plain static int shared by both threads. Incrementing it from two threads is a race condition.' },
      { lines: '6-7', text: 'syncCount will only be changed while holding the LOCK object\'s monitor.' },
      { lines: '8', text: 'AtomicInteger wraps an int and offers atomic operations based on compare-and-swap.' },
      { lines: '9', text: 'A ConcurrentHashMap used like an inventory counter keyed by product name.' },
      { lines: '11-12', text: 'Each thread runs work(), which loops 10,000 times, so two threads should produce 20,000.' },
      { lines: '13', text: 'The buggy line: read, add 1, write back. Two threads can read the same value and one increment is lost.' },
      { lines: '14', text: 'Fix 1: synchronized block. Only one thread can be inside it at a time, and the change is visible to the next thread that takes the lock.' },
      { lines: '15', text: 'Fix 2: incrementAndGet() performs the read-modify-write as one atomic step, without a lock.' },
      { lines: '16', text: 'Fix 3: merge() atomically does "old value + 1" for the key "apple" (or inserts 1 the first time).' },
      { lines: '21-24', text: 'Create two threads running the same work and start them. From here they run in parallel.' },
      { lines: '25-26', text: 'join() makes main wait until both threads finish. It also guarantees main sees all their writes (happens-before).' },
      { lines: '28-29', text: 'We never print unsafeCount itself: it is usually below 20000 and different every run (for example 13742, then 18011).' },
      { lines: '30-33', text: 'The three fixed counters are always exactly 20000.' },
      { lines: '34', text: 'The only thing that is reliably true about the unsafe counter: lost updates can only lower it, so it is never above 20000.' },
    ],
  },
  execution: [
    'main starts. All counters are 0 and the map is empty.',
    't1.start() and t2.start() put two new threads on the CPU. Both begin executing work() at roughly the same time.',
    'On line 13, both threads may read unsafeCount = 500 at the same moment, both compute 501 and both write 501. Two increments happened, the counter moved by one. This repeats many times, so the final value is usually well below 20000.',
    'On line 14, a thread must acquire LOCK\'s monitor. If the other thread holds it, this thread blocks until it is released. So the increments are strictly one after another: no lost updates.',
    'On line 15, each thread executes a CAS: "if the value is still 500, set it to 501". If the other thread got there first, the CAS fails and the thread retries with the new value. Every increment eventually succeeds exactly once.',
    'On line 16, merge locks only the bin for "apple" internally and applies Integer::sum atomically.',
    'main waits at t1.join() and t2.join(). After both return, main is guaranteed to see the final values of all fields.',
    'main prints 20000 three times for the fixed versions and "true" for the only safe statement about the unsafe counter. Output is identical on every run.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Lost update: two threads interleave count++ (count starts at 10)',
    ascii: ` time │ Thread A                 │ Thread B                 │ count in memory
──────┼──────────────────────────┼──────────────────────────┼────────────────
  t1  │ READ  count  -> 10       │                          │ 10
  t2  │                          │ READ  count  -> 10       │ 10
  t3  │ ADD   10 + 1 = 11        │                          │ 10
  t4  │                          │ ADD   10 + 1 = 11        │ 10
  t5  │ WRITE 11                 │                          │ 11
  t6  │                          │ WRITE 11                 │ 11   <- should be 12!
──────┴──────────────────────────┴──────────────────────────┴────────────────
  Two increments, one result: B overwrote A's update (LOST UPDATE)

 With a lock:      A: [READ ADD WRITE] ──▶ B waits ──▶ B: [READ ADD WRITE]  = 12
 With CAS:         A: CAS(10→11) ok      B: CAS(10→11) FAILS → retry CAS(11→12) ok

 Check-then-act on stock = 1:
   A: if (stock > 0) ✔ ─────────────┐
   B: if (stock > 0) ✔ ──────┐      │
   B: stock-- → 0, create order     │
   A: stock-- → -1, create order  ◀─┘   two orders, one item (OVERSOLD)`,
  },
  mistakes: [
    { mistake: 'Believing count++ is atomic because it is "one line".', fix: 'It is read-modify-write (three steps). Use AtomicInteger/LongAdder, a synchronized block, or a Lock.' },
    { mistake: 'Marking the counter volatile and assuming the race is fixed.', fix: 'volatile gives visibility, not atomicity. volatile count++ still loses updates. Use an Atomic class or a lock.' },
    { mistake: 'Writing if (!map.containsKey(k)) map.put(k, v) on a ConcurrentHashMap and calling it thread-safe.', fix: 'Each call is safe, but the pair is not. Use putIfAbsent, computeIfAbsent or merge, which do the check and the act in one atomic call.' },
    { mistake: 'Locking on different objects, e.g. synchronized (new Object()) { count++; } or each thread using its own lock.', fix: 'All threads that touch the same data must lock on the SAME object. A new Object() per call protects nothing.' },
    { mistake: 'Fixing the race in Java (synchronized) when the application runs on 3 servers behind a load balancer.', fix: 'A JVM lock only protects one JVM. For shared database rows use atomic SQL updates, SELECT ... FOR UPDATE, unique constraints or optimistic locking with @Version.' },
    { mistake: 'Trusting a green test that ran the concurrent code once.', fix: 'Races are timing-dependent. Review code for shared mutable state, and stress-test with many threads and iterations (or tools like jcstress) instead of relying on one run.' },
  ],
  realTimeUsage: [
    'Spring beans are singletons by default: one @Service instance serves all request threads. An instance field like private int requestCount in a @Service or @RestController is shared and racy. Keep beans stateless, or use AtomicLong/LongAdder for metrics.',
    'JPA optimistic locking: add @Version private Long version; to an entity. Hibernate issues UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?. If another transaction updated the row first, zero rows match and Hibernate throws an OptimisticLockException (Spring wraps it as ObjectOptimisticLockingFailureException), so the caller can retry or show "seat already taken".',
    'Pessimistic locking in Spring Data JPA: @Lock(LockModeType.PESSIMISTIC_WRITE) on a repository method makes Hibernate use SELECT ... FOR UPDATE, so a second booking transaction waits until the first commits.',
    'Atomic SQL for inventory: @Modifying @Query("update Product p set p.stock = p.stock - 1 where p.id = :id and p.stock > 0"), then check that the returned row count is 1. The database does the check-then-act in one statement.',
    'Unique constraints (for example on (show_id, seat_no)) are the last line of defence against double booking: even if two threads race, the database rejects the second insert with a constraint violation.',
    'In-memory caches and counters in Spring apps commonly use ConcurrentHashMap.computeIfAbsent for lazy loading and merge/LongAdder for counting, exactly as in this lesson.',
  ],
  interview: [
    {
      q: 'What is a race condition? Is count++ thread-safe?',
      a: 'A race condition is when the result depends on the unpredictable interleaving of threads that share mutable data and at least one writes. count++ is not thread-safe because it is read-modify-write: read the value, add one, write it back. Two threads can read the same value and both write value + 1, so one update is lost. Fix it with AtomicInteger.incrementAndGet(), LongAdder for heavily contended counters, or by guarding it with synchronized or a Lock.',
      followUps: ['Does making the field volatile fix count++?', 'What is the difference between AtomicInteger and LongAdder?', 'What is compare-and-swap?'],
    },
    {
      q: 'What is a check-then-act race? Give an example and the fix.',
      a: 'Check-then-act is deciding based on a check and then acting, while the state can change in between. Examples: if (!map.containsKey(k)) map.put(k, v); lazy singleton creation with if (instance == null) instance = new X(); or if (stock > 0) stock--. Even if each call is thread-safe, the gap between check and act is not. Fix it by making both steps one atomic operation: putIfAbsent/computeIfAbsent on ConcurrentHashMap, a synchronized block covering both, or for databases a single conditional UPDATE or a unique constraint.',
      followUps: ['Why is double-checked locking broken without volatile?', 'Is Collections.synchronizedMap enough for check-then-act?'],
    },
    {
      q: 'How do you prevent double booking or overselling when the app runs on several servers?',
      a: 'In-JVM locks do not help across servers, so protect the shared data in the database. Options: an atomic conditional update (UPDATE ... SET stock = stock - 1 WHERE id = ? AND stock > 0 and check the affected-row count); pessimistic locking with SELECT ... FOR UPDATE (JPA PESSIMISTIC_WRITE); optimistic locking with a JPA @Version column, where a concurrent change causes an OptimisticLockException that you retry or report; and unique constraints such as (show_id, seat_no). For cross-service workflows people also use distributed locks (for example Redis-based) carefully, but the database guarantee should remain the source of truth.',
      followUps: ['When would you choose optimistic over pessimistic locking?', 'What happens to the losing transaction with @Version?', 'What isolation level does your database use by default?'],
    },
    {
      q: 'Your test runs a multi-threaded counter 10 times and always gets the right answer. Is the code correct?',
      a: 'Not necessarily. Race conditions depend on timing, core count, JIT optimisation and load, so passing runs prove very little. Correctness must come from reasoning: identify shared mutable state and make sure every access is protected by the same lock or is atomic, and that visibility is guaranteed (happens-before via locks, volatile, join, or concurrent collections). Then stress-test with many threads and iterations, and for low-level code use tools like OpenJDK jcstress.',
      followUps: ['What is a happens-before relationship?', 'Name three actions that create happens-before edges.'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is a race condition?',
      options: [
        'A thread that runs faster than other threads',
        'A compile error caused by two threads using the same variable',
        'A bug where the result depends on the timing/interleaving of threads accessing shared mutable data',
        'When the JVM runs out of threads',
      ], answer: 2,
      explanation: 'A race condition is a timing-dependent bug: threads interleave their reads and writes of shared data and the result is sometimes wrong.',
      whyWrong: ['Thread speed alone is not a bug.', 'The compiler does not detect races; the code compiles fine.', '', 'That is resource exhaustion, not a race.'],
    },
    {
      difficulty: 'BASIC', question: 'Which three steps make up count++ on a shared field?',
      options: ['Read, modify (add 1), write', 'Lock, add, unlock', 'Allocate, initialise, return', 'Check, sleep, act'], answer: 0,
      explanation: 'count++ reads the current value, adds one, and writes the result back. Another thread can run between the steps.',
      whyWrong: ['', 'count++ takes no lock on its own; that is exactly the problem.', 'Those are object-creation steps.', 'That is not how increment works.'],
    },
    {
      difficulty: 'BASIC', question: 'Which class gives you a lock-free, thread-safe increment?',
      options: ['Integer', 'StringBuilder', 'ArrayList', 'AtomicInteger'], answer: 3,
      explanation: 'AtomicInteger.incrementAndGet() uses compare-and-swap to update the value atomically.',
      whyWrong: ['Integer is immutable; counter = counter + 1 creates a new object and is still racy.', 'StringBuilder is not thread-safe and is for text.', 'ArrayList is not thread-safe.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `AtomicInteger n = new AtomicInteger(5);
System.out.println(n.incrementAndGet() + " " + n.getAndIncrement() + " " + n.get());`,
      options: ['6 7 7', '6 6 7', '5 6 7', '6 6 6'], answer: 1,
      explanation: 'incrementAndGet() makes it 6 and returns 6. getAndIncrement() returns the old value 6 and then makes it 7. get() returns 7.',
      whyWrong: ['getAndIncrement() returns the value BEFORE incrementing (6), not 7.', '', 'incrementAndGet() returns the NEW value, 6.', 'getAndIncrement() still increments, so get() returns 7.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Several threads run this on a shared ConcurrentHashMap. What is the best fix?',
      code: `if (!sessions.containsKey(userId)) {
    sessions.put(userId, new Session(userId));
}`,
      options: [
        'Make the map variable volatile',
        'Replace HashMap with ConcurrentHashMap (already done, so nothing to fix)',
        'Use sessions.computeIfAbsent(userId, Session::new)',
        'Call containsKey twice',
      ], answer: 2,
      explanation: 'This is check-then-act. computeIfAbsent does the check and the insert as one atomic operation for that key.',
      whyWrong: ['volatile on the reference does nothing for the compound action.', 'Each call is safe, but the gap between containsKey and put is not.', '', 'A second check still leaves a gap before put.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `ConcurrentHashMap<String, Integer> m = new ConcurrentHashMap<>();
m.merge("a", 1, Integer::sum);
m.merge("a", 1, Integer::sum);
m.merge("b", 5, Integer::sum);
System.out.println(m.get("a") + m.get("b"));`,
      options: ['7', '25', '2', 'NullPointerException'], answer: 0,
      explanation: 'The first merge inserts a=1, the second makes it 1+1=2; b is inserted as 5. Two Integers added numerically: 2 + 5 = 7.',
      whyWrong: ['', 'There is no String on the left, so + is numeric addition, not concatenation.', 'b is 5, which is added too.', 'Both keys exist, so get() never returns null here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A developer declares the shared counter as volatile int count and calls count++ from 4 threads. What is true?',
      options: [
        'It is now fully thread-safe',
        'It will not compile',
        'It throws ConcurrentModificationException',
        'Updates are visible, but increments can still be lost',
      ], answer: 3,
      explanation: 'volatile guarantees visibility and ordering, but count++ is still a separate read and write, so two threads can read the same value and lose an update.',
      whyWrong: ['volatile does not make compound actions atomic.', 'volatile int with ++ compiles fine.', 'That exception is for iterating collections while modifying them.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Why does this NOT fix the race?',
      code: `void increment() {
    synchronized (new Object()) {
        count++;
    }
}`,
      options: [
        'synchronized cannot be used inside a method',
        'Each call locks a brand-new object, so threads never wait for each other',
        'count must be static',
        'It does fix the race',
      ], answer: 1,
      explanation: 'Mutual exclusion only works when all threads lock the SAME object. A fresh lock per call is never contended.',
      whyWrong: ['synchronized blocks are allowed in any method.', '', 'Static or not, the lock object is the problem.', 'Threads still interleave, so updates are still lost.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Two users try to book the same seat on a Spring Boot app running on 3 instances. The Seat entity has @Version. What happens to the second commit?',
      options: [
        'Hibernate silently merges both bookings',
        'Both bookings succeed because each JVM has its own lock',
        'The UPDATE matches 0 rows because the version changed, and an optimistic-locking exception is thrown',
        'The database deadlocks',
      ], answer: 2,
      explanation: 'Hibernate adds "AND version = ?" to the UPDATE. The first commit bumps the version, so the second update matches no rows and Hibernate throws OptimisticLockException (wrapped by Spring as ObjectOptimisticLockingFailureException).',
      whyWrong: ['Hibernate never merges conflicting updates silently when @Version is present.', 'With @Version the database row check protects all instances.', '', 'Optimistic locking takes no long-held row locks, so it does not deadlock this way.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which SQL best prevents overselling the last item, even under concurrent requests?',
      options: [
        'UPDATE product SET stock = stock - 1 WHERE id = ? AND stock > 0, then check that 1 row was updated',
        'SELECT stock first, then UPDATE product SET stock = ? in the application',
        'Run the SELECT twice before updating',
        'Add an index on stock',
      ], answer: 0,
      explanation: 'The conditional UPDATE performs check and act atomically in the database. If the stock is already 0, zero rows are updated and the order is rejected.',
      whyWrong: ['', 'Read-then-write in the application is exactly the check-then-act race.', 'Reading twice still leaves a gap before the write.', 'An index helps speed, not correctness.'],
    },
  ],
  keyDefinitions: [
    { term: 'Race condition', meaning: 'Bug whose outcome depends on the timing/interleaving of threads accessing shared mutable state.' },
    { term: 'Read-modify-write', meaning: 'Compound action that reads a value, computes a new one and writes it back (count++, balance += x).' },
    { term: 'Check-then-act', meaning: 'Compound action that acts on the result of a check that may already be stale (if absent then put).' },
    { term: 'Lost update', meaning: 'One thread\'s write overwrites another\'s because both started from the same old value.' },
    { term: 'Atomic operation', meaning: 'An operation that happens completely or not at all; no other thread can see it half-done.' },
    { term: 'CAS (compare-and-swap)', meaning: 'CPU instruction: set the value to new only if it still equals expected; used by Atomic classes.' },
    { term: 'Optimistic locking', meaning: 'Detect conflicts at write time with a version column (JPA @Version) instead of locking rows up front.' },
  ],
  importantNotes: [
    'A race needs three things: shared data, more than one thread, and at least one writer. Remove any one (immutability, thread confinement, no writes) and the race disappears.',
    'count++, x += y, and if-absent-then-put are NOT atomic, even on a thread-safe collection.',
    'volatile = visibility only. It does not make count++ safe.',
    'All threads must use the same lock object for the same data.',
    'JVM locks protect one JVM. Multiple instances sharing a database need database-level protection (@Version, FOR UPDATE, conditional UPDATE, unique constraints).',
    'Never "prove" thread safety with a few passing runs; reason about it.',
  ],
  quickRevision: [
    'Race condition = result depends on thread timing.',
    'count++ = READ → MODIFY → WRITE; a gap anywhere = lost update.',
    'Check-then-act fix: putIfAbsent / computeIfAbsent / merge, or one lock around both steps.',
    'Fixes: synchronized, Lock, AtomicInteger/LongAdder, ConcurrentHashMap atomic methods.',
    'Multi-server: atomic SQL, SELECT ... FOR UPDATE, @Version, unique constraints.',
  ],
}
