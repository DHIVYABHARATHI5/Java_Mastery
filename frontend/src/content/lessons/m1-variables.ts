import type { Lesson } from '../types'

export const variables: Lesson = {
  slug: 'm1-variables',
  readMinutes: 16,
  kidExplanation:
    'A variable is like a labelled box. You write a name on the box, like "score", and put something inside it, like the number 10. Later you can open the box to see what is inside, or take the old thing out and put a new thing in. Java is strict: a box made for numbers can only hold numbers, and a box made for words can only hold words.',
  simplerExplanation:
    'Think of the lockers at school. Each locker has a name tag (the variable name), a size that decides what fits inside (the data type), and something stored in it (the value). Some lockers are yours alone (instance variables — each student has one). One locker is shared by the whole class, like the class notice board (a static variable). And some things you only hold in your hand while doing one task, then throw away (local variables).',
  definition:
    'A variable is a named memory location that stores a value of a specific data type. Its value can change during program execution. Java has three kinds of variables: local variables (declared inside a method or block), instance variables (declared inside a class but outside methods, one copy per object) and static variables (declared with the static keyword, one copy per class shared by all objects).',
  why: [
    'Programs need to remember data — user input, totals, counters, names — and variables are how they do it.',
    'Choosing local vs instance vs static decides whether data belongs to one method call, one object, or the whole class.',
    'Understanding default values and scope explains many compile errors ("might not have been initialized", "cannot find symbol").',
    'Interviewers frequently ask the difference between local, instance and static variables, and where each is stored in memory.',
    'Static vs instance variable bugs (shared state) are a common cause of real production issues, especially with multiple threads.',
  ],
  realWorld: {
    title: 'A school and its students',
    text: 'The school name "Green Valley" is the same for every student — that is a static variable (one copy, shared). Each student has their own name and marks — those are instance variables (one copy per student object). When a teacher is adding up bonus marks on a scratch paper, that scratch paper is thrown away after the calculation — that is a local variable (exists only while the method runs).',
  },
  internal: [
    'Declaring a variable tells the compiler its type and name: int age; Initialising gives it a first value: age = 21; You can do both at once: int age = 21;',
    'Local variables live in the stack frame of the method that is running. When the method finishes, the frame is removed and the local variables disappear.',
    'Instance variables live inside the object on the heap. Every new object gets its own copy.',
    'Static variables belong to the class, not to any object. There is only one copy, created when the class is loaded, and shared by all objects.',
    'Instance and static variables get default values automatically (0, 0.0, false, \\u0000 for char, null for objects). Local variables get NO default — the compiler forces you to assign them before use.',
    'Scope: a variable is visible only inside the { } block where it is declared. A loop variable declared in for (int i ...) is gone after the loop.',
    'var (Java 10+) lets the compiler infer the type of a local variable from the value on the right: var count = 5; makes count an int. It works only for local variables that are initialised.',
  ],
  syntax: {
    code: `class Account {
    static String bank = "SBI";      // static variable
    double balance;                   // instance variable

    void deposit(double amount) {     // amount = parameter (local)
        double fee = 2.0;             // local variable
        var newBalance = balance + amount - fee;   // local, type inferred
        balance = newBalance;
    }
}`,
    note: 'Syntax: dataType name = value; — for example int count = 0;',
  },
  example: {
    title: 'Local, instance and static variables together',
    code: `public class Student {
    static String school = "Green Valley";  // static variable
    String name;                             // instance variable
    int marks;                               // instance variable

    public static void main(String[] args) {
        Student s1 = new Student();
        s1.name = "Asha";
        Student s2 = new Student();
        s2.name = "Ravi";
        s2.marks = 90;
        int bonus = 5;                       // local variable
        var total = s2.marks + bonus;        // local, inferred as int
        System.out.println(s1.name + " " + s1.marks + " " + school);
        System.out.println(s2.name + " " + total + " " + school);
        Student.school = "Sunrise";
        System.out.println(s1.name + " and " + s2.name + " now at " + Student.school);
    }
}`,
    output: `Asha 0 Green Valley
Ravi 95 Green Valley
Asha and Ravi now at Sunrise`,
    lineByLine: [
      { lines: '2', text: 'A static variable: only one copy, shared by all Student objects.' },
      { lines: '3-4', text: 'Instance variables: every Student object gets its own name and marks. Not initialised, so they get defaults (null and 0).' },
      { lines: '7-8', text: 'Creates the first object and sets its name. Its marks stays at the default 0.' },
      { lines: '9-11', text: 'Creates a second object with its own name and marks = 90.' },
      { lines: '12', text: 'A local variable inside main. It must be given a value before use.' },
      { lines: '13', text: 'var lets the compiler infer the type. 90 + 5 is an int, so total is an int with value 95.' },
      { lines: '14', text: 'Prints s1: name "Asha", marks 0 (default), and the shared school.' },
      { lines: '15', text: 'Prints s2: name "Ravi", total 95, and the same shared school.' },
      { lines: '16-17', text: 'Changing the static variable once changes it for every object, because there is only one copy.' },
    ],
  },
  execution: [
    'The JVM loads the Student class. The static variable school is created once and set to "Green Valley".',
    'main starts. A stack frame is created for main to hold its local variables (args, s1, s2, bonus, total).',
    'new Student() creates an object on the heap with name = null and marks = 0. s1 (on the stack) holds a reference to it.',
    'A second object is created for s2 and its fields are set to "Ravi" and 90.',
    'bonus = 5 and total = 95 are stored in main\'s stack frame.',
    'The first two println calls print the values. Both read the same static school.',
    'Student.school = "Sunrise" changes the single shared copy, so the last line shows "Sunrise" for everyone.',
    'main ends: its stack frame is removed. The objects become unreachable and can be garbage collected.',
  ],
  diagram: {
    title: 'Where each kind of variable lives',
    ascii: `   STACK (main frame)          HEAP
 ┌───────────────────┐   ┌──────────────────────┐
 │ bonus = 5         │   │ Student object #1    │
 │ total = 95        │   │  name = "Asha"       │
 │ s1 ───────────────┼──▶│  marks = 0           │
 │ s2 ───────────────┼─┐ └──────────────────────┘
 └───────────────────┘ │ ┌──────────────────────┐
                       └▶│ Student object #2    │
   CLASS LEVEL           │  name = "Ravi"       │
 ┌───────────────────┐   │  marks = 90          │
 │ static school     │   └──────────────────────┘
 │  = "Sunrise"      │  (one copy, shared)
 └───────────────────┘`,
  },
  mistakes: [
    { mistake: 'Using a local variable before giving it a value: int x; System.out.println(x);', fix: 'Local variables have no default value. Initialise them: int x = 0;' },
    { mistake: 'Using a loop variable after the loop: for (int i = 0; i < 3; i++) {} System.out.println(i);', fix: 'i only exists inside the loop. Declare it before the loop if you need it afterwards.' },
    { mistake: 'Accessing an instance variable directly from static main: System.out.println(marks);', fix: 'Create an object first (new Student().marks) or make the variable static if it truly belongs to the class.' },
    { mistake: 'Making a variable static just to "fix" the compile error above.', fix: 'Static means shared by all objects. Per-object data (name, marks) must stay instance variables.' },
    { mistake: 'Writing var x; or var y = null;', fix: 'var needs an initialiser with a clear type. Write var x = 10; or give an explicit type.' },
    { mistake: 'Declaring the same local name twice in one scope: int a = 1; int a = 2;', fix: 'A name can be declared only once per scope. Just reassign: a = 2;' },
  ],
  realTimeUsage: [
    'Instance variables hold entity data in Spring Boot apps: an Order object has orderId, amount, status.',
    'Static final variables hold constants: static final int MAX_LOGIN_ATTEMPTS = 3;',
    'Static loggers in almost every class: private static final Logger log = LoggerFactory.getLogger(OrderService.class);',
    'Local variables hold temporary results inside service methods, like a computed discount or a loop counter.',
    'var is used in modern codebases to shorten long generic types: var map = new HashMap<String, List<Order>>();',
  ],
  interview: [
    {
      q: 'What is the difference between local, instance and static variables?',
      a: 'Local variables are declared inside a method or block, live on the stack, exist only while the method runs and have no default value. Instance variables are declared in the class outside methods, live inside each object on the heap, and get default values; each object has its own copy. Static variables are declared with static, belong to the class, have one shared copy, are created when the class loads, and also get default values.',
      followUps: ['Can a static method use an instance variable?', 'Where are static variables stored?'],
    },
    {
      q: 'Why do local variables not get default values?',
      a: 'It is a safety design. Forgetting to initialise a local variable is almost always a bug, so the compiler forces you to assign it before use ("variable might not have been initialized"). Fields get defaults because an object can be created before every field is set.',
      followUps: ['What are the default values of instance variables?'],
    },
    {
      q: 'What is variable shadowing?',
      a: 'When a local variable or parameter has the same name as an instance variable, the local one "hides" the field inside that method. You access the field with this.name. This is why constructors commonly write this.name = name;',
      followUps: ['What does the this keyword refer to?', 'Can a local variable shadow another local variable?'],
    },
    {
      q: 'What is var in Java? Is it dynamic typing?',
      a: 'var (Java 10) is local variable type inference. The compiler infers the type from the initialiser at compile time; the variable is still statically typed and cannot later hold a different type. It is allowed only for local variables (including for-loop variables) with an initialiser — not for fields, method parameters or return types.',
      followUps: ['Why does var x = null; fail?', 'Is var a keyword?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which kind of variable does NOT get a default value?',
      options: ['Instance variable', 'Static variable', 'Local variable', 'Array element'], answer: 2,
      explanation: 'Local variables must be explicitly initialised before use. Fields and array elements get defaults.',
      whyWrong: ['Instance variables get defaults (0, false, null...).', 'Static variables also get defaults.', '', 'Array elements are given default values when the array is created.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default value of an instance variable of type int?',
      options: ['0', 'null', 'undefined', 'Garbage value'], answer: 0,
      explanation: 'Numeric fields default to 0 (or 0.0), boolean to false, char to \\u0000 and references to null.',
      whyWrong: ['', 'null is the default only for reference types, not primitives.', 'Java has no undefined.', 'Java never gives garbage values; that happens in C.'],
    },
    {
      difficulty: 'BASIC', question: 'You create 5 objects of a class that has one static variable. How many copies of that static variable exist?',
      options: ['5', '0', '6', '1'], answer: 3,
      explanation: 'A static variable belongs to the class, so there is exactly one copy no matter how many objects exist.',
      whyWrong: ['That would be true for an instance variable.', 'It exists as soon as the class is loaded.', 'There is no extra copy per object.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `public class Test {
    public static void main(String[] args) {
        int x;
        System.out.println(x);
    }
}`,
      options: ['Prints 0', 'Compilation error: variable x might not have been initialized', 'Prints null', 'Runtime exception'], answer: 1,
      explanation: 'x is a local variable, so it has no default value. The compiler refuses to use it before assignment.',
      whyWrong: ['Only fields get the default 0.', '', 'int is primitive; it can never be null.', 'The problem is caught at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Counter {
    static int count = 0;
    int id;
    Counter() { count++; id = count; }

    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        Counter c = new Counter();
        System.out.println(a.id + " " + c.id + " " + Counter.count);
    }
}`,
      options: ['1 1 1', '3 3 3', '1 3 3', '0 2 3'], answer: 2,
      explanation: 'count is shared, so it becomes 1, 2, 3. Each object saves the current count in its own id: a.id = 1, c.id = 3. Counter.count is 3.',
      whyWrong: ['count is static, so it keeps increasing.', 'id is an instance variable; a keeps its own value 1.', '', 'count++ runs before id = count, so ids start at 1.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `for (int i = 0; i < 3; i++) {
}
System.out.println(i);`,
      options: ['Prints 3', 'Prints 2', 'Prints 0', 'Compilation error: cannot find symbol'], answer: 3,
      explanation: 'i is declared inside the for statement, so its scope ends with the loop.',
      whyWrong: ['It would print 3 only if i were declared before the loop.', 'i is not accessible after the loop.', 'i is not accessible after the loop.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Shadow {
    int x = 10;

    void show() {
        int x = 20;
        System.out.println(x + " " + this.x);
    }

    public static void main(String[] args) {
        new Shadow().show();
    }
}`,
      options: ['20 10', '10 10', '20 20', 'Compilation error: x is already defined'], answer: 0,
      explanation: 'The local x shadows the field inside show(). x means the local (20); this.x means the field (10).',
      whyWrong: ['', 'Plain x refers to the nearest (local) variable.', 'this.x always refers to the instance field.', 'A local variable may have the same name as a field.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which of these does NOT compile (Java 11)?',
      options: ['var a = 10;', 'var list = new java.util.ArrayList<String>();', 'var x = null;', 'for (var i = 0; i < 3; i++) { }'], answer: 2,
      explanation: 'null has no useful type, so the compiler cannot infer what x should be ("cannot infer type for local variable x").',
      whyWrong: ['The type is inferred as int.', 'The type is inferred as ArrayList<String>.', '', 'var is allowed for loop variables.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens?',
      code: `public class Test {
    int count = 5;

    public static void main(String[] args) {
        System.out.println(count);
    }
}`,
      options: ['Prints 5', 'Prints 0', 'Compilation error: non-static variable count cannot be referenced from a static context', 'Runtime NullPointerException'], answer: 2,
      explanation: 'main is static and runs without any object. count belongs to an object, so you need new Test().count.',
      whyWrong: ['There is no object whose count could be printed.', 'The code does not compile.', '', 'It fails at compile time, not at runtime.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Where are these variables stored in memory?',
      options: ['All on the heap', 'Local → stack; instance → inside the object on the heap; static → one copy per class', 'Local → heap; instance → stack; static → stack', 'All on the stack'], answer: 1,
      explanation: 'Local variables live in the method\'s stack frame. Instance variables are part of the object on the heap. Static variables belong to the class (stored with the class data, one copy).',
      whyWrong: ['Local variables are kept in stack frames.', '', 'It is the opposite for local and instance variables.', 'Objects and their fields live on the heap.'],
    },
  ],
  keyDefinitions: [
    { term: 'Variable', meaning: 'A named memory location holding a value of a fixed type.' },
    { term: 'Local variable', meaning: 'Declared inside a method/block; on the stack; no default value.' },
    { term: 'Instance variable', meaning: 'Declared in a class, outside methods, without static; one copy per object.' },
    { term: 'Static variable', meaning: 'Declared with static; one copy per class, shared by all objects.' },
    { term: 'Scope', meaning: 'The region of code (between { and }) where a variable can be used.' },
    { term: 'var', meaning: 'Local variable type inference (Java 10+); type decided at compile time.' },
  ],
  importantNotes: [
    'Defaults for fields: 0 / 0.0 / false / \\u0000 / null. Local variables: no default.',
    'Access static variables with the class name (Student.school), not via an object.',
    'A static method cannot directly use instance variables.',
    'var is not dynamic typing — the type is fixed at compile time.',
    'Static mutable variables are shared across threads — be careful in web applications.',
  ],
  quickRevision: [
    'Three kinds: local, instance, static.',
    'Local → stack, method lifetime. Instance → heap, object lifetime. Static → class lifetime.',
    'Scope = the nearest enclosing { } block.',
    'this.x accesses a field shadowed by a local x.',
    'var needs an initialiser; not allowed for fields or parameters.',
  ],
}
