import type { Lesson } from '../types'

export const interfaces: Lesson = {
  slug: 'm2-interfaces',
  javaVersion: 'Java 8+ (default/static), Java 9+ (private), Java 17+ (sealed)',
  readMinutes: 22,
  kidExplanation:
    'Think of a wall plug socket. Any device can be used with it (a fan, a phone charger, a TV) as long as the device has the right plug with the right pins. The socket does not care what the device does inside. The socket shape is a promise: "if you have these pins, you can plug in." An interface is that promise in Java. It lists what a class must be able to do. Any class that keeps the promise can be "plugged in", and one device can even fit several sockets at once.',
  simplerExplanation:
    'Think of a job advertisement: "Wanted: someone who can DRIVE and can COOK." It does not say who you are or how you learned. Anyone who can do both things fits the job. In Java, Drivable and Cookable would be two interfaces, and a Person class can sign up for both. Another example: a "USB" logo on a device. Mouse, keyboard and pen drive are completely different things, but they all follow the USB rules, so every laptop can talk to them the same way. Interfaces are those shared rules.',
  definition:
    'An interface is a reference type that defines a contract: a set of abstract methods that implementing classes must provide. Fields in an interface are implicitly public static final (constants), and abstract methods are implicitly public abstract. Since Java 8 an interface can also have default and static methods with bodies, and since Java 9 private methods. A class implements an interface with the implements keyword, and a class can implement any number of interfaces.',
  why: [
    'Multiple types: Java allows extending only one class, but a class can implement many interfaces (class Order implements Payable, Trackable, Comparable<Order>).',
    'Capabilities across unrelated classes: a Document and an Image have nothing in common, but both can be Printable.',
    'Contracts between layers: a controller depends on a service interface, and a service depends on a repository interface, not on concrete classes.',
    'Functional interfaces (exactly one abstract method) are the target type of lambdas and method references, which power the Streams API.',
    'Default methods let library authors add new behaviour to existing interfaces without breaking the classes that already implement them.',
  ],
  realWorld: {
    title: 'A driving licence with endorsements',
    text: 'A person\'s licence can say "can drive car" and "can drive motorcycle". Each endorsement is a set of rules the person has proved they can follow. One person can hold many endorsements, and very different people (a student, a doctor, a taxi driver) can hold the same one. Traffic police only check the endorsement, not who you are. In Java: class Person implements CarDriver, BikeRider. The police code accepts any CarDriver.',
  },
  internal: [
    'Members and their implicit modifiers: fields → public static final (must be initialised); abstract methods → public abstract; default and static methods → public; private methods (Java 9) → private. Writing these modifiers yourself is allowed but redundant.',
    'Because interface methods are public, the implementing method must also be public. Writing "double amount() { ... }" without public in the class is a compile error ("attempting to assign weaker access privileges").',
    'Default methods (Java 8) have a body and are inherited by implementing classes, which may override them. Inside a default method you can call the abstract methods; at runtime the implementing class\'s version runs.',
    'Static methods in interfaces (Java 8) belong to the interface only. They are NOT inherited: call them as Payable.of(250), not through an implementing class or object.',
    'Private methods (Java 9) are helpers for default and static methods inside the same interface, so shared code does not leak into the public API. Private static methods are also allowed.',
    'Interfaces have no constructors and no instance fields, so they hold no object state. That is a key difference from abstract classes.',
    'Diamond conflict: if a class inherits the same default method from two interfaces, it must override it, and can pick one with InterfaceName.super.method(). If a superclass already has a method with the same signature, the class version wins over the interface default ("class wins" rule).',
    'An interface can extend multiple interfaces: interface Repository<T> extends CrudOps<T>, Paging<T>.',
    'A functional interface has exactly one abstract method (methods that match public methods of Object, such as equals, do not count). @FunctionalInterface asks the compiler to verify this. Examples: Runnable, Comparator, Function, Supplier, Predicate.',
    'Sealed interfaces (Java 17): "sealed interface Shape permits Circle, Square" restricts which classes may implement it. Combined with records and pattern-matching switch (Java 21), the compiler can check that every case is handled.',
    'A marker interface has no methods at all (Serializable, Cloneable). It only tags a class so the JVM or a library can check it with instanceof. Today annotations are often used for this purpose instead.',
  ],
  syntax: {
    code: `interface Vehicle {
    int WHEELS = 4;                       // public static final constant
    void start();                         // public abstract
    default void honk() { log("Beep"); }  // Java 8: has a body, inherited
    static Vehicle electric() {           // Java 8: call as Vehicle.electric()
        return () -> System.out.println("Silent start");
    }
    private void log(String m) {          // Java 9: helper, hidden
        System.out.println(m);
    }
}

@FunctionalInterface                      // exactly one abstract method
interface Discount { double apply(double price); }
Discount festive = p -> p * 0.9;          // lambda implements it

sealed interface Shape permits Circle, Square {}   // Java 17
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}

class Car implements Vehicle, Comparable<Car> { ... }  // many interfaces`,
    note: 'class implements interface(s); interface extends interface(s); a class extends only one class.',
  },
  example: {
    title: 'One class, two interfaces, with default, static and private methods',
    code: `interface Payable {
    double TAX_RATE = 0.18;

    double amount();

    default double amountWithTax() {
        return round(amount() * (1 + TAX_RATE));
    }

    static Payable of(double value) {
        return () -> value;
    }

    private double round(double v) {
        return Math.round(v * 100) / 100.0;
    }
}

interface Trackable {
    String trackingId();

    default String status() {
        return "Tracking " + trackingId();
    }
}

class Order implements Payable, Trackable {
    private final String id;
    private final double price;

    Order(String id, double price) {
        this.id = id;
        this.price = price;
    }

    @Override
    public double amount() {
        return price;
    }

    @Override
    public String trackingId() {
        return id;
    }
}

public class InterfaceDemo {
    public static void main(String[] args) {
        Order order = new Order("ORD-7", 1000);
        System.out.println(order.amountWithTax());
        System.out.println(order.status());

        Payable fee = Payable.of(250);
        System.out.println(fee.amountWithTax());

        System.out.println("Tax rate: " + Payable.TAX_RATE);
        System.out.println(order instanceof Trackable);
    }
}`,
    output: `1180.0
Tracking ORD-7
295.0
Tax rate: 0.18
true`,
    lineByLine: [
      { lines: '2', text: 'A constant. Even without keywords it is public static final, so it can never be changed.' },
      { lines: '4', text: 'The only abstract method of Payable (implicitly public abstract). This also makes Payable a functional interface.' },
      { lines: '6-8', text: 'Default method (Java 8). It has a body and calls the abstract amount(); the implementing class\'s version runs at runtime.' },
      { lines: '10-12', text: 'Static factory method (Java 8). It returns a lambda that implements amount() by returning value. Called as Payable.of(...).' },
      { lines: '14-16', text: 'Private helper (Java 9). Only code inside Payable can use it. It rounds to 2 decimal places to hide floating-point noise.' },
      { lines: '19-25', text: 'A second, unrelated interface with one abstract method and one default method.' },
      { lines: '27', text: 'Order implements BOTH interfaces. This is how Java gives a class multiple types.' },
      { lines: '28-34', text: 'Interfaces cannot hold object state, so the fields and the constructor live in the class.' },
      { lines: '36-39', text: 'Implements amount(). It must be public because interface methods are public.' },
      { lines: '41-44', text: 'Implements trackingId() from Trackable.' },
      { lines: '50', text: 'Calls the inherited default method: 1000 * 1.18 = 1180.0 after rounding.' },
      { lines: '51', text: 'Default method from Trackable, which calls Order.trackingId().' },
      { lines: '53-54', text: 'Static method called on the interface name. The returned lambda object also gets amountWithTax(): 250 * 1.18 = 295.0.' },
      { lines: '56', text: 'Constants are accessed with the interface name.' },
      { lines: '57', text: 'An Order IS-A Trackable, so instanceof returns true.' },
    ],
  },
  execution: [
    'The compiler checks that Order implements every abstract method of Payable and Trackable, and that both implementations are public.',
    'new Order("ORD-7", 1000) creates the object; id and price are set.',
    'order.amountWithTax(): no such method in Order, so the default method from Payable runs. It calls amount() → Order.amount() returns 1000.0. 1000.0 * 1.18 is rounded by the private round() to 1180.0.',
    'order.status(): the default method in Trackable runs and calls Order.trackingId(), producing "Tracking ORD-7".',
    'Payable.of(250): the static method returns a lambda object whose amount() returns 250.0 (the int 250 was widened to double).',
    'fee.amountWithTax(): the same default method now calls the lambda\'s amount(), giving 295.0.',
    'Payable.TAX_RATE prints 0.18. order instanceof Trackable is true because Order implements Trackable.',
  ],
  diagram: {
    title: 'One class, many interfaces',
    ascii: ` ┌───────────────────────────────┐   ┌──────────────────────────┐
 │ <<interface>> Payable          │   │ <<interface>> Trackable  │
 │  TAX_RATE = 0.18  (constant)   │   │  trackingId()   abstract │
 │  amount()          abstract    │   │  status()       default  │
 │  amountWithTax()   default     │   └────────────┬─────────────┘
 │  of(value)         static      │                │
 │  round(v)          private     │                │
 └───────────────┬───────────────┘                │
                 │ implements          implements │
                 └───────────────┬────────────────┘
                                 ▼
                 ┌───────────────────────────────┐
                 │ class Order                    │
                 │  - id, - price   (state)       │
                 │  + amount()      ✔             │
                 │  + trackingId()  ✔             │
                 └───────────────────────────────┘
   class  ──extends──▶ ONE class
   class  ──implements──▶ MANY interfaces
   interface ──extends──▶ MANY interfaces`,
  },
  mistakes: [
    { mistake: 'Implementing an interface method without public: "double amount() { ... }".', fix: 'Interface methods are public, and you cannot reduce visibility when implementing. Always write public.' },
    { mistake: 'Calling a static interface method through an object or implementing class: new Impl().name().', fix: 'Static interface methods are not inherited. Call them with the interface name: Util.name().' },
    { mistake: 'Trying to change an interface "variable": Calc.MAX = 20.', fix: 'Interface fields are public static final constants. Keep mutable state in classes.' },
    { mistake: 'Implementing two interfaces with the same default method and not overriding it.', fix: 'The compiler forces you to override it. Choose an implementation with A.super.hi() or write your own.' },
    { mistake: 'Adding a second abstract method to an interface annotated with @FunctionalInterface.', fix: 'A functional interface must have exactly one abstract method. Add extra behaviour as default methods instead.' },
    { mistake: 'Using constant-only interfaces ("constant interface anti-pattern") to share values.', fix: 'Put constants in a final class with a private constructor, or in an enum, and import them statically.' },
  ],
  realTimeUsage: [
    'Spring Data JPA repositories are interfaces: interface OrderRepository extends JpaRepository<Order, Long>. JpaRepository itself extends ListCrudRepository, ListPagingAndSortingRepository and QueryByExampleExecutor (multiple interface inheritance).',
    'Spring service layer: OrderService interface + OrderServiceImpl @Service. Spring creates JDK dynamic proxies (for @Transactional, AOP) based on interfaces.',
    'Spring callback interfaces: CommandLineRunner, ApplicationRunner, WebMvcConfigurer (with default methods, so you override only what you need), and HandlerInterceptor.',
    'Functional interfaces everywhere: Stream filters take a Predicate, map() takes a Function, Optional.orElseGet() takes a Supplier, Comparator.comparing(Employee::getSalary) builds a Comparator.',
    'JDBC (Connection, PreparedStatement), Servlet (Filter) and logging (SLF4J Logger) APIs are interfaces, so vendors supply the implementations.',
  ],
  interview: [
    {
      q: 'What is the difference between an abstract class and an interface?',
      a: 'An abstract class can have instance fields (state), constructors, and methods with any access modifier; a class can extend only one. An interface has no instance state and no constructors; its fields are constants; its methods are public (abstract, default or static) or private helpers; a class can implement many. Use an abstract class for closely related classes that share state and code (an IS-A base). Use an interface for a capability or contract that unrelated classes can share, or when multiple inheritance of type is needed.',
      followUps: ['After Java 8 default methods, why do we still need abstract classes?', 'Can an interface extend a class?', 'Can an abstract class implement an interface without implementing its methods?'],
    },
    {
      q: 'Why were default methods introduced in Java 8?',
      a: 'To evolve interfaces without breaking existing implementations. Java 8 needed to add methods such as forEach() to Iterable and stream() to Collection. If they had been abstract, every existing collection class in every library would have failed to compile. Default methods provide a body, so old implementations keep working and can override when they want.',
      followUps: ['What happens if two interfaces provide the same default method?', 'What is the "class wins" rule?'],
    },
    {
      q: 'What is a functional interface? Give examples.',
      a: 'An interface with exactly one abstract method (it may also have default, static and private methods, and abstract methods that override public Object methods do not count). It can be implemented with a lambda or a method reference. @FunctionalInterface is optional but makes the compiler enforce the rule. Examples: Runnable, Callable, Comparator, and java.util.function types such as Function, Predicate, Supplier, Consumer and BiFunction.',
      followUps: ['Is Comparator a functional interface even though it has many methods?', 'Write a custom functional interface and use it with a lambda.'],
    },
    {
      q: 'What are sealed interfaces and why are they useful?',
      a: 'Introduced in Java 17, a sealed interface lists the only types allowed to implement it: sealed interface Shape permits Circle, Square. Each permitted class must be final, sealed or non-sealed (records are implicitly final). This models a closed set of variants (for example payment results: Success, Failure, Pending). With pattern-matching switch (Java 21), the compiler knows all subtypes and can verify the switch is exhaustive without a default branch.',
      followUps: ['How is a sealed interface different from an enum?', 'What does non-sealed mean?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What are the implicit modifiers of a field declared in an interface, such as "int MAX = 10;"?',
      options: ['private final', 'public (only)', 'public static final', 'protected static'], answer: 2,
      explanation: 'Interface fields are always constants: public, static and final.',
      whyWrong: ['Interface fields cannot be private.', 'They are also static and final.', '', 'protected is not allowed for interface members.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword does a class use to adopt an interface?',
      options: ['implements', 'extends', 'inherits', 'uses'], answer: 0,
      explanation: 'class Order implements Payable. (An interface uses extends to inherit another interface.)',
      whyWrong: ['', 'A class extends a class; an interface extends an interface.', 'Not a Java keyword.', 'Not a Java keyword.'],
    },
    {
      difficulty: 'BASIC', question: 'How many interfaces can a single class implement?',
      options: ['Only one', 'At most two', 'One, plus one abstract class', 'Any number'], answer: 3,
      explanation: 'A class can implement any number of interfaces, separated by commas, while extending at most one class.',
      whyWrong: ['That limit applies to extending classes.', 'There is no limit of two.', 'Extending a class is separate and does not limit interfaces.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `interface A { default String hi() { return "A"; } }
interface B { default String hi() { return "B"; } }
class C implements A, B { }`,
      options: ['Compiles; C uses A\'s hi() because A is listed first', 'Compilation error: C inherits unrelated defaults for hi() and must override it', 'Compiles, but calling hi() throws an exception', 'Compiles; C uses B\'s hi() because B is listed last'], answer: 1,
      explanation: 'When two interfaces supply the same default method, the class must override it to resolve the conflict.',
      whyWrong: ['The order in the implements list has no effect.', '', 'The problem is detected at compile time.', 'The order in the implements list has no effect.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `interface A { default String hi() { return "A"; } }
interface B { default String hi() { return "B"; } }
class C implements A, B {
    public String hi() { return A.super.hi() + B.super.hi(); }
}

System.out.println(new C().hi());`,
      options: ['AB', 'BA', 'A', 'Compilation error'], answer: 0,
      explanation: 'InterfaceName.super.method() calls a specific interface\'s default method. A\'s result comes first, then B\'s.',
      whyWrong: ['', 'The concatenation order is A then B.', 'Both defaults are called.', 'Overriding resolves the conflict, and X.super.m() is valid syntax.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `interface Util { static String name() { return "Util"; } }
class Impl implements Util { }

System.out.println(new Impl().name());`,
      options: ['Prints Util', 'Prints Impl', 'Compilation error: static interface methods are not inherited', 'Prints null'], answer: 2,
      explanation: 'Unlike static methods of classes, static methods of interfaces are not inherited by implementing classes. Use Util.name().',
      whyWrong: ['It would work only as Util.name().', 'Impl has no name() method.', '', 'It does not compile.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which interface compiles with the @FunctionalInterface annotation?',
      options: ['interface F { void a(); void b(); }', 'interface F { default void a() { } }', 'interface F { }', 'interface F { void a(); boolean equals(Object o); default void d() { } }'], answer: 3,
      explanation: 'Only one abstract method is counted: a(). equals(Object) matches a public method of Object, so it does not count, and default methods never count.',
      whyWrong: ['Two abstract methods: not functional.', 'Zero abstract methods: not functional.', 'Zero abstract methods: not functional.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `interface Speaker { default String talk() { return "interface"; } }
class Animal { public String talk() { return "class"; } }
class Dog extends Animal implements Speaker { }

System.out.println(new Dog().talk());`,
      options: ['interface', 'class', 'Compilation error: conflicting talk() methods', 'classinterface'], answer: 1,
      explanation: '"Class wins": a method inherited from a superclass takes priority over a default method from an interface.',
      whyWrong: ['The superclass method has priority.', '', 'There is no conflict: class methods win over interface defaults.', 'Only one method is called.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Several unrelated classes (Invoice, Report, Photo) need an export() capability, and each already extends a different base class. What should you use?',
      options: ['An abstract class Exportable', 'A static utility method with instanceof checks', 'Make all three extend one common class', 'An interface Exportable that each class implements'], answer: 3,
      explanation: 'The classes already extend different parents, and Java has single class inheritance. An interface adds a capability to unrelated classes.',
      whyWrong: ['They cannot extend a second class.', 'instanceof chains break whenever a new type is added.', 'They already extend different classes and are unrelated.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why did Java 8 add stream() to Collection as a default method instead of an abstract method?',
      options: ['So that existing Collection implementations everywhere would keep compiling without changes', 'Because abstract methods cannot return Stream', 'Because default methods are faster', 'Because interfaces cannot have abstract methods after Java 8'], answer: 0,
      explanation: 'A new abstract method would have broken every class that implements Collection. A default method provides an implementation, so the interface could evolve safely.',
      whyWrong: ['', 'Abstract methods can return any type.', 'Performance was not the reason.', 'Interfaces still have abstract methods.'],
    },
  ],
  keyDefinitions: [
    { term: 'Interface', meaning: 'A contract type with abstract methods, constants, and optional default/static/private methods.' },
    { term: 'Default method', meaning: 'Java 8 interface method with a body; inherited and overridable.' },
    { term: 'Static interface method', meaning: 'Java 8 method called on the interface name; not inherited.' },
    { term: 'Private interface method', meaning: 'Java 9 helper used only inside the interface.' },
    { term: 'Functional interface', meaning: 'An interface with exactly one abstract method; can be implemented by a lambda.' },
    { term: 'Sealed interface', meaning: 'Java 17 interface that restricts its implementations with permits.' },
    { term: 'Marker interface', meaning: 'An interface with no methods used to tag a class (Serializable, Cloneable).' },
  ],
  importantNotes: [
    'Fields → public static final. Abstract methods → public abstract.',
    'Implementing methods must be public.',
    'Static interface methods are not inherited; call them with the interface name.',
    'Same default from two interfaces → you must override (use X.super.m()).',
    'Class method beats interface default ("class wins").',
    'No constructors and no instance state in interfaces.',
  ],
  quickRevision: [
    'Interface = contract / capability; a class can implement many.',
    'Java 8: default + static methods. Java 9: private methods. Java 17: sealed interfaces.',
    'Functional interface = one abstract method → lambdas (Predicate, Function, Supplier, Consumer, Runnable).',
    'Abstract class = shared state + code, single parent. Interface = capability, multiple allowed.',
    'Spring: repositories, service contracts, CommandLineRunner, WebMvcConfigurer are interfaces.',
  ],
}
