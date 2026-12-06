import type { Lesson } from '../types'

export const annotations: Lesson = {
  slug: 'm7-annotations',
  javaVersion: 'Java 5+ (repeatable and type annotations: Java 8)',
  readMinutes: 22,
  kidExplanation:
    'Imagine sticky notes on your school books. One note says "Return to library by Friday", another says "Fragile". The notes do not change what is written inside the book, but the librarian reads them and acts on them. Annotations are sticky notes for Java code. A note like @Override does not change your method, but the compiler reads it and checks your work. A note like @Component tells Spring "please create and manage this object for me".',
  simplerExplanation:
    'An annotation is a label. A parcel with a "THIS SIDE UP" sticker is still the same parcel, but the delivery person handles it differently because of the sticker. In the same way, @Deprecated on a method is a sticker that says "do not use me any more", and the compiler warns anyone who does. Another example: price tags in a shop. The tag is not the shirt, it is information about the shirt, and the cashier (a tool such as the compiler, Spring or Hibernate) reads it to decide what to do.',
  definition:
    'An annotation is a form of metadata (data about code) that you attach to classes, methods, fields, parameters, constructors, local variables and (since Java 8) type uses, using the @Name syntax. Annotations have no direct effect on the code they mark. Some other piece of software reads them: the compiler, an annotation processor at build time, or a framework that uses reflection at runtime. You declare your own annotation type with @interface.',
  why: [
    'To let the compiler catch mistakes early (@Override fails compilation if the method does not actually override anything).',
    'To replace long XML configuration files with labels written next to the code they configure (Spring, JPA, JUnit).',
    'To generate boilerplate at build time (Lombok @Getter/@Builder, MapStruct @Mapper).',
    'To add cross-cutting behaviour such as transactions, caching, security or validation without writing that code in every method (@Transactional, @Cacheable, @PreAuthorize, @NotBlank).',
    'To document intent in a machine-readable way (@Deprecated(since = "17", forRemoval = true), @FunctionalInterface).',
  ],
  realWorld: {
    title: 'Labels on luggage at an airport',
    text: 'Your suitcase gets a "PRIORITY" tag and a "FRAGILE" tag. The suitcase (your class) is unchanged, but the baggage system (Spring) reads the tags and treats the bag specially: it goes first and is handled with care. If nobody ever reads the tags, they do nothing. That is exactly how annotations work: they only matter when a tool reads them.',
  },
  internal: [
    'An annotation type is declared with @interface. The compiler turns it into a special interface that automatically extends java.lang.annotation.Annotation.',
    'Each "method" inside an @interface is an element (attribute), e.g. String message() default "...". Element types are limited to primitives, String, Class, enums, other annotations, and one-dimensional arrays of those. Values must be compile-time constants, and null is never allowed.',
    'If an annotation has one element named value, you can write @Tag("x") instead of @Tag(value = "x"). For any other element name you must write name = value.',
    '@Retention decides how long the annotation lives: SOURCE (discarded by the compiler, e.g. @Override, @SuppressWarnings), CLASS (kept in the .class file but not visible through reflection; this is the default when @Retention is missing) or RUNTIME (stored in the .class file and readable with reflection; this is what Spring, JPA and Bean Validation need).',
    '@Target restricts where an annotation may appear (TYPE, FIELD, METHOD, PARAMETER, CONSTRUCTOR, LOCAL_VARIABLE, ANNOTATION_TYPE, PACKAGE, TYPE_PARAMETER, TYPE_USE, MODULE, RECORD_COMPONENT). Without @Target it can be used on almost any declaration.',
    'Other meta-annotations: @Documented (show it in Javadoc), @Inherited (a class-level annotation is inherited by subclasses; it has no effect on methods or interfaces) and @Repeatable (Java 8: allows the same annotation several times on one element, stored inside a container annotation).',
    'At runtime, reflection methods such as getAnnotation(X.class), isAnnotationPresent(X.class) and getAnnotationsByType(X.class) return a dynamic proxy object that implements your annotation interface, so calling nb.message() returns the stored value.',
    'Compile-time annotation processors (javax.annotation.processing.Processor) run inside javac. They can read annotations and generate new source files (MapStruct, Dagger, Immutables). Lombok also hooks in at compile time, but goes further and modifies the compiler\'s internal syntax tree, which is not a public API.',
  ],
  syntax: {
    code: `import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)      // readable via reflection
@Target({ElementType.FIELD, ElementType.METHOD})
@Documented
public @interface Audit {
    String value();                       // required element
    int level() default 1;                // optional element
    String[] tags() default {};           // array element
}

// usage
@Audit(value = "salary", level = 3, tags = {"hr", "pii"})
private double salary;

@Audit("login")                           // only "value" given: short form
public void login() { }

// reading it
Audit a = field.getAnnotation(Audit.class);
if (a != null) System.out.println(a.value() + " " + a.level());`,
    note: 'Elements look like methods with no parameters. default gives an optional value. Use RUNTIME retention if you want to read the annotation with reflection.',
  },
  example: {
    title: 'A tiny @NotBlank / @Range validator using reflection',
    code: `import java.lang.annotation.*;
import java.lang.reflect.Field;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface NotBlank {
    String message() default "must not be blank";
}

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface Range {
    int min() default 0;
    int max() default Integer.MAX_VALUE;
}

class Employee {
    @NotBlank(message = "name is required")
    private String name;
    @NotBlank
    private String email;
    @Range(min = 18, max = 60)
    private int age;
    private String notes;

    Employee(String name, String email, int age) {
        this.name = name;
        this.email = email;
        this.age = age;
    }
}

public class ValidatorDemo {
    static List<String> validate(Object obj) throws IllegalAccessException {
        List<String> errors = new ArrayList<>();
        Field[] fields = obj.getClass().getDeclaredFields();
        Arrays.sort(fields, Comparator.comparing(Field::getName));
        for (Field f : fields) {
            f.setAccessible(true);
            Object value = f.get(obj);
            NotBlank nb = f.getAnnotation(NotBlank.class);
            if (nb != null && (value == null || value.toString().isBlank())) {
                errors.add(f.getName() + ": " + nb.message());
            }
            Range r = f.getAnnotation(Range.class);
            if (r != null) {
                int v = (Integer) value;
                if (v < r.min() || v > r.max()) {
                    errors.add(f.getName() + ": must be between " + r.min() + " and " + r.max());
                }
            }
        }
        return errors;
    }

    public static void main(String[] args) throws Exception {
        Employee good = new Employee("Asha", "asha@corp.com", 30);
        Employee bad = new Employee("  ", null, 15);
        System.out.println("good -> " + validate(good));
        System.out.println("bad  -> " + validate(bad));
        System.out.println("Retention of NotBlank: "
                + NotBlank.class.getAnnotation(Retention.class).value());
    }
}`,
    output: `good -> []
bad  -> [age: must be between 18 and 60, email: must not be blank, name: name is required]
Retention of NotBlank: RUNTIME`,
    lineByLine: [
      { lines: '1-3', text: 'Imports: annotation types (Retention, Target...), reflection Field, and collections.' },
      { lines: '5', text: '@Retention(RUNTIME) keeps NotBlank in the .class file AND makes it visible to reflection. Without it, getAnnotation would return null.' },
      { lines: '6', text: '@Target(FIELD) means NotBlank may only be placed on fields. Putting it on a method would be a compile error.' },
      { lines: '7-9', text: 'Declares the annotation type with @interface. message() is an element with a default value, so it is optional when used.' },
      { lines: '11-16', text: 'A second annotation, Range, with two int elements, both with defaults.' },
      { lines: '19-20', text: 'Uses NotBlank and overrides the default message.' },
      { lines: '21-22', text: 'Uses NotBlank with no arguments, so message() returns the default "must not be blank".' },
      { lines: '23-24', text: 'Range with named elements. Values must be compile-time constants.' },
      { lines: '25', text: 'notes has no annotation, so the validator ignores it.' },
      { lines: '35-37', text: 'validate works for ANY object: it asks the object\'s Class for all declared fields (including private ones).' },
      { lines: '38', text: 'getDeclaredFields() does not promise any order, so we sort by name to make the output the same on every JVM.' },
      { lines: '40-41', text: 'setAccessible(true) lets reflection read private fields; f.get(obj) reads the value from this particular object.' },
      { lines: '42-45', text: 'getAnnotation returns the annotation instance or null. If present and the value is null or blank, an error is added using the element value nb.message().' },
      { lines: '46-52', text: 'Same idea for Range: read min() and max() from the annotation and compare with the field value (auto-unboxed from Integer).' },
      { lines: '58-61', text: 'A valid and an invalid Employee are validated. The invalid one has a blank name, a null email and age 15.' },
      { lines: '62-63', text: 'Annotations are themselves annotated: we read the @Retention meta-annotation that sits on NotBlank.' },
    ],
  },
  execution: [
    'javac compiles the two @interface declarations into annotation interfaces and records their RUNTIME retention in NotBlank.class and Range.class.',
    'Because of RUNTIME retention, the annotations used on Employee\'s fields are written into Employee.class as RuntimeVisibleAnnotations attributes.',
    'main creates good (all fields valid) and bad ("  ", null, 15).',
    'validate(good): fields are sorted to age, email, name, notes. age=30 is inside 18..60, email and name are not blank, notes has no annotation. The list stays empty and "good -> []" is printed.',
    'validate(bad): age=15 fails Range and adds "age: must be between 18 and 60". email is null, so NotBlank adds its default message. name is "  " and isBlank() is true, so the custom message "name is required" is added.',
    'The errors list is printed in sorted field order.',
    'Finally NotBlank.class.getAnnotation(Retention.class).value() returns the enum constant RUNTIME, which prints as "RUNTIME".',
  ],
  diagram: {
    title: 'Who reads an annotation, and when (decided by @Retention)',
    ascii: `   Source (.java)          javac              .class file             JVM at runtime
  ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐    ┌────────────────────┐
  │ @Override    │───▶│ checked, then │    │                  │    │                    │
  │ (SOURCE)     │    │ thrown away   │    │   (not there)    │    │   (not there)      │
  ├──────────────┤    ├──────────────┤    ├──────────────────┤    ├────────────────────┤
  │ @Foo         │───▶│ copied        │───▶│ stored           │    │ NOT visible to     │
  │ (CLASS) =    │    │               │    │                  │    │ reflection         │
  │ default      │    │               │    │                  │    │                    │
  ├──────────────┤    ├──────────────┤    ├──────────────────┤    ├────────────────────┤
  │ @Component   │───▶│ copied        │───▶│ stored           │───▶│ getAnnotation()    │
  │ @NotBlank    │    │               │    │                  │    │ Spring / Hibernate │
  │ (RUNTIME)    │    │               │    │                  │    │ Bean Validation    │
  └──────────────┘    └──────┬───────┘    └──────────────────┘    └────────────────────┘
                             │
                  annotation processors run here
                  (MapStruct, Lombok, Dagger generate code)`,
  },
  mistakes: [
    { mistake: 'Writing a custom annotation without @Retention(RetentionPolicy.RUNTIME) and then wondering why getAnnotation() returns null.', fix: 'The default retention is CLASS, which is invisible to reflection. Add @Retention(RUNTIME) for anything you read at runtime.' },
    { mistake: 'Thinking an annotation "does something" on its own (e.g. adding @NotBlank and expecting it to be checked automatically).', fix: 'Something must read it. In Spring MVC you need @Valid on the @RequestBody parameter (and the validation starter) for @NotBlank to be enforced.' },
    { mistake: 'Giving an element a null default or a non-constant value, e.g. String name() default null;', fix: 'Not allowed. Use a sentinel like "" or a special constant, and only compile-time constants as values.' },
    { mistake: 'Expecting @Inherited to make method annotations or interface annotations inherited.', fix: '@Inherited only works for class-level annotations from a superclass to a subclass. Spring uses its own merged-annotation search (AnnotatedElementUtils) to look further.' },
    { mistake: 'Silencing warnings broadly with @SuppressWarnings("all") on a whole class.', fix: 'Put @SuppressWarnings("unchecked") on the smallest scope possible (a single local variable or method) and add a comment explaining why it is safe.' },
    { mistake: 'Putting @Transactional on a private method, or calling it from another method of the same class, and expecting a transaction.', fix: 'Spring applies it through a proxy, so only calls coming from outside the bean through the proxy are intercepted. Put it on a public method of a bean and call it from another bean.' },
  ],
  realTimeUsage: [
    'Spring stereotypes @Component, @Service, @Repository and @Controller mark classes for component scanning. At startup Spring scans the packages under your @SpringBootApplication class, reads class metadata (it uses ASM to read bytecode without loading every class) and registers a bean for each annotated class.',
    'Spring then reads @Autowired (or just a single constructor) to inject dependencies, @Value to inject properties, and @Bean methods inside @Configuration classes.',
    '@Transactional, @Cacheable, @Async and @PreAuthorize are read when beans are created: Spring wraps the bean in a proxy (JDK dynamic proxy or CGLIB subclass) that runs extra logic before and after your method.',
    '@RequestMapping / @GetMapping / @PostMapping, @PathVariable and @RequestBody are read by Spring MVC to build the URL-to-method routing table at startup.',
    'JPA/Hibernate: @Entity, @Table, @Id, @GeneratedValue, @Column, @OneToMany tell Hibernate how to map classes to tables.',
    'Jakarta Bean Validation (Hibernate Validator): @NotBlank, @Email, @Size, @Min on DTO fields, triggered by @Valid in a controller. Our example is a tiny version of this.',
    'Lombok (@Getter, @Setter, @Builder, @RequiredArgsConstructor, @Slf4j) and MapStruct (@Mapper) generate code at compile time, so there is no reflection cost at runtime.',
    'JUnit 5: @Test, @BeforeEach, @ParameterizedTest, @DisplayName. Jackson: @JsonProperty, @JsonIgnore.',
  ],
  interview: [
    {
      q: 'What are the retention policies, and which one do frameworks like Spring need?',
      a: 'SOURCE: kept only in source code and discarded by javac (e.g. @Override, @SuppressWarnings). CLASS: written into the .class file but not available through reflection; this is the default. RUNTIME: written into the .class file and readable with reflection at runtime. Spring, JPA, Jackson and Bean Validation read annotations at runtime, so their annotations use RUNTIME.',
      followUps: ['What happens if you forget @Retention on a custom annotation?', 'Why would anyone use CLASS retention? (Bytecode tools and some processors read it without needing reflection.)'],
    },
    {
      q: 'How do you create and process a custom annotation?',
      a: 'Declare it with @interface, add @Retention(RUNTIME) and a @Target, and define elements as no-arg methods with optional defaults. Then use reflection: get the Class, Method or Field, call getAnnotation(MyAnno.class) and read its element values. In Spring you usually do not use raw reflection. You write an aspect with @Around("@annotation(com.app.Audit)") or a BeanPostProcessor, or a ConstraintValidator for a custom validation annotation.',
      followUps: ['What types can annotation elements have?', 'How would you build a @LogExecutionTime annotation in Spring Boot?'],
    },
    {
      q: 'What is the difference between processing annotations at compile time and at runtime?',
      a: 'Compile-time processors (the javax.annotation.processing API) run inside javac and usually generate new source files, as MapStruct and Dagger do. Lombok also runs at compile time but changes the compiler\'s syntax tree directly. There is no reflection cost at runtime, and errors show up during the build. Runtime processing (Spring, Hibernate, Jackson) uses reflection on RUNTIME-retained annotations. It is flexible, but it adds startup work, and mistakes only show up when the app runs.',
      followUps: ['Why does Spring Boot startup get slower with a very large classpath?', 'What does Spring AOT / GraalVM native image change here?'],
    },
    {
      q: 'Explain @Override, @FunctionalInterface, @SafeVarargs and @Deprecated(forRemoval = true).',
      a: '@Override asks the compiler to verify that the method really overrides or implements a supertype method. @FunctionalInterface asks it to verify that the interface has exactly one abstract method. @SafeVarargs promises that a generic varargs method does not misuse its array, which suppresses heap-pollution warnings. It is allowed only on static, final or private methods and on constructors. @Deprecated marks an API as discouraged, and since Java 9 its since and forRemoval elements say when it was deprecated and whether it will be deleted. forRemoval = true produces a stronger "removal" warning.',
      followUps: ['Is @Override required for overriding to work?', 'Can a @FunctionalInterface have default methods?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is an annotation in Java?',
      options: ['A special kind of comment ignored by everything', 'A keyword that changes how a method executes', 'Metadata attached to code that tools can read', 'A type of exception'], answer: 2,
      explanation: 'Annotations are metadata. They do nothing by themselves; the compiler, annotation processors or frameworks read them and act.',
      whyWrong: ['Unlike comments, annotations can be stored in .class files and read by tools.', 'An annotation does not change execution unless some tool reads it.', '', 'Annotations are unrelated to exceptions.'],
    },
    {
      difficulty: 'BASIC', question: 'Which annotation makes the compiler verify that a method really overrides a parent method?',
      options: ['@Override', '@Inherited', '@Overload', '@Super'], answer: 0,
      explanation: '@Override triggers a compile error if the method does not override or implement a supertype method.',
      whyWrong: ['', '@Inherited is a meta-annotation about class-level annotation inheritance.', 'There is no @Overload annotation.', 'There is no @Super annotation.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword is used to declare a custom annotation type?',
      options: ['@annotation', 'annotation class', 'interface @', '@interface'], answer: 3,
      explanation: 'public @interface MyAnno { ... } declares an annotation type.',
      whyWrong: ['Not valid Java syntax.', 'That is Kotlin syntax, not Java.', 'The @ goes before interface, with no space required.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `import java.lang.annotation.*;
@interface Audit { }
@Audit
public class Main {
    public static void main(String[] args) {
        System.out.println(Main.class.getAnnotation(Audit.class));
    }
}`,
      options: ['@Audit()', 'null', 'Compilation error', 'true'], answer: 1,
      explanation: 'Audit has no @Retention, so the default CLASS retention applies. The annotation is in the .class file but not visible to reflection, so getAnnotation returns null.',
      whyWrong: ['It would print something like @Audit() only with RUNTIME retention.', '', 'The code compiles fine.', 'getAnnotation returns an annotation or null, not a boolean.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this class is compiled?',
      code: `public class Point {
    int x;
    @Override
    public boolean equals(Point other) {
        return other != null && x == other.x;
    }
}`,
      options: ['It compiles and overrides Object.equals', 'It compiles with a warning', 'Compilation error: method does not override a supertype method', 'Runtime ClassCastException'], answer: 2,
      explanation: 'Object.equals takes an Object parameter. equals(Point) is an overload, not an override, so @Override makes javac fail. This is exactly the kind of bug @Override exists to catch.',
      whyWrong: ['The parameter type differs, so it is an overload.', 'It is an error, not a warning.', '', 'Nothing runs, because compilation fails.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is NOT a legal element type in an annotation?',
      options: ['String', 'Class<?>', 'An enum type', 'List<String>'], answer: 3,
      explanation: 'Allowed: primitives, String, Class, enums, annotations and one-dimensional arrays of these. Use String[] instead of List<String>.',
      whyWrong: ['String is allowed.', 'Class is allowed.', 'Enums are allowed (e.g. RetentionPolicy).', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME)
@interface Secured { }

@Secured
class BaseService { }
class OrderService extends BaseService { }

// in main:
System.out.println(BaseService.class.isAnnotationPresent(Secured.class) + " "
    + OrderService.class.isAnnotationPresent(Secured.class));`,
      options: ['true false', 'true true', 'false false', 'false true'], answer: 0,
      explanation: 'Class annotations are not inherited unless the annotation type itself is marked @Inherited. Adding @Inherited to Secured would print "true true".',
      whyWrong: ['', 'That needs @Inherited on Secured.', 'BaseService is directly annotated with a RUNTIME annotation.', 'The subclass cannot have it while the parent does not.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `@interface Tag {
    String name();
}
public class Main {
    @Tag("payments")
    void pay() { }
}`,
      options: ['Compiles; "payments" is assigned to name', 'Compiles; name stays empty', 'Runtime error when pay() is called', 'Compilation error'], answer: 3,
      explanation: 'The short form @Tag("x") only works when the element is named value. Here you must write @Tag(name = "payments").',
      whyWrong: ['The shortcut works only for an element named value.', 'name has no default, so it must be provided.', 'This is detected at compile time.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does Spring Boot discover your @Service and @Repository classes?',
      options: ['You must list every class in application.properties', 'Component scanning: at startup it scans packages under the @SpringBootApplication class, reads class metadata for stereotype annotations and registers beans', 'The JVM automatically instantiates any class with an annotation', 'javac generates a list of beans at compile time by default'], answer: 1,
      explanation: '@SpringBootApplication includes @ComponentScan. Spring scans the classpath from that package downward, detects @Component and its specialisations, and registers bean definitions.',
      whyWrong: ['No listing is needed. That is the point of annotation-based configuration.', '', 'The JVM itself ignores annotations.', 'By default scanning happens at runtime. An optional index (spring-context-indexer) or Spring AOT can precompute it, but that is not the default.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A public @Transactional method saveAll() is called from another method of the SAME bean. No transaction starts. Why?',
      options: ['@Transactional works only on private methods', 'The annotation needs SOURCE retention', 'Spring applies @Transactional via a proxy; a self-call uses "this" and bypasses the proxy', 'Transactions require Java 21 virtual threads'], answer: 2,
      explanation: 'The proxy around the bean intercepts only calls that come in from outside. this.saveAll() goes straight to the target object. Fixes: move the method to another bean, inject the bean\'s own proxy, or use AspectJ weaving.',
      whyWrong: ['It is the reverse: proxies cannot intercept private methods.', 'Spring needs RUNTIME retention, and @Transactional already has it.', '', 'Unrelated to virtual threads.'],
    },
  ],
  keyDefinitions: [
    { term: 'Annotation', meaning: 'Metadata attached to code with @Name; read by the compiler, processors or frameworks.' },
    { term: '@interface', meaning: 'Keyword to declare a custom annotation type.' },
    { term: 'Element', meaning: 'A no-arg method inside an @interface that holds a value, optionally with a default.' },
    { term: 'Meta-annotation', meaning: 'An annotation applied to an annotation type: @Retention, @Target, @Documented, @Inherited, @Repeatable.' },
    { term: 'Retention policy', meaning: 'SOURCE, CLASS (default) or RUNTIME: how long the annotation is kept.' },
    { term: 'Annotation processor', meaning: 'A plugin that runs inside javac to inspect annotations and generate code (MapStruct, Dagger).' },
  ],
  importantNotes: [
    'Annotations do nothing on their own. Some tool must read them.',
    'Default retention is CLASS, which is invisible to reflection. Use RUNTIME for runtime processing.',
    'Element values must be compile-time constants and can never be null.',
    'The short form @A("x") works only for an element named value.',
    '@Inherited applies only to class-level annotations passed from a superclass to a subclass.',
    'Spring-managed annotations like @Transactional work through proxies, so self-invocation and private methods are not intercepted.',
  ],
  quickRevision: [
    'Built-ins: @Override, @Deprecated(since, forRemoval), @SuppressWarnings, @FunctionalInterface, @SafeVarargs.',
    'Meta: @Retention, @Target, @Documented, @Inherited, @Repeatable.',
    'Custom: @Retention(RUNTIME) @Target(FIELD) @interface X { String message() default "..."; }',
    'Read: field.getAnnotation(X.class) returns null or the annotation; x.message() gives the value.',
    'Compile time: Lombok, MapStruct. Runtime: Spring, Hibernate, Jackson, Bean Validation.',
  ],
}
