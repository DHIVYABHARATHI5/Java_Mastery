import type { Lesson } from '../types'

export const errorVsException: Lesson = {
  slug: 'm5-error-vs-exception',
  readMinutes: 17,
  kidExplanation:
    'Imagine you are drawing a picture. If your pencil tip breaks, that is a small problem: you sharpen it and keep drawing. That is an Exception. But if the table you are drawing on collapses, there is nothing you can do with your pencil to fix it. Someone else (a grown-up with tools) has to fix the table. That is an Error. Exceptions are problems your program can deal with; Errors are problems with the place your program is running in.',
  simplerExplanation:
    'Exception = "oops, I can fix this". Error = "the ground under me broke". Think of a car trip. A flat tyre is an Exception: you have a spare tyre in the boot, so you change it and continue. The engine catching fire is an Error: you do not try to fix it while driving, you stop and get out. Another example: a phone app. "Wrong password" is an Exception (just type again). "Phone storage completely full, app crashes" is an Error (the app itself cannot solve it; the user must free up space).',
  definition:
    'Both Error and Exception are direct subclasses of java.lang.Throwable. An Exception indicates a condition that a reasonable application might want to catch and recover from, such as a missing file or invalid input. An Error indicates a serious problem, usually in the JVM or the runtime environment (out of memory, stack overflow, missing class at runtime), that a reasonable application should not try to catch. All Errors are unchecked, so the compiler never forces you to handle them.',
  why: [
    'Knowing the difference tells you what to handle and what to let fail: retry a network IOException, but do not try to "handle" an OutOfMemoryError in business code.',
    'Catching Error or Throwable by mistake can hide a JVM that is in a broken state; the program limps on and produces wrong results or strange follow-up failures.',
    'Errors like StackOverflowError and OutOfMemoryError are common in production incidents. Recognising them in a log points you at the real fix: a recursion bug, a memory leak or wrong -Xmx/-Xss settings.',
    'NoClassDefFoundError vs ClassNotFoundException is a classic interview trap and a real deployment problem (missing jar, version conflicts).',
    'Frameworks treat them differently: for example Spring\'s @Transactional rolls back on Error and RuntimeException, and thread pools let Errors kill worker threads.',
  ],
  realWorld: {
    title: 'A restaurant kitchen',
    text: 'A customer orders a dish that has run out: the waiter says "Sorry, may I suggest the paneer instead?" The restaurant recovers and service continues. That is an Exception. If the gas supply to the whole kitchen is cut, no waiter can recover from it by suggesting another dish. The manager must stop service and call the gas company. That is an Error. You train waiters to handle the first case, not the second.',
  },
  internal: [
    'Error and Exception are siblings: Throwable → Error and Throwable → Exception. catch (Exception e) never catches an Error.',
    'VirtualMachineError (parent of OutOfMemoryError and StackOverflowError) means the JVM is broken or has run out of resources it needs to continue.',
    'StackOverflowError: each method call pushes a frame on the thread stack (size set by -Xss, often 512 KB–1 MB by default). Unbounded recursion fills it, and the next push fails.',
    'OutOfMemoryError: thrown when the JVM cannot allocate an object even after garbage collection. The message tells you which area: "Java heap space", "Metaspace", "GC overhead limit exceeded", "unable to create native thread".',
    'LinkageError (parent of NoClassDefFoundError and ExceptionInInitializerError) means a class that compiled fine cannot be linked or initialised at runtime, for example the jar is missing or a static initialiser threw an exception.',
    'ClassNotFoundException is a CHECKED Exception (via ReflectiveOperationException). It is thrown when YOUR code asks for a class by name (Class.forName, ClassLoader.loadClass) and it does not exist. You asked; you can handle it.',
    'The compiler does not check Errors: a method can throw new Error("x") without a throws clause, exactly like a RuntimeException.',
  ],
  syntax: {
    code: `// Exception: expected, recoverable -> catch it and continue
try {
    config = Files.readString(Path.of("app.yml"));
} catch (IOException e) {
    config = DEFAULTS;                      // recover
}

// Error: environment / JVM problem -> do NOT catch in normal code
// java.lang.OutOfMemoryError: Java heap space
// java.lang.StackOverflowError
// Fix the cause instead: memory leak, recursion bug, -Xmx / -Xss settings

// Honest exception to the rule: a top-level boundary may catch Throwable
// to LOG it and then rethrow or shut down cleanly
try {
    task.run();
} catch (Throwable t) {
    log.error("Task crashed", t);
    throw t;                                // do not swallow it
}`,
    note: 'Catch Exceptions you can recover from. Let Errors propagate. Catch Throwable only at a boundary, to log and rethrow.',
  },
  example: {
    title: 'Recovering from Exceptions vs (demo only) catching an Error',
    code: `public class ErrorVsException {
    static int depth = 0;

    static void goDeeper() {
        depth++;
        goDeeper();
    }

    static int parseOrDefault(String text, int fallback) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            System.out.println("Recovered from " + e.getClass().getSimpleName());
            return fallback;
        }
    }

    public static void main(String[] args) {
        int qty = parseOrDefault("ten", 1);
        System.out.println("Quantity = " + qty);

        try {
            Class.forName("com.shop.MissingPlugin");
        } catch (ClassNotFoundException e) {
            System.out.println("Plugin not found, using default: " + e.getMessage());
        }

        // DEMO ONLY: never catch StackOverflowError in real code
        try {
            goDeeper();
        } catch (StackOverflowError e) {
            System.out.println("Caught " + e.getClass().getName());
            System.out.println("Parent class: " + e.getClass().getSuperclass().getSimpleName());
            System.out.println("Depth reached over 1000? " + (depth > 1000));
        }
        System.out.println("Program ends");
    }
}`,
    output: `Recovered from NumberFormatException
Quantity = 1
Plugin not found, using default: com.shop.MissingPlugin
Caught java.lang.StackOverflowError
Parent class: VirtualMachineError
Depth reached over 1000? true
Program ends`,
    lineByLine: [
      { lines: '2', text: 'A static counter that records how deep the recursion went.' },
      { lines: '4-7', text: 'goDeeper() calls itself forever: there is no base case. Each call adds a stack frame until the thread stack is full.' },
      { lines: '9-16', text: 'parseOrDefault() shows a recoverable Exception: bad user input "ten" causes NumberFormatException, and the method returns a sensible fallback.' },
      { lines: '19-20', text: 'The program recovers and continues with quantity 1. This is what exception handling is for.' },
      { lines: '22-26', text: 'Class.forName() loads a class by name. The class does not exist, so it throws ClassNotFoundException, a checked Exception the compiler forces us to handle. We recover by using a default.' },
      { lines: '28', text: 'The warning comment matters: the next block exists only to show that an Error is a Throwable and can technically be caught.' },
      { lines: '29-30', text: 'goDeeper() recurses until the JVM throws StackOverflowError (the exact depth depends on stack size and JVM, so we do not print it).' },
      { lines: '31', text: 'catch (StackOverflowError e) works because Error is a Throwable. A catch (Exception e) here would NOT catch it.' },
      { lines: '32-34', text: 'Prints the fully qualified name, its parent VirtualMachineError, and confirms that the stack held more than 1000 frames.' },
      { lines: '36', text: 'The program continues only because this toy case is simple: by the time the catch runs, all the recursive frames are gone. In real systems the state after an Error is unreliable.' },
    ],
  },
  execution: [
    'parseOrDefault("ten", 1): Integer.parseInt throws NumberFormatException; the catch prints the recovery message and returns 1.',
    '"Quantity = 1" is printed. Normal flow continues: the problem was expected and handled.',
    'Class.forName("com.shop.MissingPlugin"): the class loader cannot find it and throws ClassNotFoundException with the class name as the message; the catch prints it.',
    'goDeeper() is called; each call increments depth and pushes a frame. After thousands of frames the stack is full and the JVM throws StackOverflowError.',
    'The Error unwinds every goDeeper() frame until it reaches the try in main, where the StackOverflowError catch matches.',
    'The catch prints the class name, its parent (VirtualMachineError) and "true" for depth > 1000. Then "Program ends" prints.',
    'Lesson: Exceptions were recovered from by design. The Error was caught only to look at it; real code should fix the missing base case instead.',
  ],
  diagram: {
    title: 'Error vs Exception at a glance',
    ascii: `                         Throwable
             ┌───────────────┴────────────────┐
           Error                          Exception
  "the environment broke"          "the program can react"
             │                                │
  ├─ OutOfMemoryError              ├─ IOException  (checked)
  ├─ StackOverflowError            ├─ ClassNotFoundException (checked)
  ├─ NoClassDefFoundError          ├─ SQLException (checked)
  └─ ExceptionInInitializerError   └─ RuntimeException (unchecked)
                                        ├─ NullPointerException
                                        └─ IllegalArgumentException

 ┌──────────────────────┬──────────────────────────┬──────────────────────────────┐
 │                      │ Error                    │ Exception                    │
 ├──────────────────────┼──────────────────────────┼──────────────────────────────┤
 │ Package / parent     │ java.lang / Throwable    │ java.lang / Throwable        │
 │ Caused by            │ JVM / environment        │ program logic, input, I/O    │
 │ Recoverable?         │ usually NO               │ usually YES                  │
 │ Checked by compiler? │ never (all unchecked)    │ checked, except Runtime...   │
 │ Should you catch it? │ no (except boundaries)   │ yes, when you can handle it  │
 │ Typical fix          │ fix code / JVM settings  │ catch, retry, fallback, msg  │
 │ Examples             │ OOM, StackOverflowError  │ IOException, NPE, NFE        │
 └──────────────────────┴──────────────────────────┴──────────────────────────────┘

 ClassNotFoundException  = Exception: you asked for a class by NAME, it is not there.
 NoClassDefFoundError    = Error: the class existed at COMPILE time, missing/broken at RUN time.`,
  },
  mistakes: [
    { mistake: 'Writing catch (Throwable t) { } "so the program never crashes".', fix: 'It swallows OutOfMemoryError, StackOverflowError and bugs, and the app keeps running in a broken state. Catch specific Exceptions; let Errors propagate.' },
    { mistake: 'Increasing -Xss or -Xmx as the first response to StackOverflowError / OutOfMemoryError.', fix: 'First look for the cause: missing recursion base case, a memory leak (static collections that only grow, unclosed caches), loading a huge file into memory. Tune settings only when the usage is genuinely legitimate.' },
    { mistake: 'Treating ClassNotFoundException and NoClassDefFoundError as the same thing.', fix: 'ClassNotFoundException: checked, thrown by Class.forName/loadClass for a name you asked for. NoClassDefFoundError: Error, a class that was there at compile time is missing at runtime (or its static initialiser failed earlier).' },
    { mistake: 'Calling every problem an "error" in interviews.', fix: 'Use the precise words: "exception" for Exception subclasses, "error" for Error subclasses. Interviewers notice.' },
    { mistake: 'Catching Exception and expecting it to stop a StackOverflowError.', fix: 'Error is not a subclass of Exception. catch (Exception e) does not catch it; the thread still dies.' },
  ],
  realTimeUsage: [
    'Production JVMs commonly run with -XX:+HeapDumpOnOutOfMemoryError so that when an OutOfMemoryError happens, a heap dump is written and can be analysed later (Eclipse MAT, VisualVM) to find the leak.',
    'NoClassDefFoundError and NoSuchMethodError in Spring Boot apps usually mean a dependency version conflict (two versions of a library on the classpath); mvn dependency:tree is the standard way to investigate.',
    'Kubernetes / container setups often add -XX:+ExitOnOutOfMemoryError so the JVM exits on OOM and the orchestrator restarts a fresh container, instead of a half-broken JVM serving traffic.',
    'Spring\'s TransactionTemplate and @Transactional roll back on RuntimeException and Error. Framework code like this may catch Throwable briefly, roll back, and rethrow: an honest, legitimate use.',
    'JUnit catches Throwable around each test so that an AssertionError (which is an Error) marks the test as failed instead of crashing the whole test run.',
  ],
  interview: [
    {
      q: 'What is the difference between Error and Exception?',
      a: 'Both extend Throwable. Exception represents conditions an application can reasonably catch and recover from (IOException, SQLException, NumberFormatException). Error represents serious problems in the JVM or environment (OutOfMemoryError, StackOverflowError, NoClassDefFoundError) that applications generally should not catch. All Errors are unchecked; Exceptions are checked unless they extend RuntimeException.',
      followUps: ['Can you catch an Error? Should you?', 'Is OutOfMemoryError always fatal?', 'Which of them does @Transactional roll back on?'],
    },
    {
      q: 'What is the difference between ClassNotFoundException and NoClassDefFoundError?',
      a: 'ClassNotFoundException is a checked Exception thrown when code explicitly loads a class by name (Class.forName, ClassLoader.loadClass, or JDBC driver loading in old code) and the class is not on the classpath. NoClassDefFoundError is an Error thrown when the JVM needs a class that was present at compile time but cannot be found at runtime, or whose static initialisation failed earlier (the first failure is ExceptionInInitializerError, later uses give NoClassDefFoundError).',
      followUps: ['How would you debug a NoClassDefFoundError in a Spring Boot fat jar?', 'What is ExceptionInInitializerError?'],
    },
    {
      q: 'Why should you not catch Throwable or Error? Are there exceptions to that rule?',
      a: 'Errors signal that the JVM may be in an unreliable state; catching them hides the real problem and the application continues with corrupted state or keeps failing in confusing ways. Legitimate exceptions exist at boundaries: thread pools, frameworks and test runners catch Throwable to log or report it and then rethrow or terminate; a transaction manager may catch it to roll back and rethrow; a tool may catch StackOverflowError from parsing a deeply nested user input and report "input too complex". The key is: log, clean up, and rethrow or shut down, never silently continue.',
      followUps: ['What does -XX:+ExitOnOutOfMemoryError do?', 'Why is catch (Throwable t) { } the worst version?'],
    },
    {
      q: 'What causes StackOverflowError and OutOfMemoryError and how do you fix them?',
      a: 'StackOverflowError comes from too-deep call chains, almost always recursion without a correct base case, or accidental mutual recursion (e.g. two toString() methods or JPA entities with bidirectional relations calling each other in toString/JSON serialisation). Fix the recursion or convert it to iteration. OutOfMemoryError comes from too many live objects: leaks (ever-growing static maps, caches without eviction), loading huge data at once, or a heap that is genuinely too small. Analyse a heap dump, fix the leak or stream the data, and only then adjust -Xmx.',
      followUps: ['Why do bidirectional JPA relations with Jackson cause StackOverflowError? (@JsonManagedReference / @JsonIgnore)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is an Error, not an Exception?',
      options: ['NullPointerException', 'OutOfMemoryError', 'IOException', 'ClassNotFoundException'], answer: 1,
      explanation: 'OutOfMemoryError extends VirtualMachineError, which extends Error.',
      whyWrong: ['NullPointerException is a RuntimeException.', '', 'IOException is a checked Exception.', 'ClassNotFoundException is a checked Exception despite its name sounding serious.'],
    },
    {
      difficulty: 'BASIC', question: 'Which problem is a program normally expected to recover from?',
      options: ['StackOverflowError', 'OutOfMemoryError', 'NoClassDefFoundError', 'FileNotFoundException'], answer: 3,
      explanation: 'A missing file is an expected situation: ask for another path, use defaults, or show a message. The others are Errors.',
      whyWrong: ['StackOverflowError is an Error caused by too-deep recursion.', 'OutOfMemoryError means the JVM ran out of heap.', 'NoClassDefFoundError means a class is missing at runtime.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Error and Exception both directly extend which class?',
      options: ['Throwable', 'Object', 'RuntimeException', 'VirtualMachineError'], answer: 0,
      explanation: 'Throwable has exactly these two direct subclasses in the standard hierarchy.',
      whyWrong: ['', 'Throwable extends Object, but Error and Exception extend Throwable directly.', 'RuntimeException is a child of Exception.', 'VirtualMachineError is a child of Error.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A recursive method has no base case. What will most likely be thrown?',
      options: ['OutOfMemoryError', 'ArithmeticException', 'StackOverflowError', 'IllegalStateException'], answer: 2,
      explanation: 'Each call adds a frame to the thread stack. When it is full, the JVM throws StackOverflowError.',
      whyWrong: ['OutOfMemoryError is about the heap, not the call stack.', 'No arithmetic is involved.', '', 'The JVM never throws IllegalStateException for recursion.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement is TRUE?',
      options: ['ClassNotFoundException and NoClassDefFoundError are both Errors', 'ClassNotFoundException is a checked Exception thrown when a class is loaded by name; NoClassDefFoundError is an Error when a class present at compile time is missing at runtime', 'NoClassDefFoundError is checked and must be declared', 'ClassNotFoundException can only happen at compile time'], answer: 1,
      explanation: 'One is a checked Exception from explicit loading (Class.forName); the other is a LinkageError raised by the JVM during linking.',
      whyWrong: ['ClassNotFoundException is an Exception (via ReflectiveOperationException).', '', 'Errors are never checked.', 'It happens at runtime, when Class.forName or loadClass runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this program runs?',
      code: `static void r() { r(); }

public static void main(String[] a) {
    try {
        r();
    } catch (Exception e) {
        System.out.println("caught");
    }
    System.out.println("end");
}`,
      options: ['caught / end', 'end', 'Compilation error', 'A StackOverflowError stack trace; neither line is printed'], answer: 3,
      explanation: 'StackOverflowError is an Error, not an Exception, so catch (Exception e) does not match. It reaches the default handler and main terminates.',
      whyWrong: ['catch (Exception e) cannot catch an Error.', 'main terminates before reaching "end".', 'Infinite recursion compiles fine.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement compiles inside a method that has NO throws clause?',
      options: ['throw new Exception("x");', 'throw new java.io.IOException("x");', 'throw new Error("x");', 'throw new Throwable("x");'], answer: 2,
      explanation: 'Errors are unchecked, so no throws clause is needed. Exception, IOException and Throwable are checked.',
      whyWrong: ['Exception is checked: must be caught or declared.', 'IOException is checked.', '', 'Throwable itself is checked.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which is a reasonable place to catch Throwable?',
      options: ['A top-level boundary (thread pool worker, framework, test runner) that logs it and then rethrows or shuts down', 'Inside every service method so the app never crashes', 'Around Integer.parseInt to handle bad input', 'In a loop that retries after OutOfMemoryError forever'], answer: 0,
      explanation: 'Boundaries need to report every failure. They log/clean up and do not pretend nothing happened.',
      whyWrong: ['', 'This hides bugs and broken JVM state.', 'Catch NumberFormatException here; Throwable is far too broad.', 'Retrying after OOM usually makes things worse.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `class Bad { static int x = 1 / 0; }

try { int v = Bad.x; }
catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }
try { int v = Bad.x; }
catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }`,
      options: ['ExceptionInInitializerError / NoClassDefFoundError', 'ArithmeticException / ArithmeticException', 'ExceptionInInitializerError / ExceptionInInitializerError', 'NoClassDefFoundError / NoClassDefFoundError'], answer: 0,
      explanation: 'The static initialiser fails, which is wrapped in ExceptionInInitializerError the first time. The class is then marked as failed, so the next use throws NoClassDefFoundError. This is one common cause of NoClassDefFoundError.',
      whyWrong: ['', 'An exception inside a static initialiser is wrapped in ExceptionInInitializerError.', 'The JVM does not retry the initialisation; the second attempt gives NoClassDefFoundError.', 'The first failure is ExceptionInInitializerError.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is catch (Throwable t) { } in business code considered dangerous?',
      options: ['It does not compile', 'It swallows Errors like OutOfMemoryError and hides bugs, so the app keeps running in a possibly broken state', 'It makes the code slower', 'It only catches checked exceptions'], answer: 1,
      explanation: 'Silently swallowing everything removes the signal that something is seriously wrong.',
      whyWrong: ['It compiles fine.', '', 'Speed is not the issue.', 'Throwable catches everything, checked and unchecked, Errors included.'],
    },
  ],
  keyDefinitions: [
    { term: 'Error', meaning: 'Serious JVM/environment problem; unchecked; normally not caught.' },
    { term: 'VirtualMachineError', meaning: 'Parent of OutOfMemoryError and StackOverflowError: the JVM cannot continue normally.' },
    { term: 'LinkageError', meaning: 'Parent of NoClassDefFoundError and ExceptionInInitializerError: a class cannot be linked/initialised.' },
    { term: 'NoClassDefFoundError', meaning: 'Class present at compile time but missing or broken at runtime.' },
    { term: 'ClassNotFoundException', meaning: 'Checked exception when a class requested by name cannot be found.' },
  ],
  importantNotes: [
    'catch (Exception e) never catches an Error.',
    'All Errors are unchecked; the compiler never forces you to handle them.',
    'Catching StackOverflowError in the example is for learning only; real code should fix the recursion.',
    'Catch Throwable only at boundaries, and always log + rethrow or shut down.',
    'A failed static initialiser gives ExceptionInInitializerError first, then NoClassDefFoundError.',
  ],
  quickRevision: [
    'Exception = recoverable, program-level. Error = environment/JVM, not recoverable.',
    'OOM → heap/leak. StackOverflowError → recursion. NoClassDefFoundError → classpath/static init.',
    'ClassNotFoundException (checked Exception) vs NoClassDefFoundError (Error).',
    'Fix the cause of Errors; handle Exceptions.',
  ],
}
