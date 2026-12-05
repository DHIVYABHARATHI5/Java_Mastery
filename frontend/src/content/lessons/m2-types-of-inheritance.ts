import type { Lesson } from '../types'

export const typesOfInheritance: Lesson = {
  slug: 'm2-types-of-inheritance',
  readMinutes: 20,
  kidExplanation:
    'Think of a family tree. You get things from your parent (that is one step). Your parent got things from your grandparent, so you get some of grandpa\'s things too (that is a chain). You and your brother both get things from the same mother (two children, one parent). But in Java, a class is only allowed ONE parent class, because if two parents both taught you a different way to sing the same song, you would not know which way to sing. Java avoids that confusion.',
  simplerExplanation:
    'Imagine recipes. "Plain cake" is the base. "Chocolate cake" takes plain cake and adds chocolate (single). "Chocolate truffle cake" takes chocolate cake and adds truffle (multilevel: a chain). "Vanilla cake" and "Chocolate cake" both start from plain cake (hierarchical: one parent, many children). Now imagine a cake recipe with two parent recipes that both say "bake for X minutes", one says 20 and the other 40. Which one? That confusion is the diamond problem, so Java says: only one parent class. Another example: you can have only one biological mother, but you can join many clubs (chess club, music club). Clubs are like interfaces: a class can join (implement) as many as it wants.',
  definition:
    'Java supports these forms of inheritance with classes: single (B extends A), multilevel (C extends B, B extends A) and hierarchical (B and C both extend A). Multiple inheritance of classes (one class extending two classes) is not allowed, to avoid the diamond problem. Multiple inheritance of type is achieved through interfaces: a class can implement many interfaces, and an interface can extend many interfaces. Hybrid inheritance (a mix of these) is possible only when the "multiple" part uses interfaces.',
  why: [
    'Knowing the types helps you design class hierarchies that are easy to read and extend.',
    'Interviewers almost always ask "Why does Java not support multiple inheritance?" and expect the diamond problem as the answer.',
    'Since Java 8, interfaces can have default methods, so you must know the rules Java uses when two interfaces provide the same default method.',
    'Real frameworks use deep hierarchies and multiple interfaces: Spring Data\'s JpaRepository extends several repository interfaces; ArrayList extends AbstractList and implements List, RandomAccess, Cloneable and Serializable.',
  ],
  realWorld: {
    title: 'Company job roles',
    text: 'Employee is the base. Developer extends Employee (single). SeniorDeveloper extends Developer (multilevel). Developer, Tester and Manager all extend Employee (hierarchical). A TechLead needs skills from both Developer and Manager, but Java will not let TechLead extend both classes. Instead, TechLead extends Developer and implements a Leadership interface (hybrid using interfaces).',
  },
  internal: [
    'Single inheritance: class B extends A. B gets A\'s accessible members. This is the basic building block of all other types.',
    'Multilevel inheritance: class C extends B, and B extends A. C gets members from both B and A. Constructors run top-down: A, then B, then C. There is no limit on depth, but deep chains are hard to maintain.',
    'Hierarchical inheritance: B extends A and C extends A. B and C share A\'s code but are not related to each other: a B reference cannot point to a C object.',
    'Multiple inheritance with classes (class C extends A, B) is a syntax error: the grammar allows only one class after extends.',
    'The diamond problem: suppose B and C both extend A and both override a method hello(). If D could extend both B and C, a call new D().hello() would be ambiguous, and D would also get two copies of A\'s fields. C++ needs virtual inheritance to solve this; Java avoids it by allowing only one superclass.',
    'Interfaces solve the "multiple" need. Interfaces have no instance fields (only constants), so there is no duplicated state. A class can implement any number of interfaces, and an interface can extend multiple interfaces (interface C extends A, B).',
    'Default methods (Java 8+) bring back a smaller diamond problem for behaviour. Java resolves it with three rules: (1) Class wins: a method from the superclass chain beats any interface default. (2) More specific interface wins: if B extends A and both define the method, B\'s version is used. (3) Otherwise, if two unrelated interfaces provide the same default, the class must override the method, or it does not compile. Inside the override you can pick one with InterfaceName.super.method().',
    'Hybrid inheritance: a combination of the above, such as class Duck extends Animal implements Flyable, Swimmable. With classes alone, hybrid that needs two class parents is not possible.',
    'Sealed classes and interfaces (Java 17) let you control the hierarchy: sealed interface Shape permits Circle, Square restricts which types may implement or extend it.',
  ],
  syntax: {
    code: `// Single
class B extends A { }

// Multilevel
class B extends A { }
class C extends B { }

// Hierarchical
class B extends A { }
class C extends A { }

// Multiple: NOT allowed with classes
// class D extends B, C { }      // compile error

// Multiple via interfaces: allowed
class D implements X, Y { }
interface Z extends X, Y { }

// Hybrid
class D extends A implements X, Y { }`,
    note: 'extends comes before implements. Only one class after extends; any number of interfaces after implements.',
  },
  example: {
    title: 'Single, multilevel, hierarchical and hybrid (with interfaces) in one program',
    code: `class Vehicle {
    String start() { return "Vehicle started"; }
}

class Car extends Vehicle {
    String wheels() { return "4 wheels"; }
}

class SportsCar extends Car {
    String turbo() { return "turbo on"; }
}

class Bike extends Vehicle {
    String wheels() { return "2 wheels"; }
}

interface Flyable {
    default String move() { return "fly"; }
}

interface Swimmable {
    default String move() { return "swim"; }
}

class Animal {
    String breathe() { return "breathes air"; }
}

class Duck extends Animal implements Flyable, Swimmable {
    @Override
    public String move() {
        return Flyable.super.move() + " and " + Swimmable.super.move();
    }
}

public class InheritanceTypes {
    public static void main(String[] args) {
        SportsCar s = new SportsCar();
        System.out.println("Multilevel: " + s.start() + ", " + s.wheels() + ", " + s.turbo());
        Bike b = new Bike();
        System.out.println("Hierarchical: " + b.start() + ", " + b.wheels());
        Duck d = new Duck();
        System.out.println("Hybrid: Duck " + d.breathe() + " and can " + d.move());
        Flyable f = d;
        Swimmable sw = d;
        System.out.println(f.move().equals(sw.move()));
    }
}`,
    output: `Multilevel: Vehicle started, 4 wheels, turbo on
Hierarchical: Vehicle started, 2 wheels
Hybrid: Duck breathes air and can fly and swim
true`,
    lineByLine: [
      { lines: '1-3', text: 'Vehicle is the top-level parent for the vehicle hierarchy.' },
      { lines: '5-7', text: 'Single inheritance: Car extends Vehicle and adds wheels().' },
      { lines: '9-11', text: 'Multilevel: SportsCar extends Car, which extends Vehicle. SportsCar gets start(), wheels() and adds turbo().' },
      { lines: '13-15', text: 'Hierarchical: Bike also extends Vehicle. Car and Bike are siblings with the same parent.' },
      { lines: '17-23', text: 'Two interfaces that both provide a default move(). This is the "diamond" situation for default methods.' },
      { lines: '25-27', text: 'A normal class that Duck will extend.' },
      { lines: '29', text: 'Hybrid: Duck extends ONE class (Animal) and implements TWO interfaces (multiple inheritance of type).' },
      { lines: '30-33', text: 'Because Flyable and Swimmable are unrelated and both define move(), Duck MUST override it. Flyable.super.move() calls a specific interface\'s default.' },
      { lines: '38-39', text: 'SportsCar can call methods from all three levels of its chain.' },
      { lines: '40-41', text: 'Bike gets start() from Vehicle and has its own wheels().' },
      { lines: '42-43', text: 'Duck uses breathe() from its class parent and its own move() that combines both interface defaults.' },
      { lines: '44-45', text: 'A Duck IS-A Flyable and IS-A Swimmable, so both interface references can point to it.' },
      { lines: '46', text: 'Both references call the same overridden Duck.move(), so the strings are equal: true.' },
    ],
  },
  execution: [
    'main() creates a SportsCar. Constructors run top-down: Object, Vehicle, Car, SportsCar (all default constructors).',
    's.start() is found in Vehicle, s.wheels() in Car, s.turbo() in SportsCar. Prints the multilevel line.',
    'A Bike is created. b.start() comes from Vehicle and b.wheels() from Bike. Prints the hierarchical line.',
    'A Duck is created. d.breathe() comes from Animal. d.move() runs Duck\'s override, which calls Flyable\'s default ("fly") and Swimmable\'s default ("swim").',
    'Prints "Hybrid: Duck breathes air and can fly and swim".',
    'f and sw are two interface references to the same Duck. Dynamic dispatch sends both move() calls to Duck.move(), so equals() returns true.',
  ],
  diagram: {
    title: 'Types of inheritance',
    ascii: ` SINGLE        MULTILEVEL        HIERARCHICAL
   A              A                   A
   │              │                ┌──┴──┐
   B              B                B     C
                  │
                  C

 MULTIPLE (classes)  ✗ NOT allowed      MULTIPLE (interfaces) ✓
      A       B                          X       Y   (interfaces)
       \\     /                            \\     /
         C        class C extends A, B      C        class C implements X, Y

 DIAMOND PROBLEM (why classes are restricted)
            A   hello()
          /   \\
  hello() B     C hello()
          \\   /
            D   -> new D().hello() : B's or C's?  Two copies of A's fields?

 HYBRID (allowed when the "multiple" part is interfaces)
      Animal      Flyable   Swimmable
         \\           |        /
          └───────  Duck  ───┘   class Duck extends Animal implements Flyable, Swimmable`,
  },
  mistakes: [
    { mistake: 'Writing class C extends A, B to get two parents.', fix: 'Not allowed. Extend one class and implement interfaces, or use composition (hold A and B objects as fields).' },
    { mistake: 'Writing implements before extends: class D implements X extends A.', fix: 'The order is fixed: class D extends A implements X, Y.' },
    { mistake: 'Implementing two interfaces with the same default method and not overriding it.', fix: 'The compiler reports "types X and Y are incompatible". Override the method and, if needed, call X.super.method() or Y.super.method().' },
    { mistake: 'Building very deep multilevel chains (5+ levels) for small differences.', fix: 'Deep hierarchies are hard to understand and change. Keep them shallow; prefer composition and small interfaces.' },
    { mistake: 'Thinking siblings in a hierarchical tree are related: Car c = new Bike();', fix: 'Car and Bike only share a parent. Use the parent type (Vehicle v = new Bike()) for common handling.' },
    { mistake: 'Saying "Java does not support multiple inheritance at all" in interviews.', fix: 'Be precise: Java does not support multiple inheritance of classes (state and implementation), but supports multiple inheritance of type via interfaces, and of behaviour via default methods with clear resolution rules.' },
  ],
  realTimeUsage: [
    'Spring Data JPA: interface EmployeeRepository extends JpaRepository<Employee, Long>, and JpaRepository itself extends ListCrudRepository, ListPagingAndSortingRepository and QueryByExampleExecutor (multiple inheritance through interfaces).',
    'Java Collections: ArrayList extends AbstractList (multilevel: AbstractList extends AbstractCollection) and implements List, RandomAccess, Cloneable, Serializable (hybrid).',
    'Hierarchical exceptions: ResourceNotFoundException, ValidationException and DuplicateEmailException all extend a common ApplicationException, so a single @ExceptionHandler(ApplicationException.class) can handle them together.',
    'JPA entity hierarchies: Payment as a parent with CardPayment and UpiPayment children, mapped with @Inheritance(strategy = InheritanceType.JOINED) or SINGLE_TABLE.',
    'Spring beans often implement several callback interfaces at once, for example a class that implements InitializingBean and DisposableBean, or a controller advice that implements ResponseBodyAdvice.',
  ],
  interview: [
    {
      q: 'What types of inheritance does Java support?',
      a: 'With classes: single, multilevel and hierarchical. Multiple inheritance of classes is not supported. Multiple inheritance of type is supported through interfaces: a class can implement many interfaces, and an interface can extend many interfaces. Hybrid inheritance is possible when the multiple part is done with interfaces, for example class Duck extends Animal implements Flyable, Swimmable.',
      followUps: ['Is there a limit to the depth of multilevel inheritance?', 'Can an interface extend a class?'],
    },
    {
      q: 'Why does Java not support multiple inheritance with classes?',
      a: 'Because of the diamond problem. If B and C both extend A and override the same method, a class D extending both would not know which version to use, and it would inherit two copies of A\'s state. To keep the language simple and avoid this ambiguity (C++ needs virtual inheritance and explicit qualification for it), Java allows only one superclass. Interfaces, which have no instance state, are used for the multiple case.',
      followUps: ['Default methods in interfaces bring back part of the diamond problem; how does Java handle it?', 'How is the diamond problem solved in C++?'],
    },
    {
      q: 'A class implements two interfaces that have the same default method. What happens?',
      a: 'If the interfaces are unrelated, the class does not compile until it overrides the method. Inside the override it can call one or both versions with InterfaceName.super.method(). If one interface extends the other, the more specific (child) interface\'s default wins. And if the class (or its superclass) already has the method, the class version always wins over interface defaults.',
      followUps: ['What if one interface method is abstract and the other is default?', 'What if the conflicting methods are static in the interfaces?'],
    },
    {
      q: 'What is hybrid inheritance and how do you achieve it in Java?',
      a: 'Hybrid inheritance is a combination of two or more types, for example hierarchical plus multiple. Java supports it only when the multiple part uses interfaces: a class extends one class and implements several interfaces. ArrayList is a real example: it extends AbstractList and implements List, RandomAccess, Cloneable and Serializable.',
      followUps: ['Draw the hierarchy of ArrayList.', 'How do sealed interfaces (Java 17) change hierarchy design?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'class C extends B, and class B extends A. What type of inheritance is this?',
      options: ['Single', 'Multiple', 'Multilevel', 'Hierarchical'], answer: 2,
      explanation: 'A chain of parent-child-grandchild is multilevel inheritance.',
      whyWrong: ['Single has only one level (B extends A).', 'Multiple means one class with two parents.', '', 'Hierarchical means several children of one parent.'],
    },
    {
      difficulty: 'BASIC', question: 'class Car extends Vehicle and class Bike extends Vehicle. What type of inheritance is this?',
      options: ['Hierarchical', 'Multilevel', 'Single', 'Hybrid'], answer: 0,
      explanation: 'One parent with multiple children is hierarchical inheritance.',
      whyWrong: ['', 'There is no chain; Car and Bike are siblings.', 'Each pair alone is single, but together they form a hierarchy.', 'Hybrid mixes types, usually with interfaces.'],
    },
    {
      difficulty: 'BASIC', question: 'Does Java support multiple inheritance with classes?',
      options: ['Yes, with a comma after extends', 'No, but a class can implement multiple interfaces', 'Only if the classes are abstract', 'Only since Java 8'], answer: 1,
      explanation: 'A class can extend only one class. Multiple inheritance of type is achieved with interfaces.',
      whyWrong: ['extends A, B is a compile error.', '', 'Abstract classes follow the same one-parent rule.', 'Java 8 added default methods to interfaces, not multiple class inheritance.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class A { }
class B { }
class C extends A, B { }`,
      options: ['It compiles fine', 'C inherits only from A', 'Runtime error when C is used', 'Compilation error'], answer: 3,
      explanation: 'Only one class name is allowed after extends. javac reports a syntax error ("\'{\' expected").',
      whyWrong: ['The grammar forbids two classes after extends.', 'The compiler does not silently ignore B.', 'It never gets to runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `interface A { default void hi() { System.out.println("A"); } }
interface B { default void hi() { System.out.println("B"); } }
class C implements A, B { }`,
      options: ['new C().hi() prints A', 'new C().hi() prints B', 'Compilation error: C inherits unrelated defaults for hi() from A and B', 'Runtime exception: ambiguous method'], answer: 2,
      explanation: 'Two unrelated interfaces provide the same default method, so C must override hi(). Without it, the class does not compile.',
      whyWrong: ['Java does not pick the first interface.', 'Java does not pick the last interface.', '', 'The conflict is detected at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `interface A { default String hi() { return "A"; } }
interface B { default String hi() { return "B"; } }
class C implements A, B {
    public String hi() { return B.super.hi() + A.super.hi(); }
}
System.out.println(new C().hi());`,
      options: ['BA', 'AB', 'A', 'Compilation error'], answer: 0,
      explanation: 'C overrides hi() and explicitly calls B\'s default first, then A\'s: "B" + "A".',
      whyWrong: ['', 'The order in the return statement is B first.', 'Both defaults are called.', 'InterfaceName.super.method() is valid syntax in an implementing class.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `interface Greeter { default String greet() { return "Interface"; } }
class Base { public String greet() { return "Class"; } }
class Child extends Base implements Greeter { }

System.out.println(new Child().greet());`,
      options: ['Interface', 'Compilation error', 'ClassInterface', 'Class'], answer: 3,
      explanation: 'Rule 1, "class wins": a method inherited from the superclass always takes priority over an interface default method.',
      whyWrong: ['Interface defaults lose to class methods.', 'There is no conflict, because the class rule resolves it.', 'Only one method is called.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `interface A { default String who() { return "A"; } }
interface B extends A { default String who() { return "B"; } }
class C implements A, B { }

System.out.println(new C().who());`,
      options: ['A', 'B', 'Compilation error', 'AB'], answer: 1,
      explanation: 'Rule 2, "more specific interface wins": B extends A and overrides who(), so B\'s default is used. There is no conflict.',
      whyWrong: ['A\'s version is overridden by the more specific B.', '', 'There is no ambiguity because B is a subtype of A.', 'Only one method runs.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the main reason Java does not allow a class to extend two classes?',
      options: ['To avoid the diamond problem: ambiguity about which inherited implementation and which copy of state to use', 'Because the JVM cannot store two parent references', 'Because it would make programs slower', 'Because Object would be inherited twice and that uses too much memory'], answer: 0,
      explanation: 'The designers chose simplicity: with one superclass there is never any doubt which implementation or fields are inherited. Interfaces cover the multiple-type need.',
      whyWrong: ['', 'It is a language design decision, not a JVM storage limit.', 'Performance was not the reason.', 'Memory is not the issue; ambiguity is.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Spring Data\'s JpaRepository extends ListCrudRepository, ListPagingAndSortingRepository and QueryByExampleExecutor. What does this show?',
      options: ['Multilevel inheritance of classes', 'Spring uses a special compiler that allows multiple class inheritance', 'Multiple inheritance of type through interfaces (an interface can extend several interfaces)', 'Hierarchical inheritance of abstract classes'], answer: 2,
      explanation: 'Interfaces can extend more than one interface. Your repository interface gets the methods of all of them, and Spring generates the implementation at runtime.',
      whyWrong: ['These are interfaces, not classes, and it is several parents at once, not a chain.', 'It is plain Java; no special compiler is involved.', '', 'There are no abstract classes in that declaration.'],
    },
  ],
  keyDefinitions: [
    { term: 'Single inheritance', meaning: 'One class extends one class.' },
    { term: 'Multilevel inheritance', meaning: 'A chain: C extends B, B extends A.' },
    { term: 'Hierarchical inheritance', meaning: 'Several classes extend the same parent.' },
    { term: 'Multiple inheritance', meaning: 'One type with more than one direct parent; only allowed with interfaces in Java.' },
    { term: 'Hybrid inheritance', meaning: 'A combination of types; in Java the multiple part must use interfaces.' },
    { term: 'Diamond problem', meaning: 'Ambiguity when a class inherits the same member through two paths.' },
  ],
  importantNotes: [
    'A class: one extends, many implements. An interface: can extend many interfaces.',
    'extends must come before implements.',
    'Default method conflict rules: class wins, then more specific interface wins, otherwise you must override.',
    'Use InterfaceName.super.method() to call a specific interface default.',
    'Every hierarchy ends at java.lang.Object.',
  ],
  quickRevision: [
    'Supported with classes: single, multilevel, hierarchical.',
    'Not with classes: multiple (diamond problem).',
    'Multiple via interfaces: class X implements A, B.',
    'Hybrid: class Duck extends Animal implements Flyable, Swimmable.',
    'Spring Data repositories and ArrayList are real examples of multiple interface inheritance.',
  ],
}
