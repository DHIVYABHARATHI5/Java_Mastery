import type { Lesson } from '../types'

export const howJavaWorksInternally: Lesson = {
  slug: 'm1-how-java-works-internally',
  readMinutes: 20,
  kidExplanation:
    'You write a story in English (your Java code). A translator (javac) rewrites it into a secret picture language that every Java robot understands (bytecode). When you press play, the robot (the JVM) opens the book only when it needs a page (lazy loading), checks the pages are not torn (verifier), and reads them out loud one by one (interpreter). If one page is read again and again, the robot learns it by heart so it can say it super fast next time (JIT compiler).',
  simplerExplanation:
    'Think of a song. The composer writes notes on paper (source code). A music publisher prints the notes in a standard format any musician can read (bytecode). A musician in any country (the JVM on any OS) reads the sheet and plays it. At first the musician reads each note slowly; after playing the chorus many times, they play it from memory, much faster. That is exactly how Java goes from code to running program.',
  definition:
    'Internally, Java works in two big stages. Compile time: javac parses the .java file, checks types and generates bytecode into .class files (constant pool + method bytecode). Runtime: the java launcher starts the JVM, which loads classes lazily, links and initializes them, then executes bytecode on a stack-based virtual machine — first with the interpreter, then with the JIT compiler for hot code — while the garbage collector manages memory, until all non-daemon threads finish.',
  why: [
    'Interviewers love the question "What happens when you run a Java program?" — a step-by-step answer shows real understanding.',
    'It explains odd behaviour: why the first request to a Java server is slow (warm-up), why static blocks run when they do, and why one .java file can create several .class files.',
    'Knowing what javac does (and does not do) helps you read compile errors and use tools like javap.',
    'It builds the base for advanced topics: performance tuning, class loading problems and garbage collection.',
  ],
  realWorld: {
    title: 'A delivery company',
    text: 'You write an address in your own handwriting (source code). The post office converts it to a standard barcode (bytecode) that every branch worldwide can scan. The local branch (JVM) receives the parcel, scans the barcode, checks it is valid (verification) and delivers it. If many parcels go to the same street every day, the branch creates a dedicated fast route for that street (JIT compilation). Empty boxes are collected and recycled (garbage collection).',
  },
  internal: [
    'STEP 1 — javac front end: the source is split into tokens (lexical analysis), arranged into a syntax tree (parsing), then checked for types, missing symbols and unreachable code (semantic analysis). Errors here are compile-time errors.',
    'STEP 2 — javac back end: bytecode is generated. javac does only light optimisation (for example folding compile-time constants like 2 * 3 into 6, or "a" + "b" into "ab"); the heavy optimisation is left to the JIT at runtime.',
    'STEP 3 — the .class file: starts with the magic number 0xCAFEBABE, then the class file version (Java 8 = 52, 11 = 55, 17 = 61, 21 = 65), the constant pool (names, strings, method references), fields, and methods with their bytecode. Each class — including nested and anonymous classes — gets its own .class file (Outer$Inner.class).',
    'STEP 4 — JVM startup: the java launcher (a native program) creates the JVM, sets up memory, and the Bootstrap loader loads core classes from java.base. Then the main class is loaded by the Application class loader.',
    'STEP 5 — link and initialize: the main class is verified, prepared and its static initializers run. Other classes are loaded lazily, the first time the code actually needs them.',
    'STEP 6 — run main: the JVM creates the "main" thread and calls public static void main(String[] args). Each method call pushes a frame on the thread\'s stack with a local variable array and an operand stack. The JVM is a stack machine: an instruction like iadd pops two ints off the operand stack and pushes their sum.',
    'STEP 7 — interpret, profile, JIT: the interpreter runs bytecode while counting method calls and loop iterations. When a method becomes hot, tiered compilation kicks in (C1 first, then C2 with profile-guided optimisations like inlining and escape analysis). Long-running loops can even be swapped to compiled code mid-run (on-stack replacement).',
    'STEP 8 — memory and shutdown: objects are allocated on the heap and the GC reclaims unreachable ones in the background. When the last non-daemon thread ends (or System.exit is called), shutdown hooks run and the JVM exits with a status code.',
  ],
  syntax: {
    code: `# compile: creates InternalsDemo.class and InternalsDemo$Helper.class
javac InternalsDemo.java

# disassemble the bytecode javac produced
javap -c InternalsDemo

# run normally (interpreter + JIT)
java InternalsDemo

# experiment: interpreter only, or watch the JIT compile methods
java -Xint InternalsDemo
java -XX:+PrintCompilation InternalsDemo`,
    note: 'javap ships with the JDK. -Xint disables the JIT (slow, for learning only). -XX:+PrintCompilation prints each method as the JIT compiles it.',
  },
  example: {
    title: 'Watching lazy class loading and initialization',
    code: `public class InternalsDemo {
    static {
        System.out.println("1. InternalsDemo class initialized");
    }

    static class Helper {
        static {
            System.out.println("3. Helper class initialized (only when first used)");
        }
        static int square(int n) {
            return n * n;
        }
    }

    public static void main(String[] args) {
        System.out.println("2. main() started");
        int result = Helper.square(4);
        System.out.println("4. Result: " + result);
        System.out.println("5. Calling again: " + Helper.square(5));
    }
}`,
    output: `1. InternalsDemo class initialized
2. main() started
3. Helper class initialized (only when first used)
4. Result: 16
5. Calling again: 25`,
    lineByLine: [
      { lines: '1', text: 'javac creates InternalsDemo.class for this class and a separate InternalsDemo$Helper.class for the nested class.' },
      { lines: '2-4', text: 'A static block. It runs once during the Initialization phase of InternalsDemo — BEFORE main() is called, because the JVM must initialize a class before invoking its static method.' },
      { lines: '6-9', text: 'A static nested class with its own static block. It is NOT loaded or initialized when the program starts.' },
      { lines: '10-12', text: 'In bytecode this method is roughly: iload_0, iload_0, imul, ireturn — load n twice, multiply on the operand stack, return the result.' },
      { lines: '15-16', text: 'main runs on the "main" thread and prints step 2.' },
      { lines: '17', text: 'First active use of Helper (calling its static method). Now the JVM loads, links and initializes Helper, so step 3 prints, then square(4) returns 16.' },
      { lines: '18', text: 'Prints the result.' },
      { lines: '19', text: 'Helper is already initialized, so its static block does NOT run again. square(5) returns 25.' },
    ],
  },
  execution: [
    'javac checks InternalsDemo.java and writes two class files, each starting with 0xCAFEBABE.',
    'java InternalsDemo: the launcher creates the JVM; the Bootstrap loader loads java.lang.Object, String, System and other core classes.',
    'The Application class loader loads InternalsDemo.class; it is verified and prepared.',
    'Initialization of InternalsDemo runs the static block → prints line 1.',
    'The JVM creates the main thread, pushes a frame for main and the interpreter starts executing → prints line 2.',
    'invokestatic Helper.square triggers loading + linking + initialization of Helper → prints line 3; a new frame for square is pushed, computes 16, and is popped.',
    'Lines 4 and 5 print. square is called only twice — far too few times to be JIT-compiled, so it stays interpreted.',
    'main returns, no non-daemon threads remain, the JVM shuts down with exit code 0.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'The full journey of a Java program',
    ascii: ` COMPILE TIME (javac)                     RUNTIME (java / JVM)
 ────────────────────                     ────────────────────
 Hello.java                                java Hello
    │ 1. Lexing  (tokens)                     │ 4. Start JVM, load core
    │ 2. Parsing (syntax tree)                │    classes (Bootstrap)
    │ 3. Type check + generate bytecode       │ 5. Load → Link → Init Hello
    ▼                                         │ 6. main thread calls main()
 Hello.class ─────────────────────────────▶   │ 7. Interpreter runs bytecode
 [CAFEBABE|version|                           │    hot code? ──▶ JIT ──▶
  constant pool|methods]                      │    native code (code cache)
                                              │ 8. GC cleans the heap
                                              ▼
                                   last non-daemon thread ends → exit`,
  },
  mistakes: [
    { mistake: 'Thinking javac optimises code heavily, like a C compiler.', fix: 'javac does very little optimisation. The JIT compiler optimises at runtime, using real profiling data.' },
    { mistake: 'Believing all classes are loaded when the program starts.', fix: 'Classes are loaded lazily, on first use. A class referenced only in an unused branch may never be loaded.' },
    { mistake: 'Expecting the program to end when main() returns, even with other threads running.', fix: 'The JVM waits for all non-daemon threads. Only daemon threads (like the GC threads) are ignored at exit.' },
    { mistake: 'Measuring performance with a single run.', fix: 'The first runs are interpreted (cold). Use warm-up iterations or a tool like JMH to benchmark Java correctly.' },
    { mistake: 'Running a class file compiled by a newer JDK on an older JVM.', fix: 'You get UnsupportedClassVersionError (e.g. class version 65 on Java 11). Compile with javac --release N for the target version, or upgrade the runtime.' },
  ],
  realTimeUsage: [
    'Spring Boot apps load thousands of classes at startup; features like Class Data Sharing (CDS) and AOT cache speed this up.',
    'Production teams warm up services (or use readiness probes) so that the JIT compiles hot paths before real traffic arrives.',
    'Developers use javap -c to understand what the compiler generated, e.g. for string concatenation or lambdas.',
    'CI pipelines compile with --release 17 so the JAR runs on the Java 17 servers even when building with a newer JDK.',
    'Profilers (JFR, async-profiler) and -XX:+PrintCompilation help find which methods the JIT compiled or failed to optimise.',
  ],
  interview: [
    {
      q: 'What happens internally when you run a Java program?',
      a: 'javac compiles .java into bytecode in .class files. "java ClassName" starts the JVM; the bootstrap loader loads core classes, then the application loader loads the main class. It is linked (verified, prepared, resolved) and initialized (static blocks run). The JVM creates the main thread and calls main(). The interpreter executes bytecode, the JIT compiles hot methods to native code, objects live on the heap and are cleaned by the GC. When all non-daemon threads finish, the JVM exits.',
      followUps: ['When does a static block run?', 'What is a daemon thread?', 'What is in a .class file?'],
    },
    {
      q: 'What is the JVM "stack-based" execution model?',
      a: 'Bytecode instructions work on an operand stack inside each method frame rather than on CPU registers. For a = b + c the bytecode loads b and c onto the operand stack (iload), iadd pops both and pushes the sum, and istore pops it into a local variable slot. This makes bytecode compact and independent of any real CPU\'s register layout.',
      followUps: ['What is inside a stack frame?', 'How does the JIT map this to real registers?'],
    },
    {
      q: 'What is JIT warm-up and on-stack replacement?',
      a: 'Warm-up is the period when code is still interpreted or compiled with low optimisation, so it runs slower. As counters cross thresholds, C1 and then C2 compile the method. On-stack replacement (OSR) lets the JVM switch a long-running loop that is already executing from interpreted to compiled code without waiting for the method to be called again.',
      followUps: ['What is deoptimisation?', 'How can you reduce Java startup time (CDS, GraalVM native image)?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does javac produce?',
      options: ['Native machine code', 'Bytecode in .class files', 'A .java file', 'An executable JVM'], answer: 1,
      explanation: 'javac compiles source code to bytecode stored in .class files.',
      whyWrong: ['Native code is produced later by the JIT at runtime.', '', '.java is the input, not the output.', 'The JVM is installed separately as part of the JDK/JRE.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method does the JVM call first in a standard Java application?',
      options: ['start()', 'init()', 'run()', 'public static void main(String[] args)'], answer: 3,
      explanation: 'main is the entry point (static initializers of the main class run just before it).',
      whyWrong: ['start() is for threads.', 'init() was used by old applets.', 'run() is a Runnable/Thread method.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which part of the JVM speeds up frequently executed code by compiling it to native code?',
      options: ['JIT compiler', 'Class loader', 'javac', 'Bytecode verifier'], answer: 0,
      explanation: 'The Just-In-Time compiler compiles hot methods to native machine code.',
      whyWrong: ['', 'The class loader only loads classes.', 'javac runs before the program, producing bytecode.', 'The verifier checks safety; it does not compile.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Test {
    static { System.out.print("A"); }
    public static void main(String[] args) {
        System.out.print("B");
    }
}`,
      options: ['B', 'BA', 'AB', 'Compilation error'], answer: 2,
      explanation: 'The JVM initializes Test (running its static block) before invoking main.',
      whyWrong: ['The static block also runs.', 'Static initialization happens before main, not after.', '', 'Static blocks are valid Java.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Every valid .class file begins with which magic number?',
      options: ['0xDEADBEEF', '0xJAVA0001', '0xCAFEBABE', '0x7F454C46'], answer: 2,
      explanation: 'The JVM checks for 0xCAFEBABE to recognise a class file.',
      whyWrong: ['A common debug marker, not Java.', 'Not even a valid hex number.', '', 'That is the ELF header used by Linux executables.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How many .class files does javac create for a file with one public class containing one static nested class?',
      options: ['1', '2', '0 — nested classes are not compiled', 'It depends on the OS'], answer: 1,
      explanation: 'Each class gets its own file: Outer.class and Outer$Nested.class.',
      whyWrong: ['Nested classes get their own file.', '', 'Nested classes are compiled too.', 'Bytecode output is the same on every OS.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Other {
    static { System.out.print("X"); }
}
public class Test {
    public static void main(String[] args) {
        Other o = null;
        System.out.print("Y");
    }
}`,
      options: ['Y', 'XY', 'YX', 'NullPointerException'], answer: 0,
      explanation: 'Declaring a variable of type Other (even assigning null) is not an active use, so Other is never initialized and its static block never runs.',
      whyWrong: ['', 'Other is not initialized.', 'Other is never initialized at any point.', 'No method or field is used through o.'],
    },
    {
      difficulty: 'ADVANCED', question: 'javap -c shows this bytecode for a static method with int parameters a (slot 0) and b (slot 1). Which Java code produced it?',
      code: `iload_0
iload_1
iadd
istore_2`,
      options: ['int c = a * b;', 'a = a + b;', 'int c = a + b;', 'return a + b;'], answer: 2,
      explanation: 'Load a and b onto the operand stack, add them (iadd), and store the result into local variable slot 2 — a new local c.',
      whyWrong: ['Multiplication would be imul.', 'Storing into a would be istore_0.', '', 'A return would use ireturn, not istore_2.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A class compiled with JDK 21 (class version 65) is run on Java 11. What happens and how do you fix it?',
      options: ['It runs in compatibility mode', 'UnsupportedClassVersionError; compile with --release 11 or run on Java 21+', 'The JIT converts it automatically', 'It runs but slower'], answer: 1,
      explanation: 'Older JVMs reject newer class file versions. --release makes javac produce class files (and check APIs) for the target version.',
      whyWrong: ['There is no such mode.', '', 'The JIT never sees the class; loading fails first.', 'It does not run at all.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'When does the JVM exit in a normal program (no System.exit call)?',
      options: ['Immediately when main() returns', 'When the garbage collector finishes', 'After a fixed timeout', 'When all non-daemon threads have finished'], answer: 3,
      explanation: 'The JVM keeps running while any non-daemon thread is alive; daemon threads (like GC threads) do not keep it alive.',
      whyWrong: ['If other non-daemon threads are running, the JVM waits for them.', 'GC threads are daemon threads and run continuously.', 'There is no timeout.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Bytecode', meaning: 'Compact, CPU-independent instructions for the JVM, stored in .class files.' },
    { term: 'Constant pool', meaning: 'A table in each class file holding names, literals and symbolic references.' },
    { term: 'Operand stack', meaning: 'Per-frame stack where bytecode instructions push and pop values.' },
    { term: 'Lazy loading', meaning: 'Classes are loaded and initialized only when first actively used.' },
    { term: 'Hot code', meaning: 'Methods or loops executed often enough to be JIT-compiled.' },
    { term: 'OSR', meaning: 'On-Stack Replacement — switching a running loop from interpreted to compiled code.' },
    { term: 'Daemon thread', meaning: 'A background thread that does not stop the JVM from exiting.' },
  ],
  importantNotes: [
    'javac = light optimisation; JIT = heavy, runtime optimisation.',
    'Static blocks run once per class, during initialization, before the class is first used.',
    'Class file versions: Java 8 = 52, 11 = 55, 17 = 61, 21 = 65.',
    'Use javac --release N to target older Java runtimes.',
    'javap -c ClassName shows the bytecode of a compiled class.',
  ],
  quickRevision: [
    '.java → javac (lex, parse, type-check, generate) → .class (bytecode).',
    'java → JVM starts → load → link → initialize → main thread → main().',
    'Interpreter first; hot code → JIT (C1 → C2) → code cache.',
    'GC cleans the heap; JVM exits when non-daemon threads end.',
  ],
}
