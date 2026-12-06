import type { Lesson } from '../types'

export const methodReferences: Lesson = {
  slug: 'm6-method-references',
  javaVersion: 'Java 8+',
  readMinutes: 21,
  kidExplanation:
    'Suppose you tell your little brother, "When the doorbell rings, do what Mum does when the doorbell rings." You did not explain the steps again; you simply pointed at someone who already knows how. A method reference is that pointing. Instead of writing a lambda that only calls a method, you point at the method with :: and say "use this one".',
  simplerExplanation:
    'If a lambda does nothing except call one existing method, Java lets you write just the method\'s name with a double colon. s -> System.out.println(s) becomes System.out::println. Another example: instead of saying "go to the kitchen, open the drawer, take a spoon", you say "get the spoon" — the shorter form means exactly the same thing because everyone already knows where the spoon is.',
  definition:
    'A method reference is a compact form of a lambda expression that only calls an existing method or constructor. It uses the :: operator. There are four kinds: static (ClassName::staticMethod), bound instance (object::method), unbound instance (ClassName::instanceMethod, where the first parameter becomes the object), and constructor (ClassName::new). Like a lambda, a method reference needs a functional interface as its target type.',
  why: [
    'Shorter and clearer when a lambda only forwards its arguments: map(String::toUpperCase) instead of map(s -> s.toUpperCase()).',
    'It names the operation instead of describing it, so stream chains read like sentences: filter(Objects::nonNull).map(Employee::getName).',
    'It encourages putting logic in well-named, testable methods and referencing them, instead of long inline lambdas.',
    'Stack traces and debugging point at a real, named method.',
    'Many library APIs are designed around them: Comparator.comparing(Employee::getSalary), Collectors.groupingBy(Employee::getDept).',
  ],
  realWorld: {
    title: 'Speed-dial on a phone',
    text: 'Instead of typing a full number every time, you press "2" and the phone calls Mum. The speed-dial does not contain new instructions; it simply points at a contact that already exists. System.out::println is a speed-dial for "print this": it points at a method that already exists, and the stream presses it for each element.',
  },
  internal: [
    'The compiler treats a method reference like a lambda: it finds the target functional interface and its single abstract method, then searches for a method whose parameters and return type fit.',
    'Static (Integer::parseInt): the functional method\'s arguments are passed straight to the static method. Function<String, Integer> → Integer.parseInt(s).',
    'Bound instance (greeting::equals, System.out::println): the receiver expression is evaluated ONCE, when the reference is created, and stored. Later calls use that same object. If the receiver is null, a NullPointerException is thrown at creation time, not when the reference is called.',
    'Unbound instance (String::toUpperCase): no object is fixed. The first argument of the functional method becomes the receiver, and any remaining arguments become the method\'s arguments. BiFunction<String, String, Boolean> same = String::equalsIgnoreCase means (a, b) -> a.equalsIgnoreCase(b).',
    'Constructor (StringBuilder::new): calls new with the functional method\'s arguments; the constructor is chosen by those argument types. Covered in depth in the next lesson.',
    'Like lambdas, method references are compiled to an invokedynamic call site; the reference usually points straight at the target method, so no extra synthetic lambda$ method is needed.',
    'If more than one method matches (for example a static and an instance method with compatible shapes), the compiler reports an ambiguity error and you must use a lambda instead.',
  ],
  syntax: {
    code: `// 1. Static method            ClassName::staticMethod
Function<String, Integer> p = Integer::parseInt;      // s -> Integer.parseInt(s)

// 2. Bound instance method     object::instanceMethod
Consumer<String> out = System.out::println;           // s -> System.out.println(s)

// 3. Unbound instance method   ClassName::instanceMethod
Function<String, Integer> len = String::length;       // s -> s.length()
Comparator<String> cmp = String::compareTo;           // (a, b) -> a.compareTo(b)

// 4. Constructor               ClassName::new
Supplier<List<String>> mk = ArrayList::new;           // () -> new ArrayList<>()`,
    note: 'No brackets after the method name: String::length, not String::length(). You cannot pass extra arguments in a method reference.',
  },
  example: {
    title: 'All four kinds of method reference',
    code: `import java.util.Arrays;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.Supplier;

public class MethodRefDemo {

    static boolean isLong(String s) {
        return s.length() > 4;
    }

    public static void main(String[] args) {
        List<String> cities = Arrays.asList("Pune", "Chennai", "Delhi", "Goa");

        // 1. Static method reference: ClassName::staticMethod
        Function<String, Integer> parse = Integer::parseInt;
        System.out.println("Static: " + (parse.apply("41") + 1));
        cities.stream().filter(MethodRefDemo::isLong).forEach(System.out::println);

        // 2. Bound instance reference: object::method
        String greeting = "Hello";
        Function<String, Boolean> isHello = greeting::equals;
        System.out.println("Bound: " + isHello.apply("Hello"));

        // 3. Unbound instance reference: ClassName::instanceMethod
        Function<String, String> upper = String::toUpperCase;
        BiFunction<String, String, Boolean> same = String::equalsIgnoreCase;
        System.out.println("Unbound: " + upper.apply("goa") + " " + same.apply("PUNE", "pune"));

        // 4. Constructor reference: ClassName::new
        Supplier<StringBuilder> maker = StringBuilder::new;
        System.out.println("Constructor: " + maker.get().append("built").reverse());

        // The same sort written as a lambda and as a reference
        cities.sort((a, b) -> a.compareTo(b));
        cities.sort(String::compareTo);
        System.out.println("Sorted: " + cities);
    }
}`,
    output: `Static: 42
Chennai
Delhi
Bound: true
Unbound: GOA true
Constructor: tliub
Sorted: [Chennai, Delhi, Goa, Pune]`,
    lineByLine: [
      { lines: '1-5', text: 'Imports the functional interfaces that the references will be assigned to.' },
      { lines: '9-11', text: 'A normal static method. Its shape (String → boolean) matches Predicate<String>, so it can be used as a method reference.' },
      { lines: '14', text: 'Arrays.asList gives a fixed-size list that still supports sort().' },
      { lines: '17', text: 'Static reference. Function<String, Integer>.apply(s) is forwarded to Integer.parseInt(s).' },
      { lines: '18', text: '"41" → 41, plus 1 → 42. The brackets make + add numbers instead of joining strings.' },
      { lines: '19', text: 'Two references in one line: MethodRefDemo::isLong becomes the Predicate for filter, and System.out::println (bound — System.out is a fixed PrintStream object) becomes the Consumer for forEach.' },
      { lines: '22-23', text: 'Bound reference: the object greeting is captured now. isHello.apply(x) means greeting.equals(x).' },
      { lines: '27', text: 'Unbound reference: no object yet. upper.apply("goa") means "goa".toUpperCase().' },
      { lines: '28', text: 'Unbound with two parameters: the first argument is the receiver, the second is passed to the method → a.equalsIgnoreCase(b).' },
      { lines: '32-33', text: 'Constructor reference: maker.get() means new StringBuilder(). "built" reversed is "tliub".' },
      { lines: '36-37', text: 'The lambda and the reference are equivalent: String::compareTo is an unbound reference matching Comparator<String>.compare(a, b) → a.compareTo(b).' },
      { lines: '38', text: 'Alphabetical order.' },
    ],
  },
  execution: [
    'cities = [Pune, Chennai, Delhi, Goa].',
    'parse.apply("41") calls Integer.parseInt("41") → 41; 41 + 1 → "Static: 42".',
    'The stream checks each city with isLong: Pune (4) no, Chennai (7) yes, Delhi (5) yes, Goa (3) no. forEach calls System.out.println for Chennai and Delhi.',
    'greeting::equals stores the "Hello" object. isHello.apply("Hello") runs "Hello".equals("Hello") → true.',
    'upper.apply("goa") → "goa".toUpperCase() → "GOA"; same.apply("PUNE", "pune") → "PUNE".equalsIgnoreCase("pune") → true.',
    'maker.get() → new StringBuilder(); append("built").reverse() → "tliub".',
    'Both sort calls use compareTo; the list becomes [Chennai, Delhi, Goa, Pune].',
  ],
  diagram: {
    title: 'The four kinds and how arguments flow',
    ascii: `  KIND               SYNTAX                 EQUIVALENT LAMBDA
  ─────────────────  ─────────────────────  ─────────────────────────────────
  1. Static          Integer::parseInt      (s)    -> Integer.parseInt(s)
  2. Bound           greeting::equals       (x)    -> greeting.equals(x)
                     System.out::println    (x)    -> System.out.println(x)
  3. Unbound         String::toUpperCase    (s)    -> s.toUpperCase()
                     String::compareTo      (a, b) -> a.compareTo(b)
  4. Constructor     StringBuilder::new     ()     -> new StringBuilder()

  Unbound: the FIRST argument becomes the object
     BiFunction<String,String,Boolean>.apply( "PUNE" , "pune" )
                                               │        │
                                               ▼        ▼
                                           "PUNE".equalsIgnoreCase("pune")

  Bound: the object is fixed when the reference is CREATED
     Function<String,Boolean> f = greeting::equals;   ← greeting evaluated here
     f.apply("Hello")                                 → greeting.equals("Hello")`,
  },
  mistakes: [
    { mistake: 'Adding brackets or arguments: list.forEach(System.out::println()) or map(String::substring(1)).', fix: 'A method reference has no brackets and no arguments. If you need extra arguments, use a lambda: map(s -> s.substring(1)).' },
    { mistake: 'Forcing a reference when the lambda does more than one call, e.g. x -> x.length() + 1 or e -> e.getName().toUpperCase().', fix: 'A method reference can only replace a lambda that calls exactly one method with the lambda\'s own parameters. Keep the lambda, or extract a named method and reference that.' },
    { mistake: 'Function<Integer, String> f = Integer::toString; → "reference to toString is ambiguous".', fix: 'Both static Integer.toString(int) and instance toString() fit. Use a lambda: i -> Integer.toString(i), or i -> i.toString().' },
    { mistake: 'Assuming a bound reference reads the variable each time it is called.', fix: 'The receiver is evaluated once at creation. If it is null you get a NullPointerException immediately; reassigning the variable later does not change the reference.' },
    { mistake: 'Confusing bound and unbound: writing String::equals when you meant "equals this particular string".', fix: 'String::equals is BiPredicate-shaped (a, b) -> a.equals(b). For one fixed value, use a bound reference: "admin"::equals (also null-safe for the argument).' },
    { mistake: 'Calling an instance method through ClassName::method from a static context and expecting it to use "this".', fix: 'Inside instance code use this::method; from static code you need an object (obj::method) or an unbound reference with the object as the first argument.' },
  ],
  realTimeUsage: [
    'Spring service layers map entities to DTOs with references: repo.findAll().stream().map(mapper::toDto).toList() (mapper is an injected MapStruct or hand-written bean; toList() is Java 16+).',
    'Optional chains in Spring Data JPA: repo.findByEmail(email).map(User::getRoles).orElseGet(Set::of).',
    'Sorting and grouping in reports: Comparator.comparing(Employee::getSalary).reversed(), Collectors.groupingBy(Employee::getDepartment). (Comparator details are in Module 4.)',
    'Null filtering before saving or sending: items.stream().filter(Objects::nonNull) and Spring\'s StringUtils::hasText as a Predicate.',
    'Spring configuration DSLs accept references to defaults, e.g. http.csrf(AbstractHttpConfigurer::disable) and .httpBasic(Customizer.withDefaults()) in Spring Security 6.',
    'Async pipelines: CompletableFuture.supplyAsync(orderService::loadOrders).thenApply(reportService::build).thenAccept(mailer::send).',
  ],
  interview: [
    {
      q: 'What are the four kinds of method references? Give an example of each.',
      a: '(1) Static: ClassName::staticMethod, e.g. Integer::parseInt = s -> Integer.parseInt(s). (2) Bound instance: object::method, e.g. System.out::println = x -> System.out.println(x); the object is fixed. (3) Unbound instance: ClassName::instanceMethod, e.g. String::toUpperCase = s -> s.toUpperCase(); the first argument becomes the object. (4) Constructor: ClassName::new, e.g. ArrayList::new = () -> new ArrayList<>(). All need a functional interface as target type.',
      followUps: ['What does this::process mean, and super::process?', 'Which kind is String::compareTo when used as a Comparator?'],
    },
    {
      q: 'What is the difference between a bound and an unbound instance method reference?',
      a: 'A bound reference (str::equals) captures a specific object when the reference is created, and every call runs on that object; the functional method\'s parameters become the method\'s parameters. An unbound reference (String::equals) has no object yet; the first parameter of the functional method supplies the object, so it needs one extra parameter: String::equals fits BiPredicate<String, String>, while "x"::equals fits Predicate<String>. Bound receivers are evaluated eagerly, so a null receiver throws NullPointerException at creation.',
      followUps: ['Why is "ACTIVE"::equals often preferred over s -> s.equals("ACTIVE")?', 'Does a bound reference require the variable to be effectively final?'],
    },
    {
      q: 'When can you NOT replace a lambda with a method reference?',
      a: 'When the lambda does more than forward its parameters to a single method: it combines calls (e -> e.getName().trim()), adds constants or extra arguments (s -> s.substring(1), x -> x + 1), changes argument order in a way no method matches, or has several statements. Also when the reference would be ambiguous, such as Integer::toString for Function<Integer, String>, where both the static and instance methods fit.',
      followUps: ['How would you refactor a long lambda so a reference can be used?', 'Are method references faster than lambdas?'],
    },
    {
      q: 'Is System.out::println the same as x -> System.out.println(x)?',
      a: 'Almost. Both print each element. The difference is evaluation time: in System.out::println, the expression System.out is evaluated once when the reference is created (bound reference). In the lambda, System.out is read every time the lambda runs. If System.setOut() is called in between, the lambda prints to the new stream while the reference keeps the old one. For everyday code they behave the same.',
      followUps: ['Which println overload is chosen for a Consumer<Integer>?', 'What happens with a null receiver in a bound reference?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which operator is used for method references?',
      options: ['->', '.', '::', '=>'], answer: 2,
      explanation: 'The double colon :: separates the class or object from the method name, e.g. String::length.',
      whyWrong: ['-> is the lambda arrow.', 'The dot calls a method immediately; it does not create a reference.', '', '=> is not a Java operator.'],
    },
    {
      difficulty: 'BASIC', question: 'Which lambda is equivalent to System.out::println used as a Consumer<String>?',
      options: ['s -> System.out.println(s)', '() -> System.out.println()', 's -> System.out.println', 's -> { return System.out.println(s); }'], answer: 0,
      explanation: 'A Consumer<String> takes one String and returns nothing; the reference forwards that String to println.',
      whyWrong: ['', 'A Consumer receives one argument, which must be passed on.', 'That is not valid Java: println must be called.', 'println returns void, so it cannot be returned.'],
    },
    {
      difficulty: 'BASIC', question: 'What kind of method reference is String::length?',
      options: ['Static method reference', 'Unbound instance method reference', 'Bound instance method reference', 'Constructor reference'], answer: 1,
      explanation: 'length() is an instance method referenced through the class name, so the object is supplied later as the first argument: s -> s.length().',
      whyWrong: ['length() is not static.', '', 'Bound references use an object expression, like "abc"::length.', 'Constructor references use ::new.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `BiFunction<String, Integer, Character> f = String::charAt;
System.out.println(f.apply("Java", 2));`,
      options: ['J', 'a', 'Compilation error', 'v'], answer: 3,
      explanation: 'Unbound reference: the first argument is the object, the second is the argument → "Java".charAt(2) = \'v\' (index starts at 0).',
      whyWrong: ['Index 2 is the third character, not the first.', 'That is index 1.', 'charAt(int) fits (String, Integer) → Character via unboxing and boxing.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which lambda can NOT be replaced by a method reference without writing a new method?',
      options: ['s -> s.isEmpty()', 's -> Integer.valueOf(s)', 's -> s.length() + 1', '(a, b) -> a.compareToIgnoreCase(b)'], answer: 2,
      explanation: 'It calls length() and then adds 1 — two operations. A method reference can only forward to one method.',
      whyWrong: ['String::isEmpty.', 'Integer::valueOf.', '', 'String::compareToIgnoreCase (unbound, two parameters).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which functional interface fits the unbound reference String::equalsIgnoreCase?',
      options: ['Predicate<String>', 'BiPredicate<String, String>', 'Supplier<Boolean>', 'Function<String, String>'], answer: 1,
      explanation: 'Unbound references need one extra parameter for the receiver: (a, b) -> a.equalsIgnoreCase(b), which is a BiPredicate<String, String> (or BiFunction<String, String, Boolean>).',
      whyWrong: ['Predicate has one parameter; that would fit a bound reference like "pune"::equalsIgnoreCase.', '', 'Supplier takes no arguments.', 'The result is boolean, not String, and two inputs are needed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Function<Integer, String> f = Integer::toString;
System.out.println(f.apply(5));`,
      options: ['Prints 5', 'Compilation error: reference to toString is ambiguous', 'Prints Integer@5', 'Runtime exception'], answer: 1,
      explanation: 'Both static Integer.toString(int) and instance Integer.toString() fit Function<Integer, String>, so javac reports an ambiguity. Use i -> Integer.toString(i) or String::valueOf.',
      whyWrong: ['It never compiles.', '', 'Integer\'s toString does not print a hash code, and it does not compile anyway.', 'The problem is found at compile time.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String s = null;
try {
    Supplier<Integer> r = s::length;
    System.out.println("created");
    r.get();
} catch (NullPointerException e) {
    System.out.println("NPE");
}`,
      options: ['created', 'created then NPE', 'NPE', '0'], answer: 2,
      explanation: 'A bound reference evaluates its receiver when the reference is created. s is null, so the NullPointerException is thrown at the s::length line, before "created" is printed. A lambda () -> s.length() would only fail when get() is called.',
      whyWrong: ['The exception happens before the print.', 'The receiver is checked at creation, not at get().', '', 'length() is never called.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the key difference between "ACTIVE"::equals and String::equals?',
      options: ['There is no difference', '"ACTIVE"::equals is bound to one object and fits Predicate<String>; String::equals is unbound and needs two arguments, fitting BiPredicate<String, String>', '"ACTIVE"::equals is a static reference', 'String::equals cannot be used in streams'], answer: 1,
      explanation: 'Bound references fix the receiver; unbound references take it as the first argument. filter("ACTIVE"::equals) is also null-safe for the stream element.',
      whyWrong: ['Their parameter counts differ.', '', 'equals is an instance method; the literal is the receiver.', 'It can be used wherever a two-argument interface is expected.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring service, which line best uses a method reference to convert entities to DTOs?',
      options: ['repo.findAll().stream().map(mapper.toDto()).toList()', 'repo.findAll().stream().map(mapper::toDto()).toList()', 'repo.findAll().stream().map(::toDto).toList()', 'repo.findAll().stream().map(mapper::toDto).toList()'], answer: 3,
      explanation: 'mapper::toDto is a bound reference to the injected mapper bean; map() calls mapper.toDto(entity) for each element.',
      whyWrong: ['mapper.toDto() calls the method immediately with no arguments; it is not a reference.', 'Method references never have brackets.', 'A receiver or class name is required before ::.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Method reference', meaning: 'Shorthand for a lambda that only calls one existing method or constructor, written with ::.' },
    { term: 'Static reference', meaning: 'ClassName::staticMethod; arguments are passed straight to the static method.' },
    { term: 'Bound reference', meaning: 'object::method; the receiver object is evaluated once when the reference is created.' },
    { term: 'Unbound reference', meaning: 'ClassName::instanceMethod; the first argument of the functional method becomes the receiver.' },
    { term: 'Constructor reference', meaning: 'ClassName::new (or Type[]::new); calls a constructor matching the functional method\'s parameters.' },
  ],
  importantNotes: [
    'Use a method reference only when it is clearer than the lambda; both compile to invokedynamic and perform about the same.',
    'No brackets and no extra arguments after the method name.',
    'Bound receivers are evaluated eagerly: null → NullPointerException at creation time.',
    'Unbound references need one more parameter than the method declares (for the receiver).',
    'Ambiguity (static vs instance overloads, e.g. Integer::toString) → compile error; fall back to a lambda.',
    'this::method and super::method are bound references inside instance code.',
    'Constructor and array references (ClassName::new, int[]::new) are covered in detail in the next lesson.',
  ],
  quickRevision: [
    'Static Integer::parseInt | Bound System.out::println | Unbound String::length | Constructor ArrayList::new.',
    'Lambda → reference only if it just forwards its parameters to one method.',
    'Unbound: (a, b) -> a.m(b) becomes Type::m.',
    'Bound "x"::equals = Predicate; String::equals = BiPredicate.',
    'Spring: map(mapper::toDto), filter(Objects::nonNull), comparing(Employee::getSalary).',
  ],
}
