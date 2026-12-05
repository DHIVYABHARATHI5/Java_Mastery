import type { Lesson } from '../types'

export const staticKeyword: Lesson = {
  slug: 'm2-static-keyword',
  readMinutes: 20,
  kidExplanation:
    'In your classroom every child has their own water bottle, but there is only ONE clock on the wall that everybody shares. If the teacher moves the clock forward, everyone sees the new time. In Java, normal variables are like water bottles: each object has its own. A static variable is like the wall clock: there is only one, it belongs to the whole class, and every object sees the same value.',
  simplerExplanation:
    'Think of a school notice board. Every student has a personal notebook (instance variable), but there is one notice board in the corridor (static variable). Anyone can read it, and if someone pins a new notice, all students see it. You do not need to open any student\'s bag to read the notice board; you just go to the school (the class). Another example: the "total visitors" counter at a museum gate. Each visitor has their own ticket, but the counter is one number shared by everyone, and it goes up by one each time a visitor enters.',
  definition:
    'static is a keyword that makes a member belong to the class itself instead of to individual objects. A static variable has exactly one copy per class, shared by all objects. A static method can be called with ClassName.method() without creating an object. A static block runs once when the class is initialised. A static nested class is a class inside another class that does not need an object of the outer class.',
  why: [
    'To share data among all objects, such as a counter of how many objects were created, or a common configuration value.',
    'To define constants once: public static final double PI = 3.14159; (Math.PI, Integer.MAX_VALUE).',
    'To write utility methods that do not depend on object state: Math.max(), Collections.sort(), Arrays.asList(), Integer.parseInt().',
    'main() is static so the JVM can start the program without first creating an object.',
    'Static blocks run one-time setup code (load a driver, fill a lookup map) when the class is first used.',
    'Interviewers love static questions: class loading order, static vs instance, method hiding, and why static methods cannot use this.',
  ],
  realWorld: {
    title: 'An office with employees and one company name',
    text: 'Every employee has their own employee ID, name and salary (instance variables). But the company name, the office Wi-Fi password and the total number of employees are the same for everyone, so they are stored once for the whole company (static). If HR changes the Wi-Fi password, every employee gets the new one immediately, because there is only one copy.',
  },
  internal: [
    'Class loading happens in three phases: Loading (the .class bytes are read and a Class object is created), Linking (verify the bytecode, prepare static fields with default values like 0 and null, resolve references) and Initialisation (run static field initialisers and static blocks).',
    'Initialisation happens lazily: the first time the class is actually used, for example new Counter(), calling a static method, reading or writing a static field that is not a compile-time constant, or because it is the main class the JVM is starting.',
    'Static field initialisers and static blocks run exactly once per class (per class loader), from top to bottom in the order they are written in the source file.',
    'Static variables are stored with the class, not inside any object. Since Java 8 the class metadata lives in Metaspace (native memory), while the static field values themselves are kept in the heap alongside the java.lang.Class object (HotSpot). Either way: one copy, shared by all objects.',
    'When an object is created, the order is: (once) static initialisation of the class, then for each new object: memory allocated with defaults, super() constructor, instance field initialisers and instance blocks in source order, then the rest of the constructor body.',
    'A static method has no hidden this parameter, so it cannot directly use instance fields, instance methods, this or super. It can use them only through an object reference (obj.field).',
    'Static methods are not overridden; they are hidden. Which static method runs is decided at compile time from the reference type, not at runtime from the object type.',
    'A static nested class does not hold a reference to an outer object, so it can be created with new Outer.Nested() and cannot use the outer class\'s instance fields directly. A non-static inner class does hold an Outer.this reference.',
    'A static final variable whose value is a compile-time constant (e.g. static final int MAX = 10;) is copied into the code of classes that use it, so reading it does not even trigger class initialisation.',
  ],
  syntax: {
    code: `class ClassName {
    static int sharedCount;                 // static variable: one copy
    static final String APP = "Demo";       // constant

    static {                                // static block: runs once
        // one-time setup
    }

    static void utility() {                 // static method
        // no this, no instance fields directly
    }

    static class Nested {                   // static nested class
    }
}

ClassName.sharedCount++;
ClassName.utility();
ClassName.Nested n = new ClassName.Nested();`,
    note: 'Access static members through the class name, not through an object reference.',
  },
  example: {
    title: 'Counter: static variable, constant, block, method and nested class',
    code: `public class Counter {
    static int count;
    static final String COMPANY;
    int id;

    static {
        COMPANY = "Acme";
        System.out.println("Static block: Counter class initialised");
    }

    {
        System.out.println("Instance block");
    }

    Counter() {
        count++;
        id = count;
        System.out.println("Constructor: id = " + id);
    }

    static int getCount() {
        return count;
    }

    static class Report {
        void print() {
            System.out.println(COMPANY + " created " + count + " counters");
        }
    }

    public static void main(String[] args) {
        System.out.println("main started");
        Counter c1 = new Counter();
        Counter c2 = new Counter();
        System.out.println("c1.id = " + c1.id + ", c2.id = " + c2.id);
        System.out.println("Counter.getCount() = " + Counter.getCount());
        new Counter.Report().print();
    }
}`,
    output: `Static block: Counter class initialised
main started
Instance block
Constructor: id = 1
Instance block
Constructor: id = 2
c1.id = 1, c2.id = 2
Counter.getCount() = 2
Acme created 2 counters`,
    lineByLine: [
      { lines: '2', text: 'static int count: ONE copy shared by all Counter objects. Default value 0.' },
      { lines: '3', text: 'A static final constant without a value here. It is a "blank final" and must be assigned exactly once in a static block.' },
      { lines: '4', text: 'id is an instance variable: every object gets its own id.' },
      { lines: '6-9', text: 'Static block. Runs once, when the Counter class is initialised, before main() starts (because Counter is the main class). It assigns the constant.' },
      { lines: '11-13', text: 'Instance block. Runs every time an object is created, before the constructor body.' },
      { lines: '15-19', text: 'Constructor. count++ changes the shared counter; id = count stores this object\'s own number.' },
      { lines: '21-23', text: 'Static method. Can use static count directly, but could not use id or this.' },
      { lines: '25-29', text: 'Static nested class. It can read the outer class\'s static members (COMPANY, count) and needs no Counter object.' },
      { lines: '31', text: 'main is static, so the JVM calls Counter.main(args) without creating a Counter.' },
      { lines: '33-34', text: 'Two objects. Each runs the instance block and then the constructor. count goes 1, then 2.' },
      { lines: '35', text: 'Each object has its own id: 1 and 2.' },
      { lines: '36', text: 'Static method called through the class name.' },
      { lines: '37', text: 'Creating a static nested class object: new Outer.Nested(). No Counter object is needed for it.' },
    ],
  },
  execution: [
    'The JVM loads Counter.class. During linking, count = 0 and COMPANY = null (defaults).',
    'Before main() can run, Counter is initialised: the static block sets COMPANY = "Acme" and prints "Static block: Counter class initialised".',
    'main() starts and prints "main started".',
    'new Counter(): memory allocated (id = 0), super() runs, the instance block prints "Instance block", then the constructor sets count = 1, id = 1 and prints "Constructor: id = 1".',
    'The second new Counter() repeats the instance steps: count = 2, id = 2. The static block does NOT run again.',
    'c1.id and c2.id are different (1 and 2) because id is per object.',
    'Counter.getCount() returns the shared value 2.',
    'new Counter.Report() loads and initialises the nested class (it has no static code), then print() shows "Acme created 2 counters".',
  ],
  diagram: {
    title: 'One static copy, many instance copies',
    ascii: `            Counter (class level, one copy)
          ┌──────────────────────────────────┐
          │ static count   = 2               │
          │ static COMPANY = "Acme"          │
          │ static getCount()                │
          │ static class Report              │
          └──────────────┬───────────────────┘
                 shared  │  by all objects
             ┌───────────┴───────────┐
   HEAP      ▼                       ▼
     ┌──────────────┐        ┌──────────────┐
     │ Counter c1   │        │ Counter c2   │
     │   id = 1     │        │   id = 2     │
     └──────────────┘        └──────────────┘

 Order:  load -> link (defaults) -> static init (ONCE, top to bottom)
         then per object: defaults -> super() -> instance inits/blocks -> constructor`,
  },
  mistakes: [
    { mistake: 'Using an instance variable or this inside a static method (including main).', fix: 'Static code has no object. Create an object and use obj.field, or make the method an instance method.' },
    { mistake: 'Calling static members through an object reference: c1.count.', fix: 'It compiles (with a warning in IDEs) but misleads readers into thinking count belongs to c1. Use Counter.count.' },
    { mistake: 'Expecting a static method in a subclass to override the parent\'s static method.', fix: 'Static methods are hidden, not overridden. The reference type decides which one runs. Use instance methods for polymorphism.' },
    { mistake: 'Storing per-request or per-user data in static fields of a Spring bean or servlet.', fix: 'Static fields are shared by every thread, so users overwrite each other\'s data. Use method parameters, local variables or request-scoped objects.' },
    { mistake: 'Making everything static "because it is easier".', fix: 'Too much static code is hard to test and mock and ignores OOP. Keep static for constants, pure utility functions and factories.' },
    { mistake: 'Holding large objects in static collections (static List cache = new ArrayList<>()) and never removing them.', fix: 'Static references live as long as the class is loaded, so this is a common memory leak. Use a bounded cache (Caffeine, Spring Cache) instead.' },
  ],
  realTimeUsage: [
    'Loggers: private static final Logger log = LoggerFactory.getLogger(EmployeeService.class); is in almost every Spring Boot class (Lombok @Slf4j generates exactly this).',
    'Spring Boot entry point: public static void main(String[] args) { SpringApplication.run(App.class, args); }.',
    'Constants classes and enums: static final values for error codes, header names, cache names and regex Patterns (Pattern.compile once in a static final field is cheaper than compiling per call).',
    'Utility classes with private constructors and static methods: Spring\'s StringUtils and CollectionUtils, Apache Commons StringUtils, java.util.Objects and Collections.',
    'Static factory methods: List.of(), Optional.of(), ResponseEntity.ok(body), LocalDate.now(), Integer.valueOf().',
    'JPA metamodel classes generated by Hibernate (Employee_) expose attributes as static fields, used in type-safe Criteria queries.',
    'Static nested classes are used for DTOs, builders (Lombok @Builder creates a static nested Builder class) and @Configuration classes nested inside tests.',
  ],
  interview: [
    {
      q: 'What is the difference between a static and an instance variable?',
      a: 'An instance variable belongs to an object: every object has its own copy, created when the object is created. A static variable belongs to the class: there is one copy shared by all objects, created when the class is initialised. Static variables are accessed with ClassName.var; instance variables need an object reference.',
      followUps: ['Where are static variables stored in memory?', 'When is a static variable initialised?', 'Are static variables thread-safe?'],
    },
    {
      q: 'Why is the main method static?',
      a: 'The JVM needs to call main() before any object exists. Because main is static, the JVM can call Counter.main(args) directly on the class without having to create an instance (which would also mean choosing a constructor and arguments).',
      followUps: ['What happens if you remove static from main?', 'Can you overload main()?', 'What changed with instance main methods in Java 25?'],
    },
    {
      q: 'Can you override a static method?',
      a: 'No. If a subclass declares a static method with the same signature, it hides the parent method. The method that runs is chosen at compile time from the reference type. So with Parent p = new Child(); p.staticMethod() calls Parent\'s version. A subclass also cannot declare an instance method with the same signature as an inherited static method (or the other way round); that is a compile error.',
      followUps: ['What is method hiding?', 'Can a static method be abstract?', 'Can an interface have static methods?'],
    },
    {
      q: 'Explain the order of execution of static blocks, instance blocks and constructors.',
      a: 'When a class is first used it is initialised once: static field initialisers and static blocks run top to bottom (parent class first, then child). Then, for every new object: fields get default values, the constructor chain runs super() first (parent instance initialisers and constructor complete), then this class\'s instance field initialisers and instance blocks run in source order, and finally the remaining constructor body runs.',
      followUps: ['With Parent and Child classes, what is printed for new Child() twice?', 'When exactly is a class initialised?', 'Does accessing a static final constant trigger class initialisation?'],
    },
    {
      q: 'What is a static nested class and how is it different from an inner class?',
      a: 'A static nested class is declared with static inside another class. It does not need an outer object and cannot directly access the outer class\'s instance members. An inner (non-static) class is tied to an outer object, keeps a hidden reference to it (Outer.this), and is created with outer.new Inner(). Static nested classes are preferred when no outer instance is needed, because they avoid the hidden reference (and possible memory leaks).',
      followUps: ['Why is the Builder usually a static nested class?', 'Can a top-level class be static?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How many copies of a static variable exist?',
      options: ['One per object', 'One per class, shared by all objects', 'One per method call', 'One per package'], answer: 1,
      explanation: 'A static variable belongs to the class, so there is exactly one copy (per class loader) no matter how many objects are created.',
      whyWrong: ['That describes instance variables.', '', 'Local variables are created per method call, not static ones.', 'Packages do not hold variables.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the recommended way to call a static method greet() of class Util?',
      options: ['Util.greet()', 'new Util().greet()', 'this.greet()', 'super.greet()'], answer: 0,
      explanation: 'Static methods belong to the class and should be called through the class name.',
      whyWrong: ['', 'It works, but creating an object for a static call is unnecessary and misleading.', 'this is not available in static contexts and is not the recommended style.', 'super refers to the parent class part of an object.'],
    },
    {
      difficulty: 'BASIC', question: 'When does a static block run?',
      options: ['Every time an object is created', 'When main() finishes', 'Once, when the class is initialised', 'Only when you call it by name'], answer: 2,
      explanation: 'A static block runs exactly once, during class initialisation, before the class is used for the first time.',
      whyWrong: ['That is the instance block.', 'Static blocks run before the class is used, not at the end.', '', 'Static blocks have no name and cannot be called.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class C {
    static int n = 0;
    C() { n++; }
}
new C(); new C(); new C();
System.out.println(C.n);`,
      options: ['3', '1', '0', 'Compilation error'], answer: 0,
      explanation: 'All three objects increment the same shared variable, so n becomes 3.',
      whyWrong: ['', 'n is shared, not reset per object.', 'Each constructor call increments n.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class S {
    int x = 10;
    static void print() {
        System.out.println(x);
    }
}`,
      options: ['Prints 10', 'Prints 0', 'Runtime error', 'Compilation error: non-static variable x cannot be referenced from a static context'], answer: 3,
      explanation: 'x is an instance variable, and a static method has no object to read it from.',
      whyWrong: ['The code does not compile.', 'The code does not compile.', 'The problem is found at compile time.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Order {
    static { System.out.print("S "); }
    { System.out.print("I "); }
    Order() { System.out.print("C "); }

    public static void main(String[] args) {
        System.out.print("M ");
        new Order();
        new Order();
    }
}`,
      options: ['M S I C I C ', 'S M I C I C ', 'S M I C ', 'S I C M I C '], answer: 1,
      explanation: 'The static block runs once when Order is initialised, before main(). Then each object runs the instance block before the constructor.',
      whyWrong: ['The class is initialised before main() runs.', '', 'Two objects are created, so I and C appear twice.', 'No object is created before main() prints M.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class P { static String who() { return "P"; } }
class Q extends P { static String who() { return "Q"; } }

P obj = new Q();
System.out.println(obj.who());`,
      options: ['Q', 'Compilation error', 'PQ', 'P'], answer: 3,
      explanation: 'Static methods are hidden, not overridden. The call is bound at compile time using the reference type P.',
      whyWrong: ['That would be true for instance methods (runtime polymorphism), not static ones.', 'Hiding a static method with another static method is legal.', 'Only one method runs.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Z {
    static int a = b();
    static int c = 5;
    static int b() { return c; }
}
System.out.println(Z.a);`,
      options: ['5', '0', 'Compilation error', 'ExceptionInInitializerError'], answer: 1,
      explanation: 'Static initialisers run top to bottom. When a = b() runs, c has not been initialised yet and still holds its default value 0.',
      whyWrong: ['c = 5 runs after a has already been set.', '', 'Calling a method that reads c is allowed (only a direct forward reference like a = c; is a compile error).', 'Nothing throws; it simply reads the default value.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is public static void main(String[] args) static?',
      options: ['So the JVM can call it without creating an object of the class', 'Because static methods run faster', 'So it can be overridden by subclasses', 'Because static methods are automatically thread-safe'], answer: 0,
      explanation: 'At startup no object exists, so the JVM needs an entry point it can call on the class itself.',
      whyWrong: ['', 'Speed is not the reason.', 'Static methods cannot be overridden.', 'static does not make anything thread-safe.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot @Service, a developer stores the current user in a private static String currentUser field. What is the problem?',
      options: ['Spring cannot start because static fields are forbidden', 'The field is reset after every request automatically', 'Static fields are shared by every thread handling requests, so users overwrite each other\'s data (race conditions, data leaks)', 'There is no problem; static fields are request-scoped'], answer: 2,
      explanation: 'A static field has one copy for the whole application. Concurrent requests run on different threads and all write to the same field.',
      whyWrong: ['Spring allows static fields; it just does not inject into them.', 'Nothing resets a static field automatically.', '', 'Static fields are application-wide, the opposite of request-scoped.'],
    },
  ],
  keyDefinitions: [
    { term: 'static variable', meaning: 'A class-level variable with one copy shared by all objects.' },
    { term: 'static method', meaning: 'A method that belongs to the class; called with ClassName.method(); has no this.' },
    { term: 'static block', meaning: 'A block that runs once when the class is initialised; used for one-time setup.' },
    { term: 'static nested class', meaning: 'A class declared static inside another class; does not need an outer object.' },
    { term: 'Class initialisation', meaning: 'The phase where static initialisers and static blocks run, once, on first active use of the class.' },
    { term: 'Method hiding', meaning: 'A subclass static method with the same signature as a parent static method; chosen by reference type at compile time.' },
  ],
  importantNotes: [
    'Static members are accessed with the class name.',
    'Static methods cannot use this, super or instance members directly.',
    'Static blocks run once; instance blocks run for every object.',
    'Static methods are hidden, not overridden.',
    'A top-level class cannot be static; only nested classes can.',
    'Local variables cannot be static.',
    'Static fields are shared across threads: protect mutable static state or avoid it.',
  ],
  quickRevision: [
    'static = belongs to the class, one copy.',
    'Order: static (once, top to bottom) -> per object: instance inits/blocks -> constructor.',
    'main is static so the JVM can call it without an object.',
    'Constants: static final. Utilities: static methods + private constructor.',
    'Spring: static final Logger is fine; static mutable state in beans is a bug.',
  ],
}
