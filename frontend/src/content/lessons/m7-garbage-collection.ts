import type { Lesson } from '../types'

export const garbageCollection: Lesson = {
  slug: 'm7-garbage-collection',
  javaVersion: 'Java 9+ (G1 default), ZGC/Shenandoah production since Java 15',
  readMinutes: 25,
  kidExplanation:
    'Think of balloons tied with strings. You hold some strings in your hands, and some balloons are tied to other balloons. Every now and then a helper walks around and follows every string starting from your hands. Any balloon that is still connected to your hands, directly or through other balloons, stays. Any balloon whose string nobody is holding (even two balloons tied only to each other) floats away. Java\'s garbage collector is that helper: it keeps every object you can still reach and throws away the rest, so you never have to clean up yourself.',
  simplerExplanation:
    'Imagine a classroom at the end of the day. The cleaner checks every desk: if a book has a student\'s name tag that is still in the class register, the book stays. If no student owns it any more, it goes to lost-and-found (the memory is freed). Second example: your phone\'s photo gallery "free up space" button. It does not delete photos you are using in albums; it deletes the ones nothing points to. Java does this automatically, in the background, while your program runs. Sometimes it has to ask everyone to "freeze" for a moment while it cleans: that freeze is called a pause.',
  definition:
    'Garbage collection (GC) is the JVM\'s automatic memory management: it finds heap objects that are no longer reachable from any GC root (live thread stacks, static fields, JNI references and other JVM-internal roots) and reclaims their memory. HotSpot ships several collectors (Serial, Parallel, G1, ZGC, Shenandoah); G1 has been the default since Java 9. GC frees memory, not other resources such as files or connections, and the exact time an unreachable object is collected is not guaranteed.',
  why: [
    'No manual free/delete: whole classes of C/C++ bugs (dangling pointers, double free) cannot happen in Java.',
    'You still have to understand GC, because Java programs can leak memory: an object that stays reachable by mistake (a static map, a forgotten listener) is never collected.',
    'GC pauses directly affect API latency. Choosing and tuning the collector (G1 vs ZGC) is a real decision for payment, trading and search systems.',
    'Reading GC logs is the first step when a service becomes slow or crashes with OutOfMemoryError.',
    'Interviews regularly ask: when is an object eligible for GC, what are GC roots, minor vs full GC, which collector is the default, and how can Java still leak memory.',
  ],
  realWorld: {
    title: 'A restaurant clearing tables',
    text: 'Waiters (your threads) serve customers; plates (objects) pile up on tables. The cleaning staff (GC) only remove plates that no customer is using. Most plates are used for a few minutes (short-lived objects), so staff clear the "quick-meal" area very often and very fast (minor GC). A few tables are booked all evening (long-lived objects in the old generation), and those are checked rarely. Old-style restaurants stop all service while cleaning (stop-the-world); modern ones clean while service continues and only pause for a few seconds (concurrent collectors like ZGC). And the staff cannot clear a plate that a customer keeps "reserving" with a coat on the chair: that is a memory leak.',
  },
  internal: [
    'REACHABILITY: an object is live if there is a chain of references to it from a GC root. GC roots include local variables and operands in every live thread\'s frames, static fields of loaded classes, active Thread objects, JNI references and monitors in use. Everything else is garbage, even objects that refer to each other in a cycle. Java does not use reference counting, so cycles are no problem.',
    'WHEN AN OBJECT BECOMES ELIGIBLE: (1) its last reference is set to null; (2) the reference variable is reassigned to another object; (3) the reference was a local variable and the method returned (out of scope); (4) it is part of an island of isolation: objects that refer only to each other with no path from a root. Eligible does not mean collected right away: it is freed at some later GC, or never if the program ends first.',
    'GENERATIONAL HYPOTHESIS: most objects die young (request DTOs, temporary Strings, iterators), and the few that survive tend to live long. So HotSpot\'s generational collectors split the heap into a young generation (Eden + survivors) collected often and cheaply, and an old generation collected rarely.',
    'MINOR (young) GC: triggered when Eden is full. Live young objects are COPIED to a survivor space or promoted to old; Eden is then simply empty again. Its cost depends on the number of LIVE objects, not on how much garbage there is, which is why it is fast. To avoid scanning the whole old generation, the JVM tracks old→young references with a card table / remembered sets.',
    'MAJOR / FULL GC: collects the old generation (full GC = the whole heap, often including class unloading in Metaspace). The classic algorithm is MARK (trace from roots and mark live objects), SWEEP (free the unmarked ones) and COMPACT (slide live objects together so there is no fragmentation and allocation can stay a simple pointer bump).',
    'STOP-THE-WORLD (STW): during some phases all application threads are paused at a safepoint so the GC sees a consistent object graph. Serial and Parallel do all their work in STW pauses. G1 marks concurrently but evacuates (copies) regions in STW pauses. ZGC and Shenandoah also move objects concurrently using read/load barriers, so their pauses are typically below a millisecond and do not grow with heap size.',
    'G1 (Garbage-First, default since Java 9): the heap is split into equal regions (1–32 MB). It collects the regions with the most garbage first and aims at a pause-time goal (-XX:MaxGCPauseMillis, default 200 ms). Very large objects go into Humongous regions. If it cannot keep up it falls back to a full GC (parallel since Java 10).',
    'ZGC: concurrent, region-based, uses coloured pointers and load barriers; pauses usually under 1 ms, heaps from a few hundred MB up to 16 TB. Production-ready since Java 15, generational since Java 21 (JEP 439), generational is the only mode since Java 24. SHENANDOAH: Red Hat\'s concurrent compacting collector, production-ready since Java 15; included in most OpenJDK builds (not in Oracle JDK builds). CMS was removed in Java 14. Epsilon (Java 11) is a no-op collector for testing.',
    'System.gc() and Runtime.gc() only REQUEST a collection; the JVM may ignore it (and does with -XX:+DisableExplicitGC). finalize() was deprecated in Java 9 and deprecated for removal in Java 18 (JEP 421): it was unpredictable, slow and could resurrect objects. Use try-with-resources for closing resources, and java.lang.ref.Cleaner as a safety net.',
    'MEMORY LEAKS IN JAVA = objects that are still reachable but no longer needed: ever-growing static collections or caches without eviction, listeners/callbacks that are registered but never removed, ThreadLocal values left in pooled threads (Tomcat/executor threads live forever, so their ThreadLocalMap does too), unclosed streams/connections, and class loader leaks after redeploys.',
    'GC LOGGING (unified logging, Java 9+): -Xlog:gc prints one line per collection (type, heap before→after, pause time); -Xlog:gc*:file=gc.log:time,uptime gives full details in a file. Analyse it with tools such as GCeasy or GCViewer; JFR (Java Flight Recorder) also records GC events.',
  ],
  syntax: {
    code: `# Pick a collector
java -XX:+UseG1GC          -jar app.jar   # default (Java 9+)
java -XX:+UseZGC           -jar app.jar   # very low pause, large heaps
java -XX:+UseShenandoahGC  -jar app.jar   # low pause (OpenJDK builds)
java -XX:+UseParallelGC    -jar app.jar   # max throughput, batch jobs
java -XX:+UseSerialGC      -jar app.jar   # tiny heaps, 1 CPU

# G1 pause goal and GC logging
java -XX:MaxGCPauseMillis=100 -Xlog:gc*:file=gc.log:time,uptime -jar app.jar

# Inspect a running JVM
jcmd <pid> GC.heap_info
jstat -gcutil <pid> 1000`,
    note: 'If you set no flag, the JVM picks G1 on "server-class" machines (2+ CPUs and about 2 GB+ memory) and Serial on smaller ones, which matters for tiny containers.',
  },
  example: {
    title: 'A mini mark-and-sweep: reachability from roots, including an island of isolation',
    code: `import java.util.*;

public class MiniGc {
    static class Obj {
        final String name;
        final List<Obj> refs = new ArrayList<>();
        boolean marked;
        Obj(String name) { this.name = name; }
    }

    static final List<Obj> heap = new ArrayList<>();

    static Obj alloc(String name) {
        Obj o = new Obj(name);
        heap.add(o);
        return o;
    }

    static void mark(Obj o) {
        if (o == null || o.marked) return;   // already visited: stops cycles
        o.marked = true;
        for (Obj child : o.refs) mark(child);
    }

    static void collect(List<Obj> roots) {
        for (Obj o : heap) o.marked = false;
        for (Obj r : roots) mark(r);                     // MARK
        List<String> freed = new ArrayList<>();
        heap.removeIf(o -> {                             // SWEEP
            if (!o.marked) freed.add(o.name);
            return !o.marked;
        });
        System.out.println("  freed: " + freed + "  live: "
                + heap.stream().map(o -> o.name).toList());
    }

    public static void main(String[] args) {
        Obj order = alloc("Order");
        Obj customer = alloc("Customer");
        Obj temp = alloc("Temp");
        Obj a = alloc("A");
        Obj b = alloc("B");
        order.refs.add(customer);           // Order -> Customer
        a.refs.add(b);
        b.refs.add(a);                      // A <-> B cycle

        List<Obj> roots = new ArrayList<>(List.of(order, temp, a));
        System.out.println("GC #1 (everything reachable)");
        collect(roots);

        roots.remove(temp);                 // like temp = null
        System.out.println("GC #2 (Temp lost its only reference)");
        collect(roots);

        roots.remove(a);                    // A and B still point to each other
        System.out.println("GC #3 (island of isolation A <-> B)");
        collect(roots);

        roots.remove(order);                // Order goes; Customer was only reachable via Order
        System.out.println("GC #4 (Order out of scope)");
        collect(roots);
    }
}`,
    output: `GC #1 (everything reachable)
  freed: []  live: [Order, Customer, Temp, A, B]
GC #2 (Temp lost its only reference)
  freed: [Temp]  live: [Order, Customer, A, B]
GC #3 (island of isolation A <-> B)
  freed: [A, B]  live: [Order, Customer]
GC #4 (Order out of scope)
  freed: [Order, Customer]  live: []`,
    lineByLine: [
      { lines: '4-9', text: 'Obj is a pretend heap object: a name, a list of references to other objects, and a mark bit, just like the mark bit a real collector keeps in the object header or in a side bitmap.' },
      { lines: '11', text: 'Our simulated heap: a list of every object allocated so far. (The real JVM does this in Eden/regions; this is only a model so the output is deterministic.)' },
      { lines: '13-17', text: 'alloc() plays the role of new: it creates the object and records it in the heap.' },
      { lines: '19-23', text: 'The MARK phase: a depth-first walk from one root. Each reachable object is marked once. The marked check is what lets tracing handle cycles: A → B → A stops when A is seen again.' },
      { lines: '26', text: 'Every collection starts by clearing old marks.' },
      { lines: '27', text: 'Mark everything reachable from each GC root.' },
      { lines: '29-32', text: 'The SWEEP phase: unmarked objects are removed from the heap (freed). A real old-generation collector would then COMPACT, sliding survivors together.' },
      { lines: '33-34', text: 'Prints what was freed and what is still live, in allocation order.' },
      { lines: '38-45', text: 'Builds the object graph: Order refers to Customer, and A and B refer to each other.' },
      { lines: '47', text: 'The roots list models GC roots (in real life: local variables in live frames, static fields ...). Customer and B are not roots; they are only reachable through Order and A.' },
      { lines: '48-49', text: 'GC #1: every object is reachable, so nothing is freed.' },
      { lines: '51-53', text: 'Removing Temp from the roots is like temp = null: it had no other reference, so GC #2 frees it.' },
      { lines: '55-57', text: 'A and B still reference each other, but nothing reachable from a root points to them: an island of isolation. GC #3 frees both. A reference-counting system would leak them.' },
      { lines: '59-61', text: 'Like the method holding order returning: Order is freed, and Customer with it, because its only path went through Order.' },
    ],
  },
  execution: [
    'Five objects are "allocated" into the simulated heap and linked: Order → Customer, A ⇄ B.',
    'roots = [Order, Temp, A]. GC #1 marks Order, Customer (via Order), Temp, A and B (via A). Nothing unmarked, so freed is [].',
    'Temp is removed from the roots. GC #2 marks Order, Customer, A, B. Temp is unmarked → freed: [Temp].',
    'A is removed from the roots. GC #3 marks only Order and Customer. A and B point at each other, but the walk never reaches them → freed: [A, B].',
    'Order is removed. GC #4 marks nothing → freed: [Order, Customer], live: [].',
    'In a real JVM you never see this list: the collector runs when it decides to, and the only reliable fact is WHICH objects are eligible, never WHEN they are freed. That is why the example models the algorithm instead of timing a real GC.',
  ],
  animation: 'gc',
  diagram: {
    title: 'GC roots, generations and collectors',
    ascii: `  GC ROOTS                       HEAP
 ┌────────────────┐     ┌──────────────────────────────────────────────┐
 │ thread stacks  │──┐  │   Order ───▶ Customer          ✔ reachable   │
 │ (local vars)   │  └──┼─▶                                            │
 │ static fields  │─────┼─▶ Cache ───▶ Entry ───▶ Entry  ✔ reachable   │
 │ JNI refs,      │     │                                              │
 │ active threads │     │   Temp                         ✘ garbage     │
 └────────────────┘     │   A ◀──▶ B   (island)          ✘ garbage     │
                        └──────────────────────────────────────────────┘

  GENERATIONAL HEAP (HotSpot)
  ┌──────────── YOUNG ─────────────┐  ┌──────────── OLD ──────────────┐
  │ Eden        │ S0     │ S1      │  │ long-lived objects            │
  │ new objects │ from   │ to      │─▶│ promoted after surviving      │
  └────────────────────────────────┘  │ several minor GCs             │
   Eden full → MINOR GC (copy live)   └───────────────────────────────┘
                                       full → MAJOR/FULL GC
                                       MARK → SWEEP → COMPACT

  MARK-SWEEP-COMPACT
  before : [A][x][B][x][x][C][x]   x = unreachable
  mark   : [A✔][x][B✔][x][x][C✔][x]
  sweep  : [A][ ][B][ ][ ][C][ ]
  compact: [A][B][C][          ]   ← free space in one block

  COLLECTOR TRADE-OFFS
  ┌────────────┬──────────────────┬──────────────┬────────────────────┐
  │ Collector  │ Pauses           │ Throughput   │ Best for           │
  ├────────────┼──────────────────┼──────────────┼────────────────────┤
  │ Serial     │ STW, 1 thread    │ low-medium   │ tiny heaps, 1 CPU  │
  │ Parallel   │ STW, many threads│ highest      │ batch jobs         │
  │ G1 default │ 200 ms goal (def)│ high         │ most services      │
  │ ZGC        │ < 1 ms typical   │ good         │ low latency, big   │
  │ Shenandoah │ < 10 ms typical  │ good         │ low latency        │
  └────────────┴──────────────────┴──────────────┴────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Calling System.gc() to "free memory now" or to fix performance.', fix: 'It is only a hint, may be ignored (-XX:+DisableExplicitGC), and when honoured often triggers an expensive full GC. Let the collector decide; fix the allocation pattern or the heap size instead.' },
    { mistake: 'Using finalize() to close files or connections.', fix: 'finalize() is deprecated for removal (JEP 421): it may run late or never. Use try-with-resources (AutoCloseable) for deterministic cleanup, and Cleaner only as a last-resort safety net.' },
    { mistake: 'Believing "Java has GC, so it cannot leak memory".', fix: 'GC only frees UNREACHABLE objects. A static Map that keeps growing, unremoved listeners or ThreadLocals in pooled threads keep objects reachable forever. Use bounded caches (Caffeine with maximumSize/expireAfterWrite), remove listeners, and call ThreadLocal.remove() in a finally block.' },
    { mistake: 'Thinking an object is freed the moment you set its reference to null.', fix: 'Setting it to null only makes it ELIGIBLE (if it was the last reference). It is reclaimed at some later GC. Setting locals to null at the end of a method is pointless; they go out of scope anyway.' },
    { mistake: 'Tuning dozens of GC flags copied from old blog posts (CMS, PermGen, NewRatio ...).', fix: 'CMS and PermGen no longer exist. Start with defaults (G1), set a sensible -Xmx, maybe MaxGCPauseMillis, turn on -Xlog:gc, and change one thing at a time based on the logs. Try ZGC if pauses are the problem.' },
  ],
  realTimeUsage: [
    'Spring Boot microservices usually run on the default G1 with -XX:MaxRAMPercentage in containers. Latency-sensitive services (payments, ad bidding, search) often move to generational ZGC (-XX:+UseZGC) on Java 21+ to remove pause spikes.',
    'Batch jobs (Spring Batch, nightly ETL) often use Parallel GC, because total throughput matters more than individual pause times.',
    'Hibernate/JPA: loading 100,000 entities in one persistence context keeps every entity reachable from the session\'s first-level cache until the transaction ends. Batch code calls entityManager.flush() and clear() every N rows, or streams results, so the GC can reclaim them.',
    'ThreadLocal leaks in Tomcat: a ThreadLocal set during a request (e.g. a user context or a SimpleDateFormat) and never removed stays alive in the pooled worker thread. Tomcat logs warnings about this on redeploy. Frameworks such as Spring Security clear their context (SecurityContextHolder) in a finally block for this reason.',
    'Production JVMs run with -Xlog:gc*:file=... and -XX:+HeapDumpOnOutOfMemoryError. Monitoring stacks such as Micrometer + Prometheus/Grafana track jvm.gc.pause and heap usage after GC to spot leaks (old generation usage that keeps rising after each full GC).',
  ],
  interview: [
    {
      q: 'When does an object become eligible for garbage collection? What are GC roots?',
      a: 'An object is eligible when no chain of references from any GC root reaches it. GC roots are local variables and operands of live thread frames, static fields of loaded classes, active threads, JNI references and some JVM-internal references. Typical ways to lose reachability are setting the last reference to null, reassigning it, the local variable going out of scope, or the object being part of an island of isolation (objects that only refer to each other). Eligibility says nothing about when it will be collected.',
      followUps: ['Can two objects that refer to each other be collected?', 'Are static fields ever collected?', 'What are weak, soft and phantom references?'],
    },
    {
      q: 'Explain minor GC vs major/full GC and the generational hypothesis.',
      a: 'Most objects die young, so generational collectors split the heap. A minor GC collects only the young generation when Eden is full: live objects are copied to a survivor space or promoted to the old generation, and its cost is proportional to the number of survivors, so it is quick. A major GC collects the old generation and a full GC the whole heap (often with Metaspace class unloading); they use mark-sweep-compact or region evacuation and are much more expensive. Frequent full GCs usually mean the heap is too small or there is a leak.',
      followUps: ['What is promotion and the tenuring threshold?', 'Why is copying fast for the young generation but not for the old?'],
    },
    {
      q: 'Compare G1, ZGC, Shenandoah and Parallel GC. Which would you choose?',
      a: 'Parallel GC: all work in stop-the-world pauses using many threads; best total throughput, good for batch jobs. G1 (default since Java 9): region-based, concurrent marking, aims at a pause goal (200 ms by default); a balanced choice for most services. ZGC: concurrent compaction with load barriers, pauses typically under 1 ms independent of heap size, generational since Java 21; for latency-critical services and large heaps, at a small throughput/CPU cost. Shenandoah: also concurrent compacting with low pauses, from Red Hat, included in most OpenJDK builds. I would start with G1, measure with GC logs, and switch to ZGC if pause times break the latency SLA.',
      followUps: ['What is a stop-the-world pause and a safepoint?', 'What happened to CMS?'],
    },
    {
      q: 'Can a Java program have a memory leak? Give examples and how you would find one.',
      a: 'Yes: a leak in Java is an object that is still reachable but no longer needed. Examples: a static HashMap used as a cache with no eviction; listeners registered on a long-lived object and never removed; ThreadLocal values left in thread-pool threads; unclosed resources; a class loader leak after redeploys; keys with broken equals/hashCode piling up in a HashMap. To find it: watch old-generation usage after full GCs (it keeps rising), take heap dumps (jcmd <pid> GC.heap_dump or HeapDumpOnOutOfMemoryError), and use Eclipse MAT\'s dominator tree and "path to GC roots" to see who keeps the objects alive.',
      followUps: ['Why is ThreadLocal risky in thread pools?', 'How does WeakHashMap help?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'When is an object eligible for garbage collection?',
      options: ['When it has not been used for 10 seconds', 'When it can no longer be reached from any GC root', 'When the method that created it returns, always', 'Only when System.gc() is called'], answer: 1,
      explanation: 'Reachability decides eligibility. An object created in a method may still be reachable after the method returns (returned, stored in a field ...).',
      whyWrong: ['The GC does not care about time since last use.', '', 'Not if a reference to it escaped (returned or stored somewhere).', 'GC runs automatically; System.gc() is only a hint.'],
    },
    {
      difficulty: 'BASIC', question: 'What does System.gc() do?',
      options: ['Guarantees an immediate full GC', 'Frees all objects, including reachable ones', 'Suggests that the JVM run a GC; the JVM may ignore it', 'Disables garbage collection'], answer: 2,
      explanation: 'System.gc() is only a request. It can be disabled entirely with -XX:+DisableExplicitGC.',
      whyWrong: ['Nothing is guaranteed.', 'Reachable objects are never freed.', '', 'It does the opposite of disabling.'],
    },
    {
      difficulty: 'BASIC', question: 'Which garbage collector is the default in HotSpot since Java 9 (on server-class machines)?',
      options: ['G1', 'Parallel', 'CMS', 'Serial'], answer: 0,
      explanation: 'G1 became the default in Java 9 (JEP 248). Parallel was the default in Java 8.',
      whyWrong: ['', 'Parallel was the Java 8 default.', 'CMS was deprecated in 9 and removed in 14.', 'Serial is chosen only on very small machines.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How many objects are eligible for GC after the last line?',
      code: `Object a = new Object();   // object #1
Object b = new Object();   // object #2
Object c = a;
a = null;
b = c;`,
      options: ['0', '2', '3', '1'], answer: 3,
      explanation: 'Object #1 is still referenced by c and b. Object #2 lost its only reference when b was reassigned, so exactly one object is eligible.',
      whyWrong: ['b = c removed the last reference to #2.', '#1 is still reachable through c (and b).', 'Only two objects were created.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What normally triggers a minor GC?',
      options: ['Metaspace becoming full', 'The Eden space becoming full', 'A call to finalize()', 'Every 60 seconds'], answer: 1,
      explanation: 'New objects are allocated in Eden. When it cannot fit a new allocation, a young-generation (minor) collection runs.',
      whyWrong: ['A full Metaspace triggers a full GC with class unloading, not a minor GC.', '', 'finalize() does not trigger anything.', 'There is no fixed timer for minor GCs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Two objects reference each other, but no other references to them exist. What happens?',
      options: ['They can never be collected because their reference counts are 1', 'Only one of them can be collected', 'Java throws an exception', 'Both are eligible for GC: an island of isolation'], answer: 3,
      explanation: 'Java GC traces from roots instead of counting references, so unreachable cycles are collected.',
      whyWrong: ['Java does not use reference counting.', 'Both are equally unreachable.', 'Cycles are perfectly legal.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which collector is designed for pauses typically under 1 ms, independent of heap size, by moving objects concurrently with load barriers?',
      options: ['Serial', 'Parallel', 'ZGC', 'Epsilon'], answer: 2,
      explanation: 'ZGC does marking and compaction concurrently, so its pauses stay tiny even on multi-terabyte heaps. It is generational since Java 21.',
      whyWrong: ['Serial does everything in single-threaded stop-the-world pauses.', 'Parallel maximises throughput with stop-the-world pauses.', '', 'Epsilon never collects anything; it is for testing.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which of these is NOT a GC root?',
      options: ['A local variable in a method that is currently executing', 'A static field of a loaded class', 'A field of an object that is itself unreachable', 'A running Thread object'], answer: 2,
      explanation: 'A reference inside an unreachable object does not keep anything alive; the whole unreachable graph is garbage together.',
      whyWrong: ['Locals in live frames are roots.', 'Static fields are roots as long as their class is loaded.', '', 'Live threads are roots.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A service\'s heap usage after each full GC keeps climbing until OutOfMemoryError: Java heap space. A static HashMap<String, Report> cache is filled on every request and never cleared. What is the right fix?',
      options: ['Call System.gc() after each request', 'Use a bounded cache with eviction (e.g. Caffeine maximumSize/expireAfterWrite) or remove entries when they are no longer needed', 'Switch from G1 to ZGC', 'Implement finalize() in Report'], answer: 1,
      explanation: 'The map keeps every Report reachable from a static root, so no collector can free them. Only bounding or clearing the cache fixes the leak.',
      whyWrong: ['GC cannot free reachable objects, whether you call it or not.', '', 'ZGC has the same reachability rules; it would only fail later.', 'Finalizers never run for reachable objects (and are deprecated).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why must you call ThreadLocal.remove() in a finally block in a Spring Boot (Tomcat) application?',
      options: ['Pooled worker threads live for the whole application, so values left in their ThreadLocalMap leak memory and can bleed into the next request on that thread', 'ThreadLocal values are stored in Metaspace', 'Otherwise the thread is terminated after the request', 'remove() makes the GC run immediately'], answer: 0,
      explanation: 'Tomcat reuses threads. A forgotten ThreadLocal value stays reachable from the thread (a GC root) and may even be read by a later, unrelated request.',
      whyWrong: ['', 'ThreadLocal values are ordinary heap objects reachable from the Thread.', 'Pooled threads are reused, not terminated.', 'remove() only clears the entry; it does not trigger a GC.'],
    },
  ],
  keyDefinitions: [
    { term: 'GC root', meaning: 'A starting point for reachability: live thread stack variables, static fields, active threads, JNI references.' },
    { term: 'Reachable', meaning: 'Connected to a GC root through a chain of references; reachable objects are never collected.' },
    { term: 'Island of isolation', meaning: 'A group of objects that reference each other but are unreachable from any root; eligible for GC.' },
    { term: 'Minor GC', meaning: 'Collection of the young generation, triggered when Eden is full; copies survivors.' },
    { term: 'Full GC', meaning: 'Collection of the whole heap (and often Metaspace); the most expensive kind.' },
    { term: 'Stop-the-world (STW)', meaning: 'A pause in which all application threads are stopped at a safepoint while the GC works.' },
    { term: 'Mark-sweep-compact', meaning: 'Trace and mark live objects, free the rest, then slide survivors together to remove fragmentation.' },
    { term: 'Memory leak (Java)', meaning: 'Objects that are no longer needed but are still reachable, so they are never collected.' },
  ],
  importantNotes: [
    'Eligible ≠ collected. You can never rely on WHEN an object is freed.',
    'GC frees memory only. Close files, sockets and DB connections with try-with-resources.',
    'G1 is the default since Java 9; ZGC (generational since 21) and Shenandoah are the low-pause options; CMS was removed in 14.',
    'System.gc() is a hint; finalize() is deprecated for removal → use try-with-resources / Cleaner.',
    'Java can leak memory: static collections, listeners, ThreadLocals in pools, class loaders.',
  ],
  quickRevision: [
    'Reachable from roots = live; everything else = garbage (cycles included).',
    'Eligible when: reference nulled, reassigned, out of scope, island of isolation.',
    'Young (Eden → S0/S1) → minor GC, copy. Old → major/full GC, mark-sweep-compact.',
    'Serial (small) | Parallel (throughput) | G1 (default, balanced) | ZGC / Shenandoah (low pause).',
    'Logs: -Xlog:gc. Leaks: heap dump + Eclipse MAT → path to GC roots.',
  ],
}
