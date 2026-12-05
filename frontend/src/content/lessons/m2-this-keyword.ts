import type { Lesson } from '../types'

export const thisKeyword: Lesson = {
  slug: 'm2-this-keyword',
  readMinutes: 18,
  kidExplanation:
    'Imagine a classroom where three children are all named Arjun. When one Arjun stands up and says "MY bag is blue", everyone knows he means his own bag, not the other Arjuns\' bags. In Java, "this" is the word an object uses to say "me, myself". When an object runs its code, "this" points to that very object, so it always talks about its own things.',
  simplerExplanation:
    'Think of the word "my" in English. If Priya says "my pencil", it means Priya\'s pencil. If Rahul says "my pencil", it means Rahul\'s pencil. The word is the same, but who it points to depends on who is speaking. "this" works the same way: the same code, but "this" means whichever object is running it. Another example: a hotel room key card that says "THIS room". The card works only for the room it belongs to. Every room has its own card, and "this room" means a different room for each card.',
  definition:
    '"this" is a reference variable that points to the current object: the object whose method or constructor is running right now. It is used to refer to the current object\'s fields (this.name), to call another constructor of the same class (this(...)), to pass the current object as an argument, and to return the current object from a method (return this). "this" cannot be used in a static context.',
  why: [
    'To separate fields from parameters with the same name: this.name = name; is the most common line in Java classes.',
    'To reuse constructor code with this(...) instead of copying the same assignments into every constructor (constructor chaining).',
    'To hand the current object to another object, for example registering yourself as a listener: button.addListener(this).',
    'To build fluent APIs and builders by returning this, so calls can be chained: builder.name("A").age(30).build().',
    'Interviewers ask about this vs super, this in static methods, and this in lambdas vs anonymous classes.',
  ],
  realWorld: {
    title: 'Filling your own form at the bank',
    text: 'A bank gives every customer the same form with the line "I, the account holder, agree...". The words are the same on every form, but "I" means a different person on each one. A Java class is that common form, every object is one customer, and "this" is the "I" on the form. When Ravi\'s object runs this.salary = 50000, only Ravi\'s salary changes.',
  },
  internal: [
    'Every instance method and constructor receives a hidden first parameter: the reference to the object it was called on. Inside the method that hidden parameter is named this. In bytecode it is local variable slot 0.',
    'When you write e.raise(5000), the compiler passes e as the hidden this argument. Inside raise(), this and e point to the same object on the heap.',
    'Static methods do not receive that hidden parameter, because they are called on the class, not on an object. That is why using this (or an instance field without an object) inside a static method is a compile error: "non-static variable this cannot be referenced from a static context".',
    'When a parameter or local variable has the same name as a field, the local name wins (shadowing). Writing name = name; assigns the parameter to itself and the field stays unchanged. this.name tells the compiler you mean the field.',
    'If there is no shadowing, the compiler adds this. for you: writing salary inside an instance method is the same as this.salary.',
    'this(...) calls another constructor of the same class. In Java 17 and 21 it must be the first statement of the constructor, and you cannot have both this(...) and super(...) in the same constructor. Java 25 (flexible constructor bodies, JEP 513) allows statements before this(...) as long as they do not use the object being built.',
    'You cannot assign to this (this = other; does not compile). It is effectively final.',
    'Inside a lambda, this means the enclosing object (lambdas do not create a new scope for this). Inside an anonymous inner class, this means the anonymous class object. To reach the outer object from an inner class, write Outer.this.',
  ],
  syntax: {
    code: `class ClassName {
    private Type field;

    ClassName(Type field) {
        this.field = field;        // 1. refer to the current object's field
    }

    ClassName() {
        this(defaultValue);        // 2. call another constructor (first line)
    }

    ClassName update() {
        helper.process(this);      // 3. pass the current object
        return this;               // 4. return the current object (chaining)
    }
}`,
    note: 'this = the current object. Only in instance methods, constructors, instance blocks and instance field initialisers. Never in static code.',
  },
  example: {
    title: 'Employee using all four uses of this',
    code: `public class Employee {
    private int id;
    private String name;
    private double salary;

    public Employee(int id, String name) {
        this(id, name, 30000);
    }

    public Employee(int id, String name, double salary) {
        this.id = id;
        this.name = name;
        this.salary = salary;
    }

    public Employee raise(double amount) {
        this.salary = this.salary + amount;
        return this;
    }

    public void register(Payroll payroll) {
        payroll.add(this);
    }

    @Override
    public String toString() {
        return id + " | " + name + " | " + salary;
    }

    public static void main(String[] args) {
        Employee e = new Employee(1, "Ravi");
        System.out.println(e);
        e.raise(5000).raise(2000);
        System.out.println(e);
        System.out.println(e.raise(0) == e);
        e.register(new Payroll());
    }
}

class Payroll {
    void add(Employee emp) {
        System.out.println("Payroll received: " + emp);
    }
}`,
    output: `1 | Ravi | 30000.0
1 | Ravi | 37000.0
true
Payroll received: 1 | Ravi | 37000.0`,
    lineByLine: [
      { lines: '1', text: 'Declares the public Employee class (the file must be named Employee.java).' },
      { lines: '2-4', text: 'Private fields. Every Employee object gets its own id, name and salary.' },
      { lines: '6', text: 'A two-argument constructor for when the salary is not known.' },
      { lines: '7', text: 'this(id, name, 30000) calls the three-argument constructor of the same class. It is the first statement, as Java 17/21 require. The int 30000 widens to double.' },
      { lines: '10', text: 'The main constructor. Its parameters have the same names as the fields.' },
      { lines: '11-13', text: 'this.id is the field of the current object; id alone is the parameter. Without "this." the parameter would be assigned to itself.' },
      { lines: '16', text: 'raise() returns Employee, the type of the current object, so calls can be chained.' },
      { lines: '17', text: 'Adds the amount to this object\'s salary. Writing salary = salary + amount would mean the same here, because there is no shadowing.' },
      { lines: '18', text: 'return this hands back the same object, so e.raise(5000).raise(2000) works on one object.' },
      { lines: '21-23', text: 'payroll.add(this) passes the current Employee object to another object.' },
      { lines: '25-28', text: 'Overrides toString() so that printing the object shows its data instead of Employee@1b6d3586.' },
      { lines: '31', text: 'Creates the object. The two-argument constructor runs and chains to the three-argument one.' },
      { lines: '32', text: 'println calls toString(): prints 1 | Ravi | 30000.0.' },
      { lines: '33', text: 'Method chaining. The first raise returns e, then the second raise runs on the same e. Salary becomes 37000.0.' },
      { lines: '35', text: 'raise(0) returns this, and == compares references, so it prints true: it is the very same object.' },
      { lines: '36', text: 'register passes e (as this) to Payroll.add(), which prints it.' },
      { lines: '40-44', text: 'A helper class in the same file. It receives the Employee that was passed with this.' },
    ],
  },
  execution: [
    'The JVM loads Employee and calls main().',
    'new Employee(1, "Ravi"): memory is allocated on the heap; id=0, name=null, salary=0.0 (defaults).',
    'The two-argument constructor runs. Its first line this(1, "Ravi", 30000) jumps to the three-argument constructor.',
    'The three-argument constructor calls super() (Object), then sets this.id=1, this.name="Ravi", this.salary=30000.0 and returns. The reference is stored in e.',
    'println(e) calls e.toString() and prints "1 | Ravi | 30000.0".',
    'e.raise(5000): inside raise, this == e. Salary becomes 35000.0 and this is returned. .raise(2000) runs on that returned reference: salary becomes 37000.0.',
    'println(e) prints "1 | Ravi | 37000.0".',
    'e.raise(0) returns this, which is the same reference as e, so e.raise(0) == e prints "true".',
    'e.register(new Payroll()) calls payroll.add(this). Inside add, emp points to the same object, and it prints "Payroll received: 1 | Ravi | 37000.0".',
  ],
  diagram: {
    title: 'this points to the object the method was called on',
    ascii: `   STACK                                   HEAP
 ┌───────────────────────┐        ┌───────────────────────────┐
 │ main()                │        │ Employee@1a               │
 │   e  ─────────────────┼───────▶│   id     = 1              │
 ├───────────────────────┤   ┌───▶│   name   = "Ravi"         │
 │ raise(5000)           │   │    │   salary = 37000.0        │
 │   this ───────────────┼───┘    └───────────────────────────┘
 │   amount = 5000.0     │              ▲
 ├───────────────────────┤              │
 │ add(emp)              │              │
 │   emp  ───────────────┼──────────────┘   (passed with "this")
 └───────────────────────┘

 e.raise(5000)  ==>  compiler passes e as the hidden "this"
 this.x  -> field of the current object
 x       -> nearest local variable / parameter (if one has that name)`,
  },
  mistakes: [
    { mistake: 'Writing name = name; in a constructor whose parameter is also called name.', fix: 'That assigns the parameter to itself and the field stays null. Write this.name = name;' },
    { mistake: 'Using this inside main() or any other static method.', fix: 'Static code has no current object. Create an object first (Employee e = new Employee(...)) and use e, or make the method non-static.' },
    { mistake: 'Putting this(...) after other statements in a constructor (Java 17/21).', fix: 'this(...) must be the first statement. It also cannot be combined with super(...) in the same constructor.' },
    { mistake: 'Two constructors calling each other with this(...) in a loop.', fix: 'The compiler rejects it with "recursive constructor invocation". Make one constructor the "main" one that the others chain to.' },
    { mistake: 'Expecting this inside a lambda to mean the lambda.', fix: 'In a lambda, this is the enclosing object. Only an anonymous inner class gets its own this.' },
    { mistake: 'Passing this to other objects (or starting a thread with it) from inside a constructor.', fix: 'This "leaks" a half-built object. Other code could see fields that are not set yet. Register listeners or start threads after construction.' },
  ],
  realTimeUsage: [
    'Spring Boot constructor injection: public EmployeeService(EmployeeRepository employeeRepository) { this.employeeRepository = employeeRepository; } is in almost every service class.',
    'JPA entities: setters and constructors use this.field = field; and bidirectional helpers like order.addItem(item) call item.setOrder(this) to keep both sides of the relationship in sync.',
    'Builder pattern and fluent APIs return this: Lombok @Builder, StringBuilder.append(), Spring Security\'s HttpSecurity configuration and Mockito\'s when(...).thenReturn(...) style.',
    'Event listeners and callbacks: a class that implements an interface passes itself, for example scheduler.register(this) or component.addListener(this).',
    'equals() implementations often start with if (this == o) return true; to skip work when an object is compared with itself.',
  ],
  interview: [
    {
      q: 'What is the this keyword and where can you use it?',
      a: 'this is a reference to the current object. It can be used in instance methods, constructors, instance initialiser blocks and instance field initialisers. Its main uses are: referring to fields hidden by parameters (this.name = name), calling another constructor of the same class (this(...)), passing the current object to another method, and returning the current object for method chaining.',
      followUps: ['Can you use this in a static method? Why not?', 'Can you assign a new value to this?', 'Is this available inside a static nested class?'],
    },
    {
      q: 'What is the difference between this and this()?',
      a: 'this (without brackets) is a reference to the current object and can be used almost anywhere in instance code. this(...) is a constructor call: it invokes another constructor of the same class, can only be used inside a constructor, and in Java 17/21 must be the first statement. It is used for constructor chaining to avoid duplicate initialisation code.',
      followUps: ['Can a constructor contain both this() and super()?', 'What happens if two constructors call each other with this()?'],
    },
    {
      q: 'What does this mean inside a lambda compared to an anonymous inner class?',
      a: 'A lambda does not introduce a new scope for this, so this inside a lambda refers to the enclosing instance. An anonymous inner class is a real class with its own object, so this inside it refers to the anonymous class instance. To access the outer object from an anonymous or inner class you write OuterClass.this.',
      followUps: ['Can a lambda in a static method use this?', 'Why did Java design lambdas this way?'],
    },
    {
      q: 'Why is "return this" useful? Give a real example.',
      a: 'Returning this lets callers chain several calls on one object, which makes the code read like a sentence. StringBuilder.append() returns this, so sb.append("a").append("b") works. Builders (Lombok @Builder, HttpClient.newBuilder()) and Spring Security configuration also rely on it.',
      followUps: ['What is the difference between a fluent setter that returns this and a builder that creates a new object?', 'How do immutable classes support chaining without returning this?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does the this keyword refer to?',
      options: ['The current class', 'The current object', 'The parent object', 'The main method'], answer: 1,
      explanation: 'this is a reference to the object on which the current method or constructor is running.',
      whyWrong: ['this refers to an object, not to the class itself.', '', 'The parent part of the object is accessed with super.', 'main() is a static method and has no this.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `class Box {
    int size;
    Box(int size) {
        size = size;
    }
}
System.out.println(new Box(5).size);`,
      options: ['5', '0', 'Compilation error', 'null'], answer: 1,
      explanation: 'Inside the constructor, size means the parameter, so size = size assigns the parameter to itself. The field keeps its default value 0. The fix is this.size = size.',
      whyWrong: ['The field was never assigned because "this." is missing.', '', 'The code compiles. Self-assignment is legal, just useless.', 'size is an int, so its default is 0, not null.'],
    },
    {
      difficulty: 'BASIC', question: 'Where can this(...) be used?',
      options: ['Anywhere in any method', 'Only in static methods', 'Inside a constructor, to call another constructor of the same class', 'Only in the main method'], answer: 2,
      explanation: 'this(...) is constructor chaining. It is only allowed in a constructor (as the first statement in Java 17/21).',
      whyWrong: ['Normal methods cannot call this(...).', 'Static methods have no current object at all.', '', 'main() is static and cannot use this(...).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class T {
    int x = 5;
    static void show() {
        System.out.println(this.x);
    }
}`,
      options: ['Compilation error: non-static variable this cannot be referenced from a static context', 'It prints 5', 'It prints 0', 'It throws NullPointerException at runtime'], answer: 0,
      explanation: 'A static method belongs to the class and has no current object, so this does not exist there. javac reports the error shown in option A.',
      whyWrong: ['', 'It never runs, because it does not compile.', 'It never runs, because it does not compile.', 'It is a compile-time error, not a runtime one.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Calc {
    int v;
    Calc add(int n) {
        v += n;
        return this;
    }
}
System.out.println(new Calc().add(2).add(3).v);`,
      options: ['2', '3', '5', 'Compilation error'], answer: 2,
      explanation: 'add() returns the same object, so both calls work on one Calc: 0 + 2 + 3 = 5.',
      whyWrong: ['The second add() also changes the same object.', 'v is not reset; the same object is used.', '', 'Returning this from a method whose return type is the class is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class A {
    A() {
        this(10);
        System.out.print("A ");
    }
    A(int x) {
        System.out.print("A" + x + " ");
    }
}
new A();`,
      options: ['A A10 ', 'A10 A ', 'A ', 'Compilation error'], answer: 1,
      explanation: 'The no-arg constructor first calls this(10), so A(int) prints "A10 " first. Then control returns and "A " is printed.',
      whyWrong: ['this(10) runs before the print in the no-arg constructor.', '', 'The chained constructor also prints.', 'this(10) is the first statement, so it is valid.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Outer {
    String name = "Outer";
    void run() {
        Runnable lambda = () -> System.out.print(this.name + " ");
        Runnable anon = new Runnable() {
            String name = "Anon";
            public void run() { System.out.print(this.name); }
        };
        lambda.run();
        anon.run();
    }
}
new Outer().run();`,
      options: ['Anon Anon', 'Outer Outer', 'Outer Anon', 'Compilation error'], answer: 2,
      explanation: 'In a lambda, this is the enclosing Outer object, so it prints "Outer ". The anonymous class is its own object, so this.name there is "Anon".',
      whyWrong: ['A lambda does not get its own this.', 'An anonymous class does get its own this.', '', 'Both uses of this are legal.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why can a constructor not contain both this(...) and super(...)?',
      options: ['Because super(...) is only allowed in abstract classes', 'Because this(...) can only be used in private constructors', 'Because it would make the class final', 'Because the constructor called by this(...) already calls super(...), so the parent would be initialised twice'], answer: 3,
      explanation: 'Every constructor chain ends in exactly one super(...) call. If you chain with this(...), the target constructor does the super(...) call. Allowing both would initialise the parent part twice, so javac rejects it.',
      whyWrong: ['super(...) works in any subclass constructor.', 'this(...) works in constructors with any access modifier.', 'Constructor calls have nothing to do with final.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring service, why do we write this.repo = repo; in the constructor?',
      code: `@Service
public class EmployeeService {
    private final EmployeeRepository repo;

    public EmployeeService(EmployeeRepository repo) {
        this.repo = repo;
    }
}`,
      options: ['The parameter repo hides the field repo, so this.repo is needed to assign the field', 'Spring requires the this keyword to detect injection points', 'Without this, the field would be static', 'this makes the bean a singleton'], answer: 0,
      explanation: 'The parameter shadows the field. this.repo refers to the field, and because it is final it must be assigned in the constructor. Spring only needs the constructor; this is plain Java.',
      whyWrong: ['', 'Spring detects the constructor, not the keyword.', 'static has nothing to do with this.', 'Beans are singletons by default for other reasons (the scope), not because of this.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do builder classes (for example Lombok @Builder) have methods that return this?',
      options: ['To save memory by sharing builders', 'Because Java methods must return something', 'To make the builder thread-safe', 'So that calls can be chained on the same builder object: Employee.builder().id(1).name("Ravi").build()'], answer: 3,
      explanation: 'Each setter-style method returns the same builder (this), so the next call runs on it. That is what makes the fluent, chainable style possible.',
      whyWrong: ['Memory is not the goal.', 'Methods can be void; returning this is a design choice.', 'Returning this does not add any thread safety.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'this', meaning: 'A reference to the current object (the object whose method or constructor is running).' },
    { term: 'this(...)', meaning: 'A call to another constructor of the same class (constructor chaining).' },
    { term: 'Shadowing', meaning: 'When a local variable or parameter has the same name as a field and hides it.' },
    { term: 'Method chaining', meaning: 'Calling several methods in one expression because each returns this (or another object).' },
    { term: 'Outer.this', meaning: 'Used inside an inner or anonymous class to refer to the enclosing outer object.' },
  ],
  importantNotes: [
    'this is not available in static methods, static blocks or static nested classes (they have no enclosing instance).',
    'this(...) must be the first statement of a constructor in Java 17/21, and cannot be combined with super(...).',
    'You cannot assign to this.',
    'Inside a lambda, this is the enclosing object; inside an anonymous class, it is the anonymous object.',
    'Avoid letting this escape from a constructor (passing it to other threads or listeners before construction finishes).',
  ],
  quickRevision: [
    'this = "me", the current object.',
    'Four uses: this.field, this(...), method(this), return this.',
    'this.name = name; fixes parameter shadowing.',
    'No this in static code.',
    'Spring constructor injection and builders use this every day.',
  ],
}
