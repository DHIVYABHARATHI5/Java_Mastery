import type { Lesson } from '../types'

export const inheritance: Lesson = {
  slug: 'm2-inheritance',
  readMinutes: 20,
  kidExplanation:
    'You may have your mother\'s eyes and your father\'s smile. You did not have to "make" them; you got them from your parents. But you also have things that are only yours, like your own favourite game. Inheritance in Java is the same: a child class automatically gets the things (variables and methods) of its parent class, and can add its own new things or do some things in its own way.',
  simplerExplanation:
    'Think of a basic cycle: it has two wheels, pedals and a bell. A kids\' cycle is "a cycle, plus" side wheels. The company does not design wheels and pedals again; it takes the basic cycle and adds side wheels. That "take everything and add more" is inheritance. Another example: a phone recipe. "Smartphone" takes everything from "Phone" (call, message) and adds camera and apps. If the smartphone rings with music instead of a plain beep, it has changed (overridden) the ring behaviour, but it still rings.',
  definition:
    'Inheritance is the OOP mechanism where one class (the subclass or child) acquires the fields and methods of another class (the superclass or parent) using the extends keyword. It models an IS-A relationship (a Dog IS-A Animal), enables code reuse, and is the foundation for method overriding and runtime polymorphism. In Java a class can extend only one class; every class ultimately extends java.lang.Object.',
  why: [
    'Code reuse: common fields and methods are written once in the parent and shared by all children.',
    'Consistency: a change in the parent (a bug fix in a shared method) automatically applies to all children.',
    'Polymorphism: a parent reference (Animal a) can point to any child object (Dog, Cat), so code can work with general types and still get child-specific behaviour.',
    'Extensibility: you can add new types (a new kind of Payment) without changing code that works with the parent type.',
    'Real frameworks are built on it: custom exceptions extend RuntimeException, JPA entities extend a BaseEntity, Spring classes extend abstract base classes.',
  ],
  realWorld: {
    title: 'Bank accounts',
    text: 'Every bank account has an account number, a balance, deposit() and withdraw(). A SavingsAccount IS-A BankAccount that also adds interest. A CurrentAccount IS-A BankAccount that allows an overdraft, so it changes how withdraw() works. The bank writes the common account logic once (parent) and each account type only adds or changes what is different (children).',
  },
  internal: [
    'class Dog extends Animal tells the compiler that Dog is a subtype of Animal. Dog inherits all accessible members: public and protected members always, and package-private (default) members when Dog is in the same package.',
    'Private fields ARE part of every Dog object in memory (the Animal part of the object is there), but Dog\'s code cannot access them by name. It uses public/protected getters or methods of Animal instead.',
    'Constructors are NOT inherited. But every child constructor first calls a parent constructor: either explicitly with super(...) or implicitly with super() added by the compiler. So the parent part of the object is always initialised first.',
    'On the heap there is one single object. new Dog("Tommy") creates one object that contains Animal\'s fields plus Dog\'s fields; there is no separate Animal object.',
    'Overriding: if Dog declares a method with the same signature as an Animal method, Dog\'s version replaces it for Dog objects. @Override asks the compiler to check that you really are overriding.',
    'Dynamic dispatch: the JVM keeps a method table (vtable) per class. For a call a.sound(), the compiler checks that Animal has sound(); at runtime the JVM looks at the actual object (Dog) and runs Dog.sound(). This is runtime polymorphism.',
    'Fields and static methods are NOT polymorphic. They are chosen by the reference type at compile time. If a child declares a field with the same name, it hides the parent field.',
    'Upcasting (Animal a = new Dog()) is automatic and always safe. Downcasting (Dog d = (Dog) a) needs an explicit cast and throws ClassCastException at runtime if the object is not actually a Dog. Use instanceof (or pattern matching: if (a instanceof Dog d)) first.',
    'A final class cannot be extended (String, Integer, records). A final method cannot be overridden. A sealed class (Java 17) can restrict which classes may extend it with permits.',
  ],
  syntax: {
    code: `class Parent {
    // common fields and methods
}

class Child extends Parent {
    Child() {
        super();              // calls Parent constructor (added automatically if omitted)
    }

    @Override
    void someParentMethod() {
        // new behaviour for Child
    }

    void childOnlyMethod() { }
}

Parent p = new Child();       // upcasting: IS-A relationship`,
    note: 'One class can extend only ONE class. Use extends for classes; implements for interfaces.',
  },
  example: {
    title: 'Dog inherits from Animal, overrides sound() and adds fetch()',
    code: `class Animal {
    protected String name;

    Animal(String name) {
        this.name = name;
        System.out.println("Animal constructor");
    }

    void eat() {
        System.out.println(name + " is eating");
    }

    void sound() {
        System.out.println(name + " makes a sound");
    }
}

class Dog extends Animal {
    Dog(String name) {
        super(name);
        System.out.println("Dog constructor");
    }

    @Override
    void sound() {
        System.out.println(name + " says Woof");
    }

    void fetch() {
        System.out.println(name + " fetches the ball");
    }
}

public class InheritanceDemo {
    public static void main(String[] args) {
        Dog d = new Dog("Tommy");
        d.eat();
        d.sound();
        d.fetch();
        Animal a = d;
        a.sound();
        System.out.println(a instanceof Dog);
    }
}`,
    output: `Animal constructor
Dog constructor
Tommy is eating
Tommy says Woof
Tommy fetches the ball
Tommy says Woof
true`,
    lineByLine: [
      { lines: '1', text: 'The parent (super) class. It implicitly extends java.lang.Object.' },
      { lines: '2', text: 'protected: accessible in subclasses (and the same package). Dog will use name directly.' },
      { lines: '4-7', text: 'Animal\'s constructor sets the name. Because it takes a parameter and there is no no-arg constructor, every subclass must call super(name) explicitly.' },
      { lines: '9-11', text: 'eat() will be inherited by Dog unchanged.' },
      { lines: '13-15', text: 'sound() is a general behaviour that subclasses may override.' },
      { lines: '18', text: 'extends Animal: Dog IS-A Animal and inherits name, eat() and sound().' },
      { lines: '19-22', text: 'Dog\'s constructor. super(name) must be the first statement; it runs Animal\'s constructor first, so "Animal constructor" is printed before "Dog constructor".' },
      { lines: '24-27', text: '@Override + same signature: Dog replaces sound() with its own version.' },
      { lines: '29-31', text: 'fetch() is new behaviour that only Dog has.' },
      { lines: '36', text: 'One Dog object is created on the heap. Constructors run parent first, then child.' },
      { lines: '37', text: 'eat() is not in Dog, so the inherited Animal.eat() runs.' },
      { lines: '38', text: 'Dog\'s overridden sound() runs.' },
      { lines: '39', text: 'Dog-only method.' },
      { lines: '40', text: 'Upcasting: an Animal reference to the same Dog object. Automatic and safe.' },
      { lines: '41', text: 'Runtime polymorphism: the reference type is Animal, but the object is a Dog, so Dog.sound() runs.' },
      { lines: '42', text: 'instanceof checks the actual object type: true. Note that a.fetch() would NOT compile, because Animal has no fetch().' },
    ],
  },
  execution: [
    'main() starts. new Dog("Tommy") allocates one object with space for name (from Animal). name = null by default.',
    'Dog(String) runs; its first statement super(name) calls Animal(String).',
    'Animal(String) first calls Object() implicitly, then sets name = "Tommy" and prints "Animal constructor".',
    'Back in Dog(String): prints "Dog constructor". The reference is stored in d.',
    'd.eat(): Dog has no eat(), so the JVM uses the inherited Animal.eat() and prints "Tommy is eating".',
    'd.sound(): Dog overrides sound(), so "Tommy says Woof" is printed.',
    'd.fetch(): prints "Tommy fetches the ball".',
    'Animal a = d; no new object, just a second reference of the parent type.',
    'a.sound(): the compiler checks Animal has sound(); at runtime the JVM sees a Dog object and calls Dog.sound(): "Tommy says Woof".',
    'a instanceof Dog checks the real object: prints "true".',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'IS-A hierarchy and one object in memory',
    ascii: `        ┌──────────────────┐
        │ java.lang.Object │  toString(), equals(), hashCode() ...
        └────────┬─────────┘
                 │ extends (implicit)
        ┌────────┴─────────┐
        │      Animal      │   name, eat(), sound()
        └────────┬─────────┘
                 │ extends   (Dog IS-A Animal)
        ┌────────┴─────────┐
        │       Dog        │   + fetch(),  sound() overridden
        └──────────────────┘

   STACK                     HEAP (ONE object)
  ┌─────────┐       ┌─────────────────────────────┐
  │ d  ─────┼──────▶│ Dog@5e  [Animal part] name  │
  │ a  ─────┼──────▶│         [Dog part]          │
  └─────────┘       └─────────────────────────────┘
  a.sound()  -> reference type Animal checked at compile time
             -> object type Dog decides at runtime -> "Woof"`,
  },
  mistakes: [
    { mistake: 'Trying to extend two classes: class C extends A, B.', fix: 'Java allows only one superclass. Extend one class and implement interfaces for the rest, or use composition.' },
    { mistake: 'Using inheritance just to reuse code when there is no IS-A relationship (class Car extends Engine).', fix: 'A Car HAS-A Engine. Use composition: private final Engine engine; inside Car.' },
    { mistake: 'Forgetting that the parent has no no-arg constructor, then writing a child constructor without super(...).', fix: 'The compiler inserts super(), which does not exist, so it fails. Call the right parent constructor explicitly: super(name).' },
    { mistake: 'Calling a child-only method through a parent reference: Animal a = new Dog(); a.fetch();', fix: 'The compiler only knows the reference type. Check and cast: if (a instanceof Dog dog) { dog.fetch(); }' },
    { mistake: 'Overriding with a slightly wrong signature (sound(String s) or Sound()), which silently creates a new method.', fix: 'Always put @Override on overriding methods so the compiler catches mistakes.' },
    { mistake: 'Expecting fields to behave polymorphically (declaring the same field name in the child).', fix: 'Fields are hidden, not overridden. Avoid duplicate field names and use methods (getters) for polymorphic behaviour.' },
  ],
  realTimeUsage: [
    'JPA: a @MappedSuperclass BaseEntity holds id, createdAt, updatedAt and version, and every entity (Employee, Order) extends it. JPA also offers @Inheritance strategies (SINGLE_TABLE, JOINED, TABLE_PER_CLASS) to map class hierarchies to tables.',
    'Custom exceptions: class ResourceNotFoundException extends RuntimeException, handled by a Spring @RestControllerAdvice / @ExceptionHandler.',
    'Spring Security: custom filters extend OncePerRequestFilter and override doFilterInternal() (for example a JWT authentication filter).',
    'Spring\'s template classes and abstract base classes, for example extending ResponseEntityExceptionHandler to customise error responses.',
    'Testing: an abstract base test class with @SpringBootTest and shared setup that many integration test classes extend.',
    'Spring Data proxies and Hibernate lazy-loading proxies are generated subclasses of your classes, which is why entity classes and their methods should not be final.',
  ],
  interview: [
    {
      q: 'What is inheritance and what are its advantages?',
      a: 'Inheritance lets a class acquire the fields and methods of another class using extends. It models an IS-A relationship. Advantages: code reuse, a single place to fix shared logic, and support for method overriding and runtime polymorphism, which lets code work with the parent type while each child supplies its own behaviour.',
      followUps: ['What is NOT inherited?', 'What is the root class of all classes in Java?', 'What are the disadvantages of inheritance?'],
    },
    {
      q: 'Are private members and constructors inherited?',
      a: 'Constructors are never inherited, but a child constructor always calls a parent constructor first. Private members are not accessible in the child (so they are usually described as "not inherited"), but they still exist inside the child object, because the parent part of the object is created too. The child accesses them through public or protected methods of the parent.',
      followUps: ['Why does a child constructor call super() first?', 'Can a child class access protected members from a different package?'],
    },
    {
      q: 'Inheritance vs composition: which would you choose?',
      a: 'Use inheritance only for a true IS-A relationship where the child can be used anywhere the parent is expected (Liskov Substitution Principle). Prefer composition (HAS-A: holding another object as a field) for code reuse in most other cases, because it is more flexible, avoids tight coupling to the parent\'s implementation, and allows changing behaviour at runtime. "Favour composition over inheritance" is a well-known guideline from Effective Java.',
      followUps: ['Give an example where inheritance breaks encapsulation.', 'How does Spring dependency injection encourage composition?'],
    },
    {
      q: 'What happens with Animal a = new Dog(); a.sound(); if Dog overrides sound()?',
      a: 'The compiler checks that Animal declares sound(). At runtime the JVM looks at the actual object, a Dog, and invokes Dog.sound(). This is dynamic method dispatch (runtime polymorphism). If Dog had a method fetch(), a.fetch() would not compile, because the reference type Animal does not have it.',
      followUps: ['Does this work for static methods and fields?', 'How do you safely call fetch() on a?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which keyword is used by a class to inherit from another class?',
      options: ['implements', 'extends', 'inherits', 'super'], answer: 1,
      explanation: 'A class extends another class. implements is used for interfaces.',
      whyWrong: ['implements is for interfaces.', '', 'inherits is not a Java keyword.', 'super refers to the parent; it does not declare inheritance.'],
    },
    {
      difficulty: 'BASIC', question: 'Which relationship does inheritance represent?',
      options: ['HAS-A', 'USES-A', 'IS-A', 'PART-OF'], answer: 2,
      explanation: 'A Dog IS-A Animal. HAS-A relationships are modelled with composition.',
      whyWrong: ['HAS-A is composition/aggregation.', 'USES-A is a dependency, not inheritance.', '', 'PART-OF describes composition.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is NOT inherited by a subclass?',
      options: ['public methods', 'protected fields', 'default-access methods (subclass in the same package)', 'Constructors'], answer: 3,
      explanation: 'Constructors are never inherited. The subclass calls them with super(...).',
      whyWrong: ['public members are inherited.', 'protected members are inherited.', 'Package-private members are inherited by subclasses in the same package.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class A { void show() { System.out.print("A"); } }
class B extends A { void show() { System.out.print("B"); } }

A obj = new B();
obj.show();`,
      options: ['B', 'A', 'AB', 'Compilation error'], answer: 0,
      explanation: 'The object is a B, and B overrides show(). Runtime polymorphism calls B.show().',
      whyWrong: ['', 'The reference type does not decide which overridden method runs.', 'Only one show() runs; B does not call super.show().', 'Assigning a B to an A reference is valid upcasting.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class A { }
class B extends A { void extra() { } }

A obj = new B();
obj.extra();`,
      options: ['extra() is called normally', 'ClassCastException at runtime', 'Compilation error: cannot find symbol extra()', 'Nothing happens'], answer: 2,
      explanation: 'The compiler only allows methods that exist in the reference type A. A has no extra().',
      whyWrong: ['The compiler rejects the call before it can run.', 'There is no cast here, and it fails at compile time.', '', 'It does not compile.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class X { X() { System.out.print("X"); } }
class Y extends X { Y() { System.out.print("Y"); } }
class Z extends Y { Z() { System.out.print("Z"); } }

new Z();`,
      options: ['ZYX', 'XYZ', 'Z', 'YZ'], answer: 1,
      explanation: 'Each constructor first calls its parent constructor (implicit super()), so the top of the hierarchy finishes first.',
      whyWrong: ['Parents are initialised before children, not after.', '', 'The parent constructors also run.', 'X() runs too, because Y() calls super().'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class P {
    String name = "P";
    String get() { return name; }
}
class C extends P {
    String name = "C";
    String get() { return name; }
}

P p = new C();
System.out.println(p.name + " " + p.get());`,
      options: ['C C', 'P P', 'C P', 'P C'], answer: 3,
      explanation: 'Fields are resolved by the reference type (P), so p.name is "P". Methods are overridden, so p.get() runs C.get(), which returns C\'s name, "C".',
      whyWrong: ['Fields are not polymorphic.', 'get() is overridden and runs C\'s version.', 'It is the other way round.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this code is compiled?',
      code: `class P {
    P(int x) { }
}
class C extends P {
    C() { }
}`,
      options: ['It compiles; x defaults to 0', 'Compilation error: constructor P in class P cannot be applied to given types', 'It compiles but throws an error at runtime', 'It compiles only if C is declared final'], answer: 1,
      explanation: 'The compiler inserts super() into C(), but P has no no-arg constructor. Fix: call super(someInt) explicitly.',
      whyWrong: ['Java has no default arguments.', '', 'The problem is found at compile time.', 'final has nothing to do with constructor calls.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'When should you prefer composition over inheritance?',
      options: ['When the relationship is HAS-A, or you want reuse without being tightly coupled to a parent\'s implementation', 'Never; inheritance is always better for reuse', 'Only when the parent class is abstract', 'Only when using interfaces is not possible'], answer: 0,
      explanation: 'Composition (holding another object as a field) is more flexible and less fragile. Inheritance should be kept for genuine IS-A relationships.',
      whyWrong: ['', 'Inheritance creates tight coupling and fragile base classes.', 'Abstract parents are a reason FOR inheritance, not against it.', 'Composition and interfaces are often used together.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot + JPA project, what does a @MappedSuperclass BaseEntity (with id, createdAt, updatedAt) extended by all entities achieve?',
      options: ['It creates one table called base_entity that all entities join to', 'It makes all entities share the same primary key sequence automatically', 'Every entity table gets the inherited columns (id, created_at, updated_at) while BaseEntity itself is not an entity or table', 'It is required by Hibernate for every entity'], answer: 2,
      explanation: '@MappedSuperclass shares mapping information with subclasses. Each subclass table contains the inherited columns; the superclass has no table of its own.',
      whyWrong: ['That describes the JOINED inheritance strategy with an @Entity parent, not @MappedSuperclass.', 'The ID generation strategy depends on @GeneratedValue settings, not on the superclass.', '', 'It is a convenience, not a requirement.'],
    },
  ],
  keyDefinitions: [
    { term: 'Inheritance', meaning: 'A class acquiring the members of another class using extends (IS-A relationship).' },
    { term: 'Superclass / Parent', meaning: 'The class being extended.' },
    { term: 'Subclass / Child', meaning: 'The class that extends another class.' },
    { term: 'Method overriding', meaning: 'A subclass providing its own implementation of an inherited method with the same signature.' },
    { term: 'Upcasting', meaning: 'Treating a child object as its parent type (Animal a = new Dog()); automatic and safe.' },
    { term: 'Dynamic method dispatch', meaning: 'The JVM choosing the overridden method based on the actual object type at runtime.' },
  ],
  importantNotes: [
    'A class can extend only one class; every class extends Object.',
    'Constructors are not inherited, but the parent constructor always runs first.',
    'Private members exist in the child object but are not accessible by name.',
    'Methods are polymorphic; fields and static methods are not.',
    'final classes cannot be extended; final methods cannot be overridden.',
    'Use @Override on every overriding method.',
  ],
  quickRevision: [
    'extends = IS-A = code reuse + polymorphism.',
    'Constructor order: parent first, child last.',
    'Parent ref, child object: compile time checks the reference, runtime runs the object\'s method.',
    'Prefer composition unless it is a true IS-A.',
    'JPA BaseEntity, custom exceptions and Spring filters all use inheritance.',
  ],
}
