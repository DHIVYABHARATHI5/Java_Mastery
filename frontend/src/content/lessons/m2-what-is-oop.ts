import type { Lesson } from '../types'

export const whatIsOop: Lesson = {
  slug: 'm2-what-is-oop',
  readMinutes: 18,
  kidExplanation:
    'Think about your toy box. Every toy is a "thing" with its own details (a red car, a blue ball) and things it can do (the car can roll, the ball can bounce). Object-Oriented Programming means we build programs out of "things" like these. Each thing keeps its own details safely inside it, and we just ask it to do its job: "Car, roll!" We do not need to know how the wheels work inside.',
  simplerExplanation:
    'Imagine a school. Instead of one giant notebook where everything about everyone is written in a mess, every student has their own file with their name, marks and a list of what they can do. When you want something, you ask that student directly. That is OOP: small, tidy "objects" that each look after their own information. Another example: a TV remote. You press "Volume Up" and the volume goes up. You do not care about the circuits inside. The remote is an object: it hides the complicated parts and gives you simple buttons.',
  definition:
    'Object-Oriented Programming (OOP) is a way of designing programs around objects: units that bundle data (fields) and behaviour (methods) together. Objects are created from classes (blueprints). OOP rests on four pillars: Encapsulation (hide data behind methods), Inheritance (reuse a parent class), Polymorphism (one interface, many implementations) and Abstraction (show what an object does, hide how it does it).',
  why: [
    'Real systems are made of things: customers, orders, payments, products. OOP lets the code mirror that, so it is easier to understand and discuss with business people.',
    'Encapsulation protects data: a BankAccount balance can only change through deposit() and withdraw(), which can check the rules.',
    'Inheritance and composition let you reuse code instead of copy-pasting it.',
    'Polymorphism lets you add a new type (a new payment method, a new shape) without changing the code that uses the old ones.',
    'Large teams can work on separate classes with clear boundaries. Almost every Java framework (Spring, Hibernate, JUnit) is designed around OOP, and OOP questions appear in nearly every Java interview.',
  ],
  realWorld: {
    title: 'A car showroom',
    text: 'The car company has one design drawing (the class) and builds thousands of cars from it (objects). Each car has its own colour and mileage (data) and can start, brake and turn (behaviour). You drive using the steering wheel and pedals without knowing how the engine works (abstraction and encapsulation). An electric car is still a car, built on the same base design with extra features (inheritance). Pressing "start" works differently in a petrol car and an electric car, but the driver presses the same button (polymorphism).',
  },
  internal: [
    'Before OOP, procedural languages such as C organised code as functions that worked on shared data. As programs grew, any function could change any data, which caused bugs that were hard to trace.',
    'In Java every piece of code (except a few declarations) lives inside a class. A class is compiled into a .class file; the JVM loads it into the method area (Metaspace) the first time it is used.',
    'Each object created with new is stored on the Heap. It holds its own copy of the instance fields and a hidden pointer to its class metadata, which is how the JVM knows which methods it can run.',
    'Encapsulation is enforced by the compiler through access modifiers: private, default (package), protected and public.',
    'Polymorphism at runtime uses dynamic dispatch: when you call s.area() on a Shape reference, the JVM checks the real object type at runtime (Circle or Rectangle) and runs that class\'s version. HotSpot implements this efficiently with virtual method tables and inlining.',
    'Java is often called "not 100% object-oriented" because it has 8 primitive types (int, double, boolean...) that are not objects, and static members that belong to the class rather than an object. Wrapper classes (Integer, Double) and autoboxing bridge the gap.',
  ],
  syntax: {
    code: `// Abstraction: say WHAT, not HOW
abstract class Shape {
    private final String name;   // Encapsulation: hidden data
    Shape(String name) { this.name = name; }
    String getName() { return name; }
    abstract double area();      // each subclass decides HOW
}

// Inheritance: Circle IS-A Shape
class Circle extends Shape {
    Circle() { super("Circle"); }
    @Override double area() { return 3.14; }
}

// Polymorphism: parent reference, child object
Shape s = new Circle();
s.area();   // runs Circle's area() at runtime`,
    note: 'The four pillars usually work together. abstract/interface → abstraction, private + methods → encapsulation, extends/implements → inheritance, overriding → runtime polymorphism.',
  },
  example: {
    title: 'All four pillars in one small program',
    code: `abstract class Shape {
    private final String name;

    Shape(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }

    abstract double area();
}

class Circle extends Shape {
    private final double radius;

    Circle(double radius) {
        super("Circle");
        this.radius = radius;
    }

    @Override
    double area() {
        return Math.PI * radius * radius;
    }
}

class Rectangle extends Shape {
    private final double width, height;

    Rectangle(double width, double height) {
        super("Rectangle");
        this.width = width;
        this.height = height;
    }

    @Override
    double area() {
        return width * height;
    }
}

public class OopDemo {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2), new Rectangle(3, 4) };
        for (Shape s : shapes) {
            System.out.printf("%s area = %.2f%n", s.getName(), s.area());
        }
    }
}`,
    output: `Circle area = 12.57
Rectangle area = 12.00`,
    lineByLine: [
      { lines: '1', text: 'Abstraction: Shape is abstract, so nobody can create a plain "Shape". It only describes what every shape must offer.' },
      { lines: '2', text: 'Encapsulation: name is private and final. Code outside Shape cannot read or change it directly.' },
      { lines: '4-6', text: 'Constructor that stores the name. Subclasses must call it with super(...).' },
      { lines: '8-10', text: 'A public way (getter) to read the hidden name. Read-only access: there is no setter.' },
      { lines: '12', text: 'Abstract method: no body. Every concrete subclass is forced to provide its own area().' },
      { lines: '15', text: 'Inheritance: Circle extends Shape, so a Circle IS-A Shape and gets getName() for free.' },
      { lines: '16', text: 'Circle\'s own private data: the radius.' },
      { lines: '18-21', text: 'super("Circle") runs the Shape constructor first, then the radius is stored.' },
      { lines: '23-26', text: '@Override tells the compiler we are replacing the abstract area(). Circle area = PI x r x r.' },
      { lines: '29-42', text: 'Rectangle is a second subclass with different data (width, height) and a different area() formula.' },
      { lines: '46', text: 'Polymorphism: an array of Shape references holding a Circle and a Rectangle.' },
      { lines: '47-49', text: 'The loop only knows "Shape". At runtime the JVM calls Circle.area() for the first object and Rectangle.area() for the second. printf formats to 2 decimal places.' },
    ],
  },
  execution: [
    'The JVM starts main() in OopDemo and loads the Shape, Circle and Rectangle classes when they are first needed.',
    'new Circle(2): memory is allocated on the heap, Circle\'s constructor calls super("Circle"), Shape stores name = "Circle", then radius = 2.0 is stored.',
    'new Rectangle(3, 4): same steps; name = "Rectangle", width = 3.0, height = 4.0.',
    'Both references are placed in the Shape[] array.',
    'Loop iteration 1: s points to the Circle. s.getName() returns "Circle" (inherited from Shape). s.area() is dispatched to Circle.area() → 12.566... → printed as 12.57.',
    'Loop iteration 2: s points to the Rectangle. s.area() is dispatched to Rectangle.area() → 12.0 → printed as 12.00.',
    'main() ends and the program exits.',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'The four pillars of OOP',
    ascii: `                 ┌──────────────────────────┐
                 │   abstract class Shape    │  ← ABSTRACTION
                 │  - name (private)         │  ← ENCAPSULATION
                 │  + getName()              │
                 │  + area()  (abstract)     │
                 └────────────┬─────────────┘
                   extends    │    extends      ← INHERITANCE
              ┌───────────────┴───────────────┐
     ┌────────▼────────┐             ┌────────▼────────┐
     │     Circle      │             │    Rectangle    │
     │ - radius        │             │ - width, height │
     │ + area() πr²    │             │ + area() w×h    │
     └─────────────────┘             └─────────────────┘

   Shape s = new Circle(2);   s.area()  → Circle's version
   Shape s = new Rectangle(); s.area()  → Rectangle's version
                                         ← POLYMORPHISM`,
  },
  mistakes: [
    { mistake: 'Thinking OOP just means "using classes". Writing one huge class with 50 static methods is still procedural code.', fix: 'Give each class one clear responsibility, keep data private, and let objects do the work through their own methods.' },
    { mistake: 'Making all fields public "to save time".', fix: 'Keep fields private and expose only the operations that make sense (deposit(), not setBalance()). This is encapsulation.' },
    { mistake: 'Using inheritance only to reuse code, e.g. class Car extends Engine.', fix: 'Use inheritance only for a real IS-A relationship. A car HAS-AN engine, so use composition: a private Engine field inside Car.' },
    { mistake: 'Mixing up abstraction and encapsulation.', fix: 'Abstraction = hide complexity, show only what is needed (abstract classes, interfaces). Encapsulation = hide data and control access (private fields + methods).' },
    { mistake: 'Writing long if/else or switch chains on a "type" field (if type == "CIRCLE" ... else if type == "RECT" ...).', fix: 'Let polymorphism handle it: each subclass overrides the method, so adding a new type does not touch existing code.' },
  ],
  realTimeUsage: [
    'Spring Boot layers are classes with clear roles: @RestController, @Service, @Repository. Each hides its internals and exposes a few public methods (encapsulation and abstraction).',
    'Spring injects dependencies by interface: a service depends on PaymentGateway, and Spring injects StripeGateway or RazorpayGateway at runtime (polymorphism).',
    'Spring Data JPA: you declare interface EmployeeRepository extends JpaRepository<Employee, Long>; Spring generates the implementation at runtime. You use the abstraction without seeing the SQL.',
    'JPA entities (@Entity class Employee) are plain objects mapped to tables; inheritance mappings (@Inheritance with SINGLE_TABLE or JOINED) map class hierarchies to tables.',
    'Exception handling uses inheritance: your ResourceNotFoundException extends RuntimeException, and a @ControllerAdvice handler can catch it by its parent type.',
  ],
  interview: [
    {
      q: 'What are the four pillars of OOP? Explain each with a Java example.',
      a: 'Encapsulation: private fields with public methods, e.g. a BankAccount with private balance and deposit()/withdraw(). Inheritance: a class reuses another with extends, e.g. SavingsAccount extends BankAccount. Polymorphism: one reference type, many behaviours, e.g. List<String> list = new ArrayList<>() or overriding area() in Circle and Rectangle. Abstraction: expose what, hide how, using abstract classes or interfaces, e.g. JDBC\'s Connection interface hides each database driver\'s details.',
      followUps: ['What is the difference between abstraction and encapsulation?', 'Which pillar does method overloading belong to?', 'Can you have encapsulation without inheritance?'],
    },
    {
      q: 'Is Java a 100% object-oriented language?',
      a: 'No. Java has eight primitive types (byte, short, int, long, float, double, char, boolean) that are not objects, and static methods and fields that belong to a class instead of an object. Everything else is an object, and wrapper classes with autoboxing let primitives be used where objects are needed (for example in collections).',
      followUps: ['Why did Java keep primitives?', 'What is autoboxing and when can it cause a NullPointerException?'],
    },
    {
      q: 'What is the difference between compile-time and runtime polymorphism?',
      a: 'Compile-time (static) polymorphism is method overloading: the compiler picks the method from the argument types. Runtime (dynamic) polymorphism is method overriding: the JVM picks the method from the actual object type when the call runs, through dynamic dispatch.',
      followUps: ['Can static methods be overridden?', 'What is method hiding?', 'Are private methods polymorphic?'],
    },
    {
      q: 'What does "favour composition over inheritance" mean?',
      a: 'Prefer building a class from other objects it holds (HAS-A) instead of extending a class (IS-A) just to reuse code. Inheritance tightly couples the child to the parent\'s implementation; a change in the parent can break every child. Composition lets you swap parts (for example, inject a different strategy) and keeps classes small. Use inheritance only when the IS-A relationship is real and stable.',
      followUps: ['Give an example from the JDK where inheritance was a bad choice (hint: Stack extends Vector).', 'How does Spring\'s dependency injection encourage composition?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is NOT one of the four pillars of OOP?',
      options: ['Encapsulation', 'Inheritance', 'Compilation', 'Polymorphism'], answer: 2,
      explanation: 'The four pillars are Encapsulation, Inheritance, Polymorphism and Abstraction. Compilation is a build step, not an OOP concept.',
      whyWrong: ['Encapsulation is a pillar: hiding data behind methods.', 'Inheritance is a pillar: reusing a parent class.', '', 'Polymorphism is a pillar: one interface, many forms.'],
    },
    {
      difficulty: 'BASIC', question: 'OOP organises a program mainly around...',
      options: ['Objects that combine data and behaviour', 'A list of functions that share global variables', 'Database tables', 'The main() method only'], answer: 0,
      explanation: 'In OOP, objects bundle their own data (fields) and the operations on that data (methods).',
      whyWrong: ['', 'That describes procedural programming.', 'Tables belong to databases; OOP is about objects in code.', 'main() is just the starting point of a program.'],
    },
    {
      difficulty: 'BASIC', question: 'A BankAccount keeps balance private and only allows changes through deposit() and withdraw(). Which pillar is this?',
      options: ['Inheritance', 'Encapsulation', 'Polymorphism', 'Overloading'], answer: 1,
      explanation: 'Hiding data and controlling access through methods is encapsulation.',
      whyWrong: ['No parent/child classes are involved.', '', 'No method is being chosen at runtime here.', 'Overloading means same method name with different parameters; not relevant.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Animal { void sound() { System.out.println("Animal sound"); } }
class Dog extends Animal {
    @Override void sound() { System.out.println("Bark"); }
}
Animal a = new Dog();
a.sound();`,
      options: ['Animal sound', 'Compilation error', 'Runtime error', 'Bark'], answer: 3,
      explanation: 'Runtime polymorphism: the reference type is Animal, but the object is a Dog, so Dog\'s overridden sound() runs.',
      whyWrong: ['The JVM uses the object type, not the reference type, for overridden methods.', 'A Dog can be stored in an Animal reference (IS-A).', 'Nothing fails at runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why is Java usually described as "not 100% object-oriented"?',
      options: ['It does not support inheritance', 'It has no classes', 'It has primitive types (and static members) that are not objects', 'It does not support interfaces'], answer: 2,
      explanation: 'int, double, boolean and the other primitives are not objects, and static members belong to the class rather than to an object.',
      whyWrong: ['Java supports inheritance with extends.', 'Java is built entirely around classes.', '', 'Java fully supports interfaces.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'You write your code against the List interface and can switch between ArrayList and LinkedList without changing the calling code. Which concept does this mainly show?',
      options: ['Abstraction', 'Encapsulation of fields', 'Constructor chaining', 'Multiple inheritance of classes'], answer: 0,
      explanation: 'The caller depends only on what a List can do, not how a particular implementation does it. That is abstraction (and it enables polymorphism).',
      whyWrong: ['', 'No private fields are being discussed.', 'Constructors are unrelated here.', 'Java does not allow multiple inheritance of classes.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class A { void show(Object o) { System.out.print("A-Obj "); } }
class B extends A {
    void show(Object o) { System.out.print("B-Obj "); }
    void show(String s) { System.out.print("B-Str "); }
}
A ref = new B();
ref.show("hi");`,
      options: ['A-Obj', 'B-Obj', 'B-Str', 'Compilation error'], answer: 1,
      explanation: 'Overload choice happens at compile time using the reference type A, which only has show(Object). At runtime that call is dispatched to B\'s override of show(Object), so "B-Obj" is printed.',
      whyWrong: ['B overrides show(Object), so the A version does not run.', '', 'show(String) is not visible through an A reference, so the compiler never selects it.', 'show(Object) accepts a String, so it compiles.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `abstract class Base {
    Base() { System.out.print("Base "); }
    abstract void run();
}
class Impl extends Base {
    Impl() { System.out.print("Impl "); }
    void run() { System.out.print("run"); }
}
new Impl().run();`,
      options: ['Compilation error: abstract classes cannot have constructors', 'Impl run', 'Base Impl run', 'Impl Base run'], answer: 2,
      explanation: 'Abstract classes can have constructors. They run when a subclass object is created: the parent constructor first, then the child, then run().',
      whyWrong: ['Abstract classes can have constructors; you just cannot call new Base() directly.', 'The Base constructor also runs via the implicit super().', '', 'The parent constructor always runs before the child body.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement best describes "favour composition over inheritance"?',
      options: ['Never use extends in Java', 'Composition is faster at runtime than inheritance', 'Put all logic in one class to avoid many objects', 'Build behaviour by holding other objects (HAS-A) rather than extending a class just to reuse code'], answer: 3,
      explanation: 'Composition keeps classes loosely coupled and lets you swap parts. Inheritance is still right for a true, stable IS-A relationship.',
      whyWrong: ['Inheritance is fine for real IS-A relationships.', 'The guideline is about design flexibility, not speed.', 'That is the opposite of good OOP design.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot app, OrderService depends on a PaymentGateway interface and Spring injects StripeGateway in production and a fake in tests. Which OOP idea makes this possible?',
      options: ['Method overloading', 'Polymorphism through programming to an interface', 'Static methods', 'Primitive types'], answer: 1,
      explanation: 'OrderService talks to the PaymentGateway abstraction; any implementation can be plugged in at runtime. This is polymorphism (with abstraction), which is what dependency injection relies on.',
      whyWrong: ['Overloading is about the same name with different parameters in one class.', '', 'Static methods cannot be swapped by injection.', 'Primitives are unrelated.'],
    },
  ],
  keyDefinitions: [
    { term: 'OOP', meaning: 'Programming style that models a program as objects combining data and behaviour.' },
    { term: 'Encapsulation', meaning: 'Hiding an object\'s data (private fields) and allowing access only through methods.' },
    { term: 'Inheritance', meaning: 'A class (child) acquiring fields and methods of another class (parent) with extends. IS-A relationship.' },
    { term: 'Polymorphism', meaning: '"Many forms": the same call behaves differently depending on the object. Overloading (compile time) and overriding (runtime).' },
    { term: 'Abstraction', meaning: 'Showing only what an object does and hiding how, using abstract classes and interfaces.' },
    { term: 'Composition', meaning: 'Building a class from other objects it holds as fields. HAS-A relationship.' },
  ],
  importantNotes: [
    'The four pillars: Encapsulation, Inheritance, Polymorphism, Abstraction (memory trick: "A PIE").',
    'Java is not 100% OOP because of primitives and static members.',
    'Java supports multiple inheritance of type through interfaces, but not of classes.',
    'Runtime polymorphism uses the object type; overload selection uses the reference type at compile time.',
    'Use inheritance for IS-A, composition for HAS-A.',
  ],
  quickRevision: [
    'Class = blueprint, Object = real instance built from it.',
    'Encapsulation → private fields + methods. Abstraction → abstract class / interface.',
    'Inheritance → extends / implements. Polymorphism → overloading + overriding.',
    'Parent reference, child object → child\'s overridden method runs.',
    'Spring DI, JPA repositories and exception hierarchies are everyday OOP in enterprise Java.',
  ],
}
