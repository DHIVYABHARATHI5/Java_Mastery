import type { Lesson } from '../types'

export const tryWithResources: Lesson = {
  slug: 'm5-try-with-resources',
  javaVersion: '7+ (effectively final resources: 9+)',
  readMinutes: 20,
  kidExplanation:
    'When you borrow books from the library, you must return them, even if you did not finish reading or you spilled juice on your homework. Imagine a magic school bag that returns every library book by itself when you walk out of the reading room, whatever happened inside. And it returns them in reverse order: the last book you took goes back first. try-with-resources is that magic bag. You tell Java which things you borrowed (files, database connections), and Java gives them back (closes them) automatically when the block ends.',
  simplerExplanation:
    'try-with-resources = "use it, and Java will close it for you". Example 1: a hotel room key card. When you check out, the hotel deactivates it automatically; you do not have to remember. Example 2: a stack of plates. You put plates on a stack one by one while setting the table; when you clear up, you take the top plate first. Resources work like that stack: opened A then B, closed B then A. If something goes wrong while clearing up, Java writes it on a small note and sticks it to the main problem (a "suppressed" exception), so nothing is forgotten.',
  definition:
    'try-with-resources (Java 7) is a try statement that declares one or more resources in parentheses after try. A resource is any object that implements java.lang.AutoCloseable (java.io.Closeable extends it). When the block finishes, normally or because of an exception, Java calls close() on every resource automatically, in the reverse order of creation. Exceptions thrown by close() while another exception is already in flight are attached to it as suppressed exceptions. Since Java 9, an existing final or effectively final variable can be used directly as a resource.',
  why: [
    'Resource leaks are real production bugs: unclosed JDBC connections exhaust the connection pool, unclosed files hit the OS "too many open files" limit.',
    'The old pattern (try / finally / null check / nested try around close) was long and easy to get wrong.',
    'It closes resources in the correct (reverse) order, which matters when one resource depends on another (ResultSet → Statement → Connection).',
    'It never hides the real error: if close() fails after the body failed, the body\'s exception wins and the close failure is kept as suppressed.',
    'Shorter code is easier to review: the resource\'s lifetime is visible in one place.',
  ],
  realWorld: {
    title: 'Renting a car',
    text: 'You pick up a car (open), drive it (use), and the rental company makes sure it comes back (close) whether your trip went well or you had a flat tyre. If you also rented a child seat that came with the car, you hand back the child seat first, then the car (reverse order). If the return desk finds a scratch while you are already reporting the flat tyre, they note the scratch on the same report (suppressed exception) instead of tearing up your flat-tyre report.',
  },
  internal: [
    'The compiler rewrites try-with-resources into ordinary bytecode: roughly a try/finally per resource that calls close() and handles exceptions. There is no special JVM instruction.',
    'Resources are initialised left to right. If initialising the second resource throws, the first one (already open) is still closed. A resource whose initialiser threw is never closed, because it does not exist.',
    'After the try block finishes, resources are closed in reverse order of declaration. close() is only called on non-null resources, so try (R r = null) is legal and simply skips close.',
    'If the try block throws exception T and then close() throws exception C, the generated code calls T.addSuppressed(C) and rethrows T. You read C back with T.getSuppressed().',
    'If the try block succeeds but close() throws, that close exception is the one that propagates.',
    'Your own catch and finally blocks run after all resources are closed. So inside catch, the resource is already closed.',
    'AutoCloseable.close() is declared throws Exception; Closeable.close() narrows it to throws IOException and is expected to be idempotent (safe to call twice). The compiler requires you to handle whatever checked exception the resource\'s close() declares.',
  ],
  syntax: {
    code: `// Java 7+: declare resources inside try ( ... ); separate them with ;
try (BufferedReader reader = Files.newBufferedReader(path)) {
    return reader.readLine();
}                                  // reader.close() called automatically

// Java 9+: use an existing final / effectively final variable
BufferedReader reader = Files.newBufferedReader(path);
try (reader) { ... }

// JDBC: closes ResultSet, then PreparedStatement, then Connection
String sql = "SELECT id, name FROM employee WHERE dept = ?";
try (Connection con = dataSource.getConnection();
     PreparedStatement ps = con.prepareStatement(sql)) {
    ps.setString(1, "IT");
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {
            System.out.println(rs.getLong("id") + " " + rs.getString("name"));
        }
    }
} catch (SQLException e) {
    throw new DataAccessFailedException("Could not load employees", e);
}

// The OLD way (before Java 7) – long, and the close error can hide the real one
Connection con = null;
try {
    con = dataSource.getConnection();
    // ... use con ...
} finally {
    if (con != null) {
        try { con.close(); } catch (SQLException ignored) { }
    }
}`,
    note: 'Illustrative snippets (they need a real path, DataSource and JDBC driver). The resource type must implement AutoCloseable. A catch or finally on the same try runs after the resources are closed.',
  },
  example: {
    title: 'A custom AutoCloseable that prints open, use and close order',
    code: `class Resource implements AutoCloseable {
    private final String name;
    private final boolean failOnClose;

    Resource(String name, boolean failOnClose) {
        this.name = name;
        this.failOnClose = failOnClose;
        System.out.println("open " + name);
    }

    void use() {
        System.out.println("use " + name);
    }

    @Override
    public void close() {
        System.out.println("close " + name);
        if (failOnClose) {
            throw new IllegalStateException(name + " close failed");
        }
    }
}

public class ResourceDemo {
    public static void main(String[] args) {
        System.out.println("== 1. Normal use");
        try (Resource db = new Resource("DB", false);
             Resource file = new Resource("File", false)) {
            db.use();
            file.use();
        }

        System.out.println("== 2. Body throws, close throws too");
        try (Resource net = new Resource("Net", true)) {
            net.use();
            throw new RuntimeException("body failed");
        } catch (RuntimeException e) {
            System.out.println("caught: " + e.getMessage());
            for (Throwable s : e.getSuppressed()) {
                System.out.println("suppressed: " + s.getMessage());
            }
        } finally {
            System.out.println("finally runs after close");
        }

        System.out.println("== 3. Java 9 effectively final resource");
        Resource cache = new Resource("Cache", false);
        try (cache) {
            cache.use();
        }
    }
}`,
    output: `== 1. Normal use
open DB
open File
use DB
use File
close File
close DB
== 2. Body throws, close throws too
open Net
use Net
close Net
caught: body failed
suppressed: Net close failed
finally runs after close
== 3. Java 9 effectively final resource
open Cache
use Cache
close Cache`,
    lineByLine: [
      { lines: '1', text: 'Our class implements AutoCloseable, which is the only requirement for using it in try-with-resources.' },
      { lines: '2-3', text: 'A name for printing, and a flag that makes close() fail so we can see suppressed exceptions.' },
      { lines: '5-9', text: 'The constructor "opens" the resource and prints it, like opening a file or a DB connection.' },
      { lines: '11-13', text: 'A normal method representing work done with the resource.' },
      { lines: '15-16', text: 'close() overrides AutoCloseable.close(). We removed "throws Exception" (an override may throw fewer checked exceptions), so callers do not need to catch anything checked.' },
      { lines: '17-20', text: 'Prints the close, then throws an unchecked exception if failOnClose is true.' },
      { lines: '27-28', text: 'Two resources separated by a semicolon. DB is opened first, then File.' },
      { lines: '29-30', text: 'The body uses both resources.' },
      { lines: '31', text: 'End of block: Java closes File first, then DB (reverse order). No catch or finally is needed.' },
      { lines: '34', text: 'Net is created with failOnClose = true.' },
      { lines: '36', text: 'The body throws. Before any catch runs, Java closes Net. close() also throws.' },
      { lines: '37-38', text: 'The catch receives the BODY exception ("body failed"), not the close exception. The real problem is not hidden.' },
      { lines: '39-41', text: 'getSuppressed() returns the close() exception that Java attached to the body exception with addSuppressed().' },
      { lines: '42-43', text: 'finally runs last, after close and after catch.' },
      { lines: '47', text: 'Java 9+: a resource created outside the try. cache is never reassigned, so it is effectively final.' },
      { lines: '48-50', text: 'try (cache) just names the variable. It is still closed automatically at the end of the block.' },
    ],
  },
  execution: [
    'Part 1: new Resource("DB") prints "open DB", then new Resource("File") prints "open File".',
    'The body prints "use DB" and "use File". The block ends normally.',
    'Java closes resources in reverse order: "close File", then "close DB".',
    'Part 2: "open Net", "use Net". Then the body throws RuntimeException("body failed").',
    'Before looking for a catch, the generated code closes Net: prints "close Net", and close() throws IllegalStateException("Net close failed").',
    'Because an exception is already in flight, the close exception is added as suppressed to "body failed", and "body failed" continues.',
    'catch (RuntimeException e) runs: prints "caught: body failed", then loops over getSuppressed() and prints "suppressed: Net close failed".',
    'finally prints "finally runs after close".',
    'Part 3: cache is created before the try ("open Cache"). try (cache) uses it, prints "use Cache", and closes it at the end ("close Cache").',
  ],
  diagram: {
    title: 'Open in order, close in reverse, suppressed exceptions attached',
    ascii: ` try (A a = new A();  B b = new B()) {  body  }  catch (...) { }  finally { }

   open A ──▶ open B ──▶ body ──▶ close B ──▶ close A ──▶ catch? ──▶ finally
                                   ▲  reverse order  ▲      (resources already closed)

 If body throws X and close B throws Y:

   ┌──────────────────────────────┐
   │ X: RuntimeException          │  ◀── this one propagates / is caught
   │    "body failed"             │
   │    suppressed: [ Y ]  ───────┼──▶ ┌──────────────────────────────┐
   └──────────────────────────────┘    │ Y: IllegalStateException     │
                                        │    "B close failed"          │
                                        └──────────────────────────────┘
 Old try/finally:  finally { close() throws Y }  →  X is LOST, only Y is seen
 try-with-resources:                             →  X kept, Y in X.getSuppressed()`,
  },
  mistakes: [
    { mistake: 'Using a class that does not implement AutoCloseable as a resource.', fix: 'Compile error ("incompatible types: try-with-resources not applicable to variable type"). Implement AutoCloseable or Closeable.' },
    { mistake: 'Java 9 form with a variable that is reassigned: R r = a; r = b; try (r) { }.', fix: 'Compile error: the variable must be final or effectively final. Do not reassign it, or declare it inside the parentheses.' },
    { mistake: 'Expecting the resource to still be open inside catch or finally.', fix: 'Resources are closed before catch and finally run. Do any recovery that needs the resource inside the try block.' },
    { mistake: 'Calling close() manually inside the try block.', fix: 'Not needed; it will be closed again automatically. Closeable implementations should tolerate this, but it is noise.' },
    { mistake: 'Ignoring suppressed exceptions when logging.', fix: 'Log the whole exception (logger.error("msg", e)); stack traces print suppressed exceptions too. Or inspect e.getSuppressed().' },
    { mistake: 'Nesting constructors in one resource: try (BufferedReader br = new BufferedReader(new FileReader(f))). Only br is a resource; if the BufferedReader constructor failed, the FileReader would never be closed.', fix: 'Declare each resource separately when it matters: try (FileReader fr = new FileReader(f); BufferedReader br = new BufferedReader(fr)). Then the FileReader is closed even if the second constructor fails.' },
  ],
  realTimeUsage: [
    'Plain JDBC and DAO code: try (Connection con = dataSource.getConnection(); PreparedStatement ps = con.prepareStatement(sql); ResultSet rs = ps.executeQuery()). With a pool like HikariCP (Spring Boot\'s default), con.close() returns the connection to the pool instead of disconnecting.',
    'Spring\'s JdbcTemplate does this closing for you internally, which is one reason teams use it instead of raw JDBC.',
    'File processing: try (Stream<String> lines = Files.lines(path)) for large CSV/log files. Files.lines keeps the file open until the stream is closed.',
    'HTTP and I/O: try (InputStream in = connection.getInputStream()), and AWS SDK clients such as S3Client implement AutoCloseable (SdkAutoCloseable).',
    'Locks and timers: teams wrap ReentrantLock or Micrometer timer samples in small AutoCloseable helpers so unlock/stop always happens.',
  ],
  interview: [
    {
      q: 'What is try-with-resources and what problem does it solve?',
      a: 'It is a try statement that declares resources (objects implementing AutoCloseable) in parentheses. Java closes them automatically when the block ends, in reverse order, whether it ends normally or with an exception. It replaces the verbose and error-prone try/finally/null-check/nested-try pattern, prevents resource leaks such as exhausted connection pools, and preserves the original exception by adding close failures as suppressed exceptions.',
      followUps: ['In what order are resources closed?', 'Do catch and finally run before or after close?'],
    },
    {
      q: 'What are suppressed exceptions?',
      a: 'If the try body throws exception X and then a resource\'s close() throws Y, Java calls X.addSuppressed(Y) and propagates X. Y is not lost: X.getSuppressed() returns it and printStackTrace() shows it under "Suppressed:". With the old try/finally pattern, an exception thrown in finally replaced X completely, hiding the real cause. If the body succeeds and only close() throws, that close exception simply propagates.',
      followUps: ['Can you add suppressed exceptions manually?', 'What happens if two resources both fail on close?'],
    },
    {
      q: 'What is the difference between AutoCloseable and Closeable?',
      a: 'AutoCloseable (java.lang, Java 7) has close() throws Exception and is the interface try-with-resources needs. Closeable (java.io, older) extends AutoCloseable, narrows close() to throws IOException, and its contract says close() must be idempotent (calling it twice has no extra effect). AutoCloseable only recommends idempotence. Use Closeable for I/O-style resources; AutoCloseable for anything else.',
      followUps: ['Why was AutoCloseable added instead of reusing Closeable?', 'Can a lambda be used as an AutoCloseable?'],
    },
    {
      q: 'What changed for try-with-resources in Java 9?',
      a: 'Java 9 lets you use an existing variable directly, try (con), as long as it is final or effectively final. Before Java 9 you had to declare a new variable inside the parentheses, often writing try (Connection c = con). If the variable is reassigned anywhere, the compiler reports "variable used as a try-with-resources resource neither final nor effectively final".',
      followUps: ['What does effectively final mean?', 'Is the resource still closed at the end if it was created before the try?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which interface must a class implement to be used in try-with-resources?',
      options: ['Serializable', 'AutoCloseable', 'Runnable', 'Iterable'], answer: 1,
      explanation: 'java.lang.AutoCloseable (or its subinterface java.io.Closeable).',
      whyWrong: ['Serializable is about converting objects to bytes.', '', 'Runnable is for threads.', 'Iterable is for for-each loops.'],
    },
    {
      difficulty: 'BASIC', question: 'In which order are multiple resources closed?',
      options: ['Reverse order of declaration', 'Order of declaration', 'Random order', 'Only the first one is closed'], answer: 0,
      explanation: 'Last opened, first closed, like a stack. This matters when later resources depend on earlier ones.',
      whyWrong: ['', 'That would close a Connection before its Statement.', 'The order is well defined.', 'All non-null resources are closed.'],
    },
    {
      difficulty: 'BASIC', question: 'Which Java version introduced try-with-resources?',
      options: ['Java 5', 'Java 8', 'Java 7', 'Java 11'], answer: 2,
      explanation: 'Java 7 (Project Coin) added try-with-resources and multi-catch. Java 9 added effectively final resources.',
      whyWrong: ['Java 5 added generics and enhanced for-loops.', 'Java 8 added lambdas and streams.', '', 'It existed long before Java 11.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'R prints "open<name> " in its constructor and "close<name> " in close(). What is printed?',
      code: `try (R a = new R("A"); R b = new R("B")) {
    System.out.print("body ");
}`,
      options: ['openA openB body closeA closeB', 'openA body closeA openB closeB', 'openA openB closeB closeA body', 'openA openB body closeB closeA'], answer: 3,
      explanation: 'Resources open left to right, the body runs, then they close in reverse order.',
      whyWrong: ['Closing is in reverse order, not declaration order.', 'Both are opened before the body.', 'Closing happens after the body.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this (Java 17)?',
      code: `R r = new R("A");
r = new R("B");
try (r) {
    System.out.print("body ");
}`,
      options: ['Prints openA openB body closeB', 'Compilation error: r is neither final nor effectively final', 'Prints openA openB body closeA closeB', 'Runtime exception'], answer: 1,
      explanation: 'The Java 9 form requires the variable to be final or effectively final. r is reassigned, so javac reports an error.',
      whyWrong: ['It does not compile.', '', 'It does not compile, and only one variable would be a resource anyway.', 'The problem is found at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `try (R a = new R("A")) {
    throw new IllegalStateException("x");
} catch (IllegalStateException e) {
    System.out.print("catch ");
} finally {
    System.out.print("finally");
}`,
      options: ['openA closeA catch finally', 'openA catch closeA finally', 'openA catch finally closeA', 'openA catch finally'], answer: 0,
      explanation: 'Resources are closed first, then catch, then finally.',
      whyWrong: ['', 'The resource is closed before the catch block runs.', 'close happens before catch and finally.', 'close() is always called.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Bad.close() throws new Exception("close"). What is printed?',
      code: `try (Bad b = new Bad()) {
    throw new RuntimeException("body");
} catch (Exception e) {
    System.out.println(e.getMessage() + " "
        + e.getSuppressed().length);
}`,
      options: ['close 0', 'close 1', 'body 1', 'body 0'], answer: 2,
      explanation: 'The body exception propagates. The close exception is attached to it as one suppressed exception.',
      whyWrong: ['That is what an old try/finally would do (masking).', 'The close exception does not replace the body exception.', '', 'The close exception is kept, so length is 1.'],
    },
    {
      difficulty: 'ADVANCED', question: 'fail() throws IllegalStateException("no B"). What is printed?',
      code: `try (R a = new R("A"); R b = fail()) {
    System.out.print("body ");
} catch (IllegalStateException e) {
    System.out.print("caught " + e.getMessage());
}`,
      options: ['openA caught no B', 'openA closeA caught no B', 'openA body closeA caught no B', 'caught no B'], answer: 1,
      explanation: 'A was opened successfully, so it is closed even though initialising b failed. The body never runs.',
      whyWrong: ['A is already open, so Java closes it.', '', 'The body is skipped because b could not be created.', 'A\'s constructor ran before fail().'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is the old try/finally close pattern risky? What does this print?',
      code: `try {
    try {
        throw new RuntimeException("body");
    } finally {
        throw new RuntimeException("close");
    }
} catch (RuntimeException e) {
    System.out.println(e.getMessage() + " "
        + e.getSuppressed().length);
}`,
      options: ['body 1', 'body 0', 'close 1', 'close 0'], answer: 3,
      explanation: 'An exception thrown in finally replaces the original one completely. "body" is lost and nothing is suppressed. try-with-resources fixes this.',
      whyWrong: ['Plain finally does not use addSuppressed.', 'The finally exception wins.', 'Nothing is attached as suppressed.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `try (R r = null) {
    System.out.print("body ");
}
System.out.print("end");`,
      options: ['NullPointerException', 'body end', 'Compilation error', 'body closenull end'], answer: 1,
      explanation: 'The language specification says close() is only called on non-null resources, so a null resource is allowed and skipped.',
      whyWrong: ['Java checks for null before calling close().', '', 'A null resource is legal.', 'close() is not called on null.'],
    },
  ],
  keyDefinitions: [
    { term: 'try-with-resources', meaning: 'try (resources) { } — closes each resource automatically when the block ends.' },
    { term: 'AutoCloseable', meaning: 'java.lang interface with close() throws Exception; required for resources.' },
    { term: 'Closeable', meaning: 'java.io subinterface; close() throws IOException and should be idempotent.' },
    { term: 'Suppressed exception', meaning: 'An exception from close() attached to the main exception with addSuppressed(); read with getSuppressed().' },
    { term: 'Effectively final', meaning: 'A variable never reassigned after initialisation; usable directly as a resource in Java 9+.' },
  ],
  importantNotes: [
    'Resources open left to right and close right to left.',
    'catch and finally of the same try run after the resources are closed.',
    'Body exception wins; close exceptions become suppressed.',
    'If a later resource fails to initialise, the earlier ones are still closed.',
    'Null resources are skipped, no NullPointerException.',
    'Java 9: try (existingVar) works only for final / effectively final variables.',
  ],
  quickRevision: [
    'try (A a = ...; B b = ...) { } → close b, then a.',
    'e.getSuppressed() → close() failures that happened while e was in flight.',
    'JDBC: Connection, PreparedStatement, ResultSet all in try-with-resources; pooled close() returns to pool.',
    'Old finally-close can hide the real exception; try-with-resources never does.',
  ],
}
