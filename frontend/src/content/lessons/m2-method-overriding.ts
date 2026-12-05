import type { Lesson } from '../types'

export const methodOverriding: Lesson = {
  slug: 'm2-method-overriding',
  readMinutes: 22,
  kidExplanation:
    'Grandma has a recipe for "make tea": boil water, add tea leaves, add milk and sugar. Your mother learned it from grandma, but she changed one step: she adds ginger too. When someone asks your mother to "make tea", she uses HER version, not grandma\'s. She did not invent a new name like "make ginger tea"; she kept the same name and replaced how it is done. Method overriding is exactly that: a child class keeps the same method name and inputs as the parent, but gives its own way of doing it.',
  simplerExplanation:
    'Your school has a rule book that says "At 1 pm, eat lunch". Your class teacher says "In OUR class, at 1 pm, eat lunch AND wash your hands first". Same time, same name of activity, but your class does it a little differently, and your class\'s rule is the one you follow. Another example: every phone has a "ringtone" setting with a default sound. When you choose your own song, you have overridden the default. The phone still calls it "ringtone", but it now plays your song.',
  definition:
    'Method overriding happens when a subclass provides its own implementation of an instance method that it inherits from its superclass (or an interface), using the same name and the same parameter list. The return type must be the same or a subtype (covariant return), the access cannot be more restrictive, and it cannot throw new or broader checked exceptions. Which version runs is decided at runtime by the actual object.',
  why: [
    'To change or specialise inherited behaviour: every Notification can send(), but EmailNotification sends an email and SmsNotification sends an SMS.',
    'It is the foundation of runtime polymorphism: code written against the parent type automatically runs the child\'s version.',
    'Every Java class overrides something from Object sooner or later: toString(), equals() and hashCode() are overridden in almost every entity and DTO.',
    'Frameworks call your code through methods you override: run() in a Thread subclass, configure-style hooks, handleXxx methods in exception handlers, and so on.',
    'Interviewers test the exact rules (access, exceptions, static, private, final, covariant return), so you must know them precisely.',
  ],
  realWorld: {
    title: 'Company leave policy',
    text: 'Head office publishes a policy method calculateLeave(employee) that gives everyone 12 days. The Chennai branch overrides it to give 14 days because of local holidays. When HR software processes a Chennai employee, it calls calculateLeave(employee) and automatically gets the Chennai rule. The branch is not allowed to make the policy "private" (narrower access) or demand extra paperwork the head-office rule never mentioned (broader checked exceptions). Callers who trusted the head-office contract must still be able to rely on it.',
  },
  internal: [
    'Overriding applies only to instance methods that are inherited and visible to the subclass. The child method must have the same name and the same parameter types (after generic erasure). If the parameters differ, it is overloading, not overriding.',
    'Return type: for primitives and void it must be exactly the same. For reference types it may be a subtype (covariant return, since Java 5): a parent returning Notification can be overridden by a child returning EmailNotification. Internally javac also generates a hidden "bridge method" with the old return type so old callers still work.',
    'Access modifier: can stay the same or become wider, never narrower. Order: private < default (package) < protected < public. protected → public is fine; public → protected is a compile error ("attempting to assign weaker access privileges").',
    'Checked exceptions: the overriding method may throw the same checked exceptions, narrower ones (subclasses), or none at all. It cannot add new or broader checked exceptions. Unchecked exceptions (RuntimeException and its subclasses) are unrestricted.',
    '@Override is an annotation that asks the compiler to verify that the method really overrides something. A typo like configur() or a wrong parameter type becomes a compile error ("method does not override or implement a method from a supertype") instead of a silent new method. It is optional but always recommended.',
    'final methods cannot be overridden ("overridden method is final"). private methods are not inherited, so a child method with the same name is a brand-new method, not an override. static methods belong to the class: a child static method with the same signature HIDES the parent one rather than overriding it.',
    'You cannot change static-ness: an instance method cannot override a static one ("overridden method is static") and a static method cannot hide an instance one ("overriding method is static").',
    'Inside the child, super.methodName() calls the parent\'s version. This is how you extend behaviour instead of fully replacing it. Constructors are never inherited, so they can never be overridden.',
  ],
  syntax: {
    code: `class Parent {
    protected Parent create() throws IOException { ... }
}

class Child extends Parent {
    @Override                                   // ask compiler to check
    public Child create() throws FileNotFoundException {
        // same name + same parameters
        // return type: Child is a subtype of Parent (covariant)  ✔
        // access: protected → public (wider)                    ✔
        // exception: FileNotFoundException is narrower          ✔
        Parent p = super.create();              // optionally reuse parent
        return new Child();
    }
}`,
    note: 'Same signature. Return type same or subtype. Access same or wider. Checked exceptions same, narrower or none. Not for static, private or final methods.',
  },
  example: {
    title: 'Notification hierarchy: @Override, wider access, covariant return, fewer exceptions, super and static hiding',
    code: `import java.io.IOException;

class Notification {
    protected String channel() {
        return "GENERIC";
    }

    Notification copy() {
        return new Notification();
    }

    static String type() {
        return "Notification";
    }

    void send(String msg) throws IOException {
        System.out.println("[" + channel() + "] " + msg);
    }
}

class EmailNotification extends Notification {
    @Override
    public String channel() {
        return "EMAIL";
    }

    @Override
    EmailNotification copy() {
        return new EmailNotification();
    }

    static String type() {
        return "EmailNotification";
    }

    @Override
    void send(String msg) {
        System.out.println("[" + channel() + "] " + msg + " (parent says " + super.channel() + ")");
    }
}

public class OverrideDemo {
    public static void main(String[] args) throws IOException {
        Notification n = new EmailNotification();
        n.send("Welcome!");
        System.out.println(n.copy().getClass().getSimpleName());
        System.out.println(Notification.type() + " / " + EmailNotification.type());

        EmailNotification e = new EmailNotification();
        EmailNotification e2 = e.copy();
        e2.send("No cast needed");
    }
}`,
    output: `[EMAIL] Welcome! (parent says GENERIC)
EmailNotification
Notification / EmailNotification
[EMAIL] No cast needed (parent says GENERIC)`,
    lineByLine: [
      { lines: '1', text: 'IOException is a checked exception, used to show the exception rule.' },
      { lines: '3-6', text: 'Parent class. channel() is protected and returns "GENERIC".' },
      { lines: '8-10', text: 'copy() returns a Notification. The child will narrow this return type.' },
      { lines: '12-14', text: 'A static method. Static methods belong to the class and cannot be overridden.' },
      { lines: '16-18', text: 'send() declares throws IOException and prints using channel(). Calling channel() here is itself a virtual call, so a child\'s channel() would be used.' },
      { lines: '21', text: 'EmailNotification inherits everything from Notification.' },
      { lines: '22-25', text: '@Override + same signature channel(). Access widened from protected to public: allowed.' },
      { lines: '27-30', text: 'Covariant return: the parent returned Notification, the child returns EmailNotification (a subtype). Allowed since Java 5.' },
      { lines: '32-34', text: 'Same signature as the parent\'s static type(). This HIDES the parent method; it is not an override (adding @Override here would be a compile error).' },
      { lines: '36-39', text: 'Overrides send() WITHOUT the throws clause: dropping a checked exception is allowed. super.channel() calls the parent version and gets "GENERIC".' },
      { lines: '44', text: 'Parent-type variable holding a child object.' },
      { lines: '45', text: 'Runs EmailNotification.send() because the object is an EmailNotification. Inside it, channel() is "EMAIL" and super.channel() is "GENERIC".' },
      { lines: '46', text: 'copy() also runs the child\'s version, so the created object is an EmailNotification.' },
      { lines: '47', text: 'Static methods are called on the class name. Each class has its own type(); neither replaces the other.' },
      { lines: '49-51', text: 'Thanks to the covariant return, e.copy() is already typed as EmailNotification, so no cast is needed.' },
    ],
  },
  execution: [
    'javac checks every @Override method: same name and parameters as a parent method, compatible return type, access not narrower, no broader checked exceptions. All pass, so the file compiles.',
    'main() creates an EmailNotification and stores its reference in n, whose declared type is Notification.',
    'n.send("Welcome!"): the JVM looks at the real object (EmailNotification) and runs its send(). channel() returns "EMAIL"; super.channel() runs the parent body and returns "GENERIC". Output: "[EMAIL] Welcome! (parent says GENERIC)".',
    'n.copy(): again the child version runs and returns a new EmailNotification. getClass().getSimpleName() prints "EmailNotification".',
    'Notification.type() and EmailNotification.type() are two independent static methods. Output: "Notification / EmailNotification".',
    'e.copy() is compiled against EmailNotification, whose copy() returns EmailNotification, so it can be assigned without a cast. e2.send(...) prints "[EMAIL] No cast needed (parent says GENERIC)".',
  ],
  animation: 'inheritance',
  diagram: {
    title: 'Overriding rules checklist (parent method → child method)',
    ascii: `   Notification (parent)                 EmailNotification (child)
  ┌────────────────────────────────┐    ┌────────────────────────────────────┐
  │ protected String channel()     │ ──▶│ @Override public String channel()  │ access wider ✔
  │ Notification copy()            │ ──▶│ @Override EmailNotification copy() │ covariant   ✔
  │ void send(String) throws IOEx  │ ──▶│ @Override void send(String)        │ fewer exc.  ✔
  │ static String type()           │ ┄┄▶│ static String type()               │ HIDING, not overriding
  │ private void log()             │  ✗ │ void log()                         │ new method (not inherited)
  │ final void audit()             │  ✗ │ void audit()                       │ COMPILE ERROR
  └────────────────────────────────┘    └────────────────────────────────────┘

  Access ladder (child may move RIGHT, never LEFT):
     private  <  default  <  protected  <  public

  Checked exceptions (child may only go DOWN or remove):
     Exception
        └── IOException            parent throws this
               └── FileNotFoundException   child may throw this ✔`,
  },
  mistakes: [
    { mistake: 'Writing public boolean equals(Employee other) in an entity and thinking equals is overridden.', fix: 'That is an OVERLOAD, because Object.equals takes Object. HashSet, HashMap and JPA call equals(Object), so your method is ignored. Write public boolean equals(Object o) and add @Override so the compiler catches this.' },
    { mistake: 'Skipping @Override and making a typo (tostring() instead of toString()).', fix: 'Without @Override the typo silently creates a new method. Always annotate overriding methods.' },
    { mistake: 'Reducing visibility: overriding a public interface method without public.', fix: 'Interface methods are implicitly public, so the implementation must be public. Access can only stay the same or widen.' },
    { mistake: 'Adding a broader checked exception, e.g. parent throws IOException, child throws Exception.', fix: 'Not allowed. Throw the same exception, a subclass of it, an unchecked exception, or wrap it in a RuntimeException.' },
    { mistake: 'Expecting a child static method to be picked through a parent reference.', fix: 'Static methods are hidden, not overridden; the reference type decides. Call static methods via the class name to avoid confusion.' },
    { mistake: 'Overriding equals() but not hashCode().', fix: 'Equal objects must have equal hash codes, or HashMap/HashSet will misbehave. Always override both together (or use a record / Lombok @EqualsAndHashCode carefully for JPA entities).' },
  ],
  realTimeUsage: [
    'Entities and DTOs override toString(), equals(Object) and hashCode() from Object. For JPA entities, equals/hashCode are usually based on the business key or id with care for not-yet-persisted entities.',
    'Spring Security: you implement UserDetailsService and override loadUserByUsername(String username) to load users from your database. Custom filters extend OncePerRequestFilter and override doFilterInternal(...).',
    'Spring MVC exception handling: a class extending ResponseEntityExceptionHandler overrides methods such as handleMethodArgumentNotValid(...) to customise validation error responses.',
    'Spring\'s WebMvcConfigurer has default methods like addCorsMappings(CorsRegistry) and addInterceptors(InterceptorRegistry); your @Configuration class overrides only the ones it needs.',
    'Spring Boot CommandLineRunner / ApplicationRunner: you override run(...) to execute code at startup. Threads: you override run() from Runnable.',
    'Spring AOP and Hibernate create runtime proxy subclasses (CGLIB / ByteBuddy) that override your methods to add transactions, lazy loading or security. That is why @Transactional does not work on final or private methods: proxies cannot override them.',
  ],
  interview: [
    {
      q: 'What are the rules for method overriding in Java?',
      a: '1) Same method name and same parameter list. 2) Return type same, or a subtype for reference types (covariant return). 3) Access modifier same or wider. 4) Checked exceptions: same, narrower or none; unchecked are free. 5) Only inherited instance methods can be overridden: not static (hidden instead), not private (not inherited), not final. 6) Constructors cannot be overridden. Use @Override so the compiler enforces these.',
      followUps: ['Why can\'t the access be narrowed?', 'Can an overriding method throw a RuntimeException the parent does not declare?', 'Can we override a method declared in an interface with a default method?'],
    },
    {
      q: 'Can we override a static method? What is method hiding?',
      a: 'No. Static methods are bound to the class at compile time. If a child declares a static method with the same signature, it hides the parent\'s method: which one runs depends on the reference type (or class name) used in the call, not on the object. Putting @Override on it is a compile error. Instance methods are overridden and chosen at runtime; static methods are hidden and chosen at compile time.',
      followUps: ['Can an instance method in the child have the same signature as a static method in the parent?', 'What about private methods with the same name in parent and child?'],
    },
    {
      q: 'What is a covariant return type?',
      a: 'Since Java 5, an overriding method may return a subtype of the parent method\'s return type. For example, Object clone() in Object can be overridden as public Employee clone(), so callers do not need a cast. It works only for reference types; int cannot be changed to long. javac generates a synthetic bridge method with the original return type to keep binary compatibility.',
      followUps: ['What is a bridge method?', 'Is covariance allowed for parameter types too?'],
    },
    {
      q: 'Why is @Override recommended if overriding works without it?',
      a: 'It documents intent and makes the compiler verify it. If the signature does not match a supertype method (typo, wrong parameter type such as equals(Employee), parent method renamed during refactoring), compilation fails with "method does not override or implement a method from a supertype". Without it, you silently get a new method and a hard-to-find bug.',
      followUps: ['Can @Override be used on interface method implementations?', 'What is the retention policy of @Override?'],
    },
    {
      q: 'Why does @Transactional not work on a private or final method in Spring?',
      a: 'Spring applies @Transactional through a proxy. For class-based proxies (CGLIB), Spring creates a subclass at runtime and overrides your public methods to start and commit transactions around a call to super. private and final methods cannot be overridden, so the proxy cannot intercept them. (Self-invocation via this.method() also bypasses the proxy, for a different reason.)',
      followUps: ['What is the difference between JDK dynamic proxies and CGLIB proxies?', 'How do you fix self-invocation?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does the @Override annotation do?',
      options: ['Makes the method run faster', 'Tells the compiler to check that the method really overrides a supertype method', 'Makes the method final so it cannot be overridden again', 'It is required, otherwise overriding does not happen'], answer: 1,
      explanation: '@Override is a compile-time check. If no supertype method with that signature exists, javac reports an error.',
      whyWrong: ['It has no effect on runtime performance.', '', 'It does not make anything final.', 'Overriding happens even without it; it is strongly recommended, not required.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these methods CAN be overridden in a subclass?',
      options: ['A static method', 'A private method', 'A final method', 'A public instance method'], answer: 3,
      explanation: 'Only inherited, non-final instance methods can be overridden.',
      whyWrong: ['Static methods are hidden, not overridden.', 'Private methods are not inherited.', 'final explicitly forbids overriding.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `class A { void show() { System.out.println("A"); } }
class B extends A { void show() { System.out.println("B"); } }

A obj = new B();
obj.show();`,
      options: ['B', 'A', 'A then B', 'Compilation error'], answer: 0,
      explanation: 'show() is overridden in B. The object is a B, so B\'s version runs even though the variable type is A.',
      whyWrong: ['', 'The variable type does not decide which overridden method runs.', 'Only one method runs; B does not call super.show().', 'Assigning a B to an A variable is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class A { public void run() { } }
class B extends A { void run() { } }`,
      options: ['Compiles fine', 'Compiles, but throws IllegalAccessError at runtime', 'Compilation error: attempting to assign weaker access privileges', 'Compiles, B.run() is treated as a separate method'], answer: 2,
      explanation: 'B.run() has default (package) access, which is narrower than public. An override may not reduce visibility.',
      whyWrong: ['Narrowing access is not allowed.', 'The compiler stops it before runtime.', '', 'Same signature means it IS an override attempt, so the rules apply.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class A {
    void read() throws java.io.IOException { }
}
class B extends A {
    @Override
    void read() throws Exception { }
}`,
      options: ['Compilation error: overridden method does not throw Exception', 'Compiles fine', 'Compiles only if @Override is removed', 'Runtime exception when read() is called'], answer: 0,
      explanation: 'Exception is broader than IOException. An overriding method cannot throw new or broader checked exceptions.',
      whyWrong: ['', 'Broader checked exceptions are not allowed.', '@Override has nothing to do with this rule; the method overrides either way.', 'It never compiles, so it never runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class A { static void hi() { System.out.println("A"); } }
class B extends A { static void hi() { System.out.println("B"); } }

A obj = new B();
obj.hi();`,
      options: ['B', 'Compilation error', 'A', 'A then B'], answer: 2,
      explanation: 'Static methods are hidden, not overridden. obj.hi() is resolved by the reference type A at compile time (javac treats it as A.hi()).',
      whyWrong: ['That would be true for an instance method, not a static one.', 'Calling a static method through a reference is legal (just bad style).', '', 'Only one method runs.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The parent method is shown on the left of the arrow and the child override on the right. Which override compiles?',
      options: ['int get() → long get()', 'Object get() → String get()', 'String get() → Object get()', 'void get() → int get()'], answer: 1,
      explanation: 'Covariant returns allow a reference-type subtype: String is a subtype of Object. Primitive and void return types must match exactly.',
      whyWrong: ['Primitive return types must be identical.', '', 'Object is a supertype of String, which would widen the return type: not allowed.', 'void must stay void.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class A {
    private void hello() { System.out.println("A"); }
    void call() { hello(); }
}
class B extends A {
    void hello() { System.out.println("B"); }
}

new B().call();`,
      options: ['B', 'Compilation error', 'A then B', 'A'], answer: 3,
      explanation: 'A.hello() is private, so it is not inherited and B.hello() does not override it. Inside A.call(), hello() always means A\'s private method.',
      whyWrong: ['B.hello() is a new method, not an override, so it is not picked.', 'Declaring a method with the same name as a private parent method is legal.', 'Only A.hello() is called.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement is NOT a valid rule of method overriding?',
      options: ['The method name and parameter list must be the same', 'The return type can be the same or a subtype', 'The access modifier can be the same or wider', 'The child can throw broader checked exceptions than the parent'], answer: 3,
      explanation: 'Child methods may throw the same, narrower or no checked exceptions, never broader ones. Callers using the parent type must not be surprised by new checked exceptions.',
      whyWrong: ['This is a real rule.', 'This is a real rule (covariant return).', 'This is a real rule.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'An Employee entity has a method public boolean equals(Employee other) and a correct hashCode(). Two equal employees are added to a HashSet. What is set.size(), and why?',
      code: `class Employee {
    int id;
    Employee(int id) { this.id = id; }
    public boolean equals(Employee o) { return o != null && o.id == id; }
    @Override public int hashCode() { return id; }
}

Set<Employee> set = new HashSet<>();
set.add(new Employee(1));
set.add(new Employee(1));
System.out.println(set.size());`,
      options: ['2, because equals(Employee) overloads instead of overriding equals(Object), so HashSet uses Object.equals', '1, because the ids are equal', '1, because hashCode() is equal', 'Compilation error: equals must take Object'], answer: 0,
      explanation: 'HashSet calls equals(Object). Since equals(Employee) is only an overload, Object.equals (reference equality) is used, and the two objects are different. Adding @Override would have caught this at compile time.',
      whyWrong: ['', 'The custom equals is never called by HashSet.', 'Equal hash codes only put them in the same bucket; equals still decides, and Object.equals says "different".', 'An overload with a different parameter type is legal.'],
    },
  ],
  keyDefinitions: [
    { term: 'Method overriding', meaning: 'A subclass redefining an inherited instance method with the same name and parameters.' },
    { term: '@Override', meaning: 'Annotation that makes the compiler verify the method overrides a supertype method.' },
    { term: 'Covariant return type', meaning: 'An overriding method returning a subtype of the parent method\'s return type.' },
    { term: 'Method hiding', meaning: 'A static method in a child with the same signature as a parent static method; chosen by reference type at compile time.' },
    { term: 'super.method()', meaning: 'Calls the parent class\'s version of an overridden method from inside the child.' },
  ],
  importantNotes: [
    'Overriding = same signature in a subclass; decided at runtime by the actual object.',
    'Access can be widened, never narrowed. Interface implementations must be public.',
    'Checked exceptions: same, narrower or none. Unchecked: anything.',
    'static → hidden, private → not inherited, final → cannot override, constructor → never inherited.',
    'Always use @Override; always override equals(Object) and hashCode() together.',
  ],
  quickRevision: [
    'Name + params same, return same/subtype, access same/wider, checked exceptions same/narrower/none.',
    'protected → public ✔   public → protected ✗.',
    'Static methods with the same signature = hiding.',
    'super.method() reuses the parent logic.',
    'Spring proxies override your methods, so @Transactional on private/final methods has no effect.',
  ],
}
