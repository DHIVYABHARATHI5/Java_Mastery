import type { Lesson } from '../types'

export const defaultMethods: Lesson = {
  slug: 'm6-default-methods',
  javaVersion: 'Java 8+ (private interface methods: Java 9+)',
  readMinutes: 20,
  kidExplanation:
    'Imagine every child in a class has a rule book from the teacher: "Every student must bring a pencil." One day the teacher wants to add a new rule: "Every student must bring a water bottle." If she simply adds it, all the children who do not have a bottle get into trouble straight away. So she writes the new rule like this: "Bring a water bottle, and if you do not have one, the school will give you a paper cup." Nobody gets into trouble, and children who have their own bottle can still use it. A default method is that "the school gives you a paper cup" rule. It is a new rule added to an interface that comes with a ready-made answer, so old classes keep working and new classes can bring their own answer if they want.',
  simplerExplanation:
    'A default method is a method in an interface that already has a body. Classes get it for free. If they do not like it, they can write their own version. Example 1: a new phone comes with a default ringtone. You can keep it or choose your own song, but the phone rings either way. Example 2: a restaurant menu says "Meals come with plain rice by default." If you say nothing, you get plain rice. If you ask for jeera rice, you get jeera rice. The interface is the menu, the default method is the plain rice, and overriding is asking for jeera rice.',
  definition:
    'A default method is an interface method marked with the default keyword that has a method body. It is implicitly public. Every class that implements the interface inherits the method and may override it. Default methods were added in Java 8 so that new methods could be added to existing interfaces (such as Collection.stream() and Iterable.forEach()) without breaking the classes that already implement them. A default method can call the interface\'s abstract methods; at runtime the implementing class\'s versions run.',
  why: [
    'Interface evolution: before Java 8, adding a method to an interface broke every class that implemented it. Java 8 had to add forEach() to Iterable, stream() and removeIf() to Collection, and sort() to List, and thousands of existing collection classes (in the JDK, in Hibernate, in Guava, in your own code) would have stopped compiling. Default methods solved this.',
    'To share common behaviour that is built on top of the abstract methods, for example Comparator.reversed() and thenComparing(), Predicate.and()/or()/negate() and Function.andThen()/compose().',
    'To give optional "hook" methods an empty or sensible body, so implementing classes override only what they need. Spring\'s WebMvcConfigurer works this way.',
    'To keep functional interfaces usable with lambdas: an interface can have many default methods and still have exactly one abstract method.',
  ],
  realWorld: {
    title: 'A company policy update',
    text: 'A company has a policy document (interface) that every department (class) follows. Head office adds a new section: "Each department must send a monthly report. If a department has no special format, use the standard template." Old departments do not need to change anything; they automatically use the standard template (default method). The finance department has its own format, so it replaces the template with its own (overrides the default). If two policies from two head offices both give a different template for the same report, the department must decide which one to follow, or write its own (the diamond conflict).',
  },
  internal: [
    'In the class file, a default method is an ordinary non-abstract public instance method stored in the interface. The default keyword is only a source-code marker; there is no copying of code into implementing classes.',
    'When you call obj.method(), the JVM looks for the method in the object\'s class and its superclasses first. Only if no class in the chain declares it does the JVM use a default method from an interface. This is why "class wins".',
    'Rule 1 (class wins): a method declared in the class or any superclass (even an abstract one) takes priority over an interface default with the same signature.',
    'Rule 2 (more specific interface wins): if interface Dog extends Animal and both have a default sound(), a class that implements both gets Dog\'s version, because Dog is more specific.',
    'Rule 3 (otherwise you must choose): if two unrelated interfaces give a default with the same signature, the code does not compile until the class overrides the method. Inside the override it can call a specific one with InterfaceName.super.method(). InterfaceName must be a direct superinterface of the class.',
    'If both interfaces inherit the very same default from a common parent (B extends A, C extends A, neither overrides), there is no conflict: only one implementation exists.',
    'A default method cannot override equals(), hashCode() or toString() from Object. Because of "class wins", Object\'s version would always be used, so the compiler rejects it.',
    'A sub-interface can re-declare an inherited default as abstract (interface B extends A { String hi(); }); classes implementing B must then implement it.',
    'Default methods cannot be static, final, synchronized or private (private interface methods, Java 9, are a separate feature). They cannot use instance fields, because interfaces have no instance state.',
  ],
  syntax: {
    code: `interface Notifier {
    void send(String msg);                 // abstract

    default void sendAll(List<String> msgs) {   // default method
        for (String m : msgs) send(m);     // can call abstract methods
    }
}

class SmsNotifier implements Notifier {
    public void send(String msg) { ... }
    @Override
    public void sendAll(List<String> msgs) { ... }  // optional override
}

// Resolving a conflict between two interfaces
class SmartPhone implements Camera, Phone {
    @Override
    public String powerOn() {
        return Camera.super.powerOn();     // pick Camera's default
    }
}`,
    note: 'default methods are public; an overriding method must also be public. Use InterfaceName.super.method() only for a direct superinterface.',
  },
  example: {
    title: 'Interface evolution, overriding, diamond conflict and the resolution rules',
    code: `import java.util.List;

interface Notifier {
    void send(String msg);

    default void sendAll(List<String> msgs) {
        for (String m : msgs) send(m);
    }

    default String channel() { return "generic"; }
}

interface Camera { default String powerOn() { return "Camera on"; } }
interface Phone  { default String powerOn() { return "Phone on"; } }

class SmartPhone implements Camera, Phone {
    @Override
    public String powerOn() {
        return Camera.super.powerOn() + " + " + Phone.super.powerOn();
    }
}

interface Animal { default String sound() { return "..."; } }
interface Dog extends Animal { default String sound() { return "Woof"; } }
class Puppy implements Animal, Dog { }

class BaseDevice { public String name() { return "BaseDevice"; } }
interface Named { default String name() { return "Named"; } }
class Tablet extends BaseDevice implements Named { }

public class DefaultMethodsDemo {
    public static void main(String[] args) {
        Notifier email = msg -> System.out.println("Email: " + msg);
        email.sendAll(List.of("Hi", "Bye"));
        System.out.println(email.channel());

        Notifier sms = new Notifier() {
            public void send(String msg) { System.out.println("SMS: " + msg); }
            public String channel() { return "sms"; }
        };
        System.out.println(sms.channel());

        System.out.println(new SmartPhone().powerOn());
        System.out.println(new Puppy().sound());
        System.out.println(new Tablet().name());
    }
}`,
    output: `Email: Hi
Email: Bye
generic
sms
Camera on + Phone on
Woof
BaseDevice`,
    lineByLine: [
      { lines: '1', text: 'Imports List. List.of(...) used later is a Java 9 factory method.' },
      { lines: '3-4', text: 'Notifier has one abstract method, send(). Think of this as the "version 1" interface that many classes already implement.' },
      { lines: '6-8', text: 'A default method added later ("version 2"). It has a body and is built on top of the abstract send(). Existing implementations get it for free and keep compiling.' },
      { lines: '10', text: 'Another default method returning a fallback value.' },
      { lines: '13-14', text: 'Two unrelated interfaces with the same default method signature, powerOn(). This is the diamond conflict.' },
      { lines: '16-21', text: 'SmartPhone implements both, so the compiler forces it to override powerOn(). Camera.super.powerOn() and Phone.super.powerOn() call each interface\'s default explicitly.' },
      { lines: '23-25', text: 'Dog extends Animal and overrides sound(). Puppy lists both, but no override is needed: Dog is more specific, so its default wins.' },
      { lines: '27-29', text: 'BaseDevice is a class with name(); Named is an interface with a default name(). Tablet inherits both, and the class method wins.' },
      { lines: '33', text: 'Notifier still has exactly one abstract method, so it is a functional interface and can be a lambda. Default methods do not count.' },
      { lines: '34', text: 'Calls the inherited default sendAll(), which calls the lambda\'s send() for each message.' },
      { lines: '35', text: 'The lambda did not (and cannot) override channel(), so the default "generic" is printed.' },
      { lines: '37-40', text: 'An anonymous class implements send() and overrides the default channel(). The override must be public.' },
      { lines: '41', text: 'Prints "sms": the overriding version is used, not the default.' },
      { lines: '43', text: 'Calls SmartPhone\'s override, which combines both defaults.' },
      { lines: '44', text: 'Prints "Woof": the more specific interface wins.' },
      { lines: '45', text: 'Prints "BaseDevice": the class wins over the interface default.' },
    ],
  },
  execution: [
    'main() starts. Line 33 creates a lambda object that implements Notifier.send().',
    'email.sendAll(List.of("Hi", "Bye")): the lambda\'s class has no sendAll(), so the JVM uses Notifier\'s default. The loop calls send("Hi") and send("Bye") on the lambda, printing "Email: Hi" and "Email: Bye".',
    'email.channel(): no class declares channel(), so the default returns "generic".',
    'sms is an anonymous class. sms.channel() finds channel() in the anonymous class itself, so "sms" is printed.',
    'new SmartPhone().powerOn(): the class\'s own override runs. Camera.super.powerOn() returns "Camera on", Phone.super.powerOn() returns "Phone on", and they are joined into "Camera on + Phone on".',
    'new Puppy().sound(): Puppy and Object do not declare sound(). Of the two interface candidates, Dog.sound() overrides Animal.sound(), so Dog\'s "Woof" is chosen.',
    'new Tablet().name(): the lookup finds BaseDevice.name() in the superclass chain before looking at interfaces, so "BaseDevice" is printed and Named.name() is ignored.',
  ],
  diagram: {
    title: 'How Java resolves a default method call',
    ascii: `  obj.method() called
         │
         ▼
 ┌──────────────────────────────┐   yes   ┌──────────────────────┐
 │ Declared in the class or any │───────▶│ RULE 1: class wins    │
 │ superclass (even abstract)?  │        │ (Tablet → BaseDevice)│
 └──────────────┬───────────────┘        └──────────────────────┘
                │ no
                ▼
 ┌──────────────────────────────┐   yes   ┌──────────────────────┐
 │ One interface is a sub-type  │───────▶│ RULE 2: most specific │
 │ of the others (Dog→Animal)?  │        │ wins (Puppy → Woof)  │
 └──────────────┬───────────────┘        └──────────────────────┘
                │ no (unrelated defaults)
                ▼
 ┌──────────────────────────────────────────────────────────┐
 │ RULE 3: compile error until the class overrides it.      │
 │ Inside: Camera.super.powerOn() / Phone.super.powerOn()   │
 └──────────────────────────────────────────────────────────┘

        Camera            Phone
     powerOn() "Camera" powerOn() "Phone"
            ╲            ╱
             ╲          ╱
             SmartPhone   ← must override powerOn()`,
  },
  mistakes: [
    { mistake: 'Overriding a default method without public: "String channel() { ... }" in the implementing class.', fix: 'Interface methods are public, and you cannot reduce visibility. Write "public String channel()".' },
    { mistake: 'Trying to define equals(), hashCode() or toString() as a default method.', fix: 'Compile error: a default method cannot override a member of java.lang.Object. Override these in the class, or use a record.' },
    { mistake: 'Calling Animal.super.sound() from a class that implements only Dog (where Dog extends Animal).', fix: 'X.super works only for a direct superinterface ("not an enclosing class: Animal"). Call Dog.super.sound(), or add Animal to the implements list.' },
    { mistake: 'Expecting an interface default to replace a method the class already inherits from its superclass.', fix: 'Class wins. Even an abstract method in the superclass beats the default, and the class must implement it.' },
    { mistake: 'Using default methods to imitate state, for example storing data in a static map keyed by "this".', fix: 'Interfaces have no instance fields. If you need shared state or constructors, use an abstract class.' },
    { mistake: 'Adding many default methods to a public interface "just in case".', fix: 'Every default becomes part of the API for every implementation. Add them for real evolution needs or for helpers built on the abstract methods.' },
  ],
  realTimeUsage: [
    'The JDK itself: Iterable.forEach(), Collection.stream(), Collection.removeIf(), List.sort(), Map.getOrDefault(), Map.computeIfAbsent() and Map.merge() are all default methods added in Java 8. That is why your own List or Map implementations from before Java 8 still compiled.',
    'Spring MVC: WebMvcConfigurer has only default (empty) methods, so a @Configuration class implements it and overrides just addCorsMappings() or addInterceptors(). It replaced the deprecated WebMvcConfigurerAdapter abstract class.',
    'Spring: HandlerInterceptor\'s preHandle(), postHandle() and afterCompletion() are default methods since Spring 5, so you override only the hooks you need.',
    'Spring Data JPA: you can write a default method inside a repository interface that combines derived queries, for example default Employee getOrThrow(Long id) { return findById(id).orElseThrow(); }.',
    'Functional interfaces: Comparator.thenComparing()/reversed(), Predicate.and()/negate() and Function.andThen() are defaults that make chaining possible.',
  ],
  interview: [
    {
      q: 'Why were default methods introduced in Java 8? Give a concrete example.',
      a: 'For interface evolution. Java 8 needed to add stream(), forEach(), removeIf(), sort() and similar methods to Collection, Iterable, List and Map. If they had been abstract, every existing implementation in every library would have broken. With default methods the interface supplies a body, so old classes compile and run unchanged, and classes such as ArrayList can still override them with a faster version (ArrayList overrides forEach and removeIf).',
      followUps: ['Does a default method break binary compatibility?', 'Why could Java not just add an abstract class?', 'Is a lambda allowed to override a default method?'],
    },
    {
      q: 'Explain the diamond problem with default methods and how Java resolves it.',
      a: 'If a class inherits two default methods with the same signature, Java applies three rules. 1) Class wins: a method in the class or superclass chain beats any interface default. 2) The most specific interface wins: if Dog extends Animal, Dog\'s default beats Animal\'s. 3) Otherwise the call is ambiguous and the class must override the method; inside the override it can call InterfaceName.super.method() to reuse one or both defaults. If both paths lead to the same inherited default from one common parent, there is no conflict at all.',
      followUps: ['What happens if the superclass method is abstract?', 'Can you call X.super.m() for an indirect superinterface?', 'How is this different from C++ multiple inheritance?'],
    },
    {
      q: 'After default methods, what is the difference between an interface and an abstract class? When do you still choose an abstract class?',
      a: 'An interface still cannot have instance fields, constructors, or protected/package-private methods, and its fields are constants. An abstract class can hold state, has constructors, can have final and protected methods, and a class can extend only one. Choose an abstract class when related classes share state or a fixed algorithm (template method with final steps). Choose an interface with defaults for a capability that unrelated classes can share, or when a type needs several contracts.',
      followUps: ['Can a default method be final?', 'Which design does WebMvcConfigurer use, and why did Spring deprecate WebMvcConfigurerAdapter?'],
    },
    {
      q: 'Why can\'t a default method override toString(), equals() or hashCode()?',
      a: 'Every class extends Object, which already has these methods. Because of the "class wins" rule, Object\'s version would always be picked over the interface default, so the default could never run. The language designers made it a compile error ("default method toString in interface I overrides a member of java.lang.Object") rather than allow dead code. An interface may still declare them as abstract (Comparator declares equals), but that does not force implementations to write them.',
      followUps: ['Does declaring equals() abstract in a functional interface count as its single abstract method?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What was the main reason default methods were added in Java 8?',
      options: ['To allow interfaces to have instance variables', 'To make interfaces faster than abstract classes', 'To add new methods to existing interfaces without breaking the classes that implement them', 'To replace abstract classes completely'], answer: 2,
      explanation: 'Java 8 needed to add methods such as stream() and forEach() to Collection and Iterable. Default methods let it do that without breaking existing implementations.',
      whyWrong: ['Interfaces still have no instance variables; fields are constants.', 'Performance was not the reason.', '', 'Abstract classes are still needed for state and constructors.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword gives an interface method a body that implementing classes inherit?',
      options: ['default', 'static', 'final', 'abstract'], answer: 0,
      explanation: 'A method marked default has a body and is inherited by implementing classes.',
      whyWrong: ['', 'Static interface methods have a body but are NOT inherited.', 'final is not allowed on interface methods.', 'abstract methods have no body.'],
    },
    {
      difficulty: 'BASIC', question: 'A class implements an interface that has one abstract method and two default methods. Which methods must the class implement?',
      options: ['All three', 'Only the two default methods', 'None of them', 'Only the abstract method'], answer: 3,
      explanation: 'Default methods are inherited with their bodies. Overriding them is optional; only the abstract method is required.',
      whyWrong: ['Defaults already have bodies.', 'It is the other way round.', 'The abstract method has no body, so it must be implemented.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `interface Greeter {
    String name();
    default String greet() { return "Hello, " + name(); }
}
class Hindi implements Greeter {
    public String name() { return "Ravi"; }
    public String greet() { return "Namaste, " + name(); }
}
// in main:
Greeter g1 = () -> "Asha";
Greeter g2 = new Hindi();
System.out.println(g1.greet() + " | " + g2.greet());`,
      options: ['Hello, Asha | Hello, Ravi', 'Hello, Asha | Namaste, Ravi', 'Compilation error: Greeter has a default method, so it cannot be a lambda', 'Namaste, Asha | Namaste, Ravi'], answer: 1,
      explanation: 'The lambda implements name() and inherits the default greet(). Hindi overrides greet(), so its version runs.',
      whyWrong: ['Hindi overrides greet(), so the default is not used for g2.', '', 'Greeter has exactly one abstract method, so it is a functional interface; defaults do not count.', 'The lambda cannot override greet(); it uses the default.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `interface A { default String hi() { return "A"; } }
interface B extends A { }
interface C extends A { }
class D implements B, C { }
// in main:
System.out.println(new D().hi());`,
      options: ['Prints A', 'Compilation error: D must override hi()', 'Prints nothing', 'Runtime exception: ambiguous method'], answer: 0,
      explanation: 'B and C both inherit the same single default from A and neither overrides it, so there is no conflict. Only one implementation exists.',
      whyWrong: ['', 'A conflict exists only when two different defaults are inherited.', 'hi() returns "A", which is printed.', 'Ambiguity is a compile-time concept here, and there is none.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Base { public String id() { return "Base"; } }
interface HasId { default String id() { return "HasId"; } }
class Child extends Base implements HasId { }
// in main:
System.out.println(new Child().id());`,
      options: ['HasId', 'Compilation error: conflicting id()', 'BaseHasId', 'Base'], answer: 3,
      explanation: '"Class wins": a method inherited from a superclass takes priority over an interface default.',
      whyWrong: ['The interface default is only used if no class in the chain declares id().', 'Class vs interface is not a conflict; the class wins.', 'Only one method runs.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you compile this?',
      code: `interface Printable {
    default String toString() { return "Printable"; }
}`,
      options: ['Compiles; every implementation prints "Printable"', 'Compilation error: a default method cannot override a member of java.lang.Object', 'Compiles, but only records use it', 'Compiles with a warning'], answer: 1,
      explanation: 'Object\'s toString() would always win ("class wins"), so the compiler rejects default toString(), equals() and hashCode().',
      whyWrong: ['It does not compile.', '', 'It does not compile for any type.', 'It is an error, not a warning.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `abstract class A { public abstract String m(); }
interface I { default String m() { return "I"; } }
class C extends A implements I { }`,
      options: ['Compiles; C uses I\'s default m()', 'Compiles; calling m() throws AbstractMethodError', 'Compilation error: C is not abstract and does not override abstract method m() in A', 'Compiles only if C is declared final'], answer: 2,
      explanation: 'Class wins even when the superclass method is abstract. The interface default does not fill the gap, so C must implement m().',
      whyWrong: ['The default is ignored because the superclass declares m().', 'It is rejected at compile time.', '', 'final does not change inheritance rules.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Now that interfaces have default methods, why do we still need abstract classes?" What is the best answer?',
      options: ['Abstract classes run faster', 'Interfaces cannot have any methods with bodies', 'Abstract classes allow multiple inheritance', 'Abstract classes can have instance state, constructors, and protected or final methods; interfaces cannot'], answer: 3,
      explanation: 'Default methods give interfaces behaviour, but not state. Shared fields, constructors and final template steps still need an abstract class.',
      whyWrong: ['Speed is not the difference.', 'Since Java 8 they can (default and static).', 'A class can extend only one class; interfaces give multiple inheritance of type.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens?',
      code: `interface Animal { default String sound() { return "..."; } }
interface Dog extends Animal { default String sound() { return "Woof"; } }
class Puppy implements Dog {
    public String sound() { return Animal.super.sound(); }
}`,
      options: ['Compilation error: Animal is not a direct superinterface of Puppy', 'Prints "..." when sound() is called', 'Prints "Woof" when sound() is called', 'Runtime exception'], answer: 0,
      explanation: 'X.super.method() is allowed only for an interface listed directly in the implements clause. javac reports "not an enclosing class: Animal". Use Dog.super.sound() instead.',
      whyWrong: ['', 'You cannot skip over Dog to reach Animal\'s default.', 'The code does not compile, so nothing runs.', 'It fails at compile time.'],
    },
  ],
  keyDefinitions: [
    { term: 'Default method', meaning: 'A public interface method with the default keyword and a body; inherited by implementing classes, which may override it.' },
    { term: 'Interface evolution', meaning: 'Adding methods to a published interface without breaking existing implementations.' },
    { term: 'Diamond conflict', meaning: 'A class inherits two different defaults with the same signature from unrelated interfaces; it must override the method.' },
    { term: 'X.super.method()', meaning: 'Syntax to call the default method of direct superinterface X from an overriding method.' },
    { term: 'Class wins', meaning: 'A method from the class or its superclass chain always beats an interface default.' },
    { term: 'Most specific interface wins', meaning: 'If one interface extends another, the sub-interface\'s default is chosen.' },
  ],
  importantNotes: [
    'Default methods are implicitly public; overrides must be public too.',
    'A default method cannot be static, final, synchronized or private.',
    'A default method cannot override equals(), hashCode() or toString().',
    'Default methods do not count towards the single abstract method of a functional interface.',
    'A lambda can implement only the abstract method; it always uses the defaults as they are.',
    'A sub-interface can re-declare a default as abstract, forcing implementations to provide it.',
    'Java 9 added private and private static interface methods as helpers for defaults (see the Interfaces lesson in Module 2).',
  ],
  quickRevision: [
    'Why: add forEach/stream/removeIf to collections without breaking old code.',
    'Syntax: default ReturnType name(...) { body }.',
    'Rule 1: class wins. Rule 2: most specific interface wins. Rule 3: otherwise override and use X.super.m().',
    'Same default reached through two paths = no conflict.',
    'No state, no constructors in interfaces: use an abstract class for those.',
    'Spring: WebMvcConfigurer and HandlerInterceptor rely on default methods.',
  ],
}
