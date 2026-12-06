import type { Lesson } from '../types'

export const functionalInterfaces: Lesson = {
  slug: 'm6-functional-interfaces',
  javaVersion: 'Java 8+ (String.repeat used in the example: Java 11+)',
  readMinutes: 22,
  kidExplanation:
    'Think of a socket on the wall. It has one shape of hole, and any plug that fits that one shape can go in — a lamp, a fan, a phone charger. A functional interface is a socket with exactly ONE hole (one job to do). A lambda is a plug. If the socket had two different holes, a single simple plug would not know which one to fill, so Java only lets lambdas plug into interfaces with exactly one job.',
  simplerExplanation:
    'A functional interface is a "job description" with only one task written on it, like "check this", "change this into that", or "give me something". A lambda is the worker who does that one task. Another example: a vending-machine slot that only accepts coins. Any coin works (lambdas), but it must be a coin — exactly one kind of input, one kind of job. Java already ships ready-made job descriptions in java.util.function: Predicate (check), Function (change), Consumer (use), Supplier (give).',
  definition:
    'A functional interface is an interface with exactly one abstract method (SAM: Single Abstract Method). It may also contain any number of default methods, static methods, and abstract methods that redeclare public methods of java.lang.Object (like equals or toString); none of those count. Lambdas and method references can only be assigned to functional interface types. The optional @FunctionalInterface annotation makes the compiler check the rule.',
  why: [
    'They give lambdas a type: a lambda is always an implementation of some functional interface.',
    'java.util.function gives you 43 ready-made interfaces, so you rarely need to create your own for common shapes (test, transform, consume, supply).',
    'APIs become flexible: a method that accepts Predicate<Employee> can filter by any rule the caller chooses.',
    'Default methods such as Predicate.and/negate and Function.andThen/compose let you build bigger behaviour from small pieces.',
    'Primitive specialisations (IntPredicate, ToIntFunction, IntSupplier...) avoid the cost of boxing int into Integer.',
  ],
  realWorld: {
    title: 'Job roles in a restaurant kitchen',
    text: 'The kitchen has role cards: "Taster: check if a dish is OK (yes/no)" — Predicate. "Cook: turn raw item into dish" — Function. "Waiter: take a dish and serve it, nothing comes back" — Consumer. "Store-room: hand out an item when asked" — Supplier. Each card has exactly one duty. Any person (lambda) who can do that duty can be given the card, and the head chef can combine cards: "taste AND check temperature" (Predicate.and).',
  },
  internal: [
    'The compiler counts abstract methods: it ignores default methods, static methods, private methods (Java 9+) and abstract methods whose signature matches a public method of Object (equals, hashCode, toString). If exactly one remains, the interface is functional.',
    'Methods inherited from parent interfaces count too. An interface that extends Function<T, R> and adds no new abstract method is still functional; if it adds one, it has two and is not.',
    'If two inherited abstract methods have the same signature (override-equivalent), they count as one.',
    '@FunctionalInterface is only a compile-time check (retention RUNTIME, but the JVM does not use it). Without it, an interface with one abstract method is still functional; with it, adding a second abstract method gives "Unexpected @FunctionalInterface annotation ... multiple non-overriding abstract methods found".',
    'When a lambda is assigned, the compiler matches its parameter count, parameter types, return type and thrown checked exceptions against the single abstract method (the "function descriptor").',
    'The generic interfaces work only with objects, so Predicate<Integer>.test(5) boxes 5 into an Integer. IntPredicate.test(int) works on the primitive directly.',
  ],
  syntax: {
    code: `@FunctionalInterface                  // optional, but recommended
interface Validator<T> {
    boolean validate(T value);        // exactly ONE abstract method

    default Validator<T> and(Validator<T> other) {   // allowed, not counted
        return v -> validate(v) && other.validate(v);
    }
    static <T> Validator<T> alwaysTrue() {           // allowed, not counted
        return v -> true;
    }
    String toString();                // Object method: not counted
}

Validator<String> notBlank = s -> !s.isBlank();     // lambda implements validate()`,
    note: 'Built-in shapes: Predicate<T> test(T) → boolean | Function<T,R> apply(T) → R | Consumer<T> accept(T) → void | Supplier<T> get() → T | UnaryOperator<T> apply(T) → T | BinaryOperator<T> apply(T,T) → T | BiFunction<T,U,R> apply(T,U) → R.',
  },
  example: {
    title: 'A custom functional interface plus the main java.util.function types',
    code: `import java.util.function.*;

public class FunctionalDemo {

    @FunctionalInterface
    interface DiscountRule {
        double apply(double price);               // the ONE abstract method

        default DiscountRule andThen(DiscountRule next) {
            return p -> next.apply(apply(p));      // default: does not count
        }

        static DiscountRule percentOff(double pct) {
            return p -> p - p * pct / 100;         // static: does not count
        }

        boolean equals(Object o);                  // Object method: does not count
    }

    public static void main(String[] args) {
        DiscountRule festive = DiscountRule.percentOff(10);
        DiscountRule flat50 = p -> p - 50;
        System.out.println("Custom: " + festive.andThen(flat50).apply(1000));

        Predicate<Integer> isAdult = age -> age >= 18;
        Function<String, Integer> length = s -> s.length();
        Consumer<String> printer = s -> System.out.println("Consumer: " + s);
        Supplier<String> greeting = () -> "Hello";
        UnaryOperator<String> upper = s -> s.toUpperCase();
        BinaryOperator<Integer> sum = (a, b) -> a + b;
        BiFunction<String, Integer, String> repeat = (s, n) -> s.repeat(n);
        IntPredicate isEven = n -> n % 2 == 0;

        System.out.println("Predicate: " + isAdult.test(20) + " " + isAdult.negate().test(20));
        System.out.println("Function: " + length.andThen(n -> n * 10).apply("Java"));
        printer.accept("order placed");
        System.out.println("Supplier: " + greeting.get());
        System.out.println("UnaryOperator: " + upper.apply("spring"));
        System.out.println("BinaryOperator: " + sum.apply(40, 2));
        System.out.println("BiFunction: " + repeat.apply("ab", 3));
        System.out.println("IntPredicate: " + isEven.test(7));
    }
}`,
    output: `Custom: 850.0
Predicate: true false
Function: 40
Consumer: order placed
Supplier: Hello
UnaryOperator: SPRING
BinaryOperator: 42
BiFunction: ababab
IntPredicate: false`,
    lineByLine: [
      { lines: '1', text: 'Imports every interface in java.util.function (Predicate, Function, Consumer, Supplier ...).' },
      { lines: '5', text: '@FunctionalInterface asks the compiler to verify there is exactly one abstract method.' },
      { lines: '7', text: 'The single abstract method. Any lambda (double) -> double can implement DiscountRule.' },
      { lines: '9-11', text: 'A default method. It has a body, so it is not abstract and does not count. It chains two rules: apply this one, then next.' },
      { lines: '13-15', text: 'A static factory method; also does not count. It returns a lambda, which is itself a DiscountRule.' },
      { lines: '17', text: 'Redeclaring equals(Object) from Object does not count either, because every implementation already inherits it from Object. Comparator does exactly this.' },
      { lines: '21-23', text: 'percentOff(10) turns 1000 into 900, then flat50 subtracts 50 → 850.0.' },
      { lines: '25', text: 'Predicate<T>: takes T, returns boolean (method test).' },
      { lines: '26', text: 'Function<T, R>: takes T, returns R (method apply).' },
      { lines: '27', text: 'Consumer<T>: takes T, returns nothing (method accept).' },
      { lines: '28', text: 'Supplier<T>: takes nothing, returns T (method get).' },
      { lines: '29', text: 'UnaryOperator<T>: a Function<T, T> — input and output have the same type.' },
      { lines: '30', text: 'BinaryOperator<T>: a BiFunction<T, T, T> — two inputs and the result share one type.' },
      { lines: '31', text: 'BiFunction<T, U, R>: two inputs of possibly different types, one result. String.repeat is Java 11+.' },
      { lines: '32', text: 'IntPredicate: a primitive specialisation; test(int) takes an int with no boxing.' },
      { lines: '34', text: 'negate() is a default method of Predicate that flips the result.' },
      { lines: '35', text: 'andThen() is a default method of Function: length gives 4, then n * 10 gives 40.' },
      { lines: '36-41', text: 'Each line calls the one abstract method of its interface: accept, get, apply, apply, apply, test.' },
    ],
  },
  execution: [
    'percentOff(10) returns a lambda p -> p - p * 10 / 100; flat50 is the lambda p -> p - 50.',
    'festive.andThen(flat50) builds a new DiscountRule; apply(1000) runs festive (1000 → 900.0) then flat50 (900.0 → 850.0). Printed as 850.0 because the type is double.',
    'isAdult.test(20) → true. negate() creates a new Predicate returning the opposite → false.',
    'length.apply("Java") → 4, then the andThen function multiplies by 10 → 40.',
    'printer.accept prints its own line: "Consumer: order placed".',
    'greeting.get() → "Hello"; upper.apply("spring") → "SPRING"; sum.apply(40, 2) → 42 (auto-boxed Integers).',
    'repeat.apply("ab", 3) → "ababab"; isEven.test(7) → false.',
  ],
  diagram: {
    title: 'The core java.util.function family',
    ascii: `  INTERFACE            ABSTRACT METHOD          SHAPE              PRIMITIVE VERSIONS
  ─────────────────    ─────────────────────    ────────────────   ─────────────────────────
  Predicate<T>         boolean test(T t)        T      → boolean   IntPredicate, LongPredicate,
                                                                   DoublePredicate
  Function<T,R>        R apply(T t)             T      → R         IntFunction<R>, ToIntFunction<T>,
                                                                   IntToLongFunction ...
  Consumer<T>          void accept(T t)         T      → (none)    IntConsumer, ObjIntConsumer<T>
  Supplier<T>          T get()                  ()     → T         IntSupplier, BooleanSupplier
  UnaryOperator<T>     T apply(T t)             T      → T         IntUnaryOperator
  BinaryOperator<T>    T apply(T t, T u)        (T,T)  → T         IntBinaryOperator
  BiFunction<T,U,R>    R apply(T t, U u)        (T,U)  → R         ToIntBiFunction<T,U>
  BiPredicate<T,U>     boolean test(T t, U u)   (T,U)  → boolean
  BiConsumer<T,U>      void accept(T t, U u)    (T,U)  → (none)

  Older functional interfaces (not in java.util.function):
  Runnable   void run()          Callable<V>  V call() throws Exception
  Comparator<T>  int compare(T a, T b)   (+ equals(Object), many default/static methods)

  Functional?  count abstract methods  − default − static − private − Object's public methods  == 1`,
  },
  mistakes: [
    { mistake: 'Adding a second abstract method to an interface marked @FunctionalInterface → "Unexpected @FunctionalInterface annotation ... multiple non-overriding abstract methods found".', fix: 'Keep one abstract method. Turn helpers into default or static methods, or remove the annotation if the interface is no longer meant for lambdas (every lambda using it will break).' },
    { mistake: 'Thinking that default methods or toString()/equals() declarations make an interface non-functional.', fix: 'Only abstract methods count, and abstract redeclarations of Object\'s public methods are excluded. Comparator has equals(Object) and dozens of default/static methods and is still functional.' },
    { mistake: 'Writing your own interface for a shape that already exists (e.g. interface Checker<T> { boolean check(T t); }).', fix: 'Use Predicate<T>, Function<T,R>, etc. Create a custom interface only when a domain name helps readability, you need checked exceptions, or you need more than two parameters.' },
    { mistake: 'Using Function<Integer, Integer> or Predicate<Integer> in hot loops over large numeric data.', fix: 'Use primitive specialisations (IntUnaryOperator, IntPredicate) or IntStream to avoid boxing every value.' },
    { mistake: 'Throwing a checked exception from a lambda passed as Function or Consumer → "unreported exception IOException".', fix: 'The built-in interfaces declare no checked exceptions. Catch inside the lambda, wrap in an unchecked exception (UncheckedIOException), or define your own functional interface whose method declares throws IOException. Callable.call() is the built-in that allows throws Exception.' },
    { mistake: 'Confusing Consumer and Function: using map(s -> System.out.println(s)) in a stream.', fix: 'println returns void, so it fits Consumer (forEach/peek), not Function (map needs a return value).' },
  ],
  realTimeUsage: [
    'Spring Data JPA Specifications: Specification<T> is a functional interface (toPredicate(root, query, cb)), so you write (root, q, cb) -> cb.equal(root.get("dept"), dept) and combine them with .and()/.or().',
    'Spring configuration beans: CommandLineRunner and ApplicationRunner are functional interfaces, so @Bean CommandLineRunner seed(Repo r) { return args -> r.save(...); } is common.',
    'Spring Boot customizer interfaces such as RestTemplateCustomizer, WebClientCustomizer and Jackson2ObjectMapperBuilderCustomizer are annotated @FunctionalInterface, so a @Bean usually just returns a lambda, e.g. return builder -> builder.indentOutput(true);',
    'Spring Cloud Function maps beans of type Supplier, Function and Consumer directly to HTTP endpoints or message handlers (e.g. a @Bean Function<Order, Invoice>).',
    'Concurrency: Runnable and Callable<V> with ExecutorService; CompletableFuture.supplyAsync(Supplier) and thenApply(Function) / thenAccept(Consumer).',
    'Validation and business rules: services accept Predicate<Order> to make filters configurable, and Map.computeIfAbsent(key, Function) builds caches.',
  ],
  interview: [
    {
      q: 'What is a functional interface? Is @FunctionalInterface mandatory?',
      a: 'An interface with exactly one abstract method (SAM). Default, static and private methods, and abstract redeclarations of Object\'s public methods, are not counted. It is the target type for lambdas and method references. @FunctionalInterface is optional: any interface with one abstract method works with lambdas. The annotation only documents intent and makes the compiler fail if someone adds a second abstract method.',
      followUps: ['Is Comparator a functional interface even though it declares equals()?', 'Can a functional interface extend another interface?', 'Can a functional interface be generic? Can its method be generic?'],
    },
    {
      q: 'Explain Predicate, Function, Consumer and Supplier with examples.',
      a: 'Predicate<T> test(T) → boolean, e.g. e -> e.getSalary() > 50000, used in filter(). Function<T,R> apply(T) → R, e.g. e -> e.getName(), used in map(). Consumer<T> accept(T) → void, e.g. e -> repo.save(e), used in forEach(). Supplier<T> get() → T with no input, e.g. () -> new ArrayList<>(), used in orElseGet() and Collectors.toCollection(). Their two-argument versions are BiPredicate, BiFunction and BiConsumer; UnaryOperator and BinaryOperator are Functions whose types are all the same.',
      followUps: ['Why is there no BiSupplier?', 'What is the difference between Function.andThen and Function.compose?', 'What is Function.identity()?'],
    },
    {
      q: 'Why do primitive functional interfaces like IntPredicate exist?',
      a: 'Generics only work with reference types, so Predicate<Integer> must box every int into an Integer object and unbox it again. For large data this creates garbage and slows things down. IntPredicate, IntFunction, ToIntFunction, IntBinaryOperator, etc. take and return primitives directly. They pair with IntStream, LongStream and DoubleStream (e.g. mapToInt(Employee::getAge) uses ToIntFunction).',
      followUps: ['Why are there only int, long and double specialisations (plus BooleanSupplier)?', 'What does ObjIntConsumer do?'],
    },
    {
      q: 'What is the difference between Runnable and Callable?',
      a: 'Both are functional interfaces for tasks. Runnable.run() returns void and cannot throw checked exceptions (Java 1.0). Callable<V>.call() returns a value V and is declared throws Exception (Java 5). ExecutorService.submit accepts both: submit(Runnable) gives a Future<?> whose get() returns null, submit(Callable) gives a Future<V> with the result. A lambda like () -> 42 matches Callable; () -> System.out.println() matches Runnable.',
      followUps: ['Which one does a lambda match if it throws IOException?', 'How do you turn a Runnable into a Callable? (Executors.callable)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What makes an interface a functional interface?',
      options: ['It has the @FunctionalInterface annotation', 'It has exactly one abstract method', 'It has only default methods', 'It lives in the java.util.function package'], answer: 1,
      explanation: 'The SAM rule: exactly one abstract method. The annotation is optional and only adds a compiler check.',
      whyWrong: ['The annotation is optional; Runnable-style interfaces work without it.', '', 'With no abstract method, there is nothing for a lambda to implement.', 'Runnable, Comparator and Callable are functional but live elsewhere.'],
    },
    {
      difficulty: 'BASIC', question: 'Which functional interface takes no arguments and returns a value?',
      options: ['Consumer<T>', 'Function<T, R>', 'Supplier<T>', 'Predicate<T>'], answer: 2,
      explanation: 'Supplier<T> has T get(): no input, one output.',
      whyWrong: ['Consumer takes an input and returns nothing.', 'Function takes one input.', '', 'Predicate takes an input and returns boolean.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the name of the abstract method of Predicate<T>?',
      options: ['apply', 'accept', 'get', 'test'], answer: 3,
      explanation: 'Predicate<T> declares boolean test(T t).',
      whyWrong: ['apply belongs to Function / UnaryOperator / BinaryOperator.', 'accept belongs to Consumer.', 'get belongs to Supplier.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `@FunctionalInterface
interface Calc {
    int add(int a, int b);
    int sub(int a, int b);
}`,
      options: ['Compilation error: Calc is not a functional interface', 'Compiles; only add() can be used by lambdas', 'Compiles; the annotation is ignored', 'Runtime error when a lambda is assigned'], answer: 0,
      explanation: 'Two abstract methods break the SAM rule, and @FunctionalInterface makes javac report "Unexpected @FunctionalInterface annotation ... multiple non-overriding abstract methods found".',
      whyWrong: ['', 'A lambda cannot pick one method out of two.', 'The annotation is checked by the compiler.', 'It never compiles, so there is no runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Is this a valid functional interface, and what is printed?',
      code: `@FunctionalInterface
interface Shape {
    double area();
    default String name() { return "shape"; }
    static Shape unit() { return () -> 1; }
    String toString();
    boolean equals(Object o);
}
// in main:
Shape s = () -> 4.0;
System.out.println(s.area() + " " + s.name());`,
      options: ['Compilation error: too many abstract methods', '4.0 shape', '4 shape', 'Compilation error: default methods are not allowed'], answer: 1,
      explanation: 'Only area() counts. The default and static methods are not abstract, and toString()/equals() redeclare Object\'s public methods. area() returns double, so 4.0 is printed.',
      whyWrong: ['toString and equals do not count towards the limit.', '', 'The return type is double, so it prints 4.0.', 'Default methods are allowed in functional interfaces.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Function<Integer, Integer> f = x -> x + 1;
Function<Integer, Integer> g = x -> x * 2;
System.out.println(f.andThen(g).apply(3) + " " + f.compose(g).apply(3));`,
      options: ['7 8', '8 8', '8 7', '7 7'], answer: 2,
      explanation: 'f.andThen(g): f first, then g → (3 + 1) * 2 = 8. f.compose(g): g first, then f → 3 * 2 + 1 = 7.',
      whyWrong: ['The two results are swapped.', 'compose runs g first, giving 7.', '', 'andThen runs f first, giving 8.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Predicate<String> p = s -> s.length() > 3;
Predicate<String> q = s -> s.startsWith("J");
System.out.println(p.and(q).test("Java") + " "
    + p.and(q.negate()).test("Java") + " "
    + p.or(q).test("Go"));`,
      options: ['true true false', 'true false true', 'false false false', 'true false false'], answer: 3,
      explanation: '"Java": length 4 > 3 and starts with J → true. With q negated → true && false = false. "Go": length 2 and not J → false || false = false.',
      whyWrong: ['q.negate() is false for "Java", so the second result is false.', '"Go" fails both conditions, so or() gives false.', '"Java" satisfies both p and q.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Why would you choose IntPredicate over Predicate<Integer>?',
      options: ['IntPredicate can be used with lambdas but Predicate cannot', 'IntPredicate.test(int) works on primitives, avoiding boxing and unboxing for every value', 'Predicate<Integer> cannot hold negative numbers', 'IntPredicate is thread-safe and Predicate is not'], answer: 1,
      explanation: 'Generic interfaces need objects, so each int must become an Integer. Primitive specialisations avoid that overhead, especially with IntStream.',
      whyWrong: ['Both work with lambdas.', '', 'Integer holds negative values fine.', 'Thread safety depends on what the lambda does, not on the interface.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Comparator<T> declares compare(T, T) and equals(Object), plus many default and static methods. Is it a functional interface?',
      options: ['Yes: equals(Object) matches a public Object method, so only compare counts', 'No: it has two abstract methods', 'No: default methods are not allowed in functional interfaces', 'Only in Java 17 and later'], answer: 0,
      explanation: 'Abstract methods that redeclare Object\'s public methods are excluded from the count, and default/static methods are never counted. Comparator is annotated @FunctionalInterface since Java 8.',
      whyWrong: ['', 'equals(Object) is not counted.', 'Default methods are allowed and common (Predicate.and, Function.andThen).', 'It has been functional since Java 8.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need a task for ExecutorService that returns a result and may throw a checked exception. Which functional interface fits?',
      options: ['Runnable', 'Supplier<V>', 'Consumer<V>', 'Callable<V>'], answer: 3,
      explanation: 'Callable<V>.call() returns V and declares throws Exception. submit(callable) returns a Future<V>.',
      whyWrong: ['Runnable.run() returns void and cannot throw checked exceptions.', 'Supplier.get() returns a value but cannot throw checked exceptions.', 'Consumer takes a value and returns nothing.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Functional interface', meaning: 'An interface with exactly one abstract method; the target type of lambdas and method references.' },
    { term: 'SAM', meaning: 'Single Abstract Method — the rule a functional interface must follow.' },
    { term: '@FunctionalInterface', meaning: 'Optional annotation that makes the compiler fail if the interface does not have exactly one abstract method.' },
    { term: 'Function descriptor', meaning: 'The parameter types, return type and thrown exceptions of the single abstract method, which a lambda must match.' },
    { term: 'Primitive specialisation', meaning: 'Variants like IntPredicate, ToIntFunction, IntSupplier that work on int/long/double without boxing.' },
    { term: 'UnaryOperator / BinaryOperator', meaning: 'Function<T,T> and BiFunction<T,T,T>: all inputs and the output share one type.' },
  ],
  importantNotes: [
    'Not counted: default, static and private methods, and abstract redeclarations of Object\'s public methods (equals, hashCode, toString).',
    '@FunctionalInterface is optional; it is a safety net, not a requirement.',
    'Built-in functional interfaces do not declare checked exceptions; Callable is the exception (throws Exception).',
    'Standard library has no TriFunction; for three or more inputs, write your own interface or group the inputs in an object/record.',
    'Use primitive variants (IntPredicate, IntUnaryOperator, ToIntFunction) with numeric data to avoid boxing.',
    'Interface basics (default/static methods) are covered in the Interfaces lesson of Module 2; Comparator in Module 4.',
  ],
  quickRevision: [
    'Predicate test → boolean | Function apply → R | Consumer accept → void | Supplier get → T.',
    'UnaryOperator<T> = Function<T,T>; BinaryOperator<T> = BiFunction<T,T,T>.',
    'Composition: Predicate.and/or/negate, Function.andThen/compose/identity, Consumer.andThen.',
    'Runnable run() void; Callable<V> call() returns V, throws Exception; Comparator compare(a, b) → int.',
    'Two abstract methods + @FunctionalInterface → compile error.',
  ],
}
