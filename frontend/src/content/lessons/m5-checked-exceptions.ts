import type { Lesson } from '../types'

export const checkedExceptions: Lesson = {
  slug: 'm5-checked-exceptions',
  readMinutes: 19,
  kidExplanation:
    'Before a school trip, the teacher checks every child\'s bag: "Do you have a raincoat?" If you say no, the teacher will not let you on the bus until you either pack one or give a note from your parents saying "we know it may rain, we take responsibility". Java\'s compiler is that teacher. For certain risky actions (like opening a file that might not exist), it checks your code BEFORE the program runs and says: either handle this problem, or write a note (throws) saying who will handle it.',
  simplerExplanation:
    'A checked exception is a problem Java makes you plan for in advance. Think of a pharmacy: some medicines can be sold freely, but others need a doctor\'s prescription before the pharmacist hands them over. Calling a method that throws a checked exception is like buying the prescription medicine: the compiler will not "sell" it unless you show your plan (try/catch) or pass the responsibility on (throws). Another example: booking a flight online forces you to tick "I have read the baggage rules" before you can pay. You cannot skip it.',
  definition:
    'A checked exception is any subclass of Exception that is NOT a subclass of RuntimeException (Throwable itself is also checked). The compiler checks at compile time that every checked exception a piece of code can throw is either caught with a matching catch block or declared in the method\'s throws clause. This is called the "catch or declare" (handle or declare) rule. Common checked exceptions are IOException, FileNotFoundException, SQLException, InterruptedException and ClassNotFoundException.',
  why: [
    'They model problems outside your program\'s control that WILL happen sometimes: a file is deleted, the database is down, a thread is interrupted. The compiler makes sure you do not forget them.',
    'The throws clause documents the risk in the method signature itself: anyone calling readConfig() throws IOException knows it can fail.',
    'Understanding the compile error "unreported exception ...; must be caught or declared to be thrown" is a beginner milestone; you will see it constantly with files, JDBC and threads.',
    'You must also know the downside: checked exceptions do not fit lambdas and streams, and they leak through layers. That is why Spring and most modern libraries prefer unchecked exceptions, and why wrapping is an everyday technique.',
  ],
  realWorld: {
    title: 'A courier delivery with a signature',
    text: 'A courier company knows some deliveries will fail: nobody is home. Its rulebook forces every delivery agent to have a plan for that case: leave it with a neighbour (handle it) or bring it back to the branch office (declare it: pass the problem upward). An agent cannot just ignore it. Java\'s checked exceptions are written in the rulebook (method signature), and the compiler is the supervisor who checks every agent\'s plan before the shift starts.',
  },
  internal: [
    'Checking happens only in javac. At runtime the JVM treats checked and unchecked exceptions exactly the same; the bytecode has no "checked" flag on a throw instruction.',
    'For every method or constructor call, javac reads the callee\'s throws clause (for example, new FileReader(String) declares throws FileNotFoundException).',
    'For every checked exception that may escape a statement, javac checks the enclosing try blocks for a catch of that type or a supertype. If none is found, the enclosing method must list that type (or a supertype) in its throws clause.',
    'If neither is true, compilation fails with: error: unreported exception FileNotFoundException; must be caught or declared to be thrown.',
    'Overriding rule: an overriding method may throw the same checked exceptions, narrower ones, or none at all, but never new or broader checked exceptions. Otherwise code written against the parent type would be surprised.',
    'Try-with-resources adds close() into the picture: FileReader.close() throws IOException, so a try-with-resources on a FileReader must also handle or declare IOException.',
    'Lambdas: functional interfaces like Runnable, Consumer and Function declare no checked exceptions, so a lambda body cannot throw one. You must catch inside the lambda or wrap it.',
  ],
  syntax: {
    code: `// 1. HANDLE: catch it
void load() {
    try {
        FileReader r = new FileReader("app.properties");
    } catch (FileNotFoundException e) {
        // recover: use defaults, ask the user, log...
    }
}

// 2. DECLARE: pass it to the caller
void load() throws FileNotFoundException {
    FileReader r = new FileReader("app.properties");
}

// 3. Neither -> compile error:
// Main.java:3: error: unreported exception FileNotFoundException; must be caught or declared to be thrown
// static void read() { FileReader r = new FileReader("a.txt"); }
//                                     ^

// 4. WRAP: convert to unchecked, keep the cause
catch (IOException e) {
    throw new UncheckedIOException("Cannot read config", e);
}`,
    note: 'Catch or declare. If you wrap, always pass the original exception as the cause.',
  },
  example: {
    title: 'Declare, handle and wrap a checked FileNotFoundException',
    code: `import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;
import java.io.UncheckedIOException;

public class ConfigLoader {
    // Option 1: DECLARE - pass the problem to the caller
    static FileReader open(String path) throws FileNotFoundException {
        return new FileReader(path);
    }

    // Option 2: HANDLE - catch it and decide what to do
    static String loadOrDefault(String path) {
        try (FileReader reader = open(path)) {
            return "loaded " + path;
        } catch (FileNotFoundException e) {
            System.out.println("Missing file: " + e.getMessage());
            return "default settings";
        } catch (IOException e) {
            return "read error";
        }
    }

    // Option 3: WRAP - convert checked into unchecked
    static FileReader openOrFail(String path) {
        try {
            return open(path);
        } catch (FileNotFoundException e) {
            throw new UncheckedIOException("Config is required", e);
        }
    }

    public static void main(String[] args) {
        System.out.println(loadOrDefault("app.properties"));
        try {
            openOrFail("db.properties");
        } catch (UncheckedIOException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
            System.out.println("Cause: " + e.getCause().getClass().getSimpleName());
        }
    }
}`,
    output: `Missing file: app.properties (No such file or directory)
default settings
UncheckedIOException: Config is required
Cause: FileNotFoundException`,
    lineByLine: [
      { lines: '1-4', text: 'All four classes live in java.io. UncheckedIOException (Java 8+) is a RuntimeException made specially for wrapping IOExceptions.' },
      { lines: '8', text: 'open() DECLARES the checked exception with "throws FileNotFoundException". It does not handle it; every caller must now catch or declare it.' },
      { lines: '9', text: 'The FileReader(String) constructor itself declares throws FileNotFoundException. Without line 8\'s throws clause, this line would not compile.' },
      { lines: '13', text: 'loadOrDefault() has NO throws clause, so it must handle everything inside.' },
      { lines: '14', text: 'try-with-resources opens the file and will close it automatically. Because close() throws IOException, that also has to be handled.' },
      { lines: '16-18', text: 'HANDLE: the file is missing, so print the message and return defaults. The program recovers.' },
      { lines: '19-20', text: 'Catches IOException from close() (and any other I/O problem). It comes after FileNotFoundException because it is the parent type.' },
      { lines: '25', text: 'openOrFail() also has no throws clause, yet it calls open(). That is legal because the exception is caught inside.' },
      { lines: '28-29', text: 'WRAP: the checked exception becomes an unchecked UncheckedIOException. The original exception is passed as the cause, so no information is lost.' },
      { lines: '34', text: 'app.properties does not exist, so loadOrDefault() prints the missing-file message and returns "default settings".' },
      { lines: '35-40', text: 'main catches the unchecked wrapper here only to show it. Note that the compiler did NOT force this try/catch: UncheckedIOException is unchecked. getCause() gives back the original FileNotFoundException.' },
    ],
  },
  execution: [
    'Compile time: javac verifies every checked exception. open() declares it, loadOrDefault() and openOrFail() catch it, so the class compiles.',
    'main calls loadOrDefault("app.properties"). open() → new FileReader throws FileNotFoundException with message "app.properties (No such file or directory)".',
    'No resource was opened, so there is nothing to close. The FileNotFoundException catch prints the message and returns "default settings", which main prints.',
    'main calls openOrFail("db.properties"). open() throws FileNotFoundException again; openOrFail catches it and throws new UncheckedIOException("Config is required", e).',
    'The UncheckedIOException travels up to main, where the catch prints its simple name and message.',
    'getCause() returns the original FileNotFoundException, so "Cause: FileNotFoundException" is printed. The program ends normally.',
  ],
  diagram: {
    title: 'The catch-or-declare rule (checked at compile time)',
    ascii: `   method calls something that  "throws IOException"  (checked)
                          │
                          ▼
            ┌───────── javac asks ──────────┐
            │ Is it inside try { } with a   │
            │ catch (IOException or parent)?│
            └──────┬─────────────────┬──────┘
                YES│                 │NO
                   ▼                 ▼
             ✔ HANDLED     ┌──────────────────────────────┐
                           │ Does the method say           │
                           │ "throws IOException" (or a    │
                           │ parent like Exception)?       │
                           └──────┬────────────────┬──────┘
                               YES│                │NO
                                  ▼                ▼
                     ✔ DECLARED (caller must   ✖ COMPILE ERROR:
                       now catch or declare)     unreported exception IOException;
                                                 must be caught or declared to be thrown

   Layers with checked exceptions:           Layers with wrapping:
   Controller  throws SQLException  ◀─┐      Controller  (no throws)
   Service     throws SQLException  ◀─┤      Service     (no throws)
   Repository  throws SQLException  ──┘      Repository  catch SQLException
     "the signature leaks everywhere"           → throw new DataAccessException(..., e)`,
  },
  mistakes: [
    { mistake: 'Catching a checked exception and leaving the catch block empty just to make the compiler happy.', fix: 'Swallowed exceptions make bugs invisible. Recover properly, or log it, or wrap and rethrow: throw new UncheckedIOException(e).' },
    { mistake: 'Wrapping without the cause: throw new RuntimeException("Failed").', fix: 'Pass the original: throw new RuntimeException("Failed to read config", e). Otherwise the root cause and its stack trace are lost.' },
    { mistake: 'Adding "throws Exception" to every method, including main, to make errors disappear.', fix: 'It hides which problems can actually happen and pushes them all upward. Declare specific types, or handle them where you can do something useful.' },
    { mistake: 'Catching InterruptedException and ignoring it.', fix: 'Catching it clears the thread\'s interrupt flag. Restore it with Thread.currentThread().interrupt() (or rethrow) so code higher up knows the thread was asked to stop.' },
    { mistake: 'Trying to throw a checked exception from inside a lambda in stream().map(...) or forEach(...).', fix: 'Function and Consumer do not declare checked exceptions. Catch inside the lambda and wrap in an unchecked exception, or use a plain for loop.' },
  ],
  realTimeUsage: [
    'Spring\'s JdbcTemplate catches the checked SQLException from JDBC and translates it into the unchecked DataAccessException hierarchy. Your repository and service methods therefore have no "throws SQLException".',
    'Spring Data JPA / Hibernate exceptions (EntityNotFoundException, OptimisticLockException, ConstraintViolationException) are all unchecked for the same reason.',
    'Lombok\'s @SneakyThrows and the JDK\'s UncheckedIOException (used by Files.lines() streams when reading fails mid-stream) exist because checked exceptions do not fit well with lambdas.',
    'Spring @Transactional, by default, does NOT roll back on a checked exception; you need @Transactional(rollbackFor = Exception.class) if a checked exception should undo the transaction. This surprises many developers.',
    'Thread.sleep(), BlockingQueue.take() and Future.get() throw InterruptedException; in Spring @Scheduled jobs and executor tasks the correct handling is to restore the interrupt flag and stop.',
  ],
  interview: [
    {
      q: 'What is a checked exception? Give examples.',
      a: 'A checked exception is a subclass of Exception (but not of RuntimeException) that the compiler forces you to handle: either catch it or declare it with throws. It represents recoverable conditions outside the program\'s control. Examples: IOException, FileNotFoundException, SQLException, InterruptedException, ClassNotFoundException.',
      followUps: ['Are checked exceptions checked at runtime too?', 'Is Throwable checked?', 'What is the exact compile error if you ignore one?'],
    },
    {
      q: 'Why do many developers and frameworks like Spring prefer unchecked exceptions?',
      a: 'Checked exceptions force every layer between the thrower and the real handler to declare or catch them, which leaks implementation details (a service should not expose SQLException). They encourage empty catch blocks, make changing an API harder (adding a new checked exception breaks every caller), and do not work with lambdas and streams. Most callers cannot recover from a database failure anyway, so Spring translates them into unchecked exceptions and lets a central handler deal with them. Languages like Kotlin and C# have no checked exceptions at all.',
      followUps: ['When would you still use a checked exception?', 'How does Spring translate SQLException?'],
    },
    {
      q: 'What are the rules for checked exceptions when overriding a method?',
      a: 'The overriding method can throw the same checked exceptions, subclasses of them, or none at all. It cannot add new checked exceptions or broader ones. For example, if the parent declares throws IOException, the child may declare throws FileNotFoundException or nothing, but not throws Exception. Unchecked exceptions are not restricted.',
      followUps: ['Why does this rule exist? (Liskov substitution: callers using the parent type only expect IOException)'],
    },
    {
      q: 'How do you convert a checked exception into an unchecked one, and what must you not forget?',
      a: 'Catch it and throw an unchecked exception, passing the original as the cause: catch (IOException e) { throw new UncheckedIOException("Cannot load config", e); }. Use a meaningful message and never drop the cause, otherwise the original stack trace is lost. For InterruptedException, restore the interrupt flag before wrapping.',
      followUps: ['What is exception chaining?', 'What does getCause() return?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'When are checked exceptions checked?',
      options: ['At compile time, by javac', 'Only at runtime, by the JVM', 'By the garbage collector', 'Only when the program is run in debug mode'], answer: 0,
      explanation: 'The compiler verifies the catch-or-declare rule. At runtime, checked and unchecked exceptions behave the same.',
      whyWrong: ['', 'The JVM does not distinguish checked and unchecked at runtime.', 'The garbage collector is about memory, not exceptions.', 'Debug mode is unrelated.'],
    },
    {
      difficulty: 'BASIC', question: 'What are your options when you call a method that throws a checked exception?',
      options: ['Ignore it; Java handles it automatically', 'Only catch it', 'Catch it with try/catch, or declare it with throws', 'Convert it to an Error'], answer: 2,
      explanation: 'This is the catch-or-declare (handle-or-declare) rule.',
      whyWrong: ['Ignoring it causes a compile error.', 'Declaring with throws is also allowed.', '', 'Errors are not a way to satisfy the compiler.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is a checked exception?',
      options: ['NullPointerException', 'IllegalArgumentException', 'ArithmeticException', 'InterruptedException'], answer: 3,
      explanation: 'InterruptedException extends Exception directly. The others extend RuntimeException.',
      whyWrong: ['RuntimeException subclass: unchecked.', 'RuntimeException subclass: unchecked.', 'RuntimeException subclass: unchecked.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this is compiled?',
      code: `import java.io.*;

public class Main {
    static void read() {
        FileReader r = new FileReader("a.txt");
    }
    public static void main(String[] a) { }
}`,
      options: ['Compiles; fails at runtime if a.txt is missing', 'error: unreported exception FileNotFoundException; must be caught or declared to be thrown', 'Compiles with a warning only', 'error: FileReader cannot be resolved'], answer: 1,
      explanation: 'The FileReader constructor declares throws FileNotFoundException, a checked exception. read() neither catches nor declares it.',
      whyWrong: ['It does not even compile.', '', 'It is an error, not a warning.', 'java.io.* is imported, so FileReader is found.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this is compiled?',
      code: `class P { void m() throws IOException { } }
class C extends P { void m() throws Exception { } }`,
      options: ['Compiles fine', 'Compiles; C.m() hides P.m()', 'Runtime error when m() is called', 'Compile error: overridden method does not throw Exception'], answer: 3,
      explanation: 'An overriding method cannot declare a broader checked exception than the method it overrides.',
      whyWrong: ['Exception is broader than IOException, which is not allowed.', 'Instance methods are overridden, not hidden, and the override is invalid.', 'It is rejected at compile time.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `try {
    throw new RuntimeException("wrap", new IOException("disk full"));
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " / " + e.getCause().getMessage());
}`,
      options: ['wrap / disk full', 'disk full / wrap', 'wrap / null', 'Compilation error: IOException must be caught'], answer: 0,
      explanation: 'The RuntimeException wraps the IOException as its cause. Creating an IOException object is fine; only throwing it would need catch or declare.',
      whyWrong: ['', 'getMessage() is the wrapper\'s message; the cause\'s message comes second.', 'The cause was given, so getCause() is not null.', 'The IOException is only created and passed as the cause, never thrown.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this is compiled?',
      code: `List<String> files = List.of("a.txt");
files.forEach(f -> Files.readString(Path.of(f)));
// Files.readString declares throws IOException`,
      options: ['Compiles and reads the file', 'Compiles, but throws IOException at runtime', 'error: unreported exception IOException; must be caught or declared to be thrown', 'Compiles because lambdas ignore checked exceptions'], answer: 2,
      explanation: 'forEach takes a Consumer, whose accept() method declares no checked exceptions, so the lambda body may not throw IOException. Even "throws IOException" on the enclosing method would not help.',
      whyWrong: ['It does not compile.', 'It is rejected at compile time.', '', 'Lambdas follow the checked-exception rules of their functional interface.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed (stdout and stderr together)?',
      code: `public static void main(String[] a) throws Exception {
    System.out.println("start");
    throw new IOException("boom");
}`,
      options: ['Compilation error: main cannot declare throws', 'start, then: Exception in thread "main" java.io.IOException: boom (plus the stack trace)', 'Only start', 'Nothing'], answer: 1,
      explanation: 'main may declare throws Exception. The exception is not caught anywhere, so the default handler prints it after "start".',
      whyWrong: ['main can declare throws like any other method.', '', 'The uncaught exception is printed to stderr.', '"start" is printed before the throw.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do Spring and many modern libraries prefer unchecked exceptions?',
      options: ['Unchecked exceptions are faster to throw', 'Checked exceptions are deprecated since Java 17', 'The JVM cannot catch checked exceptions inside Spring beans', 'Checked exceptions leak through every layer\'s signature, encourage empty catches, and do not work with lambdas; most callers cannot recover anyway'], answer: 3,
      explanation: 'Spring translates low-level checked exceptions (SQLException) into unchecked ones and lets a central handler deal with them.',
      whyWrong: ['Throwing cost is the same for both.', 'Checked exceptions are not deprecated.', 'The JVM catches both kinds the same way.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A @Transactional method throws a checked exception. By default, what does Spring do?',
      options: ['Commits the transaction, because by default only RuntimeException and Error trigger a rollback', 'Always rolls back', 'Throws a compile error', 'Retries the method three times'], answer: 0,
      explanation: 'Default rollback rules: unchecked exceptions and Errors roll back; checked exceptions do not. Use rollbackFor = Exception.class to change it.',
      whyWrong: ['', 'Checked exceptions do not trigger rollback by default.', 'This is runtime behaviour, not a compile rule.', '@Transactional does not retry.'],
    },
  ],
  keyDefinitions: [
    { term: 'Checked exception', meaning: 'Exception subclass not under RuntimeException; compiler enforces catch-or-declare.' },
    { term: 'throws clause', meaning: 'Part of a method signature listing checked exceptions it may pass to its caller.' },
    { term: 'Catch or declare', meaning: 'Rule: every checked exception must be caught or listed in throws.' },
    { term: 'Exception wrapping (chaining)', meaning: 'Catching one exception and throwing another with the original as its cause.' },
    { term: 'UncheckedIOException', meaning: 'RuntimeException (Java 8+) used to wrap an IOException.' },
  ],
  importantNotes: [
    'Checked = compile-time rule only; the JVM treats all exceptions the same at runtime.',
    'Creating an exception object is free of rules; only throwing a checked one needs catch or declare.',
    'An override may throw fewer/narrower checked exceptions, never broader ones.',
    'The FileNotFoundException message text depends on the OS (Linux: "(No such file or directory)", Windows: "(The system cannot find the file specified)").',
    'When wrapping, always pass the cause. When catching InterruptedException, restore the interrupt flag.',
  ],
  quickRevision: [
    'Checked: IOException, FileNotFoundException, SQLException, InterruptedException, ClassNotFoundException.',
    'Handle (try/catch) or declare (throws) — otherwise "unreported exception ..." compile error.',
    'Lambdas + checked exceptions = catch inside or wrap.',
    'Spring style: translate checked into unchecked, handle centrally.',
  ],
}
