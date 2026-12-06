import type { Lesson } from '../types'

export const java21Features: Lesson = {
  slug: 'm8-java-21-features',
  javaVersion: 'Java 21 (LTS, September 2023); the example needs --release 21 or later',
  readMinutes: 24,
  kidExplanation:
    'Imagine a post office. In the old days every letter needed its own postman walking with it, so a town with a thousand letters needed a thousand postmen. That is expensive! Java 21 brings "virtual threads": now one postman can carry a letter, drop it in a waiting box while the door is closed, and pick up another letter, so a few real postmen can handle thousands of letters. Java 21 also teaches Java to open parcels and look inside in one go (record patterns), to sort parcels by what is inside with simple rules like "if it is a card worth more than 1000, ask for OTP" (pattern switch with when), and gives every list an easy "first" and "last" button (sequenced collections). Java 21 is the gold edition (LTS) after Java 17.',
  simplerExplanation:
    'Think of a restaurant. Old threads were like waiters who stand next to the kitchen doing nothing while the food cooks. Virtual threads are smart waiters who take another order while waiting, so a small team serves a huge crowd. Second picture: a lunch box with compartments. Record patterns let you open the box and take out the rice, the curry and the sweet in one move, instead of opening each compartment separately. And sequenced collections are like a queue at a ticket counter where you can always ask "who is first?", "who is last?" and "show me the queue backwards".',
  definition:
    'Java 21 is the Long-Term Support (LTS) release from September 2023, two years after Java 17. It finalizes virtual threads (JEP 444), record patterns (JEP 440), pattern matching for switch (JEP 441), sequenced collections (JEP 431), generational ZGC (JEP 439) and the Key Encapsulation Mechanism API (JEP 452). It also ships several preview features (string templates, unnamed patterns and variables, unnamed classes and instance main methods, structured concurrency, scoped values) that need --enable-preview. Java 18–20 on the way added UTF-8 as the default charset, the jwebserver tool and code snippets in Javadoc.',
  why: [
    'Virtual threads let ordinary blocking code (JDBC, REST calls, file I/O) scale to many thousands of concurrent tasks without reactive programming.',
    'Pattern matching for switch and record patterns finish the "data-oriented programming" story started in 14–17: model data with records and sealed types, then take it apart safely with exhaustive switches.',
    'Sequenced collections finally give List, Deque, LinkedHashSet and LinkedHashMap a common API for first/last elements and reverse order.',
    'Generational ZGC gives very low pause times with better throughput for large heaps.',
    'As the next LTS after 17, Java 21 is the version most Spring Boot 3.x teams moved to, and Spring Boot 3.2+ can switch the whole web stack to virtual threads with one property.',
    'Interviewers now ask about virtual threads, pinning and pattern switch as standard "modern Java" questions.',
  ],
  realWorld: {
    title: 'A railway ticket booking counter',
    text: 'Thousands of passengers (requests) arrive at once. Each needs to wait for a seat check from the central server (a blocking call). With platform threads, every waiting passenger keeps one clerk (an OS thread) busy, and the station runs out of clerks. With virtual threads, the passenger\'s form is set aside while the server answers, and the clerk serves the next passenger, so a few clerks handle the crowd. The forms themselves are records, sorted by a pattern switch (Card payment above 1000 → OTP, UPI → instant, Cash → counter), and the queue is a sequenced collection where you can always see the first and last person.',
  },
  internal: [
    'Java 18 (March 2022): UTF-8 is the default charset for file readers/writers and other APIs that use the default charset (JEP 400), so code behaves the same on Windows and Linux. The jwebserver command starts a minimal static-file web server for testing (JEP 408). Javadoc gained the @snippet tag for code examples (JEP 413). Finalization was deprecated for removal (JEP 421).',
    'Java 19 and 20: previews of virtual threads (JEP 425, 436) and record patterns (JEP 405, 432), more previews of pattern switch, and incubating structured concurrency and scoped values.',
    'Virtual threads (JEP 444, final in 21): lightweight threads managed by the JVM and mounted on a small pool of carrier (platform) threads. When a virtual thread blocks on I/O, it unmounts and the carrier runs another one. Create them with Thread.ofVirtual().start(...), Thread.startVirtualThread(...) or Executors.newVirtualThreadPerTaskExecutor(). Covered in depth in the "Virtual threads" lesson.',
    'Record patterns (JEP 440, final in 21): if (obj instanceof Point(int x, int y)) deconstructs a record into its components, and patterns can be nested and can use var. Covered in the "Pattern matching" lesson.',
    'Pattern matching for switch (JEP 441, final in 21): case Circle c ->, case null ->, guards with when, and exhaustiveness checking against sealed hierarchies (no default needed). Covered in the "Pattern matching" and "Switch expressions" lessons.',
    'Sequenced collections (JEP 431): new interfaces SequencedCollection, SequencedSet and SequencedMap with getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() and reversed(). List, Deque, LinkedHashSet, SortedSet, LinkedHashMap and SortedMap now implement them.',
    'Generational ZGC (JEP 439): ZGC keeps separate young and old generations. In 21 you enable it with -XX:+UseZGC -XX:+ZGenerational; it became the default ZGC mode in 23 and the non-generational mode was removed in 24.',
    'Key Encapsulation Mechanism API (JEP 452): javax.crypto.KEM, a standard API for key-exchange schemes used by modern and post-quantum cryptography (e.g. in HPKE).',
    'Other changes in 21: preparing to disallow dynamic loading of agents (JEP 451, prints a warning when an agent such as Mockito\'s inline mock maker attaches at runtime), deprecation of the Windows 32-bit x86 port (JEP 449), and Foreign Function & Memory API still in preview (JEP 442, final in 22).',
    'PREVIEW ONLY in 21 (needs --enable-preview, not for production): string templates (JEP 430, later withdrawn in 23), unnamed patterns and variables "_" (JEP 443, final in 22), unnamed classes and instance main methods (JEP 445, final in 25 as compact source files), structured concurrency (JEP 453, still preview in 25), scoped values (JEP 446, final in 25).',
    'Java 25 (September 2025) is the next LTS. It finalizes compact source files and instance main methods (JEP 512), flexible constructor bodies (JEP 513), scoped values (JEP 506) and module import declarations (JEP 511); primitive patterns in switch and structured concurrency are still preview.',
  ],
  syntax: {
    code: `// Virtual threads (JEP 444)
Thread t = Thread.ofVirtual().name("worker").start(() -> doWork());
t.join();
try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<String> f = ex.submit(() -> callRemoteService());
    System.out.println(f.get());
}

// Record patterns (JEP 440)
record Point(int x, int y) { }
if (obj instanceof Point(int x, int y)) {
    System.out.println(x + y);
}

// Pattern matching for switch with a guard and case null (JEP 441)
String label = switch (obj) {
    case null -> "nothing";
    case Integer i when i > 100 -> "big number";
    case Integer i -> "number " + i;
    case Point(var x, var y) -> "point " + x + "," + y;
    default -> "something else";
};

// Sequenced collections (JEP 431)
List<String> list = new ArrayList<>(List.of("a", "b", "c"));
list.getFirst();      // "a"
list.getLast();       // "c"
list.reversed();      // [c, b, a]  (a reversed view)
LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
map.putFirst("top", 1);
map.firstEntry();

// Generational ZGC (Java 21 flags)
// java -XX:+UseZGC -XX:+ZGenerational -jar app.jar

// Spring Boot 3.2+: run request handling on virtual threads
// spring.threads.virtual.enabled=true`,
    note: 'Everything above is final in Java 21. Preview features (string templates, "_" unnamed variables, structured concurrency, scoped values) are deliberately not shown; they require --enable-preview in 21.',
  },
  example: {
    title: 'Sequenced collection + record patterns + guarded pattern switch + a virtual thread',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.SequencedCollection;

public class Java21Tour {
    sealed interface Payment permits Card, Upi, Cash {}
    record Card(String last4, double amount) implements Payment {}
    record Upi(String handle, double amount) implements Payment {}
    record Cash(double amount) implements Payment {}

    static String describe(Payment p) {
        return switch (p) {
            case Card(String last4, double amt) when amt > 1000 -> "Card *" + last4 + " needs OTP";
            case Card(var last4, var amt) -> "Card *" + last4 + " ok";
            case Upi(String handle, double amt) -> "UPI " + handle + " " + amt;
            case Cash c -> "Cash " + c.amount();
        };
    }

    public static void main(String[] args) throws InterruptedException {
        SequencedCollection<Payment> queue = new ArrayList<>(List.of(
                new Card("4242", 2500), new Card("1111", 200), new Upi("asha@bank", 300), new Cash(50)));
        System.out.println("first = " + queue.getFirst());
        System.out.println("last  = " + queue.getLast());

        List<String> results = new ArrayList<>();
        Thread worker = Thread.ofVirtual().start(() -> {
            for (Payment p : queue.reversed()) {
                results.add(describe(p));
            }
        });
        worker.join();

        results.forEach(System.out::println);
        System.out.println("virtual? " + worker.isVirtual());
    }
}`,
    output: `first = Card[last4=4242, amount=2500.0]
last  = Cash[amount=50.0]
Cash 50.0
UPI asha@bank 300.0
Card *1111 ok
Card *4242 needs OTP
virtual? true`,
    lineByLine: [
      { lines: '3', text: 'SequencedCollection is a new interface in Java 21 (JEP 431). ArrayList implements it through List.' },
      { lines: '6-9', text: 'A sealed interface with three record implementations (sealed: Java 17, records: Java 16). This closed set is what lets the switch below be exhaustive.' },
      { lines: '12', text: 'A switch on an object type: pattern matching for switch (final in Java 21, JEP 441). javac --release 20 rejects it with "patterns in switch statements are not supported in -source 20".' },
      { lines: '13', text: 'A record pattern (JEP 440) takes the Card apart into last4 and amt, and the guard "when amt > 1000" adds an extra condition. Guarded cases must come before the unguarded case for the same type.' },
      { lines: '14', text: 'Another record pattern for Card, this time using var for the components. It catches every Card that the guarded case did not.' },
      { lines: '15', text: 'Deconstructs a Upi payment into its handle and amount.' },
      { lines: '16', text: 'A plain type pattern also works. No default is needed: Card, Upi and Cash cover every permitted Payment, so the compiler knows the switch is exhaustive.' },
      { lines: '21-22', text: 'A mutable ArrayList, seen through the SequencedCollection interface.' },
      { lines: '23-24', text: 'getFirst() and getLast() replace list.get(0) and list.get(list.size() - 1). Records print with their generated toString.' },
      { lines: '26', text: 'A plain ArrayList for the results. It is safe here because only the virtual thread writes to it, and the main thread reads it only after join().' },
      { lines: '27-31', text: 'Thread.ofVirtual().start(...) starts a virtual thread (JEP 444). It walks the payments in reverse order using reversed(), a view rather than a copy.' },
      { lines: '32', text: 'join() waits for the virtual thread to finish, which also guarantees that its writes to results are visible to main. That makes the output deterministic.' },
      { lines: '34', text: 'Main prints the results in the order the worker added them.' },
      { lines: '35', text: 'isVirtual() (Java 21) confirms that the worker was a virtual thread.' },
    ],
  },
  execution: [
    'javac --release 21 Java21Tour.java compiles. --release 20 fails at the pattern switch.',
    'main creates the list [Card 4242/2500, Card 1111/200, Upi asha@bank/300, Cash 50].',
    'getFirst() prints the 2500 card; getLast() prints the Cash record.',
    'A virtual thread is started. The JVM mounts it on a carrier thread from its internal ForkJoinPool.',
    'The worker iterates queue.reversed(): Cash, Upi, Card 1111, Card 4242.',
    'Cash(50) → the "case Cash c" branch → "Cash 50.0". Upi → "UPI asha@bank 300.0".',
    'Card 1111 with 200: the guard amt > 1000 is false, so it falls to the next case → "Card *1111 ok". Card 4242 with 2500: the guard is true → "Card *4242 needs OTP".',
    'main blocks in join() until the worker finishes, then prints the four results in order and "virtual? true". The output is identical on every run.',
  ],
  animation: 'threads',
  diagram: {
    title: 'From 17 to 21, and how virtual threads share carriers',
    ascii: `  Java 18  UTF-8 default · jwebserver · @snippet in Javadoc
  Java 19  virtual threads (P) · record patterns (P)
  Java 20  second previews
  Java 21  LTS  FINAL: virtual threads (444) · record patterns (440)
                       pattern switch (441) · sequenced collections (431)
                       generational ZGC (439) · KEM API (452)
                PREVIEW: string templates · unnamed _ · structured
                         concurrency · scoped values · instance main
  Java 25  LTS  (Sept 2025)

  Virtual threads (millions possible)       Carrier threads (≈ CPU cores)
   VT-1  ── running ──────────────────────▶  ┌──────────┐
   VT-2  ── blocked on I/O (unmounted) ──    │ carrier 1│
   VT-3  ── running ──────────────────────▶  │ carrier 2│
   VT-4  ── waiting in queue                 └──────────┘
   blocking call → VT unmounts → carrier picks next VT`,
  },
  mistakes: [
    { mistake: 'Pooling virtual threads (e.g. Executors.newFixedThreadPool with a virtual thread factory) to "limit" them.', fix: 'Virtual threads are cheap: create one per task with Executors.newVirtualThreadPerTaskExecutor(). To limit access to a scarce resource, use a Semaphore or a sized connection pool.' },
    { mistake: 'Doing long blocking I/O inside synchronized blocks on Java 21 virtual threads.', fix: 'In 21 this pins the virtual thread to its carrier, reducing scalability. Use ReentrantLock around blocking calls, or move to Java 24+, where JEP 491 removed pinning for synchronized.' },
    { mistake: 'Expecting virtual threads to make CPU-heavy work faster.', fix: 'They help with waiting (I/O-bound) workloads. CPU-bound work is still limited by the number of cores.' },
    { mistake: 'Putting an unguarded case before a guarded case of the same type: case Integer i -> ... then case Integer i when i > 40 -> ...', fix: 'javac reports "this case label is dominated by a preceding case label". Put the more specific (guarded) case first.' },
    { mistake: 'Using string templates or "_" in code that targets Java 21 without --enable-preview.', fix: 'They were preview features in 21. String templates were later withdrawn; "_" became final in 22. Only rely on final features in production.' },
    { mistake: 'Assuming switch on a null reference still throws NullPointerException in every case.', fix: 'Without a case null it still throws NPE. With a pattern switch you can add case null -> ... to handle it explicitly.' },
  ],
  realTimeUsage: [
    'Spring Boot 3.2 (November 2023) added spring.threads.virtual.enabled=true: Tomcat/Jetty request handling, @Async tasks and some scheduling then run on virtual threads, so classic blocking Spring MVC + JPA code can handle many more concurrent requests.',
    'JDBC drivers and HikariCP work with virtual threads, but the connection pool size still limits DB concurrency; teams keep the pool sized for the database, not for the number of threads.',
    'Some drivers and libraries used synchronized around I/O; in Java 21 that caused pinning, and vendors (e.g. PostgreSQL JDBC, MySQL Connector/J) replaced it with ReentrantLock in newer versions.',
    'Pattern switch over sealed records is used for domain events, payment/result types and REST error mapping, replacing visitor patterns and long if-else chains.',
    'getFirst()/getLast() replace get(0) and get(size() - 1) in service code; LinkedHashMap.firstEntry/pollFirstEntry help with simple LRU-style caches.',
    'Teams running large heaps (caches, search, analytics) adopted generational ZGC to keep GC pauses in the sub-millisecond range.',
  ],
  interview: [
    {
      q: 'What are the key final features of Java 21?',
      a: 'Virtual threads (JEP 444), record patterns (JEP 440), pattern matching for switch (JEP 441), sequenced collections (JEP 431), generational ZGC (JEP 439) and the Key Encapsulation Mechanism API (JEP 452). Previews in 21 included string templates (later withdrawn), unnamed patterns and variables, unnamed classes and instance main methods, structured concurrency and scoped values. On the way, Java 18 made UTF-8 the default charset and added jwebserver and Javadoc @snippet.',
      followUps: ['Which of these features have you used?', 'What is the difference between a final and a preview feature?', 'Which features from 21 became final later?'],
    },
    {
      q: 'What is a virtual thread and how is it different from a platform thread?',
      a: 'A platform thread is a thin wrapper over an OS thread: it is expensive (about 1 MB of stack reserved by default) and you can only have a few thousand. A virtual thread is managed by the JVM; its stack lives on the heap and it is mounted on a carrier platform thread only while running. When it blocks on I/O it unmounts, freeing the carrier. This allows millions of concurrent virtual threads with simple blocking code. They do not make CPU work faster, and in Java 21 blocking inside synchronized pins the carrier.',
      followUps: ['What is pinning and how do you avoid it?', 'Should you pool virtual threads?', 'How does Spring Boot enable virtual threads?'],
    },
    {
      q: 'How would you migrate a Spring Boot application from Java 17 to Java 21?',
      a: '1) Install a Java 21 JDK (e.g. Temurin) and set maven.compiler.release (or the Gradle toolchain) to 21. 2) Upgrade the build: Gradle 8.5+ to run on 21, recent Maven compiler/surefire plugins. 3) Upgrade bytecode-related libraries: Lombok 1.18.30+, Mockito/ByteBuddy, Jacoco, ASM. 4) Move to Spring Boot 3.2+ if you want virtual thread support. 5) Check behaviour changes since 17: UTF-8 default charset (18), the dynamic agent loading warning (21), deprecated finalization, and new methods on List/Deque (getFirst, reversed) that can clash with custom collection subclasses. 6) Run the full test suite and a load test; only then try spring.threads.virtual.enabled=true and look for pinning with -Djdk.tracePinnedThreads or JFR.',
      followUps: ['What is JEP 451 and why does Mockito print a warning?', 'How do you detect virtual thread pinning?'],
    },
    {
      q: 'What do record patterns and pattern matching for switch add over Java 17?',
      a: 'In 17 you could do obj instanceof Point p and then call p.x(). In 21 you can deconstruct directly: obj instanceof Point(int x, int y), nest patterns (Line(Point(var x1, var y1), Point p2)), and use patterns in switch with case null and guards (case Card c when c.amount() > 1000). Over a sealed hierarchy the compiler checks exhaustiveness, so no default is needed and adding a new subtype causes compile errors where it is not handled.',
      followUps: ['What is a dominated case label?', 'What happens if a sealed hierarchy gets a new class at runtime that the switch did not know about?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JEP made virtual threads a final feature in Java 21?',
      options: ['JEP 425', 'JEP 436', 'JEP 444', 'JEP 453'], answer: 2,
      explanation: 'Virtual threads were previewed in 19 (JEP 425) and 20 (JEP 436) and finalized in 21 by JEP 444.',
      whyWrong: ['JEP 425 was the first preview, in Java 19.', 'JEP 436 was the second preview, in Java 20.', '', 'JEP 453 is structured concurrency (preview) in Java 21.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method was added to List in Java 21 by sequenced collections?',
      options: ['first()', 'getFirst()', 'head()', 'peekFirst()'], answer: 1,
      explanation: 'SequencedCollection adds getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() and reversed().',
      whyWrong: ['first() exists on SortedSet, not as the new List method.', '', 'head() is not a List method.', 'peekFirst() is an older Deque method.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these was still a PREVIEW feature in Java 21?',
      options: ['Virtual threads', 'Record patterns', 'Structured concurrency', 'Sequenced collections'], answer: 2,
      explanation: 'Structured concurrency (JEP 453) was preview in 21 and is still preview in 25. The other three are final in 21.',
      whyWrong: ['Final in 21 (JEP 444).', 'Final in 21 (JEP 440).', '', 'Final in 21 (JEP 431).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed with Java 21?',
      code: `System.out.println(List.of(1, 2, 3).reversed());`,
      options: ['[3, 2, 1]', '[1, 2, 3]', 'UnsupportedOperationException', 'Compilation error'], answer: 0,
      explanation: 'reversed() returns a reverse-ordered view. It does not modify the immutable list, so no exception is thrown.',
      whyWrong: ['', 'The view is reversed.', 'reversed() only reads, it does not modify the list.', 'List has reversed() since Java 21.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Object o = 42;
String r = switch (o) {
    case Integer i when i > 40 -> "big";
    case Integer i -> "int";
    default -> "other";
};
System.out.println(r);`,
      options: ['int', 'other', 'Compilation error', 'big'], answer: 3,
      explanation: 'Cases are tried top to bottom. 42 is an Integer and the guard i > 40 is true, so "big" is chosen.',
      whyWrong: ['The guarded case matches first.', 'An Integer case matches before default.', 'This ordering (guarded first) is legal.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `static String f(Object o) {
    return switch (o) {
        case Integer i -> "int";
        case Integer i when i > 40 -> "big";
        default -> "other";
    };
}`,
      options: ['Compiles; f(42) returns "int"', 'Compilation error: this case label is dominated by a preceding case label', 'Compiles; f(42) returns "big"', 'Compiles but throws MatchException at runtime'], answer: 1,
      explanation: 'The unguarded case Integer i already matches every Integer, so the guarded case below it can never run. javac rejects it.',
      whyWrong: ['It does not compile.', '', 'It does not compile, and the guarded case could never be reached anyway.', 'The error is at compile time.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `String s = null;
String r = switch (s) {
    case "a" -> "A";
    default -> "other";
};
System.out.println(r);`,
      options: ['Prints other', 'Prints null', 'Compilation error', 'NullPointerException'], answer: 3,
      explanation: 'default does not match null. Without an explicit case null, switch on a null reference still throws NullPointerException, even in Java 21.',
      whyWrong: ['default never matches null.', 'Nothing is printed; the switch throws first.', 'The code is valid.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `record Point(int x, int y) {}
record Line(Point a, Point b) {}

Object o = new Line(new Point(1, 2), new Point(3, 4));
if (o instanceof Line(Point(var x1, var y1), Point p2)) {
    System.out.println(x1 + y1 + p2.x());
}`,
      options: ['6', '10', 'Compilation error', '5'], answer: 0,
      explanation: 'The nested record pattern binds x1 = 1, y1 = 2 and p2 = Point(3, 4). 1 + 2 + 3 = 6.',
      whyWrong: ['', '10 would add all four numbers, but only p2.x() is used.', 'Nested record patterns with var are legal in Java 21.', 'That would be 1 + 4 or 2 + 3.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Boot 3.2 service on Java 21 enables virtual threads, but throughput barely improves. JFR shows many pinned virtual threads. What is the most likely cause?',
      options: ['Virtual threads only work with WebFlux', 'Blocking I/O inside synchronized blocks pins virtual threads to their carriers in Java 21', 'The JVM was started without --enable-preview', 'The heap is too small for virtual threads'], answer: 1,
      explanation: 'In Java 21, a virtual thread that blocks while holding a monitor (synchronized) cannot unmount. Replace synchronized with ReentrantLock around blocking calls or upgrade libraries; Java 24 (JEP 491) removed this limitation.',
      whyWrong: ['Virtual threads are designed for blocking, imperative code like Spring MVC.', '', 'Virtual threads are final in 21; no preview flag is needed.', 'Heap size is not what causes pinning.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How do you make a Spring Boot 3.2+ application handle web requests on virtual threads?',
      options: ['Set spring.threads.virtual.enabled=true and run on Java 21+', 'Add @EnableVirtualThreads to the main class', 'Start the JVM with -XX:+UseVirtualThreads', 'Replace Tomcat with Netty'], answer: 0,
      explanation: 'Spring Boot 3.2 introduced the spring.threads.virtual.enabled property, which configures Tomcat/Jetty and task executors to use virtual threads on Java 21+.',
      whyWrong: ['', 'There is no such annotation in Spring Boot.', 'No such JVM flag exists; virtual threads are always available in 21.', 'Netty is for reactive WebFlux and is not needed.'],
    },
  ],
  keyDefinitions: [
    { term: 'Virtual thread', meaning: 'A lightweight JVM-managed thread that unmounts from its carrier while blocked (final in Java 21, JEP 444).' },
    { term: 'Carrier thread', meaning: 'A platform thread that runs (carries) virtual threads.' },
    { term: 'Pinning', meaning: 'A virtual thread that cannot unmount while blocked, e.g. inside synchronized in Java 21.' },
    { term: 'Record pattern', meaning: 'A pattern that deconstructs a record: Point(int x, int y) (final in Java 21, JEP 440).' },
    { term: 'Guard (when)', meaning: 'An extra boolean condition on a switch case pattern: case Integer i when i > 0.' },
    { term: 'Sequenced collection', meaning: 'A collection with a defined order and getFirst/getLast/reversed (Java 21, JEP 431).' },
    { term: 'Generational ZGC', meaning: 'ZGC with young and old generations for better throughput (Java 21, JEP 439).' },
  ],
  importantNotes: [
    'Final in 21: virtual threads, record patterns, pattern switch, sequenced collections, generational ZGC, KEM API.',
    'Preview in 21: string templates (withdrawn later), unnamed patterns and variables (final in 22), instance main methods (final in 25), structured concurrency (still preview), scoped values (final in 25).',
    'Java 18 made UTF-8 the default charset; this can change behaviour on Windows servers that relied on a different default.',
    'Virtual threads help I/O-bound work. Do not pool them; limit resources with semaphores or connection pools.',
    'In Java 21, synchronized + blocking I/O pins virtual threads; fixed in Java 24 (JEP 491).',
    'Spring Boot 3.2+: spring.threads.virtual.enabled=true.',
    'Java 25 (September 2025) is the next LTS after 21.',
  ],
  quickRevision: [
    '21 = LTS, Sept 2023, two years after 17.',
    '18: UTF-8 default, jwebserver, @snippet. 19/20: previews.',
    '21 final: virtual threads (444), record patterns (440), pattern switch (441), sequenced collections (431), generational ZGC (439), KEM (452).',
    'Pattern switch: case null, when guards, exhaustiveness over sealed types, dominated labels are errors.',
    'List: getFirst(), getLast(), reversed().',
    'Migration 17 → 21: JDK + build tools + Lombok/Mockito upgrades, check UTF-8 and agent warnings, then try virtual threads.',
    'Next LTS: 25.',
  ],
}
