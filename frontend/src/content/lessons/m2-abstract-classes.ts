import type { Lesson } from '../types'

export const abstractClasses: Lesson = {
  slug: 'm2-abstract-classes',
  readMinutes: 20,
  kidExplanation:
    'Imagine a colouring book page that already has the outline of a house drawn on it: the roof, the walls, the door. But the colours are left empty. Every child gets the same outline, and each child chooses their own colours. An abstract class is that half-finished page. Some parts are already drawn (ready-made code), and some parts are left blank (abstract methods) for each child class to fill in. You cannot hang the half-finished page on the wall as a finished picture; someone must complete it first.',
  simplerExplanation:
    'Think of a recipe card for "Sandwich" that says: 1. Take two slices of bread. 2. Add YOUR filling. 3. Toast for 2 minutes. Steps 1 and 3 are the same for everyone. Step 2 is left blank for you to decide (cheese, vegetable, egg). The card alone is not a sandwich; you cannot eat it. That card is an abstract class. Another example: a school form with the school name and logo already printed, but the student name and marks are blank. The printed part is shared code; the blanks are abstract methods each student fills in.',
  definition:
    'An abstract class is a class declared with the abstract keyword. It cannot be instantiated directly, it may contain abstract methods (methods with no body that subclasses must implement), and it can also contain everything a normal class has: fields, constructors, concrete methods, static methods and final methods. A concrete subclass extends it and implements all its abstract methods.',
  why: [
    'To share common code and state (fields) among related classes while forcing each subclass to provide certain behaviour.',
    'To create a base type that makes no sense as a real object on its own (an "Employee" that is neither Permanent nor Contract, a "Shape" with no actual shape).',
    'To implement the Template Method pattern: the abstract class fixes the order of steps, and subclasses fill in the variable steps.',
    'To hold constructors that initialise common fields, so every subclass is built consistently via super(...).',
    'Frameworks (Spring, Servlets, JUnit extensions) provide abstract base classes so you only write the part that is specific to your application.',
  ],
  realWorld: {
    title: 'A franchise restaurant manual',
    text: 'A pizza franchise gives every outlet a manual: open at 10 AM, greet customers the same way, use the same billing system and the same box. But it says "Local special pizza: decided by each outlet". The head office manual is the abstract class: shared rules are already written, one item is left abstract. Nobody can eat at "the manual"; you can only eat at a real outlet (a concrete subclass) that has filled in its local special.',
  },
  internal: [
    'An abstract method has the abstract keyword, a signature and a semicolon instead of a body: "protected abstract String fetchData();".',
    'If a class has even one abstract method (declared or inherited and not implemented), the class itself must be declared abstract, otherwise the compiler reports an error.',
    'The reverse is not required: an abstract class may have zero abstract methods. It is marked abstract only to stop direct instantiation (for example, jakarta.servlet.http.HttpServlet is abstract but declares no abstract methods).',
    '"new ReportGenerator(...)" is a compile error. But an abstract class DOES have constructors. They run when a subclass object is created, through the super(...) call at the start of the subclass constructor. They usually initialise common fields and are often made protected.',
    'At runtime there is just one object on the heap (for example a SalesReport). It contains the fields declared in the abstract parent AND in the child. The abstract class is never a separate object.',
    'abstract cannot be combined with private (a private method cannot be overridden), static (static methods are not overridden), or final (a final method/class cannot be overridden/extended). A concrete method in an abstract class CAN be final; that is how template methods are protected.',
    'A subclass that does not implement all abstract methods must itself be declared abstract. The obligation passes down until some concrete class finishes the job.',
    'Calls to abstract methods are resolved by dynamic dispatch: inside generate(), the call fetchData() runs the version of the actual object (SalesReport or CsvExport).',
    'Java allows extending only ONE class, so a class can have only one abstract parent. If you need multiple contracts, use interfaces (covered in the next lesson).',
  ],
  syntax: {
    code: `abstract class Base {
    protected final String name;          // shared state

    protected Base(String name) {         // constructor: called via super(...)
        this.name = name;
    }

    public final void process() {         // template method (cannot be overridden)
        step1();
        step2();                          // subclass decides
    }

    private void step1() { /* common code */ }

    protected abstract void step2();      // no body, ends with ;
}

class Concrete extends Base {
    Concrete() { super("concrete"); }

    @Override
    protected void step2() { /* specific code */ }
}`,
    note: 'abstract class = cannot use new; abstract method = no body; a concrete subclass must implement every abstract method.',
  },
  example: {
    title: 'Template Method pattern: a report generator',
    code: `abstract class ReportGenerator {
    private final String title;

    protected ReportGenerator(String title) {
        this.title = title;
        System.out.println("Preparing report: " + title);
    }

    public final void generate() {
        System.out.println("== " + title + " ==");
        String data = fetchData();
        System.out.println(format(data));
        if (needsFooter()) {
            System.out.println("-- generated by ReportGenerator --");
        }
    }

    protected abstract String fetchData();

    protected abstract String format(String data);

    protected boolean needsFooter() {
        return true;
    }
}

class SalesReport extends ReportGenerator {
    SalesReport() {
        super("Sales");
    }

    @Override
    protected String fetchData() {
        return "1200";
    }

    @Override
    protected String format(String data) {
        return "Total sales: Rs." + data;
    }
}

class CsvExport extends ReportGenerator {
    CsvExport() {
        super("Employees CSV");
    }

    @Override
    protected String fetchData() {
        return "101,Asha;102,Ravi";
    }

    @Override
    protected String format(String data) {
        return data.replace(";", "\\n");
    }

    @Override
    protected boolean needsFooter() {
        return false;
    }
}

public class ReportDemo {
    public static void main(String[] args) {
        ReportGenerator r1 = new SalesReport();
        r1.generate();
        ReportGenerator r2 = new CsvExport();
        r2.generate();
    }
}`,
    output: `Preparing report: Sales
== Sales ==
Total sales: Rs.1200
-- generated by ReportGenerator --
Preparing report: Employees CSV
== Employees CSV ==
101,Asha
102,Ravi`,
    lineByLine: [
      { lines: '1', text: 'abstract class: ReportGenerator can never be created with new. It exists to be extended.' },
      { lines: '2', text: 'Shared state. Every report has a title. It is private, so subclasses cannot change it directly.' },
      { lines: '4-7', text: 'A constructor in an abstract class. It is protected because only subclasses need to call it (via super). It initialises the common field.' },
      { lines: '9', text: 'The template method. public final: anyone can call it, but no subclass can override it, so the order of steps is fixed.' },
      { lines: '10-15', text: 'The fixed algorithm: print header → fetch data → format → optional footer. fetchData(), format() and needsFooter() are decided by the subclass at runtime.' },
      { lines: '18', text: 'Abstract method: no body, ends with a semicolon. Every concrete subclass must implement it.' },
      { lines: '20', text: 'A second abstract method that takes a parameter.' },
      { lines: '22-24', text: 'A hook method: concrete, with a default answer (true). Subclasses MAY override it but do not have to.' },
      { lines: '27-30', text: 'SalesReport extends the abstract class. Its constructor must call super("Sales") because the parent has no no-arg constructor.' },
      { lines: '32-40', text: 'Implements both abstract methods. It does not override needsFooter(), so the default (true) is used.' },
      { lines: '43-46', text: 'A second concrete subclass with a different title.' },
      { lines: '48-56', text: 'Different data and formatting: semicolons are replaced with new lines.' },
      { lines: '58-61', text: 'Overrides the hook to switch the footer off.' },
      { lines: '66', text: 'Abstract type on the left, concrete object on the right. The parent constructor runs first and prints "Preparing report: Sales".' },
      { lines: '67', text: 'generate() comes from the abstract class, but the steps inside call SalesReport\'s methods.' },
      { lines: '68-69', text: 'Same template, different steps: no footer is printed for the CSV export.' },
    ],
  },
  execution: [
    'Compiler checks: SalesReport and CsvExport implement both abstract methods, so they are concrete. generate() is final, so no subclass tried to override it.',
    'new SalesReport(): memory is allocated for ONE object holding the title field. SalesReport() runs, its first line super("Sales") calls the protected ReportGenerator constructor.',
    'The parent constructor sets title = "Sales" and prints "Preparing report: Sales". Control returns to SalesReport(), which has nothing more to do.',
    'r1.generate(): prints "== Sales ==". fetchData() is dispatched to SalesReport and returns "1200". format("1200") returns "Total sales: Rs.1200", which is printed.',
    'needsFooter() is not overridden in SalesReport, so the parent version returns true and the footer line is printed.',
    'new CsvExport(): the parent constructor prints "Preparing report: Employees CSV".',
    'r2.generate(): prints the header, CsvExport.format() turns "101,Asha;102,Ravi" into two lines, and the overridden needsFooter() returns false, so no footer is printed.',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'Abstract parent, concrete children, one object on the heap',
    ascii: `          ┌──────────────────────────────────────┐
          │ <<abstract>> ReportGenerator          │
          │  - title : String                     │
          │  # ReportGenerator(title)  constructor│
          │  + generate()  final  ◀── template    │
          │  # fetchData()     abstract           │
          │  # format(data)    abstract           │
          │  # needsFooter()   hook (default true)│
          └───────────────┬──────────────────────┘
               extends    │    extends
          ┌───────────────┴──────────────┐
          ▼                              ▼
 ┌──────────────────────┐     ┌──────────────────────┐
 │ SalesReport          │     │ CsvExport            │
 │  fetchData()  ✔      │     │  fetchData()  ✔      │
 │  format()     ✔      │     │  format()     ✔      │
 └──────────────────────┘     │  needsFooter() false │
                              └──────────────────────┘
 new ReportGenerator(..)  ✘ compile error
 new SalesReport()        ✔ ONE heap object: [ title="Sales" ]`,
  },
  mistakes: [
    { mistake: 'Giving an abstract method a body: "abstract void fetch() { }".', fix: 'Abstract methods end with a semicolon: "abstract void fetch();". If you want a default body, make it a normal (hook) method.' },
    { mistake: 'Declaring an abstract method in a class that is not abstract.', fix: 'Mark the class abstract, or provide a body for the method.' },
    { mistake: 'Believing abstract classes cannot have constructors.', fix: 'They can and often should. The constructor runs via super(...) when a subclass is created.' },
    { mistake: 'Calling an abstract (overridable) method from the abstract class constructor.', fix: 'The subclass fields are not initialised yet at that point, so the overriding method sees null/0. Keep constructors simple; call such methods later (like generate() in the example).' },
    { mistake: 'Combining abstract with private, static or final.', fix: 'These combinations are illegal because such methods can never be overridden. Use protected or public for abstract methods.' },
    { mistake: 'Forgetting to make the template method final.', fix: 'Without final, a subclass can override generate() and break the fixed sequence of steps.' },
  ],
  realTimeUsage: [
    'Spring Security JWT filters usually extend OncePerRequestFilter (an abstract class). Its doFilter() is final and handles "run once per request"; you implement only the abstract doFilterInternal(). That is the Template Method pattern.',
    'JPA base entities: an abstract class annotated with @MappedSuperclass holds common columns (id, createdAt, updatedAt, createdBy) that every entity inherits.',
    'Spring\'s AbstractRoutingDataSource: you implement determineCurrentLookupKey() to route queries to different databases (multi-tenant apps, read/write splitting).',
    'Servlet API: HttpServlet is abstract; you override doGet()/doPost() while service() decides which one to call based on the HTTP method.',
    'JDK: AbstractList, AbstractMap and InputStream are abstract classes that implement most methods and leave a few abstract (get()/size(), entrySet(), read()).',
  ],
  interview: [
    {
      q: 'Can an abstract class have a constructor? If we cannot create its object, why have one?',
      a: 'Yes. The constructor runs when a concrete subclass is instantiated, through the super(...) call that starts every subclass constructor. It is used to initialise the common fields declared in the abstract class and to enforce required values (for example, every report must have a title). It is commonly declared protected.',
      followUps: ['What happens if the abstract class has only a parameterized constructor?', 'Is there one object or two objects when a subclass is created?'],
    },
    {
      q: 'Can an abstract class have no abstract methods? Can a class with an abstract method be non-abstract?',
      a: 'An abstract class can have zero abstract methods; the abstract keyword then simply prevents instantiation (HttpServlet is an example). The reverse is not allowed: if a class has an abstract method, declared or inherited and not implemented, the class must be declared abstract or the code will not compile.',
      followUps: ['Why would anyone mark a class abstract with no abstract methods?', 'How is this different from a class with a private constructor?'],
    },
    {
      q: 'Explain the Template Method pattern with an example.',
      a: 'The abstract class defines a final method that contains the fixed steps of an algorithm and calls abstract or hook methods for the variable steps. Subclasses implement only those steps. Example: generate() in ReportGenerator always prints a header, fetches data, formats it and optionally adds a footer; SalesReport and CsvExport decide how to fetch and format. Real examples: OncePerRequestFilter.doFilter() → doFilterInternal(), HttpServlet.service() → doGet()/doPost().',
      followUps: ['Why should the template method be final?', 'What is a hook method?', 'How is Template Method different from Strategy?'],
    },
    {
      q: 'Why should you avoid calling abstract methods from a constructor?',
      a: 'The parent constructor runs before the subclass field initialisers. If it calls an overridden method, that method runs on a partly built object, so subclass fields are still null or 0. This causes subtle bugs and NullPointerExceptions. Keep constructors limited to assigning fields.',
      followUps: ['In what exact order do parent and child initialisation steps run?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What happens when this code is compiled?',
      code: `abstract class Shape {
    abstract double area();
}

Shape s = new Shape();`,
      options: ['It compiles; area() returns 0.0', 'Compilation error: Shape is abstract; cannot be instantiated', 'Runtime exception: InstantiationException', 'It compiles because Shape has a default constructor'], answer: 1,
      explanation: 'An abstract class cannot be instantiated with new, even though it has a constructor.',
      whyWrong: ['There is no default implementation of an abstract method.', '', 'The compiler catches it; no runtime exception is involved.', 'Having a constructor does not allow new on an abstract class.'],
    },
    {
      difficulty: 'BASIC', question: 'Which is a correctly declared abstract method?',
      options: ['abstract void print() { }', 'void abstract print();', 'abstract void print() {};', 'abstract void print();'], answer: 3,
      explanation: 'An abstract method has the abstract modifier, a signature, and a semicolon instead of a body.',
      whyWrong: ['An abstract method cannot have a body, even an empty one.', 'Modifiers must come before the return type.', 'Still has an (empty) body.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Can an abstract class have a constructor?',
      options: ['Yes; it runs when a subclass object is created, via super(...)', 'No, because it cannot be instantiated', 'Only if it has no abstract methods', 'Only a private constructor'], answer: 0,
      explanation: 'Abstract classes can have constructors (any access level). They initialise the parent part of the subclass object.',
      whyWrong: ['', 'Not being able to use new does not mean it has no constructor.', 'Abstract methods have nothing to do with it.', 'Any access modifier is allowed; protected is common.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `abstract class A {
    A() { System.out.print("A "); }
    abstract void run();
}
class B extends A {
    B() { System.out.print("B "); }
    void run() { System.out.print("run"); }
}

new B().run();`,
      options: ['B run', 'run', 'A B run', 'Compilation error: A cannot have a constructor'], answer: 2,
      explanation: 'B() implicitly calls super() first, so A\'s constructor prints "A ", then B\'s body prints "B ", then run() prints "run".',
      whyWrong: ['The abstract parent constructor also runs.', 'Both constructors print before run().', '', 'Abstract classes can have constructors.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class X {
    abstract void m();
}`,
      options: ['It compiles; X becomes abstract automatically', 'Compilation error: X must be declared abstract', 'It compiles, but new X() fails at runtime', 'It compiles, because m() is package-private'], answer: 1,
      explanation: 'A class that contains an abstract method must itself be declared abstract.',
      whyWrong: ['Java never adds abstract automatically.', '', 'It does not even compile.', 'The access level is not the issue.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about abstract classes is TRUE?',
      options: ['An abstract class must have at least one abstract method', 'An abstract class cannot have final methods', 'An abstract class cannot have static methods', 'An abstract class may have zero abstract methods'], answer: 3,
      explanation: 'abstract on a class only means it cannot be instantiated. It may have zero abstract methods, and it can have final, static and concrete methods.',
      whyWrong: ['Zero abstract methods is allowed (e.g. HttpServlet).', 'Final concrete methods are allowed (template methods).', 'Static methods are allowed.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `abstract class Base {
    Base() { init(); }
    abstract void init();
}
class Child extends Base {
    String name = "child";
    void init() { System.out.println("name = " + name); }
}

new Child();`,
      options: ['name = null', 'name = child', 'Compilation error', 'NullPointerException'], answer: 0,
      explanation: 'Base() runs before Child\'s field initialisers. The overridden init() runs while name is still null. String concatenation with null prints "null"; there is no exception.',
      whyWrong: ['', 'name = "child" is assigned only after Base() finishes.', 'Calling an abstract method from a constructor is legal (but risky).', 'Concatenating null is fine; nothing is dereferenced.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Inside "abstract class Q { ... }", which method declaration compiles?',
      options: ['private abstract void a();', 'static abstract void b();', 'protected abstract void d();', 'final abstract void c();'], answer: 2,
      explanation: 'abstract methods must be overridable. private, static and final all prevent overriding, so they are illegal combinations with abstract.',
      whyWrong: ['Illegal combination: private methods cannot be overridden.', 'Illegal combination: static methods are not overridden.', '', 'Illegal combination: final methods cannot be overridden.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring Security you write a JWT filter by extending OncePerRequestFilter and implementing doFilterInternal(). Which design pattern is this?',
      options: ['Singleton', 'Template Method', 'Builder', 'Observer'], answer: 1,
      explanation: 'OncePerRequestFilter.doFilter() is final and contains the fixed logic (run once per request); it calls your abstract doFilterInternal() for the variable step.',
      whyWrong: ['Singleton controls the number of instances.', '', 'Builder constructs complex objects step by step.', 'Observer notifies listeners of events.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Several JPA entities need the same id, createdAt and updatedAt columns. What is the most common design?',
      options: ['Copy the three fields into every entity', 'Make every entity implement a Serializable interface', 'An abstract BaseEntity annotated with @MappedSuperclass that the entities extend', 'Store the fields in a static utility class'], answer: 2,
      explanation: 'An abstract @MappedSuperclass shares fields and mappings. It is never instantiated or mapped to its own table, which suits an abstract class.',
      whyWrong: ['Duplicated code is hard to maintain.', 'Serializable does not add columns.', '', 'Static fields are shared by all objects and are not mapped as columns.'],
    },
  ],
  keyDefinitions: [
    { term: 'Abstract class', meaning: 'A class marked abstract; cannot be instantiated; may have abstract and concrete members, fields and constructors.' },
    { term: 'Abstract method', meaning: 'A method with no body (ends with ;) that a concrete subclass must implement.' },
    { term: 'Concrete class', meaning: 'A class that implements all inherited abstract methods and can be created with new.' },
    { term: 'Template Method pattern', meaning: 'A final method in a base class defines the steps; subclasses implement the variable steps.' },
    { term: 'Hook method', meaning: 'A concrete method with default behaviour that subclasses may optionally override.' },
  ],
  importantNotes: [
    'Abstract class: no new, but constructors exist and run via super(...).',
    'One abstract method → the class must be abstract. An abstract class may have zero abstract methods.',
    'abstract cannot be combined with private, static or final.',
    'A subclass that does not implement every abstract method must also be abstract.',
    'Do not call overridable methods from a constructor.',
    'A class can extend only one abstract class.',
  ],
  quickRevision: [
    'abstract class = partially built class: shared fields + shared code + abstract "blanks".',
    'Template Method: final generate() → calls abstract steps + hooks.',
    'Creating a subclass object makes ONE heap object; the parent constructor runs first.',
    'Real usage: OncePerRequestFilter, @MappedSuperclass BaseEntity, HttpServlet, AbstractList.',
  ],
}
