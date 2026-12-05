import type { Lesson } from '../types'

export const whatIsAnException: Lesson = {
  slug: 'm5-what-is-an-exception',
  readMinutes: 18,
  kidExplanation:
    'Imagine you are following a recipe to bake a cake: crack eggs, add flour, mix, bake. Suddenly you open the fridge and there are no eggs! You cannot just carry on as if nothing happened. You stop and shout "Mum, there are no eggs!" If Mum knows what to do (use a banana instead), baking continues. If nobody answers, baking stops completely. In Java, "no eggs" is an exception: something unexpected that stops the normal steps. Shouting for help is Java looking for someone who can handle it.',
  simplerExplanation:
    'An exception is a "problem message" that Java creates when something goes wrong while the program is running. Think of a train: it runs station to station on its normal route. If a tree falls on the track, the driver stops and radios the control room. If the control room has a plan (take another track), the journey continues. If nobody answers, the train stays stopped. Another example: a calculator showing "Error" when you divide by zero. The calculator did not break; it just refused to continue that calculation and told you why.',
  definition:
    'An exception is an event that happens while a program is running and disrupts the normal flow of instructions. In Java, it is represented by an object (an instance of java.lang.Throwable or one of its subclasses) that carries the type of problem, a message, and a stack trace showing where it happened. When an exception is thrown, normal execution stops and the JVM searches the call stack for code that can handle it. If none is found, the default exception handler prints the stack trace and the thread terminates.',
  why: [
    'Real programs meet unexpected situations: a file is missing, the network is down, a user types "abc" where a number was expected, a value is null.',
    'Without exceptions, every method would have to return special error codes (like -1) and every caller would have to check them. That is easy to forget and makes the code messy.',
    'An exception separates the "happy path" code from the "something went wrong" code, so both are easier to read.',
    'The exception object tells you exactly what went wrong (type + message) and where (stack trace), which makes debugging much faster.',
    'Understanding what happens when an exception is NOT handled is the foundation for everything else in this module: try/catch, throw, throws, finally and custom exceptions.',
  ],
  realWorld: {
    title: 'An ATM withdrawal',
    text: 'You ask the ATM for 5,000 rupees. Normal flow: check PIN, check balance, count notes, dispense cash, print receipt. If the machine finds it has no notes left, it cannot pretend everything is fine. It stops the normal flow and shows "Unable to dispense cash" (the exception, with a message). The bank\'s software handles it by cancelling the transaction so your account is not debited. If the software had no handler for that case, the transaction would just crash halfway: that is exactly what an unhandled exception does to a Java program.',
  },
  internal: [
    'Every method call creates a stack frame on the thread\'s call stack. main() calls printReport(), which calls average(): three frames, with average() on top.',
    'When the JVM hits a problem (for example integer division by zero), it creates an exception object such as new ArithmeticException("/ by zero"). Your own code can also create one and throw it with the throw keyword.',
    'When the object is created, Throwable\'s constructor calls fillInStackTrace(), which records the current call stack (class, method, file, line number for every frame). That is the stack trace.',
    'The JVM now stops executing the current method at that line. It looks for a matching catch block in the current method. If there is none, the frame is removed (popped) and the JVM looks in the caller, then the caller\'s caller. This is called stack unwinding.',
    'If a matching catch block is found in some frame, execution continues inside that catch block and the program goes on normally from there.',
    'If the stack is unwound all the way past main() (or past run() in another thread), the thread\'s uncaught exception handler runs. By default it calls the ThreadGroup\'s uncaughtException(), which prints "Exception in thread "main"" followed by the stack trace to System.err.',
    'The thread then terminates. If it was the main thread and there are no other non-daemon threads, the JVM exits (with exit status 1 when main died from an exception). Lines after the failure never run.',
  ],
  syntax: {
    code: `// Every exception object carries three things:
try {
    int result = 10 / 0;
} catch (ArithmeticException e) {
    e.getClass().getName();   // 1. TYPE     -> "java.lang.ArithmeticException"
    e.getMessage();           // 2. MESSAGE  -> "/ by zero"
    e.getStackTrace();        // 3. WHERE    -> StackTraceElement[] (frames)
    e.toString();             // type + ": " + message
    e.printStackTrace();      // prints the full trace to System.err
}

// Reading a stack trace:
// Exception in thread "main" java.lang.ArithmeticException: / by zero
//     at OrderReport.average(OrderReport.java:3)      <- where it was thrown
//     at OrderReport.printReport(OrderReport.java:8)  <- who called it
//     at OrderReport.main(OrderReport.java:15)        <- who called that`,
    note: 'Read a stack trace from the top: the first "at" line is where the exception was thrown; each line below is the caller of the line above.',
  },
  example: {
    title: 'An unhandled exception stops the program',
    code: `public class OrderReport {
    static int average(int total, int count) {
        return total / count;
    }

    static void printReport(int total, int count) {
        System.out.println("Calculating average of " + count + " orders...");
        int avg = average(total, count);
        System.out.println("Average = " + avg);
    }

    public static void main(String[] args) {
        System.out.println("Program started");
        printReport(500, 5);
        printReport(500, 0);
        System.out.println("Program finished");
    }
}`,
    output: `Program started
Calculating average of 5 orders...
Average = 100
Calculating average of 0 orders...
Exception in thread "main" java.lang.ArithmeticException: / by zero
\tat OrderReport.average(OrderReport.java:3)
\tat OrderReport.printReport(OrderReport.java:8)
\tat OrderReport.main(OrderReport.java:15)`,
    lineByLine: [
      { lines: '1', text: 'Declares the OrderReport class. There is no try/catch anywhere in this program on purpose.' },
      { lines: '2-4', text: 'average() divides total by count. Integer division by 0 is illegal, so when count is 0 the JVM throws an ArithmeticException.' },
      { lines: '3', text: 'This is the exact line that fails in the second call. It becomes the FIRST "at" line of the stack trace: OrderReport.average(OrderReport.java:3).' },
      { lines: '6-10', text: 'printReport() prints a heading, calls average(), then prints the result.' },
      { lines: '8', text: 'The call to average(). In the stack trace this shows up as the second frame: printReport(OrderReport.java:8) — "the caller of the failing method".' },
      { lines: '9', text: 'Runs fine in the first call. In the second call it is skipped, because the exception left printReport() before reaching this line.' },
      { lines: '12', text: 'main() is the bottom of the call stack.' },
      { lines: '13-14', text: 'Prints "Program started", then a normal report: 500 / 5 = 100.' },
      { lines: '15', text: 'printReport(500, 0) leads to 500 / 0. Nobody catches the exception, so it travels up to main and out of it. This line appears as the last frame: main(OrderReport.java:15).' },
      { lines: '16', text: '"Program finished" is NEVER printed. The main thread died at line 15.' },
    ],
  },
  execution: [
    'JVM starts the main thread and pushes main() on the call stack. "Program started" is printed.',
    'printReport(500, 5) is pushed; it prints the heading and calls average(500, 5), which returns 100. "Average = 100" is printed and both frames are popped.',
    'printReport(500, 0) is pushed; it prints "Calculating average of 0 orders..." and pushes average(500, 0). Stack now: main → printReport → average.',
    'At line 3, 500 / 0 is evaluated. The JVM creates an ArithmeticException with message "/ by zero" and records the stack trace (3 frames).',
    'The JVM looks for a catch block in average(): none. average() is popped. It looks in printReport(): none, so line 9 is skipped and printReport() is popped. It looks in main(): none, so line 16 is skipped and main() is popped.',
    'No frames are left, so the default uncaught exception handler prints "Exception in thread "main" java.lang.ArithmeticException: / by zero" and the three "at" lines to System.err.',
    'The main thread terminates and the JVM exits with a non-zero status code (1).',
  ],
  diagram: {
    title: 'Call stack unwinding when nobody catches the exception',
    ascii: `  Call stack at the moment of failure          What the JVM does
  ┌───────────────────────────────┐
  │ average(500, 0)    line 3  ✖  │  1. 500/0 → new ArithmeticException("/ by zero")
  ├───────────────────────────────┤     catch here?  NO → pop frame
  │ printReport(500, 0) line 8    │  2. catch here?  NO → pop frame (line 9 skipped)
  ├───────────────────────────────┤
  │ main(args)          line 15   │  3. catch here?  NO → pop frame (line 16 skipped)
  └───────────────────────────────┘
                 │
                 ▼
  ┌─────────────────────────────────────────────────────────────┐
  │ DEFAULT EXCEPTION HANDLER (thread's uncaught handler)       │
  │  prints to System.err:                                      │
  │  Exception in thread "main" java.lang.ArithmeticException:  │
  │                                              / by zero      │
  │      at OrderReport.average(OrderReport.java:3)   ← thrown  │
  │      at OrderReport.printReport(OrderReport.java:8)         │
  │      at OrderReport.main(OrderReport.java:15)     ← bottom  │
  │  thread "main" terminates → JVM exits with status 1         │
  └─────────────────────────────────────────────────────────────┘

  Stack trace anatomy:
  Exception in thread "main"  java.lang.ArithmeticException  :  / by zero
  └── which thread ──────┘    └──── exception TYPE ────────┘     └ MESSAGE ┘`,
  },
  mistakes: [
    { mistake: 'Reading a stack trace from the bottom and blaming main().', fix: 'Start at the top. The first "at" line is where the exception was thrown. Look for the first line that belongs to YOUR code (skip java.base/... frames).' },
    { mistake: 'Thinking the program "continues with the next line" after an exception.', fix: 'The current method stops at the failing line. Control jumps to a matching catch block, or the thread dies. The lines after the failure do not run.' },
    { mistake: 'Confusing compile errors with exceptions.', fix: 'A compile error (missing semicolon, wrong type) stops javac from producing a .class file. An exception happens later, while the program is running.' },
    { mistake: 'Ignoring the message part of the exception.', fix: 'The message often says exactly what is wrong: "/ by zero", "Index 5 out of bounds for length 3", "For input string: "abc"". Read it before searching the internet.' },
    { mistake: 'Assuming an exception in one thread stops the whole application.', fix: 'Only the thread where it was not caught dies. Other threads keep running. In a web server, one failing request does not shut down the server.' },
  ],
  realTimeUsage: [
    'In production logs (Logback/Log4j2 in Spring Boot), stack traces are the first thing developers read when a ticket says "the API returned 500". Knowing how to read them is a daily skill.',
    'Spring Boot does not let an exception from one HTTP request kill the server: the request thread\'s exception is caught by the framework (DispatcherServlet and its exception resolvers) and turned into an error response, by default a 500 with a JSON error body.',
    'Monitoring tools such as Sentry, New Relic or Elastic APM group errors by exception type and the top stack frames, which is why meaningful types and messages matter.',
    'Batch jobs (Spring Batch) record the exception that made a step fail, so an operator can see which record caused the failure and restart the job.',
    'Thread pools: an uncaught exception inside a task submitted with ExecutorService.submit() is stored inside the Future, not printed. You only see it when you call future.get(). Many "silent failure" bugs come from this.',
  ],
  interview: [
    {
      q: 'What is an exception in Java?',
      a: 'An exception is an event during program execution that disrupts the normal flow of instructions. Java represents it as an object of a Throwable subclass that holds the type of problem, a message and a stack trace. When it is thrown, the JVM stops normal execution and searches up the call stack for a matching handler (catch block).',
      followUps: ['Is an exception detected at compile time or runtime?', 'What information does an exception object hold?', 'What is the difference between an exception and a compile error?'],
    },
    {
      q: 'What happens if an exception is not caught anywhere?',
      a: 'The stack unwinds frame by frame until there are no frames left in that thread. Then the thread\'s uncaught exception handler runs; the default one prints "Exception in thread <name>" plus the stack trace to System.err. The thread terminates. If it was the main thread and no other non-daemon threads are running, the JVM exits with status 1.',
      followUps: ['Does a finally block still run in that case?', 'How can you install your own handler? (Thread.setDefaultUncaughtExceptionHandler)', 'What happens to other threads?'],
    },
    {
      q: 'How do you read a stack trace?',
      a: 'The first line gives the thread name, the exception class and the message. Each "at" line is one stack frame: class.method(File.java:line). The top frame is where the exception was thrown; each frame below is the caller of the one above. A "Caused by:" section shows the original exception when one exception was wrapped inside another; usually the last "Caused by" is the root cause.',
      followUps: ['What does "... 12 more" mean in a stack trace?', 'Why can line numbers be missing ("Unknown Source")?'],
    },
    {
      q: 'Why should exceptions not be used for normal control flow?',
      a: 'Creating an exception captures the stack trace, which is relatively expensive, and throwing it skips normal code paths, making the logic hard to follow. Exceptions should signal exceptional situations. For expected cases, check first (if (map.containsKey(k)), Optional, hasNext()) instead of catching.',
      followUps: ['How can you create an exception without a stack trace? (the protected Throwable constructor with writableStackTrace=false)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What happens when an exception is thrown and no code catches it?',
      options: ['Java ignores it and continues with the next line', 'The thread stops and the default handler prints the stack trace', 'The computer restarts the JVM automatically', 'The compiler reports an error'], answer: 1,
      explanation: 'An uncaught exception unwinds the whole call stack of the thread. The default handler prints the stack trace and the thread terminates.',
      whyWrong: ['The failing method stops; the next line never runs.', '', 'Nothing restarts the JVM automatically.', 'Exceptions happen at runtime, after compilation is finished.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method returns the text message stored in an exception?',
      options: ['getMessage()', 'getText()', 'printMessage()', 'message()'], answer: 0,
      explanation: 'Throwable.getMessage() returns the detail message (it can be null).',
      whyWrong: ['', 'Throwable has no getText() method.', 'There is no printMessage(); printStackTrace() prints the whole trace.', 'Throwable has no message() method.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the output?',
      code: `System.out.println("A");
int x = 5 / 0;
System.out.println("B");`,
      options: ['A then B', 'Only B', 'Compilation error', 'A, then an ArithmeticException stack trace; B is never printed'], answer: 3,
      explanation: '"A" prints. 5 / 0 throws ArithmeticException at runtime. Nothing catches it, so the thread stops and "B" is never reached.',
      whyWrong: ['The exception stops execution before "B".', '"A" is printed before the failing line.', 'Dividing by the literal 0 compiles fine; it fails only at runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In a stack trace, which "at" line shows where the exception was actually thrown?',
      options: ['The last "at" line', 'The first "at" line, right below the exception name', 'The line that mentions main', 'There is no way to know'], answer: 1,
      explanation: 'Frames are listed from the top of the call stack (where it was thrown) down to the bottom (usually main or Thread.run).',
      whyWrong: ['The last line is the bottom of the stack, usually main().', '', 'main is usually the bottom frame, the start of the chain.', 'The file name and line number are printed for each frame.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `static void b() {
    int[] arr = new int[2];
    arr[2] = 1;
    System.out.println("b done");
}
static void a() {
    try { b(); }
    catch (ArrayIndexOutOfBoundsException e) { System.out.println("caught in a"); }
    System.out.println("a done");
}
public static void main(String[] x) {
    a();
    System.out.println("main done");
}`,
      options: ['caught in a / a done / main done', 'b done / a done / main done', 'caught in a / main done', 'caught in a / b done / a done / main done'], answer: 0,
      explanation: 'arr[2] throws in b(), so "b done" is skipped. b() has no catch, so the exception moves to the caller a(), which catches it. After the catch, a() continues normally and main() too.',
      whyWrong: ['', 'b() stops at arr[2]; "b done" never prints.', 'After the catch block, a() continues and prints "a done".', 'Execution never goes back to b() after it has thrown.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `try {
    int x = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println(e);
    System.out.println(new RuntimeException().getMessage());
}`,
      options: ['/ by zero / null', 'ArithmeticException / (empty line)', 'java.lang.ArithmeticException: / by zero / null', 'java.lang.ArithmeticException: / by zero / java.lang.RuntimeException'], answer: 2,
      explanation: 'println(e) calls toString(): fully qualified class name + ": " + message. An exception created without a message has getMessage() == null.',
      whyWrong: ['toString() includes the class name, not only the message.', 'toString() uses the fully qualified name and includes the message.', '', 'getMessage() returns the message (null), not the class name.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed (stdout and stderr together)?',
      code: `public static void main(String[] a) throws Exception {
    Thread t = new Thread(() -> {
        throw new IllegalStateException("worker failed");
    });
    t.start();
    t.join();
    System.out.println("main still running");
}`,
      options: ['Nothing; the whole program stops immediately', 'A stack trace for "Thread-0", then "main still running"', 'Only "main still running"', 'Compilation error: a lambda cannot throw'], answer: 1,
      explanation: 'The uncaught exception kills only the worker thread; its default handler prints "Exception in thread "Thread-0" java.lang.IllegalStateException: worker failed" and the trace. The main thread is unaffected and prints its line.',
      whyWrong: ['Only the thread that failed terminates.', '', 'The default handler still prints the worker\'s stack trace.', 'Unchecked exceptions can be thrown from a Runnable lambda.'],
    },
    {
      difficulty: 'ADVANCED', question: 'When an exception is thrown, in which order does the JVM look for a handler?',
      options: ['From main() downward to the method that threw', 'Only inside the method that threw it', 'In every class that has a catch block for that type', 'The current method first, then its caller, then the caller\'s caller, and so on; if none, the default handler'], answer: 3,
      explanation: 'This is stack unwinding: frames are searched and popped from the top of the call stack downward.',
      whyWrong: ['The search goes from the top of the stack (the thrower) toward main, not the other way.', 'If the current method has no handler, the callers are searched too.', 'Only methods on the current thread\'s call stack are searched.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is using exceptions for normal control flow (instead of if-checks) discouraged?',
      options: ['Exceptions cannot be caught inside loops', 'The compiler forbids it', 'Creating an exception captures a stack trace, which is costly, and the jumps make the logic hard to follow', 'Exceptions always terminate the JVM'], answer: 2,
      explanation: 'fillInStackTrace() walks the stack; throwing breaks the normal reading order of the code. Use checks for expected situations.',
      whyWrong: ['They can be caught anywhere, including loops.', 'It compiles; it is a design problem, not a compile rule.', '', 'A caught exception does not terminate anything.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Is an exception in Java just a message, or something more?" Best answer?',
      options: ['It is an object of a Throwable subclass carrying its type, a message, a stack trace and optionally a cause', 'It is a String printed on the console', 'It is a special keyword handled by the compiler', 'It is an integer error code returned by the method'], answer: 0,
      explanation: 'Exceptions are ordinary objects created with new (or by the JVM). Because they are objects, they can have fields, constructors and a class hierarchy.',
      whyWrong: ['', 'The console text is just what printStackTrace() writes; the exception itself is an object.', 'throw/try/catch are keywords, but the exception is an object.', 'Java uses exception objects instead of error codes.'],
    },
  ],
  keyDefinitions: [
    { term: 'Exception', meaning: 'An event at runtime that disrupts normal flow, represented by a Throwable object.' },
    { term: 'Throw', meaning: 'To create/raise an exception so normal execution stops and handler search begins.' },
    { term: 'Stack trace', meaning: 'The list of method frames (class, method, file, line) active when the exception was created.' },
    { term: 'Stack unwinding', meaning: 'Popping frames one by one while searching up the call stack for a matching catch block.' },
    { term: 'Default exception handler', meaning: 'The thread\'s uncaught exception handler that prints the stack trace to System.err and lets the thread die.' },
  ],
  importantNotes: [
    'Exceptions happen at runtime; compile errors happen before the program runs.',
    'The first "at" line is where it was thrown; the bottom line is where the chain started.',
    'Lines after the failing line in the same method are skipped unless a catch/finally redirects control.',
    'An uncaught exception kills only the thread it happened in.',
    'Uncaught stack traces go to System.err, not System.out, so in a terminal they may appear interleaved with normal output.',
  ],
  quickRevision: [
    'Exception = object with TYPE + MESSAGE + STACK TRACE.',
    'Thrown → search current method → caller → ... → main → default handler.',
    'Default handler: print "Exception in thread ..." + trace, thread terminates.',
    'Read stack traces top-down; find the first frame from your own code.',
  ],
}
