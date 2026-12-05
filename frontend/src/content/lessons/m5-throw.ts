import type { Lesson } from '../types'

export const throwKeyword: Lesson = {
  slug: 'm5-throw',
  javaVersion: 'Java 17+',
  readMinutes: 18,
  kidExplanation:
    'Imagine a football referee. When a player breaks a rule, the referee does not wait and hope it gets better: he blows the whistle and holds up a red card. The game stops right there. The throw keyword is the referee\'s red card. When your code sees something wrong, like a negative age, it "throws" a red card (an exception object) and stops that action immediately, so somebody responsible can deal with it.',
  simplerExplanation:
    'Until now, exceptions happened TO you: Java threw them when you divided by zero. With throw, YOU raise the alarm yourself. You create an exception object with a message and throw it: throw new IllegalArgumentException("Age cannot be negative"). Another example: a vending machine. If you push a torn note into it, the machine does not try to give you a snack. It immediately pushes the note back out with a beep. That beep and returned note is the machine "throwing" an error back to you.',
  definition:
    'The throw statement explicitly throws one exception object: throw expression; where the expression evaluates to an instance of Throwable (usually created with new). Execution of the current method stops at that point and the exception propagates to the nearest matching catch. Any statement directly after throw in the same block is unreachable, which is a compile error. If the thrown object is a checked exception, the method must either catch it or declare it with throws.',
  why: [
    'To validate input early ("fail fast") so bad data never travels deep into the system: negative amounts, null ids, empty names.',
    'To signal a business rule violation clearly, e.g. throw new InsufficientBalanceException(...), instead of returning magic values like -1 or null.',
    'To convert (wrap) a low-level exception into one that fits your layer, with the original kept as the cause.',
    'To rethrow an exception after doing some local work, such as logging or rolling back, so the caller still knows it failed.',
    'An exception carries a message, a type and a stack trace, which is much more information than a boolean or error code.',
  ],
  realWorld: {
    title: 'An airport security check',
    text: 'The security officer checks every bag. If she finds a forbidden item, she does not let the bag "continue with a warning". She stops the process and calls the supervisor. Validating method arguments with throw works the same way: setAge(-5) is stopped at the gate with throw new IllegalArgumentException("Age must be 0-150"), and the problem goes up to whoever called the method.',
  },
  internal: [
    'throw new X("msg") does two things: new X("msg") creates a normal object on the heap (its constructor captures the current stack trace via fillInStackTrace()), and then the athrow bytecode instruction throws it.',
    'The stack trace is recorded where the exception object is CREATED, not where it is thrown. Usually these are the same line.',
    'After athrow, the JVM searches the current method\'s exception table for a matching handler. If there is none, it pops the frame and continues in the caller (stack unwinding).',
    'The compiler treats throw like return: control can never reach the next statement, so code directly after it is an "unreachable statement" compile error.',
    'The compiler checks the STATIC type of the thrown expression. If it is a checked exception (Exception or a subclass, other than RuntimeException and its subclasses), the method must catch it or list it in throws.',
    'throw null; compiles (null fits any reference type) but at runtime the JVM throws a NullPointerException instead.',
    'Precise rethrow (Java 7+): in catch (Exception e) { throw e; }, if e is effectively final, the compiler knows e can only be one of the checked exceptions the try body actually throws, so the method only needs to declare those.',
  ],
  syntax: {
    code: `// 1. validate an argument (unchecked, no throws needed)
if (amount <= 0) {
    throw new IllegalArgumentException("Amount must be positive: " + amount);
}

// 2. null check in one line (Java 7+)
this.repo = Objects.requireNonNull(repo, "repo must not be null");

// 3. checked exception, so the method must declare it
void load(Path p) throws IOException {
    if (!Files.exists(p)) throw new FileNotFoundException(p.toString());
}

// 4. wrap and rethrow with the cause
catch (SQLException e) {
    throw new DataLoadException("Could not load customer " + id, e);
}`,
    note: 'throw takes ONE object (an instance). throws (with an s) goes in the method signature and lists CLASSES.',
  },
  example: {
    title: 'Validation, requireNonNull, a checked throw and wrapping',
    code: `import java.io.IOException;
import java.util.Objects;

public class ThrowDemo {
    static void setAge(int age) {
        if (age < 0 || age > 150) {
            throw new IllegalArgumentException("Age must be 0-150, got " + age);
        }
        System.out.println("Age set to " + age);
    }

    static String greet(String name) {
        Objects.requireNonNull(name, "name must not be null");
        return "Hello, " + name;
    }

    static void loadConfig(String file) throws IOException {
        if (!file.endsWith(".yml")) {
            throw new IOException("Unsupported config file: " + file);
        }
        System.out.println("Loaded " + file);
    }

    static int parseId(String raw) {
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Invalid id: " + raw, e);
        }
    }

    public static void main(String[] args) {
        setAge(30);
        try {
            setAge(-5);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        try {
            System.out.println(greet("Ravi"));
            System.out.println(greet(null));
        } catch (NullPointerException e) {
            System.out.println("NPE: " + e.getMessage());
        }
        try {
            loadConfig("app.yml");
            loadConfig("app.txt");
        } catch (IOException e) {
            System.out.println("IO: " + e.getMessage());
        }
        try {
            parseId("12a");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage() + " (cause: "
                    + e.getCause().getClass().getSimpleName() + ")");
        }
    }
}`,
    output: `Age set to 30
Rejected: Age must be 0-150, got -5
Hello, Ravi
NPE: name must not be null
Loaded app.yml
IO: Unsupported config file: app.txt
Invalid id: 12a (cause: NumberFormatException)`,
    lineByLine: [
      { lines: '5-10', text: 'setAge validates its argument. Bad values never reach line 9.' },
      { lines: '7', text: 'throw creates an IllegalArgumentException with a helpful message and throws it. The method stops here.' },
      { lines: '12-15', text: 'greet uses Objects.requireNonNull, which throws NullPointerException with the given message when name is null.' },
      { lines: '17', text: 'loadConfig throws IOException, a CHECKED exception, so "throws IOException" is required in the signature.' },
      { lines: '19', text: 'throw of a checked exception. Without the throws clause on line 17 this would not compile.' },
      { lines: '24-30', text: 'parseId catches the low-level NumberFormatException and throws a more meaningful IllegalArgumentException.' },
      { lines: '28', text: 'Passing e as the second constructor argument keeps the original exception as the cause.' },
      { lines: '33', text: 'Valid age, so it prints "Age set to 30".' },
      { lines: '35-38', text: 'setAge(-5) throws. The catch prints the message we wrote on line 7.' },
      { lines: '40-41', text: 'The first greet works. The second throws NPE before "Hello" is built.' },
      { lines: '46-47', text: 'app.yml loads. app.txt triggers the throw on line 19.' },
      { lines: '52-55', text: 'The wrapper\'s message plus the class of its cause.' },
    ],
  },
  execution: [
    'setAge(30): the condition is false, so there is no throw. "Age set to 30" is printed.',
    'setAge(-5): the condition is true. A new IllegalArgumentException object is created with the message "Age must be 0-150, got -5" and thrown. Line 9 never runs.',
    'setAge has no catch, so the exception unwinds into main, where catch (IllegalArgumentException e) prints "Rejected: ...".',
    'greet("Ravi") returns "Hello, Ravi". greet(null): requireNonNull throws NullPointerException("name must not be null"), and main\'s catch prints it.',
    'loadConfig("app.yml") prints "Loaded app.yml". loadConfig("app.txt") throws IOException, which is caught in main.',
    'parseId("12a"): parseInt throws NumberFormatException. The catch on line 27 throws a NEW IllegalArgumentException carrying the original as its cause.',
    'main catches it and prints the wrapper\'s message and the cause\'s simple class name: "Invalid id: 12a (cause: NumberFormatException)".',
  ],
  diagram: {
    title: 'What happens at a throw statement',
    ascii: `   setAge(-5)
   ┌──────────────────────────────────────────────────────┐
   │ if (age < 0 ...)                     ✓ true          │
   │   throw new IllegalArgumentException("...")          │
   │        │      └── 1. object created on heap,         │
   │        │             stack trace captured here       │
   │        └───────── 2. athrow: stop this method        │
   │ System.out.println("Age set...")     ✗ never runs    │
   └────────────────────────┬─────────────────────────────┘
                            │ 3. no catch here, frame popped
                            ▼
   main()
   ┌──────────────────────────────────────────────────────┐
   │ catch (IllegalArgumentException e)   ✓ match          │
   │   print "Rejected: " + e.getMessage()                │
   └──────────────────────────────────────────────────────┘

   Wrapping:  NumberFormatException ──cause──▶ IllegalArgumentException
              (low-level, kept)                (meaningful, thrown)`,
  },
  mistakes: [
    {
      mistake: 'Writing throw without new: throw IllegalArgumentException;',
      fix: 'throw needs an object. Write throw new IllegalArgumentException("message");',
    },
    {
      mistake: 'Writing a statement directly after throw in the same block.',
      fix: 'It is an "unreachable statement" compile error. Remove it, or put the throw inside an if.',
    },
    {
      mistake: 'Throwing a checked exception (IOException, a custom extends Exception) without declaring it.',
      fix: 'Add throws IOException to the method signature, catch it locally, or use an unchecked exception if callers cannot recover.',
    },
    {
      mistake: 'Throwing generic types: throw new Exception("error") or throw new RuntimeException("error").',
      fix: 'Use a specific standard exception (IllegalArgumentException, IllegalStateException, UnsupportedOperationException) or a custom domain exception, with a message that includes the bad value.',
    },
    {
      mistake: 'Wrapping without the cause: catch (SQLException e) { throw new DataException("failed"); }',
      fix: 'Pass the cause: throw new DataException("failed", e). Otherwise the original stack trace is lost.',
    },
    {
      mistake: 'Using exceptions for normal control flow, e.g. throwing to exit a loop.',
      fix: 'Exceptions are for exceptional situations. Creating them is costly (the stack trace is captured), and they make the flow hard to follow. Use return, break or Optional.',
    },
  ],
  realTimeUsage: [
    'Spring service layer: userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User " + id + " not found")). A @RestControllerAdvice then maps it to HTTP 404.',
    'Spring itself uses Assert.notNull(repo, "Repository must not be null"), and constructors commonly use Objects.requireNonNull for injected dependencies.',
    'Domain rules in banking or e-commerce: if (balance.compareTo(amount) < 0) throw new InsufficientFundsException(accountId, amount), usually an unchecked custom exception so @Transactional rolls back by default.',
    'Spring\'s @Transactional rolls back automatically for unchecked exceptions (RuntimeException, Error) but NOT for checked ones unless you set rollbackFor, which is one reason domain exceptions usually extend RuntimeException.',
    'Spring\'s ResponseStatusException lets a controller throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid date range") directly.',
  ],
  interview: [
    {
      q: 'What is the purpose of the throw keyword? Give a real example.',
      a: 'throw explicitly raises an exception object. It is used to reject invalid input or signal a broken business rule as soon as it is detected. Example: if (amount <= 0) throw new IllegalArgumentException("Amount must be positive: " + amount);. In Spring services, repository.findById(id).orElseThrow(() -> new ResourceNotFoundException(...)) is the everyday version.',
      followUps: ['Can you throw any object?', 'What happens to the code after throw?'],
    },
    {
      q: 'What can be thrown with throw?',
      a: 'Only instances of Throwable or its subclasses (Exception, RuntimeException, Error and custom ones). You cannot throw a String or an int. throw null compiles but throws a NullPointerException at runtime. If the static type is a checked exception, the method must catch it or declare it in throws.',
      followUps: ['Why should you avoid throwing Error yourself?', 'What does throw null do?'],
    },
    {
      q: 'IllegalArgumentException vs IllegalStateException: when do you throw each?',
      a: 'IllegalArgumentException means the caller passed a bad argument (negative quantity, malformed email). IllegalStateException means the arguments may be fine but the object is not in the right state for the call (calling ship() on an order that is already cancelled, or reading from a closed reader). Both are unchecked. For null arguments the convention is NullPointerException, typically via Objects.requireNonNull.',
      followUps: ['When would you throw UnsupportedOperationException?', 'Should custom business exceptions be checked or unchecked?'],
    },
    {
      q: 'What is rethrowing, and what is "precise rethrow"?',
      a: 'Rethrowing means throwing a caught exception again, either as is (throw e;) or wrapped (throw new X("context", e)). Precise rethrow (Java 7+): if you catch a broad type like Exception but the catch parameter is effectively final and the try only throws, say, IOException, then throw e; only requires the method to declare throws IOException, not throws Exception.',
      followUps: ['What breaks precise rethrow?', 'Why keep the cause when wrapping?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What does the throw keyword do?',
      options: [
        'Declares the exceptions a method may throw',
        'Explicitly throws a single exception object',
        'Catches an exception',
        'Ignores an exception',
      ],
      answer: 1,
      explanation: 'throw raises one exception instance. Declaring exceptions is the job of throws.',
      whyWrong: ['That is throws, in the method signature.', '', 'That is catch.', 'Nothing in Java ignores exceptions automatically.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which statement is valid Java?',
      options: [
        'throw IllegalArgumentException;',
        'throw "Invalid age";',
        'throw new IllegalArgumentException("Invalid age");',
        'throws new IllegalArgumentException("Invalid age");',
      ],
      answer: 2,
      explanation: 'throw needs an object that is a Throwable, usually created with new.',
      whyWrong: ['A class name is not an object. new is missing.', 'A String is not a Throwable.', '', 'throws is only used in method signatures.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `static void check(int n) {
    if (n < 0) throw new IllegalArgumentException("negative: " + n);
    System.out.print("ok ");
}
// main:
try {
    check(5);
    check(-2);
    check(3);
} catch (IllegalArgumentException e) {
    System.out.print(e.getMessage());
}`,
      options: ['ok negative: -2', 'ok negative: -2 ok', 'ok ok ok', 'negative: -2'],
      answer: 0,
      explanation: 'check(5) prints "ok ". check(-2) throws, so check(3) is skipped and the catch prints the message.',
      whyWrong: ['', 'check(3) is skipped because the try is abandoned.', 'check(-2) throws.', 'check(5) printed "ok " first.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this is compiled?',
      code: `static void m() {
    throw new RuntimeException("stop");
    System.out.println("after");
}`,
      options: ['Prints after', 'Throws RuntimeException at runtime, never prints', 'Compiles with a warning', 'Compilation error: unreachable statement'],
      answer: 3,
      explanation: 'Control can never pass a throw, so the following statement is unreachable, which is a compile error.',
      whyWrong: ['It does not even compile.', 'It would, if it compiled, but it does not.', 'Unreachable code is an error, not a warning.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Why does this fail to compile?',
      code: `static void read() {
    throw new java.io.IOException("disk");
}`,
      options: [
        'IOException cannot be created with a message',
        'IOException is checked and must be caught or declared with throws',
        'throw cannot be used in a static method',
        'IOException must be imported, not fully qualified',
      ],
      answer: 1,
      explanation: 'javac: "unreported exception IOException; must be caught or declared to be thrown". Fix: static void read() throws IOException.',
      whyWrong: ['IOException(String) exists.', '', 'throw works in any method.', 'Fully qualified names are allowed.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `try {
    Objects.requireNonNull(null, "userId is required");
} catch (NullPointerException e) {
    System.out.println(e.getMessage());
}`,
      options: ['null', 'userId is required', 'java.lang.NullPointerException', 'Nothing. requireNonNull does not throw'],
      answer: 1,
      explanation: 'requireNonNull(obj, message) throws NullPointerException with the given message when obj is null.',
      whyWrong: ['The custom message is used.', '', 'getMessage() returns only the message, not the class name.', 'It throws when the argument is null.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `try {
    throw null;
} catch (NullPointerException e) {
    System.out.println("NPE");
}`,
      options: ['Compilation error: cannot throw null', 'Nothing is printed', 'NPE', 'Throws NullPointerException that is not caught'],
      answer: 2,
      explanation: 'throw null compiles. At runtime the JVM throws a NullPointerException, which the catch handles.',
      whyWrong: ['null is assignable to Throwable, so it compiles.', 'The catch runs and prints.', '', 'The NPE is thrown inside the try and caught.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Does this method compile?',
      code: `static void m() throws IOException {
    try {
        if (true) throw new IOException("x");
    } catch (Exception e) {
        throw e;
    }
}`,
      options: [
        'Yes. With precise rethrow, e can only be IOException or an unchecked exception',
        'No. It must declare throws Exception because e is an Exception',
        'No. You cannot rethrow a caught exception',
        'No. if (true) makes the code unreachable',
      ],
      answer: 0,
      explanation: 'Since Java 7, rethrowing an effectively final catch parameter only requires declaring the checked exceptions the try can actually throw.',
      whyWrong: ['', 'Precise rethrow removes that need.', 'Rethrowing is allowed.', 'if (true) is deliberately not treated as unreachable-making by the compiler.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A REST endpoint GET /users/{id} should return 404 when the user does not exist. What is the idiomatic Spring Boot approach?',
      options: [
        'Return null from the service and let Jackson serialise it',
        'Catch Exception in the controller and return 200 with an error string',
        'Call System.exit(404)',
        'In the service, throw a custom ResourceNotFoundException (e.g. via orElseThrow) and map it to 404 in a @RestControllerAdvice',
      ],
      answer: 3,
      explanation: 'Throw a meaningful unchecked exception where the problem is detected, and translate it to an HTTP status in one central place.',
      whyWrong: ['That gives an empty 200 response, which is misleading.', 'The status code would be wrong, and the error handling would be scattered.', 'That would kill the whole server.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'order.ship() is called on an order whose status is already CANCELLED. Which exception fits best?',
      options: ['IllegalArgumentException', 'NullPointerException', 'IllegalStateException', 'ArithmeticException'],
      answer: 2,
      explanation: 'No argument is wrong. The object is in the wrong state for this operation, which is exactly what IllegalStateException means.',
      whyWrong: ['ship() takes no argument, so nothing was passed incorrectly.', 'Nothing is null here.', '', 'This has nothing to do with arithmetic.'],
    },
  ],
  keyDefinitions: [
    { term: 'throw', meaning: 'Statement that explicitly throws one Throwable instance: throw new X("msg");' },
    { term: 'Fail fast', meaning: 'Detecting invalid input immediately and throwing, instead of continuing with bad data.' },
    { term: 'Objects.requireNonNull', meaning: 'JDK helper that throws NullPointerException (optionally with a message) if its argument is null, and otherwise returns the argument.' },
    { term: 'Exception wrapping (chaining)', meaning: 'Throwing a new exception with the original passed as its cause.' },
    { term: 'Precise rethrow', meaning: 'Java 7 rule: rethrowing an effectively final catch parameter only requires declaring the checked types the try can throw.' },
  ],
  importantNotes: [
    'throw takes exactly one Throwable object. Use new to create it.',
    'Statements directly after throw in the same block are a compile error (unreachable).',
    'Throwing a checked exception requires catch or throws. Unchecked exceptions need neither.',
    'The stack trace is captured when the exception object is created.',
    'Always include the bad value in the message, and pass the cause when wrapping.',
    'Prefer IllegalArgumentException, IllegalStateException, NullPointerException (requireNonNull) or a custom domain exception over a bare Exception.',
  ],
  quickRevision: [
    'throw new X("msg"); stops the method and starts the search for a catch.',
    'Validate early: if (bad) throw new IllegalArgumentException(...).',
    'Null check: Objects.requireNonNull(x, "x must not be null").',
    'Checked throw → the method needs throws (or a local catch).',
    'Wrap: throw new MyException("context", e).',
    'No code directly after throw.',
  ],
}
