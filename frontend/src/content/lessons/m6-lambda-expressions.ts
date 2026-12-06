import type { Lesson } from '../types'

export const lambdaExpressions: Lesson = {
  slug: 'm6-lambda-expressions',
  javaVersion: 'Java 8+ (var in lambda parameters: Java 11+)',
  readMinutes: 22,
  kidExplanation:
    'Imagine you want your friend to water your plants while you are on holiday. The old way: you write a long, formal letter — "Dear Friend, I hereby appoint you as Plant Waterer. Your duty is: pour water on the plants." The new way: you stick a small note on the fridge that just says "plants → water them". A lambda is that small sticky note. It is a tiny piece of "what to do" that you can hand to someone else, without all the formal letter-writing.',
  simplerExplanation:
    'A lambda is a mini-function with no name. You write the inputs, an arrow, and what to do with them: (a, b) -> a + b means "give me a and b, I give you back a + b". Another example: at a juice shop you do not hire a new chef for every order. You just hand over a slip: "orange → squeeze". The shop already knows what to do with a slip; the slip only says the part that changes. In Java, methods like sort() and forEach() are the shop, and the lambda is the slip.',
  definition:
    'A lambda expression is an anonymous function: a short block of code with parameters, an arrow (->) and a body, which can be passed around as a value. A lambda can only be used where Java expects a functional interface (an interface with exactly one abstract method); the lambda becomes the implementation of that one method.',
  why: [
    'To remove the boilerplate of anonymous inner classes: 6 lines of new Comparator<String>() { ... } become one line (a, b) -> a.compareTo(b).',
    'To pass behaviour as data: "what to do" (filter rule, sort rule, action) can be given to a method as an argument.',
    'They are the foundation of the Stream API (filter, map, reduce), Optional, CompletableFuture and almost every modern Java library.',
    'Code reads closer to the intent: names.forEach(n -> System.out.println(n)) says exactly what happens.',
    'They are cheaper than anonymous classes: no extra .class file per lambda and no new object needed for non-capturing lambdas.',
  ],
  realWorld: {
    title: 'Instructions for a food-delivery rider',
    text: 'The delivery app (the method) already knows how to pick up and drop off orders. For each order, the restaurant only adds a short instruction: "ring the bell → leave at door". That instruction is the lambda — the small part that changes from order to order. The app\'s fixed process is the method that receives it, like list.sort(...) receiving a comparison rule.',
  },
  internal: [
    'The compiler first finds the target type: the functional interface that the lambda is being assigned or passed to (e.g. Comparator<String> for list.sort). This is called target typing. The same lambda text can become a Runnable in one place and a Callable in another.',
    'The lambda\'s parameter types and return type are inferred from that interface\'s single abstract method. That is why (a, b) -> a.compareTo(b) needs no types: Comparator<String>.compare(String, String) supplies them.',
    'The body is compiled into a private method inside the enclosing class (named something like lambda$run$0). No separate .class file is written for the lambda, unlike an anonymous class (Outer$1.class).',
    'At the place where the lambda appears, the compiler emits an invokedynamic instruction. The first time it runs, LambdaMetafactory builds (at runtime) a small class that implements the functional interface and calls the private method.',
    'A non-capturing lambda (uses no outside variables) is usually created once and reused. A capturing lambda copies the values of the variables it uses into the generated object, which is why those local variables must be final or effectively final.',
    '"this" inside a lambda means the enclosing object, because the lambda body is just a method of the enclosing class. Inside an anonymous class, "this" means the anonymous class object itself.',
  ],
  syntax: {
    code: `// (parameters) -> expression
// (parameters) -> { statements; return value; }

Runnable r            = () -> System.out.println("hi");   // no params
Consumer<String> c    = s -> System.out.println(s);       // one param, () optional
Comparator<String> cmp = (a, b) -> a.compareTo(b);        // two params, () required
BinaryOperator<Integer> add = (Integer x, Integer y) -> x + y;  // explicit types
BinaryOperator<Integer> mul = (var x, var y) -> x * y;          // Java 11+: var
Function<Integer, Integer> sq = n -> {                     // block body
    int result = n * n;
    return result;                                         // return needed in braces
};`,
    note: 'Single expression: no braces, no return, no semicolon inside. Block body: braces, statements end with ;, and return if a value is expected. Either all parameters have types, all use var, or none do.',
  },
  example: {
    title: 'From anonymous class to lambda, syntax variants, capture and this',
    code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.function.BiFunction;

public class LambdaDemo {
    private String name = "LambdaDemo";

    void run() {
        List<String> names = new ArrayList<>(Arrays.asList("Ravi", "Asha", "Kiran"));

        // 1. Old way: anonymous inner class
        names.sort(new Comparator<String>() {
            @Override
            public int compare(String a, String b) {
                return a.compareTo(b);
            }
        });
        System.out.println("Anonymous class: " + names);

        // 2. Lambda: longest name first
        names.sort((a, b) -> b.length() - a.length());
        System.out.println("Lambda: " + names);

        // 3. Syntax variants
        Runnable hello = () -> System.out.println("No parameters");
        BiFunction<Integer, Integer, Integer> add = (x, y) -> x + y;
        BiFunction<Integer, Integer, Integer> max = (Integer x, Integer y) -> {
            int bigger = x > y ? x : y;
            return bigger;
        };
        hello.run();
        System.out.println("add = " + add.apply(3, 4) + ", max = " + max.apply(3, 4));

        // 4. Capturing an effectively final local variable
        String prefix = "Hi ";
        names.forEach(n -> System.out.println(prefix + n));

        // 5. 'this' inside a lambda is the enclosing object
        Runnable who = () -> System.out.println("this.name = " + this.name);
        who.run();
    }

    public static void main(String[] args) {
        new LambdaDemo().run();
    }
}`,
    output: `Anonymous class: [Asha, Kiran, Ravi]
Lambda: [Kiran, Asha, Ravi]
No parameters
add = 7, max = 4
Hi Kiran
Hi Asha
Hi Ravi
this.name = LambdaDemo`,
    lineByLine: [
      { lines: '1-5', text: 'Imports. Comparator is the functional interface used by sort(); BiFunction comes from java.util.function.' },
      { lines: '8', text: 'An instance field, used later to show what "this" means inside a lambda.' },
      { lines: '11', text: 'A mutable list (Arrays.asList alone is fixed-size, but sorting it would also work).' },
      { lines: '14-19', text: 'The pre-Java 8 style: an anonymous class that implements Comparator<String>. Six lines for one real line of logic (line 17). The compiler writes this to a separate file, LambdaDemo$1.class.' },
      { lines: '20', text: 'Alphabetical order: [Asha, Kiran, Ravi].' },
      { lines: '23', text: 'The same kind of rule as a lambda. Target type is Comparator<String>, so a and b are inferred as String. Longest first; Asha and Ravi tie at 4 letters and List.sort is stable, so they keep their current order.' },
      { lines: '27', text: 'No parameters: empty brackets () are required. Target type Runnable (void run()).' },
      { lines: '28', text: 'Two parameters, types inferred, expression body: the value of x + y is returned automatically.' },
      { lines: '29-32', text: 'Explicit parameter types and a block body. Inside braces you must write return yourself.' },
      { lines: '33-34', text: 'A lambda does nothing until its interface method (run, apply) is called.' },
      { lines: '37-38', text: 'prefix is never changed after it is assigned, so it is effectively final and the lambda may capture it. Reassigning prefix anywhere would be a compile error.' },
      { lines: '41', text: 'this refers to the LambdaDemo object, not to the lambda. An anonymous class would have its own this.' },
      { lines: '45-47', text: 'main creates an object and calls run(), because "this" cannot be used in a static context.' },
    ],
  },
  execution: [
    'main() creates a LambdaDemo object (name = "LambdaDemo") and calls run().',
    'The list [Ravi, Asha, Kiran] is created. sort() receives the anonymous Comparator object and calls compare() repeatedly → [Asha, Kiran, Ravi].',
    'At line 23 the JVM runs invokedynamic: the first time, LambdaMetafactory creates a Comparator implementation that calls the hidden method lambda$run$0. sort() calls it → [Kiran, Asha, Ravi].',
    'Lines 27-32 only create the lambda objects; nothing is printed yet.',
    'hello.run() prints "No parameters". add.apply(3, 4) gives 7, max.apply(3, 4) gives 4.',
    'forEach calls the capturing lambda once per element; the captured value "Hi " is stored inside the lambda object → three "Hi ..." lines.',
    'who.run() prints this.name, which is the field of the enclosing LambdaDemo object → "this.name = LambdaDemo".',
  ],
  diagram: {
    title: 'Anonymous class vs lambda: what the compiler produces',
    ascii: `  SOURCE                                   COMPILED OUTPUT
  ───────────────────────────────────      ──────────────────────────────────────
  new Comparator<String>() {          ──▶  LambdaDemo$1.class  (a real class file)
      public int compare(a, b) {...}         new LambdaDemo$1() each time it runs
  }                                          'this' = the LambdaDemo$1 object

  (a, b) -> b.length() - a.length()   ──▶  private static int lambda$run$0(a, b)
                                             inside LambdaDemo.class
                                           + invokedynamic at the call site
                                                    │ first call only
                                                    ▼
                                           LambdaMetafactory builds a hidden class
                                           implementing Comparator at runtime
                                           'this' = the enclosing LambdaDemo object

  Lambda shape:   ( params )   ->   expression           (value returned automatically)
                  ( params )   ->   { statements; return x; }`,
  },
  mistakes: [
    { mistake: 'Changing a captured local variable: int count = 0; list.forEach(s -> count++); → "local variables referenced from a lambda expression must be final or effectively final".', fix: 'Do not mutate locals from a lambda. Use a stream operation (list.stream().count()), an AtomicInteger, or a field. Better still, write the code without side effects.' },
    { mistake: 'Writing braces without return: x -> { x * 2 } does not compile.', fix: 'Either drop the braces (x -> x * 2) or write a full statement (x -> { return x * 2; }).' },
    { mistake: 'Using a parameter name that already exists in the method: int x = 1; Function<Integer, Integer> f = x -> x + 1; → "variable x is already defined".', fix: 'Lambda parameters live in the enclosing scope, unlike anonymous class parameters. Pick a different name.' },
    { mistake: 'Mixing styles in the parameter list: (var a, b) -> a + b or (String a, b) -> ... .', fix: 'All parameters must follow one style: all inferred, all explicitly typed, or all var (Java 11+).' },
    { mistake: 'Assigning a lambda to Object or var: Object o = () -> {}; or var r = () -> {}; → compile error.', fix: 'A lambda needs a functional interface as its target type: Runnable r = () -> {}; or cast: (Runnable) () -> {}.' },
    { mistake: 'Expecting "this" inside a lambda to mean the lambda (as in an anonymous class).', fix: 'In a lambda, this is the enclosing instance. If you need an object with its own state or this, use an anonymous or named class.' },
    { mistake: 'Writing long, multi-line lambdas with business logic inside a stream chain.', fix: 'Move the logic to a well-named private method and pass it as a method reference. Short lambdas are easier to read, test and debug.' },
  ],
  realTimeUsage: [
    'Spring Data JPA services use lambdas with Optional: repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found")). The lambda delays creating the exception until it is really needed.',
    'Spring Security 6 configures HTTP security with the lambda DSL: http.authorizeHttpRequests(auth -> auth.requestMatchers("/api/public/**").permitAll().anyRequest().authenticated()).',
    'Stream pipelines in service layers: employees.stream().filter(e -> e.getSalary() > 50000).map(e -> e.getName()).toList() (Stream.toList() is Java 16+).',
    'Background work and async calls: executor.submit(() -> sendEmail(order)) and CompletableFuture.supplyAsync(() -> paymentClient.charge(order)).',
    'Spring JdbcTemplate maps rows with a lambda RowMapper: jdbcTemplate.query(sql, (rs, rowNum) -> new Employee(rs.getLong("id"), rs.getString("name"))).',
    'Event and callback hooks, e.g. ApplicationRunner as a @Bean: return args -> log.info("App started").',
  ],
  interview: [
    {
      q: 'What is a lambda expression and where can it be used?',
      a: 'A lambda is an anonymous function — parameters, an arrow and a body — that can be passed as a value. It can only be used where the target type is a functional interface (one abstract method), e.g. Runnable, Comparator, Predicate. The compiler infers parameter and return types from that interface\'s method. The same lambda text can match different interfaces depending on context; this is called target typing.',
      followUps: ['Can you assign a lambda to a variable of type Object?', 'What happens if two overloaded methods both accept a functional interface that fits the lambda?', 'Can a lambda throw a checked exception?'],
    },
    {
      q: 'Why must local variables used inside a lambda be final or effectively final?',
      a: 'A lambda can outlive the method that created it (for example, it can run later on another thread). Local variables live on the stack and disappear when the method ends, so the lambda captures a copy of the value, not the variable. If the variable could change afterwards, the copy and the original would disagree, so Java forbids it at compile time. Effectively final means it is never reassigned after initialisation, even without the final keyword. Fields and array elements are not restricted, because the lambda reaches them through a reference.',
      followUps: ['Why does an int[] or AtomicInteger "work around" the rule, and why is that often a bad idea?', 'Did anonymous classes have the same rule before Java 8?'],
    },
    {
      q: 'What are the differences between a lambda and an anonymous inner class?',
      a: '(1) this: in a lambda it is the enclosing object; in an anonymous class it is the anonymous object. (2) An anonymous class can implement an interface with several abstract methods or extend an abstract/concrete class; a lambda only implements a functional interface. (3) An anonymous class can have fields and state; a lambda cannot. (4) Lambda parameters cannot shadow local variables of the enclosing method; anonymous class members can. (5) Compilation: an anonymous class creates a separate .class file and a new object each time; a lambda becomes a private method plus an invokedynamic call site, and a non-capturing lambda is typically reused.',
      followUps: ['When would you still choose an anonymous class today?', 'Is a lambda an object?'],
    },
    {
      q: 'How does the JVM implement lambdas internally?',
      a: 'javac moves the lambda body into a private synthetic method (e.g. lambda$main$0) in the same class and puts an invokedynamic instruction where the lambda is created. On the first execution, the bootstrap method LambdaMetafactory.metafactory generates a small hidden class at runtime that implements the functional interface and forwards to the synthetic method. Later executions reuse the linked call site. This avoids generating .class files at compile time and lets the JVM change the strategy in future versions without recompiling code.',
      followUps: ['What is invokedynamic and which other Java feature uses it? (Hint: string concatenation since Java 9.)', 'Why does a stack trace from a lambda show a name like lambda$main$0?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which is a valid lambda for Runnable (void run())?',
      options: ['-> System.out.println("hi")', '() -> System.out.println("hi")', '() => System.out.println("hi")', 'void () -> System.out.println("hi")'], answer: 1,
      explanation: 'A lambda with no parameters needs empty brackets, then the arrow ->, then the body.',
      whyWrong: ['The parameter brackets cannot be left out when there are no parameters.', '', '=> is the JavaScript/C# arrow. Java uses ->.', 'A lambda never declares a return type.'],
    },
    {
      difficulty: 'BASIC', question: 'A lambda expression can be assigned to a variable of which type?',
      options: ['Any class type', 'Object', 'Any interface', 'A functional interface (exactly one abstract method)'], answer: 3,
      explanation: 'The target type of a lambda must be a functional interface; the lambda becomes the implementation of its single abstract method.',
      whyWrong: ['A lambda cannot extend or implement a class.', 'Object is not a functional interface: Object o = () -> {}; does not compile.', 'An interface with two abstract methods cannot be implemented by a lambda.', ''],
    },
    {
      difficulty: 'BASIC', question: 'When must you write the return keyword in a lambda?',
      options: ['Always, when a value is returned', 'Never; lambdas cannot use return', 'When the body is a block in braces { } and a value must be returned', 'Only when there are two or more parameters'], answer: 2,
      explanation: 'An expression body (x -> x * 2) returns its value automatically. A block body ({ ... }) needs an explicit return statement.',
      whyWrong: ['Expression bodies return automatically without the keyword.', 'Block bodies can and must use return to give back a value.', '', 'The number of parameters has nothing to do with it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `public static void main(String[] args) {
    int count = 0;
    Runnable r = () -> count++;
    r.run();
}`,
      options: ['Compiles and count becomes 1', 'Compilation error: local variables referenced from a lambda must be final or effectively final', 'Runtime exception', 'Compiles, but count stays 0'], answer: 1,
      explanation: 'count++ modifies a captured local variable. Captured locals must be effectively final, so javac rejects it.',
      whyWrong: ['Captured locals cannot be modified.', '', 'The problem is caught at compile time.', 'It never gets to run.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] c = {0};
Runnable r = () -> c[0]++;
r.run();
r.run();
System.out.println(c[0]);`,
      options: ['0', '1', '2', 'Compilation error'], answer: 2,
      explanation: 'The variable c (the array reference) is effectively final; only an array element changes. Each run() increments c[0], so it becomes 2. This compiles, but such hidden side effects are usually a code smell.',
      whyWrong: ['The lambda runs twice and changes the shared array.', 'run() is called two times.', '', 'c itself is never reassigned, so the capture rule is satisfied.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which lambda for BinaryOperator<Integer> does NOT compile?',
      options: ['(x, y) -> x + y', '(Integer x, Integer y) -> x + y', '(var x, var y) -> x + y', '(var x, y) -> x + y'], answer: 3,
      explanation: 'All parameters must use the same style. Mixing var and an inferred parameter gives "invalid lambda parameter declaration". var in lambda parameters itself is allowed since Java 11.',
      whyWrong: ['Implicit types are fine.', 'Explicit types are fine.', 'All-var is valid since Java 11 (useful when you want to add annotations like @NonNull var x).', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Outer {
    public String toString() { return "Outer"; }
    void test() {
        Runnable lam = () -> System.out.print(this + " ");
        Runnable anon = new Runnable() {
            public void run() { System.out.print(this + " "); }
            public String toString() { return "Anon"; }
        };
        lam.run();
        anon.run();
    }
    public static void main(String[] a) { new Outer().test(); }
}`,
      options: ['Outer Anon', 'Anon Anon', 'Outer Outer', 'Anon Outer'], answer: 0,
      explanation: 'Inside the lambda, this is the enclosing Outer object. Inside the anonymous class, this is the anonymous object, whose toString() returns "Anon".',
      whyWrong: ['', 'A lambda does not create its own this.', 'An anonymous class has its own this.', 'The order is reversed: the lambda gives Outer.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A class contains three lambdas and one anonymous inner class. How many .class files does javac produce for it?',
      options: ['1', '2', '4', '5'], answer: 1,
      explanation: 'The outer class gets one file and the anonymous class gets Outer$1.class. The three lambdas become private methods inside the outer class; their implementing classes are generated at runtime through invokedynamic.',
      whyWrong: ['The anonymous class always gets its own file.', '', 'Lambdas do not produce .class files.', 'Lambdas do not produce .class files.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Java require captured local variables to be effectively final?',
      options: ['Lambdas run faster when variables are final', 'The lambda stores a copy of the value and may run after the method returns (even on another thread), so allowing changes would make the copy and the variable disagree', 'Because local variables are stored on the heap', 'It is required only for lambdas that run on the main thread'], answer: 1,
      explanation: 'Locals live in the method\'s stack frame. The lambda captures their values; forbidding reassignment keeps the copy consistent and avoids data races on stack variables.',
      whyWrong: ['Performance is not the reason.', '', 'Local variables live on the stack, which is exactly why a copy is needed.', 'The rule applies to every lambda, regardless of thread.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring service, why is orElseThrow(() -> new NotFoundException(...)) preferred over orElse(...)-style eager code for building the exception?',
      options: ['The lambda (a Supplier) is called only when the Optional is empty, so the exception object is created only when needed', 'Lambdas are required by Spring Data JPA', 'orElseThrow without a lambda is not allowed', 'The lambda makes the database call asynchronous'], answer: 0,
      explanation: 'A lambda is deferred code: the Supplier runs only if the value is missing. Building an exception (with its stack trace) is not free, so laziness avoids wasted work.',
      whyWrong: ['', 'Spring Data does not require lambdas.', 'Java 10+ also has orElseThrow() with no argument, which throws NoSuchElementException.', 'The lambda has nothing to do with async execution.'],
    },
  ],
  keyDefinitions: [
    { term: 'Lambda expression', meaning: 'An anonymous function (params) -> body that implements a functional interface\'s single abstract method.' },
    { term: 'Target type', meaning: 'The functional interface the lambda is assigned or passed to; it decides the lambda\'s parameter and return types.' },
    { term: 'Effectively final', meaning: 'A local variable that is never reassigned after initialisation, even without the final keyword. Only such locals can be captured.' },
    { term: 'Capturing lambda', meaning: 'A lambda that uses variables from the enclosing scope; their values are copied into the lambda object.' },
    { term: 'invokedynamic', meaning: 'A JVM instruction (Java 7) that links a call site at runtime; javac uses it to create lambda objects via LambdaMetafactory.' },
    { term: 'Expression body vs block body', meaning: 'x -> x * 2 returns automatically; x -> { return x * 2; } needs braces, semicolons and return.' },
  ],
  importantNotes: [
    'A lambda has no type of its own; it always needs a functional interface as its target (so var r = () -> {}; does not compile).',
    'One parameter without a type: brackets are optional (s -> ...). Zero or two+ parameters, or any explicit type: brackets are required.',
    'Do not mix parameter styles: all inferred, all typed, or all var (var since Java 11).',
    'Lambda parameters and local variables share the enclosing scope, so names cannot clash.',
    'Only effectively final locals can be captured; fields and array elements can be modified (but avoid hidden side effects).',
    'this inside a lambda = enclosing object. this inside an anonymous class = the anonymous object.',
    'No .class file per lambda: body → private method; creation → invokedynamic + LambdaMetafactory at runtime.',
    'The functional interfaces behind lambdas are covered in the next lesson; Comparator itself is covered in Module 4.',
  ],
  quickRevision: [
    'Syntax: () -> expr | x -> expr | (x, y) -> expr | (Type x, Type y) -> { ...; return v; }.',
    'Lambda = implementation of the ONE abstract method of a functional interface.',
    'Captured locals must be effectively final → compile error otherwise.',
    'Lambda this = outer object; anonymous class this = itself.',
    'Compiles to private method + invokedynamic; anonymous class compiles to Outer$1.class.',
    'Spring: orElseThrow(() -> ...), Security lambda DSL, JdbcTemplate RowMapper, executor.submit(() -> ...).',
  ],
}
