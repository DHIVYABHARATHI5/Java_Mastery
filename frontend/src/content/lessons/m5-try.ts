import type { Lesson } from '../types'

export const tryBlock: Lesson = {
  slug: 'm5-try',
  javaVersion: 'Java 17+',
  readMinutes: 18,
  kidExplanation:
    'Imagine you are carrying a tray of glasses across the kitchen. Your mum says: "Try to carry them, and if one falls, I will be standing here with a broom." The try block is the "try to carry them" part. You walk step by step. If a glass falls at step 3, you stop walking right there: steps 4 and 5 never happen. Mum (the catch block) comes with the broom, cleans up, and then everyone carries on with the day.',
  simplerExplanation:
    'A try block is a "risky zone". You put the lines that might go wrong inside it. Java watches those lines. The moment one line breaks, Java jumps out of the zone and does not finish the rest of it. Another example: you are filling a water bottle at a tap. If the tap suddenly stops (problem!), you stop filling and do not screw the cap on as if the bottle were full. You go to the backup plan instead: another tap. The filling steps are the try block; the backup tap is the catch block.',
  definition:
    'A try block is a block of code marked with the try keyword whose exceptions can be handled. If a statement inside try throws an exception, the remaining statements in the try are skipped and control moves to a matching catch block (or to finally). A plain try must be followed by at least one catch, a finally, or both. Variables declared inside the try braces are local to that block.',
  why: [
    'To mark exactly which lines are risky, so the reader knows where an exception can come from.',
    'To stop one bad input (e.g. "abc" instead of a number) from crashing the whole program.',
    'To let the program continue normally after the problem is handled, for example moving on to the next record in a loop.',
    'To decide the scope of recovery: a small try around one line recovers only that line; a big try around many lines abandons all of them at once.',
    'It is the entry point of all exception handling. catch, finally and try-with-resources are all attached to a try.',
  ],
  realWorld: {
    title: 'Processing a stack of forms at a bank counter',
    text: 'A clerk processes 100 account-opening forms. For each form she "tries" to enter it into the system. If one form has an invalid date, she stops entering THAT form, puts it in the "rejected" tray (catch), and picks up the next form. She does not stop the whole day and she does not finish typing the broken form. That is exactly a try block inside a loop: one failure skips the rest of that form only.',
  },
  internal: [
    'The compiler turns try/catch into a normal sequence of bytecode plus an "exception table" for the method. Each entry says: if an exception of type X happens between bytecode position A and B, jump to handler position H.',
    'When there is no exception, a try block costs almost nothing: the code runs straight through and simply jumps over the catch code.',
    'When a statement throws, the JVM creates (or receives) the exception object, stops executing the current instruction, and looks up the exception table of the current method for an entry covering that position whose type matches.',
    'If it finds a match, the operand stack is cleared, the exception reference is pushed, and execution continues at the handler (the catch block). Every statement after the failing one in the try is skipped. There is no way to "resume" the try.',
    'If no entry matches, the method ends abruptly, its stack frame is popped, and the JVM repeats the search in the calling method. This is called stack unwinding.',
    'Variables declared inside the try braces live only in that block, so they cannot be used in catch, finally or after the try. Declare them before the try if you need them later.',
    'The compiler checks definite assignment: a variable assigned only inside the try is NOT definitely assigned after it, because the assignment might have been skipped.',
  ],
  syntax: {
    code: `// 1. try + catch
try {
    // risky statements
} catch (ExceptionType e) {
    // handle
}

// 2. try + finally (no catch)
try {
    // work
} finally {
    // always runs
}

// 3. try + catch + finally
try { ... } catch (ExceptionType e) { ... } finally { ... }

// 4. try-with-resources (needs neither catch nor finally)
try (var in = new FileInputStream("a.txt")) {
    // use in
}`,
    note: 'A plain try alone does not compile. It needs catch, finally, or both. Only try-with-resources may stand alone.',
  },
  example: {
    title: 'What gets skipped inside try, and a nested try',
    code: `public class TryDemo {
    public static void main(String[] args) {
        String[] inputs = {"42", "abc", "7"};
        for (String in : inputs) {
            int doubled = -1;
            try {
                System.out.println("Parsing: " + in);
                int n = Integer.parseInt(in);
                doubled = n * 2;
                System.out.println("Parsed OK");
            } catch (NumberFormatException e) {
                System.out.println("Bad number: " + e.getMessage());
            }
            System.out.println("doubled = " + doubled);
        }

        try {
            int[] arr = new int[2];
            try {
                arr[5] = 10;
                System.out.println("Never printed");
            } catch (ArithmeticException e) {
                System.out.println("Inner catch");
            }
            System.out.println("After inner try");
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Outer caught: " + e.getMessage());
        }
        System.out.println("Program ends");
    }
}`,
    output: `Parsing: 42
Parsed OK
doubled = 84
Parsing: abc
Bad number: For input string: "abc"
doubled = -1
Parsing: 7
Parsed OK
doubled = 14
Outer caught: Index 5 out of bounds for length 2
Program ends`,
    lineByLine: [
      { lines: '3', text: 'Three inputs. The middle one, "abc", is not a number.' },
      { lines: '4', text: 'Loop over each input. The try is INSIDE the loop, so a failure affects only one iteration.' },
      { lines: '5', text: 'doubled is declared BEFORE the try so it can still be used on line 14, after the try/catch.' },
      { lines: '6', text: 'Start of the risky zone.' },
      { lines: '7', text: 'Runs for every input, because it comes before the risky line.' },
      { lines: '8', text: 'The risky line. Integer.parseInt("abc") throws NumberFormatException. n is declared inside try, so it only exists in this block.' },
      { lines: '9-10', text: 'Skipped for "abc": once line 8 throws, the rest of the try never runs. doubled keeps its value -1.' },
      { lines: '11-13', text: 'Matching catch for NumberFormatException. Prints the message and the loop continues normally.' },
      { lines: '14', text: 'Runs for all three inputs, whether or not the try failed.' },
      { lines: '17', text: 'Outer try. It contains a second, nested try.' },
      { lines: '19-20', text: 'Inner try. arr has length 2, so arr[5] throws ArrayIndexOutOfBoundsException.' },
      { lines: '21', text: 'Skipped. Code after the failing line never runs.' },
      { lines: '22-24', text: 'The inner catch only handles ArithmeticException. That does not match, so the exception leaves the inner try/catch entirely.' },
      { lines: '25', text: 'Also skipped. The exception is still travelling outward, and this line is part of the outer try.' },
      { lines: '26-27', text: 'The outer catch matches ArrayIndexOutOfBoundsException and prints its message.' },
      { lines: '29', text: 'Normal flow resumes after the outer try/catch.' },
    ],
  },
  execution: [
    'Iteration 1, in = "42": line 7 prints "Parsing: 42"; parseInt returns 42; doubled = 84; "Parsed OK" is printed. No exception, so the catch is skipped. Line 14 prints "doubled = 84".',
    'Iteration 2, in = "abc": line 7 prints "Parsing: abc". parseInt throws NumberFormatException on line 8.',
    'The JVM looks for a handler covering line 8 and finds catch (NumberFormatException). Lines 9 and 10 are abandoned, never executed.',
    'The catch prints "Bad number: For input string: "abc"". Execution continues after the catch: line 14 prints "doubled = -1" because the assignment on line 9 was skipped.',
    'Iteration 3, in = "7": same as iteration 1, printing "doubled = 14".',
    'The outer try starts. The inner try runs arr[5] = 10, which throws ArrayIndexOutOfBoundsException.',
    'The JVM checks the inner catch: ArithmeticException does not match. The exception leaves the inner try, so line 25 ("After inner try") is skipped as well.',
    'The outer catch matches. It prints "Outer caught: Index 5 out of bounds for length 2". Then line 29 prints "Program ends".',
  ],
  diagram: {
    title: 'How control leaves a try block',
    ascii: `   try {
      stmt1;          ✓ runs
      stmt2;  ──✗──┐  exception thrown here
      stmt3;       │  ✗ skipped
      stmt4;       │  ✗ skipped
   }               │
   catch (X e) { ◀─┘  if the type matches X (or a subclass of X)
      handle;
   }
   nextStatement;  ◀── normal flow resumes here

  Nested try: the exception moves outward until something matches

  ┌ outer try ─────────────────────────────────┐
  │  ┌ inner try ──────────┐                   │
  │  │  arr[5] = 10;  ✗ ───┼──▶ inner catch?   │
  │  └─────────────────────┘    Arithmetic ✗   │
  │  "After inner try"   (skipped)     │       │
  └────────────────────────────────────┼───────┘
     outer catch (ArrayIndexOutOfBounds) ✓ ◀──┘`,
  },
  mistakes: [
    {
      mistake: 'Wrapping the whole method (50 lines) in one giant try.',
      fix: 'Keep the try small, around only the lines that can throw the exception you are handling. Big tries hide which line failed and skip a lot of good work when one line breaks.',
    },
    {
      mistake: 'Declaring a variable inside try and using it after the try: try { int count = load(); } ... print(count);',
      fix: 'Variables inside the braces are local to the try block. Declare the variable before the try (and give it a starting value) if you need it afterwards.',
    },
    {
      mistake: 'Expecting the rest of the try to continue after the exception is caught.',
      fix: 'Java never resumes a try. After the catch runs, execution continues AFTER the whole try/catch, not at the line following the one that failed.',
    },
    {
      mistake: 'Putting the try outside a loop when each item should be handled separately.',
      fix: 'If one bad record should not stop the others, put the try inside the loop body. If any failure should stop the whole batch, put it outside.',
    },
    {
      mistake: 'Writing a try with no catch and no finally.',
      fix: 'That does not compile. Add a catch, a finally, or use try-with-resources if you are only managing a resource.',
    },
    {
      mistake: 'Catching a checked exception that the try can never throw, e.g. catch (IOException e) around code that does no I/O.',
      fix: 'The compiler rejects it ("exception IOException is never thrown in body of corresponding try statement"). Only catch checked exceptions the try body can actually throw.',
    },
  ],
  realTimeUsage: [
    'Batch jobs (Spring Batch, scheduled @Scheduled jobs) process many records. A try inside the loop lets one bad record be logged and skipped while the rest are processed. Spring Batch formalises this as "skip" policies.',
    'Parsing user input or request parameters: try { LocalDate.parse(text); } catch (DateTimeParseException e) { ... } around just the parse call, so the error message can name the bad field.',
    'Calling an external REST API with RestTemplate or WebClient: a small try around the call lets you fall back to cached data when the remote service is down.',
    'In Spring Boot controllers you usually do NOT write try blocks at all. Exceptions propagate to a @RestControllerAdvice, and try is used only where the code can genuinely recover.',
    'Reading files or JDBC resources is normally written with try-with-resources, which is a special form of try that closes resources automatically.',
  ],
  interview: [
    {
      q: 'Can we write a try block without a catch block?',
      a: 'Yes. A try can be followed by only a finally (try-finally), which is used when you want cleanup but want the exception to propagate to the caller. A try-with-resources statement can even have no catch and no finally. But a plain try with neither catch nor finally is a compile error.',
      followUps: ['What happens to the exception in a try-finally with no catch?', 'Why can try-with-resources stand alone?'],
    },
    {
      q: 'If an exception occurs at line 3 of a 6-line try block, what happens to lines 4 to 6?',
      a: 'They are skipped and never executed. The JVM jumps straight to the first matching catch (or to finally, or out of the method if nothing matches). After the catch finishes, execution continues after the entire try/catch/finally statement. Java has no "resume" mechanism.',
      followUps: ['How would you make sure lines 4 to 6 still run for the other items in a list?', 'Where does the JVM store the information about which catch handles which lines?'],
    },
    {
      q: 'How much code should you put inside a try block?',
      a: 'As little as possible: only the statements that can throw the exception you plan to handle, plus statements that depend on their result. A small try makes the intent clear, gives precise error messages, and avoids accidentally catching exceptions from unrelated lines. Code that must not run if the risky step fails can stay inside the try.',
      followUps: ['Does a try block slow down the program when no exception happens?', 'When is a bigger try block acceptable?'],
    },
    {
      q: 'Why can we not use a variable declared inside try in the catch block?',
      a: 'The try braces form their own scope, so the variable does not exist outside them. Also, the exception might have happened before the variable was assigned. Declare it before the try. Then the compiler\'s definite-assignment rule may still force you to initialise it, because an assignment inside try might have been skipped.',
      followUps: ['What is "definite assignment"?', 'What is the scope of the exception parameter e in a catch?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'A plain try block (not try-with-resources) must be followed by:',
      options: ['Only a catch block', 'Only a finally block', 'At least one catch block, or a finally block, or both', 'Nothing; try can stand alone'],
      answer: 2,
      explanation: 'try-catch, try-finally and try-catch-finally are all valid. A lone try is a compile error.',
      whyWrong: ['try-finally without catch is also valid.', 'try-catch without finally is also valid.', '', 'A plain try alone does not compile. Only try-with-resources can stand alone.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `try {
    System.out.print("A");
    int x = 5 / 0;
    System.out.print("B");
} catch (ArithmeticException e) {
    System.out.print("C");
}
System.out.print("D");`,
      options: ['ABCD', 'ACD', 'AD', 'ABD'],
      answer: 1,
      explanation: '"A" prints, 5 / 0 throws, "B" is skipped, the catch prints "C", and execution continues to "D".',
      whyWrong: ['"B" comes after the failing line, so it is skipped.', '', 'The catch matches ArithmeticException, so "C" is printed.', 'B is skipped and the catch does run.'],
    },
    {
      difficulty: 'BASIC',
      question: 'If no exception is thrown inside the try block, what happens to the catch block?',
      options: ['It is skipped, and execution continues after the try/catch', 'It runs once anyway', 'The program throws an error', 'The try block runs again'],
      answer: 0,
      explanation: 'A catch block runs only when a matching exception is thrown in the try.',
      whyWrong: ['', 'catch is not like finally. It runs only on a matching exception.', 'Having no exception is the normal, happy path.', 'Java never repeats a try automatically.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this code is compiled?',
      code: `try {
    int count = 10;
} catch (Exception e) { }
System.out.println(count);`,
      options: ['Prints 10', 'Prints 0', 'Runtime exception', 'Compilation error: cannot find symbol count'],
      answer: 3,
      explanation: 'count is declared inside the try braces, so it is out of scope after the block.',
      whyWrong: ['The variable is not visible outside the try.', 'Local variables have no default value, and this one is not even in scope.', 'The problem is caught at compile time.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `try {
    try {
        String s = null;
        s.length();
    } catch (ArithmeticException e) {
        System.out.print("1");
    }
    System.out.print("2");
} catch (NullPointerException e) {
    System.out.print("3");
}
System.out.print("4");`,
      options: ['124', '34', '1234', '234'],
      answer: 1,
      explanation: 'The NPE does not match the inner catch, so it leaves the inner try and skips "2". The outer catch prints "3", then "4" prints.',
      whyWrong: ['The inner catch handles only ArithmeticException.', '', '"1" and "2" are both skipped.', '"2" is part of the outer try, after the failure point, so it is skipped.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `int value;
try {
    value = Integer.parseInt("12");
} catch (NumberFormatException e) {
    System.out.println("bad");
}
System.out.println(value);`,
      options: ['Compilation error: variable value might not have been initialized', 'Prints 12', 'Prints bad and then 0', 'Prints 12 when the parse works, 0 otherwise'],
      answer: 0,
      explanation: 'The compiler cannot be sure the assignment in try ran (the catch path skips it), so value is not definitely assigned. Fix: int value = 0;',
      whyWrong: ['', 'It never runs, because it does not compile.', 'Local variables never get automatic default values.', 'Locals have no default 0, and the compiler rejects the code anyway.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens when this is compiled?',
      code: `try {
    System.out.println("hi");
} catch (java.io.IOException e) {
    System.out.println("io");
}`,
      options: ['Prints hi', 'Prints hi then io', 'Compilation error', 'Runtime error'],
      answer: 2,
      explanation: 'IOException is a checked exception, and println cannot throw it. javac reports "exception IOException is never thrown in body of corresponding try statement". (catch (Exception e) would compile, because Exception includes unchecked exceptions.)',
      whyWrong: ['It does not compile.', 'It does not compile, and the catch would never run anyway.', '', 'The error is found at compile time.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `String[] a = {"1", "x", "3"};
int sum = 0;
try {
    for (String s : a) sum += Integer.parseInt(s);
} catch (NumberFormatException e) { }
System.out.println(sum);`,
      options: ['4', '1', '0', 'Compilation error'],
      answer: 1,
      explanation: 'The try wraps the whole loop. When "x" fails, the loop is abandoned, so "3" is never added. sum stays 1. Put the try inside the loop to get 4.',
      whyWrong: ['"3" would only be added if the try were inside the loop.', '', '"1" was added before the failure, and that addition is kept.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about try blocks is TRUE?',
      options: [
        'After a catch handles the exception, execution resumes at the line after the one that failed',
        'A try block makes code noticeably slower even when no exception occurs',
        'Variables declared in try are visible in the matching catch',
        'A try with only a finally block is valid and lets the exception propagate after cleanup',
      ],
      answer: 3,
      explanation: 'try-finally is valid. finally runs, and then the exception continues to the caller.',
      whyWrong: ['Java never resumes the try. Execution continues after the whole statement.', 'On the normal path a try costs almost nothing. Throwing is the expensive part.', 'The try braces are a separate scope.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A nightly job imports 10,000 customer rows. A few rows have bad dates. What is the best placement of the try?',
      options: [
        'Around the whole import, so one bad row stops everything',
        'Inside the loop around the parse/save of a single row, logging and counting failures',
        'No try at all. Let the JVM crash and restart the job',
        'Around System.exit() so the job always ends',
      ],
      answer: 1,
      explanation: 'A per-row try lets good rows be imported while bad ones are logged and skipped. This is the same idea as Spring Batch skip policies.',
      whyWrong: ['That throws away 9,990 good rows because of 10 bad ones.', '', 'Crashing gives no partial progress and no useful report.', 'Unrelated, and System.exit is not how you handle bad data.'],
    },
  ],
  keyDefinitions: [
    { term: 'try block', meaning: 'A block of statements whose exceptions can be caught by the attached catch blocks or followed by a finally.' },
    { term: 'Guarded region', meaning: 'The bytecode range covered by a try. The exception table maps this range to its handlers.' },
    { term: 'Exception table', meaning: 'Per-method table in the .class file listing [start, end, handler, type] entries used by the JVM to find a catch.' },
    { term: 'Nested try', meaning: 'A try inside another try (or inside a catch/finally). Unmatched exceptions move outward to the enclosing try.' },
    { term: 'Definite assignment', meaning: 'Compiler rule that a local variable must surely have a value before it is read. Assignments inside try do not count after it.' },
  ],
  importantNotes: [
    'The rest of the try is skipped from the failing line onward, and it is never resumed.',
    'Plain try needs catch, finally, or both. try-with-resources may stand alone.',
    'Variables declared inside try are not visible in catch, finally or after the block.',
    'An unmatched exception in an inner try moves to the outer try, skipping the rest of the outer try too.',
    'Catching a checked exception the try body cannot throw is a compile error. Exception and Throwable are allowed, because they include unchecked exceptions.',
    'Keep try blocks small and focused. Place them inside loops when each item should be handled independently.',
  ],
  quickRevision: [
    'try = risky zone. The first exception jumps out. The remaining lines are skipped.',
    'Valid shapes: try-catch, try-finally, try-catch-finally, try-with-resources.',
    'Declare variables before try if you need them afterwards. Initialise them for definite assignment.',
    'Nested try: the inner catch is checked first, then the outer one.',
    'try in a loop = per-item recovery. try around the loop = all-or-nothing.',
  ],
}
