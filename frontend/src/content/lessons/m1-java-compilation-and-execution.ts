import type { Lesson } from '../types'

export const javaCompilationAndExecution: Lesson = {
  slug: 'm1-java-compilation-and-execution',
  readMinutes: 18,
  kidExplanation:
    'Imagine you write a letter in English to a friend who lives far away and speaks many languages. First a checker reads your letter, fixes nothing, but tells you every spelling mistake. When the letter is perfect, it is written again in a special "secret code" that every post office in the world understands. Then, in your friend\'s town, a local helper reads the secret code and reads it out loud in your friend\'s own language. In Java, the checker is javac, the secret code is bytecode, and the local helper is the JVM.',
  simplerExplanation:
    'Think of a song. You write the song notes on paper (your .java file). A music teacher checks the notes for mistakes and prints a clean music sheet (the .class file). Any musician in any country (the JVM on Windows, Linux or macOS) can read that same music sheet and play it on their own instrument. Writing the sheet is "compilation". Playing it is "execution". They are two separate steps that happen at two different times.',
  definition:
    'Java runs in two phases. Compile time: the Java compiler (javac) reads .java source files, checks syntax and types, and generates platform-independent bytecode in .class files (one .class file per class). Run time: the java launcher starts a JVM, which loads the required classes (Loading → Linking → Initialization), verifies the bytecode, and executes it using an interpreter plus a Just-In-Time (JIT) compiler that turns hot code into native machine code.',
  why: [
    'Most beginner errors are either compile-time errors (red lines, javac fails) or runtime errors (exceptions) — knowing which phase you are in tells you how to fix them.',
    'Interviewers love "What happens when you run a Java program?" and "Difference between ClassNotFoundException and NoClassDefFoundError?" — both come from this topic.',
    'Real projects break with UnsupportedClassVersionError when code compiled with a new JDK is run on an older JVM. You can only fix it if you understand class file versions.',
    'Build tools (Maven, Gradle) and IDEs just automate javac and java. Knowing the raw commands makes build failures much less scary.',
    'Understanding the JIT explains why Java apps "warm up" and get faster after running for a while.',
  ],
  realWorld: {
    title: 'A book translated into Braille',
    text: 'An author writes a book (source code). A publisher proof-reads it and converts it into a standard printed edition (bytecode) — this happens once, in the publishing house (compile time). Later, in every library around the world, a reader picks up that edition and reads it (run time). A reader who reads one page again and again eventually memorises it and no longer needs to look (that is the JIT compiling hot code to native code).',
  },
  internal: [
    'Compile time — javac works in phases: (1) Parse: source text is split into tokens and built into an Abstract Syntax Tree. (2) Enter & Attribute: names are resolved and types are checked ("cannot find symbol", "incompatible types" come from here). (3) Flow analysis: checks for missing return, unreachable code, uninitialised variables and unhandled checked exceptions. (4) Desugar: removes "syntactic sugar" — enhanced for loops, autoboxing, string switch, lambdas become simpler constructs. (5) Generate: writes bytecode to .class files.',
    'javac creates one .class file per class, including non-public classes and nested classes (Outer$Inner.class, Outer$1.class for anonymous classes) — even if they are all in one .java file.',
    'A .class file starts with the magic number 0xCAFEBABE, followed by the class file version (major version 52 = Java 8, 55 = Java 11, 61 = Java 17, 65 = Java 21, 69 = Java 25), the constant pool (all names, strings and literals), fields, methods and their bytecode instructions.',
    'Run time — "java Greeter" starts the JVM. The Application class loader finds Greeter.class on the classpath (parent delegation: Bootstrap → Platform → Application). Classes are loaded lazily — only when they are first needed.',
    'Linking: the Bytecode Verifier checks the class is safe (valid jumps, correct types on the operand stack); Preparation allocates static fields with default values; Resolution turns symbolic names into real references (often lazily).',
    'Initialization: static variables get their real values and static blocks run — exactly once, the first time the class is actively used (e.g. new Helper(), calling a static method).',
    'Execution Engine: the interpreter starts executing main immediately. HotSpot counts how often methods and loops run; hot methods are compiled by the C1 compiler (fast compile) and, if they stay hot, by the C2 compiler (heavily optimised). This is called tiered compilation.',
    'The program ends when main returns and no non-daemon threads are left, or when System.exit() is called, or when an uncaught exception escapes main.',
  ],
  syntax: {
    code: `# compile: creates Greeter.class and Helper.class
javac Greeter.java

# compile into a separate output folder
javac -d out Greeter.java

# run: give the CLASS name, not the file name
java Greeter
java -cp out Greeter        # classpath = where to find .class files

# target an older Java version from a newer JDK
javac --release 17 Greeter.java

# look inside the bytecode
javap -c Greeter            # disassemble methods
javap -v Greeter | grep major   # show class file version

# Java 11+: compile in memory and run a single file
java Greeter.java`,
    note: 'javac takes FILE names (with .java). java takes a CLASS name (no .class), unless you use the Java 11+ source-file mode "java Greeter.java".',
  },
  example: {
    title: 'Watch compilation and lazy class loading',
    code: `public class Greeter {
    public static void main(String[] args) {
        System.out.println("main started");
        Helper helper = new Helper();
        System.out.println(helper.greet("Asha"));
        ClassLoader loader = Greeter.class.getClassLoader();
        System.out.println("Loaded by: " + loader.getClass().getSimpleName());
    }
}

class Helper {
    static {
        System.out.println("Helper class initialized");
    }

    String greet(String name) {
        return "Hello, " + name;
    }
}`,
    output: `main started
Helper class initialized
Hello, Asha
Loaded by: AppClassLoader`,
    lineByLine: [
      { lines: '1', text: 'The public class Greeter — so the file must be Greeter.java. "javac Greeter.java" will produce TWO files: Greeter.class and Helper.class.' },
      { lines: '2', text: 'The JVM starts execution here after loading, linking and initializing Greeter.' },
      { lines: '3', text: 'Printed first. Notice the Helper static block has NOT run yet — Helper is not needed so far.' },
      { lines: '4', text: '"new Helper()" is the first active use of Helper. Only now does the JVM load, link and initialize Helper, so its static block runs before the object is created.' },
      { lines: '5', text: 'Calls an instance method. The returned String "Hello, Asha" is printed.' },
      { lines: '6-7', text: 'Every class remembers which class loader loaded it. Classes from your classpath are loaded by the Application class loader, whose class is named AppClassLoader (Java 9+). If you run with "java Greeter.java" (source-file mode) you will see a different, in-memory loader instead.' },
      { lines: '11', text: 'A second, non-public class in the same file. Allowed — only one class per file may be public.' },
      { lines: '12-14', text: 'A static initializer block. It runs exactly once, when the class is initialized.' },
      { lines: '16-18', text: 'A normal instance method that builds and returns a String.' },
    ],
  },
  execution: [
    'You run "javac Greeter.java". javac parses the file, checks types, and writes Greeter.class and Helper.class (bytecode).',
    'You run "java Greeter". The OS starts the JVM process; the launcher asks the Application class loader to load Greeter.',
    'The class loader delegates to its parents (Platform, then Bootstrap). They cannot find Greeter, so the Application loader loads it from the classpath (current folder by default).',
    'Greeter is verified, prepared and initialized. The launcher finds public static void main(String[] args) and calls it on the main thread.',
    'Line 3 prints "main started" — the interpreter is executing bytecode.',
    'Line 4: Helper is needed for the first time. The JVM loads Helper.class, verifies it, then initializes it — the static block prints "Helper class initialized". Then the object is created on the heap.',
    'Line 5 prints "Hello, Asha". Lines 6-7 print the loader name "AppClassLoader".',
    'main returns, no other non-daemon threads exist, so the JVM shuts down and the process exits with status 0.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'Compile time vs run time',
    ascii: `   COMPILE TIME (once, on developer machine)
   Greeter.java --> [ javac: parse -> check -> generate ]
                                |
                    Greeter.class + Helper.class  (bytecode)
   ---------------------------------------------------------
   RUN TIME (every time you run "java Greeter")
   ClassLoader --> Linking (verify, prepare, resolve)
               --> Initialization (static blocks)
               --> Execution Engine
                     Interpreter  --(hot code)-->  JIT C1/C2
                           |                          |
                           +------> CPU instructions <+`,
  },
  mistakes: [
    { mistake: 'Running "java Greeter.class" or "java Greeter.java" when Greeter depends on other files in older JDKs.', fix: 'After javac, run with the class name: "java Greeter". Source-file mode compiles only one file before Java 22 (multi-file source programs arrived in Java 22).' },
    { mistake: 'Getting "Error: Could not find or load main class Greeter".', fix: 'Run the command from the folder that contains Greeter.class, or pass -cp. If the class is in a package (com.app.Greeter), run "java com.app.Greeter" from the folder ABOVE com.' },
    { mistake: 'UnsupportedClassVersionError: "class file version 65.0, this version of the Java Runtime only recognizes class file versions up to 55.0".', fix: 'The code was compiled with Java 21 but run on Java 11. Run with a newer JVM, or compile with "javac --release 11".' },
    { mistake: 'Thinking javac creates only one .class file per .java file.', fix: 'javac creates one .class per class, including nested and anonymous classes (Outer$Inner.class, Outer$1.class).' },
    { mistake: 'Confusing compile-time and run-time errors — e.g. expecting javac to catch division by zero or a null reference.', fix: 'javac catches syntax and type errors. Problems that depend on actual values (ArithmeticException, NullPointerException) only appear at run time.' },
  ],
  realTimeUsage: [
    'Maven "mvn package" and Gradle "gradle build" call javac for you, put .class files in target/classes or build/classes, and bundle them into a JAR.',
    'CI pipelines (Jenkins, GitHub Actions) fail the build on compile errors — before any code reaches a server.',
    'Production servers run "java -jar app.jar"; the JIT needs a few minutes of traffic to warm up, which is why teams do warm-up requests after deployment.',
    'Teams use "javac --release" so a library built on JDK 21 still runs for customers on JDK 17.',
    'Engineers use "javap -c" and JVM flags like -verbose:class to debug class loading and version conflicts in big applications.',
  ],
  interview: [
    {
      q: 'What happens step by step when you compile and run a Java program?',
      a: 'javac parses the .java file, checks syntax and types, and generates bytecode into .class files. When you run "java ClassName", the JVM starts, the class loader subsystem loads the class (Bootstrap → Platform → Application with parent delegation), links it (verify, prepare, resolve), initializes it (static variables and static blocks), and then invokes public static void main(String[] args). The execution engine interprets the bytecode and the JIT compiles hot methods to native code. The garbage collector frees unused objects. The JVM exits when all non-daemon threads finish or System.exit is called.',
      followUps: ['What is parent delegation and why is it used?', 'When exactly does a static block run?', 'What is tiered compilation?'],
    },
    {
      q: 'What is the difference between ClassNotFoundException and NoClassDefFoundError?',
      a: 'ClassNotFoundException is a checked exception thrown when code loads a class dynamically by name (Class.forName, ClassLoader.loadClass) and it is not on the classpath. NoClassDefFoundError is an Error thrown when a class was present at compile time but the JVM cannot find or initialize it at run time — for example a missing JAR in production, or a class whose static initializer previously failed.',
      followUps: ['What is ExceptionInInitializerError?', 'How do you debug a classpath problem?'],
    },
    {
      q: 'What is UnsupportedClassVersionError and how do you fix it?',
      a: 'Every .class file records the class file major version of the compiler that produced it (e.g. 61 for Java 17, 65 for Java 21). An older JVM refuses to run newer class files and throws UnsupportedClassVersionError. Fix it by upgrading the runtime JVM, or compiling for the older target with "javac --release N" (Maven: maven.compiler.release).',
      followUps: ['Why is --release better than -source/-target?', 'Can a Java 21 JVM run Java 8 class files?'],
    },
    {
      q: 'If Java has a JIT compiler, why does it still have an interpreter?',
      a: 'Compiling everything to native code before running would make startup slow and waste effort on code that runs only once. The interpreter starts executing immediately; the JVM profiles the code and spends JIT effort only on hot methods, using real runtime information (types actually seen, branches actually taken) to optimise better than a static compiler sometimes can.',
      followUps: ['What are C1 and C2?', 'What is deoptimization?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which command compiles a Java source file?',
      options: ['java Hello.java', 'javac Hello.java', 'javap Hello.java', 'jar Hello.java'], answer: 1,
      explanation: 'javac is the Java compiler. It turns Hello.java into Hello.class.',
      whyWrong: ['java is the launcher. In Java 11+ it can run a single source file in memory, but it is not the compiler tool and writes no .class file.', '', 'javap is a disassembler — it reads .class files.', 'jar packages .class files into an archive.'],
    },
    {
      difficulty: 'BASIC', question: 'After a successful compile, what does the .class file contain?',
      options: ['Native machine code for your CPU', 'The original source code', 'Bytecode for the JVM', 'An executable .exe program'], answer: 2,
      explanation: '.class files contain platform-independent bytecode that the JVM understands.',
      whyWrong: ['Machine code is only produced later by the JIT, in memory.', 'Source code stays in the .java file.', '', 'Java does not produce .exe files.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these errors is caught at COMPILE time?',
      options: ['Dividing an int by zero', 'A missing semicolon', 'Accessing a null reference', 'Array index out of bounds'], answer: 1,
      explanation: 'Syntax errors like a missing ; are found by javac. The others depend on values at run time.',
      whyWrong: ['ArithmeticException happens at run time.', '', 'NullPointerException happens at run time.', 'ArrayIndexOutOfBoundsException happens at run time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How many .class files does "javac Shop.java" create?',
      code: `public class Shop {
    class Cart { }
    public static void main(String[] args) { }
}
class Product { }`,
      options: ['1', '2', '3', '0 — compile error, two classes in one file'], answer: 2,
      explanation: 'One per class: Shop.class, Shop$Cart.class and Product.class.',
      whyWrong: ['Nested and extra classes get their own .class files.', 'The nested class Cart also gets a file (Shop$Cart.class).', '', 'Many classes per file are allowed; only one may be public.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Test {
    static { System.out.print("A"); }
    public static void main(String[] args) {
        System.out.print("B");
        new Other();
        new Other();
    }
}
class Other {
    static { System.out.print("C"); }
}`,
      options: ['ABCC', 'BAC', 'ACBC', 'ABC'], answer: 3,
      explanation: 'Test is initialized before main runs (A), then main prints B, then Other is initialized on first use (C). Static blocks run only once, so the second new Other() prints nothing.',
      whyWrong: ['A static block runs only once per class, not once per object.', 'Test\'s static block runs before main, not after.', 'Other is not initialized until it is first used in main.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In the class loader delegation model, which loader is asked FIRST to actually find a class like java.lang.String?',
      options: ['Application class loader', 'Platform class loader', 'A custom class loader', 'Bootstrap class loader'], answer: 3,
      explanation: 'Each loader first delegates to its parent, so the request reaches the Bootstrap loader first, which loads core classes like java.lang.String.',
      whyWrong: ['The Application loader receives the request but delegates upward before searching itself.', 'The Platform loader also delegates to Bootstrap first.', 'Custom loaders sit below Application and delegate upward too.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'A JAR built on JDK 21 fails on a server with "class file version 65.0 ... only recognizes up to 61.0". What is the server running?',
      options: ['Java 17', 'Java 11', 'Java 21', 'Java 8'], answer: 0,
      explanation: 'Major version 61 = Java 17, 65 = Java 21. Rule: major version = Java version + 44.',
      whyWrong: ['', 'Java 11 is version 55.', 'Java 21 would accept version 65.', 'Java 8 is version 52.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does the JIT compiler use to decide what to compile to native code?',
      options: ['It compiles every method before main starts', 'Runtime profiling — methods and loops that run often ("hot" code)', 'Only methods marked with the final keyword', 'Only the main method'], answer: 1,
      explanation: 'HotSpot counts invocations and loop iterations; hot code is compiled by C1 and then C2 (tiered compilation).',
      whyWrong: ['That would be ahead-of-time compilation and slow startup.', '', 'final has nothing to do with JIT selection.', 'main often runs only once; it is rarely the hottest code.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A class was available at compile time but its JAR is missing at run time. What is typically thrown when the code uses it?',
      options: ['ClassNotFoundException', 'NoClassDefFoundError', 'ClassCastException', 'UnsupportedClassVersionError'], answer: 1,
      explanation: 'The compiled code refers to the class directly; the JVM cannot find its definition at run time, so it throws NoClassDefFoundError.',
      whyWrong: ['ClassNotFoundException comes from dynamic loading by name, e.g. Class.forName("...").', '', 'ClassCastException is about wrong casts between types.', 'That is about class file version mismatch, not a missing class.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about "java Hello.java" (Java 11+ source-file mode) is TRUE?',
      options: ['It writes Hello.class to disk, then runs it', 'It needs javac to be run first', 'It compiles the source in memory and runs it without creating a .class file', 'It only works for programs without a main method'], answer: 2,
      explanation: 'JEP 330 (Java 11) added source-file mode for quick scripts and learning. Java 22 (JEP 458) extended it to programs made of multiple source files.',
      whyWrong: ['Nothing is written to disk.', 'The launcher compiles it itself.', '', 'A main method is still required.'],
    },
  ],
  keyDefinitions: [
    { term: 'Compile time', meaning: 'When javac checks your code and turns it into bytecode.' },
    { term: 'Run time', meaning: 'When the JVM loads and executes the bytecode.' },
    { term: 'Class loading', meaning: 'Finding a .class file and bringing its definition into the JVM (lazily, on first use).' },
    { term: 'Linking', meaning: 'Verification, preparation (default static values) and resolution of symbolic references.' },
    { term: 'Initialization', meaning: 'Running static variable initializers and static blocks, once per class.' },
    { term: 'Class file version', meaning: 'Major version stored in each .class file (Java version + 44, e.g. 65 = Java 21).' },
    { term: 'Tiered compilation', meaning: 'HotSpot strategy: interpret first, then compile hot code with C1, then C2.' },
  ],
  importantNotes: [
    'javac takes file names; java takes a class name (or a .java file in source-file mode).',
    'One .java file can produce many .class files.',
    'A newer JVM runs older class files; an older JVM cannot run newer ones.',
    'Classes are loaded lazily, and static blocks run only once per class.',
    'Use "javac --release N" to target an older Java version safely.',
  ],
  quickRevision: [
    '.java → javac (parse, check, generate) → .class (bytecode, starts with CAFEBABE).',
    'Run: load → link (verify, prepare, resolve) → initialize → main().',
    'Loaders: Bootstrap → Platform → Application (parent delegation).',
    'Interpreter starts fast; JIT (C1, C2) makes hot code fast.',
    'ClassNotFoundException = dynamic load by name; NoClassDefFoundError = was there at compile time, missing at run time.',
  ],
}
