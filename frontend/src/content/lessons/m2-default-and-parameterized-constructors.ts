import type { Lesson } from '../types'

export const defaultAndParameterizedConstructors: Lesson = {
  slug: 'm2-default-and-parameterized-constructors',
  readMinutes: 20,
  kidExplanation:
    'Imagine ordering a pizza. If you just say "One pizza, please!" the shop gives you their standard pizza: medium size, cheese only. That is the default. But you can also say "One large pizza with mushrooms and olives." Now the shop makes it exactly your way. That is the parameterized way. A default constructor makes an object the "standard" way with no details from you; a parameterized constructor makes it using the details you give.',
  simplerExplanation:
    'A default constructor is "make one the usual way". A parameterized constructor is "make one with these details". Example 1: buying a school notebook. Ask for "a notebook" and you get the regular 100-page ruled one (default). Ask for "a 200-page unruled notebook" and you get exactly that (parameterized). Example 2: photocopying. You can make a fresh photocopy of a form that someone already filled in. That copy has the same details but is a separate sheet of paper. This is like a "copy constructor": a new object made from an existing one.',
  definition:
    'A default constructor is the no-argument constructor the compiler adds automatically when a class declares no constructors at all; it has the same access as the class and just calls super(). A no-arg constructor is any constructor with no parameters, whether the compiler wrote it or you did. A parameterized constructor takes arguments to initialise fields. A class can overload constructors (several with different parameter lists), chain them with this(...), and offer a copy constructor that builds a new object from an existing one.',
  why: [
    'Different callers have different information: sometimes you know only the name, sometimes name and price. Overloaded constructors serve all of them without duplicate code.',
    'Parameterized constructors make required data mandatory, so you cannot create an Order without a customer id.',
    'Understanding exactly when the compiler adds a default constructor explains many "constructor X cannot be applied to given types" compile errors.',
    'A parent class without a no-arg constructor forces every child to call super(...) explicitly. This is a very common interview and real-project trap.',
    'Copy constructors give a clear, safe way to duplicate objects, and are generally preferred over clone().',
  ],
  realWorld: {
    title: 'Opening a mobile connection',
    text: 'A telecom shop can give you a prepaid SIM with the default plan if you just ask for "a SIM" (no-arg constructor). You can also ask for a specific plan, number and data pack (parameterized constructor). If you want a second SIM for your family with exactly the same plan, they copy your plan into a new connection (copy constructor). Each SIM is a separate object, even when the details match.',
  },
  internal: [
    'The compiler adds a default constructor ONLY when the class declares no constructor at all. It takes no parameters, has the same access modifier as the class (public class → public constructor, package-private class → package-private constructor), and its body is just super();',
    'You can confirm this with javap: compiling "class Acc { }" and running javap -p Acc.class shows "Acc();".',
    'Every constructor begins with a call to another constructor: either this(...) (same class) or super(...) (parent). If you write neither, the compiler inserts super(); with no arguments.',
    'So if the parent has no accessible no-arg constructor, the inserted super(); does not compile. The child must explicitly call super(arguments) in each of its constructors.',
    'Overloaded constructors are chosen at compile time using the same rules as overloaded methods: exact match or widening, then boxing, then varargs, then the most specific match. new P(null) with P(String) and P(Object) picks P(String) because String is more specific.',
    'this(...) chains must end in a constructor that calls super(...). A cycle such as A() → A(int) → A() is detected by the compiler: "recursive constructor invocation".',
    'In Java 17 and 21, this(...) or super(...) must be the very first statement. Java 25 finalised "flexible constructor bodies" (JEP 513): statements that do not use the object under construction (for example argument validation) may now appear before super(...)/this(...).',
    'A final field must be assigned exactly once on every constructor path. Chaining with this(...) to one "main" constructor makes that easy.',
  ],
  syntax: {
    code: `class Product {
    private final String name;
    private final double price;

    Product() {                      // no-arg (written by you)
        this("Unnamed", 0.0);
    }

    Product(String name) {           // overloaded
        this(name, 99.0);
    }

    Product(String name, double price) {   // main constructor
        this.name = name;
        this.price = price;
    }

    Product(Product other) {         // copy constructor
        this(other.name, other.price);
    }
}`,
    note: 'Pattern: put the real initialisation in one "main" constructor and let the others delegate with this(...). Write the no-arg constructor yourself whenever a framework or caller needs it.',
  },
  example: {
    title: 'Overloaded constructors, chaining, a copy constructor and a parent without a no-arg constructor',
    code: `class Item {
    protected final String sku;

    Item(String sku) {
        this.sku = sku;
        System.out.println("Item(" + sku + ")");
    }
}

public class Product extends Item {
    private final String name;
    private final double price;

    public Product() {
        this("NA", "Unnamed", 0.0);
    }

    public Product(String sku, String name) {
        this(sku, name, 99.0);
    }

    public Product(String sku, String name, double price) {
        super(sku);
        this.name = name;
        this.price = price;
        System.out.println("Product(" + name + ", " + price + ")");
    }

    public Product(Product other) {
        this(other.sku, other.name, other.price);
        System.out.println("copied " + other.name);
    }

    public static void main(String[] args) {
        Product p1 = new Product();
        Product p2 = new Product("P-10", "Pen");
        Product p3 = new Product(p2);
        System.out.println(p3.name + " " + p3.price + " same object? " + (p2 == p3));
    }
}`,
    output: `Item(NA)
Product(Unnamed, 0.0)
Item(P-10)
Product(Pen, 99.0)
Item(P-10)
Product(Pen, 99.0)
copied Pen
Pen 99.0 same object? false`,
    lineByLine: [
      { lines: '1-8', text: 'Parent class Item has only a parameterized constructor. Because a constructor is declared, the compiler does NOT add a default one. So Item has no no-arg constructor.' },
      { lines: '10-12', text: 'Product extends Item and has two final fields that every constructor path must assign exactly once.' },
      { lines: '14-16', text: 'A no-arg constructor written by us (not the compiler\'s default). It delegates to the 3-arg constructor with fallback values.' },
      { lines: '18-20', text: 'Overloaded 2-arg constructor: uses a default price of 99.0 and delegates again.' },
      { lines: '22-27', text: 'The "main" constructor that all others end up in. It is the only one that touches the fields.' },
      { lines: '23', text: 'super(sku) is required. Without it the compiler would insert super(), which fails because Item() does not exist.' },
      { lines: '29-32', text: 'Copy constructor: builds a NEW Product with the same values as an existing one, reusing the main constructor through this(...).' },
      { lines: '35', text: 'Chain: Product() → Product(String, String, double) → Item(String).' },
      { lines: '36', text: 'Chain: Product(String, String) → Product(String, String, double) → Item(String).' },
      { lines: '37', text: 'Copy constructor: same chain plus the extra "copied" line, printed last because this(...) runs completely first.' },
      { lines: '38', text: 'p3 has the same data as p2 but is a separate object, so p2 == p3 is false.' },
    ],
  },
  execution: [
    'new Product(): the no-arg constructor starts and immediately calls this("NA", "Unnamed", 0.0).',
    'The 3-arg constructor calls super("NA"). Item stores sku and prints "Item(NA)".',
    'Back in the 3-arg constructor: name and price are set, "Product(Unnamed, 0.0)" is printed. The no-arg body has nothing more to do.',
    'new Product("P-10", "Pen"): the 2-arg constructor calls this("P-10", "Pen", 99.0) → super("P-10") prints "Item(P-10)", then "Product(Pen, 99.0)".',
    'new Product(p2): the copy constructor reads p2\'s sku, name and price and calls this(...) with them. "Item(P-10)" and "Product(Pen, 99.0)" are printed.',
    'Control returns to the copy constructor body, which prints "copied Pen".',
    'The last line prints p3\'s fields and the result of p2 == p3 (false: two different heap objects).',
  ],
  animation: 'constructor',
  diagram: {
    title: 'Constructor chains and the default-constructor rule',
    ascii: `  Rule: compiler adds  ClassName() { super(); }
        ONLY IF the class declares NO constructors.

  class A { }                    →  A() { super(); }  added ✔
  class B { B(int x) {} }        →  nothing added  ✘  (new B() fails)

  Chains in the example:

  new Product()               new Product("P-10","Pen")     new Product(p2)
       │ this(...)                  │ this(...)                  │ this(...)
       ▼                            ▼                            ▼
  ┌──────────────────────────────────────────────────────────────────┐
  │        Product(String sku, String name, double price)            │
  │            super(sku) ──────────────▶ Item(String sku)           │
  └──────────────────────────────────────────────────────────────────┘
       prints Item(...) first, then Product(...), then any remaining
       body of the constructor that started the chain ("copied Pen")`,
  },
  mistakes: [
    { mistake: 'Adding a parameterized constructor to a class that other code creates with new X(), and suddenly getting "constructor X in class X cannot be applied to given types".', fix: 'The compiler stopped adding the default constructor. Write an explicit no-arg constructor if callers (or frameworks like JPA, Jackson) need it.' },
    { mistake: 'Parent has only Parent(String s); child writes Child() { } with no super call.', fix: 'The implicit super() cannot find Parent(). Call super("value") explicitly as the first statement of every child constructor.' },
    { mistake: 'Copying the logic (field assignments, validation) into every overloaded constructor.', fix: 'Keep one main constructor and delegate to it with this(...). Validation lives in one place.' },
    { mistake: 'Writing a copy constructor that copies a mutable List reference: this.items = other.items;', fix: 'That is a shallow copy: both objects share one list. Make a defensive copy: this.items = new ArrayList<>(other.items); (or List.copyOf for an immutable copy).' },
    { mistake: 'Creating a cycle: A() { this(1); } and A(int x) { this(); }', fix: 'The compiler rejects it with "recursive constructor invocation". Every chain must end in a constructor that calls super(...).' },
  ],
  realTimeUsage: [
    'JPA/Hibernate entities need a public or protected no-arg constructor. If you add an all-args constructor, also add one, typically protected Employee() {} or Lombok\'s @NoArgsConstructor(access = AccessLevel.PROTECTED).',
    'Lombok generates constructors: @NoArgsConstructor, @AllArgsConstructor, @RequiredArgsConstructor (one parameter per final or @NonNull field). @RequiredArgsConstructor is the common way to do Spring constructor injection.',
    'Spring picks the constructor for a bean: if there is only one, it is used automatically (no @Autowired needed since Spring 4.3). With several, Spring uses the one marked @Autowired, otherwise falls back to the no-arg constructor, and fails if neither exists.',
    'Jackson needs either a no-arg constructor plus setters, or a constructor annotated with @JsonCreator. Java records work out of the box because Jackson uses their canonical constructor.',
    'Custom exceptions overload constructors to mirror RuntimeException: (), (String message), (String message, Throwable cause), each calling the matching super(...).',
  ],
  interview: [
    {
      q: 'When does the compiler provide a default constructor, and what does it look like?',
      a: 'Only when the class declares no constructors at all. It has no parameters, the same access modifier as the class, and a body that only calls super(). As soon as you write any constructor, even a parameterized one, the compiler adds nothing.',
      followUps: ['Is a no-arg constructor you write yourself called a "default constructor"?', 'What access does the default constructor of a package-private class have?', 'Does an enum get a default constructor? (Yes, an implicit private one.)'],
    },
    {
      q: 'What happens if the parent class has no no-arg constructor?',
      a: 'Every child constructor must explicitly call one of the parent\'s constructors with super(arguments). If it does not, the compiler inserts super() and reports an error because no such constructor exists. This also applies to a child with no constructors at all: its compiler-generated default constructor calls super(), which fails.',
      followUps: ['How do you fix it without changing the parent?', 'Can the child call this(...) instead of super(...)?'],
    },
    {
      q: 'What is a copy constructor? Why is it often preferred over clone()?',
      a: 'A copy constructor takes an object of the same class and creates a new object with the same state: Product(Product other). Compared with clone(), it needs no Cloneable marker interface, no CloneNotSupportedException handling, no casting, and it works with final fields. You decide explicitly how deep the copy is. Collections use the same idea: new ArrayList<>(otherList).',
      followUps: ['What is the difference between a shallow copy and a deep copy?', 'How do you copy a mutable field safely?'],
    },
    {
      q: 'How do you avoid code duplication across several overloaded constructors?',
      a: 'Use constructor chaining: put all the initialisation and validation in one main constructor and have the others call it with this(...) and default values. For many optional parameters, use the Builder pattern (or Lombok @Builder) or static factory methods with meaningful names instead of a long list of constructors.',
      followUps: ['What is the telescoping constructor problem?', 'Static factory method vs constructor: pros and cons?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'When does the Java compiler add a default constructor to a class?',
      options: ['Always', 'Only when the class declares no constructor at all', 'Only when the class has a parameterized constructor', 'Only when the class is public'], answer: 1,
      explanation: 'The default constructor is added only if you write no constructors.',
      whyWrong: ['If you write any constructor, nothing is added.', '', 'That is exactly when it is NOT added.', 'Classes with any access level get one when they declare no constructor.'],
    },
    {
      difficulty: 'BASIC', question: 'What access modifier does the compiler-generated default constructor have?',
      options: ['Always public', 'Always private', 'Always package-private', 'The same access as the class'], answer: 3,
      explanation: 'By the Java Language Specification, the default constructor has the same access modifier as its class.',
      whyWrong: ['Only public classes get a public default constructor.', 'It is not private (except for enums, which follow their own rules).', 'Only package-private classes get a package-private one.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is constructor overloading?',
      options: ['Having several constructors in one class with different parameter lists', 'A child class replacing the parent\'s constructor', 'Calling a constructor many times in a loop', 'Giving a constructor a return type'], answer: 0,
      explanation: 'Like method overloading: same name (the class name), different parameter lists.',
      whyWrong: ['', 'Constructors are not inherited, so they cannot be overridden.', 'That just creates many objects.', 'A constructor with a return type becomes a method.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `class Parent {
    Parent(String s) { }
}
class Child extends Parent {
    Child() { }
}`,
      options: ['Compiles fine', 'Compiles, but throws an exception at runtime', 'Compilation error in Child: Parent() not found', 'Compilation error in Parent'], answer: 2,
      explanation: 'Child() gets an implicit super(), but Parent has no no-arg constructor. Fix: Child() { super("x"); }',
      whyWrong: ['The implicit super() has no matching constructor.', 'The error is caught at compile time.', '', 'Parent itself is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed by new A()?',
      code: `class A {
    A() {
        this(1);
        System.out.print("A() ");
    }
    A(int x) {
        System.out.print("A(int) ");
    }
}`,
      options: ['A() A(int)', 'A(int) A()', 'A()', 'A(int)'], answer: 1,
      explanation: 'this(1) runs A(int) completely first; then the rest of A() runs.',
      whyWrong: ['this(1) runs before the print in A().', '', 'A(int) also runs through this(1).', 'The rest of A() still runs after this(1) returns.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Team {
    List<String> members;
    Team(List<String> m) { members = m; }
    Team(Team other) { this.members = other.members; }
}

List<String> list = new ArrayList<>(List.of("A"));
Team t1 = new Team(list);
Team t2 = new Team(t1);
t2.members.add("B");
System.out.println(t1.members);`,
      options: ['[A]', '[B]', 'UnsupportedOperationException', '[A, B]'], answer: 3,
      explanation: 'The copy constructor is shallow: t1 and t2 share the same list, so adding through t2 is visible through t1. Use new ArrayList<>(other.members) for an independent copy.',
      whyWrong: ['Only true if the copy constructor copied the list.', '"A" is still in the list.', 'The list is a mutable ArrayList, not List.of(...) itself.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `class X {
    X()      { this(5); }
    X(int a) { this(); }
}`,
      options: ['Compilation error: recursive constructor invocation', 'StackOverflowError when new X() runs', 'Compiles and runs normally', 'Infinite loop, but no error'], answer: 0,
      explanation: 'The compiler detects constructor cycles and refuses to compile them.',
      whyWrong: ['', 'It never gets to run; the compiler rejects it.', 'A cycle with no super(...) is illegal.', 'The compiler catches it first.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed by new P(null)?',
      code: `class P {
    P(String s) { System.out.print("String"); }
    P(Object o) { System.out.print("Object"); }
}`,
      options: ['Object', 'Compilation error: ambiguous', 'String', 'NullPointerException'], answer: 2,
      explanation: 'null fits both, but String is more specific than Object (String is a subtype of Object), so P(String) is chosen.',
      whyWrong: ['The most specific applicable constructor wins, not the most general.', 'It would be ambiguous only if neither type were a subtype of the other (e.g. String and Integer).', '', 'Passing null is fine; nothing is dereferenced.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring @Service has two constructors, neither annotated with @Autowired, and no no-arg constructor. What happens at startup?',
      options: ['Spring picks the constructor with the most parameters', 'Spring fails to create the bean because it cannot decide which constructor to use', 'Spring picks the first constructor in the file', 'Spring injects null for all fields'], answer: 1,
      explanation: 'With one constructor Spring uses it automatically. With several, it needs one marked @Autowired, or else it falls back to a no-arg constructor. With neither, bean creation fails ("No default constructor found").',
      whyWrong: ['Spring does not guess by parameter count for plain beans.', '', 'Source order is not used.', 'Spring never silently injects nulls here; it fails fast.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Java NOT add a no-arg constructor when you have written a parameterized one?',
      options: ['To save memory in the .class file', 'Because a class can have only one constructor', 'Because no-arg constructors are deprecated', 'Your constructor states what data an object needs; a silent no-arg constructor would let callers skip it'], answer: 3,
      explanation: 'If you require new Account(owner), an automatic Account() would allow invalid objects. You must add a no-arg constructor yourself, on purpose.',
      whyWrong: ['Memory is not the reason.', 'Classes can have many constructors.', 'No-arg constructors are common and not deprecated.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Default constructor', meaning: 'Compiler-generated no-arg constructor, added only when a class declares no constructors; same access as the class; body is super().' },
    { term: 'No-arg constructor', meaning: 'Any constructor with no parameters, whether written by you or by the compiler.' },
    { term: 'Parameterized constructor', meaning: 'A constructor that takes arguments to initialise fields.' },
    { term: 'Constructor overloading', meaning: 'Several constructors in one class with different parameter lists.' },
    { term: 'Copy constructor', meaning: 'A constructor that takes an object of the same class and creates a new object with the same state.' },
    { term: 'Shallow vs deep copy', meaning: 'Shallow copies references to inner objects; deep copies the inner objects too.' },
  ],
  importantNotes: [
    'Write any constructor → the compiler adds no default constructor.',
    'Every constructor starts with this(...) or super(...); if you write neither, super() is inserted.',
    'Parent without a no-arg constructor → every child constructor must call super(args).',
    'Constructor cycles are a compile error ("recursive constructor invocation").',
    'Java 17/21: this(...)/super(...) must be the first statement. Java 25 allows some statements before them (flexible constructor bodies).',
    'Copy mutable fields defensively in copy constructors.',
  ],
  quickRevision: [
    'Default constructor = compiler-made, no args, same access as class, calls super().',
    'Overload constructors and delegate to one main constructor with this(...).',
    'Copy constructor: Product(Product other) → new object, same data, p2 != p3.',
    'new P(null) picks the most specific type; String beats Object.',
    'JPA: keep a protected/public no-arg constructor. Spring: one constructor = automatic injection.',
  ],
}
