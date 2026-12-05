import type { Lesson } from '../types'

export const exceptionHierarchy: Lesson = {
  slug: 'm5-exception-hierarchy',
  readMinutes: 20,
  kidExplanation:
    'Think of a family tree. At the top is Great-Grandpa "Throwable". He has two children: "Error" (the serious, can\'t-fix-it problems, like the house flooding) and "Exception" (problems you can usually deal with, like losing your keys). Exception has a child called "RuntimeException" (silly mistakes, like tripping over your own shoelace). Each of them has many children too. If you say "call anyone from the Exception family", every child and grandchild of Exception will answer. That is exactly how catching a parent type works in Java.',
  simplerExplanation:
    'All Java problems are sorted into groups, like a school sorted into classes and sections. "Throwable" is the whole school. "Error" and "Exception" are two big sections. Inside Exception, "RuntimeException" is a smaller group. When the principal announces "All of Section Exception, come to the hall", every student in every smaller group inside it comes too. Another example: a supermarket. "Food" contains "Fruits", and "Fruits" contains "Mango". A sign saying "Food aisle" includes mangoes; a sign saying "Mango" does not include apples. A catch block works like such a sign.',
  definition:
    'All exceptions and errors in Java are classes that form an inheritance hierarchy rooted at java.lang.Throwable. Throwable has two direct subclasses: Error (serious problems from the JVM or environment that applications normally should not catch) and Exception (conditions a program may want to catch). RuntimeException is a subclass of Exception. RuntimeException, Error and their subclasses are unchecked; every other subclass of Exception (and Throwable itself) is checked. Because exceptions are classes, a catch block for a parent type also catches every subclass, and catch blocks must be ordered from the most specific to the most general.',
  why: [
    'Grouping problems lets you handle them at the level you need: catch FileNotFoundException for a specific fix, or IOException for "any input/output problem".',
    'The hierarchy decides which exceptions are checked by the compiler and which are not, so you must know where a class sits.',
    'Catch order rules come straight from inheritance: a parent catch placed before a child catch makes the child catch unreachable, which is a compile error.',
    'Reading the hierarchy tells you what a library can throw. For example, knowing NumberFormatException IS-A IllegalArgumentException explains why a catch (IllegalArgumentException e) also catches it.',
    'Interviewers love to ask you to draw this tree. It tests inheritance, checked vs unchecked and catch order in one question.',
  ],
  realWorld: {
    title: 'A hospital emergency desk',
    text: 'A hospital sorts incoming problems: "Medical issue" splits into "Injury" and "Illness"; "Injury" splits into "Fracture" and "Burn". A specialist desk for "Fracture" only takes fractures. A general "Injury" desk takes fractures, burns and cuts. If the general Injury desk stood at the entrance, the Fracture desk behind it would never get a patient. Java\'s catch blocks are those desks: specific desks must come first, general ones after.',
  },
  internal: [
    'java.lang.Throwable is the only class whose instances can be used with throw or caught with catch. It implements java.io.Serializable and stores the message, the cause, the stack trace and the suppressed exceptions.',
    'Throwable → Error: problems like OutOfMemoryError, StackOverflowError (both extend VirtualMachineError) and NoClassDefFoundError (extends LinkageError).',
    'Throwable → Exception: checked exceptions such as IOException (with children FileNotFoundException, EOFException), SQLException, InterruptedException, ClassNotFoundException (via ReflectiveOperationException) and CloneNotSupportedException.',
    'Exception → RuntimeException: unchecked exceptions such as NullPointerException, ArithmeticException, ClassCastException, IllegalArgumentException (child: NumberFormatException), IllegalStateException, IndexOutOfBoundsException (children: ArrayIndexOutOfBoundsException, StringIndexOutOfBoundsException), UnsupportedOperationException, ConcurrentModificationException.',
    'When an exception is thrown, the JVM checks the catch clauses of a try statement from top to bottom and picks the FIRST one whose type is the thrown class or one of its superclasses (an instanceof check). Later catch blocks are not considered.',
    'The compiler enforces order: if a catch for a subclass appears after a catch for its superclass, that catch can never run, so javac reports "exception X has already been caught".',
    'In a multi-catch (catch (A | B e)) the alternatives must not be related by subclassing; the compiler rejects catch (FileNotFoundException | IOException e) because IOException already covers FileNotFoundException.',
  ],
  syntax: {
    code: `try {
    riskyWork();
} catch (FileNotFoundException e) {     // most specific (child) first
    // handle missing file
} catch (IOException e) {               // then its parent
    // any other I/O problem
} catch (IllegalArgumentException | IllegalStateException e) {  // unrelated types: multi-catch OK
    // bad argument or wrong state
} catch (Exception e) {                 // most general last
    // anything else that is an Exception
}`,
    note: 'Order catch blocks from child to parent. Unrelated types can be combined with | (multi-catch).',
  },
  example: {
    title: 'Where do exceptions sit, and which catch block wins?',
    code: `import java.io.FileNotFoundException;
import java.io.IOException;

public class HierarchyDemo {
    static void printChain(Throwable t) {
        Class<?> c = t.getClass();
        StringBuilder sb = new StringBuilder(c.getSimpleName());
        while ((c = c.getSuperclass()) != null) {
            sb.append(" -> ").append(c.getSimpleName());
        }
        System.out.println(sb);
    }

    static void risky(int choice) throws Exception {
        switch (choice) {
            case 1 -> throw new NumberFormatException("For input string: \\"abc\\"");
            case 2 -> throw new FileNotFoundException("orders.csv");
            case 3 -> throw new ArrayIndexOutOfBoundsException(5);
            case 4 -> throw new Exception("generic problem");
            default -> System.out.println("choice " + choice + ": no problem");
        }
    }

    public static void main(String[] args) {
        printChain(new NumberFormatException());
        printChain(new FileNotFoundException());
        printChain(new StackOverflowError());

        for (int i = 1; i <= 5; i++) {
            try {
                risky(i);
            } catch (IllegalArgumentException e) {
                System.out.println("IllegalArgumentException block: " + e.getMessage());
            } catch (IOException e) {
                System.out.println("IOException block: " + e.getMessage());
            } catch (RuntimeException e) {
                System.out.println("RuntimeException block: " + e.getClass().getSimpleName());
            } catch (Exception e) {
                System.out.println("Exception block: " + e.getMessage());
            }
        }
    }
}`,
    output: `NumberFormatException -> IllegalArgumentException -> RuntimeException -> Exception -> Throwable -> Object
FileNotFoundException -> IOException -> Exception -> Throwable -> Object
StackOverflowError -> VirtualMachineError -> Error -> Throwable -> Object
IllegalArgumentException block: For input string: "abc"
IOException block: orders.csv
RuntimeException block: ArrayIndexOutOfBoundsException
Exception block: generic problem
choice 5: no problem`,
    lineByLine: [
      { lines: '1-2', text: 'FileNotFoundException and IOException live in java.io, so they must be imported. java.lang classes (NumberFormatException, StackOverflowError...) need no import.' },
      { lines: '5-12', text: 'printChain() walks up the inheritance chain using reflection: getClass() gives the object\'s class, getSuperclass() gives its parent, until null (above Object).' },
      { lines: '14', text: 'risky() declares "throws Exception" because it may throw the checked exceptions FileNotFoundException and Exception.' },
      { lines: '16', text: 'Choice 1 throws NumberFormatException. The escaped quotes \\" put real quote characters in the message.' },
      { lines: '17', text: 'Choice 2 throws FileNotFoundException, a checked exception and a child of IOException.' },
      { lines: '18', text: 'Choice 3 throws ArrayIndexOutOfBoundsException(5); this constructor builds the message "Array index out of range: 5".' },
      { lines: '19-20', text: 'Choice 4 throws a plain Exception; any other choice just prints a line and throws nothing.' },
      { lines: '25-27', text: 'Prints the family line of three classes, proving NumberFormatException IS-A IllegalArgumentException, FileNotFoundException IS-A IOException, and StackOverflowError IS-A Error (not an Exception).' },
      { lines: '29-31', text: 'Calls risky() with choices 1 to 5 inside a try block.' },
      { lines: '32-33', text: 'First catch: IllegalArgumentException. NumberFormatException is its child, so choice 1 lands here, even though no catch mentions NumberFormatException.' },
      { lines: '34-35', text: 'IOException catches choice 2, because FileNotFoundException IS-A IOException.' },
      { lines: '36-37', text: 'RuntimeException catches choice 3. ArrayIndexOutOfBoundsException is not an IllegalArgumentException or IOException, so the first two blocks are skipped.' },
      { lines: '38-39', text: 'Exception is the most general block and must be last. Choice 4 (a plain Exception) only matches here.' },
    ],
  },
  execution: [
    'printChain(new NumberFormatException()) climbs the superclass chain and prints it, ending at Object. The same is done for FileNotFoundException and StackOverflowError.',
    'i = 1: risky(1) throws NumberFormatException. The JVM checks catches top-down: is it an IllegalArgumentException? Yes → first block runs.',
    'i = 2: FileNotFoundException. IllegalArgumentException? No. IOException? Yes → second block prints its message "orders.csv".',
    'i = 3: ArrayIndexOutOfBoundsException. Not IAE, not IOException, but it IS-A RuntimeException → third block prints the simple class name.',
    'i = 4: Exception. Not any of the first three types → falls to catch (Exception e).',
    'i = 5: risky(5) prints "choice 5: no problem" and returns normally; no catch block runs.',
    'Only one catch block ever runs per thrown exception: the first matching one.',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'The Java exception hierarchy (common classes)',
    ascii: `                          java.lang.Object
                                 │
                          java.lang.Throwable
            ┌────────────────────┴────────────────────┐
          Error                                   Exception
  (unchecked, serious)                                │
            │                       ┌─────────────────┴─────────────────┐
            │               other subclasses                    RuntimeException
            │                  = CHECKED                          = UNCHECKED
            ▼                       ▼                                   ▼
 Error                     Exception (checked)              RuntimeException (unchecked)
 ├─ VirtualMachineError    ├─ IOException                   ├─ NullPointerException
 │  ├─ OutOfMemoryError    │  ├─ FileNotFoundException      ├─ ArithmeticException
 │  └─ StackOverflowError  │  └─ EOFException               ├─ ClassCastException
 ├─ LinkageError           ├─ SQLException                  ├─ IllegalArgumentException
 │  ├─ NoClassDefFoundError├─ InterruptedException          │  └─ NumberFormatException
 │  └─ ExceptionIn-        ├─ ReflectiveOperationException  ├─ IllegalStateException
 │     InitializerError    │  └─ ClassNotFoundException     ├─ IndexOutOfBoundsException
 └─ AssertionError         └─ CloneNotSupportedException    │  ├─ ArrayIndexOutOfBoundsException
                                                            │  └─ StringIndexOutOfBoundsException
                                                            ├─ UnsupportedOperationException
                                                            └─ ConcurrentModificationException

  catch order:  child ──▶ parent ──▶ grandparent     (specific first, general last)`,
  },
  mistakes: [
    { mistake: 'Putting catch (Exception e) before catch (IOException e).', fix: 'Compile error: "exception IOException has already been caught". Always order catch blocks from subclass to superclass.' },
    { mistake: 'Writing catch (FileNotFoundException | IOException e).', fix: 'Compile error: multi-catch alternatives cannot be related by subclassing. Just catch IOException, or use two separate catch blocks if the handling differs.' },
    { mistake: 'Believing StackOverflowError or OutOfMemoryError is caught by catch (Exception e).', fix: 'They extend Error, which is a sibling of Exception, not a child. Only catch (Error e) or catch (Throwable e) would catch them.' },
    { mistake: 'Catching Exception everywhere "to be safe".', fix: 'It also catches RuntimeExceptions that signal bugs (NPE, ClassCastException) and hides them. Catch the most specific type you can actually handle.' },
    { mistake: 'Thinking RuntimeException is not an Exception.', fix: 'RuntimeException extends Exception. A catch (Exception e) also catches every RuntimeException. Only the compiler treats them differently (unchecked).' },
  ],
  realTimeUsage: [
    'Spring\'s data access layer translates SQLException and vendor-specific errors into its own unchecked hierarchy rooted at DataAccessException (DuplicateKeyException, DataIntegrityViolationException, EmptyResultDataAccessException...), so callers can catch at the level they care about.',
    'In a @RestControllerAdvice, @ExceptionHandler methods are matched by exception type; Spring picks the handler for the closest matching superclass, so a handler for ResourceNotFoundException wins over a generic handler for Exception.',
    'Companies define their own hierarchy: BusinessException extends RuntimeException, with children like InsufficientBalanceException and AccountLockedException, so a single handler can map the whole family to HTTP 4xx responses.',
    'Spring Retry and Resilience4j let you configure which exception types (and their subclasses) should trigger a retry, for example IOException and TimeoutException but not IllegalArgumentException.',
    '@Transactional uses the hierarchy for rollback decisions: by default it rolls back on RuntimeException and Error, but not on checked exceptions.',
  ],
  interview: [
    {
      q: 'Explain the Java exception hierarchy.',
      a: 'Throwable is the root. It has two direct subclasses: Error, for serious JVM/environment problems like OutOfMemoryError and StackOverflowError that applications normally should not catch, and Exception, for conditions an application may handle. Exception has a special subclass RuntimeException for programming errors like NullPointerException, ArithmeticException and IllegalArgumentException. RuntimeException, Error and their subclasses are unchecked; all other Exceptions (IOException, SQLException...) are checked.',
      followUps: ['Is Throwable itself checked or unchecked?', 'Where does NumberFormatException sit?', 'Why does Throwable implement Serializable?'],
    },
    {
      q: 'Why does the order of catch blocks matter?',
      a: 'The JVM checks catch blocks from top to bottom and uses the first one whose type matches the thrown exception or one of its superclasses. If a parent type is placed first, the child catch below it can never be reached, so the compiler reports "exception X has already been caught". Specific types must come before general ones.',
      followUps: ['Does the order matter for unrelated exception types?', 'What happens with multi-catch of a parent and child?'],
    },
    {
      q: 'What is the benefit of catching a parent type, and what is the risk?',
      a: 'Catching a parent like IOException handles a whole family of related problems with one block and keeps the code short. The risk is catching too much: catch (Exception e) also swallows RuntimeExceptions caused by bugs, and the handler may do the wrong thing for a problem it never expected. Catch the most specific type you can meaningfully handle.',
      followUps: ['When is catching Exception acceptable? (top-level boundaries like a controller advice or a main loop that logs and continues)'],
    },
    {
      q: 'Can you catch a checked exception that the try block can never throw?',
      a: 'No. For checked exceptions such as IOException, javac reports "exception IOException is never thrown in body of corresponding try statement". The exceptions are Exception and Throwable themselves (they also cover unchecked exceptions, so they are always allowed), and any unchecked exception type.',
      followUps: ['Why does the compiler allow catch (Exception e) around code that throws nothing checked?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which class is the root of all exceptions and errors in Java?',
      options: ['Exception', 'Error', 'Throwable', 'RuntimeException'], answer: 2,
      explanation: 'java.lang.Throwable is the superclass of both Error and Exception. Only Throwable objects can be thrown and caught.',
      whyWrong: ['Exception is one of Throwable\'s two children.', 'Error is the other child of Throwable.', '', 'RuntimeException is a child of Exception.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the direct parent class of NumberFormatException?',
      options: ['IllegalArgumentException', 'ArithmeticException', 'IOException', 'Error'], answer: 0,
      explanation: 'NumberFormatException extends IllegalArgumentException, which extends RuntimeException: the String argument was not a valid number.',
      whyWrong: ['', 'ArithmeticException is a sibling under RuntimeException, used for things like / by zero.', 'IOException is a checked exception for input/output.', 'NumberFormatException is an Exception, not an Error.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is a CHECKED exception?',
      options: ['NullPointerException', 'ArithmeticException', 'ClassCastException', 'IOException'], answer: 3,
      explanation: 'IOException extends Exception but not RuntimeException, so it is checked. The other three extend RuntimeException.',
      whyWrong: ['NullPointerException extends RuntimeException (unchecked).', 'ArithmeticException extends RuntimeException (unchecked).', 'ClassCastException extends RuntimeException (unchecked).', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `try {
    int x = 1 / 0;
} catch (Exception e) {
    System.out.println("E");
} catch (ArithmeticException e) {
    System.out.println("A");
}`,
      options: ['Prints E', 'Compilation error: exception ArithmeticException has already been caught', 'Prints A', 'Prints E and A'], answer: 1,
      explanation: 'ArithmeticException is a subclass of Exception, so the second catch can never be reached. javac rejects it.',
      whyWrong: ['It never runs, because it does not compile.', '', 'It never runs, and even if it did, the first matching catch would be Exception.', 'Only one catch block can ever run for one exception.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `try {
    throw new FileNotFoundException("x");
} catch (IOException e) {
    System.out.println("IO");
} catch (Exception e) {
    System.out.println("E");
}`,
      options: ['IO', 'E', 'IO then E', 'Compilation error'], answer: 0,
      explanation: 'FileNotFoundException IS-A IOException, so the first catch matches. Only one catch runs.',
      whyWrong: ['', 'The IOException block matches first.', 'Only the first matching catch block runs.', 'The order child-before-parent (IOException before Exception) is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `try {
    new FileReader("x");
} catch (FileNotFoundException | IOException e) {
    System.out.println("x");
}`,
      options: ['Compiles and prints x if the file is missing', 'Compiles; the multi-catch is fine', 'Compilation error: alternatives in a multi-catch cannot be related by subclassing', 'Runtime error'], answer: 2,
      explanation: 'FileNotFoundException is a subclass of IOException, so listing both is redundant and javac rejects it.',
      whyWrong: ['It does not compile.', 'Related types are not allowed in a multi-catch.', '', 'The problem is found at compile time.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which single catch type catches BOTH ArrayIndexOutOfBoundsException and StringIndexOutOfBoundsException, but not NullPointerException?',
      options: ['RuntimeException', 'IllegalArgumentException', 'ArithmeticException', 'IndexOutOfBoundsException'], answer: 3,
      explanation: 'Both are subclasses of IndexOutOfBoundsException. NullPointerException is a sibling under RuntimeException, so it is not caught.',
      whyWrong: ['RuntimeException would also catch NullPointerException.', 'The index exceptions are not IllegalArgumentExceptions.', 'ArithmeticException is unrelated.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the output?',
      code: `try {
    Object o = "x";
    Integer i = (Integer) o;
} catch (IllegalArgumentException e) {
    System.out.println("IAE");
} catch (RuntimeException e) {
    System.out.println("RTE");
}`,
      options: ['IAE', 'RTE', 'Nothing is printed', 'Compilation error'], answer: 1,
      explanation: 'The cast throws ClassCastException, which extends RuntimeException directly, not IllegalArgumentException. So the second block runs.',
      whyWrong: ['ClassCastException is not an IllegalArgumentException.', '', 'A ClassCastException is thrown and caught, so something prints.', 'The cast from Object to Integer compiles; it fails at runtime.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'The try block only contains System.out.println("hi"). Which catch clause causes a compile error?',
      options: ['catch (IOException e)', 'catch (Exception e)', 'catch (RuntimeException e)', 'catch (Throwable t)'], answer: 0,
      explanation: 'javac reports "exception IOException is never thrown in body of corresponding try statement". Exception, Throwable and unchecked types are always allowed because unchecked exceptions could occur anywhere.',
      whyWrong: ['', 'catch (Exception e) is always allowed because it also covers unchecked exceptions.', 'Unchecked exception types can always be caught.', 'Throwable is always allowed for the same reason as Exception.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Spring translate SQLException into its own DataAccessException hierarchy?',
      options: ['Because SQLException cannot be caught', 'To make database calls faster', 'Because SQLException is an Error', 'To give unchecked, database-independent exception types (e.g. DuplicateKeyException) that callers can catch at the right level'], answer: 3,
      explanation: 'SQLException is checked and vendor-specific (error codes differ between MySQL, Oracle, PostgreSQL). Spring maps it to a meaningful unchecked hierarchy.',
      whyWrong: ['SQLException can be caught; it is a checked exception.', 'Translation is about API design, not speed.', 'SQLException extends Exception, not Error.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Throwable', meaning: 'Root class of everything that can be thrown; parent of Error and Exception.' },
    { term: 'Error', meaning: 'Serious JVM/environment problem (OutOfMemoryError, StackOverflowError); unchecked; usually not caught.' },
    { term: 'Exception', meaning: 'Condition an application may catch; its non-runtime subclasses are checked.' },
    { term: 'RuntimeException', meaning: 'Subclass of Exception for programming errors; unchecked.' },
    { term: 'Multi-catch', meaning: 'catch (A | B e): one block for several unrelated exception types (Java 7+).' },
  ],
  importantNotes: [
    'Error and Exception are siblings: catch (Exception e) does NOT catch StackOverflowError.',
    'RuntimeException IS-A Exception: catch (Exception e) DOES catch NullPointerException.',
    'NumberFormatException → IllegalArgumentException → RuntimeException.',
    'FileNotFoundException → IOException → Exception (checked).',
    'Catch child before parent; never put related types in one multi-catch.',
  ],
  quickRevision: [
    'Throwable → Error | Exception → RuntimeException.',
    'Unchecked = RuntimeException + Error (and subclasses). Everything else = checked.',
    'First matching catch wins; only one catch runs.',
    'Parent catch catches all children; order specific → general.',
  ],
}
