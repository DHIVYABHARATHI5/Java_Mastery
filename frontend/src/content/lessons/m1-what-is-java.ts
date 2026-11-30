import type { Lesson } from '../types'

export const whatIsJava: Lesson = {
  slug: 'm1-what-is-java',
  readMinutes: 15,
  kidExplanation:
    'A computer is very fast, but it does not understand English. It only understands 0s and 1s. Java is a special language that sits in the middle: you write instructions in words that look a bit like English (for example "print Hello"), and Java helps the computer understand them. It is like a translator between you and the computer.',
  simplerExplanation:
    'Think of a TV remote. You press "Volume +" and the TV gets louder. You do not need to know the electronics inside the TV. Java is your remote for the computer: you write simple commands, and Java turns them into the "electric signals" the computer understands. Another example: a recipe. A recipe is a list of steps written for a cook. A Java program is a list of steps written for a computer.',
  definition:
    'Java is a high-level, object-oriented, class-based, platform-independent programming language. Java source code is compiled into bytecode, and that bytecode runs on the Java Virtual Machine (JVM) on any operating system. Java was created by James Gosling at Sun Microsystems (released in 1995) and is now owned by Oracle.',
  why: [
    'Write once, run anywhere: the same compiled program runs on Windows, Linux and macOS without changes.',
    'It is used by banks, e-commerce, insurance and telecom companies for large, reliable back-end systems — so there are many jobs.',
    'It manages memory for you (garbage collection), so beginners make fewer dangerous mistakes than in C/C++.',
    'It has a huge standard library and ecosystem (Spring Boot, Hibernate, Kafka, Android) so you rarely start from zero.',
    'It is strongly typed — many mistakes are caught when you compile, before the program ever runs.',
  ],
  realWorld: {
    title: 'A plug adapter while travelling',
    text: 'Your phone charger (your Java program) is the same everywhere. Each country has a different wall socket (Windows, Linux, macOS). You carry a travel adapter (the JVM) made for each country. The charger never changes — only the adapter does. That is exactly how Java achieves "write once, run anywhere".',
  },
  internal: [
    'You write source code in a file that ends with .java (for example Hello.java).',
    'The Java compiler (javac) checks your code for errors and translates it into bytecode, stored in a .class file. Bytecode is not machine code for any real CPU — it is an instruction set for the JVM.',
    'When you run "java Hello", the JVM starts. Its ClassLoader loads Hello.class into memory.',
    'The Bytecode Verifier checks the bytecode is safe (no illegal memory access, correct types).',
    'The Execution Engine runs the bytecode. First the Interpreter runs it line by line; code that runs many times ("hot" code) is compiled by the JIT (Just-In-Time) compiler into fast native machine code.',
    'While running, the Garbage Collector automatically frees memory from objects that are no longer used.',
  ],
  syntax: {
    code: `public class ClassName {
    public static void main(String[] args) {
        // statements go here
    }
}`,
    note: 'Every Java program lives inside a class. Execution starts from the main method. The file name must match the public class name (ClassName.java).',
  },
  example: {
    title: 'Your first Java program',
    code: `public class Hello {
    public static void main(String[] args) {
        String name = "Priya";
        System.out.println("Hello, " + name + "!");
        System.out.println("Welcome to Java.");
    }
}`,
    output: `Hello, Priya!
Welcome to Java.`,
    lineByLine: [
      { lines: '1', text: '"public class Hello" creates a class named Hello. "public" means anyone can use it. The file must be saved as Hello.java.' },
      { lines: '2', text: 'The main method — the entry point. The JVM looks for exactly this signature: public (JVM can call it), static (no object needed), void (returns nothing), String[] args (command-line inputs).' },
      { lines: '3', text: 'Declares a variable called name of type String and stores the text "Priya" in it.' },
      { lines: '4', text: 'System.out.println prints text and moves to a new line. The + operator joins (concatenates) the strings into "Hello, Priya!".' },
      { lines: '5', text: 'Prints a second line.' },
      { lines: '6-7', text: 'Closing braces end the main method and the class. Every { must have a matching }.' },
    ],
  },
  execution: [
    'You save the file as Hello.java.',
    'You run "javac Hello.java". The compiler checks syntax and types, then creates Hello.class (bytecode).',
    'You run "java Hello". The JVM starts and the ClassLoader loads Hello.class.',
    'The verifier checks the bytecode. The JVM finds public static void main(String[] args) and calls it.',
    'Line 3 runs: a String object "Priya" is referenced by the variable name (on the stack).',
    'Line 4 runs: the strings are joined and "Hello, Priya!" is printed.',
    'Line 5 runs: "Welcome to Java." is printed.',
    'main finishes, no other threads are running, so the JVM exits.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'From source code to running program',
    ascii: `  Hello.java ──javac──▶ Hello.class ──▶ ┌────────────── JVM ──────────────┐
  (source code)          (bytecode)      │ ClassLoader → Verifier →         │
                                         │ Interpreter + JIT → Machine code │
                                         └──────────────┬──────────────────┘
                                                        ▼
                                           Windows / Linux / macOS`,
  },
  mistakes: [
    { mistake: 'File name does not match the public class name (class Hello saved as hello.java or Test.java).', fix: 'Java is case-sensitive. Save "public class Hello" as exactly Hello.java.' },
    { mistake: 'Writing "system.out.println" or "String[] Args" with wrong case.', fix: 'System has a capital S. Java keywords and class names are case-sensitive.' },
    { mistake: 'Forgetting the semicolon at the end of a statement.', fix: 'Every statement ends with ;. The compiler error "\';\' expected" points to the line.' },
    { mistake: 'Running "java Hello.class" instead of "java Hello".', fix: 'Pass the class name, not the file name, to the java command. (Since Java 11 you can also run "java Hello.java" directly for single-file programs.)' },
    { mistake: 'Thinking Java and JavaScript are the same.', fix: 'They are completely different languages. JavaScript mainly runs in browsers; Java runs on the JVM.' },
  ],
  realTimeUsage: [
    'Banking & payments: core banking, UPI/payment back-ends, fraud detection services.',
    'E-commerce: order, inventory and catalog microservices built with Spring Boot.',
    'Big data & streaming: Hadoop, Kafka, Elasticsearch and Spark run on the JVM.',
    'Android apps (Java and Kotlin both run on Android\'s runtime).',
    'Enterprise tools: IntelliJ IDEA, Jenkins and Tomcat are written in Java.',
  ],
  interview: [
    {
      q: 'What is Java and why is it called platform independent?',
      a: 'Java is a high-level, object-oriented programming language. It is platform independent because javac compiles source code into bytecode, not into machine code. Bytecode runs on the JVM, and there is a JVM for each operating system. So the same .class file runs anywhere a JVM exists. Note: Java (bytecode) is platform independent, but the JVM itself is platform dependent.',
      followUps: ['Is the JVM platform independent?', 'What is bytecode?', 'What is the role of the JIT compiler?'],
    },
    {
      q: 'Is Java a purely object-oriented language?',
      a: 'No. Java has primitive types (int, char, boolean, etc.) which are not objects, and it allows static methods that are called without an object. So it is mostly, but not 100%, object-oriented.',
      followUps: ['What are wrapper classes?', 'What is autoboxing?'],
    },
    {
      q: 'Is Java compiled or interpreted?',
      a: 'Both. javac compiles source code to bytecode. At runtime, the JVM interprets bytecode and the JIT compiler compiles frequently used parts into native machine code for speed.',
      followUps: ['What is "hot code"?', 'Name some JIT optimisations (inlining, escape analysis).'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Who is known as the father of Java?',
      options: ['Dennis Ritchie', 'James Gosling', 'Bjarne Stroustrup', 'Guido van Rossum'], answer: 1,
      explanation: 'James Gosling led the team at Sun Microsystems that created Java (released 1995).',
      whyWrong: ['Dennis Ritchie created C.', '', 'Bjarne Stroustrup created C++.', 'Guido van Rossum created Python.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the file extension of Java source code?',
      options: ['.class', '.jav', '.java', '.jvm'], answer: 2,
      explanation: 'Source code is written in .java files. The compiler produces .class files.',
      whyWrong: ['.class holds compiled bytecode, not source code.', '.jav is not a Java extension.', '', '.jvm is not a file type.'],
    },
    {
      difficulty: 'BASIC', question: 'What does javac produce when it compiles Hello.java?',
      options: ['Hello.exe', 'Hello.class containing bytecode', 'Machine code for the current CPU', 'Hello.jar'], answer: 1,
      explanation: 'javac turns source code into bytecode stored in Hello.class.',
      whyWrong: ['Java does not produce .exe files by default.', '', 'Bytecode is not machine code; the JVM later converts it.', 'A .jar is a zip of many .class files, created by the jar tool, not by javac.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement best describes "Write Once, Run Anywhere"?',
      options: ['Java source code compiles to native code for every OS at once', 'The same bytecode runs on any OS that has a JVM', 'Java programs run without any runtime', 'Java runs only inside web browsers'], answer: 1,
      explanation: 'Bytecode is the portable part. Each OS has its own JVM that understands the same bytecode.',
      whyWrong: ['javac produces one bytecode file, not native code for each OS.', '', 'A JVM (runtime) is always required.', 'Java applets in browsers are obsolete; Java mostly runs on servers.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which part of the JVM converts frequently executed bytecode into native machine code?',
      options: ['ClassLoader', 'Garbage Collector', 'JIT compiler', 'Bytecode verifier'], answer: 2,
      explanation: 'The Just-In-Time compiler compiles "hot" bytecode into native code to make it fast.',
      whyWrong: ['The ClassLoader loads .class files into memory.', 'The GC frees memory of unused objects.', '', 'The verifier checks bytecode is safe; it does not compile.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println("Java" + 1 + 2);`,
      options: ['Java3', 'Java12', '3Java', 'Compilation error'], answer: 1,
      explanation: '+ is evaluated left to right. "Java"+1 is the String "Java1", then +2 gives "Java12".',
      whyWrong: ['Addition would happen only if 1+2 came first, e.g. "Java" + (1 + 2).', '', 'The string comes first, so it is not 3Java.', 'String + int is legal Java.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which is true about Java platform independence?',
      options: ['Both bytecode and the JVM are platform independent', 'Bytecode is platform independent, the JVM is platform dependent', 'The JVM is platform independent, bytecode is not', 'Neither is platform independent'], answer: 1,
      explanation: 'One bytecode format; many OS-specific JVM implementations. That is why you download a different JDK for Windows and Linux.',
      whyWrong: ['The JVM is a native program built for each OS.', '', 'It is the other way round.', 'Bytecode is platform independent.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is Java not considered 100% object-oriented?',
      options: ['It does not support inheritance', 'It has primitive data types and static members', 'It does not support classes', 'It does not support encapsulation'], answer: 1,
      explanation: 'Primitives like int are not objects, and static members can be used without objects.',
      whyWrong: ['Java supports inheritance with extends.', '', 'Java is class-based.', 'Java supports encapsulation via private fields and getters/setters.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Since Java 11, what happens with "java Hello.java" (single file, no javac)?',
      options: ['Error: you must compile first', 'The source file is compiled in memory and run', 'It creates Hello.class on disk and stops', 'It runs only if Hello.class already exists'], answer: 1,
      explanation: 'JEP 330 (Java 11) lets the java launcher compile a single source file in memory and run it — handy for scripts and learning.',
      whyWrong: ['That was true before Java 11.', '', 'No .class file is written to disk.', 'It does not need an existing .class file.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Is Java compiled or interpreted?" The best answer is:',
      options: ['Only compiled', 'Only interpreted', 'Compiled to bytecode by javac, then interpreted and JIT-compiled by the JVM', 'Compiled directly to machine code like C'], answer: 2,
      explanation: 'Java uses both: ahead-of-time compilation to bytecode and, at runtime, interpretation plus JIT compilation.',
      whyWrong: ['It ignores the runtime interpreter/JIT.', 'It ignores javac.', '', 'Standard Java does not compile directly to machine code (GraalVM native-image is a special case).'],
    },
  ],
  keyDefinitions: [
    { term: 'Source code', meaning: 'The human-readable program you write in a .java file.' },
    { term: 'Bytecode', meaning: 'The compiled, platform-independent instructions in a .class file.' },
    { term: 'JVM', meaning: 'Java Virtual Machine — the program that runs bytecode.' },
    { term: 'JIT', meaning: 'Just-In-Time compiler — turns hot bytecode into native machine code at runtime.' },
  ],
  importantNotes: [
    'Java ≠ JavaScript.',
    'Bytecode is platform independent; the JVM is platform dependent.',
    'Execution always starts at public static void main(String[] args).',
    'Current long-term-support (LTS) versions used in companies: 8, 11, 17, 21.',
  ],
  quickRevision: [
    'Created by James Gosling, Sun Microsystems, 1995; now Oracle.',
    '.java → javac → .class (bytecode) → JVM → machine code.',
    'Features: simple, OOP, platform independent, secure, robust, multithreaded.',
    'Memory is managed automatically by the Garbage Collector.',
  ],
}
