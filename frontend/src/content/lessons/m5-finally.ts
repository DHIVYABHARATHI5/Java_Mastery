import type { Lesson } from '../types'

export const finallyBlock: Lesson = {
  slug: 'm5-finally',
  javaVersion: 'Java 17+',
  readMinutes: 20,
  kidExplanation:
    'When you finish playing with toys, your mum says: "Whatever happens, you put the toys back in the box before dinner." If you played nicely, you put them back. If you had a fight with your brother, you still put them back. If you were called for dinner suddenly, you put them back first. The finally block is that rule: "whatever happened, do this at the end." The only time it doesn\'t happen is if the whole house loses power (the program is shut down).',
  simplerExplanation:
    'finally means "no matter what". Whatever happens in the try (it works, it breaks, or it leaves early with return), the finally block still runs on the way out. Another example: when you leave a hotel room, you hand back the key card at the desk. Happy trip, bad trip, or leaving early, you always return the key. Returning the key is the finally block: it cleans up and gives back what you borrowed.',
  definition:
    'A finally block is attached to a try (with or without catch) and runs every time control leaves the try statement: after the try completes normally, after a catch handles an exception, when an exception is not caught, and even when try or catch executes return, break or continue. It is used for cleanup such as releasing locks, closing resources and resetting state. It does not run if the JVM stops first, for example after System.exit(), a JVM crash or power loss, or if the try never finishes (an infinite loop or a thread blocked forever).',
  why: [
    'To guarantee cleanup code runs on every path, success or failure, so you do not have to copy it into the try AND every catch.',
    'To release things that are not garbage-collected automatically: locks (lock.unlock()), DB connections, file handles, sockets, temporary state.',
    'To restore state that was changed temporarily, such as a ThreadLocal, an MDC logging key, or a "busy" flag.',
    'try-finally without catch lets you clean up while still letting the exception travel up to the caller.',
  ],
  realWorld: {
    title: 'Borrowing a library book',
    text: 'A library lends you a reference book to use inside the reading room. You might finish your notes (normal), find the book has torn pages and report it (exception handled), or get an urgent call and leave early (return). In every case, the rule says you return the book to the desk on your way out. That return is the finally block. The only time the book is not returned is if the building is evacuated (System.exit or a JVM crash).',
  },
  internal: [
    'The compiler copies (inlines) the finally code into every exit path of the try and catch blocks: the normal end, before each return, before each break/continue, plus a "catch-any" handler for uncaught exceptions that runs the finally code and then rethrows.',
    'For return x; inside try, the compiler first evaluates x and stores the result in a hidden local slot, then runs the finally code, and finally returns the stored value. That is why changing x in finally does not change what is returned for a primitive.',
    'If the stored return value is a reference, only the reference is saved. finally can still mutate the object it points to (e.g. StringBuilder.append, list.add), and the caller sees those changes.',
    'If finally itself executes return, throw, break or continue, it completes abruptly and REPLACES whatever the try/catch was doing: a pending return value is discarded, or a pending exception is lost.',
    'An exception thrown inside finally replaces the original exception. It is NOT recorded as suppressed. Only try-with-resources adds suppressed exceptions automatically.',
    'System.exit() halts the JVM (running shutdown hooks), so control never returns to the finally block. The same holds for a JVM crash, a kill -9, or a try that never ends.',
  ],
  syntax: {
    code: `// try - catch - finally
try {
    doWork();
} catch (IOException e) {
    log.error("Work failed", e);
} finally {
    cleanup();               // runs on every path
}

// try - finally (no catch): clean up, let the exception propagate
lock.lock();
try {
    updateSharedState();
} finally {
    lock.unlock();           // always released
}`,
    note: 'Only one finally per try, and it comes last. For closing AutoCloseable resources prefer try-with-resources.',
  },
  example: {
    title: 'finally after catch, after return, with primitives, objects and the return trap',
    code: `public class FinallyDemo {
    static int normal() {
        try {
            System.out.println("normal: in try");
            return 1;
        } finally {
            System.out.println("normal: finally runs before return");
        }
    }

    static int primitive() {
        int x = 10;
        try {
            return x;
        } finally {
            x = 99;
        }
    }

    static StringBuilder object() {
        StringBuilder sb = new StringBuilder("Hello");
        try {
            return sb;
        } finally {
            sb.append(" World");
        }
    }

    @SuppressWarnings("finally")
    static String swallow() {
        try {
            throw new IllegalStateException("lost!");
        } finally {
            return "finally wins";
        }
    }

    public static void main(String[] args) {
        try {
            System.out.println("main: " + 10 / 0);
        } catch (ArithmeticException e) {
            System.out.println("main: caught " + e.getMessage());
        } finally {
            System.out.println("main: finally after catch");
        }
        System.out.println("normal() returned " + normal());
        System.out.println("primitive() returned " + primitive());
        System.out.println("object() returned " + object());
        System.out.println("swallow() returned " + swallow());
    }
}`,
    output: `main: caught / by zero
main: finally after catch
normal: in try
normal: finally runs before return
normal() returned 1
primitive() returned 10
object() returned Hello World
swallow() returned finally wins`,
    lineByLine: [
      { lines: '2-9', text: 'normal(): try executes return 1, but finally runs before the method actually returns.' },
      { lines: '11-18', text: 'primitive(): return x saves the VALUE 10 first. Setting x = 99 in finally changes the variable, not the saved value.' },
      { lines: '20-27', text: 'object(): return sb saves the REFERENCE. finally mutates the same object, so the caller sees "Hello World".' },
      { lines: '29', text: 'Suppresses javac\'s lint warning "finally clause cannot complete normally". The warning exists because the next method is a trap.' },
      { lines: '30-36', text: 'swallow(): the try throws, but finally executes return. The exception is thrown away completely and the method returns normally.' },
      { lines: '39-45', text: 'try-catch-finally in main: the exception is caught, then finally still runs.' },
      { lines: '46', text: 'Calls normal(). Its two lines print first, then this line prints the returned 1.' },
      { lines: '47', text: 'Prints 10, not 99.' },
      { lines: '48', text: 'Prints Hello World, because the object was modified in finally.' },
      { lines: '49', text: 'Prints finally wins. The IllegalStateException never reaches main.' },
    ],
  },
  execution: [
    'main: 10 / 0 throws ArithmeticException. The catch prints "main: caught / by zero". Then finally prints "main: finally after catch".',
    'normal(): prints "normal: in try", reaches return 1, stores 1 in a hidden slot, runs finally (prints its line), then returns the stored 1.',
    'Back in main, the string concatenation completes: "normal() returned 1".',
    'primitive(): return x stores the value 10. finally sets the local x to 99, which nobody reads again. The stored 10 is returned.',
    'object(): return sb stores the reference to the StringBuilder. finally appends " World" to that same object. The caller receives the reference and prints "Hello World".',
    'swallow(): the IllegalStateException is pending, so finally runs. Its return "finally wins" completes abruptly and discards the pending exception. main prints "swallow() returned finally wins" and never sees the exception.',
  ],
  diagram: {
    title: 'Every path out of try goes through finally',
    ascii: `                 ┌──────────── try ────────────┐
                 │                             │
     completes ──┤   return / break ───┐       ├── exception
     normally    │                     │       │       │
                 └─────────────────────┼───────┘       ▼
          │                            │         matching catch?
          │                            │          yes │      │ no
          │                            │              ▼      │
          │                            │          catch body │
          ▼                            ▼              ▼      ▼
       ┌────────────────────────── finally ─────────────────────┐
       │   runs on ALL of these paths                           │
       └────────────────────────────────────────────────────────┘
          │                    │                │            │
          ▼                    ▼                ▼            ▼
     next statement     return saved value   next stmt   exception keeps
                                                         propagating

   NOT run:  System.exit()  |  JVM crash / kill -9  |  try never finishes

   TRAP: return/throw inside finally REPLACES the pending return or exception`,
  },
  mistakes: [
    {
      mistake: 'Writing return inside finally.',
      fix: 'It overrides the try\'s return value and silently swallows any exception. Never return from finally. javac -Xlint warns: "finally clause cannot complete normally".',
    },
    {
      mistake: 'Throwing (or letting a method throw) inside finally, e.g. connection.close() that throws.',
      fix: 'The new exception replaces the original one, and the real cause is lost. Use try-with-resources, which keeps the original and adds close() failures as suppressed exceptions.',
    },
    {
      mistake: 'Expecting x = 99 in finally to change the returned primitive.',
      fix: 'The return value was already evaluated and saved. Only mutations of a returned OBJECT are visible to the caller.',
    },
    {
      mistake: 'Thinking finally always runs, even after System.exit(0).',
      fix: 'System.exit stops the JVM, so finally is skipped. The same goes for a crash, kill -9, or a try that never ends. Use shutdown hooks for exit-time logic.',
    },
    {
      mistake: 'Calling lock.lock() inside the try.',
      fix: 'Call lock() just before the try. If lock() itself failed inside the try, finally would call unlock() on a lock you never acquired, which throws IllegalMonitorStateException.',
    },
    {
      mistake: 'Manually closing streams and connections in finally with null checks and nested try/catch.',
      fix: 'Since Java 7 use try-with-resources. It is shorter and correct, and handles suppressed exceptions.',
    },
  ],
  realTimeUsage: [
    'ReentrantLock in concurrent code: lock.lock(); try { ... } finally { lock.unlock(); } is the pattern shown in the official Lock Javadoc.',
    'Logging context: MDC.put("requestId", id); try { chain.doFilter(req, res); } finally { MDC.remove("requestId"); } in servlet filters, so request ids do not leak to the next request on a pooled thread.',
    'ThreadLocal cleanup in web apps: holder.set(user); try { ... } finally { holder.remove(); }. Forgetting the remove causes memory leaks and data leaking between requests in thread pools.',
    'Spring\'s TransactionTemplate and JdbcTemplate use try/finally internally to release connections back to the pool (HikariCP) even when your callback throws.',
    'Metrics and timing: long start = System.nanoTime(); try { ... } finally { timer.record(System.nanoTime() - start, NANOSECONDS); } with Micrometer.',
  ],
  interview: [
    {
      q: 'Is the finally block always executed?',
      a: 'It runs on every normal way out of the try statement: normal completion, after a catch, when an exception is not caught, and on return, break or continue. It does NOT run if the JVM stops first (System.exit(), Runtime.halt(), a crash, kill -9, power loss), or if the try or catch never finishes (an infinite loop or a thread blocked forever). A daemon thread can also be abandoned at JVM exit without running its finally.',
      followUps: ['What happens if System.exit() is called inside a catch block?', 'How do shutdown hooks differ from finally?'],
    },
    {
      q: 'If try has return 1 and finally has return 2, what is returned? Why is it dangerous?',
      a: '2 is returned. A return in finally completes the finally abruptly and replaces the pending return. Worse, if the try threw an exception, a return in finally discards that exception completely, so the caller never knows something failed. This is why returning from finally is considered a bug, and javac -Xlint:finally warns about it.',
      followUps: ['What happens if finally throws an exception while another exception is pending?', 'Is the lost exception added as suppressed?'],
    },
    {
      q: 'try returns a variable and finally modifies it. Does the caller see the change?',
      a: 'For a primitive or an immutable object (int, String), no. The return expression is evaluated and saved before finally runs, so reassigning the variable afterwards has no effect. For a mutable object, the saved value is a reference to the same object, so if finally mutates it (list.add, sb.append), the caller sees the mutation. Reassigning the reference variable in finally still has no effect.',
      followUps: ['What would happen if finally did sb = new StringBuilder("X")?', 'How does the bytecode implement this?'],
    },
    {
      q: 'When would you still use finally now that try-with-resources exists?',
      a: 'For cleanup that is not an AutoCloseable resource: unlocking a ReentrantLock, removing ThreadLocal or MDC values, resetting flags, recording metrics, or decrementing counters. try-with-resources is the better choice for streams, JDBC connections, statements and anything else that implements AutoCloseable, because it also preserves the original exception and records close() failures as suppressed.',
      followUps: ['In what order are resources closed in try-with-resources?', 'Can a try-with-resources also have a finally block?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'When does a finally block run?',
      options: [
        'Only when an exception occurs',
        'Only when no exception occurs',
        'Whenever control leaves the try statement, whether or not an exception occurred (unless the JVM stops)',
        'Only if there is no catch block',
      ],
      answer: 2,
      explanation: 'finally runs on every way out: normal completion, after a catch, on an uncaught exception, and on return/break/continue.',
      whyWrong: ['It also runs on the normal path.', 'It also runs when an exception occurs.', '', 'It runs with or without catch blocks.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `try {
    System.out.print("T");
} catch (Exception e) {
    System.out.print("C");
} finally {
    System.out.print("F");
}`,
      options: ['TF', 'TCF', 'T', 'F'],
      answer: 0,
      explanation: 'No exception, so the catch is skipped and finally still runs.',
      whyWrong: ['', 'The catch runs only on an exception.', 'finally always runs here.', 'The try body runs first and prints T.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Is a try block with only a finally block (no catch) valid?',
      options: ['No, catch is mandatory', 'Yes. finally runs, then any exception continues to the caller', 'Yes, and finally automatically catches the exception', 'Only inside main()'],
      answer: 1,
      explanation: 'try-finally is valid. It does not handle the exception. It only guarantees cleanup before propagation.',
      whyWrong: ['catch is optional when finally is present.', '', 'finally does not catch anything. The exception keeps propagating.', 'It works in any method.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `static int f() {
    try {
        return 1;
    } finally {
        System.out.print("F");
    }
}
// main:
System.out.print(f());`,
      options: ['1F', '1', 'F1', 'F'],
      answer: 2,
      explanation: 'f() runs finally (prints F) before returning 1. Then main prints 1.',
      whyWrong: ['finally runs before f() returns, so before main prints the value.', 'finally does run after return.', '', 'The return value 1 is still printed.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `try {
    System.out.print("A");
    System.exit(0);
} finally {
    System.out.print("B");
}`,
      options: ['AB', 'B', 'Nothing', 'A'],
      answer: 3,
      explanation: 'System.exit(0) stops the JVM, so control never reaches finally.',
      whyWrong: ['finally does not run after System.exit.', '"A" is printed before exit.', '"A" is printed before exit.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What does f() return?',
      code: `static int f() {
    int x = 1;
    try {
        return x;
    } finally {
        x = 50;
    }
}`,
      options: ['50', '1', '51', 'Compilation error'],
      answer: 1,
      explanation: 'The value of x (1) is saved when return x executes. Changing x in finally does not affect the saved value.',
      whyWrong: ['The assignment happens after the return value is saved.', '', 'There is no addition here.', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `static int f() {
    try {
        throw new RuntimeException("x");
    } finally {
        return 5;
    }
}
// main:
System.out.println(f());`,
      options: ['5', 'RuntimeException: x is thrown', 'Compilation error', 'Prints 5, then the exception is thrown'],
      answer: 0,
      explanation: 'The return in finally discards the pending exception, and the method returns 5 normally. This is the "return in finally swallows exceptions" trap.',
      whyWrong: ['', 'The exception is lost because of the return in finally.', 'It compiles (with a lint warning only).', 'Once discarded, the exception is gone for good.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `static List<String> f() {
    List<String> l = new ArrayList<>();
    try {
        l.add("A");
        return l;
    } finally {
        l.add("B");
    }
}
// main:
System.out.println(f());`,
      options: ['[A]', '[B]', '[A, B]', '[]'],
      answer: 2,
      explanation: 'The saved return value is a reference to the same list, and finally mutates that list before the caller prints it.',
      whyWrong: ['finally adds "B" to the same object before the caller uses it.', '"A" was added first.', '', 'Both elements were added.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which case does NOT execute the finally block?',
      options: ['return inside try', 'An uncaught exception in try', 'break inside try within a loop', 'Runtime.getRuntime().halt(0) inside try'],
      answer: 3,
      explanation: 'halt() (like System.exit or a crash) stops the JVM immediately, so finally never runs.',
      whyWrong: ['finally runs before the return completes.', 'finally runs, then the exception propagates.', 'finally runs before the loop is exited.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'What is printed?',
      code: `try {
    try {
        throw new RuntimeException("try");
    } finally {
        throw new RuntimeException("finally");
    }
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " " + e.getSuppressed().length);
}`,
      options: ['try 1', 'finally 1', 'try 0', 'finally 0'],
      answer: 3,
      explanation: 'The exception from finally replaces the original "try" exception, which is lost and not recorded as suppressed. (try-with-resources would preserve it.)',
      whyWrong: ['The original exception is replaced, not kept.', 'Plain finally does not add suppressed exceptions.', 'The caller receives the "finally" exception.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'finally block', meaning: 'Block attached to try that runs whenever control leaves the try statement.' },
    { term: 'Abrupt completion', meaning: 'Leaving a block through return, throw, break or continue instead of reaching its end.' },
    { term: 'Pending return value', meaning: 'The value evaluated by return in try/catch and stored before finally runs.' },
    { term: 'Exception masking', meaning: 'An exception (or return) in finally replacing the original exception, which is then lost.' },
    { term: 'try-finally', meaning: 'try without catch, used for cleanup while letting exceptions propagate.' },
  ],
  importantNotes: [
    'finally runs after the try, after a catch, after return/break/continue, and before an uncaught exception propagates.',
    'It does not run after System.exit()/halt(), on a JVM crash or kill -9, or if the try never finishes.',
    'Never return or throw from finally. It overrides the result and swallows exceptions.',
    'Returned primitives are not affected by finally; returned mutable objects can be mutated by finally.',
    'An exception thrown in finally is not added as suppressed. Use try-with-resources for resources.',
    'Only one finally per try, and it is always the last block.',
  ],
  quickRevision: [
    'finally = "no matter what" cleanup.',
    'Order: try → (catch if matched) → finally → continue / return / propagate.',
    'return in try: value saved → finally runs → saved value returned.',
    'return in finally = BUG: overrides the try\'s return and swallows exceptions.',
    'System.exit skips finally.',
    'Locks, MDC, ThreadLocal → finally. Streams, connections → try-with-resources.',
  ],
}
