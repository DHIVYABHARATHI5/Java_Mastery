import type { Lesson } from '../types'

export const customExceptions: Lesson = {
  slug: 'm5-custom-exceptions',
  javaVersion: '17+',
  readMinutes: 20,
  kidExplanation:
    'Imagine a school with a first-aid box. It has general labels like "Hurt" or "Sick". But the school nurse wants to know exactly what happened: "Scraped knee on the playground" or "Allergic to peanuts". So she makes her own labels. A custom exception is your own label for a problem. Instead of saying "something went wrong", your program says "InsufficientFundsException: you tried to take out 800 but only have 300". Everyone instantly knows what went wrong.',
  simplerExplanation:
    'A custom exception is a problem with a name you choose. Example 1: at a toy shop, the shopkeeper does not just say "No". He says "Sorry, OUT_OF_STOCK" or "Sorry, TOO_YOUNG_FOR_THIS_TOY". Different names for different problems, so you know what to do next. Example 2: a traffic signal does not have one light that means "stop for any reason". It has separate signs: "Road closed", "School zone", "Diversion ahead". Custom exceptions are those specific signs for your program.',
  definition:
    'A custom (user-defined) exception is a class you write that extends Exception (making it checked) or RuntimeException (making it unchecked). It gives a business problem a clear name, carries a message and optionally a cause and extra fields such as an error code, and is thrown with the throw keyword like any built-in exception.',
  why: [
    'Meaningful names: InsufficientFundsException tells the reader far more than a generic Exception or IllegalStateException.',
    'Targeted handling: callers can catch exactly the problem they know how to handle, and let the others pass.',
    'Extra data: you can add fields (errorCode, shortfall, orderId) that the handler uses to build a proper response.',
    'Layer boundaries: a service can wrap a low-level SQLException in a domain exception, keeping the cause for debugging.',
    'HTTP mapping: in Spring Boot, each custom exception maps cleanly to a status code (ResourceNotFoundException → 404).',
  ],
  realWorld: {
    title: 'ATM withdrawal slip',
    text: 'When an ATM refuses money, it does not just beep. It prints a reason code: "Insufficient funds", "Daily limit exceeded", "Card blocked". The bank defined those reasons itself, and each one leads to a different next step (deposit money, wait until tomorrow, call the bank). Custom exceptions are exactly these bank-defined reason codes inside your program.',
  },
  internal: [
    'A custom exception is a normal Java class. Because it extends Throwable (through Exception), the JVM allows it after the throw keyword and in catch clauses.',
    'Checked or unchecked is decided only by the parent class: anything under RuntimeException is unchecked; anything else under Exception is checked. The compiler enforces the "catch or declare" rule only for checked ones.',
    'When you call new MyException("msg"), the Throwable constructor runs and calls fillInStackTrace(). This records the current call stack inside the object, which is why creating exceptions has a cost.',
    'super(message) stores the text in Throwable\'s detailMessage field; getMessage() returns it. If you never pass it to super, getMessage() returns null.',
    'super(message, cause) stores the original exception in the cause field. getCause() returns it, and printStackTrace() prints a "Caused by:" section for every link in the chain.',
    'Throwable implements Serializable, so every exception is serializable. Declaring private static final long serialVersionUID keeps the serialized form stable and silences the -Xlint:serial warning.',
  ],
  syntax: {
    code: `// Checked: caller MUST catch or declare it
public class InsufficientFundsException extends Exception {
    private static final long serialVersionUID = 1L;

    public InsufficientFundsException(String message) {
        super(message);
    }

    public InsufficientFundsException(String message, Throwable cause) {
        super(message, cause);              // exception chaining
    }
}

// Unchecked: no throws clause needed (the usual choice in Spring Boot)
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String resource, Object id) {
        super(resource + " not found with id " + id);
    }
}

// Throwing
throw new ResourceNotFoundException("Employee", 42);`,
    note: 'Name it ...Exception. Extend Exception for recoverable conditions the caller must deal with; extend RuntimeException for programming errors or business errors handled centrally. Always offer a (message, cause) constructor.',
  },
  example: {
    title: 'Banking: InsufficientFundsException with an error code and a chained cause',
    code: `class InsufficientFundsException extends Exception {
    private static final long serialVersionUID = 1L;
    private final String errorCode;
    private final double shortfall;

    public InsufficientFundsException(String message, double shortfall) {
        super(message);
        this.errorCode = "BANK-001";
        this.shortfall = shortfall;
    }

    public String getErrorCode() { return errorCode; }
    public double getShortfall() { return shortfall; }
}

class AccountNotFoundException extends RuntimeException {
    public AccountNotFoundException(String accountId) {
        super("Account not found: " + accountId);
    }
}

class TransferFailedException extends Exception {
    public TransferFailedException(String message, Throwable cause) {
        super(message, cause);
    }
}

class Account {
    private final String id;
    private double balance;

    Account(String id, double balance) {
        this.id = id;
        this.balance = balance;
    }

    void withdraw(double amount) throws InsufficientFundsException {
        if (amount > balance) {
            throw new InsufficientFundsException(
                "Balance " + balance + " is less than " + amount, amount - balance);
        }
        balance -= amount;
    }

    String getId() { return id; }
    double getBalance() { return balance; }
}

public class BankApp {
    static Account saved = new Account("ACC-1", 500);

    static Account find(String id) {
        if (!id.equals(saved.getId())) {
            throw new AccountNotFoundException(id);
        }
        return saved;
    }

    static void transfer(String fromId, double amount) throws TransferFailedException {
        Account from = find(fromId);
        try {
            from.withdraw(amount);
            System.out.println("Withdrew " + amount + ", left " + from.getBalance());
        } catch (InsufficientFundsException e) {
            throw new TransferFailedException("Transfer from " + fromId + " failed", e);
        }
    }

    public static void main(String[] args) {
        try {
            transfer("ACC-1", 200);
            transfer("ACC-1", 800);
        } catch (TransferFailedException e) {
            System.out.println("Error: " + e.getMessage());
            InsufficientFundsException root = (InsufficientFundsException) e.getCause();
            System.out.println("Cause: " + root.getMessage());
            System.out.println("Code: " + root.getErrorCode() + ", short by " + root.getShortfall());
        }

        try {
            transfer("ACC-9", 50);
        } catch (AccountNotFoundException | TransferFailedException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}`,
    output: `Withdrew 200.0, left 300.0
Error: Transfer from ACC-1 failed
Cause: Balance 300.0 is less than 800.0
Code: BANK-001, short by 500.0
AccountNotFoundException: Account not found: ACC-9`,
    lineByLine: [
      { lines: '1', text: 'A checked custom exception: it extends Exception, so every method that throws it must declare "throws InsufficientFundsException".' },
      { lines: '2', text: 'serialVersionUID: exceptions are Serializable (Throwable implements it). This fixes the version number of the serialized form.' },
      { lines: '3-4', text: 'Extra business fields. Built-in exceptions only carry a message; ours also carries an error code and how much money was missing.' },
      { lines: '6-10', text: 'Constructor. super(message) hands the text to Throwable so getMessage() can return it. Then our own fields are set.' },
      { lines: '12-13', text: 'Getters so the handler can read the extra data.' },
      { lines: '16-20', text: 'An unchecked custom exception (extends RuntimeException). No throws clause is needed anywhere. The constructor builds a helpful message from the id.' },
      { lines: '22-26', text: 'A wrapper exception with a (message, cause) constructor. super(message, cause) stores the original exception for chaining.' },
      { lines: '37', text: 'withdraw declares the checked exception in its throws clause. Leaving this out would be a compile error.' },
      { lines: '38-41', text: 'Business rule check. When it fails, we create and throw our exception with a message and the shortfall (amount - balance).' },
      { lines: '50', text: 'One saved account with balance 500, acting as a tiny in-memory "database".' },
      { lines: '52-57', text: 'find throws the unchecked AccountNotFoundException when the id does not exist. Note: no throws clause.' },
      { lines: '59', text: 'transfer only declares TransferFailedException. The low-level exception is hidden behind a higher-level one.' },
      { lines: '64-65', text: 'Exception chaining: we catch InsufficientFundsException and throw TransferFailedException, passing e as the cause so nothing is lost.' },
      { lines: '71', text: 'First transfer of 200 succeeds: 500 - 200 = 300.' },
      { lines: '72', text: 'Second transfer of 800 fails because 800 > 300. Control jumps to the catch on line 73.' },
      { lines: '74', text: 'Prints the wrapper\'s message.' },
      { lines: '75', text: 'getCause() returns the original InsufficientFundsException. We cast it to read the custom fields.' },
      { lines: '76-77', text: 'Prints the root cause\'s message, error code and shortfall (800 - 300 = 500).' },
      { lines: '81', text: 'ACC-9 does not exist, so find() throws AccountNotFoundException before any withdrawal happens.' },
      { lines: '82-83', text: 'A multi-catch handles either exception. getSimpleName() prints the class name without the package.' },
    ],
  },
  execution: [
    'Static field saved is initialised: Account("ACC-1", 500). main() starts.',
    'transfer("ACC-1", 200): find() returns the saved account. withdraw(200): 200 > 500 is false, so balance becomes 300. Prints "Withdrew 200.0, left 300.0".',
    'transfer("ACC-1", 800): withdraw(800): 800 > 300 is true. new InsufficientFundsException(..., 500) is created (stack trace captured) and thrown.',
    'withdraw stops immediately. The exception travels up to transfer(), where catch (InsufficientFundsException e) matches.',
    'The catch block creates TransferFailedException with message "Transfer from ACC-1 failed" and cause e, and throws it. transfer() ends abruptly.',
    'The exception reaches main(). catch (TransferFailedException e) matches. It prints the message, then uses getCause() to reach the original exception and prints its message, code and shortfall.',
    'transfer("ACC-9", 50): find() throws AccountNotFoundException (unchecked). It passes through transfer() without any catch there, because transfer only catches InsufficientFundsException.',
    'main\'s multi-catch matches AccountNotFoundException and prints "AccountNotFoundException: Account not found: ACC-9". The program ends normally.',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'Where custom exceptions sit in the hierarchy',
    ascii: `                     Throwable
                    /         \\
               Error           Exception  ◀── extend this = CHECKED
           (don't extend)      /        \\
                    IOException   RuntimeException ◀── extend this = UNCHECKED
                    SQLException        |
                         |              ├── IllegalArgumentException
     InsufficientFundsException         ├── AccountNotFoundException   (ours)
     TransferFailedException  (ours)    └── ResourceNotFoundException  (Spring style)

 Exception chaining (wrapping keeps the original):
 ┌───────────────────────────────┐   getCause()   ┌────────────────────────────────┐
 │ TransferFailedException       │ ─────────────▶ │ InsufficientFundsException     │
 │ "Transfer from ACC-1 failed"  │                │ "Balance 300.0 is less than..."│
 └───────────────────────────────┘                │ errorCode=BANK-001 shortfall=500│
                                                  └────────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Extending Throwable or Error for a business problem.', fix: 'Extend Exception (checked) or RuntimeException (unchecked). Error is reserved for serious JVM problems like OutOfMemoryError.' },
    { mistake: 'Writing a constructor that never calls super(message), so getMessage() returns null.', fix: 'Always pass the message (and cause) up: super(message) or super(message, cause).' },
    { mistake: 'Wrapping an exception without the cause: throw new ServiceException("Failed").', fix: 'Pass the original: throw new ServiceException("Failed", e). Otherwise the real reason and its stack trace are lost.' },
    { mistake: 'Creating one exception class per tiny situation (50 classes nobody catches separately).', fix: 'Create a custom exception only when a caller will handle it differently or it maps to a distinct response. Use an errorCode field for finer detail.' },
    { mistake: 'Naming it InsufficientFunds or FundsError.', fix: 'Follow the convention: end the name with Exception, and name the problem, not the place (InsufficientFundsException, not WithdrawServiceException).' },
    { mistake: 'Making every custom exception checked, forcing throws clauses through every layer.', fix: 'Use checked only when the immediate caller can realistically recover. In Spring applications most business exceptions extend RuntimeException.' },
  ],
  realTimeUsage: [
    'Spring Boot REST APIs commonly define ResourceNotFoundException extends RuntimeException, thrown from services like repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee", id)).',
    'The class is often annotated with @ResponseStatus(HttpStatus.NOT_FOUND), or handled in a @RestControllerAdvice, so Spring returns HTTP 404 automatically.',
    'Spring itself follows this design: DataAccessException (and subclasses like DataIntegrityViolationException) is an unchecked hierarchy that wraps checked SQLExceptions from JDBC and keeps them as the cause.',
    'Banking and payment systems use exceptions with error codes (e.g. errorCode = "PAY-402") so the front end and support teams can map them to user messages and runbooks.',
    'Many teams create a base class such as BusinessException extends RuntimeException with an errorCode field, and specific exceptions extend it, so one global handler can treat them all the same way.',
  ],
  interview: [
    {
      q: 'How do you create a custom exception, and should it be checked or unchecked?',
      a: 'Create a class whose name ends in Exception and extend Exception (checked) or RuntimeException (unchecked). Provide constructors that call super(message) and super(message, cause). Choose checked when the caller can reasonably recover and you want the compiler to force handling (e.g. a file that may be missing). Choose unchecked for programming errors and for business errors that are handled centrally, which is the common choice in Spring applications because it keeps method signatures clean and works with @Transactional rollback defaults.',
      followUps: ['Why does Spring prefer unchecked exceptions?', 'Can a custom exception extend another custom exception?', 'What happens if you extend Throwable directly?'],
    },
    {
      q: 'What is exception chaining and why is it important?',
      a: 'Exception chaining means wrapping a caught exception inside a new one by passing it as the cause: throw new ServiceException("Could not save order", e). The new exception gives a higher-level meaning, while getCause() and the "Caused by:" section of the stack trace keep the original error. Without the cause, the root reason (for example a SQL constraint violation) is lost and debugging becomes guesswork.',
      followUps: ['What does initCause() do?', 'How do you find the root cause of a long chain?'],
    },
    {
      q: 'Why would you add fields like errorCode to a custom exception?',
      a: 'The message is free text meant for humans. A field such as errorCode, orderId or shortfall is structured data that code can use: a global exception handler can put the code in the JSON error response, the UI can show a translated message for that code, and monitoring can count errors by code. Fields should be final and set in the constructor so the exception is immutable.',
      followUps: ['Would you use an enum for error codes?', 'Should you override getMessage()?'],
    },
    {
      q: 'Why do some IDEs warn that a custom exception has no serialVersionUID?',
      a: 'Throwable implements Serializable, so every exception class is serializable, and the compiler (with -Xlint:serial) warns when a serializable class does not declare serialVersionUID. Without it the JVM computes one from the class structure, so a small change can make old serialized exceptions incompatible (for example across RMI or some distributed caches). Declaring private static final long serialVersionUID = 1L fixes the version explicitly. It does not change how the exception works at runtime otherwise.',
      followUps: ['What happens if two JVMs have different serialVersionUIDs for the same class?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which class should you extend to create a CHECKED custom exception?',
      options: ['RuntimeException', 'Error', 'Exception', 'Object'], answer: 2,
      explanation: 'Classes that extend Exception (but not RuntimeException) are checked: the compiler forces callers to catch or declare them.',
      whyWrong: ['Subclasses of RuntimeException are unchecked.', 'Error is for serious JVM problems, not application errors.', '', 'Only Throwable subclasses can be thrown.'],
    },
    {
      difficulty: 'BASIC', question: 'Which name follows the Java naming convention for a custom exception?',
      options: ['InvalidAgeException', 'InvalidAge', 'invalid_age_exception', 'ExceptionInvalidAge'], answer: 0,
      explanation: 'Exception classes use PascalCase and end with the word Exception.',
      whyWrong: ['', 'Missing the Exception suffix, so readers cannot tell it is an exception.', 'Class names use PascalCase, not snake_case.', 'The suffix goes at the end, not the start.'],
    },
    {
      difficulty: 'BASIC', question: 'What does super(message, cause) do inside a custom exception constructor?',
      options: ['Throws the cause immediately', 'Stores the message and the original exception so getMessage() and getCause() can return them', 'Prints the stack trace', 'Makes the exception unchecked'], answer: 1,
      explanation: 'The Throwable constructor saves both values. This is how exception chaining works.',
      whyWrong: ['Nothing is thrown by a constructor call.', '', 'Printing only happens when you call printStackTrace() or the exception is uncaught.', 'Checked/unchecked depends on the parent class only.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `class LowBalanceException extends Exception { }
public class I1 {
    static void pay() { throw new LowBalanceException(); }
    public static void main(String[] args) { pay(); }
}`,
      options: ['Compiles and throws at runtime', 'Compiles and prints nothing', 'Compiles only if main declares throws Exception', 'Compilation error: unreported exception LowBalanceException'], answer: 3,
      explanation: 'LowBalanceException extends Exception, so it is checked. pay() throws it without catching or declaring it, so javac reports "unreported exception LowBalanceException; must be caught or declared to be thrown".',
      whyWrong: ['It never gets to run: the compiler rejects it.', 'It does not compile.', 'The error is already in pay(); changing main alone does not fix it.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `try {
    try {
        Integer.parseInt("abc");
    } catch (NumberFormatException e) {
        throw new IllegalStateException("Bad config", e);
    }
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + " | "
        + e.getCause().getClass().getSimpleName());
}`,
      options: ['Bad config | NumberFormatException', 'Bad config | IllegalStateException', 'For input string: "abc" | NumberFormatException', 'Bad config | null'], answer: 0,
      explanation: 'The outer catch gets the wrapper (message "Bad config"). Its cause is the original NumberFormatException, passed as the second constructor argument.',
      whyWrong: ['', 'getCause() returns the wrapped exception, not the wrapper itself.', 'That is the cause\'s message, not the wrapper\'s.', 'The cause was passed, so it is not null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class AppException extends RuntimeException {
    AppException(String msg) { super(msg); }
}
// somewhere in main:
throw new AppException();`,
      options: ['Throws AppException with a null message', 'Compilation error: no matching constructor', 'Compiles, because RuntimeException has a no-arg constructor', 'Throws RuntimeException instead'], answer: 1,
      explanation: 'Constructors are not inherited. AppException only defines AppException(String), so new AppException() does not compile.',
      whyWrong: ['It never runs; it fails to compile.', '', 'The parent\'s constructors do not become the child\'s constructors.', 'It fails at compile time.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class OrderException extends Exception {
    OrderException(String msg) { }
}
// in main:
try { throw new OrderException("Out of stock"); }
catch (OrderException e) { System.out.println(e.getMessage()); }`,
      options: ['Out of stock', 'OrderException', 'null', 'Compilation error'], answer: 2,
      explanation: 'The constructor ignores msg and never calls super(msg). The implicit super() leaves detailMessage null, so getMessage() returns null.',
      whyWrong: ['The message was never passed to Throwable.', 'getMessage() returns the message, not the class name.', '', 'The code is valid; it just loses the message.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is serialVersionUID often declared in custom exception classes?',
      options: ['Exceptions cannot be thrown without it', 'Throwable implements Serializable, so a fixed serialVersionUID keeps the serialized form compatible across class changes', 'It makes the exception checked', 'It speeds up stack trace creation'], answer: 1,
      explanation: 'Every exception is Serializable through Throwable. An explicit serialVersionUID avoids InvalidClassException when serialized exceptions travel between JVMs with slightly different class versions, and silences the lint warning.',
      whyWrong: ['It is optional; the code works without it.', '', 'Checked/unchecked depends only on the parent class.', 'It has nothing to do with stack traces.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot service, why is ResourceNotFoundException usually made unchecked (extends RuntimeException)?',
      options: ['Checked exceptions cannot be thrown in Spring', 'It keeps signatures clean, is handled centrally by @RestControllerAdvice, and triggers @Transactional rollback by default', 'Unchecked exceptions are faster to create', 'Spring Data requires it'], answer: 1,
      explanation: 'No throws clauses through every layer, one global handler maps it to 404, and Spring rolls back transactions on unchecked exceptions by default.',
      whyWrong: ['Checked exceptions work, they are just less convenient.', '', 'Both kinds capture a stack trace; speed is not the reason.', 'Spring Data does not require custom exceptions to be unchecked.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A teammate writes: catch (SQLException e) { throw new OrderSaveException("Save failed"); }. What is the main problem?',
      options: ['The original SQLException (the real cause) is lost', 'You cannot throw inside a catch block', 'OrderSaveException must be checked', 'The message is too short'], answer: 0,
      explanation: 'Without passing e as the cause, the stack trace and the database error message disappear. Use new OrderSaveException("Save failed", e).',
      whyWrong: ['', 'Throwing from a catch block is normal; that is how wrapping works.', 'It can be checked or unchecked.', 'Message length is not the real issue.'],
    },
  ],
  keyDefinitions: [
    { term: 'Custom exception', meaning: 'A user-defined class extending Exception or RuntimeException that names a specific problem.' },
    { term: 'Checked custom exception', meaning: 'Extends Exception; the compiler forces callers to catch it or declare it with throws.' },
    { term: 'Unchecked custom exception', meaning: 'Extends RuntimeException; no catch-or-declare rule.' },
    { term: 'Exception chaining', meaning: 'Wrapping a caught exception as the cause of a new one: new XException(msg, cause).' },
    { term: 'getCause()', meaning: 'Returns the exception that was wrapped, or null if none.' },
    { term: 'serialVersionUID', meaning: 'Version id for serialization; exceptions are Serializable through Throwable.' },
  ],
  importantNotes: [
    'Parent class decides everything: extends Exception = checked, extends RuntimeException = unchecked.',
    'Constructors are not inherited: write the ones you need (message; message + cause).',
    'Always call super(message) or super(message, cause), or getMessage()/getCause() will be null.',
    'When wrapping, always pass the original exception as the cause.',
    'Extra fields (errorCode, id) should be final and set in the constructor.',
    'Never extend Error or Throwable directly for application problems.',
  ],
  quickRevision: [
    'class XException extends RuntimeException { XException(String m, Throwable c) { super(m, c); } }',
    'Checked = caller can recover and must deal with it. Unchecked = bug or centrally handled business error.',
    'Spring pattern: ResourceNotFoundException (404), thrown via orElseThrow, handled in @RestControllerAdvice.',
    'Chain with a cause; read it back with getCause(); stack trace shows "Caused by:".',
    'Name ends with Exception; declare serialVersionUID to avoid lint warnings.',
  ],
}
