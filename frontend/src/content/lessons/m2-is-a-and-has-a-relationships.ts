import type { Lesson } from '../types'

export const isAAndHasARelationships: Lesson = {
  slug: 'm2-is-a-and-has-a-relationships',
  readMinutes: 18,
  kidExplanation:
    'Play a sentence game. "A dog IS AN animal" sounds right. "A car IS A vehicle" sounds right. Those are IS-A. Now try "A car HAS AN engine" and "A school HAS teachers". Those are HAS-A. But "A car IS AN engine" sounds silly, right? In Java we use the same game to decide how classes connect. If "is a" sounds right, one class becomes a kind of the other (inheritance). If "has a" sounds right, one class keeps the other inside it as a field.',
  simplerExplanation:
    'IS-A is about what something IS: a mango is a fruit, so it can do everything a fruit can. HAS-A is about what something OWNS or USES: a lunchbox has a mango inside it. Another example: a smartphone IS A phone (it can make calls like any phone), and a smartphone HAS A camera (the camera is a separate part inside it). In code, IS-A uses the word extends (or implements), and HAS-A is just a variable that points to another object.',
  definition:
    'An IS-A relationship is inheritance: a subclass is a specialised kind of its superclass or interface (class Car extends Vehicle, class ArrayList implements List), so a subclass object can be used wherever the parent type is expected. A HAS-A relationship is association: a class holds a reference to another object as a field and uses it. HAS-A comes in two strengths: aggregation (weak, independent parts) and composition (strong, owned parts).',
  why: [
    'Choosing the right relationship is the most common OOP design decision, and wrong choices create rigid, buggy class hierarchies.',
    'IS-A gives polymorphism: one Vehicle[] array or List<Vehicle> can hold Cars and Bicycles and call the right overridden method on each.',
    'HAS-A gives flexible reuse: a class combines small objects and can even swap them at runtime.',
    'Java allows only ONE superclass (single class inheritance), but any number of HAS-A fields and implemented interfaces, so HAS-A is often the only way to combine behaviours.',
    'Interviewers routinely ask "IS-A vs HAS-A", "inheritance vs composition" and "aggregation vs composition" together.',
  ],
  realWorld: {
    title: 'A company org chart vs an office inventory',
    text: 'In a company, a Manager IS AN Employee: she has an employee id, gets a salary and follows company rules, plus she approves leave. That is IS-A. The same company HAS departments, and each employee HAS a laptop issued to her. If she leaves, the laptop is given to someone else (aggregation). Her employee ID card, printed only for her, is destroyed when she leaves (composition). One office, both kinds of relationship.',
  },
  internal: [
    'IS-A is checked by the compiler: Vehicle v = new Car("Swift"); compiles because Car extends Vehicle (upcasting is automatic). Car c = new Vehicle(...) does not compile.',
    'A subclass object contains all the parent\'s fields in the same heap object. A Car object physically includes the "name" field declared in Vehicle; there is no separate Vehicle object.',
    'Calls to overridden methods are resolved at runtime by the object\'s actual class (dynamic dispatch). That is why v.describe() calling wheels() gives 4 for a Car and 2 for a Bicycle.',
    'instanceof tests IS-A at runtime: car instanceof Vehicle is true; a Bicycle instanceof Car is false. Downcasting (Car) v is allowed by the compiler but throws ClassCastException at runtime if the object is not really a Car.',
    'HAS-A is just a field holding a reference to a separate heap object. The Car object stores only the address of its Engine; Engine is its own object with its own class.',
    'HAS-A behaviour is reused by delegation: car.start() calls engine.start(). With IS-A the behaviour is reused by inheritance: Car gets describe() from Vehicle without writing it.',
  ],
  syntax: {
    code: `// IS-A: inheritance
class Vehicle { }
class Car extends Vehicle { }          // Car IS-A Vehicle
class ArrayList<E> implements List<E> { }  // ArrayList IS-A List

// HAS-A: a field referring to another object
class Car extends Vehicle {
    private final Engine engine = new Engine();  // composition
    private Driver driver;                       // aggregation
}`,
    note: 'IS-A → extends / implements. HAS-A → instance field. Say the sentence out loud before you code it.',
  },
  example: {
    title: 'Car IS-A Vehicle and HAS-A Engine',
    code: `abstract class Vehicle {
    protected final String name;
    Vehicle(String name) { this.name = name; }
    abstract int wheels();
    void describe() { System.out.println(name + " has " + wheels() + " wheels"); }
}

class Engine {
    void start() { System.out.println("Engine started"); }
}

class Car extends Vehicle {
    private final Engine engine = new Engine();
    Car(String name) { super(name); }
    @Override int wheels() { return 4; }
    void start() {
        engine.start();
        System.out.println(name + " is moving");
    }
}

class Bicycle extends Vehicle {
    Bicycle(String name) { super(name); }
    @Override int wheels() { return 2; }
}

public class RelationshipDemo {
    public static void main(String[] args) {
        Vehicle[] garage = { new Car("Swift"), new Bicycle("Hero") };
        for (Vehicle v : garage) {
            v.describe();
        }
        Car car = (Car) garage[0];
        car.start();
        System.out.println(car instanceof Vehicle);
        System.out.println(garage[1] instanceof Car);
    }
}`,
    output: `Swift has 4 wheels
Hero has 2 wheels
Engine started
Swift is moving
true
false`,
    lineByLine: [
      { lines: '1-6', text: 'Vehicle is the abstract parent. Every vehicle has a name and can describe itself, but each kind decides its own number of wheels.' },
      { lines: '8-10', text: 'Engine is a separate class. It is not a Vehicle; it will be a part of Car.' },
      { lines: '12', text: 'Car extends Vehicle: Car IS-A Vehicle and inherits name and describe().' },
      { lines: '13', text: 'Car HAS-A Engine. Created inside the Car and kept private, so this HAS-A is composition.' },
      { lines: '14', text: 'super(name) passes the name up to Vehicle\'s constructor.' },
      { lines: '15', text: 'Car overrides wheels() to return 4.' },
      { lines: '16-19', text: 'start() delegates to the Engine, then uses the inherited name field.' },
      { lines: '22-25', text: 'Bicycle IS-A Vehicle too, but has no Engine. Not every vehicle needs every part, which is why Engine is not put in Vehicle.' },
      { lines: '29', text: 'An array of the parent type holds both kinds of objects (upcasting is automatic).' },
      { lines: '30-32', text: 'describe() is inherited; inside it, wheels() is dispatched to the real object\'s class (polymorphism).' },
      { lines: '33', text: 'Downcast back to Car so that we can call Car-only methods like start(). Safe here because garage[0] really is a Car.' },
      { lines: '34', text: 'Prints the Engine message (HAS-A, via delegation) and the moving message.' },
      { lines: '35-36', text: 'instanceof checks IS-A at runtime: a Car is a Vehicle (true); a Bicycle is not a Car (false).' },
    ],
  },
  execution: [
    'Line 29 creates a Car: Vehicle\'s constructor sets name = "Swift", the field initialiser creates the Engine, and the Car is stored in garage[0]. Then a Bicycle "Hero" is stored in garage[1].',
    'Loop, first element: v.describe() runs Vehicle\'s describe(); wheels() is dispatched to Car → "Swift has 4 wheels".',
    'Second element: same describe(), wheels() dispatched to Bicycle → "Hero has 2 wheels".',
    '(Car) garage[0] checks at runtime that the object is a Car (it is) and gives a Car-typed reference.',
    'car.start() calls engine.start() → "Engine started", then prints "Swift is moving".',
    'car instanceof Vehicle → true. garage[1] instanceof Car → false, because a Bicycle is a Vehicle but not a Car.',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'UML-style view: IS-A vs HAS-A, and the three HAS-A strengths',
    ascii: `                 ┌──────────────┐
                 │  «abstract»  │
                 │   Vehicle    │
                 └──────────────┘
                     △      △          △ hollow triangle = IS-A (extends)
          ┌──────────┘      └─────────┐
   ┌──────────────┐            ┌──────────────┐
   │     Car      │            │   Bicycle    │
   └──────────────┘            └──────────────┘
      ◆        ◇                 ◆ filled diamond  = composition
      │        │                 ◇ hollow diamond  = aggregation
   ┌──────┐ ┌────────┐           ── plain line     = association
   │Engine│ │ Driver │
   └──────┘ └────────┘

  RELATIONSHIP FAMILY
  ┌─────────────────────────────────────────────────────┐
  │ ASSOCIATION  "knows / uses"   Customer ── Order      │
  │  ┌───────────────────────────────────────────────┐   │
  │  │ AGGREGATION  weak HAS-A    Department ◇─ Teacher│  │
  │  │  ┌─────────────────────────────────────────┐  │   │
  │  │  │ COMPOSITION  strong HAS-A  House ◆─ Room │  │   │
  │  │  └─────────────────────────────────────────┘  │   │
  │  └───────────────────────────────────────────────┘   │
  └─────────────────────────────────────────────────────┘
  IS-A (inheritance) is a separate kind: Car ─▷ Vehicle`,
  },
  mistakes: [
    { mistake: 'Using inheritance only to reuse code: class Car extends Engine.', fix: 'Say it aloud: "A car IS AN engine" is false. Use HAS-A: give Car an Engine field and delegate.' },
    { mistake: 'Putting a part in the parent that not all children need (Engine inside Vehicle, then Bicycle inherits an engine).', fix: 'Keep the parent to what EVERY child truly is/has. Add parts only to the classes that need them.' },
    { mistake: 'Modelling changing roles with inheritance (class Manager extends Employee, then a promotion needs a new object).', fix: 'If the role can change at runtime, model it as HAS-A: Employee has a Role field that can be replaced.' },
    { mistake: 'Breaking the parent\'s promises in a subclass (Square extends Rectangle and changes both sides in setWidth).', fix: 'IS-A must pass the Liskov Substitution test: a child must work everywhere the parent works. Otherwise use composition or a common interface.' },
    { mistake: 'Downcasting without checking: Car c = (Car) someVehicle;', fix: 'Use pattern matching: if (v instanceof Car c) { c.start(); } to avoid ClassCastException.' },
  ],
  realTimeUsage: [
    'IS-A in Spring/JPA: interface EmployeeRepository extends JpaRepository<Employee, Long> (the repository IS-A JpaRepository and inherits save, findById, findAll).',
    'IS-A in entities: an abstract @MappedSuperclass BaseEntity with id, createdAt and updatedAt, extended by every entity; or @Inheritance(strategy = InheritanceType.SINGLE_TABLE) for Payment → CardPayment / UpiPayment.',
    'IS-A for exceptions: class ResourceNotFoundException extends RuntimeException so it can be thrown and handled by @ControllerAdvice like any RuntimeException.',
    'HAS-A via dependency injection: @Service class OrderService { private final OrderRepository repo; private final PaymentClient client; OrderService(OrderRepository repo, PaymentClient client) {...} } (constructor-injected dependencies are aggregation).',
    'HAS-A in JPA: @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true) for owned children (composition), plain @ManyToOne / @ManyToMany for independent entities (association/aggregation).',
  ],
  interview: [
    {
      q: 'What is the difference between IS-A and HAS-A relationships?',
      a: 'IS-A is inheritance: a subclass is a kind of its parent (Car extends Vehicle; ArrayList implements List). It is fixed at compile time and enables polymorphism. HAS-A is association: a class holds a reference to another object (Car has an Engine) and reuses its behaviour through delegation. HAS-A can be aggregation (independent parts) or composition (owned parts).',
      followUps: ['How do you implement each in Java?', 'Which one gives polymorphism?'],
    },
    {
      q: 'Inheritance vs composition: how do you choose?',
      a: 'Use inheritance only when the child truly IS-A parent, can replace the parent everywhere (Liskov Substitution Principle), and the relationship will not change at runtime. Use composition for code reuse, when behaviour must be swapped at runtime, when you need features from several classes (Java allows only one superclass), or when you do not control the parent class. When unsure, favour composition.',
      followUps: ['What is the fragile base class problem?', 'Why is java.util.Stack extends Vector considered a design mistake?'],
    },
    {
      q: 'Summarise association, aggregation and composition in one answer.',
      a: 'All three are HAS-A style links between objects. Association is the general "knows/uses" link with independent lifecycles (Customer–Order). Aggregation is a weak whole–part link: parts are created outside, can be shared and survive the whole (Department–Teacher, hollow diamond). Composition is a strong whole–part link: the whole creates and owns the parts, they are not shared and die with it (House–Room, filled diamond). Composition ⊂ aggregation ⊂ association. IS-A (inheritance) is a different kind of relationship altogether.',
      followUps: ['Map each to JPA annotations.', 'Classify Car–Engine, Car–Driver and Car–Vehicle.'],
    },
    {
      q: 'An Employee can be promoted from Developer to Manager. How would you model the role?',
      a: 'With HAS-A, not IS-A. If Manager extends Employee, a promotion would require creating a new object and copying data, and an employee could not hold two roles. Instead, Employee has a Role field (an interface or enum with behaviour). Promoting is just employee.setRole(new ManagerRole()). This is the strategy/state idea and a classic case of composition over inheritance.',
      followUps: ['Which design patterns use composition?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How is an IS-A relationship implemented in Java?',
      options: ['Using extends or implements', 'Using an instance variable', 'Using the import statement', 'Using the new keyword inside a constructor'], answer: 0,
      explanation: 'IS-A is inheritance: extends for classes, implements for interfaces.',
      whyWrong: ['', 'A field creates HAS-A.', 'import only lets you use short class names.', 'Creating a part with new is HAS-A (composition).'],
    },
    {
      difficulty: 'BASIC', question: 'How is a HAS-A relationship implemented in Java?',
      options: ['Using extends', 'Using the super keyword', 'Using an instance variable that refers to another object', 'Using the static keyword'], answer: 2,
      explanation: 'HAS-A means one object holds a reference to another as a field.',
      whyWrong: ['extends gives IS-A.', 'super calls parent members (IS-A).', '', 'static is about class-level members, not relationships.'],
    },
    {
      difficulty: 'BASIC', question: 'Which statement is a correct IS-A relationship?',
      options: ['A Car is an Engine', 'A Room is a House', 'A Student is a School', 'A Dog is an Animal'], answer: 3,
      explanation: 'A Dog is a kind of Animal. The others are HAS-A (or no relationship).',
      whyWrong: ['A Car HAS an Engine.', 'A House HAS Rooms.', 'A School HAS Students.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Animal { String sound() { return "..."; } }
class Dog extends Animal {
    @Override String sound() { return "Woof"; }
}
// in main:
Animal a = new Dog();
System.out.println(a instanceof Dog);
System.out.println(a.sound());
Animal b = new Animal();
System.out.println(b instanceof Dog);`,
      options: ['false / ... / false', 'true / Woof / false', 'true / ... / true', 'Compilation error'], answer: 1,
      explanation: 'a refers to a Dog object, so instanceof Dog is true and the overridden sound() runs. b is a plain Animal, which is not a Dog.',
      whyWrong: ['instanceof checks the real object (a Dog), not the variable type.', '', 'Overriding picks Dog\'s sound(), and a plain Animal is not a Dog.', 'Upcasting and instanceof here are valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class Animal { }
class Dog extends Animal { }
// in main:
Dog d = new Animal();`,
      options: ['Works; d refers to an Animal', 'ClassCastException at runtime', 'Compilation error: incompatible types', 'd becomes null'], answer: 2,
      explanation: 'Every Dog is an Animal, but not every Animal is a Dog. Assigning a parent object to a child variable is rejected by the compiler.',
      whyWrong: ['IS-A goes only one way: child → parent.', 'There is no cast, so the compiler catches it first.', '', 'Java never silently assigns null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'java.util.Stack extends Vector. Why is this often called a misuse of IS-A?',
      options: ['Stack inherits methods like add(int, E) and get(int), so code can insert or read in the middle and break LIFO', 'Vector is final, so it cannot be extended', 'Stack cannot store objects', 'Inheritance is not allowed in java.util'], answer: 0,
      explanation: 'A stack is not really "a kind of" resizable list; inheriting Vector\'s API exposes operations a stack should not allow. Composition (a stack that HAS a list) would hide them. ArrayDeque is the recommended stack today.',
      whyWrong: ['', 'Vector is not final.', 'Stack stores objects fine.', 'java.util uses inheritance in many places.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Square extends Rectangle, and Square.setWidth() also changes the height. Code written for Rectangle now gives wrong areas when given a Square. Which principle is violated?',
      options: ['Single Responsibility Principle', 'Open/Closed Principle', 'Interface Segregation Principle', 'Liskov Substitution Principle'], answer: 3,
      explanation: 'LSP says a subclass must be usable wherever its parent is expected without breaking behaviour. A failing substitution means the IS-A is not real for this design.',
      whyWrong: ['SRP is about one reason to change per class.', 'OCP is about extending without modifying code.', 'ISP is about small, focused interfaces.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about Java is correct?',
      options: ['A class can extend several classes but hold only one HAS-A field', 'A class can extend only one class, but can implement many interfaces and hold any number of HAS-A references', 'A class can extend only one class and implement only one interface', 'HAS-A is only possible between classes in the same package'], answer: 1,
      explanation: 'Single class inheritance plus multiple interfaces; HAS-A fields are unlimited. That is one reason composition is more flexible.',
      whyWrong: ['It is the reverse: one superclass, many fields.', '', 'A class can implement many interfaces.', 'Packages do not limit HAS-A, only access modifiers matter.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An Employee can be promoted from Developer to Manager at runtime. What is the best design?',
      options: ['class Manager extends Developer', 'Create a new Manager object and copy fields on promotion', 'Employee HAS-A Role field that can be replaced (composition)', 'Make Employee abstract with a subclass for every role combination'], answer: 2,
      explanation: 'Roles that change at runtime are best modelled as a replaceable part. Inheritance is fixed when the object is created.',
      whyWrong: ['A manager is not a kind of developer, and the type cannot change later.', 'Copying loses identity and is error-prone.', '', 'This leads to a class explosion.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Classify the relationships: Car–Vehicle, Car–Engine (engine built inside the car), Car–Driver.',
      options: ['HAS-A, IS-A, IS-A', 'IS-A, composition, aggregation', 'IS-A, aggregation, composition', 'Composition, IS-A, association'], answer: 1,
      explanation: 'A Car is a Vehicle (IS-A). The Engine created and owned by the Car is composition. The Driver exists independently and is only linked to the Car, so it is aggregation (a weak HAS-A).',
      whyWrong: ['A Car IS a Vehicle; it does not have one.', '', 'Engine and Driver are swapped: the Engine is owned, the Driver is not.', 'Car–Vehicle is inheritance, not composition.'],
    },
  ],
  keyDefinitions: [
    { term: 'IS-A', meaning: 'Inheritance: a subclass is a kind of its superclass/interface (extends / implements).' },
    { term: 'HAS-A', meaning: 'A class holds a reference to another object as a field (association, aggregation or composition).' },
    { term: 'Delegation', meaning: 'Reusing behaviour by calling a method on a HAS-A part.' },
    { term: 'Liskov Substitution Principle', meaning: 'A subclass must be usable wherever its parent is expected without breaking correctness.' },
    { term: 'Upcasting / downcasting', meaning: 'Child → parent reference (automatic); parent → child reference (explicit cast, checked at runtime).' },
  ],
  importantNotes: [
    'Say it aloud: "X is a Y" → extends; "X has a Y" → field.',
    'IS-A is fixed at compile time; HAS-A parts can be swapped at runtime.',
    'Java: one superclass, many interfaces, unlimited HAS-A fields.',
    'Composition ⊂ aggregation ⊂ association; IS-A is a separate kind of relationship.',
    'When in doubt, favour composition over inheritance.',
  ],
  quickRevision: [
    'IS-A = inheritance = hollow triangle △ in UML.',
    'HAS-A = association (line), aggregation (◇), composition (◆).',
    'Car IS-A Vehicle, HAS-A Engine (composition), HAS-A Driver (aggregation).',
    'Pattern matching: if (v instanceof Car c) { ... } for safe downcasts.',
  ],
}
