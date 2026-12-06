import type { Lesson } from '../types'

export const records: Lesson = {
  slug: 'm8-records',
  javaVersion: 'Java 16+ (preview in 14 and 15, final in 16 via JEP 395)',
  readMinutes: 22,
  kidExplanation:
    'Think of a report card. Once the school prints it, it shows your name, class and marks, and nobody can scribble new marks on it. If two report cards have exactly the same name, class and marks, they say the same thing. A record is Java\'s report card: you list what it holds, Java prints it for you, and after that it cannot be changed.',
  simplerExplanation:
    'A record is a sealed envelope with a see-through window. You decide what goes inside (name, age) when you seal it. Anyone can look through the window and read the values, but nobody can open it and swap them. Another example: a train ticket. It shows from, to, date and seat. Two tickets with the same details are equal, and you cannot rewrite the date on a printed ticket. You would ask for a new ticket instead.',
  definition:
    'A record (final in Java 16, JEP 395, after previews in Java 14 and 15) is a special kind of class that is a transparent, shallowly immutable carrier for a fixed set of values called components. From the header record Point(int x, int y) the compiler generates private final fields, a canonical constructor, public accessor methods x() and y() (no "get" prefix), and equals(), hashCode() and toString() based on all components. A record is implicitly final and implicitly extends java.lang.Record.',
  why: [
    'Removes boilerplate: a five-field DTO that needed about 60 lines (fields, constructor, getters, equals, hashCode, toString) becomes one line.',
    'equals and hashCode are generated correctly from all components, so records work safely as HashMap keys and in HashSets.',
    'Immutability by default makes records safe to share between threads and easy to reason about.',
    'The intent is clear: a record says "this class is just data", which helps readers and tools (Jackson, Spring, IDEs).',
    'Records pair with sealed interfaces and pattern matching (Java 21) to model data cleanly; record patterns can take a record apart in a switch.',
  ],
  realWorld: {
    title: 'An Aadhaar card or a PAN card',
    text: 'A PAN card holds a fixed set of details: number, name, date of birth. It is issued once and you cannot edit it with a pen. If something changes, a new card is issued. Two cards with the same details describe the same person. A record works the same way: new PanCard("ABCDE1234F", "Asha", dob) is issued once, its values are read with pan.number(), and changing a value means creating a new record.',
  },
  internal: [
    'For record Point(int x, int y) the compiler generates: public final class Point extends java.lang.Record, private final int x and y, a canonical constructor Point(int, int), accessors public int x() and public int y(), and public final equals, hashCode and toString. Run javap -p Point.class to see all of this.',
    'equals, hashCode and toString are not ordinary generated source code: the compiler emits an invokedynamic call to java.lang.runtime.ObjectMethods, which builds the implementation at runtime from the component list. Behaviour: equals compares every component, toString prints Point[x=1, y=2].',
    'Records implicitly extend java.lang.Record, so they cannot extend any other class. They can implement any number of interfaces.',
    'A record is implicitly final (no subclasses) and cannot be abstract. A nested record is implicitly static, and a record can also be declared locally inside a method.',
    'You cannot declare instance fields in a record body ("field declaration must be static"). Static fields, static methods, instance methods, nested types and extra constructors are all allowed.',
    'A compact constructor (Money { ... }) has no parameter list. Its body runs first, and the compiler then assigns the (possibly reassigned) parameters to the fields at the end, so you validate and normalise there. You cannot write this.x = ... inside it.',
    'Any non-canonical constructor must start by calling another constructor with this(...), so every path ends in the canonical constructor and its validation.',
    'Immutability is shallow: final stops the field from pointing to another object, but a List component can still be modified unless you store an unmodifiable copy (List.copyOf).',
    'Class.isRecord() and Class.getRecordComponents() (reflection) let frameworks such as Jackson discover components and call the canonical constructor.',
  ],
  syntax: {
    code: `// Header = the components. The body is optional.
record Point(int x, int y) { }

record Range(int min, int max) {
    // compact canonical constructor: validate / normalise
    Range {
        if (min > max) throw new IllegalArgumentException("min > max");
    }

    // extra constructor: must delegate with this(...)
    Range(int max) { this(0, max); }

    // static fields and methods are allowed
    static final Range EMPTY = new Range(0, 0);

    // instance methods are allowed
    int length() { return max - min; }
}

Point p = new Point(3, 4);
int x = p.x();               // accessor: x(), NOT getX()`,
    note: 'Not allowed: extends, instance fields, assigning fields outside the constructor, abstract records.',
  },
  example: {
    title: 'Validation, normalisation, custom constructors and defensive copies',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class RecordsDemo {

    record Money(String currency, long paise) implements Comparable<Money> {
        static final Money ZERO = new Money("INR", 0);

        Money {
            Objects.requireNonNull(currency, "currency is required");
            if (paise < 0) {
                throw new IllegalArgumentException("negative amount: " + paise);
            }
            currency = currency.toUpperCase();
        }

        Money(long rupees) {
            this("INR", rupees * 100);
        }

        Money plus(Money other) {
            return new Money(currency, paise + other.paise);
        }

        @Override
        public int compareTo(Money other) {
            return Long.compare(paise, other.paise);
        }
    }

    record Order(long id, String customer, List<String> items) {
        Order {
            items = List.copyOf(items);
        }
    }

    public static void main(String[] args) {
        var a = new Money("inr", 15000);
        var b = new Money(150);
        System.out.println(a);
        System.out.println(a.currency() + " " + a.paise());
        System.out.println("equals: " + a.equals(b) + ", same hash: " + (a.hashCode() == b.hashCode()) + ", ==: " + (a == b));
        System.out.println("sum: " + a.plus(b) + ", bigger than ZERO: " + (a.compareTo(Money.ZERO) > 0));

        try {
            new Money("INR", -5);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }

        List<String> cart = new ArrayList<>(List.of("pen", "book"));
        var order = new Order(1, "Asha", cart);
        cart.add("bag");
        System.out.println(order);
        try {
            order.items().add("hack");
        } catch (UnsupportedOperationException e) {
            System.out.println("items cannot be modified");
        }

        record Line(String customer, int count) { }
        var line = new Line(order.customer(), order.items().size());
        System.out.println(line + " is a record: " + line.getClass().isRecord());
    }
}`,
    output: `Money[currency=INR, paise=15000]
INR 15000
equals: true, same hash: true, ==: false
sum: Money[currency=INR, paise=30000], bigger than ZERO: true
rejected: negative amount: -5
Order[id=1, customer=Asha, items=[pen, book]]
items cannot be modified
Line[customer=Asha, count=2] is a record: true`,
    lineByLine: [
      { lines: '7', text: 'A nested record with two components. It implements an interface (Comparable), which records are allowed to do. It cannot use extends.' },
      { lines: '8', text: 'A static field is allowed in a record. An instance field here would be a compile error.' },
      { lines: '10', text: 'Compact canonical constructor: no parentheses, no parameter list. The parameters currency and paise are available implicitly.' },
      { lines: '11-14', text: 'Validation. Every Money ever created passes through here, so an invalid Money cannot exist.' },
      { lines: '15', text: 'Normalisation: we reassign the PARAMETER. After the body ends, the compiler assigns this.currency = currency, so the field gets "INR".' },
      { lines: '18-20', text: 'A custom (non-canonical) constructor. Its first statement must be this(...), which delegates to the canonical constructor and its validation.' },
      { lines: '22-24', text: 'An instance method. Records are immutable, so "changing" a value means returning a new record.' },
      { lines: '26-29', text: 'Implementing Comparable<Money> by comparing the amount.' },
      { lines: '32-36', text: 'Order has a List component. The compact constructor replaces it with List.copyOf(items), an unmodifiable snapshot (defensive copy).' },
      { lines: '39-40', text: '"inr" is normalised to "INR". new Money(150) delegates to new Money("INR", 15000).' },
      { lines: '41', text: 'The generated toString(): RecordName[component=value, ...].' },
      { lines: '42', text: 'Accessors are named after the components: currency() and paise(), not getCurrency().' },
      { lines: '43', text: 'Generated equals/hashCode compare all components, so a and b are equal with equal hash codes, but they are still two different objects (== is false).' },
      { lines: '44', text: 'plus returns a new Money; compareTo against the static ZERO constant.' },
      { lines: '46-50', text: 'A negative amount is rejected inside the compact constructor.' },
      { lines: '52-55', text: 'We add "bag" to the original list AFTER creating the order. Thanks to List.copyOf, the order still holds [pen, book].' },
      { lines: '56-60', text: 'The stored list is unmodifiable, so add() throws UnsupportedOperationException.' },
      { lines: '62-64', text: 'A local record declared inside a method, handy for grouping intermediate values. isRecord() confirms it is a record class.' },
    ],
  },
  execution: [
    'Class Money is initialised: the static field ZERO is created via the compact constructor (currency "INR", 0 paise).',
    'new Money("inr", 15000): the compact constructor checks for null and a negative amount, reassigns currency to "INR", then the compiler-added code assigns both fields.',
    'new Money(150): this("INR", 15000) runs the canonical constructor; b equals a component by component.',
    'println(a) calls the generated toString: Money[currency=INR, paise=15000].',
    'equals is true, hash codes match, == is false because they are two objects on the heap.',
    'a.plus(b) creates a third Money with 30000 paise; compareTo(ZERO) is positive.',
    'new Money("INR", -5) throws inside the compact constructor; the catch prints the message.',
    'Order copies the cart with List.copyOf, so later changes to cart are not seen; trying to modify order.items() throws.',
    'The local record Line is created and printed with its own generated toString.',
  ],
  diagram: {
    title: 'What the compiler generates for a record (verified with javap -p)',
    ascii: `  You write:
 ┌──────────────────────────────────────┐
 │ public record Point(int x, int y) {} │
 └──────────────────────────────────────┘
                    │ javac
                    ▼
 javap -p Point.class shows:
 ┌──────────────────────────────────────────────────────┐
 │ public final class Point extends java.lang.Record    │
 │   private final int x;                               │
 │   private final int y;                               │
 │   public Point(int, int);           // canonical     │
 │   public int x();                   // accessor      │
 │   public int y();                   // accessor      │
 │   public final boolean equals(java.lang.Object);     │
 │   public final int hashCode();                       │
 │   public final java.lang.String toString();          │
 └──────────────────────────────────────────────────────┘

 Compact constructor flow for new Money("inr", 15000):
   your body runs (validate, currency = "INR")
        ──▶ compiler-added: this.currency = currency; this.paise = paise;`,
  },
  mistakes: [
    { mistake: 'Calling p.getX() on a record.', fix: 'Accessors have the same name as the component: p.x(). If a library insists on getters, check that it supports records (Jackson 2.12+ does).' },
    { mistake: 'Declaring an instance field inside the record body: record User(String name) { int loginCount; }', fix: 'Compile error "field declaration must be static". All state must be in the header. Only static fields are allowed in the body.' },
    { mistake: 'Writing record Admin(String name) extends User { }', fix: 'Records implicitly extend java.lang.Record and cannot extend anything else. Use an interface (implements) to share behaviour.' },
    { mistake: 'Writing this.name = name inside a compact constructor.', fix: 'Compile error "cannot assign a value to final variable". In a compact constructor you reassign the parameter (name = name.trim()); the compiler assigns the field afterwards.' },
    { mistake: 'A custom constructor that does not delegate: record R(int x) { R(String s) { ... } }', fix: 'Compile error "constructor is not canonical, so it must invoke another constructor". Start it with this(...).' },
    { mistake: 'Believing a record with a List component is fully immutable.', fix: 'The reference is final but the list can still change, and the caller still holds the original list. Use items = List.copyOf(items) in the compact constructor.' },
    { mistake: 'Trying to make a JPA @Entity a record.', fix: 'JPA needs a no-arg constructor, non-final fields it can set, and (for lazy loading) a non-final class it can proxy. Keep entities as classes; use records for DTOs and projections.' },
  ],
  realTimeUsage: [
    'Spring Boot REST DTOs: public record CreateOrderRequest(@NotBlank String customer, @NotEmpty List<String> items) { } with @Valid @RequestBody. Jackson has supported (de)serialising records since version 2.12, which Spring Boot 2.5+ ships with.',
    'Spring Data JPA projections: a record can be a class-based (DTO) projection, e.g. List<OrderSummary> findByCustomer(String c), or a JPQL constructor expression select new com.shop.OrderSummary(o.id, o.total) from Order o.',
    'JPA entities cannot be records: Hibernate needs a no-arg constructor, mutable fields for dirty checking, and a non-final class for lazy-loading proxies. Hibernate 6.2+ does allow records as @Embeddable value types.',
    'Spring Boot 3 binds @ConfigurationProperties to records through constructor binding: record MailProperties(String host, int port) { }.',
    'Records vs Lombok @Value: both give immutable classes with equals/hashCode/toString. @Value generates getX() getters and can be combined with @Builder and other Lombok features; a record is built into the language (no annotation processor) but has x() accessors and cannot extend a class. Many teams are moving simple DTOs from @Value to records.',
    'Composite map keys and event payloads: record CacheKey(String tenant, long id) as a HashMap key, or record OrderPlaced(long orderId, Instant at) published to Kafka or Spring application events.',
  ],
  interview: [
    {
      q: 'What does the compiler generate for a record?',
      a: 'For record Point(int x, int y): a final class extending java.lang.Record, a private final field per component, a public canonical constructor taking all components in order, a public accessor per component named like the component (x(), y()), and equals, hashCode and toString based on all components. javap -p confirms it. You can override any of these, but accessors must stay public and keep the same return type.',
      followUps: ['Why are the accessors not called getX()?', 'Can you override equals in a record?', 'How are equals/hashCode actually implemented (hint: invokedynamic and ObjectMethods)?'],
    },
    {
      q: 'What is a compact constructor and when would you use it?',
      a: 'It is a canonical constructor declared without a parameter list: Range { ... }. The parameters are implicit, and the compiler assigns the fields after your body finishes. You use it for validation (throw if min > max), normalisation (trim or upper-case a String) and defensive copies (items = List.copyOf(items)). You must not assign this.field inside it.',
      followUps: ['What happens if you write this.min = min in a compact constructor?', 'Can a record have more than one constructor?', 'How does a non-canonical constructor reach the validation?'],
    },
    {
      q: 'Are records fully immutable?',
      a: 'Only shallowly. The fields are final, so they always refer to the same objects, but if a component is mutable (a List, an array, a Date) its contents can change through the caller\'s reference or the accessor. Make a defensive copy in the compact constructor (List.copyOf, or clone() for arrays) and, for arrays, also return a copy from the accessor.',
      followUps: ['What does List.copyOf return if you pass it a list containing null?', 'Why is an array component especially risky for equals()?'],
    },
    {
      q: 'Can a JPA entity be a record? Where do records fit in a Spring Boot application?',
      a: 'No. JPA entities need a no-arg constructor, non-final mutable fields that Hibernate can populate and track for dirty checking, and a non-final class for lazy-loading proxies; records have none of these. Records fit as request/response DTOs (Jackson 2.12+), Spring Data projections or JPQL constructor-expression results, @ConfigurationProperties classes, event payloads and cache keys.',
      followUps: ['Record or Lombok @Value for a DTO?', 'How do you map an entity to a record DTO?', 'Can a record be an @Embeddable?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'For record Point(int x, int y), how do you read x?',
      options: ['p.getX()', 'p.x()', 'p.x', 'p.get("x")'], answer: 1,
      explanation: 'Record accessors are named after the component with no "get" prefix.',
      whyWrong: ['Records do not generate getX().', '', 'The field x is private.', 'There is no such generic method.'],
    },
    {
      difficulty: 'BASIC', question: 'In which Java version did records become a final (non-preview) feature?',
      options: ['Java 11', 'Java 14', 'Java 15', 'Java 16'], answer: 3,
      explanation: 'Records were previewed in Java 14 (JEP 359) and 15 (JEP 384) and finalized in Java 16 (JEP 395). javac --release 15 rejects them without preview flags.',
      whyWrong: ['Java 11 has no records.', 'Java 14 had only the first preview.', 'Java 15 had the second preview.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `record P(int x, int y) { }
P p = new P(1, 2), q = new P(1, 2);
System.out.println(p.equals(q) + " " + (p == q) + " " + p);`,
      options: ['true false P[x=1, y=2]', 'false false P@1b6d3586', 'true true P[x=1, y=2]', 'true false P(x=1, y=2)'], answer: 0,
      explanation: 'Generated equals compares components (true); == compares references (false); toString uses Name[comp=value, ...].',
      whyWrong: ['', 'Records override equals and toString.', 'Two new objects are never ==.', 'Records use square brackets. Lombok uses parentheses.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the result of compiling this?',
      code: `record User(String name) {
    int loginCount;
}`,
      options: ['Compiles; loginCount defaults to 0', 'Compiles; loginCount becomes a second component', 'Compilation error: field declaration must be static', 'Compiles, but loginCount is final'], answer: 2,
      explanation: 'Records cannot declare instance fields. All state must be listed in the header. Only static fields are allowed in the body.',
      whyWrong: ['Instance fields are rejected.', 'The body never adds components.', '', 'It does not compile at all.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `record Name(String v) {
    Name { v = v.trim(); }
}
System.out.println("[" + new Name("  Ravi ").v() + "]");`,
      options: ['[  Ravi ]', 'Compilation error: cannot assign to v', '[null]', '[Ravi]'], answer: 3,
      explanation: 'In a compact constructor you may reassign the parameter. The compiler assigns the field from the parameter after the body, so the trimmed value is stored.',
      whyWrong: ['The parameter was trimmed before the field was assigned.', 'Reassigning the parameter is allowed; only this.v = ... is forbidden.', 'The field is assigned automatically at the end.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these can a record do?',
      options: ['extends another class', 'be declared abstract', 'have a mutable instance field', 'implements an interface'], answer: 3,
      explanation: 'Records can implement any number of interfaces. They implicitly extend java.lang.Record, are implicitly final, and cannot declare instance fields.',
      whyWrong: ['A record already extends java.lang.Record.', '"modifier abstract not allowed here".', 'Instance fields are not allowed at all.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `record Team(String name, List<String> members) { }
List<String> m = new ArrayList<>(List.of("Asha"));
Team t = new Team("Dev", m);
m.add("Ravi");
System.out.println(t.members().size());`,
      options: ['1', '2', 'UnsupportedOperationException', 'Compilation error'], answer: 1,
      explanation: 'Records are only shallowly immutable. t stores the same list object, so adding to m is visible through t. A compact constructor with List.copyOf would prevent this.',
      whyWrong: ['That would be the result only with a defensive copy.', '', 'The list is a normal ArrayList, so add works.', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `record R(int x) {
    R { System.out.print("C"); }
    R() { this(7); System.out.print("N"); }
}
System.out.println(" " + new R().x());`,
      options: ['NC 7', 'N 0', 'CN 7', 'Compilation error: two constructors'], answer: 2,
      explanation: 'R() first delegates with this(7), so the compact (canonical) constructor runs and prints C, then the rest of R() prints N. x is 7.',
      whyWrong: ['this(7) runs before the rest of R().', 'x is set to 7 by the canonical constructor.', '', 'Extra constructors are allowed when they delegate with this(...).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why can a JPA @Entity not be a Java record?',
      options: ['JPA needs a no-arg constructor, settable non-final fields and a non-final class for proxies, which records do not allow', 'Records cannot have an @Id annotation', 'Records are slower to serialise', 'Hibernate cannot read private fields'], answer: 0,
      explanation: 'Hibernate instantiates entities reflectively with a no-arg constructor, sets and tracks mutable fields, and subclasses entities for lazy proxies. Records are final with final fields and only a canonical constructor.',
      whyWrong: ['', 'Annotations on components are allowed; the problem is the entity lifecycle.', 'Performance is not the reason.', 'Hibernate reads private fields all the time via reflection.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the most accurate comparison of records and Lombok @Value?',
      options: ['They are identical in every way', 'Records generate getX() just like @Value', 'Both give immutable classes with equals/hashCode/toString; records are part of the language and use x() accessors, @Value needs Lombok and generates getX()', 'Only @Value classes can be used as Spring DTOs'], answer: 2,
      explanation: 'Records need no annotation processor and work with pattern matching; @Value gives getX() getters and combines with other Lombok features. Both are fine as DTOs.',
      whyWrong: ['They differ in accessors, tooling and language support.', 'Records use x(), not getX().', '', 'Spring and Jackson (2.12+) support records too.'],
    },
  ],
  keyDefinitions: [
    { term: 'Record', meaning: 'A final, shallowly immutable data class declared as record Name(components). Final in Java 16 (JEP 395).' },
    { term: 'Component', meaning: 'An entry in the record header; each one becomes a private final field and a public accessor.' },
    { term: 'Canonical constructor', meaning: 'The constructor whose parameters match the components exactly; generated if you do not write it.' },
    { term: 'Compact constructor', meaning: 'A canonical constructor without a parameter list, used for validation and normalisation; fields are assigned after its body.' },
    { term: 'Defensive copy', meaning: 'Storing a copy (List.copyOf) of a mutable argument so outside changes cannot affect the record.' },
    { term: 'java.lang.Record', meaning: 'The implicit superclass of every record, which is why a record cannot extend another class.' },
  ],
  importantNotes: [
    'Preview: Java 14 and 15. Final: Java 16 (JEP 395). javac --release 15 rejects records.',
    'Accessors are x(), not getX(). Overridden accessors must be public.',
    'No extends, no instance fields, no abstract. Implementing interfaces is fine.',
    'Static fields, static methods, instance methods, nested types and local records are allowed.',
    'Non-canonical constructors must call this(...) first.',
    'Immutability is shallow: copy mutable components with List.copyOf / Map.copyOf.',
    'Great for DTOs, projections, keys and events; not for JPA entities.',
  ],
  quickRevision: [
    'record Point(int x, int y) → private final fields + canonical constructor + x()/y() + equals/hashCode/toString.',
    'toString format: Point[x=1, y=2].',
    'Compact constructor: validate and normalise by reassigning parameters.',
    'Implicitly final and extends java.lang.Record.',
    'Defensive copy for List components: List.copyOf.',
    'Spring Boot: DTOs (Jackson 2.12+), projections, @ConfigurationProperties. Not entities.',
  ],
}
