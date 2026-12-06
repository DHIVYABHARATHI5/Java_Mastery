import type { Lesson } from '../types'

export const generics: Lesson = {
  slug: 'm7-generics',
  javaVersion: 'Java 5+ (diamond operator Java 7, the example uses a record so it needs Java 16+)',
  readMinutes: 24,
  kidExplanation:
    'Think of lunch boxes with labels. A box labelled "Sandwich" can only hold sandwiches, so when you open it you know exactly what you will get, and nobody can sneak a frog inside. An unlabelled box could hold anything, so every time you open it you have to check what it is. Generics are the labels on Java\'s boxes: List<String> is a list labelled "only Strings". Java checks the label when you put things in, so taking things out is always safe.',
  simplerExplanation:
    'Generics let you write a class or method once with a placeholder type, usually called T, and fill in the real type later: Box<String>, Box<Integer>, Box<Employee>. It is like a cookie cutter: the same cutter (the generic class) makes a chocolate cookie or a ginger cookie depending on the dough (the type) you use. Another example: a parking slot that says "Cars only". The guard (the compiler) stops a truck at the gate, instead of you finding the truck later when you go to drive away (a ClassCastException at runtime).',
  definition:
    'Generics (Java 5) allow classes, interfaces and methods to be parameterised by types. A type parameter such as T in class Box<T> is replaced by a real type argument when the class is used (Box<String>). The compiler uses this information for type checking and inserts casts automatically; at runtime the type arguments are erased (type erasure).',
  why: [
    'Type safety at compile time: list.add(10) on a List<String> is a compile error instead of a ClassCastException in production.',
    'No manual casts: String s = list.get(0); instead of String s = (String) list.get(0);',
    'Reusable code: one Box<T>, one sort method or one repository interface works for every type.',
    'Self-documenting APIs: Map<Long, Employee> tells the reader exactly what goes in and comes out.',
  ],
  realWorld: {
    title: 'Labelled containers in a warehouse',
    text: 'A warehouse uses the same design of container for everything, but each container gets a label when it is put into service: "Laptops", "Phones". Workers check the label when loading, so nobody unloads a phone expecting a laptop. The container design is the generic class Container<T>; the label is the type argument. Spring Data uses exactly this idea: one JpaRepository<T, ID> design, labelled JpaRepository<Employee, Long> for employees and JpaRepository<Order, UUID> for orders.',
  },
  internal: [
    'Type erasure: after compiling, the type parameters are removed. An unbounded T becomes Object; a bounded <T extends Number> becomes Number. List<String> and List<Integer> are the same class (ArrayList) at runtime.',
    'The compiler inserts casts where values come out: String s = list.get(0) is compiled as String s = (String) list.get(0). Because the compiler checked every add, this cast can never fail in fully generic code.',
    'When a class overrides a generic method with a more specific type (for example compareTo(Employee) for Comparable<Employee>), the compiler generates a synthetic bridge method compareTo(Object) that casts and delegates, so polymorphism still works after erasure.',
    'Consequences of erasure: you cannot write new T(), new T[10], T.class, or obj instanceof List<String> (List<?> is allowed); static fields cannot use T; two overloads that erase to the same signature (f(List<String>) and f(List<Integer>)) do not compile; and a generic class cannot extend Throwable.',
    'Primitive types cannot be type arguments (List<int> is illegal) because erasure needs a reference type. Use wrapper classes (List<Integer>) with autoboxing, or primitive streams (IntStream) for performance. Arrays such as int[] are reference types, so List<int[]> is legal.',
    'Generics are invariant: List<Integer> is NOT a List<Number>, even though Integer is a Number. Wildcards fix this: List<? extends Number> accepts a List<Integer> (read-only, a producer) and List<? super Integer> accepts a List<Number> or List<Object> (write Integers into it, a consumer). This is PECS: Producer Extends, Consumer Super. Collections.copy(List<? super T> dest, List<? extends T> src) is the textbook example.',
    'Raw types (List without <>) exist only for compatibility with pre-Java-5 code. They switch off generic checks and produce "unchecked" warnings; mixing raw and generic code can cause heap pollution and a ClassCastException far from the real bug.',
  ],
  syntax: {
    code: `class Box<T> { private T value; T get() { return value; } }   // generic class
interface Repository<T, ID> { T findById(ID id); }             // generic interface
static <T> T first(List<T> list) { return list.get(0); }        // generic method

class Stats<T extends Number> { }                                // bounded type
static <T extends Comparable<T>> T max(T a, T b) { ... }        // bound on a method

void print(List<?> any)                  // unknown type, read as Object
double sum(List<? extends Number> src)   // producer: read Numbers
void fill(List<? super Integer> dest)    // consumer: add Integers

Box<String> b = new Box<>();             // diamond operator (Java 7)
String s = Util.<String>first(names);    // explicit type witness (rarely needed)`,
    note: 'Naming convention: T = type, E = element, K/V = key/value, N = number, R = result, ID = identifier.',
  },
  example: {
    title: 'Box<T>, Pair<K,V>, bounded methods, wildcards, PECS and erasure',
    code: `import java.util.*;

public class GenericsDemo {
    static class Box<T> {
        private T value;
        Box(T value) { this.value = value; }
        T get() { return value; }
    }

    record Pair<K, V>(K key, V value) { }

    static <T extends Number> double sum(List<T> numbers) {
        double total = 0;
        for (T n : numbers) total += n.doubleValue();
        return total;
    }

    static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }

    static double sumAll(List<? extends Number> list) {
        return list.stream().mapToDouble(Number::doubleValue).sum();
    }

    static void addDefaults(List<? super Integer> sink) {
        sink.add(1);
        sink.add(2);
    }

    public static void main(String[] args) {
        Box<String> nameBox = new Box<>("Asha");
        String name = nameBox.get();
        System.out.println("Box<String>: " + name.toUpperCase());

        Pair<String, Integer> p = new Pair<>("age", 25);
        System.out.println("Pair: " + p.key() + " = " + p.value());

        System.out.println("sum(ints)    = " + sum(List.of(1, 2, 3)));
        System.out.println("sum(doubles) = " + sum(List.of(1.5, 2.5)));
        System.out.println("max(\\"kiwi\\", \\"apple\\") = " + max("kiwi", "apple"));

        List<Object> sink = new ArrayList<>();
        addDefaults(sink);
        System.out.println("? super Integer filled: " + sink + ", ? extends sum = " + sumAll(List.of(4, 5.5)));

        List<Integer> src = List.of(7, 8);
        List<Number> dest = new ArrayList<>(List.of(0, 0, 0));
        Collections.copy(dest, src);
        System.out.println("Collections.copy -> " + dest);

        List<String> strings = new ArrayList<>();
        List<Integer> ints = new ArrayList<>();
        System.out.println("Same runtime class? " + (strings.getClass() == ints.getClass()));
    }
}`,
    output: `Box<String>: ASHA
Pair: age = 25
sum(ints)    = 6.0
sum(doubles) = 4.0
max("kiwi", "apple") = kiwi
? super Integer filled: [1, 2], ? extends sum = 9.5
Collections.copy -> [7, 8, 0]
Same runtime class? true`,
    lineByLine: [
      { lines: '4-8', text: 'A generic class. T is a placeholder; every Box<String> stores a String, every Box<Integer> an Integer.' },
      { lines: '10', text: 'A generic record with two type parameters K and V. Records (Java 16) give us the constructor and accessors key() and value() for free.' },
      { lines: '12-16', text: 'A generic method with an upper bound. Because T extends Number, we may call n.doubleValue(). It accepts List<Integer>, List<Double>, and so on.' },
      { lines: '18-20', text: 'T extends Comparable<T> guarantees that compareTo exists. The same method works for String, Integer, LocalDate...' },
      { lines: '22-24', text: '? extends Number: the list PRODUCES Numbers. We can read elements as Number, but we cannot add to it (the compiler does not know the exact element type).' },
      { lines: '26-29', text: '? super Integer: the list CONSUMES Integers. It may be a List<Integer>, List<Number> or List<Object>, so adding Integers is always safe.' },
      { lines: '32-34', text: 'Box<String> with the diamond operator: the compiler infers <String> on the right. get() returns String, so toUpperCase() works without a cast.' },
      { lines: '36-37', text: 'A Pair<String, Integer>. 25 is autoboxed to Integer because type arguments must be reference types.' },
      { lines: '39-40', text: 'Type inference: the compiler infers T = Integer for the first call and T = Double for the second. Both results are double: 6.0 and 4.0.' },
      { lines: '41', text: 'T inferred as String; "kiwi" comes after "apple" alphabetically, so it is the max. (The \\" escapes print quotation marks.)' },
      { lines: '43-45', text: 'A List<Object> is accepted where List<? super Integer> is expected, and a List of mixed Integer/Double (inferred as a list of Number) is accepted by sumAll (its element type is inferred as a common supertype of Integer and Double): 4 + 5.5 = 9.5.' },
      { lines: '47-50', text: 'Collections.copy(List<? super T> dest, List<? extends T> src): source is a List<Integer> (producer), destination a List<Number> (consumer). It overwrites the first elements; dest must be at least as long as src.' },
      { lines: '52-54', text: 'Erasure: at runtime both lists are plain ArrayList objects, so the classes are identical.' },
    ],
  },
  execution: [
    'Box<String> is created; the compiler checks that "Asha" is a String. get() is erased to return Object, and the compiler inserted a cast to String, so toUpperCase() prints ASHA.',
    'Pair<String, Integer> stores "age" and Integer.valueOf(25); the accessors print age = 25.',
    'sum(List.of(1, 2, 3)) infers T = Integer and adds the doubleValue() of each: 6.0. sum(List.of(1.5, 2.5)) infers T = Double: 4.0.',
    'max("kiwi", "apple") infers T = String; "kiwi".compareTo("apple") is positive, so kiwi is returned.',
    'addDefaults adds 1 and 2 to the List<Object>. sumAll reads 4 and 5.5 as Numbers: 9.5.',
    'Collections.copy writes 7 and 8 over the first two zeros of dest, giving [7, 8, 0].',
    'strings.getClass() and ints.getClass() are both java.util.ArrayList, so the comparison prints true.',
  ],
  diagram: {
    title: 'Compile time vs runtime, and PECS',
    ascii: ` SOURCE (compile time)                  BYTECODE (after erasure)
 ┌──────────────────────────────┐        ┌──────────────────────────────┐
 │ class Box<T> { T value; }     │  ───▶ │ class Box { Object value; }   │
 │ <T extends Number> sum(...)   │  ───▶ │ sum(List) uses Number         │
 │ String s = box.get();         │  ───▶ │ String s = (String) box.get();│
 │ list.add(10) on List<String>  │  ✗ compile error, never reaches here │
 └──────────────────────────────┘        └──────────────────────────────┘

 PECS with Collections.copy(dest, src)
            Object
              ▲
            Number   ◀── List<? super Integer>  dest  (CONSUMER: add T)
              ▲
            Integer  ◀── List<? extends Integer> src  (PRODUCER: get T)

   src [7, 8] ──get──▶ T ──add──▶ dest [7, 8, 0]`,
  },
  mistakes: [
    { mistake: 'Using raw types: List list = new ArrayList(); list.add("x"); list.add(5);', fix: 'Always give type arguments (List<String>) and treat "unchecked" warnings as bugs. Raw types turn off the compiler\'s help.' },
    { mistake: 'Expecting List<Integer> to be accepted by a method taking List<Number>.', fix: 'Generics are invariant. Declare the parameter as List<? extends Number> if the method only reads.' },
    { mistake: 'Trying to add to a List<? extends Number>.', fix: 'You can only read from an extends-wildcard list (except null). Use List<? super Integer> or a concrete type when you need to add.' },
    { mistake: 'Writing new T() or new T[size] inside a generic class.', fix: 'The type is erased at runtime. Pass a Supplier<T> (or Class<T>) in the constructor, and use List<T> instead of T[] (or Array.newInstance with a Class<T>).' },
    { mistake: 'Writing List<int> or Map<int, String>.', fix: 'Type arguments must be reference types: List<Integer>, Map<Integer, String>. Use IntStream or int[] when boxing overhead matters.' },
    { mistake: 'Checking obj instanceof List<String>.', fix: 'Not possible after erasure. Check instanceof List<?> and then check the elements if you really must.' },
  ],
  realTimeUsage: [
    'Spring Data JPA: interface EmployeeRepository extends JpaRepository<Employee, Long>. T is the entity type and ID the primary key type, so findById(Long) returns Optional<Employee> and save(Employee) is type-checked. Spring resolves those type arguments reflectively from the interface declaration (generic signatures are kept in class metadata even though object types are erased).',
    'Spring MVC: ResponseEntity<EmployeeDto> or ResponseEntity<List<OrderDto>> makes the response body type explicit for readers, tests and OpenAPI generators.',
    'Spring\'s ParameterizedTypeReference<List<EmployeeDto>> (RestTemplate/WebClient/RestClient) and Jackson\'s TypeReference<List<EmployeeDto>> exist because of erasure: an anonymous subclass captures the full generic type so the library can convert JSON into the correct element type.',
    'Common enterprise code: a generic ApiResponse<T> wrapper { boolean success; T data; String message; }, a PageResponse<T>, or a BaseService<T, ID> with shared CRUD logic.',
    'Java Collections and Streams are all generic: Map<String, List<Order>>, Stream<T>.map(Function<? super T, ? extends R>) uses wildcards so lambdas fit flexibly (see the Module 4 and Module 6 lessons).',
    'Reactive Spring WebFlux: Mono<T> and Flux<T> are generic publishers of zero/one or many values.',
  ],
  interview: [
    {
      q: 'What is type erasure and what are its consequences?',
      a: 'Type erasure means the compiler uses type arguments for checking and inserting casts, then removes them from the bytecode: T becomes Object (or its first bound), and List<String> and List<Integer> are both just List at runtime. It was chosen so generic code stays binary compatible with pre-Java-5 code. Consequences: no new T() or new T[], no instanceof List<String>, no primitive type arguments, no overloads that differ only by type argument, no generic exception classes, static members cannot use T, and the compiler adds bridge methods for overriding.',
      followUps: ['What is a bridge method?', 'How do frameworks like Spring or Jackson still find the element type of a List<Employee> field?', 'What is a reifiable type?'],
    },
    {
      q: 'Explain ? extends T, ? super T and PECS.',
      a: 'List<? extends Number> means "a list of some subtype of Number": you can safely read elements as Number but cannot add (except null), so it is a producer. List<? super Integer> means "a list of Integer or a supertype": you can add Integers but reading gives only Object, so it is a consumer. PECS: Producer Extends, Consumer Super. Collections.copy(List<? super T> dest, List<? extends T> src) reads from src and writes into dest. Use plain T when you both read and write.',
      followUps: ['Why is List<Integer> not a subtype of List<Number>?', 'What is the difference between List<?> and List<Object>?'],
    },
    {
      q: 'What is the difference between List<Object>, List<?> and a raw List?',
      a: 'List<Object> is a list that holds any objects; you can add anything, but a List<String> cannot be assigned to it. List<?> is a list of some unknown type; any List<X> can be assigned to it, you can read elements as Object, and you cannot add anything except null. A raw List turns off generic type checking entirely; anything can be assigned and added with only an unchecked warning, which can lead to heap pollution and ClassCastException later.',
      followUps: ['When are raw types still seen today?', 'What does @SuppressWarnings("unchecked") hide?'],
    },
    {
      q: 'Why can you not create a generic array like new T[10] or new List<String>[10]?',
      a: 'Arrays are covariant and check element types at runtime (ArrayStoreException), but generic types are erased, so the array would not know what it must hold and the runtime check would be unsound. The compiler therefore forbids creating them. Workarounds: use a List<T>, create Object[] and cast with @SuppressWarnings (as ArrayList does internally), or use Array.newInstance(clazz, n) with a Class<T>.',
      followUps: ['What is heap pollution?', 'What does @SafeVarargs do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the main benefit of generics?',
      options: ['Faster execution at runtime', 'Type errors are caught at compile time and casts are no longer needed', 'They let you use primitive types in collections', 'They reduce the size of objects in memory'], answer: 1,
      explanation: 'Generics move type checks to the compiler and remove manual casts. Runtime speed and memory are basically unchanged because of erasure.',
      whyWrong: ['Erasure means no runtime speed-up.', '', 'Primitive type arguments are not allowed.', 'Objects are the same size.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens?',
      code: `List<String> list = new ArrayList<>();
list.add(10);`,
      options: ['10 is converted to "10"', 'ClassCastException at runtime', 'Compilation error', 'It works; generics are only hints'], answer: 2,
      explanation: 'The compiler knows the list holds Strings: "incompatible types: int cannot be converted to String".',
      whyWrong: ['Java never converts an int to a String implicitly here.', 'The error is caught earlier, by the compiler.', '', 'The compiler enforces type arguments.'],
    },
    {
      difficulty: 'BASIC', question: 'In Map<String, Integer> m = new HashMap<>(); what is <> called, and since which version?',
      options: ['The diamond operator, Java 7', 'The wildcard operator, Java 5', 'The lambda operator, Java 8', 'The raw type operator, Java 1.4'], answer: 0,
      explanation: 'The diamond lets the compiler infer the type arguments from the left side. It works with anonymous classes since Java 9.',
      whyWrong: ['', 'The wildcard is ?, not <>.', 'The lambda arrow is ->.', 'Generics did not exist in 1.4; leaving out <> entirely gives a raw type.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Does this compile?',
      code: `List<Object> objs = new ArrayList<String>();`,
      options: ['Yes, String is a subclass of Object', 'Yes, but with an unchecked warning', 'It compiles but throws at runtime', 'No: incompatible types, generics are invariant'], answer: 3,
      explanation: 'List<String> is not a List<Object>. If it were, you could add an Integer through objs and corrupt the String list. Use List<? extends Object> or List<?> to accept it.',
      whyWrong: ['Subtyping of elements does not carry over to the generic type.', 'It is a hard error, not a warning.', 'It never gets to runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `List<? extends Number> nums = new ArrayList<Integer>();
nums.add(5);`,
      options: ['5 is added', 'Compilation error', 'ClassCastException', 'UnsupportedOperationException'], answer: 1,
      explanation: 'With ? extends Number the compiler does not know the exact element type (it could be a List<Double>), so it forbids adding anything except null.',
      whyWrong: ['An extends-wildcard list is read-only for the compiler.', '', 'It fails at compile time.', 'That is thrown by immutable lists, which this is not.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which signature correctly copies elements from src to dest following PECS?',
      options: ['<T> void copy(List<T> dest, List<T> src)', '<T> void copy(List<? extends T> dest, List<? super T> src)', '<T> void copy(List<? super T> dest, List<? extends T> src)', 'void copy(List<?> dest, List<?> src)'], answer: 2,
      explanation: 'src produces T values (extends) and dest consumes them (super). This is the real signature of Collections.copy.',
      whyWrong: ['Works, but rejects copying a List<Integer> into a List<Number>.', 'Reversed: you cannot add to an extends list.', '', 'You cannot add anything to a List<?>.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line compiles?',
      options: ['T obj = new T();', 'T[] arr = new T[10];', 'List<int> list = new ArrayList<>();', 'List<int[]> list = new ArrayList<>();'], answer: 3,
      explanation: 'int[] is an array, and arrays are reference types, so List<int[]> is fine. new T() and new T[] are impossible after erasure, and int is primitive.',
      whyWrong: ['T is erased, so the JVM would not know which class to instantiate.', '"generic array creation" error.', 'Primitives cannot be type arguments.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when these two methods are in the same class?',
      code: `void f(List<String> l) { }
void f(List<Integer> l) { }`,
      options: ['Compilation error: name clash, both have the same erasure', 'Valid overloading', 'Compiles, but the call is ambiguous at runtime', 'Compiles; the second hides the first'], answer: 0,
      explanation: 'Both erase to f(List), so they would have the same signature in bytecode. Rename one method or change the parameter types.',
      whyWrong: ['', 'Overloading needs different erased signatures.', 'It does not compile at all.', 'There is no hiding between instance methods of one class.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why did Java implement generics with type erasure?',
      options: ['To make generic code run faster', 'To allow primitive type arguments', 'To stay compatible with existing pre-Java-5 bytecode and libraries', 'Because the JVM cannot store type information'], answer: 2,
      explanation: 'Erasure let old raw-type code and new generic code interoperate without changing the JVM or recompiling existing libraries (migration compatibility).',
      whyWrong: ['Performance was not the goal.', 'Erasure is actually why primitives are not allowed.', '', 'The JVM stores lots of type info (it keeps generic signatures in class files); it was a design choice.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In "interface EmployeeRepository extends JpaRepository<Employee, Long>", what do the type arguments mean?',
      options: ['Employee is the table name, Long is the row count', 'Employee is the entity type, Long is the type of its @Id field', 'Employee is the DTO, Long is the version column', 'They are optional hints that Spring ignores'], answer: 1,
      explanation: 'JpaRepository<T, ID>: T = the entity class, ID = its primary key type. So findById(Long) returns Optional<Employee> and save accepts Employee.',
      whyWrong: ['The table name comes from @Table/@Entity, not from the type argument.', '', 'Repositories work with entities; version is unrelated.', 'Spring reads them to build the repository implementation.'],
    },
  ],
  keyDefinitions: [
    { term: 'Type parameter', meaning: 'Placeholder like T in class Box<T>.' },
    { term: 'Type argument', meaning: 'The real type supplied, like String in Box<String>.' },
    { term: 'Bounded type', meaning: '<T extends Number>: T must be Number or a subtype (bounds can include interfaces: <T extends Number & Comparable<T>>).' },
    { term: 'Wildcard', meaning: '? (unknown), ? extends T (upper bound, producer), ? super T (lower bound, consumer).' },
    { term: 'PECS', meaning: 'Producer Extends, Consumer Super: the rule for choosing wildcards.' },
    { term: 'Type erasure', meaning: 'Removal of type arguments after compilation; T becomes Object or its bound.' },
    { term: 'Raw type', meaning: 'A generic type used without type arguments (List); legacy only.' },
    { term: 'Diamond operator', meaning: '<> on the right side; the compiler infers type arguments (Java 7).' },
  ],
  importantNotes: [
    'Generics are a compile-time feature; at runtime List<String> and List<Integer> are both ArrayList.',
    'Generics are invariant; use wildcards for flexibility.',
    'No primitives as type arguments, no new T(), no generic arrays, no instanceof List<String>.',
    'Avoid raw types and fix unchecked warnings.',
    'A generic method declares its type parameter before the return type: static <T> T first(List<T> l).',
    'Records and interfaces can be generic too: record Pair<K, V>(K key, V value) {}.',
  ],
  quickRevision: [
    'Box<T> → Box<String>: type-safe, no casts.',
    '<T extends Number> → can call Number methods on T.',
    '? extends T = read (producer); ? super T = write (consumer); PECS.',
    'Erasure: T → Object/bound, casts inserted, bridge methods generated.',
    'Diamond <> (Java 7); inference picks T from arguments.',
    'Spring: JpaRepository<T, ID>, ResponseEntity<T>, ParameterizedTypeReference<T>.',
  ],
}
