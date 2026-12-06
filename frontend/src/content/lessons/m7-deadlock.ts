import type { Lesson } from '../types'

export const deadlock: Lesson = {
  slug: 'm7-deadlock',
  javaVersion: 'Java 5+ (ThreadMXBean.findDeadlockedThreads: Java 6)',
  readMinutes: 22,
  kidExplanation:
    'Two kids are drawing. Meena has the only red crayon and Kabir has the only blue crayon. Meena says "I will give you red after I get blue." Kabir says "I will give you blue after I get red." Both hold on to what they have and wait for the other. Nobody ever finishes the drawing. That is a deadlock: two (or more) threads each hold something and wait forever for what the other holds.',
  simplerExplanation:
    'Picture a narrow bridge that fits one car. A car enters from the left and another from the right. They meet in the middle. Neither can go forward, and neither wants to reverse. They will wait there forever. Second example: two friends at a door, both saying "after you!", both stepping aside at the same moment, again and again, never getting through. That one is slightly different: they are moving, but making no progress. It is called a livelock.',
  definition:
    'A deadlock is a situation where two or more threads are blocked forever, each waiting for a resource (usually a lock) held by another thread in the same group. In Java the classic case is two threads acquiring the same two locks in opposite order. A deadlocked thread never recovers on its own: synchronized waits cannot be timed out or interrupted, so the threads stay BLOCKED (or WAITING for explicit locks) until the JVM exits.',
  why: [
    'A deadlock in a server silently freezes requests: threads in the pool get stuck one by one until the application stops responding, often with no exception in the logs.',
    'Deadlocks are timing-dependent and may appear only under production load, so prevention by design (lock ordering) matters more than testing.',
    'Knowing how to read a thread dump (jstack, jcmd) is a core production-support skill.',
    'It is one of the most asked concurrency interview topics: definition, Coffman conditions, an example, prevention and detection.',
  ],
  realWorld: {
    title: 'Two bank transfers in opposite directions',
    text: 'Transfer 1 moves money from account A to B: it locks A, then tries to lock B. At the same moment Transfer 2 moves money from B to A: it locks B, then tries to lock A. Each transfer holds one account and waits for the other forever. Banks avoid this by always locking accounts in a fixed order (for example lower account number first), so both transfers try to lock A first and one simply waits for the other. Databases face the same problem with row locks; engines such as MySQL InnoDB and PostgreSQL detect the cycle and abort one transaction with a deadlock error so the application can retry.',
  },
  internal: [
    'Coffman conditions: a deadlock can occur only if ALL four hold at the same time. (1) Mutual exclusion: a resource can be held by one thread at a time. (2) Hold and wait: a thread holds one resource while waiting for another. (3) No preemption: a resource cannot be forcibly taken away; only the holder releases it. (4) Circular wait: T1 waits for T2, T2 waits for ... Tn, Tn waits for T1. Break any one and deadlock is impossible.',
    'Prevention by lock ordering breaks circular wait: if every thread acquires locks in the same global order (by id, by System.identityHashCode with a tie-breaker, or by a fixed hierarchy), a cycle cannot form.',
    'Prevention by tryLock with a timeout breaks hold-and-wait/no-preemption in practice: a thread that cannot get the second lock in time releases the first one, backs off (preferably a random delay) and retries. This needs ReentrantLock; synchronized cannot time out.',
    'Other techniques: hold fewer locks (one coarser lock), never call unknown/foreign code (callbacks, listeners) while holding a lock ("open calls"), and use higher-level tools (ConcurrentHashMap, BlockingQueue, actors, immutable data) instead of nested locks.',
    'Detection in the JVM: java.lang.management.ThreadMXBean.findDeadlockedThreads() returns the ids of threads deadlocked on monitors AND ownable synchronizers (ReentrantLock, ReentrantReadWriteLock); findMonitorDeadlockedThreads() covers only synchronized monitors. Both return null when there is no deadlock.',
    'Thread dumps: jstack <pid>, jcmd <pid> Thread.print, kill -3 <pid> on Linux, or VisualVM/JMC. HotSpot prints a section "Found one Java-level deadlock:" listing each thread, the lock it waits for and who holds it.',
    'Thread states: a thread blocked entering a synchronized block is BLOCKED; a thread waiting in ReentrantLock.lock() is parked and shows WAITING (on an AQS object). Both can be part of a deadlock.',
    'Livelock: threads are not blocked; they keep responding to each other (for example repeated tryLock-release-retry in lock-step) but nobody makes progress. Random back-off fixes it. Starvation: a thread is runnable but never gets the resource because others keep winning (non-fair locks, a greedy thread holding a lock for long, low priority). Fair locks or shorter critical sections help.',
  ],
  syntax: {
    code: `// DEADLOCK-PRONE: opposite lock order
void transfer(Account from, Account to, int amt) {
    synchronized (from) {
        synchronized (to) {          // T1: A→B locks A,B   T2: B→A locks B,A
            from.debit(amt); to.credit(amt);
        }
    }
}

// FIX 1: consistent global order (break circular wait)
void transferSafe(Account from, Account to, int amt) {
    Account first  = from.id() < to.id() ? from : to;
    Account second = from.id() < to.id() ? to : from;
    synchronized (first) { synchronized (second) {
        from.debit(amt); to.credit(amt);
    } }
}

// FIX 2: tryLock with timeout + back-off (break hold-and-wait)
if (from.lock.tryLock(50, MILLISECONDS)) {
    try {
        if (to.lock.tryLock(50, MILLISECONDS)) {
            try { /* transfer */ } finally { to.lock.unlock(); }
        }
    } finally { from.lock.unlock(); }
}   // not done? sleep a random few ms and retry

// DETECT
long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads(); // null = none`,
    note: 'Lock ordering is the first choice. tryLock is the safety net when ordering is impossible (for example locks discovered dynamically).',
  },
  example: {
    title: 'Create a deadlock in daemon threads, detect it, then show the fix',
    code: `import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.Arrays;
import java.util.Comparator;
import java.util.concurrent.CountDownLatch;

public class DeadlockDemo {
    static final Object LOCK_A = new Object();
    static final Object LOCK_B = new Object();

    static Thread worker(String name, Object first, Object second, CountDownLatch bothHoldFirst) {
        Thread t = new Thread(() -> {
            synchronized (first) {
                bothHoldFirst.countDown();
                try { bothHoldFirst.await(); } catch (InterruptedException e) { return; }
                synchronized (second) {          // never gets here: deadlock
                    System.out.println(name + " got both locks");
                }
            }
        }, name);
        t.setDaemon(true);                       // daemon: JVM can still exit
        return t;
    }

    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(2);
        worker("T1", LOCK_A, LOCK_B, latch).start();   // A then B
        worker("T2", LOCK_B, LOCK_A, latch).start();   // B then A (opposite order)

        ThreadMXBean mx = ManagementFactory.getThreadMXBean();
        long[] ids = null;
        for (int i = 0; i < 50 && ids == null; i++) {  // poll up to ~5 seconds
            Thread.sleep(100);
            ids = mx.findDeadlockedThreads();
        }

        if (ids == null) {
            System.out.println("No deadlock found");
        } else {
            ThreadInfo[] infos = mx.getThreadInfo(ids);
            Arrays.sort(infos, Comparator.comparing(ThreadInfo::getThreadName));
            System.out.println("Deadlocked threads found: " + infos.length);
            for (ThreadInfo info : infos) {
                System.out.println(info.getThreadName() + " is " + info.getThreadState()
                        + ", waiting for a lock held by " + info.getLockOwnerName());
            }
        }

        // The fix: every thread takes locks in the SAME order (first, then second).
        // LOCK_A/LOCK_B are still held by the stuck daemons, so use two fresh locks.
        Object first = new Object(), second = new Object();
        CountDownLatch done = new CountDownLatch(2);
        Runnable orderedFresh = () -> {
            synchronized (first) { synchronized (second) { done.countDown(); } }
        };
        Thread f1 = new Thread(orderedFresh), f2 = new Thread(orderedFresh);
        f1.start(); f2.start();
        f1.join(); f2.join();
        System.out.println("Consistent lock order finished: " + (done.getCount() == 0));
        System.out.println("main ends; daemon threads die with the JVM");
    }
}`,
    output: `Deadlocked threads found: 2
T1 is BLOCKED, waiting for a lock held by T2
T2 is BLOCKED, waiting for a lock held by T1
Consistent lock order finished: true
main ends; daemon threads die with the JVM`,
    lineByLine: [
      { lines: '1-3', text: 'The java.lang.management API gives programmatic access to the same information a thread dump shows.' },
      { lines: '9-10', text: 'Two shared lock objects.' },
      { lines: '12-13', text: 'A factory for worker threads that lock "first" and then "second".' },
      { lines: '14-16', text: 'Take the first lock, then use a latch so BOTH workers are guaranteed to hold their first lock before either tries the second. This makes the deadlock certain instead of timing-dependent, which keeps the output identical on every run.' },
      { lines: '17-19', text: 'Try to take the second lock. It is held by the other worker, which is waiting for our first lock: circular wait. This print never runs.' },
      { lines: '21', text: 'The thread is given a name so it can be identified in thread dumps and in our output.' },
      { lines: '22', text: 'Daemon threads do not keep the JVM alive. When main finishes, the JVM exits even though these two are stuck forever. This is how the demo is guaranteed to terminate.' },
      { lines: '27-29', text: 'T1 locks A then B; T2 locks B then A. Opposite order is the classic recipe for deadlock.' },
      { lines: '31-36', text: 'Ask the JVM for deadlocked threads every 100 ms, for at most about 5 seconds. findDeadlockedThreads() returns null while there is no deadlock.' },
      { lines: '38-39', text: 'Safety branch in case nothing is found within the time limit (does not happen here, because the latch forces the deadlock).' },
      { lines: '41-42', text: 'Get ThreadInfo for the deadlocked ids and sort by name so the print order is always the same.' },
      { lines: '43-47', text: 'Print each thread\'s state (BLOCKED, because it is waiting to enter a synchronized block) and the name of the thread that owns the lock it wants. We avoid printing ids or lock hash codes because they change every run.' },
      { lines: '50-55', text: 'The fix: both threads acquire the locks in the SAME order. New lock objects are used because LOCK_A and LOCK_B remain held by the stuck daemon threads.' },
      { lines: '56-58', text: 'Start two threads with the ordered code and wait for them. One waits briefly for the other, but they never deadlock.' },
      { lines: '59-60', text: 'Both finished, so the latch count is 0. main returns, and the JVM exits, killing the deadlocked daemon threads.' },
    ],
  },
  execution: [
    'main starts T1 and T2 (daemon threads).',
    'T1 enters synchronized (LOCK_A) and counts the latch down to 1; T2 enters synchronized (LOCK_B) and counts it down to 0. Both are released from await().',
    'T1 tries to enter synchronized (LOCK_B): held by T2, so T1 becomes BLOCKED. T2 tries synchronized (LOCK_A): held by T1, so T2 becomes BLOCKED. All four Coffman conditions now hold. This cycle is permanent.',
    'main sleeps 100 ms and calls findDeadlockedThreads(). The JVM walks the "waiting for / owned by" graph, finds the cycle T1 → T2 → T1 and returns both ids.',
    'main sorts the ThreadInfo objects by name and prints that T1 waits for a lock held by T2 and vice versa.',
    'main then runs two new threads that both lock first → second. One gets "first", the other waits on it; the winner takes "second", finishes and releases both; the other then proceeds. No cycle is possible.',
    'main prints the final two lines and returns. Only daemon threads remain, so the JVM shuts down. The program ends in well under a second every time.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Circular wait: two locks taken in opposite order',
    ascii: `           holds                         holds
   ┌────┐ ────────▶ ┌─────────┐   ┌─────────┐ ◀──────── ┌────┐
   │ T1 │           │ LOCK_A  │   │ LOCK_B  │           │ T2 │
   └────┘ ◀─ ─ ─ ─ ─└─────────┘   └─────────┘─ ─ ─ ─ ─▶ └────┘
     │      wanted by T2              wanted by T1        │
     └──────────── waits for LOCK_B (held by T2) ─────────┘
     ┌──────────── waits for LOCK_A (held by T1) ─────────┐
                   T1 ──▶ T2 ──▶ T1   (a CYCLE = deadlock)

 time │ T1                         │ T2
 ─────┼────────────────────────────┼────────────────────────────
  1   │ lock(A)  ✔                 │
  2   │                            │ lock(B)  ✔
  3   │ lock(B)  … BLOCKED         │
  4   │                            │ lock(A)  … BLOCKED      ← stuck forever

 Fix (same order):  T1: lock(A) → lock(B)    T2: lock(A) waits → then lock(B)   ✔ no cycle

 ┌──────────────┬───────────────────────────┬───────────────────────────────────┐
 │              │ Threads state             │ Progress / fix                    │
 ├──────────────┼───────────────────────────┼───────────────────────────────────┤
 │ Deadlock     │ BLOCKED/WAITING forever   │ none; lock ordering, tryLock      │
 │ Livelock     │ RUNNABLE, busy retrying   │ none; random back-off             │
 │ Starvation   │ RUNNABLE/waiting, loses   │ others progress; fairness,        │
 │              │ every time                │ shorter critical sections         │
 └──────────────┴───────────────────────────┴───────────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Acquiring nested locks in whatever order the method parameters arrive (transfer(a, b) vs transfer(b, a)).', fix: 'Impose a global order, e.g. always lock the account with the smaller id first.' },
    { mistake: 'Calling an external method, listener or callback while holding a lock.', fix: 'That code might take other locks in a different order. Copy what you need, release the lock, then call out ("open call").' },
    { mistake: 'Using tryLock retries with a fixed delay in every thread.', fix: 'Threads may retry in lock-step forever (livelock). Add a random back-off and a maximum number of attempts.' },
    { mistake: 'Restarting the server and moving on when it "freezes".', fix: 'Take 2-3 thread dumps a few seconds apart (jstack/jcmd Thread.print) before restarting, and look for "Found one Java-level deadlock" or threads stuck on the same lock.' },
    { mistake: 'Forgetting that a thread calling join() on itself, or two threads joining each other, also waits forever.', fix: 'Deadlock is not only about locks: any circular wait (join, Future.get on a task that waits for you, a full bounded pool waiting on its own tasks) counts.' },
    { mistake: 'Writing a demo that deadlocks non-daemon threads.', fix: 'The JVM can never exit. Use daemon threads or timeouts in demos and tests, and detect with ThreadMXBean.' },
  ],
  realTimeUsage: [
    'Spring Boot Actuator exposes /actuator/threaddump, which returns the same information as jstack as JSON or plain text, so you can inspect a stuck service in production without shell access.',
    'Databases detect row-lock deadlocks and roll back one transaction: in Spring this typically surfaces as a CannotAcquireLockException or DeadlockLoserDataAccessException (exact type depends on the driver and Spring version). A common pattern is to keep transactions short, update rows in a consistent order (for example sorted by id) and retry the losing transaction.',
    'Thread-pool starvation deadlock: a task submitted to a fixed pool that blocks on Future.get() of another task in the SAME full pool can wait forever. This is a known pitfall with @Async methods calling each other and with nested CompletableFuture joins on a small executor.',
    'Monitoring tools such as JDK Mission Control, VisualVM and APM agents can flag deadlocked threads using the same ThreadMXBean API shown in this lesson.',
    'Some teams add a scheduled health check that calls ThreadMXBean.findDeadlockedThreads() and reports DOWN or raises an alert when it returns non-null.',
  ],
  interview: [
    {
      q: 'What is a deadlock? Give a Java example.',
      a: 'A deadlock is when two or more threads wait forever for resources held by each other. Example: thread T1 does synchronized (a) { synchronized (b) { ... } } while thread T2 does synchronized (b) { synchronized (a) { ... } }. If T1 takes a and T2 takes b at the same time, each waits forever for the other. synchronized waits cannot time out or be interrupted, so the threads stay BLOCKED until the JVM exits.',
      followUps: ['Can a single thread deadlock itself with synchronized?', 'What thread state do deadlocked threads show?'],
    },
    {
      q: 'What are the four conditions necessary for deadlock, and how do you prevent it?',
      a: 'The Coffman conditions: mutual exclusion, hold and wait, no preemption and circular wait. All four must hold. Prevention removes one: consistent lock ordering removes circular wait (the most common fix); tryLock with a timeout and back-off means a thread gives up what it holds instead of waiting forever (attacks hold-and-wait/no-preemption); acquiring all needed locks at once or using one coarse lock removes hold-and-wait; lock-free or immutable designs remove mutual exclusion for that data.',
      followUps: ['How do you order locks when objects have no natural id?', 'What is a lock hierarchy?'],
    },
    {
      q: 'A production Spring Boot service stops responding. How do you check for a deadlock?',
      a: 'Take thread dumps: jcmd <pid> Thread.print or jstack <pid> (or /actuator/threaddump), ideally two or three a few seconds apart. HotSpot prints "Found one Java-level deadlock" with the threads, the locks they wait on and the owners. Without a reported deadlock, look for many threads BLOCKED or WAITING on the same lock or connection pool, which suggests contention or pool exhaustion rather than a true deadlock. Programmatically, ThreadMXBean.findDeadlockedThreads() returns the deadlocked thread ids. Also check database locks, because the deadlock may be in the DB.',
      followUps: ['What is the difference between findDeadlockedThreads and findMonitorDeadlockedThreads?', 'How would you tell a deadlock from connection-pool exhaustion?'],
    },
    {
      q: 'Explain deadlock, livelock and starvation.',
      a: 'Deadlock: threads are blocked forever waiting on each other; no CPU is used and no progress is made. Livelock: threads are active and keep reacting to each other (for example both release and retry at the same moment repeatedly) but still make no progress; fix with randomized back-off. Starvation: the system makes progress but a particular thread never gets the resource, because others keep winning (unfair locks, long critical sections, priorities); fix with fair locks, shorter critical sections or bounded waiting.',
      followUps: ['Can a fair lock cause a deadlock?', 'Give a real-life livelock example.'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is a deadlock?',
      options: [
        'Two or more threads each waiting forever for a resource held by another',
        'A thread that throws an exception',
        'A thread that finishes too early',
        'A thread running an infinite loop',
      ], answer: 0,
      explanation: 'Deadlock = permanent circular waiting between threads.',
      whyWrong: ['', 'Exceptions end a thread; they do not cause mutual waiting.', 'Finishing early is not a deadlock.', 'An infinite loop uses CPU and involves no waiting on others.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is the classic cause of a deadlock in Java?',
      options: [
        'Using too many local variables',
        'Calling Thread.sleep() in a loop',
        'Two threads acquiring the same two locks in opposite order',
        'Using an ArrayList',
      ], answer: 2,
      explanation: 'T1 takes A then B while T2 takes B then A, forming a cycle.',
      whyWrong: ['Local variables are thread-confined.', 'sleep() delays a thread but does not create circular waiting by itself.', '', 'ArrayList is not thread-safe, but that causes races, not deadlocks.'],
    },
    {
      difficulty: 'BASIC', question: 'Which JDK command prints a thread dump of a running JVM?',
      options: ['javac', 'jstack', 'javadoc', 'jar'], answer: 1,
      explanation: 'jstack <pid> (or jcmd <pid> Thread.print) prints all thread stacks and reports Java-level deadlocks.',
      whyWrong: ['javac compiles source code.', '', 'javadoc generates documentation.', 'jar packages class files.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is NOT one of the four Coffman conditions?',
      options: ['Mutual exclusion', 'Hold and wait', 'Circular wait', 'Fair scheduling'], answer: 3,
      explanation: 'The four conditions are mutual exclusion, hold and wait, no preemption and circular wait.',
      whyWrong: ['It is a Coffman condition.', 'It is a Coffman condition.', 'It is a Coffman condition.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed by this program that starts no extra threads?',
      code: `long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
System.out.println(ids == null ? "none" : ids.length + " threads");`,
      options: ['0 threads', 'An empty array is printed', 'none', 'NullPointerException'], answer: 2,
      explanation: 'findDeadlockedThreads() returns null (not an empty array) when no threads are deadlocked.',
      whyWrong: ['It returns null, not an empty array, so this branch is not taken.', 'Nothing array-like is printed.', '', 'The null check prevents any NPE.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Consistent lock ordering (every thread locks A before B) prevents deadlock by breaking which condition?',
      options: ['Circular wait', 'Mutual exclusion', 'No preemption', 'It does not prevent deadlock'], answer: 0,
      explanation: 'If all threads follow the same order, no thread can hold B while waiting for A, so a cycle cannot form.',
      whyWrong: ['', 'Locks are still exclusive.', 'Locks are still released only by their holder.', 'It reliably prevents lock-ordering deadlocks.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Main holds a ReentrantLock and a monitor. T1 is stuck in lock.lock() and T2 is stuck entering synchronized (mon). What does t1.getState() + " " + t2.getState() print?',
      options: ['BLOCKED BLOCKED', 'WAITING BLOCKED', 'BLOCKED WAITING', 'RUNNABLE RUNNABLE'], answer: 1,
      explanation: 'ReentrantLock parks the thread (LockSupport.park), so it is WAITING. Waiting to enter a synchronized block is BLOCKED.',
      whyWrong: ['ReentrantLock does not use the BLOCKED state.', '', 'It is the other way round.', 'Neither thread can run.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Two threads use tryLock() to grab two locks; on failure each releases everything and immediately retries with the same fixed timing. They keep failing forever while using CPU. What is this?',
      options: ['Deadlock', 'Starvation', 'A race condition on the lock', 'Livelock'], answer: 3,
      explanation: 'The threads are active, not blocked, but keep colliding. Random back-off breaks the symmetry.',
      whyWrong: ['In a deadlock the threads are blocked, not retrying.', 'Starvation means others progress while one thread does not; here no one progresses.', 'The locks themselves are thread-safe.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the best fix for a transfer(from, to) method that does synchronized (from) { synchronized (to) { ... } }?',
      options: [
        'Lock the two accounts in a fixed order, for example the smaller account id first',
        'Add Thread.sleep() between the two synchronized blocks',
        'Make the balance field volatile',
        'Catch DeadlockException and retry',
      ], answer: 0,
      explanation: 'A global ordering means transfer(a, b) and transfer(b, a) both lock a first, so no cycle can form.',
      whyWrong: ['', 'Sleeping changes timing but makes deadlock even more likely.', 'volatile does nothing for lock ordering.', 'Java has no DeadlockException; synchronized waits forever.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which ThreadMXBean method also detects deadlocks involving ReentrantLock, not only synchronized monitors?',
      options: ['getThreadCount()', 'findMonitorDeadlockedThreads()', 'findDeadlockedThreads()', 'getPeakThreadCount()'], answer: 2,
      explanation: 'findDeadlockedThreads() covers object monitors and ownable synchronizers; findMonitorDeadlockedThreads() covers monitors only.',
      whyWrong: ['It only counts live threads.', 'It only finds deadlocks on synchronized monitors.', '', 'It returns the peak live thread count.'],
    },
  ],
  keyDefinitions: [
    { term: 'Deadlock', meaning: 'Two or more threads permanently waiting for resources held by each other.' },
    { term: 'Coffman conditions', meaning: 'Mutual exclusion, hold and wait, no preemption, circular wait; all four are needed for deadlock.' },
    { term: 'Lock ordering', meaning: 'Acquiring locks in one global order to make circular wait impossible.' },
    { term: 'Thread dump', meaning: 'Snapshot of all thread stacks and lock ownership (jstack, jcmd Thread.print, /actuator/threaddump).' },
    { term: 'ThreadMXBean', meaning: 'Management API; findDeadlockedThreads() returns deadlocked thread ids or null.' },
    { term: 'Livelock', meaning: 'Threads keep reacting to each other and stay busy but make no progress.' },
    { term: 'Starvation', meaning: 'A thread never gets the resource it needs while others keep making progress.' },
  ],
  importantNotes: [
    'All four Coffman conditions must hold; break one to prevent deadlock.',
    'Consistent lock ordering is the primary prevention technique.',
    'synchronized cannot time out; use ReentrantLock.tryLock(timeout) when you need an escape hatch.',
    'Never call alien code (callbacks, listeners) while holding a lock.',
    'findDeadlockedThreads() returns null, not an empty array, when there is no deadlock.',
    'Deadlocked synchronized threads are BLOCKED; deadlocked ReentrantLock threads are WAITING.',
    'Demos/tests that deadlock must use daemon threads or timeouts so the JVM can exit.',
  ],
  quickRevision: [
    'Deadlock = circular wait, forever.',
    'Coffman: mutual exclusion + hold and wait + no preemption + circular wait.',
    'Prevent: same lock order, tryLock + timeout + random back-off, fewer locks, open calls.',
    'Detect: jstack / jcmd Thread.print / actuator threaddump / ThreadMXBean.findDeadlockedThreads().',
    'Livelock = busy but stuck; starvation = one thread never wins.',
  ],
}
