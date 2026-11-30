import type { Lesson } from '../types'

export const constructors: Lesson = {
  slug: 'm2-constructors',
  readMinutes: 20,
  kidExplanation:
    'When a new student joins a school, the teacher fills a form: name, roll number, class. Only after that form is filled is the student "ready". A constructor is that form-filling step. Every time Java creates a new object (a new student), the constructor runs first and fills in its details.',
  simplerExplanation:
    'Think of buying a new phone. When you switch it on the first time, it runs a setup screen: choose language, set Wi-Fi, set your name. You do this once, at the very beginning. A constructor is the "first-time setup" for an object. Another example: a birthday cake order form — flavour, size, message. The bakery (Java) uses the form (constructor) to make the cake (object) exactly as you asked.',
  definition:
    'A constructor is a special block of code that runs automatically when an object is created with the new keyword. It initialises the object\'s fields. A constructor has the same name as the class and has no return type (not even void).',
  why: [
    'To make sure every object starts in a valid state (e.g. an Employee always has an id and name).',
    'To avoid writing many setter calls after creating the object.',
    'To force required data: if the only constructor needs a name, nobody can create an object without a name.',
    'To make objects immutable: final fields can only be set in a constructor.',
  ],
  realWorld: {
    title: 'Opening a bank account',
    text: 'The bank will not open an account (object) without your name, ID proof and initial deposit. The account-opening form is the constructor: new Account("Priya", "PAN123", 1000). Once it is filled, the account exists and is ready to use.',
  },
  internal: [
    'When Java executes "new Student(101, "Asha")", the JVM first loads the Student class if it is not loaded yet.',
    'Memory for the object is allocated on the Heap. All fields get default values first (int → 0, objects → null, boolean → false).',
    'The constructor is called. Its first statement is always a call to super(...) (added automatically if you do not write it), so the parent class (Object) is initialised first.',
    'Instance variable initialisers and instance blocks run next, in the order they appear.',
    'Then the rest of the constructor body runs, setting the fields to your values.',
    'Finally, the reference (memory address) of the new object is returned and stored in the variable on the Stack.',
  ],
  syntax: {
    code: `class ClassName {
    // no-argument constructor
    ClassName() {
        // initialise fields
    }

    // parameterized constructor
    ClassName(Type param1, Type param2) {
        this.field1 = param1;
        this.field2 = param2;
    }
}

ClassName obj = new ClassName(value1, value2);`,
    note: 'Same name as the class. No return type. Can be overloaded. Called with new.',
  },
  example: {
    title: 'Student with default and parameterized constructors',
    code: `public class Student {
    private int rollNo;
    private String name;
    private String school = "Green Valley";

    public Student() {
        this(0, "Unknown");
        System.out.println("Default constructor called");
    }

    public Student(int rollNo, String name) {
        this.rollNo = rollNo;
        this.name = name;
        System.out.println("Created: " + name);
    }

    void show() {
        System.out.println(rollNo + " | " + name + " | " + school);
    }

    public static void main(String[] args) {
        Student s1 = new Student(101, "Asha");
        Student s2 = new Student();
        s1.show();
        s2.show();
    }
}`,
    output: `Created: Asha
Created: Unknown
Default constructor called
101 | Asha | Green Valley
0 | Unknown | Green Valley`,
    lineByLine: [
      { lines: '1', text: 'Declares the Student class.' },
      { lines: '2-4', text: 'Fields (instance variables). Each Student object gets its own copy. school has an initial value "Green Valley".' },
      { lines: '6', text: 'No-argument constructor: same name as the class, no return type.' },
      { lines: '7', text: 'this(0, "Unknown") calls the other constructor of the same class (constructor chaining). It must be the first statement.' },
      { lines: '8', text: 'Runs after the chained constructor finishes.' },
      { lines: '11', text: 'Parameterized constructor: takes rollNo and name.' },
      { lines: '12-13', text: 'this.rollNo is the field; rollNo alone is the parameter. "this" removes the confusion when names are the same.' },
      { lines: '14', text: 'Prints which object was created.' },
      { lines: '17-19', text: 'A normal method that prints the object\'s data.' },
      { lines: '22', text: 'new allocates memory and calls Student(int, String). s1 holds the reference.' },
      { lines: '23', text: 'Calls the no-arg constructor, which chains to the parameterized one first.' },
      { lines: '24-25', text: 'Calls show() on each object.' },
    ],
  },
  execution: [
    'JVM calls main(). Student class is loaded.',
    'new Student(101, "Asha"): heap memory allocated; rollNo=0, name=null, school=null (defaults).',
    'Implicit super() runs Object\'s constructor; then field initialiser sets school = "Green Valley".',
    'Constructor body: rollNo = 101, name = "Asha". Prints "Created: Asha". Reference stored in s1.',
    'new Student(): no-arg constructor starts; first line this(0, "Unknown") jumps to the parameterized constructor.',
    'That constructor runs super(), the field initialiser, sets rollNo=0, name="Unknown", prints "Created: Unknown", and returns.',
    'Back in the no-arg constructor: prints "Default constructor called". Reference stored in s2.',
    's1.show() prints "101 | Asha | Green Valley"; s2.show() prints "0 | Unknown | Green Valley".',
  ],
  animation: 'constructor',
  diagram: {
    title: 'Object creation with new',
    ascii: `   STACK (main)                  HEAP
  ┌──────────────┐     ┌──────────────────────────────┐
  │ s1  ─────────┼────▶│ Student@1a  rollNo=101        │
  │              │     │            name="Asha"        │
  │ s2  ─────────┼──┐  │            school="Green..."  │
  └──────────────┘  │  └──────────────────────────────┘
                    │  ┌──────────────────────────────┐
                    └─▶│ Student@2b  rollNo=0          │
                       │            name="Unknown"     │
                       └──────────────────────────────┘
 new → allocate → defaults → super() → field inits → constructor body → return reference`,
  },
  mistakes: [
    { mistake: 'Adding a return type: "public void Student() { }".', fix: 'Then it is a normal method, not a constructor! Constructors have no return type.' },
    { mistake: 'Writing a parameterized constructor and then calling new Student() → compile error.', fix: 'Java adds a default constructor ONLY if you write no constructor at all. Add a no-arg constructor yourself if you need it.' },
    { mistake: 'Writing "rollNo = rollNo;" in the constructor.', fix: 'That assigns the parameter to itself. Use this.rollNo = rollNo;' },
    { mistake: 'Putting this(...) or super(...) on the second line.', fix: 'They must be the first statement. You cannot use both in the same constructor.' },
    { mistake: 'Doing heavy work (DB calls, network) in constructors.', fix: 'Keep constructors light; do heavy work in methods or use factory/initialisation methods.' },
  ],
  realTimeUsage: [
    'Spring Boot recommends constructor injection: the framework calls your constructor and passes the dependencies (e.g. EmployeeService(EmployeeRepository repo)).',
    'Immutable DTOs and Java records use constructors to set final fields (record EmployeeDto(Long id, String name)).',
    'JPA/Hibernate entities need a no-arg constructor so Hibernate can create objects when reading rows from the DB.',
    'Builder pattern (Lombok @Builder) internally calls an all-args constructor.',
    'Exceptions: new ResourceNotFoundException("Employee 5 not found") passes the message via the constructor.',
  ],
  interview: [
    {
      q: 'What is a constructor and how is it different from a method?',
      a: 'A constructor initialises a new object. It has the same name as the class, no return type, is called automatically by new, and is not inherited. A method performs an action, can have any name, must have a return type (or void), and is called explicitly on an object.',
      followUps: ['Can a constructor be private?', 'Can a constructor be final, static or abstract?', 'Can a constructor return a value?'],
    },
    {
      q: 'When does Java provide a default constructor?',
      a: 'Only when the class has no constructor at all. The compiler then adds a public no-arg constructor that calls super(). If you write any constructor, the default one is not added.',
      followUps: ['What happens if the parent class has no no-arg constructor?'],
    },
    {
      q: 'What is constructor chaining?',
      a: 'Calling one constructor from another: this(...) calls another constructor in the same class; super(...) calls a parent constructor. It must be the first statement and helps avoid duplicate code.',
      followUps: ['Can you call this() and super() in the same constructor?', 'In which order do parent and child constructors execute?'],
    },
    {
      q: 'Can a constructor be private? Where is it used?',
      a: 'Yes. A private constructor prevents creating objects from outside the class. It is used in the Singleton pattern, utility classes (like java.lang.Math), and factory-method designs.',
      followUps: ['Write a thread-safe Singleton.', 'Can reflection break a private constructor?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the return type of a constructor?',
      options: ['void', 'int', 'The class type', 'It has no return type'], answer: 3,
      explanation: 'Constructors do not declare any return type, not even void.',
      whyWrong: ['Adding void turns it into a normal method.', 'Constructors do not return int.', 'Although new gives you a reference, the constructor itself declares no return type.', ''],
    },
    {
      difficulty: 'BASIC', question: 'When is a constructor called?',
      options: ['When the class is loaded', 'When an object is created with new', 'When main() starts', 'When the object is garbage collected'], answer: 1,
      explanation: 'Each new ClassName(...) calls a constructor once.',
      whyWrong: ['Class loading runs static blocks, not constructors.', '', 'main() is just a method.', 'Nothing like a constructor runs on GC.'],
    },
    {
      difficulty: 'BASIC', question: 'What must the name of a constructor be?',
      options: ['init', 'Any name', 'Same as the class name', 'constructor'], answer: 2,
      explanation: 'A constructor\'s name must exactly match the class name.',
      whyWrong: ['init is not special in Java.', 'Then it would be a method.', '', 'constructor is a JavaScript keyword, not Java.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class A {
    A(int x) { }
}
A a = new A();`,
      options: ['Works, default constructor is used', 'Compilation error', 'Runtime exception', 'x becomes 0'], answer: 1,
      explanation: 'Since A defines a constructor, the compiler does not add a no-arg one. new A() has no matching constructor.',
      whyWrong: ['No default constructor is added when another constructor exists.', '', 'It fails at compile time, not runtime.', 'There is no automatic default argument in Java.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class P { P() { System.out.print("P"); } }
class C extends P { C() { System.out.print("C"); } }
new C();`,
      options: ['C', 'P', 'PC', 'CP'], answer: 2,
      explanation: 'C() implicitly calls super() first, so P runs before C\'s body.',
      whyWrong: ['The parent constructor also runs.', 'The child body runs too.', '', 'The parent always runs first.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about this() is correct?',
      options: ['It can be anywhere in the constructor', 'It must be the first statement in the constructor', 'It calls the parent constructor', 'It can be used inside any method'], answer: 1,
      explanation: 'this(...) must be the first statement and can only be used inside a constructor.',
      whyWrong: ['Must be first.', '', 'That is super(...).', 'Only constructors can call this(...).'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which modifier is NOT allowed on a constructor?',
      options: ['private', 'protected', 'public', 'static'], answer: 3,
      explanation: 'Constructors belong to objects being created; static, final and abstract are not allowed.',
      whyWrong: ['private is allowed (Singleton).', 'protected is allowed.', 'public is allowed.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class T {
    int v = 5;
    { v = 10; }
    T() { v = v * 2; }
}
System.out.println(new T().v);`,
      options: ['5', '10', '20', '0'], answer: 2,
      explanation: 'Order: defaults (0) → field initialiser (5) → instance block (10) → constructor body (10*2 = 20).',
      whyWrong: ['The instance block and constructor run after the initialiser.', 'The constructor body still runs after the block.', '', '0 is only the default before initialisers run.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Spring recommend constructor injection over field injection?',
      options: ['It is faster at runtime', 'Dependencies can be final, are required, and the class is easy to unit test without Spring', 'Field injection does not work in Spring Boot', 'Constructors are called lazily'], answer: 1,
      explanation: 'Constructor injection makes dependencies explicit, immutable (final) and mandatory; tests can simply call new Service(mockRepo).',
      whyWrong: ['Performance is not the reason.', '', 'Field injection works, but is discouraged.', 'Constructors are not lazy by nature.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why must a JPA/Hibernate entity have a no-arg constructor?',
      options: ['So that Lombok can compile', 'Hibernate creates entity objects via reflection and then sets fields from DB columns', 'Because primary keys must be 0 at start', 'It is only needed for MySQL'], answer: 1,
      explanation: 'Hibernate instantiates entities reflectively (and creates proxies), so it needs a no-arg constructor (at least protected).',
      whyWrong: ['Lombok is unrelated to this rule.', '', 'Primary key values are unrelated.', 'It applies to every database.'],
    },
  ],
  keyDefinitions: [
    { term: 'Constructor', meaning: 'Special block that initialises a new object; same name as class; no return type.' },
    { term: 'Default constructor', meaning: 'No-arg constructor added by the compiler only when no constructor is written.' },
    { term: 'Parameterized constructor', meaning: 'Constructor that accepts arguments to set fields.' },
    { term: 'Constructor chaining', meaning: 'Calling another constructor with this(...) or super(...).' },
  ],
  importantNotes: [
    'No return type — not even void.',
    'Default constructor exists only if you write NO constructors.',
    'this(...) / super(...) must be the first line, and not both.',
    'Constructors are not inherited, but the parent constructor always runs first.',
    'Allowed modifiers: public, protected, default, private. Not allowed: static, final, abstract, synchronized.',
  ],
  quickRevision: [
    'new → allocate memory → default values → super() → field initialisers & instance blocks → constructor body → return reference.',
    'Overloading constructors = several constructors with different parameter lists.',
    'Private constructor → Singleton / utility class.',
    'Spring: prefer constructor injection. JPA: keep a no-arg constructor.',
  ],
}
