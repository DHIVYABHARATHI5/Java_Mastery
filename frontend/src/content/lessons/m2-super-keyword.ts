import type { Lesson } from '../types'

export const superKeyword: Lesson = {
  slug: 'm2-super-keyword',
  readMinutes: 18,
  kidExplanation:
    'Imagine your mother makes a sandwich in her special way, and you learned it from her. One day you want to make it "Mom\'s way, plus extra cheese". So you say: "First do it the way Mom does it, then I add cheese." In Java, "super" means "my parent". super.makeSandwich() means "do it the parent\'s way". And before you were born, your parents had to exist first. That is why a child object always calls super(...) to build the parent part first.',
  simplerExplanation:
    'Think of "this" as "me" and "super" as "my parent". If you and your father both have a toolbox, "my toolbox" is yours and "my father\'s toolbox" is his. super lets the child class open the parent\'s toolbox even when the child has its own toolbox with the same name. Another example: a new version of an app. Version 2 says "do everything Version 1 did when saving, then also back up to the cloud". Version 2 calls super.save() and then adds the backup step.',
  definition:
    'super is a reference used inside a subclass to refer to the members of its immediate parent class. It has three uses: super.field accesses a parent field hidden by a child field, super.method() calls the parent\'s version of an overridden method, and super(...) calls a parent constructor from a child constructor. Like this, super cannot be used in a static context.',
  why: [
    'To reuse the parent\'s logic in an overridden method instead of copying it: call super.method() and then add extra steps.',
    'To pass values up to the parent constructor, so the parent can initialise its own (often private) fields: super(name, salary).',
    'To reach a parent field when the child has a field with the same name (field hiding).',
    'Every Java constructor chain must reach the parent, so understanding super() explains constructor execution order, a favourite interview topic.',
    'Real code uses it constantly: custom exceptions call super(message), and overridden framework methods often call super first.',
  ],
  realWorld: {
    title: 'Getting a promotion at work',
    text: 'When Asha is promoted from Employee to Manager, HR does not create a new person. The Manager record is built on top of her Employee record: first the Employee details are filled (super(...)), then the Manager-only details like team size are added. When she describes her job, she says "I do everything an employee does (super.describe()), and I also lead a team."',
  },
  internal: [
    'super is not a separate object. There is only one object on the heap. super simply tells the compiler "start looking for this member in the parent class, not in the current class".',
    'super.method() is compiled to an invokespecial bytecode instruction. That means it is NOT dynamically dispatched: it always calls the parent\'s implementation, even if the object is a subclass that overrides it again.',
    'super.field reads the field declared in the parent. Fields are never overridden; a child field with the same name only hides the parent field, and both exist inside the object.',
    'super(...) calls a parent constructor. If a constructor does not start with this(...) or super(...), the compiler inserts super() automatically. If the parent has no accessible no-arg constructor, that insertion fails and you get a compile error.',
    'In Java 17/21, super(...) must be the first statement in the constructor, and a constructor can have either this(...) or super(...) but not both. Java 25 (JEP 513, flexible constructor bodies) allows statements before super(...), such as argument validation, as long as they do not use the object under construction.',
    'Because the parent constructor runs first, the parent part of the object is fully initialised before the child constructor body runs. But be careful: if the parent constructor calls an overridable method, the child\'s override runs while the child\'s fields still hold default values.',
    'super only reaches the immediate parent. super.super.method() is not valid Java. To use a grandparent\'s behaviour, the parent must expose it.',
    'In interfaces, InterfaceName.super.method() is the related syntax for calling a specific default method from an implementing class.',
    'super cannot be used in static methods or static blocks, because there is no current object.',
  ],
  syntax: {
    code: `class Child extends Parent {
    Child(int a, int b) {
        super(a);              // 1. call parent constructor (first statement)
        // child initialisation
    }

    @Override
    void work() {
        super.work();          // 2. call parent's version of the method
        // extra child behaviour
    }

    void show() {
        System.out.println(super.value);  // 3. access parent's (hidden) field
    }
}`,
    note: 'super = immediate parent. super(...) only in constructors; super.x and super.m() in any instance method.',
  },
  example: {
    title: 'Manager uses super(...), super.describe() and super.name',
    code: `class Person {
    String name = "Person-field";
    String role;

    Person(String role) {
        this.role = role;
        System.out.println("Person(" + role + ") constructor");
    }

    void describe() {
        System.out.println("I am a " + role);
    }
}

class Manager extends Person {
    String name = "Manager-field";
    int teamSize;

    Manager(int teamSize) {
        super("Manager");
        this.teamSize = teamSize;
        System.out.println("Manager(" + teamSize + ") constructor");
    }

    @Override
    void describe() {
        super.describe();
        System.out.println("I lead " + teamSize + " people");
    }

    void showNames() {
        System.out.println("name       = " + name);
        System.out.println("super.name = " + super.name);
    }
}

public class SuperDemo {
    public static void main(String[] args) {
        Manager m = new Manager(5);
        m.describe();
        m.showNames();
    }
}`,
    output: `Person(Manager) constructor
Manager(5) constructor
I am a Manager
I lead 5 people
name       = Manager-field
super.name = Person-field`,
    lineByLine: [
      { lines: '1-3', text: 'Parent class Person with a name field (demo value) and a role.' },
      { lines: '5-8', text: 'The only Person constructor needs a role. Since there is no no-arg constructor, every subclass must call super(someRole).' },
      { lines: '10-12', text: 'describe() prints the role. Manager will extend this behaviour.' },
      { lines: '15', text: 'Manager IS-A Person.' },
      { lines: '16', text: 'Manager declares its own name field. It hides Person\'s name; both fields exist in the object.' },
      { lines: '19-23', text: 'Constructor: super("Manager") runs Person\'s constructor first (it must be the first statement in Java 17/21). Then the child\'s own field is set.' },
      { lines: '25-29', text: 'Overrides describe(). super.describe() runs the parent\'s version ("I am a Manager"), then the child adds its extra line.' },
      { lines: '32', text: 'Plain name means this.name: the Manager field.' },
      { lines: '33', text: 'super.name reads the hidden field declared in Person.' },
      { lines: '39', text: 'Creates one Manager object. Person\'s constructor runs before Manager\'s body.' },
      { lines: '40', text: 'Calls Manager.describe(), which calls Person.describe() through super.' },
      { lines: '41', text: 'Shows the difference between the child field and the parent field.' },
    ],
  },
  execution: [
    'main() calls new Manager(5). One object is allocated with both name fields (null), role (null) and teamSize (0).',
    'Manager(int) starts; its first statement super("Manager") jumps to Person(String).',
    'Person(String) calls Object() implicitly, then runs Person\'s field initialiser (Person.name = "Person-field"), sets role = "Manager" and prints "Person(Manager) constructor".',
    'Back in Manager(int): Manager\'s field initialiser runs (Manager.name = "Manager-field"), then teamSize = 5, and "Manager(5) constructor" is printed.',
    'm.describe() runs Manager.describe(). Its first line super.describe() runs Person.describe(): "I am a Manager". Then "I lead 5 people".',
    'm.showNames(): name resolves to Manager\'s field ("Manager-field"); super.name resolves to Person\'s field ("Person-field").',
  ],
  diagram: {
    title: 'this vs super inside one object',
    ascii: `            HEAP: ONE Manager object
   ┌───────────────────────────────┐
   │ Person part                   │
   │   name = "Person-field"       │ ◀── super.name
   │   role = "Manager"            │
   │   describe()                  │ ◀── super.describe()
   ├───────────────────────────────┤
   │ Manager part                  │
   │   name = "Manager-field"      │ ◀── name / this.name
   │   teamSize = 5                │
   │   describe()  (override)      │ ◀── describe() / this.describe()
   └───────────────────────────────┘

  new Manager(5)
     └─ Manager(int)
          └─ super("Manager")  ──▶ Person(String)
                                     └─ super() ──▶ Object()
     order of completion: Object -> Person -> Manager`,
  },
  mistakes: [
    { mistake: 'Not calling super(...) when the parent has only parameterized constructors.', fix: 'The compiler inserts super(), which does not exist, and reports "constructor X in class X cannot be applied to given types". Call super(args) explicitly.' },
    { mistake: 'Writing super(...) after other statements in a constructor (Java 17/21).', fix: 'super(...) must be the first statement. Move it to the top (validation can go into a static helper used in the argument).' },
    { mistake: 'Trying to use both this(...) and super(...) in one constructor.', fix: 'Pick one. The constructor you chain to with this(...) will call super(...).' },
    { mistake: 'Writing super.super.method() to reach the grandparent.', fix: 'Not allowed. super only reaches the immediate parent. Redesign so the parent exposes what you need.' },
    { mistake: 'Forgetting super.method() in an override when the parent\'s behaviour is still needed (for example skipping validation or cleanup done by the parent).', fix: 'Read the parent\'s contract. Many frameworks document "subclasses must call super". Call it first (or last, as documented).' },
    { mistake: 'Using super in a static method.', fix: 'Static methods have no object, so super and this are not available there.' },
  ],
  realTimeUsage: [
    'Custom exceptions in Spring Boot: public ResourceNotFoundException(String message) { super(message); } passes the message to RuntimeException so getMessage() and the @ExceptionHandler response can use it.',
    'JPA entities that extend a @MappedSuperclass BaseEntity call super(...) to set inherited fields, and equals/hashCode/toString implementations sometimes include super.toString().',
    'Overriding framework methods: a class extending ResponseEntityExceptionHandler can override handleMethodArgumentNotValid() and call super.handleMethodArgumentNotValid(...) to keep the default response while adding logging.',
    'Spring Security custom filters extend OncePerRequestFilter; subclasses of GenericFilterBean or WebSecurity helper classes often call super methods to keep default behaviour.',
    'Lombok @EqualsAndHashCode(callSuper = true) and @ToString(callSuper = true) generate code that calls super.equals(), super.hashCode() and super.toString() so parent fields are included.',
  ],
  interview: [
    {
      q: 'What are the uses of the super keyword?',
      a: 'super refers to the immediate parent class. super.field accesses a parent field hidden by a child field; super.method() calls the parent\'s implementation of an overridden method; super(...) calls a parent constructor from a child constructor and must be the first statement (in Java 17/21). It cannot be used in static contexts.',
      followUps: ['What is the difference between this and super?', 'Can you call super.super.method()?'],
    },
    {
      q: 'What happens if you do not write super() in a constructor?',
      a: 'If the constructor does not start with this(...) or super(...), the compiler inserts super() automatically, which calls the parent\'s no-arg constructor. If the parent has no accessible no-arg constructor (for example it only has Person(String role)), compilation fails, and you must call the right parent constructor explicitly.',
      followUps: ['In what order are constructors executed in a 3-level hierarchy?', 'Does the default constructor generated by the compiler call super()?'],
    },
    {
      q: 'Can a constructor have both this() and super()?',
      a: 'No. Both must be the first statement, so only one can appear. It is also unnecessary: if a constructor calls this(...), the target constructor eventually calls super(...), so the parent is initialised exactly once in every chain.',
      followUps: ['What changed in Java 25 with flexible constructor bodies?', 'What is "recursive constructor invocation"?'],
    },
    {
      q: 'What is printed if a parent constructor calls a method that the child overrides?',
      a: 'The child\'s override runs, because method calls are dynamically dispatched even during construction. But at that moment the child\'s constructor and field initialisers have not run yet, so the child\'s fields still have default values (0, null, false). This is a classic bug, which is why you should not call overridable methods from constructors (Effective Java advice).',
      followUps: ['How can you prevent this problem?', 'Would it be different if the method were private or final?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does super refer to?',
      options: ['The current object\'s own class members', 'The members of the immediate parent class', 'Always the Object class', 'Static members of the class'], answer: 1,
      explanation: 'super points to the parent-class part of the current object.',
      whyWrong: ['That is this.', '', 'It is the immediate parent, which is Object only if the class extends nothing else.', 'super is an instance concept; it cannot be used in static code.'],
    },
    {
      difficulty: 'BASIC', question: 'In Java 17/21, where must super(...) appear in a constructor?',
      options: ['As the first statement', 'As the last statement', 'Anywhere in the constructor', 'Inside a static block'], answer: 0,
      explanation: 'A call to super(...) must be the first statement of the constructor (Java 25 relaxes this a little with flexible constructor bodies).',
      whyWrong: ['', 'It cannot come after other statements in Java 17/21.', 'Position matters; javac reports "call to super must be first statement".', 'Static blocks cannot call constructors with super(...).'],
    },
    {
      difficulty: 'BASIC', question: 'What happens if a constructor does not call this(...) or super(...) explicitly?',
      options: ['A compilation error always occurs', 'The parent constructor is skipped', 'A runtime exception is thrown', 'The compiler inserts super() automatically'], answer: 3,
      explanation: 'The compiler adds super() as the first statement, so the parent\'s no-arg constructor runs.',
      whyWrong: ['It only fails if the parent has no accessible no-arg constructor.', 'The parent part is always initialised.', 'Nothing happens at runtime because of this.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class A { int x = 10; }
class B extends A {
    int x = 20;
    void print() { System.out.println(x + " " + super.x); }
}
new B().print();`,
      options: ['10 20', '20 20', '20 10', '10 10'], answer: 2,
      explanation: 'x means B\'s own field (20). super.x reads the hidden field from A (10).',
      whyWrong: ['The order is reversed.', 'super.x reads A\'s field, not B\'s.', '', 'Plain x refers to B\'s field.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class A { void m() { System.out.print("A"); } }
class B extends A {
    void m() {
        super.m();
        System.out.print("B");
    }
}
new B().m();`,
      options: ['B', 'AB', 'BA', 'A'], answer: 1,
      explanation: 'B.m() first calls A\'s version through super.m(), then prints B.',
      whyWrong: ['super.m() also runs A\'s version.', '', 'super.m() is called before printing B.', 'B\'s print also runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class A { void m() { } }
class B extends A {
    static void test() {
        super.m();
    }
}`,
      options: ['It calls A.m()', 'It calls B.m()', 'NullPointerException at runtime', 'Compilation error: non-static variable super cannot be referenced from a static context'], answer: 3,
      explanation: 'Static methods have no current object, so super (like this) is not available there.',
      whyWrong: ['It does not compile.', 'It does not compile.', 'It is caught at compile time.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class A { String n() { return "A"; } }
class B extends A { String n() { return "B"; } }
class C extends B { String n() { return super.n() + "C"; } }

System.out.println(new C().n());`,
      options: ['AC', 'BC', 'ABC', 'C'], answer: 1,
      explanation: 'super only reaches the immediate parent. In C, super.n() calls B.n(), which returns "B" and does not call A.',
      whyWrong: ['super does not skip B to reach A.', '', 'B.n() does not call super.n(), so A is never involved.', 'super.n() adds "B" before "C".'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Parent {
    Parent() { show(); }
    void show() { System.out.println("Parent show"); }
}
class Child extends Parent {
    int v = 5;
    void show() { System.out.println("Child show v=" + v); }
}
new Child();`,
      options: ['Parent show', 'Child show v=5', 'Child show v=0', 'Compilation error'], answer: 2,
      explanation: 'The Parent constructor runs first (via implicit super()), and show() is dynamically dispatched to Child.show(). Child\'s field initialiser (v = 5) has not run yet, so v is still 0.',
      whyWrong: ['The object is a Child, so the override runs even inside the Parent constructor.', 'v = 5 is assigned only after the parent constructor finishes.', '', 'Calling an overridable method from a constructor compiles; it is just risky.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does super(message) do in this Spring Boot custom exception?',
      code: `public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}`,
      options: ['Passes the message to RuntimeException\'s constructor so getMessage() returns it', 'Sends the message to the client automatically', 'Logs the message to the console', 'Makes the exception checked'], answer: 0,
      explanation: 'RuntimeException (via Throwable) stores the message. An @ExceptionHandler can then read ex.getMessage() to build the error response.',
      whyWrong: ['', 'Sending a response is done by an exception handler, not by super(message).', 'super(message) does not log anything.', 'It extends RuntimeException, so it stays unchecked.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Can a constructor contain both this(...) and super(...)?',
      options: ['Yes, in any order', 'Yes, if super(...) comes first', 'Only in abstract classes', 'No; only one explicit constructor call is allowed, and the this(...) chain will call super(...) anyway'], answer: 3,
      explanation: 'Every constructor makes exactly one explicit or implicit constructor call. Allowing both would initialise the parent twice.',
      whyWrong: ['javac rejects it.', 'javac still rejects it.', 'The rule is the same for all classes.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'super', meaning: 'A reference to the immediate parent-class part of the current object.' },
    { term: 'super(...)', meaning: 'A call to a parent constructor from a child constructor.' },
    { term: 'super.method()', meaning: 'Calls the parent\'s implementation of a method, even if the child overrides it.' },
    { term: 'Field hiding', meaning: 'A child field with the same name as a parent field; super.field reaches the parent one.' },
    { term: 'Implicit super()', meaning: 'The no-arg parent constructor call that the compiler inserts when none is written.' },
  ],
  importantNotes: [
    'super reaches only the immediate parent; super.super is invalid.',
    'super(...) is first in a constructor (Java 17/21) and cannot be combined with this(...).',
    'If you write no constructor call, super() is inserted automatically.',
    'super.method() is not polymorphic: it always runs the parent\'s version.',
    'super cannot be used in static methods.',
    'Avoid calling overridable methods from constructors.',
  ],
  quickRevision: [
    'this = current object; super = parent part of the current object.',
    'Three uses: super.field, super.method(), super(...).',
    'Constructor order: Object -> parent -> child.',
    'Custom exceptions: super(message).',
    'Lombok callSuper = true uses super.equals/hashCode/toString.',
  ],
}
