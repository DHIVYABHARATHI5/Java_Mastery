import type { Lesson } from '../types'

export const multipleCatchBlocks: Lesson = {
  slug: 'm5-multiple-catch-blocks',
  javaVersion: '7+',
  readMinutes: 18,
  kidExplanation:
    'Think of a coin sorting machine. A coin rolls down and drops into the FIRST hole that fits it: small holes first, then medium, then a big hole at the end for anything else. Multiple catch blocks work the same way. When a problem (exception) happens, Java checks each catch block from top to bottom and drops the problem into the first one that fits. Only one hole catches the coin. If you put the big hole first, every coin falls into it and the small holes are useless, so Java will not even let you build the machine that way.',
  simplerExplanation:
    'Several catch blocks = several helpers standing in a line, each handling one kind of trouble. Example 1: at a hospital front desk, the nurse sends a broken bone to the bone doctor, a fever to the general doctor, and anything else to the emergency room. She checks the specific doctors first and the general one last. Example 2: lost-and-found at school. Lost phones go to the phone box, lost books to the book shelf, and everything else into one big "other" bin. If two kinds of things are handled the same way (say pens and pencils), you can put them in one box labelled "pens | pencils". That is Java 7 multi-catch.',
  definition:
    'A try block can be followed by several catch blocks, each handling a different exception type. When an exception is thrown, the JVM checks the catch clauses in order and runs only the first one whose type matches (the same class or a superclass). Subclass catches must come before superclass catches, or the code does not compile. Since Java 7, one catch can list several unrelated types separated by | (multi-catch).',
  why: [
    'Different problems need different reactions: retry on a network timeout, ask the user again on bad input, alert support on a database error.',
    'Specific catches give specific, helpful messages instead of one vague "Something went wrong".',
    'A final general catch (Exception) can act as a safety net for anything you did not expect.',
    'Multi-catch removes copy-pasted catch blocks when two exceptions are handled the same way.',
  ],
  realWorld: {
    title: 'Customer support phone menu',
    text: '"Press 1 for card blocked, press 2 for wrong charge, press 3 for anything else." Your call goes to exactly one department, the first that matches your problem. The menu lists specific problems first and the general "anything else" option last; if "anything else" were option 1, nobody would ever reach the specialists. Multiple catch blocks are this menu for exceptions.',
  },
  internal: [
    'The compiler turns each catch into an entry in the method\'s exception table: a range of bytecode (the try block), a handler address, and the exception type to match.',
    'When an exception is thrown, the JVM scans that table in order and picks the first entry whose range covers the current instruction and whose type is the thrown class or one of its superclasses (an instanceof-style check).',
    'Because the scan stops at the first match, exactly one catch block runs per exception. After it finishes (and the finally block, if any), execution continues after the whole try statement.',
    'The compiler rejects a catch that can never be reached because an earlier catch already covers its type: "exception X has already been caught".',
    'For checked exceptions, the compiler also rejects a catch for a type that the try block can never throw: "exception IOException is never thrown in body of corresponding try statement". Exception, Throwable and unchecked types are exempt.',
    'A multi-catch (A | B e) compiles to one handler shared by several table entries. The static type of e is the closest common supertype of A and B, and e is implicitly final.',
  ],
  syntax: {
    code: `try {
    // code that may throw
} catch (FileNotFoundException e) {        // most specific first
    // handle missing file
} catch (IOException e) {                  // its parent next
    // handle other I/O problems
} catch (NumberFormatException | ArithmeticException e) {  // Java 7 multi-catch
    // same handling for two unrelated types
} catch (Exception e) {                    // most general last (safety net)
    // anything else
} finally {
    // always runs
}`,
    note: 'Order: child before parent. Multi-catch types must not be parent/child of each other, and the multi-catch variable cannot be reassigned.',
  },
  example: {
    title: 'One try, several catches: which one runs for each input?',
    code: `import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.Objects;

public class OrderProcessor {

    static void process(String input) throws IOException {
        Objects.requireNonNull(input, "input is null");
        if (input.startsWith("file:")) {
            throw new FileNotFoundException(input.substring(5) + " missing");
        }
        if (input.startsWith("io:")) {
            throw new IOException("disk read failed");
        }
        int qty = Integer.parseInt(input);
        int[] stock = {10, 20, 30};
        System.out.println("Item " + qty + " has stock " + stock[qty]);
    }

    public static void main(String[] args) {
        String[] inputs = {"1", "abc", "7", null, "file:orders.csv", "io:x"};

        for (String input : inputs) {
            try {
                process(input);
            } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                System.out.println("Bad input [" + input + "]: " + e.getClass().getSimpleName());
            } catch (FileNotFoundException e) {
                System.out.println("File problem: " + e.getMessage());
            } catch (IOException e) {
                System.out.println("I/O problem: " + e.getMessage());
            } catch (Exception e) {
                System.out.println("Unexpected: " + e.getMessage());
            } finally {
                System.out.println("-- done with " + input);
            }
        }
    }
}`,
    output: `Item 1 has stock 20
-- done with 1
Bad input [abc]: NumberFormatException
-- done with abc
Bad input [7]: ArrayIndexOutOfBoundsException
-- done with 7
Unexpected: input is null
-- done with null
File problem: orders.csv missing
-- done with file:orders.csv
I/O problem: disk read failed
-- done with io:x`,
    lineByLine: [
      { lines: '1-3', text: 'Imports. FileNotFoundException is a subclass of IOException; that parent/child relationship decides the catch order later.' },
      { lines: '7', text: 'process declares throws IOException. That also covers FileNotFoundException, because it is a subclass.' },
      { lines: '8', text: 'Objects.requireNonNull throws NullPointerException with our message if input is null. A common guard in real code.' },
      { lines: '9-11', text: 'Inputs starting with "file:" throw FileNotFoundException (checked).' },
      { lines: '12-14', text: 'Inputs starting with "io:" throw a plain IOException (checked).' },
      { lines: '15', text: 'parseInt throws NumberFormatException (unchecked) for text like "abc".' },
      { lines: '16-17', text: 'stock[qty] throws ArrayIndexOutOfBoundsException (unchecked) when qty is not 0, 1 or 2.' },
      { lines: '21', text: 'Six inputs, each designed to trigger a different path.' },
      { lines: '24-25', text: 'Each loop iteration has its own try, so one failure does not stop the others.' },
      { lines: '26-27', text: 'Multi-catch: two unrelated unchecked exceptions handled by one block. getSimpleName() shows which one actually happened.' },
      { lines: '28-29', text: 'The child FileNotFoundException is caught before its parent IOException. Swapping these two would be a compile error.' },
      { lines: '30-31', text: 'IOException catches any remaining I/O problem.' },
      { lines: '32-33', text: 'The general safety net. Here it catches the NullPointerException, because no earlier catch matched it.' },
      { lines: '34-35', text: 'finally runs after whichever catch ran, and also when nothing was thrown.' },
    ],
  },
  execution: [
    '"1": no exception. stock[1] is 20, so it prints "Item 1 has stock 20". No catch runs; finally prints "-- done with 1".',
    '"abc": parseInt throws NumberFormatException. The JVM checks catch #1 (NumberFormatException | ArrayIndexOutOfBoundsException): it matches. Prints "Bad input [abc]: NumberFormatException". Then finally.',
    '"7": parseInt succeeds, but stock[7] throws ArrayIndexOutOfBoundsException. Catch #1 matches again. Then finally.',
    'null: requireNonNull throws NullPointerException. Catch #1? No. #2 FileNotFoundException? No. #3 IOException? No. #4 Exception? Yes, NPE is an Exception. Prints "Unexpected: input is null".',
    '"file:orders.csv": FileNotFoundException is thrown. Catch #1 does not match. Catch #2 matches exactly, so it runs. Catch #3 (IOException) also could match, but it is skipped because only the first match runs.',
    '"io:x": a plain IOException is thrown. #1 no, #2 no (an IOException is not a FileNotFoundException), #3 yes. Prints "I/O problem: disk read failed".',
    'Each time, after the single matching catch, finally runs and the loop moves to the next input. The program ends normally.',
  ],
  diagram: {
    title: 'How the JVM picks one catch block (top to bottom, first match wins)',
    ascii: `   exception thrown in try
            │
            ▼
   ┌──────────────────────────────────────┐  match?  ┌─────────────┐
   │ catch (NumberFormatException |       │ ───yes──▶│ run block 1 │──┐
   │        ArrayIndexOutOfBoundsException)│          └─────────────┘  │
   └──────────────────────────────────────┘                           │
            │ no                                                       │
            ▼                                                          │
   ┌──────────────────────────────────────┐ ───yes──▶ run block 2 ─────┤
   │ catch (FileNotFoundException)  child │                            │
   └──────────────────────────────────────┘                            │
            │ no                                                       │
            ▼                                                          │
   ┌──────────────────────────────────────┐ ───yes──▶ run block 3 ─────┤
   │ catch (IOException)           parent │                            │
   └──────────────────────────────────────┘                            │
            │ no                                                       │
            ▼                                                          │
   ┌──────────────────────────────────────┐ ───yes──▶ run block 4 ─────┤
   │ catch (Exception)        safety net  │                            │
   └──────────────────────────────────────┘                            ▼
            │ no (e.g. an Error)                                    finally
            ▼                                                          │
     propagates to caller (after finally)                   continue after try

   Wrong order:  catch (IOException) ... catch (FileNotFoundException)
                 → compile error: exception FileNotFoundException has already been caught`,
  },
  mistakes: [
    { mistake: 'Putting catch (Exception e) first and specific catches after it.', fix: 'Compile error "exception X has already been caught". Always order from most specific (child) to most general (parent).' },
    { mistake: 'Writing catch (FileNotFoundException | IOException e).', fix: 'Compile error: alternatives in a multi-catch cannot be related by subclassing. Just catch IOException, which already covers FileNotFoundException.' },
    { mistake: 'Reassigning the multi-catch variable: e = new IOException("x").', fix: 'A multi-catch parameter is implicitly final. Create a new variable or throw a new exception instead.' },
    { mistake: 'Expecting two catch blocks to run for one exception.', fix: 'Only the first matching catch runs. If you need shared work, put it in finally or in a method both catches call.' },
    { mistake: 'Adding catch (SQLException e) around code that cannot throw it.', fix: 'For checked exceptions the compiler rejects unreachable catches ("is never thrown in body of corresponding try statement"). Remove it.' },
    { mistake: 'Catching Exception everywhere "just in case" and hiding real bugs.', fix: 'Catch specific exceptions you can handle. Keep one general catch at a boundary (e.g. a global handler) that logs the problem.' },
  ],
  realTimeUsage: [
    'REST clients: catch HttpClientErrorException (4xx) separately from HttpServerErrorException (5xx) and ResourceAccessException (timeouts) from Spring\'s RestTemplate, because each needs a different response (fail fast, retry, or fall back).',
    'File imports (CSV/Excel uploads): catch NoSuchFileException, then a broader IOException, then NumberFormatException | DateTimeParseException for bad cell values, to report precise row errors to the user.',
    'JDBC code: catch SQLIntegrityConstraintViolationException (duplicate key → "already exists") before the general SQLException.',
    'Reflection code often uses multi-catch: catch (NoSuchMethodException | IllegalAccessException | InvocationTargetException e), since all mean "could not call the method".',
    'In Spring Boot, @RestControllerAdvice applies the same idea at application level: one @ExceptionHandler per exception type, and Spring picks the most specific matching handler.',
  ],
  interview: [
    {
      q: 'Why must catch blocks be ordered from specific to general?',
      a: 'Catch clauses are checked top to bottom and the first match wins. A catch for a parent type (like Exception) matches all of its subclasses, so a later catch for a subclass could never run. Java treats this unreachable code as a compile error: "exception FileNotFoundException has already been caught". Unrelated types (like NumberFormatException and IOException) can appear in any order.',
      followUps: ['Does the order matter for two sibling exceptions?', 'What if the general catch is Throwable?'],
    },
    {
      q: 'What is multi-catch and what are its rules?',
      a: 'Since Java 7, one catch can handle several types: catch (SQLException | IOException e). Rules: (1) the types cannot be subclasses of each other, otherwise compile error "Alternatives in a multi-catch statement cannot be related by subclassing"; (2) the parameter e is implicitly final, so it cannot be reassigned; (3) the static type of e is the closest common supertype, so you can only call methods of that type. It reduces duplicated code and produces smaller bytecode than separate identical catches.',
      followUps: ['What is the type of e in catch (IOException | SQLException e)?', 'Can you mix checked and unchecked types in one multi-catch?'],
    },
    {
      q: 'If an exception is thrown inside a catch block, will a following catch block of the same try handle it?',
      a: 'No. Catch blocks of one try statement only handle exceptions thrown from that try block. An exception thrown inside a catch block skips the sibling catches; the finally block runs, and then the new exception propagates to an outer try or to the caller. This is exactly how wrapping (catch low-level, throw high-level) works.',
      followUps: ['What happens if finally also throws?', 'How do you keep the original exception when rethrowing?'],
    },
    {
      q: 'What is "precise rethrow" in Java 7?',
      a: 'If you catch (Exception e) and then throw e; while e is effectively final, the compiler knows that e can only be one of the checked exceptions the try block actually throws. So the method only needs to declare those specific types (for example throws FileNotFoundException, InterruptedException), not throws Exception. This lets you log in one general catch and rethrow without widening the method signature.',
      followUps: ['What breaks precise rethrow?', 'Why must e be effectively final for it to work?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'A try block has four catch blocks and one exception is thrown. How many catch blocks run?',
      options: ['All four', 'At most one', 'Every block whose type matches', 'Exactly two: the match and the last one'], answer: 1,
      explanation: 'The JVM runs only the first matching catch block (or none if nothing matches). Then finally runs, if present.',
      whyWrong: ['Catch blocks are alternatives, not a sequence.', '', 'Even if several types match, only the first one runs.', 'The last catch is not special.'],
    },
    {
      difficulty: 'BASIC', question: 'Which symbol joins several exception types in a Java 7 multi-catch?',
      options: ['&', ',', '||', '|'], answer: 3,
      explanation: 'Syntax: catch (IOException | SQLException e). A single vertical bar.',
      whyWrong: ['& is used for intersection types in generics bounds, not catch.', 'Commas are not allowed in a catch clause.', '|| is logical OR for booleans.', ''],
    },
    {
      difficulty: 'BASIC', question: 'In what order should catch blocks for related exceptions be written?',
      options: ['Most specific (subclass) first, most general (superclass) last', 'Most general first', 'Alphabetical order', 'Any order, Java sorts them'], answer: 0,
      explanation: 'A parent catch would swallow its children, making later child catches unreachable (compile error).',
      whyWrong: ['', 'That causes "exception X has already been caught".', 'Names do not matter; class hierarchy does.', 'Java does not reorder catches; it reports an error.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `try {
    int x = 10 / 0;
} catch (Exception e) {
    System.out.println("E");
} catch (ArithmeticException e) {
    System.out.println("A");
}`,
      options: ['Prints E', 'Prints A', 'Compilation error: exception ArithmeticException has already been caught', 'Prints E then A'], answer: 2,
      explanation: 'ArithmeticException is a subclass of Exception, so the second catch is unreachable. javac rejects it.',
      whyWrong: ['It never runs; it does not compile.', 'It does not compile, and A would come first only if ordered correctly.', '', 'Only one catch can ever run, and this does not compile anyway.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `try {
    int[] a = new int[2];
    a[5] = 1;
    System.out.print("T ");
} catch (ArithmeticException e) {
    System.out.print("A ");
} catch (RuntimeException e) {
    System.out.print("R ");
} catch (Exception e) {
    System.out.print("E ");
} finally {
    System.out.print("F");
}`,
      options: ['T F', 'R F', 'R E F', 'A R E F'], answer: 1,
      explanation: 'a[5] throws ArrayIndexOutOfBoundsException, which is a RuntimeException. The first match is catch (RuntimeException), then finally. "T " is skipped because the exception happens before it.',
      whyWrong: ['The print after a[5] = 1 never runs.', '', 'Only the first matching catch runs, not Exception as well.', 'ArithmeticException does not match, and only one catch runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `try {
    Integer.parseInt("x");
} catch (NumberFormatException | NullPointerException e) {
    e = new NumberFormatException("changed");
    System.out.println(e.getMessage());
}`,
      options: ['Prints changed', 'Prints For input string: "x"', 'Compilation error: multi-catch parameter e may not be assigned', 'Throws NullPointerException'], answer: 2,
      explanation: 'A multi-catch parameter is implicitly final. Assigning to it is a compile error.',
      whyWrong: ['It would print this only in a single-type catch, where reassignment is allowed (but bad style).', 'The code does not compile.', '', 'It does not compile, so nothing is thrown.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you compile this?',
      code: `static void read() throws IOException {
    throw new FileNotFoundException("a.txt");
}
// in main:
try { read(); }
catch (FileNotFoundException | IOException e) {
    System.out.println("caught");
}`,
      options: ['Prints caught', 'Compilation error: alternatives in a multi-catch cannot be related by subclassing', 'Compiles with a warning only', 'Runtime error'], answer: 1,
      explanation: 'FileNotFoundException is a subclass of IOException. Listing both is redundant, so javac reports an error. Catch IOException alone.',
      whyWrong: ['It does not compile.', '', 'It is an error, not a warning.', 'It never gets to run.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `try {
    try {
        throw new IllegalArgumentException("bad");
    } catch (IllegalArgumentException e) {
        System.out.print("A ");
        throw new IllegalStateException("worse");
    } catch (IllegalStateException e) {
        System.out.print("B ");
    } finally {
        System.out.print("F ");
    }
} catch (RuntimeException e) {
    System.out.print("Outer:" + e.getMessage());
}`,
      options: ['A B F Outer:worse', 'A B F', 'A F Outer:worse', 'A Outer:worse F'], answer: 2,
      explanation: 'The exception thrown inside the first catch is not handled by the sibling catch (IllegalStateException). The inner finally runs, then the outer catch handles it.',
      whyWrong: ['Sibling catches only handle exceptions from the try block, so B never prints.', 'B is not printed, and the outer catch does run.', '', 'finally runs before the exception leaves the inner try statement.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens when you compile this?',
      code: `try {
    System.out.println("hi");
} catch (IOException e) {
    System.out.println("io");
}`,
      options: ['Prints hi', 'Prints hi then io', 'Compiles, but catch is dead code', 'Compilation error: exception IOException is never thrown in body of corresponding try statement'], answer: 3,
      explanation: 'For checked exceptions, the compiler verifies that the try block can actually throw them. println does not throw IOException. (catch (Exception e) would compile, because Exception also covers unchecked exceptions.)',
      whyWrong: ['It does not compile.', 'It does not compile, and the catch would not run anyway.', 'The compiler reports an error, not just dead code.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'load() declares throws FileNotFoundException, InterruptedException. Does run() compile, and what does main print?',
      code: `static void run(boolean f)
        throws FileNotFoundException, InterruptedException {
    try { load(f); }
    catch (Exception e) {
        System.out.println("log " + e.getClass().getSimpleName());
        throw e;
    }
}
// load(true) throws new FileNotFoundException("x")
// main: try { run(true); } catch (Exception e) {
//           System.out.println("main " + e.getMessage()); }`,
      options: ['Compile error: run must declare throws Exception', 'Compiles; prints "log FileNotFoundException" then "main x"', 'Compiles; prints only "main x"', 'Compile error: e is not effectively final'], answer: 1,
      explanation: 'Java 7 precise rethrow: since e is effectively final, the compiler knows it can only be FileNotFoundException or InterruptedException, so declaring those is enough.',
      whyWrong: ['Before Java 7 this would be required; precise rethrow removed the need.', '', 'The catch logs before rethrowing.', 'e is never reassigned, so it is effectively final.'],
    },
  ],
  keyDefinitions: [
    { term: 'Multiple catch blocks', meaning: 'Several catch clauses after one try, each for a different exception type.' },
    { term: 'First-match rule', meaning: 'The JVM runs only the first catch whose type matches the thrown exception.' },
    { term: 'Multi-catch', meaning: 'Java 7 syntax catch (A | B e) to handle unrelated types with one block.' },
    { term: 'Implicitly final', meaning: 'The multi-catch parameter cannot be reassigned.' },
    { term: 'Precise rethrow', meaning: 'Rethrowing an effectively final caught Exception only requires declaring the checked types the try can really throw.' },
  ],
  importantNotes: [
    'Specific → general. A parent before its child is a compile error ("has already been caught").',
    'Unrelated (sibling) exception types can be in any order.',
    'Only one catch runs per exception; finally runs after it.',
    'Multi-catch: no parent/child pairs, parameter is final, type is the common supertype.',
    'An exception thrown inside a catch block is not handled by sibling catches.',
    'A catch for a checked exception the try can never throw does not compile.',
  ],
  quickRevision: [
    'try { } catch (Child e) { } catch (Parent e) { } catch (Exception e) { } finally { }',
    'catch (NumberFormatException | ArithmeticException e) — same handling, unrelated types.',
    'Errors to remember: "has already been caught", "cannot be related by subclassing", "may not be assigned", "is never thrown in body".',
    'First match wins, exactly one catch runs.',
  ],
}
