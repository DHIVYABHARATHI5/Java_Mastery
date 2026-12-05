import type { Lesson } from '../types'

export const javaArchitecture: Lesson = {
  slug: 'm1-java-architecture',
  javaVersion: '9+ (example uses ClassLoader.getName)',
  readMinutes: 20,
  kidExplanation:
    'Think of a big factory that makes toys from drawings. First, workers bring the drawing into the factory (Class Loader). Then a guard checks the drawing is safe (Verifier). The factory has rooms to keep things: a big shared store room (Heap) and a small desk for each worker (Stack). Finally the machines build the toy (Execution Engine), and a cleaner throws away broken pieces (Garbage Collector). Java architecture is just the map of this factory.',
  simplerExplanation:
    'Think of a school. The gate keeper lets students in (Class Loader). The class teacher checks their ID cards (Verifier). The school has a big common playground everyone shares (Heap) and one desk per student (Stack). Teachers do the actual teaching (Execution Engine), and the cleaning staff removes rubbish at the end of the day (Garbage Collector). Every part has one job, and together they run the school — that is what an architecture is.',
  definition:
    'Java architecture is the layered design that turns Java source code into a running program: the JDK (development tools like javac) contains the JRE/runtime (JVM + class libraries), and the JVM has three main subsystems — the Class Loader Subsystem, the Runtime Data Areas (memory), and the Execution Engine (Interpreter, JIT compiler, Garbage Collector) — plus the Java Native Interface (JNI) to native libraries.',
  why: [
    '"Explain JVM architecture" is asked in almost every Java interview from fresher to senior level.',
    'Knowing which memory area holds what explains errors like StackOverflowError and OutOfMemoryError: Java heap space / Metaspace.',
    'Class loading explains ClassNotFoundException vs NoClassDefFoundError, a very common production problem.',
    'Understanding the execution engine (interpreter + JIT) explains JVM warm-up and why benchmarks need several runs.',
  ],
  realWorld: {
    title: 'An airport',
    text: 'Passengers (classes) arrive and are checked in (loading). Security checks their bags (verification). They get seat numbers (preparation and resolution) and board (initialization). The airport has shared halls (heap, method area) and personal seats (each thread\'s stack). Pilots fly the planes (execution engine). Frequent routes get faster express lanes (JIT). Cleaning crews clear abandoned luggage (GC). International flights need special handling with other countries\' systems (JNI to native code).',
  },
  internal: [
    'LAYERS: JDK = JRE + development tools (javac, jar, javadoc, jdb, jshell). JRE = JVM + core class libraries (java.lang, java.util ...). Since Java 11, Oracle no longer ships a separate JRE; you can build a custom runtime with jlink.',
    'CLASS LOADER SUBSYSTEM — Loading: finds the .class file and reads its bytes. Three built-in loaders: Bootstrap (core java.base classes, written in native code, shown as null), Platform (called Extension before Java 9) and Application/System (your classpath). Parent delegation: a loader first asks its parent, so nobody can replace java.lang.String.',
    'CLASS LOADER SUBSYSTEM — Linking has three steps: (1) Verify — the bytecode verifier checks the code is safe and well-formed; (2) Prepare — memory for static variables is allocated and set to DEFAULT values (0, null, false); (3) Resolve — symbolic references in the constant pool (names like "java/lang/String") are replaced with direct references (can be done lazily).',
    'CLASS LOADER SUBSYSTEM — Initialization: static variables get their real values and static blocks run, top to bottom, exactly once, the first time the class is actively used.',
    'RUNTIME DATA AREAS shared by all threads: Heap — all objects and arrays, managed by the GC (young + old generations). Method Area — class metadata, method bytecode, runtime constant pool; in HotSpot since Java 8 it is implemented as Metaspace in native memory (PermGen was removed). Static variables live with the Class object on the heap (Java 8+).',
    'RUNTIME DATA AREAS per thread: JVM Stack — one frame per method call, each frame holds a local variable array, an operand stack and a reference to the constant pool. PC Register — the address of the bytecode instruction the thread is executing. Native Method Stack — used when a thread runs native (C/C++) code.',
    'EXECUTION ENGINE: the Interpreter runs bytecode one instruction at a time (quick to start). The JIT compiler (HotSpot uses tiered compilation: C1 for quick compiles, C2 for heavily optimised code) compiles hot methods to native code stored in the Code Cache. The Garbage Collector (G1 is the default since Java 9; ZGC and others are available) reclaims unreachable objects.',
    'JNI and native libraries: the Java Native Interface lets Java call C/C++ code (many core methods like System.arraycopy or Object.hashCode are native). Native libraries are .dll on Windows and .so on Linux.',
  ],
  example: {
    title: 'Peeking at the class loaders and memory areas',
    code: `public class ArchitectureDemo {
    static int counter = 0;

    public static void main(String[] args) {
        ClassLoader app = ArchitectureDemo.class.getClassLoader();
        System.out.println("My class loader: " + app.getName());
        System.out.println("Its parent: " + app.getParent().getName());
        System.out.println("String's loader: " + String.class.getClassLoader());

        int local = 10;
        StringBuilder sb = new StringBuilder("JVM");
        sb.append(" rocks");
        counter++;
        System.out.println(local + " | " + sb + " | " + counter);
    }
}`,
    output: `My class loader: app
Its parent: platform
String's loader: null
10 | JVM rocks | 1`,
    lineByLine: [
      { lines: '1', text: 'The class is loaded by the Application class loader from the classpath. Its metadata and bytecode go to the Method Area (Metaspace).' },
      { lines: '2', text: 'A static variable. In the Prepare phase it is set to the default 0; in Initialization the initializer "= 0" runs. Its value is stored with the Class object (on the heap in Java 8+).' },
      { lines: '5-6', text: 'getClassLoader() returns the loader that loaded our class. Since Java 9 class loaders have names: the application loader is named "app".' },
      { lines: '7', text: 'Its parent is the Platform class loader ("platform"), which loads some Java SE modules such as java.sql.' },
      { lines: '8', text: 'String is loaded by the Bootstrap loader, which is native code inside the JVM, so Java represents it as null.' },
      { lines: '10', text: 'local is a primitive local variable. It lives in main\'s stack frame, in the local variable array.' },
      { lines: '11-12', text: 'The StringBuilder object is created on the HEAP. The variable sb (a reference) lives on the STACK and points to it.' },
      { lines: '13-14', text: 'counter++ updates the shared static variable. The println joins everything into "10 | JVM rocks | 1".' },
    ],
  },
  execution: [
    'java ArchitectureDemo creates the JVM. The Bootstrap loader loads core classes from the java.base module (java.lang.Object, String, System ...).',
    'The Application loader is asked to load ArchitectureDemo. It delegates to Platform, which delegates to Bootstrap; neither finds it, so the Application loader loads it from the classpath.',
    'Linking: the verifier checks the bytecode, Prepare sets counter = 0 (default), and references are resolved as needed.',
    'Initialization: static initializers run (counter = 0). Then the main thread is created with its own stack and PC register.',
    'main gets a stack frame. The interpreter executes its bytecode; it is too short to become "hot", so the JIT will probably not compile it.',
    'The StringBuilder is allocated on the heap (usually in the young generation\'s Eden space).',
    'main returns, its frame is popped, the JVM shuts down and all memory is returned to the OS.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'JVM architecture',
    ascii: `  .class files
       │
       ▼
┌──────────────────── CLASS LOADER SUBSYSTEM ─────────────────────┐
│ Loading            →  Linking                →  Initialization  │
│ Bootstrap/Platform    Verify/Prepare/Resolve    static blocks   │
│ /Application                                                    │
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌───────────────────── RUNTIME DATA AREAS ────────────────────────┐
│ Shared:   [ Method Area / Metaspace ]   [        HEAP         ] │
│ Per thread: [ JVM Stack ] [ PC Register ] [ Native Method Stack]│
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌──────────────── EXECUTION ENGINE ────────────────┐   ┌─────────┐
│ Interpreter │ JIT (C1/C2) → Code Cache │   GC    │◀─▶│   JNI   │
└──────────────────────────────────────────────────┘   └────┬────┘
                                                    Native libraries`,
  },
  mistakes: [
    { mistake: 'Saying static variables are stored on the stack.', fix: 'Statics belong to the class, not to a method call. In Java 8+ HotSpot they are stored with the Class object in the heap; class metadata is in Metaspace.' },
    { mistake: 'Saying "PermGen" when talking about Java 8+.', fix: 'PermGen was removed in Java 8 and replaced by Metaspace, which uses native memory and grows automatically (limit with -XX:MaxMetaspaceSize).' },
    { mistake: 'Confusing ClassNotFoundException with NoClassDefFoundError.', fix: 'ClassNotFoundException: a class requested by name at runtime (Class.forName, loadClass) is not found. NoClassDefFoundError: the class was present at compile time but is missing or failed to initialise at runtime.' },
    { mistake: 'Thinking the Prepare phase assigns your values to static variables.', fix: 'Prepare assigns only DEFAULT values (0, null, false). Your values are assigned in the Initialization phase. (static final compile-time constants are a special case set from the constant pool.)' },
    { mistake: 'Believing each thread has its own heap.', fix: 'The heap and method area are shared by all threads. Each thread has its own stack, PC register and native method stack.' },
  ],
  realTimeUsage: [
    'Tuning production servers with -Xms/-Xmx (heap size), -Xss (thread stack size) and -XX:MaxMetaspaceSize.',
    'Diagnosing OutOfMemoryError with heap dumps (-XX:+HeapDumpOnOutOfMemoryError) analysed in Eclipse MAT or VisualVM.',
    'Application servers (Tomcat) and Spring Boot devtools use custom class loaders to load and reload web applications.',
    'Choosing a garbage collector (G1, ZGC) for low-latency services such as payment APIs.',
    'Using jlink to build a small custom runtime image for Docker containers.',
  ],
  interview: [
    {
      q: 'Explain the JVM architecture in detail.',
      a: 'The JVM has three parts. (1) Class Loader Subsystem: loading (Bootstrap, Platform, Application loaders with parent delegation), linking (verify, prepare, resolve) and initialization (static blocks). (2) Runtime Data Areas: heap and method area/Metaspace shared by all threads; JVM stack, PC register and native method stack per thread. (3) Execution Engine: interpreter, JIT compiler (C1/C2 tiered) with code cache, and garbage collector. JNI connects to native libraries.',
      followUps: ['What is stored in a stack frame?', 'Why was PermGen replaced by Metaspace?', 'What is the code cache?'],
    },
    {
      q: 'What are the phases of class loading?',
      a: 'Loading (read the .class bytes and create a Class object), Linking — Verification (bytecode is safe), Preparation (static fields get default values), Resolution (symbolic references become direct references) — and Initialization (static initializers and static blocks run in textual order, once, on first active use).',
      followUps: ['When exactly is a class initialized?', 'Does accessing a static final constant initialize the class?'],
    },
    {
      q: 'What is the parent delegation model and why is it used?',
      a: 'When a class loader is asked for a class, it first delegates to its parent; only if the parent cannot find it does it load the class itself. Application → Platform → Bootstrap. This prevents duplicate loading and stops user code from replacing core classes such as java.lang.String, which is important for security.',
      followUps: ['How can you write a custom class loader?', 'Name a case where delegation is intentionally broken (e.g. web containers).'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JVM component loads .class files into memory?',
      options: ['Garbage Collector', 'JIT compiler', 'Class Loader', 'PC Register'], answer: 2,
      explanation: 'The Class Loader Subsystem finds and loads class files.',
      whyWrong: ['GC frees memory.', 'JIT compiles hot code.', '', 'PC register tracks the current instruction of a thread.'],
    },
    {
      difficulty: 'BASIC', question: 'Where are objects created with new stored?',
      options: ['Heap', 'Stack', 'PC Register', 'Code Cache'], answer: 0,
      explanation: 'All objects and arrays are allocated on the heap.',
      whyWrong: ['', 'The stack holds frames, local primitives and references.', 'The PC register holds an instruction address.', 'The code cache holds JIT-compiled native code.'],
    },
    {
      difficulty: 'BASIC', question: 'Which memory area is created separately for EACH thread?',
      options: ['Heap', 'Method Area', 'Metaspace', 'JVM Stack'], answer: 3,
      explanation: 'Every thread gets its own JVM stack (and PC register and native method stack).',
      whyWrong: ['Shared by all threads.', 'Shared by all threads.', 'Metaspace implements the shared method area.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the correct order of class loading phases?',
      options: ['Initialization → Linking → Loading', 'Loading → Linking (Verify, Prepare, Resolve) → Initialization', 'Verify → Loading → Initialization → Prepare', 'Loading → Initialization → Linking'], answer: 1,
      explanation: 'A class is first loaded, then linked (verified, prepared, resolved), then initialized.',
      whyWrong: ['Reversed order.', '', 'Loading must come first.', 'Initialization comes last.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(String.class.getClassLoader());`,
      options: ['app', 'platform', 'null', 'bootstrap'], answer: 2,
      explanation: 'Core classes are loaded by the Bootstrap class loader, which is native and is represented as null in Java.',
      whyWrong: ['That is the application loader of your own classes.', 'The platform loader loads some non-core modules like java.sql.', '', 'No loader object is returned, so "bootstrap" is never printed.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In Java 8+, what replaced PermGen for storing class metadata?',
      options: ['Young generation', 'Metaspace', 'Code cache', 'String pool'], answer: 1,
      explanation: 'Metaspace, in native memory, replaced PermGen in Java 8.',
      whyWrong: ['Young generation holds new objects.', '', 'Code cache holds JIT output.', 'The string pool moved to the heap in Java 7.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class A {
    static int x = 10;
    static { x = 20; }
}
// in main:
System.out.println(A.x);`,
      options: ['0', '10', 'Compilation error', '20'], answer: 3,
      explanation: 'Prepare sets x = 0. Initialization then runs static initializers in textual order: x = 10, then the static block sets x = 20.',
      whyWrong: ['0 is only the temporary default during Prepare.', 'The static block runs after the initializer.', 'The code is valid.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'In the Preparation phase of linking, static variables are:',
      options: ['Allocated and set to default values (0, null, false)', 'Assigned the values written in your code', 'Garbage collected', 'Compiled to native code'], answer: 0,
      explanation: 'Your values are assigned later, during Initialization.',
      whyWrong: ['', 'That happens in Initialization.', 'GC is unrelated to class preparation.', 'JIT compilation is unrelated.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'NoClassDefFoundError most commonly means:',
      options: ['The class name has a typo in Class.forName', 'The class existed at compile time but is missing (or failed to initialize) at runtime', 'The heap is full', 'A method was called recursively too deep'], answer: 1,
      explanation: 'It is an Error thrown when the JVM cannot find/define a class that the compiled code depends on — typically a missing JAR on the runtime classpath.',
      whyWrong: ['That gives ClassNotFoundException.', '', 'That is OutOfMemoryError.', 'That is StackOverflowError.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about the JIT compiler in HotSpot is correct?',
      options: ['It compiles all bytecode before main starts', 'It replaces the garbage collector', 'It compiles every method exactly once at class loading', 'It uses tiered compilation: C1 compiles quickly, C2 optimises hot code heavily, results go to the code cache'], answer: 3,
      explanation: 'HotSpot starts by interpreting, then compiles hot methods with C1 and later C2 based on profiling.',
      whyWrong: ['Only hot code is compiled, at runtime.', 'JIT and GC are separate parts of the execution engine.', 'Compilation is triggered by usage counts, not at loading.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Class Loader', meaning: 'Component that finds .class bytes and creates Class objects (Bootstrap, Platform, Application).' },
    { term: 'Parent delegation', meaning: 'A loader asks its parent first before loading a class itself.' },
    { term: 'Metaspace', meaning: 'Native-memory area holding class metadata (Java 8+), replacing PermGen.' },
    { term: 'Stack frame', meaning: 'Per-method-call block holding local variables, the operand stack and a constant pool reference.' },
    { term: 'PC Register', meaning: 'Per-thread pointer to the bytecode instruction being executed.' },
    { term: 'Code Cache', meaning: 'Memory where JIT-compiled native code is stored.' },
    { term: 'JNI', meaning: 'Java Native Interface — lets Java call C/C++ native code.' },
  ],
  importantNotes: [
    'Shared: Heap, Method Area (Metaspace). Per thread: Stack, PC Register, Native Method Stack.',
    'StackOverflowError = stack too deep; OutOfMemoryError = heap/metaspace full.',
    'Before Java 9 the Platform loader was called the Extension class loader.',
    'G1 is the default garbage collector since Java 9.',
    'A class is initialized only once, on first active use (new, static method call, non-constant static field access).',
  ],
  quickRevision: [
    'JDK ⊃ JRE ⊃ JVM.',
    'JVM = Class Loader + Runtime Data Areas + Execution Engine (+ JNI).',
    'Loading → Linking (Verify, Prepare, Resolve) → Initialization.',
    'Bootstrap → Platform → Application, with parent delegation.',
    'Execution engine = Interpreter + JIT (C1/C2) + GC.',
  ],
}
