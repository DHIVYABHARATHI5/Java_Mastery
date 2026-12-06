import type { Lesson } from '../types'

export const reflectionApi: Lesson = {
  slug: 'm7-reflection-api',
  javaVersion: 'Java 1.1+ (module rules from Java 9, strong encapsulation of JDK internals from Java 16/17)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a toy robot that comes in a closed box. Normally you just press its buttons. But you also have a magic X-ray torch. Shine it on the box and you can see every part inside: the motors, the wires, even the secret button hidden under the cover. With a special screwdriver you can even press that hidden button yourself. Reflection is Java\'s X-ray torch and screwdriver: while the program is running, it can look inside any class, see its fields and methods, and use them, even the private ones.',
  simplerExplanation:
    'Normally your code knows the class it is using at the time you write it: new Employee(), emp.getName(). With reflection, your code only learns the class name while it is running, and then asks Java: "What does this class have? Please call its method for me." Another example: a museum guide gets a new statue every day. He does not know it in advance, so he reads the label card on the statue (the Class object) and then explains it. Spring is that guide: it reads your classes at startup and wires them together without you writing the wiring code.',
  definition:
    'The Reflection API (package java.lang.reflect, plus java.lang.Class) lets a running program inspect classes, interfaces, fields, methods, constructors and annotations, and use them dynamically: create objects, call methods and read or write fields, even when their names are only known at runtime.',
  why: [
    'Frameworks must work with classes they have never seen. Spring, Hibernate, JUnit and Jackson are written once and then work with YOUR classes by inspecting them at runtime.',
    'Annotations like @Autowired, @Entity, @Test or @JsonProperty are only metadata. Something has to read them at runtime, and that something is reflection.',
    'Plugin systems and configuration-driven code can load a class by name from a config file (Class.forName) and create it without hard-coding new.',
    'Tools such as debuggers, IDEs, serializers, mappers (MapStruct is compile-time, but ModelMapper is reflective) and test libraries (Mockito) need to look inside objects.',
  ],
  realWorld: {
    title: 'A hotel receptionist and the guest register',
    text: 'The receptionist does not know who will arrive tomorrow. When a guest arrives, she reads the ID card (the Class object), checks the details (fields), and then does the right actions (calls methods): give a key, book a cab. Spring Boot is that receptionist for your beans: at startup it reads each class annotated with @Service or @RestController, finds its constructor, and calls it with the right dependencies.',
  },
  internal: [
    'When the JVM loads a class, it stores the class metadata (in HotSpot this lives in Metaspace since Java 8) and creates exactly one java.lang.Class object for it per class loader. Employee.class, obj.getClass() and Class.forName("...") all return that same object.',
    'Class.forName(name) loads AND initialises the class (static blocks run). Employee.class does not initialise it. That is why old JDBC code used Class.forName("com.mysql.cj.jdbc.Driver"): the driver\'s static block registers itself.',
    'getFields()/getMethods()/getConstructors() return only PUBLIC members, and for fields and methods they include inherited public members. getDeclaredFields()/getDeclaredMethods()/getDeclaredConstructors() return members declared in THIS class with any access level, but nothing inherited.',
    'The order of arrays returned by getDeclaredMethods() and getDeclaredFields() is NOT specified by the Javadoc. Sort them (for example by name) if you print them or depend on their order.',
    'Method.invoke and Field.get first run an access check. setAccessible(true) turns that check off for that one Method/Field object. Since Java 9 the module system adds a second rule: you may only do this if the package is open to your module, otherwise you get InaccessibleObjectException. From Java 16/17 JDK internals are strongly encapsulated, so tricks like opening String.value no longer work without --add-opens.',
    'Annotations are only visible to reflection if they have @Retention(RetentionPolicy.RUNTIME). The default retention (CLASS) keeps them in the .class file but hides them from getAnnotation().',
    'Performance (HotSpot detail): since JDK 18 core reflection is implemented with method handles (JEP 416). Reflective calls involve access checks, boxing of primitive arguments and an Object[] for the arguments, so they are slower than direct calls in tight loops, although the JIT can optimise hot paths. Frameworks reduce the cost by doing reflection once at startup and caching the results.',
  ],
  syntax: {
    code: `// 1. Get the Class object (three ways)
Class<Employee> c1 = Employee.class;              // compile-time known
Class<?> c2 = emp.getClass();                     // from an object
Class<?> c3 = Class.forName("com.app.Employee");  // from a String (loads + initialises)

// 2. Inspect
Field[] fields = c1.getDeclaredFields();      // all fields of this class
Method[] methods = c1.getMethods();           // public, incl. inherited
Constructor<?>[] ctors = c1.getDeclaredConstructors();

// 3. Use
Object obj = c1.getConstructor(String.class).newInstance("Asha");
Method m = c1.getMethod("raise", double.class);
m.invoke(obj, 10.0);                          // obj.raise(10.0)

Field f = c1.getDeclaredField("salary");
f.setAccessible(true);                        // bypass private
f.set(obj, 99000.0);

// 4. Annotations (need @Retention(RUNTIME))
Audit a = m.getAnnotation(Audit.class);`,
    note: 'Most reflective methods throw checked exceptions (NoSuchMethodException, IllegalAccessException, InvocationTargetException...). Frameworks wrap them; in demo code "throws Exception" keeps it short. clazz.newInstance() is deprecated since Java 9: use getDeclaredConstructor().newInstance().',
  },
  example: {
    title: 'Inspect an Employee class, create it, call a method, read an annotation and touch private members',
    code: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

public class ReflectionDemo {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Audit { String value(); }

    static class Employee {
        private String name;
        private double salary;
        public Employee() { this("Unknown", 0); }
        public Employee(String name, double salary) { this.name = name; this.salary = salary; }
        public String getName() { return name; }
        @Audit("salary-change")
        public void raise(double pct) { salary += salary * pct / 100; }
        private String secret() { return name + " earns " + salary; }
    }

    public static void main(String[] args) throws Exception {
        Class<?> c1 = Employee.class;
        Class<?> c2 = new Employee().getClass();
        Class<?> c3 = Class.forName("ReflectionDemo$Employee");
        System.out.println("Same Class object? " + (c1 == c2 && c2 == c3));

        Method[] methods = c1.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));
        for (Method m : methods) {
            System.out.println("declared: " + Modifier.toString(m.getModifiers()) + " " + m.getName());
        }
        System.out.println("getMethods() count (public, incl. Object): " + c1.getMethods().length);
        System.out.println("Constructors: " + c1.getDeclaredConstructors().length);

        Constructor<?> ctor = c1.getConstructor(String.class, double.class);
        Object emp = ctor.newInstance("Asha", 50000.0);

        Method raise = c1.getMethod("raise", double.class);
        raise.invoke(emp, 10.0);
        System.out.println("@Audit on raise: " + raise.getAnnotation(Audit.class).value());

        Field salary = c1.getDeclaredField("salary");
        salary.setAccessible(true);
        System.out.println("salary after raise = " + salary.get(emp));
        salary.set(emp, 99000.0);

        Method secret = c1.getDeclaredMethod("secret");
        secret.setAccessible(true);
        System.out.println("private secret() -> " + secret.invoke(emp));
    }
}`,
    output: `Same Class object? true
declared: public getName
declared: public raise
declared: private secret
getMethods() count (public, incl. Object): 11
Constructors: 2
@Audit on raise: salary-change
salary after raise = 55000.0
private secret() -> Asha earns 99000.0`,
    lineByLine: [
      { lines: '1-3', text: 'java.lang.reflect gives Method, Field, Constructor and Modifier. java.lang.annotation is needed to declare our own annotation.' },
      { lines: '6-8', text: 'A custom annotation @Audit. @Retention(RUNTIME) keeps it visible to reflection while the program runs; @Target(METHOD) says it can only be placed on methods.' },
      { lines: '10-19', text: 'An ordinary class with two private fields, two public constructors, two public methods and one private method. Nothing here mentions reflection.' },
      { lines: '22', text: 'Way 1: the class literal Employee.class. Known at compile time.' },
      { lines: '23', text: 'Way 2: getClass() on an object. Useful when you only have an Object reference.' },
      { lines: '24', text: 'Way 3: Class.forName with the binary name. A nested class uses $ (ReflectionDemo$Employee). This is how config-driven code loads classes by name.' },
      { lines: '25', text: 'All three give the SAME Class object, so == is true: one Class object per class per class loader.' },
      { lines: '27-31', text: 'getDeclaredMethods() returns public AND private methods declared in Employee (not inherited ones). The order is not guaranteed, so we sort by name before printing. Modifier.toString turns the modifier bits into words like "public".' },
      { lines: '32', text: 'getMethods() returns only public methods, but includes inherited ones: getName and raise plus 9 public methods of Object (equals, hashCode, toString, getClass, notify, notifyAll and three wait overloads) = 11.' },
      { lines: '33', text: 'Employee declares two constructors.' },
      { lines: '35-36', text: 'Find the constructor whose parameters are (String, double) and call it. This is exactly what Spring does with constructor injection.' },
      { lines: '38-39', text: 'Find the public method raise(double) and call it on emp. invoke(target, args...) is the reflective version of emp.raise(10.0). Salary goes from 50000 to 55000.' },
      { lines: '40', text: 'Read the annotation placed on raise and print its value.' },
      { lines: '42-45', text: 'getDeclaredField finds the private field. setAccessible(true) disables the access check, so we can read it (55000.0) and even overwrite it (99000.0). This breaks encapsulation, which is the danger of reflection.' },
      { lines: '47-49', text: 'The same trick for a private method: find it, make it accessible, invoke it. It returns "Asha earns 99000.0", proving the private field was really changed.' },
    ],
  },
  execution: [
    'The JVM loads ReflectionDemo and calls main(). Employee is loaded the first time it is used, and the JVM creates its single Class object.',
    'c1, c2 and c3 all point to that Class object. new Employee() (line 23) runs the no-arg constructor, which chains to the two-arg one.',
    'getDeclaredMethods() returns getName, raise and secret in some order; after sorting by name they print as getName, raise, secret.',
    'getMethods() returns 11 public methods (2 from Employee, 9 from Object). getDeclaredConstructors() returns 2.',
    'getConstructor(String.class, double.class) finds the matching constructor; newInstance("Asha", 50000.0) creates the object. The double is boxed to Double and unboxed again by reflection.',
    'getMethod("raise", double.class).invoke(emp, 10.0) runs raise; salary becomes 55000.0. getAnnotation(Audit.class).value() returns "salary-change".',
    'The private salary field is made accessible, read (55000.0) and set to 99000.0.',
    'The private secret() method is made accessible and invoked; it prints "Asha earns 99000.0". main ends.',
  ],
  diagram: {
    title: 'One Class object, many reflective handles',
    ascii: ` Employee.class ─┐
 emp.getClass() ─┼──▶ ┌───────────────── Class<Employee> ─────────────────┐
 Class.forName() ┘    │ name: ReflectionDemo$Employee                       │
                      │ ┌── Field[] ─────┐ ┌── Method[] ───┐ ┌─ Constructor[] ┐ │
                      │ │ name   private │ │ getName public│ │ ()              │ │
                      │ │ salary private │ │ raise   public│ │ (String,double) │ │
                      │ └───────┬────────┘ │ secret private│ └───────┬─────────┘ │
                      │         │          └──────┬────────┘         │           │
                      └─────────┼─────────────────┼──────────────────┼───────────┘
                    setAccessible(true)       invoke(obj,args)   newInstance(args)
                       get / set                   │                   │
                         ▼                         ▼                   ▼
                   ┌──────────────── an Employee object on the heap ─────────────┐
                   │ name="Asha"  salary=99000.0                                  │
                   └──────────────────────────────────────────────────────────────┘
 Java 9+: setAccessible only works if the package is OPEN to your module,
          otherwise InaccessibleObjectException.`,
  },
  mistakes: [
    { mistake: 'Using getMethod("secret") for a private method and getting NoSuchMethodException.', fix: 'getMethod/getField only find public members. Use getDeclaredMethod/getDeclaredField for non-public ones (and remember they do not search parent classes).' },
    { mistake: 'Printing or testing getDeclaredMethods()/getDeclaredFields() in the order they come back.', fix: 'The order is unspecified and can change between JVMs or versions. Sort by name (Comparator.comparing(Method::getName)) when order matters.' },
    { mistake: 'Declaring a custom annotation and finding getAnnotation() returns null.', fix: 'Add @Retention(RetentionPolicy.RUNTIME). The default retention is CLASS, which is invisible to reflection.' },
    { mistake: 'Forgetting that invoke wraps exceptions: catching your own BusinessException around method.invoke(...) never matches.', fix: 'An exception thrown by the invoked method arrives as InvocationTargetException. Unwrap it with e.getCause().' },
    { mistake: 'Calling setAccessible(true) on JDK internals (for example String.value) and getting InaccessibleObjectException on Java 17+.', fix: 'Do not depend on JDK internals. If a library truly needs it, it must be run with --add-opens, and that is a sign to look for a supported API.' },
    { mistake: 'Doing reflection lookups (getMethod, getDeclaredField) inside a hot loop.', fix: 'Look members up once and cache the Method/Field objects, or use MethodHandles / generated code. Frameworks cache metadata at startup for this reason.' },
  ],
  realTimeUsage: [
    'Spring Framework: component scanning finds classes annotated with @Component/@Service/@Repository, reads their constructors and annotations reflectively, creates the beans and injects dependencies (constructor, setter or @Autowired field injection, which uses setAccessible on private fields).',
    'Spring MVC: for a @RestController method, Spring inspects the parameters (@PathVariable, @RequestBody) through reflection and calls the handler method with Method.invoke-style machinery.',
    'Hibernate/JPA: reads @Entity, @Id, @Column metadata, creates entity objects through the no-arg constructor and reads or writes fields when it uses field access. Proxies for lazy loading are generated at runtime (ByteBuddy).',
    'JUnit 5: finds methods annotated with @Test, @BeforeEach and so on through reflection and invokes them; that is why test methods do not need to be public in JUnit 5.',
    'Jackson: discovers getters, setters, fields and constructors (or @JsonCreator) reflectively to convert objects to JSON and back. Spring Boot uses Jackson for @RestController responses.',
    'GraalVM native images (Spring Boot 3 AOT): reflection must be known ahead of time, so Spring generates reflection hints at build time. This is a real cost of reflection-heavy designs.',
  ],
  interview: [
    {
      q: 'What is reflection and where is it used in real projects?',
      a: 'Reflection is the ability of a running Java program to inspect and use classes, methods, fields, constructors and annotations dynamically through java.lang.Class and java.lang.reflect. Application code rarely uses it directly, but frameworks rely on it: Spring creates beans and injects dependencies, Hibernate maps entities to tables, JUnit discovers @Test methods, Jackson maps JSON to objects and Mockito creates mocks.',
      followUps: ['How many ways can you obtain a Class object?', 'What is the difference between Class.forName() and .class?', 'Why does JUnit 5 allow non-public test methods?'],
    },
    {
      q: 'What is the difference between getMethods() and getDeclaredMethods()?',
      a: 'getMethods() returns all public methods of the class including public methods inherited from superclasses and interfaces. getDeclaredMethods() returns every method declared in that class itself, any access level (private, protected, package, public), but not inherited ones. The same pattern applies to fields and constructors (constructors are never inherited). Neither guarantees an order.',
      followUps: ['How would you find a private method declared in a parent class?', 'Why might a test that prints getDeclaredMethods() be flaky?'],
    },
    {
      q: 'Can reflection break encapsulation or a Singleton? How do you protect against it?',
      a: 'Yes. setAccessible(true) lets code read and write private fields and call a private constructor, so a classic Singleton with a private constructor can be instantiated twice. Protections: throw an exception from the constructor if the instance already exists, or use an enum Singleton: the JVM refuses to create enum instances reflectively (IllegalArgumentException: Cannot reflectively create enum objects). On Java 9+, not opening your packages in module-info also blocks deep reflection from other modules.',
      followUps: ['What is InaccessibleObjectException?', 'What do "opens" and "--add-opens" do?'],
    },
    {
      q: 'What are the drawbacks of reflection?',
      a: 'Performance: lookups and invocations are slower than direct calls (access checks, boxing, argument arrays), so results should be cached. Safety: errors like a wrong method name appear only at runtime instead of compile time, and refactoring tools may miss string-based names. Security and design: it bypasses encapsulation and can break invariants. Platform: Java 9+ modules and Java 16/17 strong encapsulation restrict deep reflection, and AOT/native images need reflection metadata up front.',
      followUps: ['How do frameworks keep startup fast despite reflection?', 'What are MethodHandles and how are they related?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is NOT a valid way to get a Class object for Employee?',
      options: ['Employee.class', 'emp.getClass()', 'Class.forName("com.app.Employee")', 'new Class<Employee>()'], answer: 3,
      explanation: 'Class has no public constructor. Only the JVM creates Class objects, when it loads a class. You obtain them with .class, getClass() or Class.forName().',
      whyWrong: ['The class literal is valid.', 'getClass() is valid on any object.', 'forName is valid (and also initialises the class).', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which package contains the Method, Field and Constructor classes?',
      options: ['java.util', 'java.lang.reflect', 'java.io', 'java.lang.annotation'], answer: 1,
      explanation: 'Method, Field, Constructor, Modifier and Array live in java.lang.reflect. Class itself is in java.lang.',
      whyWrong: ['java.util holds collections and utilities.', '', 'java.io is for input/output streams.', 'java.lang.annotation holds Retention, Target and other annotation types.'],
    },
    {
      difficulty: 'BASIC', question: 'What does getDeclaredMethods() return?',
      options: ['Only public methods, including inherited ones', 'Only private methods', 'All methods declared in this class, with any access level, but not inherited ones', 'Every method in the whole class hierarchy'], answer: 2,
      explanation: '"Declared" means declared in this class: public, protected, package-private and private, but nothing inherited. The order is not guaranteed.',
      whyWrong: ['That describes getMethods().', 'Public and other methods are included too.', '', 'Inherited methods are not included.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when Main runs? (A and Main are separate top-level classes.)',
      code: `class A { private int x = 5; }

public class Main {
    public static void main(String[] args) throws Exception {
        Field f = A.class.getDeclaredField("x");
        System.out.println(f.get(new A()));
    }
}`,
      options: ['IllegalAccessException is thrown', 'It prints 5', 'It prints 0', 'NoSuchFieldException is thrown'], answer: 0,
      explanation: 'getDeclaredField finds the private field, but reading it still goes through the access check. Without f.setAccessible(true), Main cannot access a private member of A.',
      whyWrong: ['', 'Only after setAccessible(true) would it print 5.', 'The field is initialised to 5 and is not read anyway.', 'The field exists; getDeclaredField finds private fields.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the result?',
      code: `class A { private void secret() { } }

// in another class:
A.class.getMethod("secret");
System.out.println("found");`,
      options: ['Prints found', 'Compilation error', 'NoSuchMethodException is thrown', 'IllegalAccessException is thrown'], answer: 2,
      explanation: 'getMethod only searches public methods (including inherited). secret() is private, so it is not found. getDeclaredMethod("secret") would find it.',
      whyWrong: ['The method is not public, so getMethod cannot see it.', 'It compiles: the name is just a String checked at runtime.', '', 'The lookup fails before any access check happens.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `@interface Tag { }

@Tag class A { }

System.out.println(A.class.getAnnotation(Tag.class));`,
      options: ['@Tag()', 'null', 'Compilation error', 'Tag.class'], answer: 1,
      explanation: 'Without @Retention(RetentionPolicy.RUNTIME) the default retention is CLASS: the annotation is in the .class file but not visible to reflection, so getAnnotation returns null.',
      whyWrong: ['That would print only with RUNTIME retention.', '', 'The code is legal.', 'getAnnotation returns an annotation instance or null, never a Class.'],
    },
    {
      difficulty: 'ADVANCED', question: 'On Java 17+, running this from ordinary classpath code (no special JVM flags) gives:',
      code: `Field f = String.class.getDeclaredField("value");
f.setAccessible(true);
System.out.println("opened");`,
      options: ['InaccessibleObjectException', 'Prints opened', 'NoSuchFieldException', 'SecurityException from the SecurityManager'], answer: 0,
      explanation: 'java.base does not open java.lang to other modules. Since Java 16/17 JDK internals are strongly encapsulated, so setAccessible fails with InaccessibleObjectException unless you add --add-opens java.base/java.lang=ALL-UNNAMED.',
      whyWrong: ['', 'That worked (with a warning) on Java 9–15, not on 17+.', 'The field exists (a byte[] since Java 9).', 'The SecurityManager is deprecated for removal and is not involved here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Init { static { System.out.print("S"); } }

// in main:
Class<?> c = Init.class;
System.out.print("A");
Class.forName("Init");
System.out.print("B");`,
      options: ['SAB', 'AB', 'SASB', 'ASB'], answer: 3,
      explanation: 'A class literal (Init.class) does not initialise the class. Class.forName(name) loads AND initialises it, so the static block runs between A and B. Static blocks run only once.',
      whyWrong: ['Init.class does not trigger static initialisation.', 'forName does initialise the class, so S is printed.', 'The static block runs at most once.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does Spring inject a dependency into a private field annotated with @Autowired?',
      options: ['The compiler generates a setter for it', 'It finds the field reflectively, calls setAccessible(true) and sets the bean', 'It changes the field to public at runtime', 'It is impossible; @Autowired works only on public fields'], answer: 1,
      explanation: 'Field injection uses reflection: Spring finds fields annotated with @Autowired, makes them accessible and assigns the bean. Constructor injection is still preferred because it allows final fields and plain unit tests.',
      whyWrong: ['javac generates nothing for @Autowired.', '', 'Modifiers of a loaded class cannot be changed.', 'Private fields work; that is the whole point of setAccessible.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which Singleton style cannot be broken by calling its private constructor through reflection?',
      options: ['enum Singleton { INSTANCE }', 'Eager static final instance with a private constructor', 'Lazy double-checked locking with volatile', 'Bill Pugh static holder class'], answer: 0,
      explanation: 'The JVM refuses to create enum instances reflectively: Constructor.newInstance throws IllegalArgumentException ("Cannot reflectively create enum objects"). The other styles all have a private constructor that setAccessible(true) can call.',
      whyWrong: ['', 'setAccessible(true) on the private constructor creates a second instance.', 'Same problem: the private constructor can be invoked reflectively.', 'The holder pattern is lazy and thread-safe but still has a callable private constructor.'],
    },
  ],
  keyDefinitions: [
    { term: 'Reflection', meaning: 'Inspecting and using classes, members and annotations at runtime via java.lang.Class and java.lang.reflect.' },
    { term: 'Class object', meaning: 'The runtime representation of a loaded class; one per class per class loader.' },
    { term: 'getX() vs getDeclaredX()', meaning: 'Public members incl. inherited vs all members declared in this class only.' },
    { term: 'setAccessible(true)', meaning: 'Turns off the Java access check for one Field/Method/Constructor; limited by module rules in Java 9+.' },
    { term: 'InvocationTargetException', meaning: 'Wrapper thrown by invoke/newInstance when the called code itself throws; the real exception is getCause().' },
    { term: 'InaccessibleObjectException', meaning: 'Thrown (Java 9+) when setAccessible is not allowed because the package is not opened to the caller module.' },
    { term: 'RetentionPolicy.RUNTIME', meaning: 'Annotation retention needed for an annotation to be readable via reflection.' },
  ],
  importantNotes: [
    'Class.forName initialises the class (static blocks run); Employee.class does not.',
    'getDeclaredMethods()/getDeclaredFields() have no guaranteed order: sort before printing.',
    'Class.newInstance() is deprecated (Java 9); use getDeclaredConstructor().newInstance().',
    'Exceptions from invoked methods come wrapped in InvocationTargetException.',
    'Java 16/17+: deep reflection into JDK internals fails unless --add-opens is used.',
    'Reflection is a framework tool. In application code, prefer interfaces and polymorphism.',
  ],
  quickRevision: [
    'Three ways: X.class, obj.getClass(), Class.forName("pkg.X").',
    'getMethods = public + inherited; getDeclaredMethods = this class, any access.',
    'Constructor.newInstance(args) creates; Method.invoke(obj, args) calls; Field.get/set reads/writes.',
    'setAccessible(true) bypasses private, subject to module openness.',
    'Annotations need RUNTIME retention to be read reflectively.',
    'Costs: slower, no compile-time checks, breaks encapsulation. Users: Spring, Hibernate, JUnit, Jackson, Mockito.',
  ],
}
