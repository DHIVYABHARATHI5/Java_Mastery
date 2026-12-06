import type { Lesson } from '../types'

export const constructorReferences: Lesson = {
  slug: 'm6-constructor-references',
  javaVersion: 'Java 8+ (List.of in the example: Java 9+)',
  readMinutes: 19,
  kidExplanation:
    'Think of a toy factory with a big "MAKE" button. You do not build the toy yourself; you hand someone the button and say, "Press this whenever you need a new toy." Each press makes a brand-new toy. A constructor reference like Toy::new is that button. You give it to a method, and the method presses it as many times as it needs.',
  simplerExplanation:
    'Employee::new means "a way to make a new Employee". It does not make one right now; it waits until someone asks. Another example: a cookie cutter. Holding the cutter is not the same as having a cookie. Every time you press the cutter into dough (call get() or apply()), you get a new cookie. Which cutter shape is used depends on what you give it: no dough details → the plain one, a name → the one that takes a name.',
  definition:
    'A constructor reference is a method reference of the form ClassName::new (or ArrayType[]::new) that stands for a lambda which calls a constructor. The functional interface it is assigned to decides which constructor is used: Supplier<T> picks the no-argument constructor, Function<A, T> picks a one-argument constructor, BiFunction<A, B, T> picks a two-argument constructor, and IntFunction<T[]> with T[]::new creates an array of a given length.',
  why: [
    'Shorter than the lambda: Employee::new instead of name -> new Employee(name).',
    'Lets a method create objects without knowing the exact class at compile time — the caller decides by passing ArrayList::new or LinkedList::new (a simple factory).',
    'Stream APIs need it: toArray(String[]::new) returns a typed String[] instead of Object[], and Collectors.toCollection(TreeSet::new) chooses the result collection.',
    'Clean entity-to-DTO mapping: .map(EmployeeDto::new) when the DTO has a constructor that takes the entity.',
    'Objects are created lazily, only when needed: orElseGet(ArrayList::new) or computeIfAbsent(key, k -> new ArrayList<>()).',
  ],
  realWorld: {
    title: 'A photocopier with different trays',
    text: 'A photocopier has a "copy" button. Press it with nothing in the tray and you get a blank page (no-arg constructor). Put one original in and you get a copy of it (one-argument constructor). The button is the same — Employee::new — but what you feed it decides which kind of page comes out. The office manager (a stream or a factory) presses the button for each request.',
  },
  internal: [
    'ClassName::new is compiled like any other method reference: the target functional interface\'s single abstract method gives the argument types, and the compiler picks the constructor whose parameters fit those types (normal overload resolution).',
    'Supplier<Employee> → get() has no parameters → Employee(). Function<String, Employee> → apply(String) → Employee(String). BiFunction<String, String, Employee> → Employee(String, String).',
    'If no constructor matches, compilation fails with "incompatible types: invalid constructor reference". There is no TriFunction in the JDK, so for three or more arguments you write your own functional interface or use a lambda.',
    'Nothing is constructed when the reference is created. Every call to get()/apply() runs new again and returns a fresh object.',
    'Array constructor references: int[]::new is equivalent to n -> new int[n] and fits IntFunction<int[]>. Stream.toArray(IntFunction<A[]> generator) calls it with the exact size to obtain a correctly typed array.',
    'For generic classes the type argument is inferred: Supplier<List<String>> s = ArrayList::new behaves like () -> new ArrayList<String>().',
    'Like other references, it compiles to invokedynamic; the runtime-generated class calls the constructor directly.',
  ],
  syntax: {
    code: `Supplier<Employee>                    s  = Employee::new;   // () -> new Employee()
Function<String, Employee>            f  = Employee::new;   // n -> new Employee(n)
BiFunction<String, String, Employee>  bf = Employee::new;   // (n, d) -> new Employee(n, d)

IntFunction<int[]>       arr   = int[]::new;                // n -> new int[n]
String[] names = stream.toArray(String[]::new);             // typed array from a stream
TreeSet<String> set = stream.collect(Collectors.toCollection(TreeSet::new));`,
    note: 'Same text Employee::new, different constructor: the target interface decides. Array form: Type[]::new.',
  },
  example: {
    title: 'Choosing constructors, arrays, collections, factories and DTO mapping',
    code: `import java.util.*;
import java.util.function.*;
import java.util.stream.Collectors;

public class ConstructorRefDemo {

    static class Employee {
        final String name;
        final String dept;
        final double salary;

        Employee() { this("Trainee", "NA", 0); }
        Employee(String name) { this(name, "NA", 0); }
        Employee(String name, String dept) { this(name, dept, 0); }
        Employee(String name, String dept, double salary) {
            this.name = name; this.dept = dept; this.salary = salary;
        }
    }

    static class EmployeeDto {
        final String label;
        EmployeeDto(Employee e) { this.label = e.name + " (" + e.dept + ")"; }
        public String toString() { return label; }
    }

    public static void main(String[] args) {
        Supplier<Employee> blank = Employee::new;                    // Employee()
        Function<String, Employee> byName = Employee::new;           // Employee(String)
        BiFunction<String, String, Employee> byDept = Employee::new; // Employee(String, String)

        System.out.println(blank.get().name + ", " + byName.apply("Asha").name
                + ", " + byDept.apply("Ravi", "HR").dept);

        List<Employee> staff = List.of(new Employee("Meena", "IT", 90000),
                new Employee("Arun", "HR", 60000), new Employee("Zoya", "IT", 75000));

        List<EmployeeDto> dtos = staff.stream().map(EmployeeDto::new).collect(Collectors.toList());
        System.out.println("DTOs: " + dtos);

        TreeSet<String> depts = staff.stream().map(e -> e.dept)
                .collect(Collectors.toCollection(TreeSet::new));
        System.out.println("Depts: " + depts);

        IntFunction<int[]> arrayMaker = int[]::new;
        System.out.println("int[] length: " + arrayMaker.apply(5).length);

        String[] names = staff.stream().map(e -> e.name).toArray(String[]::new);
        System.out.println("Array: " + Arrays.toString(names));

        Map<String, Supplier<List<String>>> factory = new TreeMap<>();
        factory.put("array", ArrayList::new);
        factory.put("linked", LinkedList::new);
        List<String> list = factory.get("linked").get();
        System.out.println("Factory made: " + list.getClass().getSimpleName());
    }
}`,
    output: `Trainee, Asha, HR
DTOs: [Meena (IT), Arun (HR), Zoya (IT)]
Depts: [HR, IT]
int[] length: 5
Array: [Meena, Arun, Zoya]
Factory made: LinkedList`,
    lineByLine: [
      { lines: '1-3', text: 'Imports collections, functional interfaces and Collectors.' },
      { lines: '7-18', text: 'Employee has four overloaded constructors (0, 1, 2 and 3 parameters). The shorter ones chain to the full one with this(...).' },
      { lines: '20-24', text: 'A DTO whose constructor takes an Employee. This shape (Employee → EmployeeDto) matches Function<Employee, EmployeeDto>.' },
      { lines: '27', text: 'Supplier.get() has no parameters, so Employee::new resolves to Employee().' },
      { lines: '28', text: 'Function<String, Employee>.apply(String) → Employee(String).' },
      { lines: '29', text: 'BiFunction<String, String, Employee>.apply(String, String) → Employee(String, String). Same text, three different constructors.' },
      { lines: '31-32', text: 'Each get()/apply() call creates a new object: Trainee (default name), Asha, and dept HR.' },
      { lines: '34-35', text: 'An immutable list of three employees (List.of is Java 9+).' },
      { lines: '37', text: 'map(EmployeeDto::new) calls new EmployeeDto(e) for every employee — the common entity-to-DTO pattern.' },
      { lines: '40-41', text: 'Collectors.toCollection(TreeSet::new) uses the Supplier to create the result collection, so departments come out sorted and unique.' },
      { lines: '44-45', text: 'Array constructor reference: int[]::new is n -> new int[n]. apply(5) builds an int array of length 5.' },
      { lines: '47', text: 'toArray(String[]::new) asks the stream to create a String[] of the exact size, giving a typed array instead of Object[].' },
      { lines: '50-53', text: 'A simple factory: a map from a key to a Supplier. The caller picks a key, and the matching constructor runs only when get() is called.' },
      { lines: '54', text: 'getSimpleName() shows which class was actually created.' },
    ],
  },
  execution: [
    'Three references to Employee::new are created; no Employee exists yet.',
    'blank.get() → new Employee() → chains to Employee("Trainee", "NA", 0). byName.apply("Asha") → name "Asha". byDept.apply("Ravi", "HR") → dept "HR". Printed: "Trainee, Asha, HR".',
    'The stream calls new EmployeeDto(e) for Meena, Arun, Zoya in encounter order → [Meena (IT), Arun (HR), Zoya (IT)].',
    'toCollection calls TreeSet::new once to create an empty TreeSet, then adds IT, HR, IT → sorted, duplicates removed → [HR, IT].',
    'arrayMaker.apply(5) → new int[5] → length 5.',
    'toArray(String[]::new) calls the generator with size 3, fills it → [Meena, Arun, Zoya].',
    'factory.get("linked") returns the LinkedList::new Supplier; get() creates a new LinkedList → "Factory made: LinkedList".',
  ],
  diagram: {
    title: 'One reference, different constructors — and where streams use them',
    ascii: `  Employee::new  assigned to ...             calls ...
  ───────────────────────────────────────     ───────────────────────────────
  Supplier<Employee>          get()        ─▶ new Employee()
  Function<String,Employee>   apply(n)     ─▶ new Employee(n)
  BiFunction<String,String,Employee>       ─▶ new Employee(n, d)
  (3+ args: no TriFunction in the JDK → custom interface or lambda)

  Streams pipeline using constructor references:

  staff ──▶ stream() ──▶ map(EmployeeDto::new) ──▶ collect(toList())  ─▶ [Meena (IT), ...]
  source                 intermediate op           terminal op

  staff ──▶ stream() ──▶ map(e -> e.dept) ──▶ collect(toCollection(TreeSet::new)) ─▶ [HR, IT]
                                                    TreeSet::new called once
  staff ──▶ stream() ──▶ map(e -> e.name) ──▶ toArray(String[]::new)  ─▶ String[3]
                                                    generator called with size 3`,
  },
  mistakes: [
    { mistake: 'Supplier<Employee> s = Employee::new; when Employee only has Employee(String) → "invalid constructor reference".', fix: 'The functional interface must match an existing constructor. Use Function<String, Employee>, or add a no-arg constructor.' },
    { mistake: 'Calling stream.toArray() and casting the result: (String[]) stream.toArray() → ClassCastException at runtime.', fix: 'toArray() with no argument always returns Object[]. Use toArray(String[]::new) to get a String[].' },
    { mistake: 'Expecting Function<Integer, List<String>> f = ArrayList::new; f.apply(10) to give a list of 10 elements.', fix: 'It calls new ArrayList<>(10), where 10 is the initial capacity; size() is 0. Read which constructor your reference resolves to.' },
    { mistake: 'Assuming a constructor reference creates one shared object.', fix: 'Every get()/apply() runs new again. If you need one shared instance, create it once and use a bound reference or a variable.' },
    { mistake: 'Trying to pass three constructor arguments through a built-in interface.', fix: 'Java has no TriFunction. Write @FunctionalInterface interface TriFunction<A, B, C, R> { R apply(A a, B b, C c); } or use a lambda / builder.' },
    { mistake: 'Writing Collectors.toCollection(TreeSet::new) inline in println and getting an inference error.', fix: 'Assign the result to a typed variable (TreeSet<String> set = ...) or give the type witness, so the compiler can infer the element type.' },
  ],
  realTimeUsage: [
    'DTO mapping in Spring Boot REST services: employeeRepository.findAll().stream().map(EmployeeResponse::new).toList(), where the record or class has a constructor taking the entity (toList() is Java 16+).',
    'Spring Data JPA results into specific collections: repo.findAll().stream().map(Employee::getEmail).collect(Collectors.toCollection(TreeSet::new)) for a sorted, unique list of emails.',
    'Grouping with a chosen map type: Collectors.groupingBy(Employee::getDept, TreeMap::new, Collectors.toList()) to get departments in sorted order in a report.',
    'Optional fallbacks: cache.get(key).orElseGet(ArrayList::new) creates the empty list only when needed.',
    'Exception factories: repo.findById(id).orElseThrow(EntityNotFoundException::new) uses the no-arg constructor as a Supplier (use a lambda when you need a message).',
    'Converting to arrays for older APIs: list.toArray(String[]::new) (Collection.toArray(IntFunction) is Java 11+), e.g. for Spring\'s String[] parameters like requestMatchers(String...).',
  ],
  interview: [
    {
      q: 'What is a constructor reference and how does Java decide which constructor to call?',
      a: 'ClassName::new is a method reference to a constructor. The compiler looks at the target functional interface\'s single abstract method and uses its parameter types to pick a constructor by normal overload resolution. Supplier<T> → no-arg, Function<A, T> → one argument of type A, BiFunction<A, B, T> → two arguments. If none matches, compilation fails. The constructor runs each time the functional method is called, not when the reference is created.',
      followUps: ['How would you reference a constructor with three parameters?', 'Can you write a constructor reference for an abstract class or interface?'],
    },
    {
      q: 'Why do we pass String[]::new to Stream.toArray?',
      a: 'Because of type erasure the stream does not know its element type at runtime, so toArray() can only return Object[]. toArray(IntFunction<A[]> generator) lets the caller supply a function that creates an array of the right type and size; String[]::new is n -> new String[n]. The result is a real String[] with no cast. Since Java 11, Collection.toArray(IntFunction) works the same way for lists and sets.',
      followUps: ['What happens if you cast the result of toArray() to String[]?', 'What is the difference between list.toArray(new String[0]) and list.toArray(String[]::new)?'],
    },
    {
      q: 'How are constructor references used for mapping entities to DTOs in Spring Boot?',
      a: 'Give the DTO (often a record) a constructor that accepts the entity, e.g. record EmployeeDto(Long id, String name) { EmployeeDto(Employee e) { this(e.getId(), e.getName()); } }. The service then does repo.findAll().stream().map(EmployeeDto::new).toList(). It keeps the controller from exposing JPA entities, avoids lazy-loading surprises during JSON serialisation, and keeps mapping code in one place. In larger projects a mapper (MapStruct) is often used instead, referenced as mapper::toDto.',
      followUps: ['Why should controllers not return JPA entities directly?', 'What are Spring Data JPA projections and how do they compare?'],
    },
    {
      q: 'How can constructor references implement a factory?',
      a: 'Store Suppliers (or Functions) in a map keyed by type: Map<String, Supplier<Notification>> registry = Map.of("EMAIL", EmailNotification::new, "SMS", SmsNotification::new); then registry.get(type).get() creates the right object. No if/else or switch is needed, new types are added by registering another reference, and objects are created only when requested. Spring does something similar with its bean factories, and you can inject Map<String, Bean> to get all implementations keyed by bean name.',
      followUps: ['How would you handle an unknown key?', 'How does this compare with a switch expression over a sealed interface?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which is the correct constructor reference for the Employee class?',
      options: ['Employee::new', 'new::Employee', 'Employee::new()', 'Employee.new'], answer: 0,
      explanation: 'The class name, then ::, then the keyword new, with no brackets.',
      whyWrong: ['', 'The order is reversed.', 'Method and constructor references never have brackets.', 'The dot form is not valid Java.'],
    },
    {
      difficulty: 'BASIC', question: 'Supplier<ArrayList<String>> s = ArrayList::new; — which constructor is used when s.get() is called?',
      options: ['ArrayList(int initialCapacity)', 'ArrayList(Collection c)', 'ArrayList() — the no-argument constructor', 'None; it does not compile'], answer: 2,
      explanation: 'Supplier.get() takes no arguments, so the no-arg constructor is chosen.',
      whyWrong: ['That needs one int argument (e.g. Function<Integer, ...> or IntFunction).', 'That needs one Collection argument.', '', 'It compiles; ArrayList has a public no-arg constructor.'],
    },
    {
      difficulty: 'BASIC', question: 'What does stream.toArray(String[]::new) return?',
      options: ['Object[]', 'List<String>', 'A Stream<String[]>', 'String[]'], answer: 3,
      explanation: 'The generator String[]::new creates a String[] of the right size, so the result is a typed String[].',
      whyWrong: ['toArray() without a generator returns Object[].', 'toArray returns an array, not a list.', 'toArray is a terminal operation; it does not return a stream.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Function<String, StringBuilder> f = StringBuilder::new;
System.out.println(f.apply("abc").reverse());`,
      options: ['abc', 'cba', 'Compilation error', 'An empty line'], answer: 1,
      explanation: 'Function<String, StringBuilder> picks new StringBuilder(String). reverse() then gives "cba".',
      whyWrong: ['reverse() changes the builder.', '', 'StringBuilder(String) exists, so it compiles.', 'The builder starts with "abc", not empty.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class Employee {
    Employee(String name) { }
}
Supplier<Employee> s = Employee::new;`,
      options: ['Compiles; name is null', 'Runtime exception when get() is called', 'Compilation error: invalid constructor reference', 'Compiles; Java adds a default constructor'], answer: 2,
      explanation: 'Supplier needs a no-arg constructor. Employee only has Employee(String), and no default constructor is added when another constructor exists.',
      whyWrong: ['Java never fills missing arguments with null.', 'It fails before running.', '', 'A default constructor is added only when no constructor is written.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Function<Integer, List<String>> f = ArrayList::new;
System.out.println(f.apply(10).size());`,
      options: ['0', '10', '1', 'Compilation error'], answer: 0,
      explanation: 'Function<Integer, ...> resolves to new ArrayList<>(int initialCapacity). Capacity is reserved space, not elements, so size() is 0.',
      whyWrong: ['', '10 is the capacity, not the size.', 'The list is empty; 10 is not added as an element.', 'ArrayList(int) matches after unboxing, so it compiles.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class C {
    static int n;
    C() { n++; }
}
Supplier<C> s = C::new;
System.out.print(C.n + " ");
s.get();
s.get();
System.out.println(C.n);`,
      options: ['1 3', '0 1', '1 2', '0 2'], answer: 3,
      explanation: 'Creating the reference does not call the constructor (n is still 0). Each get() runs new C(), so after two calls n is 2.',
      whyWrong: ['The reference itself creates nothing.', 'Each get() creates a new object, not a shared one.', 'n is 0 before any get().', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `TreeSet<String> t = Stream.of("b", "a", "c", "a")
        .collect(Collectors.toCollection(TreeSet::new));
System.out.println(t);`,
      options: ['[b, a, c, a]', '[b, a, c]', '[a, b, c]', '[a, a, b, c]'], answer: 2,
      explanation: 'TreeSet::new supplies the target collection. A TreeSet removes duplicates and keeps elements sorted.',
      whyWrong: ['A set does not keep duplicates.', 'TreeSet sorts; it does not keep insertion order.', '', 'Duplicates are removed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is toArray(String[]::new) needed instead of (String[]) stream.toArray()?',
      options: ['The cast is slower but works', 'Because of type erasure, toArray() creates an Object[]; casting it to String[] throws ClassCastException, while the generator creates a real String[]', 'toArray() does not exist on streams', 'String[]::new sorts the array'], answer: 1,
      explanation: 'An Object[] can never be cast to String[] even if it only holds strings. The generator lets the stream build an array of the right runtime type.',
      whyWrong: ['The cast fails at runtime.', '', 'Stream.toArray() exists and returns Object[].', 'It only creates the array; it does not sort.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring service converts entities with repo.findAll().stream().map(EmployeeDto::new).toList(). What must EmployeeDto have?',
      options: ['A no-argument constructor', 'A static method called new', 'A constructor that takes an Employee (the stream element type)', 'An @Entity annotation'], answer: 2,
      explanation: 'map needs a Function<Employee, EmployeeDto>, so EmployeeDto::new resolves to EmployeeDto(Employee).',
      whyWrong: ['A no-arg constructor fits Supplier, not Function.', 'new is a keyword; you cannot define a method with that name.', '', 'DTOs should not be JPA entities.'],
    },
  ],
  keyDefinitions: [
    { term: 'Constructor reference', meaning: 'ClassName::new — a method reference that calls a constructor each time the functional method runs.' },
    { term: 'Array constructor reference', meaning: 'Type[]::new — equivalent to n -> new Type[n]; fits IntFunction<Type[]>.' },
    { term: 'Generator', meaning: 'The IntFunction<A[]> passed to toArray that creates a typed array of a given size.' },
    { term: 'Collectors.toCollection', meaning: 'Collector that adds stream elements to a collection created by the given Supplier, e.g. TreeSet::new.' },
    { term: 'Factory (with Suppliers)', meaning: 'A map or method that hands out Supplier/Function constructor references so objects are created on demand.' },
  ],
  importantNotes: [
    'The target interface decides the constructor: Supplier → 0 args, Function → 1, BiFunction → 2.',
    'No object is created until get()/apply() is called; each call creates a new object.',
    'toArray() returns Object[]; toArray(String[]::new) returns String[].',
    'Function<Integer, List<T>> with ArrayList::new uses the capacity constructor — size is 0.',
    'No built-in TriFunction: write your own functional interface for 3+ constructor arguments.',
    'Abstract classes and interfaces cannot be used with ::new (they cannot be instantiated).',
  ],
  quickRevision: [
    'Employee::new + Supplier = new Employee(); + Function<String,..> = new Employee(s).',
    'int[]::new = n -> new int[n]; stream.toArray(String[]::new).',
    'collect(Collectors.toCollection(TreeSet::new)) → sorted, unique.',
    'map(EmployeeDto::new) → DTO constructor that takes the entity.',
    'Factory: Map<String, Supplier<T>> of constructor references.',
  ],
}
