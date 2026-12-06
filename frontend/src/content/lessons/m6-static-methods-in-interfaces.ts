import type { Lesson } from '../types'

export const staticMethodsInInterfaces: Lesson = {
  slug: 'm6-static-methods-in-interfaces',
  javaVersion: 'Java 8+ (private and private static helpers: Java 9+)',
  readMinutes: 18,
  kidExplanation:
    'Think of a toy shop called "Toys". Every toy in the shop can play (that is the rule for all toys). At the front desk there is a toy-making machine with a sign: "Toys machine: press the button to get a car or a doll." The machine belongs to the shop, not to any single toy. You cannot ask a toy car "please make me a doll"; you have to go to the shop\'s desk and say "Toys, make me a doll." A static method in an interface is that machine at the front desk. It belongs to the interface, and you always use it by saying the interface\'s name.',
  simplerExplanation:
    'A static method in an interface is a helper that lives inside the interface and is called with the interface name, like List.of(1, 2, 3). Classes that implement the interface do NOT get a copy of it. Example 1: a school\'s office prints ID cards. Students do not print their own cards; you go to the office ("School.printIdCard()"). Example 2: a bank\'s ATM belongs to the bank, not to your account. You say "Bank ATM, give me cash", not "my account, become an ATM". The interface is the bank, and the static method is the ATM.',
  definition:
    'A static method in an interface is a method declared with the static keyword inside an interface and given a body. It belongs to the interface itself, is implicitly public (unless declared private, Java 9+), and must be called using the interface name: InterfaceName.method(). It is not inherited by implementing classes, by sub-interfaces, or through instances, and it cannot be overridden. Static interface methods are typically factory methods (List.of, Map.entry, Stream.of) and utility methods (Comparator.comparing, Function.identity) that belong naturally with the type.',
  why: [
    'Keep helpers next to the type they help. Before Java 8 you needed a separate utility class: Collection had Collections, Path had Paths, Comparator helpers were scattered. Now Comparator.comparing(), Stream.of() and List.of() live inside the interface itself.',
    'Factory methods hide the implementation class. List.of(...) returns some immutable List implementation; callers never need to know its class name, and the JDK can change it freely.',
    'No accidental API pollution: because static interface methods are not inherited, they never appear as methods on ArrayList, your Spring beans or any other implementing class.',
    'Java 9 added private and private static methods, so shared code (validation, rounding, logging) used by several static or default methods can stay hidden inside the interface.',
  ],
  realWorld: {
    title: 'A car brand and its showroom',
    text: 'Car is the interface: every car can drive. The brand runs a showroom (static methods): Car.sedan(), Car.suv(). You get a car from the showroom by naming the brand. A car you already own cannot build another car, and a particular model does not have its own showroom just because it is a Car. The showroom\'s back office (private static methods) checks paperwork before handing over a car, but customers never see the back office.',
  },
  internal: [
    'In the class file, a static interface method is a normal static method stored in the interface. Calls compile to invokestatic on the interface (with an InterfaceMethodref), and the JVM resolves it only in that interface.',
    'Not inherited by classes: if Impl implements I, then Impl.id() and new Impl().id() fail with "cannot find symbol". This is different from static methods in classes, which a subclass does inherit (and can hide).',
    'Not inherited by sub-interfaces either: if J extends I, J.id() does not compile. Only I.id() works.',
    'Not callable through a reference of the interface type: I x = ...; x.id() gives "illegal static interface method call", even though for classes calling a static via a reference is allowed (IDEs and javac -Xlint:static warn about it).',
    'Cannot be overridden: an implementing class may declare its own static or instance method with the same signature. It compiles because there is nothing to clash with, but it is a completely separate method; no polymorphism happens.',
    'A static method has no "this", so it cannot call the interface\'s abstract or default methods directly, or a private instance method. It can call other static methods and private static methods.',
    'Java 9 private methods: private (instance) methods can be used by default methods and other private instance methods; private static methods can be used by both static and default methods.',
    'An interface can even contain public static void main(String[] args), and you can run it with java InterfaceName.',
  ],
  syntax: {
    code: `interface Discount {
    double apply(double price);            // abstract

    static Discount percent(double pct) {  // public static factory
        validate(pct);
        return price -> price - price * pct / 100;
    }

    private static void validate(double pct) {   // Java 9 helper
        if (pct < 0 || pct > 100) throw new IllegalArgumentException();
    }
}

Discount d = Discount.percent(10);   // OK: interface name
// d.percent(10);                     // compile error
// MyDiscount.percent(10);            // compile error (not inherited)`,
    note: 'Always call InterfaceName.method(). Static interface methods are public by default; private static ones are visible only inside the interface.',
  },
  example: {
    title: 'Factory methods, private static helpers and the JDK\'s own static interface methods',
    code: `import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

interface Discount {
    double apply(double price);

    static Discount percent(double pct) {
        validate(pct);
        return price -> round(price - price * pct / 100);
    }

    static Discount flat(double amount) {
        return price -> round(Math.max(0, price - amount));
    }

    static Discount none() { return price -> price; }

    private static void validate(double pct) {
        if (pct < 0 || pct > 100) throw new IllegalArgumentException("Bad %: " + pct);
    }

    private static double round(double v) { return Math.round(v * 100) / 100.0; }
}

class FestivalDiscount implements Discount {
    public double apply(double price) { return Discount.percent(20).apply(price); }
}

public class StaticMethodsDemo {
    public static void main(String[] args) {
        System.out.println(Discount.percent(10).apply(999.0));
        System.out.println(Discount.flat(150).apply(100.0));
        System.out.println(Discount.none().apply(500.0));
        System.out.println(new FestivalDiscount().apply(1000.0));
        // new FestivalDiscount().percent(5);  // compile error
        // FestivalDiscount.percent(5);        // compile error

        List<String> names = List.of("Ravi", "Asha", "Kiran");
        List<String> sorted = names.stream()
                .sorted(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()))
                .collect(Collectors.toList());
        System.out.println(sorted);

        Map.Entry<String, Integer> e = Map.entry("Java", 8);
        System.out.println(e.getKey() + " " + e.getValue());
        System.out.println(Stream.of(3, 1, 2).map(n -> n * 10).collect(Collectors.toList()));

        try {
            Discount.percent(150);
        } catch (IllegalArgumentException ex) {
            System.out.println(ex.getMessage());
        }
    }
}`,
    output: `899.1
0.0
500.0
800.0
[Asha, Ravi, Kiran]
Java 8
[30, 10, 20]
Bad %: 150.0`,
    lineByLine: [
      { lines: '1-5', text: 'Imports. Comparator, List, Map and Stream are all interfaces that have static methods we will call.' },
      { lines: '7-8', text: 'Discount is a functional interface with one abstract method, apply().' },
      { lines: '10-13', text: 'A static factory method. It validates the input and returns a lambda that implements Discount. Callers never see the implementation class.' },
      { lines: '15-17', text: 'A second factory: a flat discount that never goes below 0.' },
      { lines: '19', text: 'A third factory returning a "no discount" object (a Null Object pattern).' },
      { lines: '21-23', text: 'A private static helper (Java 9+). Only code inside Discount can call it, so it does not become part of the public API.' },
      { lines: '25', text: 'Another private static helper that rounds to 2 decimal places. A static method can call it; it could not call a private instance method.' },
      { lines: '28-30', text: 'FestivalDiscount implements Discount. Inside, it still has to write Discount.percent(20); it did not inherit percent().' },
      { lines: '34', text: '999.0 - 99.9 = 899.1.' },
      { lines: '35', text: '100 - 150 would be negative, so Math.max gives 0, printed as 0.0.' },
      { lines: '36', text: 'none() returns the price unchanged: 500.0.' },
      { lines: '37', text: '1000 - 20% = 800.0.' },
      { lines: '38-39', text: 'Both lines would fail with "cannot find symbol": static interface methods are not available via an instance or via the implementing class name.' },
      { lines: '41', text: 'List.of (Java 9) is a static factory in the List interface. It returns an immutable list.' },
      { lines: '42-44', text: 'Comparator.comparing and Comparator.naturalOrder are static methods in Comparator; thenComparing is a default method. Sorted by length, then alphabetically.' },
      { lines: '47', text: 'Map.entry (Java 9) is a static factory in Map that creates an immutable key-value pair.' },
      { lines: '49', text: 'Stream.of (Java 8) is a static factory in Stream. map multiplies each element by 10 and keeps the order.' },
      { lines: '51-55', text: 'percent(150) fails validation in the private helper, which throws IllegalArgumentException. The message is printed.' },
    ],
  },
  execution: [
    'Discount.percent(10): invokestatic on Discount. validate(10) passes; a lambda capturing pct=10 is returned. apply(999.0) computes 999.0 - 99.9 = 899.1, rounded to 899.1.',
    'Discount.flat(150).apply(100.0): Math.max(0, -50.0) = 0.0, so 0.0 is printed.',
    'Discount.none().apply(500.0) returns 500.0 unchanged.',
    'new FestivalDiscount().apply(1000.0) calls Discount.percent(20) by interface name, then apply(1000.0) = 800.0.',
    'List.of creates an immutable list [Ravi, Asha, Kiran]. The stream is sorted by length (Asha 4, Ravi 4, Kiran 5) and ties are broken alphabetically (Asha before Ravi): [Asha, Ravi, Kiran].',
    'Map.entry("Java", 8) creates an entry; "Java 8" is printed.',
    'Stream.of(3, 1, 2) creates a stream; map gives 30, 10, 20 in the same order, collected to [30, 10, 20].',
    'Discount.percent(150): validate throws IllegalArgumentException("Bad %: 150.0"); the catch block prints the message.',
  ],
  diagram: {
    title: 'Who can see a static interface method?',
    ascii: `            ┌──────────────────────────────────────┐
            │ interface Discount                   │
            │   apply(price)        abstract       │
            │   percent(pct)        public static  │◀── Discount.percent(10)  ✔
            │   validate(pct)       private static │    (only inside Discount)
            └──────────────────┬───────────────────┘
               implements      │       extends
          ┌────────────────────┴───┐   ┌──────────────────────────┐
          │ class FestivalDiscount │   │ interface VipDiscount    │
          └────────────────────────┘   └──────────────────────────┘
    FestivalDiscount.percent(5)  ✘      VipDiscount.percent(5)  ✘
    new FestivalDiscount().percent(5) ✘  Discount d; d.percent(5) ✘

 ┌───────────────────┬───────────────────────────┬────────────────────────────┐
 │                   │ static method             │ default method             │
 ├───────────────────┼───────────────────────────┼────────────────────────────┤
 │ Called via        │ InterfaceName.m()         │ an object: obj.m()         │
 │ Inherited?        │ No                        │ Yes                        │
 │ Overridable?      │ No                        │ Yes                        │
 │ Has "this"?       │ No                        │ Yes                        │
 │ Can call abstract │ No (no object)            │ Yes                        │
 │ Typical use       │ factories, utilities      │ evolving an API, helpers   │
 │ Examples          │ List.of, Comparator.      │ forEach, stream,           │
 │                   │ comparing, Stream.of      │ Comparator.reversed        │
 └───────────────────┴───────────────────────────┴────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Calling a static interface method on an object or a variable: list.of(1, 2) or Discount d; d.percent(5).', fix: 'Compile error ("illegal static interface method call"). Always use the interface name: List.of(1, 2), Discount.percent(5).' },
    { mistake: 'Expecting an implementing class or a sub-interface to inherit the static method: ArrayList.of(...) or MyDiscount.percent(5).', fix: 'Static interface methods are not inherited by anyone. Call them on the interface that declares them.' },
    { mistake: 'Writing a static method with the same signature in the implementing class and thinking it overrides the interface one.', fix: 'It is a separate method. I.id() and Impl.id() are unrelated; there is no polymorphism for static methods.' },
    { mistake: 'Calling an abstract or default method from a static interface method.', fix: 'A static method has no object ("this"). Take the object as a parameter, or make the helper a default method.' },
    { mistake: 'Calling a private (instance) helper from a static method.', fix: 'Make the helper private static. Private instance helpers can only be used by default methods.' },
    { mistake: 'Modifying the result of List.of / Map.of / Map.entry.', fix: 'They are immutable: add/put/setValue throw UnsupportedOperationException. Copy into new ArrayList<>(...) if you need to modify.' },
  ],
  realTimeUsage: [
    'Comparators in service code: employees.sort(Comparator.comparing(Employee::getDepartment).thenComparing(Employee::getSalary, Comparator.reverseOrder())). comparing and reverseOrder are static; thenComparing is default. (See the Comparator lesson in Module 4.)',
    'Immutable test data and constants: List.of(...), Set.of(...), Map.of(...) and Map.entry(...) (Java 9) are used constantly in Spring Boot tests and configuration code.',
    'Spring WebFlux / Spring 6: WebClient.create(baseUrl) and WebClient.builder() are static methods on the WebClient interface; RestClient.create() and RestClient.builder() (Spring 6.1) work the same way.',
    'Spring Data: Pageable.unpaged() and Pageable.ofSize(20) are static methods on the Pageable interface, and ExampleMatcher.matching() is a static factory on the ExampleMatcher interface used with query-by-example.',
    'Streams: Stream.of(...), Stream.iterate(...), Stream.concat(...), IntStream.range(...), Collector.of(...) and Function.identity() are static interface methods. Predicate.not(...) (Java 11) is popular in filters: .filter(Predicate.not(String::isBlank)).',
  ],
  interview: [
    {
      q: 'Why are static methods in interfaces not inherited by implementing classes?',
      a: 'Mainly to avoid conflicts and API pollution. A class can implement many interfaces; if static methods were inherited, two interfaces with the same static signature would clash, and every implementing class would expose utility methods that have nothing to do with it (imagine ArrayList.of or every bean having Comparator.comparing). The language designers made static interface methods belong strictly to the declaring interface, so they must be called as InterfaceName.method(). This also means they cannot be called on an instance or via a sub-interface.',
      followUps: ['Static methods in classes ARE inherited. Why the difference?', 'Can a class declare a static method with the same signature?'],
    },
    {
      q: 'Can you override a static interface method?',
      a: 'No. Overriding is runtime polymorphism on objects, and static methods are not tied to an object. An implementing class may declare a method with the same signature (static or instance) and it compiles, but it is a different, unrelated method. I.id() always calls the interface version and Impl.id() calls the class version.',
      followUps: ['What is method hiding?', 'Can a static method be declared default at the same time?'],
    },
    {
      q: 'What is the difference between a static and a default method in an interface?',
      a: 'A default method is an instance method: it is inherited, can be overridden, has "this", can call the abstract methods, and is called on an object (list.forEach(...)). A static method belongs to the interface: it is not inherited, cannot be overridden, has no "this", cannot call abstract or default methods directly, and is called with the interface name (List.of(...)). Defaults are for evolving an API and adding behaviour built on the abstract methods; statics are for factories and utilities.',
      followUps: ['Which one can a lambda use?', 'Give one JDK example of each from Comparator.'],
    },
    {
      q: 'What are private methods in interfaces (Java 9) and why were they added?',
      a: 'Java 9 allows private and private static methods in interfaces. They let several default or static methods share code (for example validation or formatting) without making that helper part of the public API. Private instance methods can be called from default methods and other private instance methods; private static methods can be called from both static and default methods. They are not inherited and cannot be abstract.',
      followUps: ['Can a static method call a private instance method?', 'Why not just make the helper a default method?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Discount is an interface with a static method of(). How do you call it?',
      options: ['new Discount().of()', 'Discount.of()', 'super.of()', 'this.of()'], answer: 1,
      explanation: 'Static interface methods are called with the interface name.',
      whyWrong: ['You cannot instantiate an interface, and statics are not called via objects.', '', 'super is for instance methods of a parent.', 'There is no "this" in a static context, and statics are not called on it.'],
    },
    {
      difficulty: 'BASIC', question: 'Are static interface methods inherited by classes that implement the interface?',
      options: ['Yes, always', 'Yes, but only if the class is abstract', 'Only if the class is in the same package', 'No'], answer: 3,
      explanation: 'Static methods in interfaces belong only to the interface and are never inherited.',
      whyWrong: ['They are never inherited.', 'Being abstract does not change this.', 'Packages do not matter; they are public.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is a static method declared in an interface?',
      options: ['Comparator.comparing(...)', 'list.add(...)', 'list.stream()', 'map.forEach(...)'], answer: 0,
      explanation: 'Comparator.comparing is a static method in the Comparator interface. stream() and forEach() are default methods; add() is abstract.',
      whyWrong: ['', 'add() is an abstract method of List/Collection.', 'stream() is a default method of Collection.', 'forEach() is a default method of Map.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `interface I { static String id() { return "I"; } }
class Impl implements I { public static String id() { return "Impl"; } }
// in main:
System.out.println(I.id() + " " + Impl.id());`,
      options: ['Impl Impl', 'I I', 'I Impl', 'Compilation error: id() cannot be overridden'], answer: 2,
      explanation: 'Impl.id() is a completely separate static method, not an override. Each call goes to the type it names.',
      whyWrong: ['I.id() calls the interface\'s own method.', 'Impl.id() calls Impl\'s own method.', '', 'It compiles: nothing is inherited, so nothing is overridden.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `interface I { static String id() { return "I"; } }
interface J extends I { }
// in main:
System.out.println(J.id());`,
      options: ['Compilation error: cannot find symbol id() in J', 'Prints I', 'Prints J', 'Prints null'], answer: 0,
      explanation: 'Static interface methods are not inherited by sub-interfaces either. Only I.id() works.',
      whyWrong: ['', 'J does not inherit id().', 'There is no such value.', 'The code does not compile.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this interface is compiled?',
      code: `interface Shape {
    double area();
    static String describe() { return "Area: " + area(); }
}`,
      options: ['Compiles; describe() calls the implementing class\'s area()', 'Compiles, but throws at runtime', 'Compiles only if Shape is a functional interface', 'Compilation error: non-static method area() cannot be referenced from a static context'], answer: 3,
      explanation: 'A static method has no object, so it cannot call the abstract area(). A default method could.',
      whyWrong: ['There is no object to call area() on.', 'It does not compile.', 'Shape IS functional, but that does not help.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `interface I { static String id() { return "I"; } }
class Impl implements I { public String id() { return "Impl"; } }
// in main:
I x = new Impl();
System.out.println(((Impl) x).id() + " " + I.id());`,
      options: ['Compilation error: instance id() clashes with static id()', 'Impl I', 'I I', 'Impl Impl'], answer: 1,
      explanation: 'Because I.id() is not inherited, Impl may declare an instance id() with the same signature. They are unrelated methods.',
      whyWrong: ['There is no clash since the static method is not inherited.', '', 'The cast calls Impl\'s instance method.', 'I.id() still calls the interface\'s static method.'],
    },
    {
      difficulty: 'ADVANCED', question: 'File App.java contains only this. What does "java App" print?',
      code: `interface App {
    static void main(String[] args) {
        System.out.println("Running from an interface");
    }
}`,
      options: ['Error: main must be in a class', 'Compilation error: interfaces cannot have main', 'Running from an interface', 'Nothing'], answer: 2,
      explanation: 'main is just a public static method, and interfaces can have public static methods, so the JVM can launch it.',
      whyWrong: ['The launcher accepts an interface with a public static main.', 'It compiles fine since Java 8.', '', 'main runs and prints the line.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement correctly compares static and default interface methods?',
      options: ['Both are inherited, but only static methods can be overridden', 'Static methods can call abstract methods; default methods cannot', 'Default methods are inherited and overridable and run on an object; static methods are called via the interface name and are not inherited', 'Neither can have a body'], answer: 2,
      explanation: 'Default = instance behaviour (inherited, overridable). Static = interface-level utility (not inherited, not overridable).',
      whyWrong: ['Static methods are not inherited or overridden.', 'It is the reverse: defaults can call abstract methods.', '', 'Both have bodies.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens?',
      code: `interface Util {
    static String clean(String s) { return trimAll(s).toUpperCase(); }
    private String trimAll(String s) { return s.trim(); }
}`,
      options: ['Compiles; Util.clean(" hi ") returns "HI"', 'Compilation error: a static method cannot call a private instance method', 'Compilation error: interfaces cannot have private methods', 'Compiles only on Java 8'], answer: 1,
      explanation: 'trimAll is a private instance method and needs an object. Declare it private static so clean() can use it.',
      whyWrong: ['It does not compile as written.', '', 'Private interface methods are allowed since Java 9.', 'Java 8 does not allow private interface methods at all.'],
    },
  ],
  keyDefinitions: [
    { term: 'Static interface method', meaning: 'A method with a body declared static inside an interface; called as InterfaceName.method(); not inherited.' },
    { term: 'Static factory method', meaning: 'A static method that creates and returns an object, hiding the implementation class (List.of, Discount.percent).' },
    { term: 'Private interface method (Java 9)', meaning: 'A helper method usable only inside the interface, by default methods (instance) or by static and default methods (private static).' },
    { term: 'Method hiding vs overriding', meaning: 'Static methods are resolved at compile time by type name; only instance methods are overridden at runtime.' },
  ],
  importantNotes: [
    'Static interface methods are implicitly public; Java 9+ also allows private static.',
    'They are not inherited by implementing classes, sub-interfaces, or callable through instances.',
    'They cannot be overridden and cannot be abstract or default at the same time.',
    'No "this": they cannot call abstract, default or private instance methods directly.',
    'List.of, Set.of, Map.of, Map.entry are Java 9; Stream.of, Comparator.comparing, Function.identity are Java 8; Predicate.not is Java 11.',
    'Factories such as List.of and Map.entry return immutable objects that also reject null elements/keys.',
  ],
  quickRevision: [
    'Call as Interface.method(): List.of, Stream.of, Comparator.comparing, Map.entry.',
    'Not inherited, not overridable, not callable via an object.',
    'Same signature in a class = separate method, no polymorphism.',
    'Private static helpers (Java 9) keep shared code out of the public API.',
    'Static = factory/utility; default = evolving behaviour on objects.',
  ],
}
