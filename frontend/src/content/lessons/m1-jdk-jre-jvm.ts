import type { Lesson } from '../types'

export const jdkJreJvm: Lesson = {
  slug: 'm1-jdk-jre-jvm',
  readMinutes: 18,
  kidExplanation:
    'Imagine a kitchen. The JVM is the stove — it actually cooks the food (runs the program). The JRE is the stove plus the pots, pans and spices — everything needed to cook a ready recipe. The JDK is the whole kitchen plus the recipe-writing notebook and tools — everything needed to create new recipes AND cook them. Programmers need the JDK. People who only run programs need the JRE.',
  simplerExplanation:
    'Think of a music player. The JVM is the speaker that plays the song. The JRE is the music app with the speaker — enough to listen. The JDK is a full music studio — you can record new songs (write and compile programs) and also listen to them. Since you want to WRITE Java programs, you install the JDK, which already contains the JRE and the JVM.',
  definition:
    'JVM (Java Virtual Machine) is the runtime engine that loads, verifies and executes bytecode. JRE (Java Runtime Environment) = JVM + core class libraries (java.lang, java.util, ...) needed to run Java programs. JDK (Java Development Kit) = JRE + development tools such as javac (compiler), java (launcher), jar, javadoc, jdb (debugger), jshell. Formula: JDK ⊃ JRE ⊃ JVM.',
  why: [
    'You must know what to install: developers install the JDK; servers historically only needed a JRE.',
    'Interviewers almost always ask "Difference between JDK, JRE and JVM?" — it is one of the top-5 Java questions.',
    'Understanding the JVM explains platform independence, memory errors (OutOfMemoryError, StackOverflowError) and performance tuning (-Xmx, GC).',
  ],
  realWorld: {
    title: 'Car factory vs car vs engine',
    text: 'The JVM is the engine — it makes the car move. The JRE is the complete car — engine + body + wheels — you can drive it. The JDK is the car factory — it builds new cars and also contains complete cars to test-drive.',
  },
  internal: [
    'JVM has three main parts: (1) ClassLoader Subsystem, (2) Runtime Data Areas (memory), (3) Execution Engine.',
    'ClassLoader Subsystem: Loading (Bootstrap → Platform → Application class loaders, using parent delegation), Linking (verify, prepare default values, resolve symbolic references) and Initialization (static blocks and static variables run).',
    'Runtime Data Areas: Method Area/Metaspace (class metadata, static variables), Heap (all objects, shared by threads), Java Stack (one per thread; a frame per method call holding local variables), PC Register (current instruction per thread), Native Method Stack.',
    'Execution Engine: Interpreter (executes bytecode one instruction at a time), JIT compiler (compiles hot methods to native code), Garbage Collector (frees unreachable heap objects).',
    'JNI (Java Native Interface) lets the JVM call native C/C++ libraries.',
    'Note: since Java 11, Oracle no longer ships a separate JRE download — you install the JDK, or build a slim custom runtime with jlink.',
  ],
  syntax: {
    code: `# check installation
java -version        # runtime (JVM) version
javac -version       # compiler version (only in JDK)

# compile and run
javac Main.java      # creates Main.class
java Main            # JVM runs Main.class

# give the JVM more heap memory
java -Xms256m -Xmx1g Main`,
    note: 'If "javac" is not found but "java" works, you have only a runtime installed — install a JDK.',
  },
  example: {
    title: 'Ask the JVM about itself',
    code: `public class JvmInfo {
    public static void main(String[] args) {
        System.out.println("Java version : " + System.getProperty("java.version"));
        System.out.println("JVM name     : " + System.getProperty("java.vm.name"));
        System.out.println("OS           : " + System.getProperty("os.name"));

        Runtime rt = Runtime.getRuntime();
        long mb = 1024 * 1024;
        System.out.println("Max heap MB  : " + rt.maxMemory() / mb);
        System.out.println("CPU cores    : " + rt.availableProcessors());
    }
}`,
    output: `Java version : 21.0.2
JVM name     : OpenJDK 64-Bit Server VM
OS           : Linux
Max heap MB  : 3964
CPU cores    : 8`,
    lineByLine: [
      { lines: '1-2', text: 'A class with the main method — the JVM\'s entry point.' },
      { lines: '3', text: 'System.getProperty reads JVM system properties. "java.version" gives the running Java version.' },
      { lines: '4', text: '"java.vm.name" gives the JVM implementation name (HotSpot / OpenJDK Server VM).' },
      { lines: '5', text: '"os.name" shows which OS the JVM is running on — the same .class prints different values on different OSes.' },
      { lines: '7', text: 'Runtime.getRuntime() returns the single Runtime object that represents this JVM.' },
      { lines: '8', text: 'Helper constant: bytes in one megabyte.' },
      { lines: '9', text: 'maxMemory() = the maximum heap the JVM may use (controlled by -Xmx).' },
      { lines: '10', text: 'availableProcessors() = number of CPU cores available to the JVM.' },
    ],
  },
  execution: [
    'javac (a JDK tool) compiles JvmInfo.java into JvmInfo.class.',
    'The "java" launcher starts a JVM process for your OS.',
    'Bootstrap ClassLoader loads core classes (java.lang.Object, String, System) from the JDK modules.',
    'Application ClassLoader loads JvmInfo.class from the classpath. Linking verifies it; Initialization runs static code.',
    'The main thread gets its own Java Stack; a frame for main() is pushed.',
    'Each println call pushes a frame, prints, and the frame is popped.',
    'Runtime object and Strings are created on the Heap; the local variables rt and mb live in main\'s stack frame.',
    'main returns, its frame is popped, the JVM shuts down and releases memory to the OS.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'JDK ⊃ JRE ⊃ JVM',
    ascii: `┌─────────────────────────── JDK ───────────────────────────┐
│  javac  jar  javadoc  jdb  jshell  jlink  (dev tools)       │
│  ┌──────────────────────── JRE ──────────────────────────┐ │
│  │  Class libraries: java.lang, java.util, java.io ...   │ │
│  │  ┌───────────────────── JVM ───────────────────────┐  │ │
│  │  │ ClassLoader │ Runtime memory │ Execution engine │  │ │
│  │  │             │ Heap, Stack,   │ Interpreter, JIT,│  │ │
│  │  │             │ Metaspace, PC  │ Garbage Collector│  │ │
│  │  └─────────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘`,
  },
  mistakes: [
    { mistake: '"javac is not recognized" after installing Java.', fix: 'You installed only a runtime, or JAVA_HOME/bin is not on PATH. Install a JDK (e.g. Temurin 21) and add %JAVA_HOME%\\bin to PATH.' },
    { mistake: 'Saying "JVM is platform independent".', fix: 'The JVM is platform dependent; bytecode is platform independent.' },
    { mistake: 'Compiling with JDK 21 but running on Java 8 → UnsupportedClassVersionError.', fix: 'Run on the same or newer version, or compile with --release 8.' },
    { mistake: 'Confusing JDK versions with JVM vendors.', fix: 'Oracle JDK, OpenJDK, Eclipse Temurin, Amazon Corretto are all builds of the same Java standard.' },
  ],
  realTimeUsage: [
    'Developers install a JDK (17 or 21) on their laptop and configure it in IntelliJ.',
    'Docker images for Spring Boot services use a slim JRE-style base image (e.g. eclipse-temurin:21-jre) to keep images small.',
    'Production tuning uses JVM flags: -Xmx (max heap), -XX:+UseG1GC (garbage collector), -XX:+HeapDumpOnOutOfMemoryError.',
    'Monitoring tools (JConsole, VisualVM, Java Flight Recorder) come with the JDK and inspect the running JVM.',
  ],
  interview: [
    {
      q: 'What is the difference between JDK, JRE and JVM?',
      a: 'JVM is the engine that executes bytecode. JRE is JVM plus the standard class libraries — enough to run Java programs. JDK is JRE plus development tools like javac, jar and javadoc — needed to develop programs. JDK contains JRE, JRE contains JVM.',
      followUps: ['Can you run a Java program with only the JRE?', 'Is the JVM platform independent?', 'Is a separate JRE still shipped in Java 11+?'],
    },
    {
      q: 'Explain the JVM architecture.',
      a: 'The JVM has a ClassLoader Subsystem (loading, linking, initialization), Runtime Data Areas (Method Area/Metaspace, Heap, Java Stacks, PC registers, native method stacks), and an Execution Engine (interpreter, JIT compiler, garbage collector) plus JNI for native libraries.',
      followUps: ['What is parent delegation in class loading?', 'Which memory areas are shared between threads?', 'What causes StackOverflowError vs OutOfMemoryError?'],
    },
    {
      q: 'What is the difference between the Heap and the Stack?',
      a: 'The Heap stores objects and is shared by all threads; it is cleaned by the GC. Each thread has its own Stack storing method frames with local variables and references; frames are removed automatically when methods return.',
      followUps: ['Where are static variables stored?', 'Where is a String literal stored?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which one contains the javac compiler?',
      options: ['JVM', 'JRE', 'JDK', 'JIT'], answer: 2,
      explanation: 'Development tools like javac are part of the JDK only.',
      whyWrong: ['The JVM only executes bytecode.', 'The JRE only runs programs; it has no compiler.', '', 'JIT is part of the JVM and compiles bytecode, not source code.'],
    },
    {
      difficulty: 'BASIC', question: 'Which relationship is correct?',
      options: ['JVM ⊃ JRE ⊃ JDK', 'JDK ⊃ JRE ⊃ JVM', 'JRE ⊃ JDK ⊃ JVM', 'They are unrelated'], answer: 1,
      explanation: 'JDK contains JRE, which contains the JVM.',
      whyWrong: ['Reverse order.', '', 'JRE does not contain the JDK.', 'They are nested, not unrelated.'],
    },
    {
      difficulty: 'BASIC', question: 'What does the JVM execute?',
      options: ['.java source files', 'Bytecode', 'C++ code', 'HTML'], answer: 1,
      explanation: 'The JVM executes bytecode found in .class files.',
      whyWrong: ['Source must be compiled first (except the Java 11 single-file launcher, which compiles in memory).', '', 'The JVM does not execute C++.', 'HTML is for browsers.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which JVM memory area is shared by all threads and stores objects?',
      options: ['Java Stack', 'PC Register', 'Heap', 'Native Method Stack'], answer: 2,
      explanation: 'All objects live on the Heap, which all threads share.',
      whyWrong: ['Each thread has its own stack.', 'Each thread has its own PC register.', '', 'Each thread has its own native stack.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Infinite recursion most likely causes:',
      options: ['OutOfMemoryError: Java heap space', 'StackOverflowError', 'ClassNotFoundException', 'NullPointerException'], answer: 1,
      explanation: 'Each call adds a stack frame; endless calls exhaust the thread stack.',
      whyWrong: ['Heap errors come from too many/large objects.', '', 'That happens when a class cannot be found while loading.', 'NPE comes from using a null reference.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which class loader loads core classes such as java.lang.String?',
      options: ['Application ClassLoader', 'Platform ClassLoader', 'Bootstrap ClassLoader', 'Custom ClassLoader'], answer: 2,
      explanation: 'The Bootstrap ClassLoader (native code) loads the core java.base classes.',
      whyWrong: ['It loads classes from your classpath.', 'It loads platform modules other than java.base (formerly Extension ClassLoader).', '', 'Custom loaders are for user-defined loading.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A class compiled with JDK 21 is run on Java 8. What happens?',
      options: ['It runs normally', 'UnsupportedClassVersionError', 'NoSuchMethodError at the first method call', 'It runs in compatibility mode'], answer: 1,
      explanation: 'The class file version (65) is newer than Java 8 supports (52), so loading fails with UnsupportedClassVersionError.',
      whyWrong: ['Older JVMs cannot read newer class files.', '', 'The failure happens earlier, during class loading.', 'There is no such compatibility mode.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In class loading, the "parent delegation model" means:',
      options: ['Child loader loads first, parent only if child fails', 'A loader first asks its parent; it loads the class itself only if the parent cannot', 'All loaders load the class at the same time', 'Only the Bootstrap loader ever loads classes'], answer: 1,
      explanation: 'Delegating to the parent first ensures core classes (like java.lang.String) cannot be replaced by user classes — a security feature.',
      whyWrong: ['That is reversed (some app servers do this deliberately, but it is not the default).', '', 'Loading is not parallel duplication.', 'Application classes are loaded by the Application loader.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Where are static variables stored in Java 8+?',
      options: ['In each object on the heap', 'In the stack frame of main()', 'With the class data (Method Area/Metaspace; the values themselves are held in the Class object on the heap in HotSpot)', 'In the PC register'], answer: 2,
      explanation: 'Static fields belong to the class, not to objects. Conceptually they are in the Method Area; in HotSpot 8+ class metadata is in Metaspace and static values are stored with the java.lang.Class mirror on the heap.',
      whyWrong: ['Statics are not copied into each object.', 'Stack frames hold local variables only.', '', 'The PC register holds the current instruction address.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about Java 11+ is correct?',
      options: ['Oracle ships a separate JRE installer for every release', 'There is no separate JRE download; use the JDK or create a custom runtime with jlink', 'The JRE now contains javac', 'The JVM was removed from the JDK'], answer: 1,
      explanation: 'From Java 11, Oracle stopped shipping a standalone JRE. Slim runtimes are built with jlink (or vendors provide JRE images).',
      whyWrong: ['Oracle stopped doing that in Java 11.', '', 'JRE never contains javac.', 'The JVM is still part of the JDK.'],
    },
  ],
  keyDefinitions: [
    { term: 'JVM', meaning: 'Executes bytecode; platform dependent.' },
    { term: 'JRE', meaning: 'JVM + libraries; runs programs.' },
    { term: 'JDK', meaning: 'JRE + tools (javac, jar, javadoc); develops programs.' },
    { term: 'ClassLoader', meaning: 'Loads .class files into the JVM.' },
    { term: 'Metaspace', meaning: 'Native memory area for class metadata (replaced PermGen in Java 8).' },
  ],
  importantNotes: [
    'JDK ⊃ JRE ⊃ JVM — draw this in interviews.',
    'Heap is shared; Stack is per thread.',
    'PermGen was replaced by Metaspace in Java 8.',
    'Class loading phases: Loading → Linking (Verify, Prepare, Resolve) → Initialization.',
  ],
  quickRevision: [
    'Develop → JDK. Run → JRE. Execute bytecode → JVM.',
    'JVM = ClassLoader + Memory Areas + Execution Engine.',
    'Execution Engine = Interpreter + JIT + GC.',
    'StackOverflowError = deep recursion; OutOfMemoryError = heap full.',
  ],
}
