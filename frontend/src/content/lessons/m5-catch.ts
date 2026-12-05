import type { Lesson } from '../types'

export const catchBlock: Lesson = {
  slug: 'm5-catch',
  javaVersion: 'Java 17+',
  readMinutes: 20,
  kidExplanation:
    'Think of a hospital emergency room. When a patient arrives, the nurse at the door checks what is wrong: broken bone? Go to the bone doctor. Fever? Go to the fever doctor. Anything else? Go to the general doctor. Each doctor is a catch block. Java checks the doctors in order from top to bottom, and the patient goes to the FIRST doctor who can treat that problem. Once the patient is treated, the hospital day goes on as normal.',
  simplerExplanation:
    'A catch block is a "net" under a tightrope walker. If the walker (your code) falls, the net catches them, so they do not hit the ground (crash the program). Each net is made for a certain kind of fall. Another example: a lost-and-found counter. A sign says "Phones here", another "Umbrellas here", and a last one says "Anything else here". Java hands the lost item (the exception) to the first counter whose sign fits it.',
  definition:
    'A catch block follows a try and handles exceptions of a declared type. When the try throws, Java checks each catch from top to bottom and runs the first one whose type is the exception\'s class or one of its superclasses. The exception object is passed in as the catch parameter (usually e), which offers getMessage(), toString(), getCause() and printStackTrace(). After the catch finishes, execution continues after the whole try statement.',
  why: [
    'To recover from a known problem: show a friendly message, use a default value, retry, or skip a record.',
    'To handle different problems differently, for example one catch for a missing file and another for bad data.',
    'To translate a low-level exception into a meaningful one for your layer, e.g. SQLException becomes DataAccessException in Spring.',
    'To log the error with full details (message plus stack trace) so it can be diagnosed later.',
    'Without a catch somewhere, an exception reaches the top of the thread and the thread dies with a stack trace.',
  ],
  realWorld: {
    title: 'Customer-care call routing',
    text: 'When you call your bank, the menu says: "Press 1 for card blocked, 2 for loan queries, 0 for everything else." The routing system checks the most specific options first and falls back to the general one last. If "everything else" were option 1, nobody would ever reach the card team. Java enforces the same rule: a catch for a parent type (Exception) placed above a child type (IOException) makes the child catch unreachable, and the compiler rejects it.',
  },
  internal: [
    'Each catch clause becomes an entry in the method\'s exception table: [try start, try end, handler address, exception class].',
    'When an exception is thrown, the JVM scans the entries in order and picks the first one whose range covers the failing instruction and whose class is the thrown class or a superclass (an instanceof check).',
    'Because matching uses instanceof, catch (RuntimeException e) also catches NullPointerException, ArithmeticException, IllegalArgumentException and every other subclass.',
    'The compiler rejects a catch that can never run because an earlier catch already covers it: "exception X has already been caught".',
    'The catch parameter e is a local variable of the catch block. In a multi-catch (catch (A | B e)) it is implicitly final and its static type is the closest common supertype of A and B.',
    'If code inside a catch block throws, that new exception leaves the try statement. The sibling catch blocks below do NOT catch it; an outer try or the caller must handle it.',
    'Once the catch block completes normally, the exception object is no longer referenced and the program continues after the try/catch (after finally, if there is one).',
  ],
  syntax: {
    code: `try {
    service.save(order);
} catch (FileNotFoundException e) {          // most specific first
    log.warn("Config missing: {}", e.getMessage());
} catch (IOException | SQLException e) {     // multi-catch (Java 7+)
    log.error("Save failed for order {}", order.id(), e); // e last = stack trace logged
    throw new OrderSaveException("Could not save order " + order.id(), e); // wrap + rethrow
} catch (RuntimeException e) {               // broadest last
    throw e;                                 // rethrow unchanged
}

// SLF4J logger, declared once per class
private static final Logger log = LoggerFactory.getLogger(OrderService.class);`,
    note: 'Order catch blocks from specific to general. In a multi-catch the types must not be parent and child of each other.',
  },
  example: {
    title: 'Matching catch blocks by type (including subclasses)',
    code: `import java.util.List;

public class CatchDemo {
    static String name;

    static void process(String task) {
        try {
            switch (task) {
                case "divide" -> System.out.println(10 / 0);
                case "index" -> System.out.println(List.of(1, 2).get(5));
                case "null" -> System.out.println(name.length());
                default -> System.out.println("Task done: " + task);
            }
            System.out.println("End of try for " + task);
        } catch (ArithmeticException e) {
            System.out.println("Math problem: " + e.getMessage());
        } catch (IndexOutOfBoundsException e) {
            System.out.println("Index problem: " + e.getClass().getSimpleName());
        } catch (RuntimeException e) {
            System.out.println("Other problem: " + e);
        }
        System.out.println("-- continuing after " + task);
    }

    public static void main(String[] args) {
        process("print");
        process("divide");
        process("index");
        process("null");
    }
}`,
    output: `Task done: print
End of try for print
-- continuing after print
Math problem: / by zero
-- continuing after divide
Index problem: IndexOutOfBoundsException
-- continuing after index
Other problem: java.lang.NullPointerException: Cannot invoke "String.length()" because "CatchDemo.name" is null
-- continuing after null`,
    lineByLine: [
      { lines: '4', text: 'A static String field. Its default value is null, which we use to trigger a NullPointerException.' },
      { lines: '7', text: 'The try block that all three catch blocks belong to.' },
      { lines: '8-13', text: 'A Java 14+ switch with arrows. Each task causes a different exception, except the default.' },
      { lines: '9', text: '10 / 0 throws ArithmeticException with message "/ by zero".' },
      { lines: '10', text: 'List.of(1, 2) has 2 elements, so get(5) throws IndexOutOfBoundsException.' },
      { lines: '11', text: 'name is null, so calling length() throws NullPointerException. Java 14+ adds a helpful message naming the null field.' },
      { lines: '14', text: 'Runs only when no exception happened (the "print" task).' },
      { lines: '15-16', text: 'First catch: handles ArithmeticException. getMessage() returns only the message text.' },
      { lines: '17-18', text: 'Second catch: IndexOutOfBoundsException. getClass().getSimpleName() prints just the class name.' },
      { lines: '19-20', text: 'Last and broadest catch: RuntimeException. It catches NullPointerException because NPE is a subclass. Concatenating e calls toString(), which gives "full.class.Name: message".' },
      { lines: '22', text: 'Runs after the try statement in every case, because each exception was handled.' },
      { lines: '26-29', text: 'Four calls, one per path: normal, arithmetic, index, null.' },
    ],
  },
  execution: [
    'process("print"): the default branch prints "Task done: print", then line 14 runs. No exception, so all catch blocks are skipped. Line 22 prints.',
    'process("divide"): 10 / 0 throws ArithmeticException. Line 14 is skipped. The JVM checks the first catch: ArithmeticException matches. It prints "Math problem: / by zero". Line 22 runs.',
    'process("index"): get(5) throws IndexOutOfBoundsException. The first catch does not match (not an ArithmeticException). The second matches and prints the simple class name. Line 22 runs.',
    'process("null"): name.length() throws NullPointerException. Neither of the first two catches matches. RuntimeException does, because NPE extends RuntimeException.',
    'The broad catch prints e, meaning e.toString(): the fully qualified class name plus the helpful NPE message "Cannot invoke "String.length()" because "CatchDemo.name" is null".',
    'In every case only ONE catch runs, the first that matches, and then execution continues after the try statement.',
  ],
  diagram: {
    title: 'How the JVM picks a catch block',
    ascii: `   exception thrown: NullPointerException
              │
              ▼
   catch (ArithmeticException e)       NPE instanceof Arithmetic?  ✗
              │
              ▼
   catch (IndexOutOfBoundsException e) NPE instanceof IndexOOB?    ✗
              │
              ▼
   catch (RuntimeException e)          NPE instanceof Runtime?     ✓  run this one
              │
              ▼
   continue after the try statement

   Why it matched (hierarchy):
        Throwable
           └── Exception
                 └── RuntimeException   ◀── catch is here
                       ├── ArithmeticException
                       ├── IndexOutOfBoundsException
                       └── NullPointerException  ◀── thrown

   Rule: specific catches FIRST, general LAST (otherwise compile error)`,
  },
  mistakes: [
    {
      mistake: 'Empty catch block: catch (Exception e) { }. The error disappears silently ("swallowing").',
      fix: 'At minimum log it with the exception object: log.error("Failed to load user {}", id, e). Better: handle it properly or let it propagate.',
    },
    {
      mistake: 'Catching Exception (or Throwable) everywhere "just in case".',
      fix: 'Catch the specific exceptions you can actually recover from. A broad catch also traps programming bugs (NPE, ClassCastException) that should fail loudly. In Spring, let them reach @RestControllerAdvice.',
    },
    {
      mistake: 'Calling e.printStackTrace() in production code.',
      fix: 'It writes to System.err and bypasses your logging configuration (no timestamp, level, request id). Use an SLF4J logger and pass e as the last argument.',
    },
    {
      mistake: 'Logging only e.getMessage(): log.error("Error: " + e.getMessage()).',
      fix: 'The message is often null or vague, and the stack trace is lost. Pass the exception itself: log.error("Error saving order {}", id, e).',
    },
    {
      mistake: 'Putting catch (Exception e) above catch (IOException e).',
      fix: 'Compile error "exception IOException has already been caught". Order from most specific to most general.',
    },
    {
      mistake: 'Log-and-rethrow at every layer, so the same stack trace appears five times in the log.',
      fix: 'Either handle and log, or rethrow (wrapped with context), but not both. Log once, at the boundary that finally handles it.',
    },
    {
      mistake: 'Wrapping without the cause: throw new ServiceException("failed").',
      fix: 'Always pass the original as the cause: throw new ServiceException("failed", e). Otherwise the root cause is lost.',
    },
  ],
  realTimeUsage: [
    'Spring\'s @ExceptionHandler methods inside a @RestControllerAdvice act like application-wide catch blocks: @ExceptionHandler(ResourceNotFoundException.class) returns 404, and a fallback handler for Exception returns 500.',
    'Spring\'s JdbcTemplate and Spring Data JPA repositories catch SQLException and vendor-specific persistence exceptions and rethrow them as unchecked DataAccessException subclasses such as DuplicateKeyException or DataIntegrityViolationException.',
    'Service code often catches DataIntegrityViolationException to turn a unique-constraint violation into a business error such as "Email already registered".',
    'SLF4J (Logback by default in Spring Boot) logging: log.error("Payment failed for order {}", orderId, e). When the last argument is a Throwable, SLF4J prints its full stack trace.',
    'Kafka listeners and scheduled jobs catch exceptions per message or per run, log them, and send the message to a dead-letter topic instead of killing the consumer thread.',
  ],
  interview: [
    {
      q: 'How does Java decide which catch block runs when there are several?',
      a: 'It checks the catch clauses from top to bottom and runs the first whose declared type is the thrown exception\'s class or a superclass of it (an instanceof match). Only one catch runs. Because a parent-type catch would match everything below it, the compiler requires subclasses to come before superclasses. Otherwise it reports "exception X has already been caught".',
      followUps: ['What is multi-catch and what restriction does it have?', 'Is the catch parameter in a multi-catch final?'],
    },
    {
      q: 'What is the difference between getMessage(), toString() and printStackTrace()?',
      a: 'getMessage() returns only the detail message (it may be null). toString() returns the fully qualified class name, plus ": " and the message if there is one, for example "java.lang.ArithmeticException: / by zero". printStackTrace() writes toString() plus every stack frame, and the "Caused by" chain, to System.err. In real applications you pass the exception to a logger instead of calling printStackTrace().',
      followUps: ['What does getCause() return?', 'Why can getMessage() return null?'],
    },
    {
      q: 'Why is catching Exception everywhere considered bad practice?',
      a: 'It hides the real failure, catches programming bugs (NPE, IllegalStateException) together with recoverable conditions, makes it impossible to react differently to different problems, and often leads to swallowed errors. Catch only what you can handle. A single broad handler is fine at a system boundary, such as a @RestControllerAdvice fallback, a thread\'s top-level loop or main, where it logs and returns a generic error.',
      followUps: ['Is it ever right to catch Throwable?', 'What is exception swallowing?'],
    },
    {
      q: 'What does "rethrowing" mean, and when would you wrap an exception?',
      a: 'Rethrowing means throwing the caught exception again (throw e;) so a caller handles it, perhaps after some local action. Wrapping means throwing a new, higher-level exception with the original as its cause, e.g. throw new OrderException("Order 42 failed", e). You wrap to add context and to hide implementation details from your layer\'s callers. Spring does this when it turns SQLException into DataAccessException.',
      followUps: ['What is "precise rethrow" in Java 7?', 'How do you read a "Caused by:" chain in a stack trace?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'A catch block declared as catch (RuntimeException e) will catch:',
      options: ['Only RuntimeException itself', 'RuntimeException and all of its subclasses, such as NullPointerException', 'Every Throwable, including Errors', 'Only checked exceptions'],
      answer: 1,
      explanation: 'Catch matching is an instanceof check, so subclasses are included.',
      whyWrong: ['Subclasses also match.', '', 'Errors and checked exceptions are not RuntimeExceptions.', 'RuntimeException and its subclasses are unchecked.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which method returns ONLY the detail message of an exception?',
      options: ['toString()', 'printStackTrace()', 'getStackTrace()', 'getMessage()'],
      answer: 3,
      explanation: 'getMessage() returns the message string (or null).',
      whyWrong: ['toString() adds the class name in front.', 'It prints the class, message and stack frames to System.err, and returns void.', 'It returns an array of StackTraceElement.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `try {
    Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println(e);
}`,
      options: ['java.lang.NumberFormatException: For input string: "abc"', 'For input string: "abc"', 'NumberFormatException', 'A full stack trace'],
      answer: 0,
      explanation: 'Printing e calls toString(), which gives the fully qualified class name followed by ": " and the message.',
      whyWrong: ['', 'That would be e.getMessage().', 'That would be e.getClass().getSimpleName().', 'Only printStackTrace() prints the frames.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this is compiled?',
      code: `try {
    int y = 10 / 0;
} catch (Exception e) {
    System.out.println("E");
} catch (ArithmeticException e) {
    System.out.println("A");
}`,
      options: ['Prints E', 'Prints A', 'Compilation error', 'Prints E then A'],
      answer: 2,
      explanation: 'The second catch is unreachable because Exception already covers ArithmeticException. javac reports "exception ArithmeticException has already been caught".',
      whyWrong: ['It does not compile.', 'It does not compile, and the order would send it to E anyway.', '', 'Only one catch could ever run.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `static int test() {
    try {
        throw new RuntimeException("boom");
    } catch (RuntimeException e) {
        System.out.print("caught ");
    }
    System.out.print("after ");
    return 1;
}
// main:
System.out.print(test());`,
      options: ['caught 1', 'caught after 1', 'after 1', 'Compilation error: missing return'],
      answer: 1,
      explanation: 'After the catch completes, execution continues with the statement after the try/catch, so "after " prints and 1 is returned.',
      whyWrong: ['"after " also runs, since flow continues after the catch.', '', 'The catch runs first and prints "caught ".', 'return 1 is reachable after the try/catch.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'An exception is thrown INSIDE a catch block. Which statement is true?',
      options: [
        'The next catch block of the same try handles it',
        'It is silently ignored',
        'It leaves the try statement and must be handled by an outer try or the caller',
        'The try block is executed again',
      ],
      answer: 2,
      explanation: 'Sibling catch blocks only guard the try body, not each other. The new exception propagates outward (after finally runs, if there is one).',
      whyWrong: ['Sibling catches never handle exceptions thrown from another catch.', 'Exceptions are never silently ignored by the JVM.', '', 'Java never re-runs a try.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `try {
    try {
        throw new IllegalStateException("first");
    } catch (IllegalStateException e) {
        throw new RuntimeException("second", e);
    }
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " / " + e.getCause().getMessage());
}`,
      options: ['first / second', 'second / null', 'first / null', 'second / first'],
      answer: 3,
      explanation: 'The inner catch wraps the original in a new RuntimeException. The outer catch receives "second", and its cause is the original "first".',
      whyWrong: ['The outer catch sees the wrapper, not the original.', 'The original was passed as the cause, so getCause() is not null.', 'The wrapper\'s message is "second".', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens?',
      code: `try {
    Integer.parseInt(args[0]);
} catch (NumberFormatException | NullPointerException e) {
    e = new NullPointerException();
}`,
      options: ['Compiles and works', 'Compilation error: multi-catch parameter e may not be assigned', 'Compilation error: NumberFormatException and NullPointerException are unrelated', 'Runtime ClassCastException'],
      answer: 1,
      explanation: 'A multi-catch parameter is implicitly final. (Unrelated types in a multi-catch are fine. Only parent and child types together are rejected.)',
      whyWrong: ['Assigning to a multi-catch parameter is illegal.', '', 'Unrelated types are exactly what multi-catch is for.', 'This is a compile-time error.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'What is the main problem with this code in a production service?',
      code: `try {
    paymentGateway.charge(order);
} catch (Exception e) {
}`,
      options: [
        'It is slower than not catching',
        'It does not compile because Exception is too broad',
        'The failure is swallowed: no log, no rethrow, and the caller thinks the payment succeeded',
        'Exception cannot catch unchecked exceptions',
      ],
      answer: 2,
      explanation: 'An empty catch hides the error completely. Log it with the stack trace and either recover meaningfully or rethrow/wrap it.',
      whyWrong: ['Performance is not the issue.', 'catch (Exception e) compiles fine.', '', 'Exception does catch RuntimeException and its subclasses.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which SLF4J call logs the full stack trace of exception e?',
      options: [
        'log.error("Failed to save order {}", orderId, e);',
        'log.error("Failed to save order " + orderId + e.getMessage());',
        'log.error("Failed: {}", e.getMessage());',
        'e.printStackTrace(); log.error("Failed");',
      ],
      answer: 0,
      explanation: 'When the last argument is a Throwable that has no matching {} placeholder, SLF4J treats it as the exception and prints its stack trace.',
      whyWrong: ['', 'Only the message text is logged, and the stack trace is lost.', 'Only the message is logged.', 'printStackTrace bypasses the logging framework, and the log line carries no detail.'],
    },
  ],
  keyDefinitions: [
    { term: 'catch block', meaning: 'Handler attached to a try that runs when a thrown exception is an instance of its declared type.' },
    { term: 'Exception parameter', meaning: 'The variable (e) in catch (Type e) that refers to the thrown exception object.' },
    { term: 'Multi-catch', meaning: 'catch (A | B e) handles several unrelated types in one block. e is implicitly final.' },
    { term: 'Swallowing', meaning: 'Catching an exception and doing nothing with it, so the failure is hidden.' },
    { term: 'Rethrow / wrap', meaning: 'Throwing the caught exception again, or throwing a new one with the original as its cause.' },
    { term: 'SLF4J', meaning: 'Simple Logging Facade for Java, the logging API used by Spring Boot (Logback underneath by default).' },
  ],
  importantNotes: [
    'Only the FIRST matching catch runs. Matching includes subclasses.',
    'Order catches from specific to general. The reverse order is a compile error.',
    'Multi-catch types cannot be parent and child, and the parameter is implicitly final.',
    'e.toString() = "java.lang.X: message"; e.getMessage() = "message" (may be null).',
    'An exception thrown inside a catch is not caught by sibling catches.',
    'Never leave a catch empty. Log with the exception object, or rethrow with a cause.',
  ],
  quickRevision: [
    'catch matches by instanceof, so subclasses are caught too.',
    'Specific first, Exception last.',
    'getMessage vs toString vs printStackTrace: message / class + message / everything to stderr.',
    'Log with log.error("msg {}", id, e) and keep e as the last argument.',
    'Handle OR rethrow (wrapped with a cause). Do not swallow, and do not log the same exception at every layer.',
    'After the catch, flow continues after the whole try statement.',
  ],
}
