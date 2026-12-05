import type { Lesson } from '../types'

export const abstraction: Lesson = {
  slug: 'm2-abstraction',
  readMinutes: 18,
  kidExplanation:
    'When you watch TV, you press a button on the remote and the channel changes. You do not know about the wires, chips and signals inside the TV, and you do not need to. The remote shows you only a few buttons: power, volume, channel. That is abstraction: show only what is needed to USE something and hide how it WORKS inside.',
  simplerExplanation:
    'Think of a light switch. You flip it and the light turns on. You never think about the electricity travelling from the power station through cables. The switch is the "what" (turn light on); the wiring is the "how", and it stays hidden. Another example: a coffee vending machine. You press "Cappuccino" and get coffee. How it heats water, mixes milk and grinds beans is hidden behind one button. In Java, an interface or abstract class is that button panel: it lists what can be done, while the classes behind it decide how.',
  definition:
    'Abstraction is the OOP principle of exposing only the essential behaviour of something (WHAT it does) and hiding the implementation details (HOW it does it). In Java, abstraction is achieved with interfaces and abstract classes: they declare method signatures (a contract), and concrete classes provide the implementation. Code that uses the object depends only on the contract, not on the concrete class.',
  why: [
    'Reduces complexity: a developer calling notifier.send(...) does not need to know about SMTP servers or telecom APIs.',
    'Loose coupling: the calling code depends on an interface, so you can swap one implementation for another (Email → SMS → WhatsApp) without changing the caller.',
    'Easier testing: in unit tests you can pass a fake or mock implementation of the interface instead of a real payment gateway or database.',
    'Supports teamwork: one team defines the contract (interface) and other teams implement it in parallel.',
    'It is one of the four pillars of OOP (Abstraction, Encapsulation, Inheritance, Polymorphism) and a very common interview question.',
  ],
  realWorld: {
    title: 'Driving a car',
    text: 'A driver uses a steering wheel, accelerator, brake and gear lever. Whether the car has a petrol engine, a diesel engine or an electric motor, the driver uses the same controls. The controls are the abstraction (the interface); the engine type is the hidden implementation. Car companies can change the engine completely and you can still drive the new car without learning anything new.',
  },
  internal: [
    'Abstraction is a design idea, and Java supports it with two language features: interfaces (100% contract, with optional default methods) and abstract classes (partial contract plus shared code).',
    'An interface method like "void send(String to, String message);" has no body. It is implicitly public and abstract. Any concrete class that implements the interface MUST provide a body, or the compiler reports an error.',
    'You cannot create an object of an interface or abstract class with new. "new Notifier()" is a compile error, because there is no implementation to run. You can only create objects of concrete classes (or anonymous classes / lambdas that supply the implementation).',
    'A variable can have the abstract type: "Notifier n = new EmailNotifier();". The compiler checks calls against Notifier (the declared type), so only send(...) is callable through n.',
    'At runtime the JVM looks at the actual object on the heap and calls its version of send(...). This is called dynamic dispatch (runtime polymorphism). Abstraction defines the contract; polymorphism is the mechanism that picks the right implementation.',
    'Abstraction exists at many levels: a method hides its steps behind a name, a class hides its fields behind methods, an interface hides which class is used, and a library (JDBC, JPA) hides which database is used.',
    'Abstraction vs encapsulation: abstraction is about design (hide complexity, show only the contract); encapsulation is about implementation (hide data inside a class using private fields and control access with methods). Abstraction answers "what does it do?"; encapsulation answers "how is its data protected?".',
  ],
  syntax: {
    code: `// 1. Abstraction with an interface (pure contract)
interface PaymentGateway {
    boolean pay(double amount);        // WHAT, no HOW
}

class UpiGateway implements PaymentGateway {
    public boolean pay(double amount) { /* HOW */ return true; }
}

// 2. Abstraction with an abstract class (contract + shared code)
abstract class Vehicle {
    abstract void start();             // subclasses decide HOW
    void stop() { System.out.println("Stopping"); }  // shared code
}

// Caller depends only on the abstraction
PaymentGateway gateway = new UpiGateway();
gateway.pay(499.0);`,
    note: 'Program to an interface, not an implementation: declare variables, parameters and fields with the abstract type.',
  },
  example: {
    title: 'Sending notifications through an abstract Notifier',
    code: `import java.util.List;

interface Notifier {
    void send(String to, String message);
}

class EmailNotifier implements Notifier {
    @Override
    public void send(String to, String message) {
        System.out.println("[EMAIL] Connecting to SMTP server...");
        System.out.println("[EMAIL] To " + to + ": " + message);
    }
}

class SmsNotifier implements Notifier {
    @Override
    public void send(String to, String message) {
        System.out.println("[SMS] Calling telecom API...");
        System.out.println("[SMS] To " + to + ": " + message);
    }
}

public class AbstractionDemo {
    static void alertUser(List<Notifier> channels, String user, String msg) {
        for (Notifier n : channels) {
            n.send(user, msg);
        }
    }

    public static void main(String[] args) {
        List<Notifier> channels = List.of(new EmailNotifier(), new SmsNotifier());
        alertUser(channels, "Asha", "Your order has shipped");
        System.out.println("Channels used: " + channels.size());
    }
}`,
    output: `[EMAIL] Connecting to SMTP server...
[EMAIL] To Asha: Your order has shipped
[SMS] Calling telecom API...
[SMS] To Asha: Your order has shipped
Channels used: 2`,
    lineByLine: [
      { lines: '1', text: 'Imports List, used to hold several notifiers.' },
      { lines: '3-5', text: 'The abstraction: Notifier says WHAT can be done (send a message) but not HOW. The method has no body.' },
      { lines: '7', text: 'EmailNotifier is one concrete implementation of the contract.' },
      { lines: '8', text: '@Override asks the compiler to check that this method really implements a method from Notifier.' },
      { lines: '9-12', text: 'The hidden HOW for email. The method must be public because interface methods are implicitly public.' },
      { lines: '15-21', text: 'A second implementation with completely different internal steps (telecom API instead of SMTP).' },
      { lines: '24', text: 'alertUser accepts List<Notifier>. It knows nothing about email or SMS classes; it depends only on the abstraction.' },
      { lines: '25-27', text: 'For every channel, call send(...). The JVM picks the correct implementation at runtime (dynamic dispatch).' },
      { lines: '31', text: 'Creates the concrete objects. This is the only line that knows the real classes. List.of creates an unmodifiable list.' },
      { lines: '32', text: 'Calls alertUser. Adding a WhatsAppNotifier later would need NO change in alertUser.' },
      { lines: '33', text: 'Prints how many channels were used.' },
    ],
  },
  execution: [
    'The compiler checks that EmailNotifier and SmsNotifier implement every abstract method of Notifier; otherwise compilation fails.',
    'JVM starts main(). List.of(...) creates an EmailNotifier and an SmsNotifier on the heap and stores their references in an unmodifiable list.',
    'alertUser(channels, "Asha", ...) is called. Inside, the loop variable n has the static type Notifier.',
    'First iteration: n points to the EmailNotifier object. n.send(...) is dispatched to EmailNotifier.send, printing the two [EMAIL] lines.',
    'Second iteration: n points to the SmsNotifier object. The same line n.send(...) now runs SmsNotifier.send, printing the two [SMS] lines.',
    'Back in main, channels.size() is 2, so "Channels used: 2" is printed.',
  ],
  diagram: {
    title: 'Caller sees the contract; implementations stay hidden',
    ascii: `            ┌──────────────────────────┐
            │  alertUser(...)  (caller) │
            └────────────┬─────────────┘
                         │ knows ONLY this
                         ▼
            ┌──────────────────────────┐
            │   <<interface>> Notifier  │   WHAT
            │   send(to, message)       │
            └────────────┬─────────────┘
          ═══════════════╪═══════════════  hidden wall
             implements  │  implements
            ┌────────────┴─────────────┐
            ▼                          ▼
 ┌─────────────────────┐   ┌─────────────────────┐
 │ EmailNotifier       │   │ SmsNotifier         │   HOW
 │  SMTP connect, send │   │  telecom API call   │
 └─────────────────────┘   └─────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Declaring variables with the concrete type everywhere: "EmailNotifier n = new EmailNotifier();".', fix: 'Use the abstract type: "Notifier n = new EmailNotifier();". Then switching implementations changes one line.' },
    { mistake: 'Trying to create an object of the abstraction: "new Notifier()".', fix: 'Interfaces and abstract classes cannot be instantiated. Create a concrete class, an anonymous class, or (for functional interfaces) a lambda.' },
    { mistake: 'Thinking abstraction and encapsulation are the same thing.', fix: 'Abstraction hides complexity behind a contract (design level). Encapsulation hides data behind private fields and methods (implementation level). They work together but are different ideas.' },
    { mistake: 'Leaking implementation details through the interface, e.g. "void sendViaSmtp(String host, int port, ...)".', fix: 'Keep the contract about WHAT, not HOW: "void send(String to, String message)". Technology details belong in the implementation.' },
    { mistake: 'Creating an interface for every single class "just in case".', fix: 'Add an abstraction when there are (or will clearly be) multiple implementations, or when you need to mock it in tests. Unnecessary layers make code harder to read.' },
  ],
  realTimeUsage: [
    'Spring Boot services depend on interfaces such as PaymentGateway or NotificationService; Spring injects the concrete @Component (and you can switch implementations with @Profile or @Qualifier).',
    'Spring Data JPA: you write only "interface EmployeeRepository extends JpaRepository<Employee, Long>". Spring generates the implementation (a proxy) at runtime; you never see the SQL code behind save() or findById().',
    'JDBC is a classic abstraction: Connection, Statement and ResultSet are interfaces. The MySQL or PostgreSQL driver supplies the classes, so the same code works with different databases.',
    'The Collections framework: you code against List, Map and Set, and choose ArrayList, HashMap or TreeSet behind them.',
    'Unit tests with Mockito mock an interface (e.g. mock(EmployeeRepository.class)) so the service can be tested without a real database.',
  ],
  interview: [
    {
      q: 'What is abstraction in Java and how is it achieved?',
      a: 'Abstraction means exposing only the essential behaviour (what an object does) and hiding the implementation (how it does it). In Java it is achieved with interfaces and abstract classes. They declare methods without (or with partial) implementation, and concrete classes provide the details. Callers use the abstract type, so they are not affected when the implementation changes.',
      followUps: ['Can we achieve abstraction without the abstract keyword?', 'Is a private method an example of abstraction or encapsulation?', 'Can you give an example from the JDK?'],
    },
    {
      q: 'What is the difference between abstraction and encapsulation?',
      a: 'Abstraction is a design-level concept: it hides complexity and shows only a contract (interfaces, abstract classes). Encapsulation is an implementation-level concept: it binds data and methods into one class and hides the data using private fields with controlled access through methods. Abstraction focuses on WHAT the object does; encapsulation focuses on HOW its internal state is protected. A well-designed class uses both.',
      followUps: ['Give one real example where both appear together.', 'Which one is achieved with access modifiers?'],
    },
    {
      q: 'What does "program to an interface, not an implementation" mean?',
      a: 'It means declaring fields, parameters and return types using the abstract type (List, Notifier, PaymentGateway) instead of the concrete class (ArrayList, EmailNotifier). The code then depends on the contract only, so any implementation can be plugged in, which gives loose coupling and makes mocking in tests easy. Only the place that creates the object (or the Spring container) knows the concrete class.',
      followUps: ['How does Spring dependency injection help with this?', 'What happens if two beans implement the same interface?'],
    },
    {
      q: 'How does Spring Data JPA show abstraction in practice?',
      a: 'You declare an interface that extends JpaRepository<Entity, Id> and optionally add method names like findByEmail(String email). You never write the implementation. At startup Spring creates a proxy class that implements your interface and translates calls into JPA/SQL. Your service code depends only on the repository interface.',
      followUps: ['How does Spring derive a query from a method name?', 'How would you test a service that uses this repository?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does abstraction mean in OOP?',
      options: ['Showing only essential features and hiding implementation details', 'Making all fields private', 'Creating a child class from a parent class', 'Having many methods with the same name'], answer: 0,
      explanation: 'Abstraction shows WHAT an object does and hides HOW it does it.',
      whyWrong: ['', 'Private fields are encapsulation.', 'That is inheritance.', 'That is method overloading (compile-time polymorphism).'],
    },
    {
      difficulty: 'BASIC', question: 'Which two Java features are used to achieve abstraction?',
      options: ['Packages and imports', 'Constructors and static blocks', 'Interfaces and abstract classes', 'Arrays and collections'], answer: 2,
      explanation: 'Interfaces and abstract classes declare methods without (or with partial) implementation for subclasses to complete.',
      whyWrong: ['Packages organise code; they do not define contracts.', 'They initialise objects and classes.', '', 'They store data.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens when this code is compiled?',
      code: `interface Notifier { void send(String to, String message); }

Notifier n = new Notifier();`,
      options: ['It compiles and n.send() does nothing', 'Compilation error: Notifier is abstract; cannot be instantiated', 'Runtime exception: InstantiationException', 'It compiles and n is null'], answer: 1,
      explanation: 'An interface has no implementation, so it cannot be instantiated with new. The compiler rejects it.',
      whyWrong: ['There is no default empty body for an abstract method.', '', 'The error is caught at compile time, not at runtime.', 'new never produces null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `interface Shape { double area(); }
class Square implements Shape {
    public double area() { return 4 * 4; }
}

Shape s = new Square();
System.out.println(s.area());`,
      options: ['16', 'Compilation error', '0.0', '16.0'], answer: 3,
      explanation: 's has type Shape but points to a Square, so Square.area() runs. 4 * 4 is the int 16, widened to double because the return type is double, and printed as 16.0.',
      whyWrong: ['The return type is double, so println prints 16.0.', 'A Square is a Shape, so the assignment is valid.', 'The real implementation runs; nothing returns 0.0.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement best describes abstraction vs encapsulation?',
      options: ['Abstraction hides complexity behind a contract; encapsulation hides data inside a class with controlled access', 'They are two names for the same concept', 'Abstraction uses private fields; encapsulation uses interfaces', 'Encapsulation is only possible with abstract classes'], answer: 0,
      explanation: 'Abstraction is design-level (what), encapsulation is implementation-level (protecting state).',
      whyWrong: ['', 'They are related but different.', 'It is the other way round.', 'Any class with private fields is encapsulated.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the result of compiling this code?',
      code: `interface Shape { double area(); double perimeter(); }
class Circle implements Shape {
    public double area() { return 3.14; }
}`,
      options: ['Compiles; perimeter() returns 0.0 by default', 'Compiles, but throws AbstractMethodError when perimeter() is called', 'Compilation error: Circle must implement perimeter() or be declared abstract', 'Compiles only if Circle has a constructor'], answer: 2,
      explanation: 'A concrete class must implement every abstract method it inherits. Otherwise it must itself be declared abstract.',
      whyWrong: ['There are no default return values for unimplemented methods.', 'The compiler catches this before runtime.', '', 'Constructors have nothing to do with it.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `interface Greeter { String greet(String n); }

Greeter g = new Greeter() {
    public String greet(String n) { return "Hi " + n; }
};
Greeter l = n -> "Hello " + n;
System.out.println(g.greet("A") + ", " + l.greet("B"));`,
      options: ['Compilation error: cannot instantiate Greeter', 'Hi A, Hello B', 'Hello A, Hi B', 'Hi A, Hi B'], answer: 1,
      explanation: 'new Greeter() { ... } is an anonymous class that supplies the implementation, so it is allowed. The lambda is another implementation because Greeter has exactly one abstract method.',
      whyWrong: ['An anonymous class body provides the implementation, so this is legal.', '', 'Each variable keeps its own implementation.', 'l uses the lambda, which returns "Hello ..."'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line is an example of encapsulation rather than abstraction?',
      options: ['List<String> names = new ArrayList<>();', 'interface PaymentGateway { boolean pay(double amt); }', 'Connection con = DriverManager.getConnection(url);', 'private double balance; with public deposit() that validates the amount'], answer: 3,
      explanation: 'Hiding a field with private and controlling changes through a method is encapsulation. The other options hide WHICH implementation is used behind an abstract type.',
      whyWrong: ['Using the List interface type is abstraction.', 'An interface is the classic tool for abstraction.', 'Connection is a JDBC interface; the driver class is hidden.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does an OrderService in Spring Boot usually depend on a PaymentGateway interface instead of StripePaymentGateway directly?',
      options: ['Interfaces run faster than classes', 'Spring can only inject interfaces', 'It gives loose coupling: implementations can be swapped (or mocked in tests) without changing OrderService', 'Classes cannot be annotated with @Service'], answer: 2,
      explanation: 'Depending on the abstraction lets you switch to another gateway, use @Profile for different environments, and pass a mock in unit tests.',
      whyWrong: ['There is no performance benefit.', 'Spring can inject concrete classes too.', '', 'Classes are exactly what you annotate with @Service.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You declare "interface EmployeeRepository extends JpaRepository<Employee, Long> {}" and never write a class for it. How does save() work at runtime?',
      options: ['Spring Data creates a proxy implementation of the interface at startup', 'The JVM automatically implements all interfaces', 'Hibernate compiles the interface into a class during javac', 'It does not work; you must write EmployeeRepositoryImpl'], answer: 0,
      explanation: 'Spring Data JPA generates a runtime proxy (backed by SimpleJpaRepository) that implements your interface. Your code depends only on the abstraction.',
      whyWrong: ['', 'The JVM never invents implementations.', 'javac does not involve Hibernate.', 'A custom Impl class is only needed for custom logic.'],
    },
  ],
  keyDefinitions: [
    { term: 'Abstraction', meaning: 'Showing only essential behaviour (what) and hiding implementation details (how).' },
    { term: 'Contract', meaning: 'The set of method signatures an interface or abstract class promises; implementations must honour it.' },
    { term: 'Concrete class', meaning: 'A class that implements all abstract methods and can be instantiated with new.' },
    { term: 'Dynamic dispatch', meaning: 'JVM choosing the method of the actual object at runtime when called through an abstract type.' },
    { term: 'Loose coupling', meaning: 'Classes depend on abstractions, so implementations can change without affecting callers.' },
  ],
  importantNotes: [
    'Abstraction is a concept; interfaces and abstract classes are the Java tools for it.',
    'Interfaces and abstract classes cannot be instantiated with new (anonymous classes and lambdas supply an implementation).',
    'A concrete class must implement all inherited abstract methods, otherwise it must be declared abstract.',
    'Declare variables and parameters with the abstract type to keep code loosely coupled.',
    'Abstraction (hide complexity) and encapsulation (hide data) are different but used together.',
  ],
  quickRevision: [
    'Abstraction = WHAT, not HOW.',
    'Tools: interface (pure contract) and abstract class (contract + shared code).',
    'Caller → interface → hidden implementations; JVM picks the implementation at runtime.',
    'Spring: services depend on interfaces; Spring Data generates repository implementations.',
    'Abstraction vs encapsulation: design-level hiding of complexity vs implementation-level hiding of data.',
  ],
}
