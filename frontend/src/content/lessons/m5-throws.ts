import type { Lesson } from '../types'

export const throwsKeyword: Lesson = {
  slug: 'm5-throws',
  javaVersion: 'Java 17+',
  readMinutes: 18,
  kidExplanation:
    'When you buy a new toy, the box has a warning label: "Contains small parts. Not for children under 3." The toy does not do anything bad by itself, but the label warns whoever picks it up so they can be careful. throws is that warning label on a method. void readFile() throws IOException means: "Careful! This method might go wrong with a file problem. Whoever uses me must be ready for it."',
  simplerExplanation:
    'throws is a sentence written on the method\'s name tag that says "I might fail in this way, and I am NOT going to handle it myself. You, the caller, handle it." The caller then either deals with it (catch) or puts the same warning on its own name tag (throws) and passes the problem further up. Another example: in an office, a junior clerk who finds a problem he is not allowed to solve writes "escalate to manager" on the file. The manager either fixes it or escalates it to the director. throws is that "escalate" note, and the problem moves up the chain until someone handles it.',
  definition:
    'throws is a clause in a method or constructor declaration that lists the exception classes the method may pass to its caller instead of handling them: void read() throws IOException, SQLException. For checked exceptions it is mandatory: any checked exception that can escape the method must be declared, and every caller must catch it or declare it too. Unchecked exceptions (RuntimeException, Error and their subclasses) may be listed, but this only documents them and the compiler does not enforce anything.',
  why: [
    'To make the possible failures part of the method\'s contract, so callers know at compile time what can go wrong.',
    'To let the right layer handle the problem. A low-level file reader usually cannot decide what to do, while the caller (UI, service, controller) can.',
    'The compiler forces callers to deal with checked exceptions, so they cannot be forgotten.',
    'It enables propagation: an exception can travel through several methods up the call stack to one central handler.',
  ],
  realWorld: {
    title: 'A courier delivery chain',
    text: 'A parcel goes from the warehouse worker to the local hub, then to the delivery driver. If the address is wrong, the worker cannot fix it, so he marks it "return to sender: address problem" and passes it back up the chain. Each person who is not able to fix it passes it on (throws). Finally, customer service (the catch block) calls the sender to fix the address. throws is the label that says "this may come back with an address problem".',
  },
  internal: [
    'The throws clause is stored in the .class file as the method\'s "Exceptions" attribute. At runtime the JVM does not check it. The checked-exception rule is enforced only by the compiler (javac).',
    'Compile-time rule: for every call to a method that declares a checked exception E, the caller must either surround the call with a catch for E (or a supertype) or declare E (or a supertype) in its own throws clause. Otherwise: "unreported exception E; must be caught or declared to be thrown".',
    'At runtime, propagation happens through stack unwinding. When a method has no matching handler, its frame is popped and the exception is re-dispatched in the caller, repeating until a handler is found or the thread\'s stack is empty.',
    'If it reaches the top of main (or of a thread\'s run method), the thread\'s uncaught-exception handler runs. The default prints "Exception in thread "main" ..." with the stack trace to stderr. If no other non-daemon threads are running, the java launcher then exits with status 1.',
    'Overriding rule: an overriding method may declare the same checked exceptions, narrower ones (subclasses), fewer, or none, but never new or broader checked exceptions. Unchecked exceptions are unrestricted. This keeps code that calls through the parent type safe.',
    'The compiler uses the STATIC (declared) type to decide which exceptions to check. Calling load() through a Parent reference requires handling Parent.load()\'s throws clause, even if the actual object is a Child that declares none.',
  ],
  syntax: {
    code: `// one or more exception classes, comma separated
public String read(Path p) throws IOException { ... }
public void save(Order o) throws IOException, SQLException { ... }

// constructors can declare throws too
public ConfigLoader(Path p) throws IOException { ... }

// unchecked: allowed, but only documentation
public int parse(String s) throws NumberFormatException { ... }

// main may declare throws, and the JVM then handles any escaping exception
public static void main(String[] args) throws Exception { ... }

/*  throw  vs  throws
    ─────────────────────────────────────────────────────────
    throw                        | throws
    statement inside a body      | clause in the method signature
    followed by ONE object       | followed by one or more CLASSES
    throw new IOException("x");  | void m() throws IOException
    actually raises the error    | declares that it may escape
*/`,
    note: 'throws goes after the parameter list and before the method body. It lists classes, not objects.',
  },
  example: {
    title: 'A checked exception propagating up the call stack',
    code: `import java.io.IOException;

public class ThrowsDemo {
    static String readFile(String name) throws IOException {
        System.out.println("  readFile('" + name + "')");
        if (name.isBlank()) {
            throw new IOException("File name is blank");
        }
        return "contents of " + name;
    }

    static String loadReport(String name) throws IOException {
        System.out.println(" loadReport start");
        String data = readFile(name);
        System.out.println(" loadReport end");
        return data;
    }

    public static void main(String[] args) {
        try {
            System.out.println(loadReport("sales.txt"));
            System.out.println(loadReport(" "));
            System.out.println("not reached");
        } catch (IOException e) {
            System.out.println("main caught: " + e.getMessage());
            for (StackTraceElement frame : e.getStackTrace()) {
                System.out.println("   at " + frame.getMethodName());
            }
        }
    }
}`,
    output: ` loadReport start
  readFile('sales.txt')
 loadReport end
contents of sales.txt
 loadReport start
  readFile(' ')
main caught: File name is blank
   at readFile
   at loadReport
   at main`,
    lineByLine: [
      { lines: '4', text: 'readFile declares throws IOException. It may pass this checked exception to its caller.' },
      { lines: '6-8', text: 'For a blank name, it throws the IOException. There is no catch here, so it leaves the method.' },
      { lines: '12', text: 'loadReport calls readFile but does not want to handle the problem, so it also declares throws IOException. Remove this and the code does not compile.' },
      { lines: '14', text: 'If readFile throws, loadReport stops here and line 15 is skipped. The exception passes straight through.' },
      { lines: '19', text: 'main does NOT declare throws, so it must catch IOException itself.' },
      { lines: '21', text: 'First call succeeds and prints the contents.' },
      { lines: '22', text: 'Second call with " " (blank) fails deep inside readFile.' },
      { lines: '23', text: 'Skipped. The exception jumped to the catch.' },
      { lines: '24-25', text: 'The single handler at the top of the chain. It prints the original message.' },
      { lines: '26-28', text: 'getStackTrace() lists the frames the exception passed through, innermost first: readFile, loadReport, main.' },
    ],
  },
  execution: [
    'main calls loadReport("sales.txt"), which prints " loadReport start" and calls readFile("sales.txt").',
    'readFile prints its line. The name is not blank, so it returns "contents of sales.txt". loadReport prints " loadReport end" and returns the data. main prints it.',
    'main calls loadReport(" "). It prints " loadReport start" and calls readFile(" ").',
    'readFile prints "  readFile(\' \')". " ".isBlank() is true, so it throws new IOException("File name is blank").',
    'readFile has no catch, so its frame is popped. In loadReport, line 14 has no catch either, so line 15 is skipped and that frame is popped too.',
    'In main, the call on line 22 is inside a try with catch (IOException e). It matches, so "not reached" is skipped.',
    'The catch prints the message, then walks the stack trace captured when the exception was created: readFile → loadReport → main.',
  ],
  diagram: {
    title: 'Propagation: the exception climbs the call stack',
    ascii: `   CALL STACK (top = current method)

   ┌──────────────────────────┐
   │ readFile()               │  throw new IOException(...)   ✗ no catch
   │   throws IOException     │  ── frame popped ──┐
   ├──────────────────────────┤                    ▼
   │ loadReport()             │  readFile(name);   ✗ no catch
   │   throws IOException     │  ── frame popped ──┐
   ├──────────────────────────┤                    ▼
   │ main()                   │  try { loadReport } catch (IOException e) ✓
   └──────────────────────────┘

   Each method WITHOUT a catch must declare "throws IOException"
   (it is checked) or the compiler refuses to compile it.

   Overriding rule for checked exceptions:
     Parent:  void load() throws IOException
     Child:   void load()                              ✓ none
              void load() throws FileNotFoundException ✓ narrower
              void load() throws IOException           ✓ same
              void load() throws Exception             ✗ broader
              void load() throws SQLException          ✗ new checked`,
  },
  mistakes: [
    {
      mistake: 'Confusing throw and throws: void m() throw IOException or throws new IOException().',
      fix: 'throws goes in the signature with class names. throw goes in the body with an object.',
    },
    {
      mistake: 'Calling a method that throws a checked exception without catching or declaring it.',
      fix: 'Compile error "unreported exception". Either wrap the call in try/catch or add throws to your method.',
    },
    {
      mistake: 'Adding throws Exception to every method "to make the errors go away".',
      fix: 'It forces every caller to handle a vague Exception and hides what can really fail. Declare the specific exceptions, or translate them into a meaningful unchecked exception at your layer boundary.',
    },
    {
      mistake: 'An overriding method declaring a broader or new checked exception (parent throws IOException, child throws Exception).',
      fix: 'Not allowed: "overridden method does not throw Exception". The child may throw the same, narrower or fewer checked exceptions. Wrap anything else in an unchecked exception.',
    },
    {
      mistake: 'Believing throws handles the exception.',
      fix: 'throws only passes responsibility to the caller. Somewhere up the chain, a catch (or the JVM\'s default handler) still has to deal with it.',
    },
    {
      mistake: 'Thinking listing an unchecked exception in throws forces callers to catch it.',
      fix: 'It does not. throws IllegalArgumentException is just documentation. Document it with @throws in Javadoc as well.',
    },
  ],
  realTimeUsage: [
    'JDK I/O APIs declare checked exceptions: Files.readString(Path) throws IOException, and JDBC methods such as Connection.prepareStatement throw SQLException.',
    'Spring\'s JdbcTemplate, Spring Data JPA repositories and RestTemplate do NOT declare checked exceptions. They translate SQLException and similar into unchecked DataAccessException or RestClientException, so service methods stay free of throws clauses.',
    'Service methods often declare no throws at all and throw unchecked domain exceptions (ResourceNotFoundException). Those propagate through the controller to a @RestControllerAdvice @ExceptionHandler.',
    'Spring Security filter methods (doFilter / doFilterInternal) declare throws IOException, ServletException because the Servlet API requires it.',
    'In tests, JUnit 5 test methods commonly declare throws Exception, so checked exceptions from the code under test simply fail the test with a full stack trace.',
  ],
  interview: [
    {
      q: 'What is the difference between throw and throws?',
      a: 'throw is a statement inside a method body that actually raises one exception object: throw new IOException("x");. throws is a clause in the method signature that declares which exception classes may escape the method: void read() throws IOException, SQLException. throw is followed by an instance, throws by one or more class names. throws is mandatory for checked exceptions that escape, and optional (documentation only) for unchecked ones.',
      followUps: ['Can a method declare throws without ever throwing?', 'Can a constructor have a throws clause?'],
    },
    {
      q: 'What are the rules for throws when overriding a method?',
      a: 'The overriding method may declare the same checked exceptions, subclasses of them, fewer of them, or none. It may not add new checked exceptions or broader ones (e.g. Exception when the parent declares IOException). Unchecked exceptions can be added freely. The reason is substitutability: code calling through the parent type only handles the parent\'s declared exceptions, and a child must not surprise it.',
      followUps: ['If the parent method declares no exceptions, can the child throw IOException?', 'Do the same rules apply when implementing an interface method?'],
    },
    {
      q: 'What happens if main() declares throws Exception and an exception escapes?',
      a: 'It compiles. At runtime the exception leaves main, the main thread\'s default uncaught-exception handler prints "Exception in thread "main"" with the stack trace to stderr, and the thread dies. If no other non-daemon threads are running, the JVM exits with status 1. This is fine for small programs and demos, but real applications should handle or log exceptions deliberately.',
      followUps: ['How can you install a custom uncaught-exception handler?', 'Does finally still run when the exception escapes main?'],
    },
    {
      q: 'Why do Spring Data repositories not declare throws SQLException?',
      a: 'Spring translates checked, vendor-specific persistence exceptions into its unchecked DataAccessException hierarchy (DuplicateKeyException, DataIntegrityViolationException, and others). That keeps throws clauses out of every service method, gives database-independent exception types, and works with @Transactional, which rolls back on unchecked exceptions by default. Callers can still catch a specific DataAccessException where they can recover.',
      followUps: ['What does @Repository have to do with exception translation?', 'Checked vs unchecked: which would you use for a custom business exception?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Where is the throws keyword written?',
      options: ['Inside a catch block', 'In the method signature, after the parameter list', 'Inside the try block', 'Before the class name'],
      answer: 1,
      explanation: 'Example: public String read(Path p) throws IOException { ... }',
      whyWrong: ['Inside a body you would use throw, not throws.', '', 'try blocks do not use throws.', 'Classes cannot declare throws.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which keyword is followed by one or more exception CLASS names?',
      options: ['throw', 'catch', 'throws', 'finally'],
      answer: 2,
      explanation: 'throws lists classes (void m() throws IOException, SQLException). throw is followed by a single object.',
      whyWrong: ['throw takes one object, e.g. new IOException().', 'catch declares one parameter (or a multi-catch).', '', 'finally takes no exception at all.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Is this declaration valid?',
      code: `void save() throws IOException, SQLException { }`,
      options: ['Yes. throws can list several exceptions separated by commas', 'No. Only one exception can be declared', 'No. The method must actually throw both', 'Only if the method is static'],
      answer: 0,
      explanation: 'A throws clause may list any number of exception classes. The method does not have to actually throw them.',
      whyWrong: ['', 'Several are allowed.', 'The declaration is allowed even if the body never throws them.', 'Static has nothing to do with it.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `static void read() throws IOException { }

public static void main(String[] args) {
    read();
}`,
      options: ['Compiles and runs fine', 'Runtime IOException', 'Compiles with a warning', 'Compilation error: unreported exception IOException'],
      answer: 3,
      explanation: 'main calls a method declaring a checked exception and neither catches nor declares it. It does not matter that read() never actually throws.',
      whyWrong: ['The compiler enforces the checked exception.', 'It never reaches runtime.', 'It is an error, not a warning.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this is compiled?',
      code: `class Parent {
    void load() throws IOException { }
}
class Child extends Parent {
    @Override
    void load() throws Exception { }
}`,
      options: ['Compiles fine', 'Compilation error: the overriding method cannot throw a broader checked exception', 'Compiles, but Child.load() is never called', 'Runtime error when load() is called'],
      answer: 1,
      explanation: 'Exception is broader than IOException. javac: "load() in Child cannot override load() in Parent; overridden method does not throw Exception".',
      whyWrong: ['Broader checked exceptions are rejected.', '', 'It does not compile.', 'The check happens at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Parent declares void load() throws IOException. Which overriding declaration does NOT compile?',
      options: ['void load()', 'void load() throws FileNotFoundException', 'void load() throws RuntimeException', 'void load() throws java.sql.SQLException'],
      answer: 3,
      explanation: 'SQLException is a new checked exception not covered by IOException. Fewer, narrower or unchecked exceptions are all allowed.',
      whyWrong: ['Declaring no exceptions is allowed.', 'FileNotFoundException is a subclass of IOException, so it is narrower.', 'Unchecked exceptions are unrestricted.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `static void c() { System.out.print("c "); throw new IllegalStateException("x"); }
static void b() { System.out.print("b "); c(); System.out.print("b-end "); }
static void a() {
    try { b(); }
    catch (IllegalStateException e) { System.out.print("a-caught "); }
    System.out.print("a-end");
}
// main:
a();`,
      options: ['b c a-caught a-end', 'b c b-end a-caught a-end', 'b c a-caught', 'Compilation error: b() and c() must declare throws'],
      answer: 0,
      explanation: 'The exception from c() propagates through b() (skipping "b-end ") to a(), which catches it and continues. Unchecked exceptions need no throws clause.',
      whyWrong: ['', '"b-end " is skipped because b() is abandoned.', 'a() continues after its catch, so "a-end" prints.', 'IllegalStateException is unchecked.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Which line fails to compile?',
      code: `interface Loader { String load() throws Exception; }
class FileLoader implements Loader {
    public String load() { return "data"; }
}
// inside main(String[] args), which has no throws:
FileLoader f = new FileLoader();
System.out.println(f.load());   // line A
Loader l = f;
System.out.println(l.load());   // line B`,
      options: ['Line A only', 'Neither line', 'Line B only', 'Both lines'],
      answer: 2,
      explanation: 'The compiler checks exceptions by the static type. FileLoader.load() declares nothing, so line A is fine. Loader.load() declares Exception, so line B must catch or declare it.',
      whyWrong: ['FileLoader.load() declares no checked exceptions.', 'Line B calls through the interface type.', '', 'Line A is fine.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about throws with UNCHECKED exceptions is true?',
      options: [
        'It is a compile error to list an unchecked exception in throws',
        'Callers are forced to catch it',
        'It overrides the exception type at runtime',
        'It is allowed, but it is only documentation. The compiler does not force callers to handle it',
      ],
      answer: 3,
      explanation: 'void parse() throws NumberFormatException compiles, but callers need not catch it. Use Javadoc @throws to document it.',
      whyWrong: ['Listing unchecked exceptions is legal.', 'Only checked exceptions are enforced.', 'throws has no runtime effect.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'public static void main(String[] args) throws Exception { throw new Exception("boom"); } What happens when it runs?',
      options: [
        'Compilation error: main cannot declare throws',
        'The exception is silently ignored and the program exits with status 0',
        'The default handler prints "Exception in thread "main" java.lang.Exception: boom" with the stack trace, and the JVM exits with status 1',
        'The JVM retries main()',
      ],
      answer: 2,
      explanation: 'main may declare throws. The escaping exception goes to the default uncaught-exception handler, which prints to stderr, and the launcher exits with a non-zero status (1).',
      whyWrong: ['main can declare any exceptions.', 'It is printed, and the exit status is 1.', '', 'There are no automatic retries.'],
    },
  ],
  keyDefinitions: [
    { term: 'throws clause', meaning: 'Part of a method or constructor signature listing exception classes that may escape it.' },
    { term: 'Propagation', meaning: 'An unhandled exception moving from a method to its caller, frame by frame, until a matching catch is found.' },
    { term: 'Stack unwinding', meaning: 'Popping method frames off the call stack while searching for a handler.' },
    { term: 'Handle-or-declare rule', meaning: 'Compiler rule for checked exceptions: catch them, or declare them with throws.' },
    { term: 'Default uncaught-exception handler', meaning: 'JVM handler that prints the stack trace when an exception escapes a thread\'s top method.' },
  ],
  importantNotes: [
    'throws = declaration in the signature (classes). throw = action in the body (one object).',
    'Checked exceptions that can escape must be declared. Unchecked ones may be declared as documentation only.',
    'throws does not handle anything. It passes responsibility to the caller.',
    'Overriding: same, narrower, fewer or no checked exceptions. Never broader or new ones.',
    'The compiler checks exceptions by the static type of the reference used for the call.',
    'main() throws Exception is legal. An escaping exception prints a stack trace and the exit status is 1.',
  ],
  quickRevision: [
    'void m() throws A, B means "I may pass A or B to you".',
    'Caller: catch it OR declare it (checked exceptions).',
    'Propagation: the method without a catch is popped, and the caller gets the exception.',
    'throw vs throws: object vs classes, body vs signature.',
    'Override: a child can never throw broader checked exceptions.',
    'Spring prefers unchecked exceptions, so service methods rarely need throws.',
  ],
}
