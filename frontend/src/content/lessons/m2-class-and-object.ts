import type { Lesson } from '../types'

export const classAndObject: Lesson = {
  slug: 'm2-class-and-object',
  readMinutes: 18,
  kidExplanation:
    'Think of a cookie cutter shaped like a star. The cutter itself is not a cookie. You cannot eat it! But you can press it into dough again and again to make many star cookies. A class is the cookie cutter: it describes the shape. An object is each real cookie you make. One cookie can have chocolate chips and another can have sprinkles, but both came from the same cutter.',
  simplerExplanation:
    'A class is a plan; an object is the real thing made from the plan. Example 1: an architect draws one house plan (class). The builder uses it to build ten real houses (objects) on different streets. Each house has its own paint colour and its own family, but all follow the same plan. Example 2: a blank "Student ID card" template is the class. When the school prints your card with your name, photo and roll number, that printed card is an object.',
  definition:
    'A class is a user-defined type, a blueprint that declares fields (the state each object will have) and methods (the behaviour). An object is a concrete instance of a class, created at runtime with the new keyword. Each object has its own copy of the instance fields, lives on the heap, and is accessed through a reference variable.',
  why: [
    'Classes let you create your own data types (Employee, Order, Invoice) that match the real problem, instead of juggling loose variables.',
    'One class can produce any number of objects, so you write the design once and reuse it thousands of times.',
    'Each object keeps its own state: changing car1\'s speed does not change car2\'s speed.',
    'Classes group related data and the methods that work on it, which is the foundation for every other OOP feature.',
    '"What is the difference between a class and an object?" is one of the most common first questions in Java interviews.',
  ],
  realWorld: {
    title: 'A railway ticket booking form',
    text: 'IRCTC has one ticket format: passenger name, train number, seat, date (the class). Every booking prints a separate ticket with real values filled in (an object). Millions of tickets exist at the same time, each with different data, but all have the same structure and the same actions: cancel(), print(), checkStatus().',
  },
  internal: [
    'When the code is compiled, each class becomes a .class file. On first use, the class loader loads it and the JVM keeps the class metadata (fields, method bytecode) in Metaspace, once per class.',
    'Declaring Car car1; creates only a reference variable on the stack (inside main\'s stack frame). No object exists yet, and a local reference must be assigned before use.',
    'new Car() asks the JVM to allocate memory for one Car object on the heap. Every instance field gets a default value: 0 for numbers, false for boolean, \'\\u0000\' for char, null for references.',
    'The constructor runs, and new returns a reference to the object. The assignment stores that reference in car1.',
    'Instance methods are not copied into each object. There is one copy of the bytecode per class; when you call car1.accelerate(), the JVM passes car1 as the hidden "this" parameter so the method works on that object\'s fields.',
    'Car car3 = car1; copies the reference, not the object. Both variables now point to the same heap object. == compares references (same object?), not contents.',
    'When no reference points to an object any more, it becomes eligible for garbage collection.',
  ],
  syntax: {
    code: `// Declaring a class
class ClassName {
    // fields (state)
    Type field1;
    Type field2;

    // methods (behaviour)
    ReturnType methodName(Type param) {
        // body
    }
}

// Creating and using an object
ClassName ref = new ClassName();   // declare + create
ref.field1 = value;                // access a field
ref.methodName(arg);               // call a method`,
    note: 'Only one public top-level class per .java file, and the file name must match it. Use the dot (.) operator to reach an object\'s fields and methods.',
  },
  example: {
    title: 'Two Car objects from one Car class',
    code: `public class Car {
    String brand;
    String color;
    int speed;

    void accelerate(int amount) {
        speed = speed + amount;
        System.out.println(brand + " is now going " + speed + " km/h");
    }

    public static void main(String[] args) {
        Car car1 = new Car();
        car1.brand = "Tata";
        car1.color = "Red";

        Car car2 = new Car();
        car2.brand = "Honda";
        car2.color = "Blue";

        car1.accelerate(40);
        car2.accelerate(60);
        car1.accelerate(20);

        Car car3 = car1;
        car3.color = "Black";
        System.out.println("car1 color: " + car1.color);
        System.out.println("car1 == car3: " + (car1 == car3));
        System.out.println("car1 == car2: " + (car1 == car2));
    }
}`,
    output: `Tata is now going 40 km/h
Honda is now going 60 km/h
Tata is now going 60 km/h
car1 color: Black
car1 == car3: true
car1 == car2: false`,
    lineByLine: [
      { lines: '1', text: 'Declares the Car class: the blueprint.' },
      { lines: '2-4', text: 'Instance fields. Every Car object gets its own brand, color and speed. speed starts at 0 by default.' },
      { lines: '6-9', text: 'An instance method. It changes the speed of the object it is called on and prints a message.' },
      { lines: '11', text: 'main() is the entry point; it is static, so it runs without any Car object.' },
      { lines: '12', text: 'new Car() creates the first object on the heap; car1 stores its reference.' },
      { lines: '13-14', text: 'Sets car1\'s fields using the dot operator.' },
      { lines: '16-18', text: 'Creates a second, completely separate Car object with different values.' },
      { lines: '20-22', text: 'Calls accelerate() on each object. car1 goes 0 → 40 → 60; car2 goes 0 → 60. They do not affect each other.' },
      { lines: '24', text: 'Copies the reference. No new object is created: car3 and car1 point to the same Car.' },
      { lines: '25-26', text: 'Changing color through car3 changes the one shared object, so car1.color is now "Black".' },
      { lines: '27-28', text: '== compares references: car1 and car3 are the same object (true); car1 and car2 are different objects (false).' },
    ],
  },
  execution: [
    'The JVM loads Car and calls main().',
    'new Car(): a Car object is allocated on the heap with brand=null, color=null, speed=0. Its reference goes into car1.',
    'car1.brand = "Tata", car1.color = "Red".',
    'A second object is allocated for car2 and set to "Honda" / "Blue".',
    'car1.accelerate(40): inside the method, "this" is car1, so speed becomes 40. Prints "Tata is now going 40 km/h".',
    'car2.accelerate(60): this is car2; its speed becomes 60. Prints "Honda is now going 60 km/h".',
    'car1.accelerate(20): car1\'s speed was 40, becomes 60. Prints "Tata is now going 60 km/h".',
    'car3 = car1 copies the reference. car3.color = "Black" changes the shared object.',
    'Prints "car1 color: Black", then "car1 == car3: true" and "car1 == car2: false".',
  ],
  diagram: {
    title: 'References on the stack, objects on the heap',
    ascii: `   CLASS (Metaspace, loaded once)
   ┌──────────────────────────────┐
   │ Car: brand, color, speed      │
   │      accelerate(int)          │
   └──────────────────────────────┘
          new Car()      new Car()
             │               │
   STACK (main)              HEAP
  ┌────────────┐     ┌─────────────────────────┐
  │ car1 ──────┼──┬─▶│ Car@1  brand="Tata"      │
  │ car3 ──────┼──┘  │        color="Black"     │
  │            │     │        speed=60          │
  │ car2 ──────┼──┐  └─────────────────────────┘
  └────────────┘  │  ┌─────────────────────────┐
                  └─▶│ Car@2  brand="Honda"     │
                     │        color="Blue"      │
                     │        speed=60          │
                     └─────────────────────────┘
   car1 == car3 → true (same object)   car1 == car2 → false`,
  },
  mistakes: [
    { mistake: 'Declaring a reference and using it before creating the object: Car c = null; c.accelerate(10);', fix: 'This throws NullPointerException. Create the object first with c = new Car(); (a local variable that is never assigned will not even compile).' },
    { mistake: 'Thinking Car b = a; makes a copy of the object.', fix: 'It copies only the reference. Both names point to the same object. To copy, create a new object (for example with a copy constructor).' },
    { mistake: 'Using == to check if two objects have the same data.', fix: '== checks if they are the same object. Override equals() (and hashCode()) to compare contents, or use a record which generates them for you.' },
    { mistake: 'Accessing an instance field directly from static main(): System.out.println(speed);', fix: 'static code has no "this". Create an object and use car1.speed, or make the method an instance method.' },
    { mistake: 'Putting two public classes in one file, or naming the file differently from the public class.', fix: 'One public top-level class per file, and the file name must be ClassName.java.' },
  ],
  realTimeUsage: [
    'JPA entities: @Entity public class Employee { @Id Long id; String name; } is a class; every row Hibernate reads from the employee table becomes one Employee object.',
    'Spring beans: a @Service class is a blueprint; by default Spring creates exactly one object (singleton scope) and shares it with every class that needs it.',
    'DTOs and records: record EmployeeResponse(Long id, String name) {} defines a class; Jackson creates one object per JSON request/response.',
    'Each incoming HTTP request in Spring MVC gets its own HttpServletRequest object, while the controller object is shared, which is why controllers should not keep per-request data in fields.',
    'Domain modelling in enterprise apps (Order, OrderLine, Customer) is about deciding which classes exist and how their objects refer to each other.',
  ],
  interview: [
    {
      q: 'What is the difference between a class and an object?',
      a: 'A class is a blueprint or template. It is a compile-time definition of fields and methods, loaded once by the JVM. An object is a runtime instance of that class, created with new, stored on the heap with its own copy of the instance fields. One class can have many objects.',
      followUps: ['Where is a class stored vs. where is an object stored?', 'Does a class occupy memory?', 'Can you create an object of an abstract class?'],
    },
    {
      q: 'In how many ways can you create an object in Java?',
      a: 'The main ways are: the new keyword; reflection (Class.getDeclaredConstructor().newInstance()); clone() on a Cloneable object; deserialization (ObjectInputStream.readObject()); and factory methods such as List.of() or LocalDate.of(), which use one of the others internally. Frameworks like Spring and Hibernate mostly use reflection.',
      followUps: ['Does clone() call the constructor?', 'Does deserialization call the class\'s constructor?'],
    },
    {
      q: 'What is the difference between == and equals() for objects?',
      a: '== compares references: it is true only if both variables point to the same object. equals() is a method meant to compare logical content. The default Object.equals() also uses ==, so you must override it (together with hashCode()) for content comparison. String, Integer and records already override it.',
      followUps: ['Why must hashCode() be overridden when equals() is?', 'What happens if you put such objects into a HashSet without overriding them?'],
    },
    {
      q: 'What are instance variables, and what default values do they get?',
      a: 'Instance variables are fields declared in a class without static. Each object has its own copy. If not explicitly set, they get default values: 0 / 0.0 for numbers, false for boolean, \'\\u0000\' for char and null for references. Local variables, by contrast, get no default and must be assigned before use.',
      followUps: ['What is the difference between an instance variable and a static variable?', 'Why do local variables not get default values?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is a class in Java?',
      options: ['A blueprint that defines fields and methods for objects', 'A running instance stored on the heap', 'A variable that holds a number', 'A special kind of loop'], answer: 0,
      explanation: 'A class is the template; objects are created from it.',
      whyWrong: ['', 'That describes an object.', 'A class is a type, not a variable.', 'Loops are control statements, unrelated.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword creates a new object?',
      options: ['class', 'create', 'new', 'object'], answer: 2,
      explanation: 'new allocates memory for the object and calls a constructor.',
      whyWrong: ['class declares a class, it does not create objects.', 'create is not a Java keyword.', '', 'object is not a Java keyword.'],
    },
    {
      difficulty: 'BASIC', question: 'Where are objects created with new stored?',
      options: ['Stack', 'Heap', 'In the .class file', 'CPU registers'], answer: 1,
      explanation: 'Objects live on the heap; the reference variable usually lives on the stack (for local variables).',
      whyWrong: ['The stack holds local variables and references, not the objects themselves.', '', 'The .class file holds bytecode, not runtime objects.', 'Registers are managed by the JVM/CPU, not used to store objects.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Box { int size; }

Box a = new Box();
a.size = 5;
Box b = a;
b.size = 9;
System.out.println(a.size);`,
      options: ['5', '0', 'Compilation error', '9'], answer: 3,
      explanation: 'b = a copies the reference. a and b point to the same Box, so changing b.size changes what a sees.',
      whyWrong: ['There is only one object, and its size was changed to 9.', 'size was set explicitly; 0 is only the default.', 'The code is valid.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Person { String name; int age; boolean active; }

Person p = new Person();
System.out.println(p.name + " " + p.age + " " + p.active);`,
      options: ['null 0 false', '"" 0 false', 'Compilation error: fields not initialised', 'NullPointerException'], answer: 0,
      explanation: 'Instance fields get default values: null for references, 0 for int, false for boolean. Concatenating null prints "null".',
      whyWrong: ['', 'String fields default to null, not the empty string.', 'Only local variables must be initialised; fields get defaults.', 'Printing a null reference with + is fine; NPE only happens if you call a method on it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How many Car objects are created?',
      code: `Car a = new Car();
Car b = new Car();
Car c = a;
Car d;`,
      options: ['4', '2', '3', '1'], answer: 1,
      explanation: 'Only "new" creates objects. c = a copies a reference and d is just a declaration.',
      whyWrong: ['Declarations and assignments do not create objects.', '', 'c points to the same object as a.', 'There are two separate new calls.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Pt { int x; Pt(int x) { this.x = x; } }

Pt p1 = new Pt(1);
Pt p2 = new Pt(1);
System.out.println((p1 == p2) + " " + p1.equals(p2));`,
      options: ['true true', 'true false', 'false false', 'false true'], answer: 2,
      explanation: 'They are two different objects, so == is false. Pt does not override equals(), so Object.equals() is used, which is also a reference comparison: false.',
      whyWrong: ['Two new calls produce two different objects.', '== cannot be true for two different objects.', '', 'Without overriding equals(), the default compares references, not x.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Counter {
    static int total;
    int mine;
    Counter() { total++; mine++; }
}

Counter c1 = new Counter();
Counter c2 = new Counter();
Counter c3 = new Counter();
System.out.println(Counter.total + " " + c3.mine);`,
      options: ['1 1', '3 3', '1 3', '3 1'], answer: 3,
      explanation: 'static total is shared by all objects and is incremented three times. mine is an instance field; each object has its own copy, so c3.mine is 1.',
      whyWrong: ['total is shared, so it reaches 3.', 'mine is per object; each starts at 0 and goes to 1.', 'This swaps the two values.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about classes and objects is correct?',
      options: ['Each object gets its own copy of every method\'s bytecode', 'A class is loaded once; each object has its own instance fields but shares the class\'s methods', 'Objects are created when the class is compiled', 'A class can have only one object'], answer: 1,
      explanation: 'Method bytecode exists once per class in Metaspace. Each object stores only its own instance field values (plus a header pointing to its class).',
      whyWrong: ['Methods are not copied per object; "this" tells the method which object to work on.', '', 'Objects are created at runtime with new, not at compile time.', 'A class can have any number of objects (unless you design a Singleton).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which of these does NOT create a new object?',
      options: ['new Employee()', 'Deserializing an Employee with ObjectInputStream.readObject()', 'Calling clone() on a Cloneable Employee', 'Declaring a variable: Employee e;'], answer: 3,
      explanation: 'A declaration only creates a reference variable. new, deserialization and clone() all produce new objects.',
      whyWrong: ['new always creates an object.', 'Deserialization builds a new object from bytes.', 'clone() returns a new copy.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Class', meaning: 'Blueprint/template defining the fields and methods of a type.' },
    { term: 'Object', meaning: 'A runtime instance of a class, created with new and stored on the heap.' },
    { term: 'Reference variable', meaning: 'A variable that holds the address (reference) of an object, not the object itself.' },
    { term: 'Instance variable', meaning: 'Non-static field; every object has its own copy.' },
    { term: 'Instance method', meaning: 'Non-static method that works on a specific object, available through "this".' },
  ],
  importantNotes: [
    'Class = logical entity (blueprint); object = physical entity (occupies heap memory).',
    'Only new (or reflection, clone, deserialization) creates objects; assignment copies references.',
    'Instance fields get default values; local variables do not.',
    '== compares references; override equals() and hashCode() to compare contents.',
    'An object with no remaining references is eligible for garbage collection.',
  ],
  quickRevision: [
    'Car c = new Car(); → reference c on the stack, Car object on the heap.',
    'Each object has its own state; methods are shared per class.',
    'Car d = c; → same object, two names.',
    'Defaults: 0, 0.0, false, \'\\u0000\', null.',
    'JPA: one row = one entity object. Spring: one singleton bean object per class by default.',
  ],
}
