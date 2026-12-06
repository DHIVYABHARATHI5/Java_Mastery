import type { Lesson } from '../types'

export const atomicClasses: Lesson = {
  slug: 'm7-atomic-classes',
  readMinutes: 22,
  kidExplanation:
    'Picture a jar of sweets with a number written on the lid: 5. You want to take one and change the lid to 4. A smart rule says: "You may write 4 only if the lid still says 5 when you write." If your friend already took a sweet and the lid now says 4, your write is refused, so you look again (4), and try to write 3. Nobody ever needs to lock the jar, and no sweet is ever counted twice. Atomic classes in Java work exactly like this lid rule: change the number only if it is still what I last saw, otherwise try again.',
  simplerExplanation:
    'Think of a ticket counter at a temple with a token machine. Every person presses the button and gets the next number: 1, 2, 3... Even if ten people press at the same moment, no two people ever get the same number and no number is skipped. AtomicInteger is that token machine. Second example: an online shared document says "Version 7". Your edit is saved only if the document is still Version 7; if someone saved Version 8 first, the app says "please reload and try again". That "save only if unchanged" check is compare-and-set.',
  definition:
    'Atomic classes (package java.util.concurrent.atomic) are thread-safe wrappers around a single variable, such as AtomicInteger, AtomicLong, AtomicBoolean and AtomicReference<V>. Their operations (incrementAndGet, compareAndSet, updateAndGet...) are performed as one indivisible step without using locks, built on the hardware compare-and-swap (CAS) instruction. They also have volatile visibility semantics: get() sees the latest value and set() is visible to other threads.',
  why: [
    'count++ on a plain or volatile int is three steps (read, add, write) and loses updates under concurrency. AtomicInteger.incrementAndGet() does it as one atomic step.',
    'They are lock-free: no thread ever blocks waiting for another, so there is no deadlock and no context-switch cost on the common path.',
    'compareAndSet lets you build your own lock-free logic: update only if nobody changed the value since you read it (optimistic concurrency, the same idea as JPA @Version).',
    'updateAndGet/accumulateAndGet let you apply any function atomically, e.g. "keep the maximum response time seen so far".',
    'LongAdder scales much better than AtomicLong when many threads hammer the same counter, which is common for metrics.',
  ],
  realWorld: {
    title: 'Online flight seat booking',
    text: 'Two passengers click seat 12A at the same moment. The system reads the seat as FREE for both. Passenger 1\'s request says "set 12A to BOOKED only if it is still FREE": it succeeds. Passenger 2\'s identical request finds the seat is now BOOKED, so it fails and the app shows other seats. No global lock on the aircraft was needed, just a conditional update. AtomicReference.compareAndSet and database optimistic locking both follow this pattern.',
  },
  internal: [
    'Compare-and-swap (CAS) is a single CPU instruction (LOCK CMPXCHG on x86, LDXR/STXR or CAS instructions on ARM). It takes a memory location, an expected value and a new value; it writes the new value only if the location still holds the expected value, and reports success or failure, all atomically.',
    'Since Java 9, the atomic classes are implemented with VarHandle (earlier with sun.misc.Unsafe). The value field inside AtomicInteger is a volatile int, so plain get()/set() already have volatile visibility.',
    'The CAS loop: read the current value, compute the new value, call compareAndSet(current, next). If it fails because another thread got in first, read again and retry. This is "optimistic": it assumes conflicts are rare and pays only when they happen. incrementAndGet() conceptually is this loop, though HotSpot uses a single atomic fetch-and-add instruction (LOCK XADD on x86) where available.',
    'getAndIncrement() returns the OLD value then adds 1 (like i++). incrementAndGet() adds 1 and returns the NEW value (like ++i). The same pattern exists for getAndUpdate/updateAndGet, getAndAccumulate/accumulateAndGet, getAndAdd/addAndGet.',
    'The functions passed to updateAndGet/accumulateAndGet may be called more than once if CAS fails and retries, so they must be side-effect free (no logging, no DB calls inside them).',
    'Under heavy contention, many threads keep failing CAS on the same memory location and retrying. LongAdder avoids this by keeping a base value plus an array of Cells; threads that collide are spread across different cells and sum() adds them up. Writes scale well; sum() is not an atomic snapshot while updates continue. (ConcurrentHashMap uses the same idea for its size counter.)',
    'ABA problem: thread 1 reads A, gets paused; thread 2 changes A→B→A; thread 1\'s CAS(A, X) succeeds because the value "looks unchanged", even though the state changed in between. AtomicStampedReference pairs the reference with an int stamp (version) and compares both, so a stale stamp makes the CAS fail. AtomicMarkableReference pairs it with a boolean instead.',
  ],
  syntax: {
    code: `AtomicInteger hits = new AtomicInteger();          // starts at 0
hits.incrementAndGet();                              // ++hits, returns new value
hits.getAndIncrement();                              // hits++, returns old value
hits.addAndGet(5);
boolean ok = hits.compareAndSet(expected, newValue); // CAS
hits.updateAndGet(x -> Math.max(x, latest));         // any pure function
hits.accumulateAndGet(10, Integer::sum);

// The CAS loop written by hand (what updateAndGet does for you):
int prev, next;
do {
    prev = hits.get();
    next = prev * 2;
} while (!hits.compareAndSet(prev, next));

AtomicReference<Config> current = new AtomicReference<>(initial);
LongAdder requests = new LongAdder();  requests.increment();  requests.sum();`,
    note: 'Also available: AtomicLong, AtomicBoolean, AtomicIntegerArray, AtomicLongArray, AtomicReferenceArray, AtomicIntegerFieldUpdater, LongAccumulator, DoubleAdder.',
  },
  example: {
    title: 'Atomic counter across 4 threads, CAS, update functions and ABA protection',
    code: `import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicStampedReference;
import java.util.concurrent.atomic.LongAdder;

public class AtomicDemo {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger hits = new AtomicInteger();
        LongAdder adder = new LongAdder();

        Thread[] workers = new Thread[4];
        for (int i = 0; i < workers.length; i++) {
            workers[i] = new Thread(() -> {
                for (int j = 0; j < 10_000; j++) {
                    hits.incrementAndGet();
                    adder.increment();
                }
            });
            workers[i].start();
        }
        for (Thread w : workers) w.join();
        System.out.println("AtomicInteger total = " + hits.get());
        System.out.println("LongAdder total     = " + adder.sum());

        AtomicInteger n = new AtomicInteger(5);
        System.out.println("getAndIncrement -> " + n.getAndIncrement() + ", now " + n.get());
        System.out.println("incrementAndGet -> " + n.incrementAndGet());
        System.out.println("CAS(7 -> 100)   -> " + n.compareAndSet(7, 100) + ", now " + n.get());
        System.out.println("CAS(7 -> 200)   -> " + n.compareAndSet(7, 200) + ", now " + n.get());
        System.out.println("updateAndGet x2 -> " + n.updateAndGet(x -> x * 2));
        System.out.println("accumulate +50  -> " + n.accumulateAndGet(50, Integer::sum));

        AtomicStampedReference<String> ref = new AtomicStampedReference<>("A", 0);
        int stamp = ref.getStamp();
        ref.compareAndSet("A", "B", stamp, stamp + 1);
        ref.compareAndSet("B", "A", stamp + 1, stamp + 2);
        boolean swapped = ref.compareAndSet("A", "C", stamp, stamp + 1);
        System.out.println("Stale stamp CAS succeeded? " + swapped
                + " (value " + ref.getReference() + ", stamp " + ref.getStamp() + ")");
    }
}`,
    output: `AtomicInteger total = 40000
LongAdder total     = 40000
getAndIncrement -> 5, now 6
incrementAndGet -> 7
CAS(7 -> 100)   -> true, now 100
CAS(7 -> 200)   -> false, now 100
updateAndGet x2 -> 200
accumulate +50  -> 250
Stale stamp CAS succeeded? false (value A, stamp 2)`,
    lineByLine: [
      { lines: '1-3', text: 'All atomic classes live in java.util.concurrent.atomic.' },
      { lines: '7', text: 'An AtomicInteger starting at 0, shared by all workers. It is effectively final, so the lambdas can capture it.' },
      { lines: '8', text: 'A LongAdder: same job as a counter, but spreads contention across internal cells.' },
      { lines: '10-19', text: 'Create and start 4 threads. Each one increments both counters 10,000 times. With a plain int++ the total would often be less than 40,000.' },
      { lines: '14', text: 'incrementAndGet() is atomic: the read, the +1 and the write happen as one step, so no update is lost.' },
      { lines: '15', text: 'adder.increment() adds 1 to one of the adder\'s cells.' },
      { lines: '20', text: 'join() every worker. After this, all increments are finished and visible to main, so the totals are exact and printed in a fixed order.' },
      { lines: '21-22', text: 'Both print 40000 every run. sum() adds the base plus all cells.' },
      { lines: '24-25', text: 'getAndIncrement() returns the old value 5, then n becomes 6 (like n++).' },
      { lines: '26', text: 'incrementAndGet() adds first, then returns the new value 7 (like ++n).' },
      { lines: '27', text: 'compareAndSet(7, 100): current value is 7, which matches, so it is replaced with 100 and returns true.' },
      { lines: '28', text: 'compareAndSet(7, 200): current value is 100, not 7, so nothing changes and it returns false. In real code you would re-read and retry.' },
      { lines: '29', text: 'updateAndGet applies the function atomically: 100 * 2 = 200.' },
      { lines: '30', text: 'accumulateAndGet(50, Integer::sum) combines current value and 50 with the function: 200 + 50 = 250.' },
      { lines: '32-33', text: 'A stamped reference holds a value "A" and a version stamp 0. We remember the stamp we saw.' },
      { lines: '34-35', text: 'Simulate another actor changing A→B→A. The value is back to "A" but the stamp is now 2.' },
      { lines: '36', text: 'Our CAS still expects stamp 0. A plain AtomicReference would succeed here (the ABA problem). The stamp mismatch makes it fail.' },
      { lines: '37-38', text: 'Prints false, the value is still A and the stamp is 2.' },
    ],
  },
  execution: [
    'main creates hits (0) and adder (0), then starts 4 worker threads.',
    'Each worker loops 10,000 times. On each incrementAndGet(), the CPU performs an atomic add on the shared value. If two cores try at the same instant, the hardware serialises them; neither update is lost.',
    'adder.increment() usually updates a base field; when threads collide, LongAdder creates cells and different threads update different cells, so they stop fighting over one memory location.',
    'main calls join() on each worker. join gives a happens-before edge, so main sees every increment. It prints 40000 for both counters.',
    'The single-threaded part shows each method\'s return value: 5 (old), 7 (new), true then false for CAS, 200 after doubling and 250 after adding 50.',
    'The ABA part: stamp starts at 0, two updates move it to 2, and the final CAS with the stale stamp 0 is rejected. The reference stays "A" with stamp 2.',
    'What the buggy version would do (not run): with "static int hits" and hits++ from 4 threads, increments interleave and the result is often less than 40000 and different on each run.',
  ],
  animation: 'threads',
  diagram: {
    title: 'The CAS retry loop: two threads incrementing the same AtomicInteger',
    ascii: `   shared value: 7
   ┌────────────────────────────┐      ┌────────────────────────────┐
   │ Thread T1                  │      │ Thread T2                  │
   │ prev = get()      → 7      │      │ prev = get()      → 7      │
   │ next = prev + 1   → 8      │      │ next = prev + 1   → 8      │
   │ CAS(7, 8)  ✔ value = 8     │      │                            │
   │                            │      │ CAS(7, 8)  ✘ (value is 8)  │
   │                            │      │ retry: prev = get() → 8    │
   │                            │      │ next = 9                   │
   │                            │      │ CAS(8, 9)  ✔ value = 9     │
   └────────────────────────────┘      └────────────────────────────┘
   No lock, no blocking, no lost update.   Final value 9 = 7 + 2.

   AtomicLong (one hot cell)       LongAdder (striped cells)
   ┌──────┐ ◀── T1 T2 T3 T4        base ┌──┐  cells ┌──┐┌──┐┌──┐
   │ 1234 │   all CAS here,             │10│        │ 7││ 9││ 5│ ◀ T1..T4 spread
   └──────┘   many retries              └──┘        └──┘└──┘└──┘
                                        sum() = 10 + 7 + 9 + 5 = 31`,
  },
  mistakes: [
    {
      mistake: 'Combining two atomic calls and expecting the whole thing to be atomic: if (count.get() < LIMIT) count.incrementAndGet();',
      fix: 'Between get() and incrementAndGet() another thread can increment, so the limit can be exceeded. Use one atomic operation: a CAS loop or count.getAndUpdate(x -> x < LIMIT ? x + 1 : x) and check the returned value.',
    },
    {
      mistake: 'Putting side effects (logging, sending emails, DB writes) inside updateAndGet or accumulateAndGet lambdas.',
      fix: 'The function can run several times when CAS retries. Keep it pure; perform side effects after the call, using the returned value.',
    },
    {
      mistake: 'Using two separate AtomicIntegers for values that must change together (e.g. min and max, or balance and transaction count).',
      fix: 'Each atomic is consistent alone, but readers can see one updated and not the other. Put both values in one immutable object (a record) and swap it with AtomicReference.compareAndSet, or use a lock.',
    },
    {
      mistake: 'Using AtomicLong for a metrics counter updated by hundreds of threads and seeing poor throughput.',
      fix: 'Use LongAdder (or Micrometer, which already uses adders). Keep AtomicLong when you need a value that is exact at every moment, like an ID sequence.',
    },
    {
      mistake: 'Using LongAdder to generate unique IDs.',
      fix: 'LongAdder has no incrementAndGet() and sum() is not a snapshot, so it cannot hand out unique numbers. Use AtomicLong.incrementAndGet() for sequences.',
    },
    {
      mistake: 'Ignoring the boolean result of compareAndSet.',
      fix: 'A false result means your update did NOT happen. Either retry in a loop or report the conflict.',
    },
  ],
  realTimeUsage: [
    'Spring Boot request counters: a simple AtomicLong or LongAdder field in a filter or interceptor counts requests; in production you would usually register a Micrometer Counter instead, e.g. meterRegistry.counter("orders.created").increment(). Micrometer\'s cumulative counter implementation keeps its value in a DoubleAdder, a sibling of LongAdder.',
    'Micrometer Gauges often observe an AtomicInteger: meterRegistry.gauge("jobs.active", activeJobs) where activeJobs is an AtomicInteger your code increments and decrements; Prometheus/Grafana then scrape it via Spring Boot Actuator.',
    'AtomicBoolean as a "run once" guard: if (started.compareAndSet(false, true)) { initialise(); } ensures initialisation runs exactly once even if two threads call it. Spring\'s AbstractApplicationContext tracks active/closed state with AtomicBoolean.',
    'AtomicReference to hot-swap configuration or a circuit-breaker state object without locks. Resilience4j\'s CircuitBreakerStateMachine holds its current state in an AtomicReference.',
    'Connection pools and servers: HikariCP\'s ConcurrentBag counts waiting threads with an AtomicInteger, and Tomcat\'s LimitLatch tracks the number of open connections with an AtomicLong.',
    'The same optimistic idea appears in JPA: @Version makes Hibernate run "UPDATE ... WHERE id = ? AND version = ?", which is a database-level compare-and-set; zero rows updated means someone else changed the row first.',
  ],
  interview: [
    {
      q: 'What is compare-and-swap (CAS) and how does AtomicInteger use it?',
      a: 'CAS is an atomic CPU instruction: given a memory location, an expected value and a new value, it writes the new value only if the location still holds the expected value, and reports whether it succeeded. AtomicInteger stores a volatile int and exposes compareAndSet. Read-modify-write operations are built as a loop: read current, compute next, CAS(current, next), retry on failure. It is lock-free and optimistic: no thread blocks, and work is only repeated when there was a real conflict. HotSpot may compile simple increments directly to an atomic add instruction.',
      followUps: ['What is the difference between lock-free and wait-free?', 'What happens to CAS performance under very high contention?', 'What is a VarHandle?'],
    },
    {
      q: 'What is the difference between incrementAndGet() and getAndIncrement()?',
      a: 'Both add 1 atomically. incrementAndGet() returns the value after the increment (like ++i). getAndIncrement() returns the value before the increment (like i++). With a value of 5, incrementAndGet returns 6 and getAndIncrement returns 5; in both cases the variable ends at 6. Use the "get-first" form when you need the old value, for example handing out zero-based slot numbers.',
      followUps: ['What do getAndUpdate and updateAndGet return?', 'Why must the function passed to updateAndGet be side-effect free?'],
    },
    {
      q: 'When would you use LongAdder instead of AtomicLong?',
      a: 'When many threads frequently update a counter and you read it rarely, such as metrics or statistics. LongAdder spreads updates over several cells to avoid CAS contention, so writes scale well, but sum() is not an atomic snapshot and it has no compareAndSet or incrementAndGet. Use AtomicLong when you need an exact current value on each update, e.g. ID generation or conditional updates.',
      followUps: ['How does LongAdder decide when to add cells?', 'What is LongAccumulator?', 'How does ConcurrentHashMap count its size?'],
    },
    {
      q: 'Explain the ABA problem. How do you solve it in Java?',
      a: 'A thread reads value A and prepares a CAS. Before it runs, other threads change A to B and back to A. The CAS succeeds because the value matches, but the world changed in between, which matters in lock-free stacks or when a reference is reused. Java offers AtomicStampedReference, which compares a reference plus an int stamp (version) that is bumped on every change, so a stale stamp makes CAS fail. AtomicMarkableReference uses a boolean mark. For counters ABA is usually harmless; it matters for pointer-based data structures.',
      followUps: ['Does garbage collection make ABA less likely in Java than in C++? Why?', 'How does JPA @Version relate to stamped references?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which package contains AtomicInteger, AtomicLong and LongAdder?',
      options: ['java.lang', 'java.util', 'java.util.concurrent.locks', 'java.util.concurrent.atomic'],
      answer: 3,
      explanation: 'All atomic variable classes and the adders/accumulators live in java.util.concurrent.atomic.',
      whyWrong: ['java.lang has Integer and Long, not atomics.', 'java.util has collections.', 'That package holds Lock, ReentrantLock, ReadWriteLock.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `AtomicInteger a = new AtomicInteger(10);
System.out.println(a.getAndIncrement() + " " + a.get());`,
      options: ['10 11', '11 11', '10 10', '11 10'],
      answer: 0,
      explanation: 'getAndIncrement returns the old value (10) and then the variable is 11. Expressions are evaluated left to right.',
      whyWrong: ['', 'That would be incrementAndGet() followed by get().', 'The increment does happen.', 'The returned value is the old one, and get() comes after.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What does compareAndSet(expected, newValue) do?',
      options: ['Always sets newValue and returns the old value', 'Compares the two arguments and returns the larger', 'Sets newValue only if the current value equals expected, and returns whether it succeeded', 'Locks the variable until the thread finishes'],
      answer: 2,
      explanation: 'CAS is a conditional atomic update: success (true) only if nobody changed the value from what you expected.',
      whyWrong: ['That is getAndSet().', 'It does not compare its two arguments with each other.', '', 'No lock is taken; it is lock-free.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `AtomicInteger c = new AtomicInteger(5);
boolean r1 = c.compareAndSet(5, 8);
boolean r2 = c.compareAndSet(5, 9);
System.out.println(r1 + " " + r2 + " " + c.get());`,
      options: ['true true 9', 'true false 8', 'false false 5', 'true false 9'],
      answer: 1,
      explanation: 'First CAS sees 5 and sets 8 (true). Second CAS expects 5 but finds 8, so it fails (false) and the value stays 8.',
      whyWrong: ['The second CAS cannot succeed because the value is no longer 5.', '', 'The first CAS matches the initial value 5.', 'A failed CAS does not change the value.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `AtomicInteger x = new AtomicInteger(3);
x.updateAndGet(v -> v * v);
x.accumulateAndGet(4, (p, q) -> p - q);
System.out.println(x.get());`,
      options: ['-5', '9', '12', '5'],
      answer: 3,
      explanation: 'updateAndGet: 3 * 3 = 9. accumulateAndGet calls f(current, given) = 9 - 4 = 5.',
      whyWrong: ['The current value is the first argument, so it is 9 - 4, not 4 - 9.', 'The accumulate step still runs.', 'The function subtracts, it does not add 3.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'When is LongAdder a better choice than AtomicLong?',
      options: ['Many threads update a counter frequently and it is read only occasionally', 'You need unique sequential IDs', 'You need compareAndSet on the counter', 'Only one thread ever updates the counter'],
      answer: 0,
      explanation: 'LongAdder trades an exact instantaneous value for scalable writes under contention, ideal for metrics.',
      whyWrong: ['', 'LongAdder has no incrementAndGet, so it cannot hand out unique values.', 'LongAdder does not offer compareAndSet.', 'With one writer there is no contention; AtomicLong or even a volatile long is enough.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'A lock-free stack pops node A, but before its CAS runs, other threads pop A, pop B, and push A back. The CAS succeeds but the stack is corrupted. What is this called and what is the Java fix?',
      options: ['Deadlock; use tryLock', 'Lost update; use volatile', 'ABA problem; use AtomicStampedReference', 'Livelock; use Thread.yield()'],
      answer: 2,
      explanation: 'The value went A→B→A so a plain CAS cannot detect the change. A stamp (version) that changes on every update exposes it.',
      whyWrong: ['No thread is waiting for a lock.', 'volatile adds visibility, not change detection.', '', 'Livelock is threads repeatedly reacting to each other without progress; this is a correctness bug.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `AtomicInteger g = new AtomicInteger(4);
int old = g.getAndUpdate(v -> v + 10);
System.out.println(old + "," + g.get());`,
      options: ['14,14', '4,14', '4,4', '14,4'],
      answer: 1,
      explanation: 'getAndUpdate returns the value before applying the function (4) and stores the result (14).',
      whyWrong: ['That would be updateAndGet.', '', 'The update is applied.', 'The order is reversed.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Is this a correct way to allow at most 100 concurrent sessions?',
      code: `if (active.get() < 100) {
    active.incrementAndGet();
    allow();
}`,
      options: ['No: check-then-act across two atomic calls is a race; use a CAS loop or a Semaphore', 'Yes: both calls are atomic so the block is atomic', 'Yes, if active is also declared volatile', 'No: AtomicInteger cannot be compared with <'],
      answer: 0,
      explanation: 'Several threads can all see 99 and all increment, exceeding the limit. Make the check and the update one atomic step (compareAndSet loop) or use java.util.concurrent.Semaphore.',
      whyWrong: ['', 'Two atomic operations in a row are not atomic together.', 'Atomics are already volatile-like; the problem is the gap between the calls.', 'get() returns an int, which can be compared.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'In a Spring Boot service you want to count created orders and see the number in Prometheus via Actuator. What is the idiomatic approach?',
      options: ['A static int field incremented in the controller', 'Inject MeterRegistry and call meterRegistry.counter("orders.created").increment()', 'Store the count in the HTTP session', 'A synchronized method that writes the count to a file'],
      answer: 1,
      explanation: 'Micrometer counters are thread-safe (backed by adders) and exported automatically by Spring Boot Actuator to monitoring systems.',
      whyWrong: ['A plain static int++ loses updates and is not exported anywhere.', '', 'The session is per user, not global.', 'Correct but slow, blocking, and not integrated with monitoring.'],
    },
  ],
  keyDefinitions: [
    { term: 'Atomic operation', meaning: 'An operation that completes as one indivisible step from the point of view of other threads.' },
    { term: 'CAS (compare-and-swap)', meaning: 'Atomic instruction: write a new value only if the current value equals the expected one; report success.' },
    { term: 'Lock-free', meaning: 'Some thread always makes progress; no thread blocks waiting for a lock held by another.' },
    { term: 'CAS loop', meaning: 'Read, compute, compareAndSet, retry on failure. The basis of optimistic concurrency.' },
    { term: 'LongAdder', meaning: 'Striped counter that spreads updates across cells for high write contention; sum() adds them.' },
    { term: 'ABA problem', meaning: 'A value changes A→B→A between read and CAS, so CAS wrongly succeeds; fixed with AtomicStampedReference.' },
  ],
  importantNotes: [
    'Atomics give atomicity for ONE variable plus volatile visibility.',
    'getAndX returns the old value; XAndGet returns the new value.',
    'Two atomic calls in a row are not atomic together: use a single CAS-based operation.',
    'Functions in updateAndGet/accumulateAndGet may run more than once: keep them pure.',
    'LongAdder for hot counters/metrics; AtomicLong for sequences and conditional updates.',
    'Always check the boolean result of compareAndSet.',
  ],
  quickRevision: [
    'count++ is not atomic → AtomicInteger.incrementAndGet().',
    'CAS = optimistic, lock-free, retry on conflict.',
    'updateAndGet(f) / accumulateAndGet(x, f) = atomic "apply this function".',
    'ABA → AtomicStampedReference (value + version stamp).',
    'Spring/Micrometer counters and gauges are built on atomics and adders.',
  ],
}
