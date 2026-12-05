import type { Lesson } from '../types'

export const featuresOfJava: Lesson = {
  slug: 'm1-features-of-java',
  readMinutes: 18,
  kidExplanation:
    'Imagine a super toy robot. It can work in any house (any computer). It cleans up its own mess (it frees memory by itself). It refuses to do dangerous things (it is secure). It can do many jobs at the same time (it is multithreaded). And if it trips, it does not break into pieces — it says "oops" and keeps going (it is robust). These special powers of the robot are what we call the "features" of Java.',
  simplerExplanation:
    'Think of a good school bag. It has many pockets (Java organises code into classes). It has a strong zip so things do not fall out (Java is safe and robust). It fits on any child\'s back (Java runs on any computer). It even has a small bin pocket that empties itself (garbage collection). Every useful thing the bag can do is a "feature". Java\'s features are simply the good qualities that make it easy and safe to use.',
  definition:
    'The features of Java (often called the "Java buzzwords", from Sun\'s 1995 white paper) are the design qualities of the language and platform: Simple, Object-Oriented, Platform Independent, Portable, Architecture Neutral, Secure, Robust, Interpreted (and compiled), High Performance, Multithreaded, Distributed and Dynamic.',
  why: [
    '"What are the features of Java?" is one of the most common first questions in a Java interview — and interviewers expect you to explain WHY each feature is true, not just list names.',
    'Each feature links to a deeper topic you will study later: OOP, the JVM, garbage collection, exceptions, threads and class loading.',
    'Knowing the features helps you explain why companies choose Java for long-running, large back-end systems.',
    'Understanding them helps you avoid wrong claims such as "Java has no pointers at all" or "Java is slow because it is interpreted".',
  ],
  realWorld: {
    title: 'A modern car',
    text: 'A good car has many features: airbags and seat belts (security and robustness), automatic gears so you do not manage the engine yourself (garbage collection), the same driving controls in every country (platform independence), and many systems running at once — music, GPS, AC (multithreading). You do not buy a car for one feature; you buy it for the whole package. Companies pick Java for the same reason.',
  },
  internal: [
    'Simple: Java removed confusing C/C++ parts — explicit pointers, operator overloading, multiple inheritance of classes, header files, goto, structs and manual memory freeing.',
    'Object-Oriented: everything you write lives inside a class. Java supports the four OOP pillars — encapsulation, inheritance, polymorphism and abstraction. (It is not 100% pure OOP because of primitive types and static members.)',
    'Platform Independent: javac produces bytecode, not machine code. Any OS with a JVM can run that bytecode — "Write Once, Run Anywhere" (WORA).',
    'Architecture Neutral: the size of primitive types is fixed by the language. An int is always 32 bits and a long is always 64 bits, on every CPU. In C, the size of int can depend on the compiler and machine.',
    'Portable: because of the two points above, a Java program behaves the same on every machine — no code change needed when moving it.',
    'Secure: no explicit pointer arithmetic, the bytecode verifier rejects illegal code before it runs, array indexes are always checked, and Strings are immutable so they cannot be changed behind your back.',
    'Robust: strong type checking at compile time, mandatory handling of checked exceptions, automatic garbage collection (no memory leaks from forgotten free()) and runtime checks (bounds, null, casts) make Java programs hard to crash silently.',
    'Interpreted + High Performance: the JVM first interprets bytecode, then the JIT compiler turns hot code into optimised native machine code, so long-running Java code runs close to C/C++ speed.',
    'Multithreaded: threads are built into the language (Thread, Runnable, synchronized) and the java.util.concurrent library, so one program can do many tasks at once. Java 21 added lightweight virtual threads.',
    'Distributed: networking is in the standard library (java.net, HTTP client since Java 11, RMI), so programs can talk to other machines easily.',
    'Dynamic: classes are loaded lazily at runtime, only when first needed, and code can inspect itself with reflection. That is how frameworks like Spring create objects for you.',
  ],
  example: {
    title: 'Several features in one small program',
    code: `public class FeaturesDemo {
    static class Account {
        private double balance;
        void deposit(double amount) {
            if (amount <= 0) {
                throw new IllegalArgumentException("Amount must be positive");
            }
            balance += amount;
        }
        double getBalance() {
            return balance;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account acc = new Account();
        acc.deposit(500);
        System.out.println("Balance: " + acc.getBalance());

        try {
            acc.deposit(-50);
        } catch (IllegalArgumentException e) {
            System.out.println("Robust: " + e.getMessage());
        }

        int[] marks = {90, 85};
        try {
            System.out.println(marks[2]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Secure: index 2 is outside the array");
        }

        Thread worker = new Thread(() -> System.out.println("Multithreaded: hello from worker"));
        worker.start();
        worker.join();
        System.out.println("Main thread done");
    }
}`,
    output: `Balance: 500.0
Robust: Amount must be positive
Secure: index 2 is outside the array
Multithreaded: hello from worker
Main thread done`,
    lineByLine: [
      { lines: '1', text: 'Everything lives inside a class — Object-Oriented. The file must be saved as FeaturesDemo.java.' },
      { lines: '2-3', text: 'A nested class Account with a private field balance. private hides the data so outside code cannot change it directly — encapsulation.' },
      { lines: '4-9', text: 'deposit() validates input. If the amount is not positive it throws an exception instead of silently storing bad data.' },
      { lines: '10-12', text: 'A getter gives read-only access to the balance.' },
      { lines: '15', text: 'main is the entry point. "throws InterruptedException" is needed because join() (line 34) can throw this checked exception — the compiler forces us to deal with it (robustness).' },
      { lines: '16-18', text: 'new Account() creates an object on the heap. We never free it ourselves — the garbage collector does that. The int 500 is widened to double, so it prints 500.0.' },
      { lines: '20-24', text: 'Depositing -50 throws IllegalArgumentException. We catch it and the program keeps running — robust.' },
      { lines: '26-31', text: 'marks has only indexes 0 and 1. In C, reading marks[2] would read random memory. Java checks every index and throws ArrayIndexOutOfBoundsException — secure and robust.' },
      { lines: '33-35', text: 'A second thread runs a lambda. join() makes main wait until the worker finishes, so the output order is fixed — multithreading built into the language.' },
      { lines: '36', text: 'Printed last, after the worker thread has finished.' },
    ],
  },
  execution: [
    'javac FeaturesDemo.java creates two class files: FeaturesDemo.class and FeaturesDemo$Account.class (one per class, even nested ones).',
    'java FeaturesDemo starts the JVM; the class loader loads FeaturesDemo. Account is loaded only when it is first used on line 16 (dynamic loading).',
    'An Account object is created on the heap; deposit(500) sets balance to 500.0 and it is printed.',
    'deposit(-50) throws an exception; the catch block prints the message and execution continues normally.',
    'marks[2] is checked by the JVM at runtime, the exception is thrown and caught, and the safe message is printed.',
    'A new thread is started; main waits on join() until "Multithreaded: hello from worker" is printed.',
    'main prints "Main thread done" and ends. No non-daemon threads remain, so the JVM exits. Unused objects never needed manual cleanup.',
  ],
  diagram: {
    title: 'Java features grouped by what they give you',
    ascii: `                    ┌──────────────────────┐
                    │   FEATURES OF JAVA   │
                    └──────────┬───────────┘
       ┌──────────────┬────────┴───────┬───────────────┐
       ▼              ▼                ▼               ▼
 ┌───────────┐ ┌─────────────┐ ┌──────────────┐ ┌─────────────┐
 │ EASY      │ │ RUNS        │ │ SAFE         │ │ FAST &      │
 │           │ │ ANYWHERE    │ │              │ │ SCALABLE    │
 │ Simple    │ │ Platform    │ │ Secure       │ │ JIT = High  │
 │ OOP       │ │ independent │ │ Robust       │ │ performance │
 │           │ │ Portable    │ │ (GC, checks, │ │ Multithread │
 │           │ │ Arch-neutral│ │  exceptions) │ │ Distributed │
 │           │ │             │ │              │ │ Dynamic     │
 └───────────┘ └─────────────┘ └──────────────┘ └─────────────┘`,
  },
  mistakes: [
    { mistake: 'Saying "Java has no pointers at all".', fix: 'Java has references (which are like safe pointers) but no explicit pointers and no pointer arithmetic. You cannot do p++ on a memory address.' },
    { mistake: 'Saying "Java is slow because it is interpreted".', fix: 'Java is interpreted AND JIT-compiled. Hot code becomes optimised native code, so long-running Java services are very fast.' },
    { mistake: 'Treating "platform independent" and "portable" as exactly the same thing.', fix: 'Platform independent = same bytecode runs on any OS with a JVM. Portable = the program behaves the same everywhere, which also needs fixed primitive sizes (architecture neutral).' },
    { mistake: 'Claiming Java is 100% object-oriented.', fix: 'Primitives (int, char, boolean...) are not objects and static members belong to the class, so Java is not purely OOP.' },
    { mistake: 'Saying garbage collection means memory leaks are impossible.', fix: 'GC frees objects with no references. If you keep references you do not need (for example in a static List that only grows), memory can still leak.' },
    { mistake: 'Just listing buzzwords in an interview.', fix: 'For each feature, give one reason: "Secure because there is no pointer arithmetic and the bytecode verifier checks code before it runs."' },
  ],
  realTimeUsage: [
    'Banking systems rely on robustness and security: exceptions, strong typing and no pointer arithmetic reduce crash and memory-corruption bugs.',
    'Web servers such as Tomcat use multithreading to serve thousands of users at the same time.',
    'Spring Boot depends on the dynamic feature: it scans classes, uses reflection and creates beans at runtime.',
    'Companies build a JAR once on a developer laptop (Windows or macOS) and deploy the same JAR to Linux servers or Docker containers — platform independence.',
    'Microservices talk to each other over HTTP/REST using Java\'s built-in networking libraries — distributed computing.',
  ],
  interview: [
    {
      q: 'What are the main features of Java? Explain any four.',
      a: 'Simple, object-oriented, platform independent, portable, architecture neutral, secure, robust, interpreted, high performance, multithreaded, distributed and dynamic. Examples: (1) Platform independent — javac creates bytecode that runs on any OS with a JVM. (2) Robust — strong typing, exception handling, GC and runtime checks. (3) Secure — no pointer arithmetic, bytecode verifier, bounds checking. (4) Multithreaded — built-in Thread API and java.util.concurrent.',
      followUps: ['Why is Java called robust?', 'What makes Java secure?', 'Is Java fully object-oriented?'],
    },
    {
      q: 'How is Java high performance if it is interpreted?',
      a: 'The JVM starts by interpreting bytecode, but it profiles the program. Methods and loops that run many times ("hot spots") are compiled by the JIT compiler into optimised native code and cached. The JIT can even use runtime information (like which branch is taken most) to optimise better than a static compiler in some cases. That is why the HotSpot JVM is named HotSpot.',
      followUps: ['What is the difference between C1 and C2 JIT compilers?', 'What is JVM warm-up?'],
    },
    {
      q: 'What is the difference between platform independent and architecture neutral?',
      a: 'Platform independent means the compiled bytecode runs on any operating system that has a JVM. Architecture neutral means the language does not depend on the CPU architecture — for example, int is always 32 bits whether the CPU is 32-bit or 64-bit, and byte order inside the class file is fixed. Together they make Java portable.',
      followUps: ['Is the JVM itself platform independent?', 'What is the size of char in Java and why?'],
    },
    {
      q: 'Why does Java not support explicit pointers?',
      a: 'Pointers allow direct memory access and arithmetic, which can cause crashes, memory corruption and security holes. Java uses references instead: you can point to an object, but you cannot do arithmetic on the address or access random memory. This makes Java simpler, safer and lets the GC move objects around in memory.',
      followUps: ['Is Java pass by value or pass by reference?', 'What is a NullPointerException then?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of the following is NOT a feature of Java?',
      options: ['Platform independent', 'Multithreaded', 'Explicit pointer arithmetic', 'Object-oriented'], answer: 2,
      explanation: 'Java removed explicit pointers and pointer arithmetic for safety and simplicity.',
      whyWrong: ['Platform independence (WORA) is a core feature.', 'Java has built-in multithreading.', '', 'Java is object-oriented.'],
    },
    {
      difficulty: 'BASIC', question: 'Which Java feature automatically frees memory of objects that are no longer used?',
      options: ['Garbage collection', 'Multithreading', 'Bytecode verifier', 'JIT compiler'], answer: 0,
      explanation: 'The garbage collector reclaims memory of unreachable objects, so you never call free() or delete.',
      whyWrong: ['', 'Multithreading runs tasks in parallel; it does not free memory.', 'The verifier checks bytecode safety.', 'The JIT compiles hot code for speed.'],
    },
    {
      difficulty: 'BASIC', question: '"Write Once, Run Anywhere" describes which feature?',
      options: ['Robust', 'Multithreaded', 'Distributed', 'Platform independent'], answer: 3,
      explanation: 'The same bytecode runs on any OS that has a JVM.',
      whyWrong: ['Robust is about reliability and error handling.', 'Multithreaded is about running tasks at the same time.', 'Distributed is about networking between machines.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `int[] a = {1, 2, 3};
try {
    System.out.println(a[3]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("Caught");
}
System.out.println("End");`,
      options: ['A random value, then End', 'Caught, then End', 'The program crashes and prints nothing', 'Compilation error'], answer: 1,
      explanation: 'Index 3 does not exist (valid indexes are 0-2). Java checks the index at runtime, throws the exception, the catch prints "Caught", then "End" is printed.',
      whyWrong: ['That is what can happen in C. Java never reads memory outside an array.', '', 'The exception is caught, so the program continues.', 'Index checking happens at runtime; the code compiles fine.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which combination best explains why Java is called "robust"?',
      options: ['It has pointers and manual memory management', 'It runs only on one OS', 'Strong type checking, exception handling, garbage collection and runtime checks', 'It has no standard library'], answer: 2,
      explanation: 'Robust means hard to break: errors are caught early by the compiler, and at runtime by exceptions and checks, while GC prevents many memory bugs.',
      whyWrong: ['Java has neither explicit pointers nor manual freeing.', 'Java runs on many OSs.', '', 'Java has a very large standard library.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which feature lets the JVM load a class only when the program first needs it, and lets frameworks inspect classes at runtime?',
      options: ['Dynamic', 'Architecture neutral', 'Simple', 'Distributed'], answer: 0,
      explanation: 'Java is dynamic: classes are loaded lazily at runtime and reflection lets code examine and use classes it did not know at compile time.',
      whyWrong: ['', 'Architecture neutral is about fixed type sizes and CPU independence.', 'Simple is about easy syntax.', 'Distributed is about networking.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String s = "Java";
s.concat(" Rocks");
System.out.println(s);`,
      options: ['Java Rocks', 'Java', ' Rocks', 'Compilation error'], answer: 1,
      explanation: 'Strings are immutable. concat() returns a NEW String, but the result is not stored, so s still refers to "Java". Immutability is part of Java\'s security design.',
      whyWrong: ['You would need s = s.concat(" Rocks"); to get this.', '', 's is never changed to " Rocks".', 'Ignoring a return value is legal Java.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is Java called "architecture neutral"?',
      options: ['Because it has no classes', 'Because it can only run on 64-bit CPUs', 'Because the JVM is the same binary on every OS', 'Because primitive sizes are fixed, e.g. int is always 32 bits on every CPU'], answer: 3,
      explanation: 'The Java language specification fixes the size and behaviour of primitive types, so results do not change between CPU architectures.',
      whyWrong: ['Java is class-based.', 'Java runs on 32-bit and 64-bit systems.', 'The JVM binary is different for each OS and CPU; it is platform dependent.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Interviewer: "Java has no pointers, so it is 100% secure, right?" The best reply is:',
      options: ['Yes, no pointers means no bugs', 'No, Java actually has pointer arithmetic', 'Java has references but no pointer arithmetic; security also comes from the bytecode verifier, bounds checks and immutable Strings — but no language is 100% secure', 'Security in Java comes only from HTTPS'], answer: 2,
      explanation: 'A good answer corrects the "no pointers" myth (Java has references) and lists the real security mechanisms without over-claiming.',
      whyWrong: ['Java programs can still have bugs and vulnerabilities.', 'Java does not allow pointer arithmetic.', '', 'HTTPS is a network protocol, not a Java language feature.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement correctly relates platform independence and portability?',
      options: ['Bytecode makes Java platform independent; fixed primitive sizes (architecture neutral) plus that make it portable', 'They are unrelated features', 'Portability means Java runs without a JVM', 'Platform independence means the JVM itself is identical on every OS'], answer: 0,
      explanation: 'Running the same bytecode everywhere is not enough; it must also behave the same, which fixed type sizes and a strict specification ensure.',
      whyWrong: ['', 'Portability builds on platform independence.', 'A JVM is always needed to run bytecode.', 'Each OS has its own JVM build.'],
    },
  ],
  keyDefinitions: [
    { term: 'Buzzwords', meaning: 'The list of Java features published by Sun Microsystems in the Java white paper.' },
    { term: 'WORA', meaning: 'Write Once, Run Anywhere — compile once to bytecode, run on any JVM.' },
    { term: 'Robust', meaning: 'Strong and reliable; hard to crash because of compile-time and runtime checks.' },
    { term: 'Architecture neutral', meaning: 'Not tied to a CPU type; primitive sizes are fixed by the language.' },
    { term: 'Multithreading', meaning: 'Running several threads (tasks) inside one program at the same time.' },
    { term: 'Reflection', meaning: 'The ability of a program to inspect and use classes, methods and fields at runtime.' },
  ],
  importantNotes: [
    'Java has references, not explicit pointers — say this precisely in interviews.',
    'Java is both compiled (javac to bytecode) and interpreted/JIT-compiled (by the JVM).',
    'Fixed sizes: byte 8, short 16, int 32, long 64, float 32, double 64, char 16 bits (unsigned).',
    'The Security Manager is deprecated for removal since Java 17 (JEP 411); modern Java security relies on the verifier, language safety and the module system.',
    'Virtual threads (Java 21) made Java\'s multithreading feature much lighter and more scalable.',
  ],
  quickRevision: [
    'Simple, OOP, Platform independent, Portable, Architecture neutral.',
    'Secure, Robust, Interpreted + High performance (JIT).',
    'Multithreaded, Distributed, Dynamic.',
    'Robust = strong typing + exceptions + GC + runtime checks.',
    'Secure = no pointer arithmetic + bytecode verifier + bounds checks + immutable Strings.',
  ],
}
