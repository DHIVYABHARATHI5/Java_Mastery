import type { Lesson } from '../types'

export const uncheckedExceptions: Lesson = {
  slug: 'm5-unchecked-exceptions',
  readMinutes: 19,
  kidExplanation:
    'Imagine you are pouring juice into a glass, but you forgot to put the glass on the table. The juice spills on the floor! Nobody needed to warn you "be careful, there might be no glass": it was your own mistake, and the fix is simple: always check the glass is there before pouring. Unchecked exceptions are like that spilled juice. They usually happen because of a mistake in the program (dividing by zero, using something that is empty), and the best fix is to check before you act, not to clean up afterwards.',
  simplerExplanation:
    'Unchecked exceptions are "careless mistake" problems. Java does not force you to prepare for them, because they should not happen in correct code. Think of a lift that says "Max 6 people". If 8 people squeeze in, the lift refuses to move (an exception). The lift company did not make every passenger sign a form beforehand; they expect you to count. Another example: asking a friend for "the 4th chocolate" from a box of 3. There is no 4th one. Asking for it was the mistake, just like reading index 3 of an array of length 3.',
  definition:
    'An unchecked exception is an instance of RuntimeException or any of its subclasses (Errors are also unchecked, but this lesson is about RuntimeExceptions). The compiler does not require you to catch or declare them. They usually indicate programming bugs or invalid use of an API: NullPointerException, ArithmeticException, ArrayIndexOutOfBoundsException, ClassCastException, NumberFormatException, IllegalArgumentException and IllegalStateException. The recommended approach is to prevent them with checks and validation rather than to catch them.',
  why: [
    'They are the exceptions you will see most often as a developer. Recognising each one and its message lets you fix bugs in minutes.',
    'If every possible NullPointerException or ArithmeticException were checked, almost every line of Java would need a try/catch. Making them unchecked keeps code readable.',
    'Your own validation code throws them: IllegalArgumentException for a bad parameter, IllegalStateException for calling a method at the wrong time. Knowing which to throw is part of writing good APIs.',
    'Modern frameworks (Spring, Hibernate, Jackson) use unchecked exceptions almost everywhere, so your custom business exceptions will usually extend RuntimeException.',
    'Since Java 14, NullPointerException messages tell you exactly which variable or method returned null, which changes how you debug.',
  ],
  realWorld: {
    title: 'Filling a railway reservation form',
    text: 'The booking clerk does not expect you to bring a legal plan for "what if I write the wrong age". She just checks the form: age is negative? She hands it back immediately: "invalid age" (IllegalArgumentException). You try to print a ticket before paying? "Not allowed yet" (IllegalStateException). These are mistakes in how the form is used, caught early by checking, not disasters that need an emergency plan.',
  },
  internal: [
    'RuntimeException extends Exception, but javac deliberately skips the catch-or-declare check for RuntimeException, Error and their subclasses.',
    'Many are thrown by the JVM itself: idiv by zero → ArithmeticException; reading array[i] with a bad index → ArrayIndexOutOfBoundsException; a failing checkcast → ClassCastException; using a null reference → NullPointerException.',
    'Others are thrown by library code that validates input: Integer.parseInt throws NumberFormatException; List.of(...).add throws UnsupportedOperationException; Iterator.remove() before next() throws IllegalStateException.',
    'Helpful NullPointerException messages (JEP 358): added in Java 14 behind -XX:+ShowCodeDetailsInExceptionMessages and turned on by default from Java 15. The JVM analyses the bytecode to say what was null, e.g. Cannot invoke "String.length()" because "<local1>" is null. Local variable names appear only if the class was compiled with -g; fields, method return values and array elements are always named.',
    'Floating-point division does not throw: 10 / 0.0 is Infinity and 0.0 / 0.0 is NaN. Only integer (int/long) division or remainder by zero throws ArithmeticException.',
    'Because unchecked exceptions are not part of the compile-time contract, document important ones with @throws in Javadoc so callers know about them.',
  ],
  syntax: {
    code: `// PREVENT with checks (preferred)
if (customer != null && customer.address() != null) { ... }
if (count != 0) { avg = total / count; }
if (i >= 0 && i < arr.length) { x = arr[i]; }
if (obj instanceof String s) { s.length(); }     // pattern matching, no ClassCastException

// FAIL FAST with your own unchecked exceptions
public void setAge(int age) {
    if (age < 0) throw new IllegalArgumentException("age must be >= 0, got " + age);
}
public void ship() {
    if (!paid) throw new IllegalStateException("cannot ship an unpaid order");
}
this.id = Objects.requireNonNull(id, "id must not be null");

// CATCH only where you can really do something (e.g. user input)
try {
    qty = Integer.parseInt(input);
} catch (NumberFormatException e) {
    showError("Please enter a number");
}`,
    note: 'No throws clause is needed for unchecked exceptions. Prevent bugs with checks; catch only at input boundaries or a central handler.',
  },
  example: {
    title: 'The most common unchecked exceptions and their messages',
    code: `import java.util.List;

public class UncheckedDemo {
    record Address(String city) { }
    record Customer(String name, Address address) { }

    static void setAge(int age) {
        if (age < 0) {
            throw new IllegalArgumentException("age must be >= 0, got " + age);
        }
    }

    static void ship(boolean paid) {
        if (!paid) {
            throw new IllegalStateException("cannot ship an unpaid order");
        }
    }

    static void run(String label, Runnable task) {
        try {
            task.run();
        } catch (RuntimeException e) {
            System.out.println(label + " -> " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        Customer c = new Customer("Ravi", null);
        int[] marks = {90, 80, 70};
        Object value = "hello";

        run("1", () -> System.out.println(c.address().city()));
        run("2", () -> System.out.println(10 / (marks.length - 3)));
        run("3", () -> System.out.println(marks[3]));
        run("4", () -> System.out.println((Integer) value));
        run("5", () -> Integer.parseInt("12a"));
        run("6", () -> setAge(-5));
        run("7", () -> ship(false));
        run("8", () -> List.of(1, 2).add(3));
        System.out.println("Program still running");
    }
}`,
    output: `1 -> NullPointerException: Cannot invoke "UncheckedDemo$Address.city()" because the return value of "UncheckedDemo$Customer.address()" is null
2 -> ArithmeticException: / by zero
3 -> ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3
4 -> ClassCastException: class java.lang.String cannot be cast to class java.lang.Integer (java.lang.String and java.lang.Integer are in module java.base of loader 'bootstrap')
5 -> NumberFormatException: For input string: "12a"
6 -> IllegalArgumentException: age must be >= 0, got -5
7 -> IllegalStateException: cannot ship an unpaid order
8 -> UnsupportedOperationException: null
Program still running`,
    lineByLine: [
      { lines: '4-5', text: 'Two small records (Java 16+). Customer holds an Address, which may be null.' },
      { lines: '7-11', text: 'setAge() validates its argument and throws IllegalArgumentException for a bad value: "you passed me something wrong".' },
      { lines: '13-17', text: 'ship() throws IllegalStateException: the argument type is fine, but the object/system is not in the right state for this operation.' },
      { lines: '19-25', text: 'run() executes a task and catches any RuntimeException, printing its simple class name and message. Runnable.run() declares no checked exceptions, which is fine because all of these are unchecked. (Catching broadly here is only for the demo.)' },
      { lines: '28-30', text: 'Test data: a customer without an address, an array of length 3, and an Object that is really a String.' },
      { lines: '32', text: 'c.address() returns null, and calling .city() on null throws NullPointerException. The helpful message names the method that returned null. UncheckedDemo$Address is the binary name of the nested record.' },
      { lines: '33', text: 'marks.length - 3 is 0, and integer division by zero throws ArithmeticException "/ by zero".' },
      { lines: '34', text: 'Valid indexes are 0..2, so marks[3] throws ArrayIndexOutOfBoundsException with the index and length in the message.' },
      { lines: '35', text: 'value really holds a String, so casting it to Integer throws ClassCastException at runtime. The compiler allowed it because value is declared as Object.' },
      { lines: '36', text: '"12a" is not a valid int, so parseInt throws NumberFormatException (a subclass of IllegalArgumentException).' },
      { lines: '37-38', text: 'Our own validation methods throw IllegalArgumentException and IllegalStateException with clear messages.' },
      { lines: '39', text: 'List.of() returns an immutable list, so add() throws UnsupportedOperationException. It was created without a message, so getMessage() is null.' },
      { lines: '40', text: 'Every exception was caught inside run(), so main reaches the last line.' },
    ],
  },
  execution: [
    'main creates the test data. Nothing fails yet: creating a Customer with a null address is allowed.',
    'Task 1: c.address() returns null; invoking city() on null makes the JVM throw NullPointerException with a computed, helpful message. run() catches and prints it.',
    'Task 2: 10 / 0 with ints → ArithmeticException. Task 3: index 3 on a length-3 array → ArrayIndexOutOfBoundsException.',
    'Task 4: the checkcast to Integer fails because the object is a String → ClassCastException with both class names and their module/loader.',
    'Task 5: Integer.parseInt("12a") → NumberFormatException. Tasks 6 and 7: our own guard clauses throw IllegalArgumentException and IllegalStateException.',
    'Task 8: the immutable list rejects add() with UnsupportedOperationException (message null).',
    'Notice that main has no throws clause and no try/catch of its own: the compiler never required one, because all of these are unchecked.',
  ],
  diagram: {
    title: 'Unchecked exceptions: where they come from and how to prevent them',
    ascii: `                 Exception
                     │
              RuntimeException   ◀── compiler does NOT force catch/throws
   ┌──────────┬──────┴────┬─────────────┬─────────────────┬──────────────────┐
  NPE    Arithmetic   ClassCast   IndexOutOfBounds  IllegalArgument   IllegalState
                                      │                  │
                         ArrayIndexOutOfBounds    NumberFormat

 ┌───────────────────────────────┬──────────────────────────┬──────────────────────────────┐
 │ Exception                     │ Typical cause            │ Prevent with                 │
 ├───────────────────────────────┼──────────────────────────┼──────────────────────────────┤
 │ NullPointerException          │ using a null reference   │ null checks, Optional,       │
 │                               │                          │ Objects.requireNonNull       │
 │ ArithmeticException           │ int / 0 or int % 0       │ check divisor != 0           │
 │ ArrayIndexOutOfBoundsException│ index < 0 or >= length   │ i < arr.length, for-each     │
 │ ClassCastException            │ wrong downcast           │ instanceof pattern, generics │
 │ NumberFormatException         │ parsing non-numeric text │ validate input, catch at UI  │
 │ IllegalArgumentException      │ bad parameter value      │ (you throw it) guard clauses │
 │ IllegalStateException         │ wrong time / wrong state │ (you throw it) state checks  │
 └───────────────────────────────┴──────────────────────────┴──────────────────────────────┘

 ┌──────────────────────┬────────────────────────────┬──────────────────────────────┐
 │                      │ CHECKED                    │ UNCHECKED                    │
 ├──────────────────────┼────────────────────────────┼──────────────────────────────┤
 │ Extends              │ Exception (not Runtime...) │ RuntimeException (or Error)  │
 │ Compiler forces      │ catch or declare           │ nothing                      │
 │ Usually means        │ outside problem (I/O, DB)  │ programming bug / misuse     │
 │ Examples             │ IOException, SQLException  │ NPE, IAE, ISE, AIOOBE        │
 │ Best response        │ handle / recover / wrap    │ prevent; fix the bug         │
 │ Spring style         │ translated to unchecked    │ used everywhere              │
 └──────────────────────┴────────────────────────────┴──────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Wrapping code in try { ... } catch (NullPointerException e) { } to "fix" an NPE.', fix: 'The NPE is a symptom of a bug. Find why the value is null and fix it: validate input, initialise fields, use Optional for values that may legitimately be absent.' },
    { mistake: 'Writing for (int i = 0; i <= arr.length; i++).', fix: 'The last valid index is length - 1. Use i < arr.length, or a for-each loop, which cannot go out of bounds.' },
    { mistake: 'Throwing a generic RuntimeException("error") from your own validation code.', fix: 'Throw the precise type with a helpful message: IllegalArgumentException("age must be >= 0, got -5") or IllegalStateException("order already shipped").' },
    { mistake: 'Downcasting without checking: (Dog) animal.', fix: 'Use pattern matching: if (animal instanceof Dog d) { d.bark(); }. Better still, use generics or polymorphism so no cast is needed.' },
    { mistake: 'Assuming unboxing is safe: int total = map.get("x"); when the key is missing.', fix: 'map.get returns null for a missing key, and unboxing null throws NullPointerException. Use map.getOrDefault("x", 0).' },
  ],
  realTimeUsage: [
    'Spring Boot projects define business exceptions such as ResourceNotFoundException extends RuntimeException and map them to HTTP status codes in a @RestControllerAdvice (404, 400, 409...).',
    'Bean Validation (@Valid, @NotNull, @Min on request DTOs) rejects bad input before it reaches your code; Spring then throws MethodArgumentNotValidException, which is turned into a 400 response. This prevents many NPEs and IllegalArgumentExceptions deeper inside.',
    'Spring\'s own Assert utility (Assert.notNull, Assert.hasText, Assert.state) throws IllegalArgumentException and IllegalStateException; you see it in framework code and can use it in yours.',
    'Spring Data JPA repository methods return Optional<T> from findById, steering you away from NullPointerException: repo.findById(id).orElseThrow(() -> new ResourceNotFoundException(...)).',
    'Jackson throws unchecked exceptions when JSON does not match a DTO; Spring wraps them in HttpMessageNotReadableException and returns 400 Bad Request.',
  ],
  interview: [
    {
      q: 'What are unchecked exceptions? Give five examples.',
      a: 'Unchecked exceptions are RuntimeException and its subclasses (and, strictly, Errors). The compiler does not force you to catch or declare them. They usually indicate programming errors or API misuse. Examples: NullPointerException, ArithmeticException, ArrayIndexOutOfBoundsException, ClassCastException, NumberFormatException, IllegalArgumentException, IllegalStateException, UnsupportedOperationException, ConcurrentModificationException.',
      followUps: ['Why did Java designers make them unchecked?', 'Is RuntimeException a subclass of Exception?'],
    },
    {
      q: 'What is the difference between checked and unchecked exceptions?',
      a: 'Checked exceptions (Exception subclasses not under RuntimeException) are verified by the compiler: you must catch or declare them. They represent recoverable conditions outside the program\'s control, like IOException. Unchecked exceptions (RuntimeException subclasses) are not verified at compile time and usually represent bugs, like NullPointerException. At runtime both behave identically; the difference is purely a compiler rule and a design intention.',
      followUps: ['Which would you use for a custom business exception, and why?', 'Can a method declare an unchecked exception in throws?'],
    },
    {
      q: 'When do you throw IllegalArgumentException versus IllegalStateException?',
      a: 'IllegalArgumentException when a caller passes an invalid argument: setAge(-5), a null where not allowed (though Objects.requireNonNull throws NullPointerException for that by convention). IllegalStateException when the arguments are fine but the object is not in the right state for the call: shipping an unpaid order, calling Iterator.remove() before next(), using a closed resource.',
      followUps: ['What does Objects.requireNonNull throw?', 'What is fail-fast?'],
    },
    {
      q: 'What are helpful NullPointerExceptions?',
      a: 'Introduced by JEP 358 in Java 14 (behind a flag) and enabled by default since Java 15, they make the JVM describe what was null, for example: Cannot invoke "Address.city()" because the return value of "Customer.address()" is null. Before that, the message was just null and you had to guess which part of a chain like a.b().c() was null. Local variable names show only if compiled with -g; otherwise you see <local1>.',
      followUps: ['How do you avoid NPEs in a chain of getters? (Optional.map chain, null checks, validation at boundaries)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Unchecked exceptions are subclasses of which class?',
      options: ['IOException', 'RuntimeException', 'Throwable directly', 'SQLException'], answer: 1,
      explanation: 'RuntimeException and its subclasses (plus Errors) are unchecked.',
      whyWrong: ['IOException is checked.', '', 'Throwable itself and direct subclasses outside Error/RuntimeException are checked.', 'SQLException is checked.'],
    },
    {
      difficulty: 'BASIC', question: 'What is thrown?',
      code: `int[] a = new int[3];
a[3] = 1;`,
      options: ['NullPointerException', 'IllegalArgumentException', 'ArrayIndexOutOfBoundsException', 'Nothing; a[3] is created automatically'], answer: 2,
      explanation: 'Valid indexes are 0, 1 and 2. The message is "Index 3 out of bounds for length 3".',
      whyWrong: ['The array exists, so it is not null.', 'Array indexing throws a more specific exception.', '', 'Java arrays have a fixed size and never grow.'],
    },
    {
      difficulty: 'BASIC', question: 'What does Integer.parseInt("abc") throw?',
      options: ['NumberFormatException', 'ClassCastException', 'ArithmeticException', 'It returns 0'], answer: 0,
      explanation: '"abc" is not a valid integer. The message is: For input string: "abc".',
      whyWrong: ['', 'No cast is happening.', 'No arithmetic is happening.', 'parseInt never silently returns a default.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `String s = null;
System.out.println(s + "x");
System.out.println(10 / 0.0);`,
      options: ['NullPointerException', 'x / ArithmeticException', 'nullx / ArithmeticException', 'nullx / Infinity'], answer: 3,
      explanation: 'String concatenation converts null to "null"; no method is called on s. Floating-point division by zero gives Infinity, not an exception.',
      whyWrong: ['Concatenation does not dereference s.', 'null becomes the text "null", not an empty string.', 'Only integer division by zero throws ArithmeticException.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Does this compile?',
      code: `public class Main {
    static void m() {
        throw new IllegalStateException("x");
    }
    public static void main(String[] a) {
        System.out.println("compiles");
    }
}`,
      options: ['No: m() must declare throws IllegalStateException', 'Yes, and it prints "compiles"', 'No: unreachable code', 'Yes, but it throws IllegalStateException at startup'], answer: 1,
      explanation: 'IllegalStateException is unchecked, so no throws clause is needed. m() is never called, so nothing is thrown.',
      whyWrong: ['Unchecked exceptions do not need to be declared.', '', 'There is no code after the throw in m().', 'm() is never called.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What did helpful NullPointerException messages (JEP 358) add?',
      options: ['A message that says exactly what was null, e.g. "because the return value of "Customer.address()" is null"', 'Automatic replacement of null with default values', 'A compile-time error for every possible null', 'A checked version of NullPointerException'], answer: 0,
      explanation: 'Since Java 14 (default since 15), the JVM computes a description of the null expression from the bytecode.',
      whyWrong: ['', 'Java never substitutes defaults for null.', 'The compiler does not do null analysis like this.', 'NullPointerException is still unchecked.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<Integer> list = new ArrayList<>(List.of(1, 2));
Iterator<Integer> it = list.iterator();
try {
    it.remove();
} catch (RuntimeException e) {
    System.out.println(e.getClass().getSimpleName());
}`,
      options: ['NoSuchElementException', 'ConcurrentModificationException', 'IllegalStateException', 'Nothing; the first element is removed'], answer: 2,
      explanation: 'remove() is only allowed after next(). Calling it at the wrong time is the textbook IllegalStateException.',
      whyWrong: ['NoSuchElementException comes from next() when there are no more elements.', 'The list was not modified behind the iterator\'s back.', '', 'remove() needs a preceding next() call.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is thrown?',
      code: `Integer count = null;
int c = count;`,
      options: ['ClassCastException', 'NumberFormatException', 'Nothing; c becomes 0', 'NullPointerException'], answer: 3,
      explanation: 'Auto-unboxing calls count.intValue() behind the scenes, and calling a method on null throws NullPointerException.',
      whyWrong: ['No type conversion between classes happens.', 'Nothing is parsed from text.', 'Unboxing null never gives 0.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A teammate wraps a method in catch (NullPointerException e) { return null; }. What is the best review comment?',
      options: ['Good; catching NPE is best practice', 'Find and fix why the value is null (validation, Optional, requireNonNull); catching NPE hides the bug', 'Change it to catch (Throwable t)', 'Add throws NullPointerException to the method instead'], answer: 1,
      explanation: 'Unchecked exceptions usually signal bugs; prevention beats catching.',
      whyWrong: ['Catching NPE hides the real problem.', '', 'Even broader catching makes it worse.', 'Declaring an unchecked exception changes nothing about the bug.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `try {
    Objects.requireNonNull(null, "id must not be null");
} catch (RuntimeException e) {
    System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
}`,
      options: ['NullPointerException: id must not be null', 'IllegalArgumentException: id must not be null', 'IllegalStateException: id must not be null', 'Nothing is printed'], answer: 0,
      explanation: 'By convention Objects.requireNonNull throws NullPointerException with your message: fail fast at the point where the null enters.',
      whyWrong: ['', 'requireNonNull uses NullPointerException, not IllegalArgumentException.', 'It is about a null argument, not object state.', 'An exception is thrown and caught, so a line is printed.'],
    },
  ],
  keyDefinitions: [
    { term: 'Unchecked exception', meaning: 'RuntimeException or subclass (or Error); not checked by the compiler.' },
    { term: 'IllegalArgumentException', meaning: 'Thrown when a method receives an invalid argument value.' },
    { term: 'IllegalStateException', meaning: 'Thrown when a method is called at the wrong time / in the wrong object state.' },
    { term: 'Helpful NPE message', meaning: 'Java 14+ (default from 15) message describing exactly which expression was null.' },
    { term: 'Fail fast', meaning: 'Validate early and throw immediately, so bugs surface close to their cause.' },
  ],
  importantNotes: [
    'Unchecked does not mean "unimportant": an uncaught RuntimeException still kills the thread.',
    'Only integer division by zero throws; 10 / 0.0 is Infinity.',
    'NumberFormatException IS-A IllegalArgumentException.',
    'Local variable names appear in helpful NPE messages only when compiled with -g; otherwise "<local1>".',
    'Prefer prevention (checks, Optional, validation) over catching RuntimeExceptions.',
  ],
  quickRevision: [
    'Unchecked = RuntimeException family: NPE, Arithmetic, AIOOBE, ClassCast, NFE, IAE, ISE.',
    'No catch-or-declare rule; usually a bug → fix it.',
    'Throw IAE for bad arguments, ISE for bad state, NPE via requireNonNull for null arguments.',
    'Checked = outside problems you must plan for; unchecked = mistakes you should prevent.',
  ],
}
