import type { Lesson } from '../types'

export const enumType: Lesson = {
  slug: 'm7-enum',
  javaVersion: 'Java 5+ (arrow switch: Java 14)',
  readMinutes: 22,
  kidExplanation:
    'A traffic light can only be RED, YELLOW or GREEN. It can never be PURPLE or "grren" with a spelling mistake. An enum is a list where you write down every allowed choice once, and Java will not let anybody use anything else. The days of the week, the sizes on a T-shirt (S, M, L, XL) and the status of your food order are all fixed lists like that.',
  simplerExplanation:
    'Think of a lift with buttons G, 1, 2 and 3. You cannot press button 7 because it does not exist. An enum is that fixed panel of buttons. Another example: a pizza order can be PLACED, BAKING, OUT_FOR_DELIVERY or DELIVERED. With an enum, the delivery app can only ever store one of those four. With a plain String someone could type "delivred" by mistake and the app would not notice.',
  definition:
    'An enum (enumeration) is a special kind of class that has a fixed, named set of instances called enum constants. It is declared with the enum keyword. Each constant is a public static final object of the enum type, created once when the enum class is initialised. Every enum implicitly extends java.lang.Enum, so it cannot extend another class, but it can have fields, constructors, methods, and implement interfaces.',
  why: [
    'Type safety: a method taking OrderStatus can only receive one of the declared constants, never a random String or int.',
    'Readability: OrderStatus.SHIPPED is clearer than the "magic number" 2 or the string "S".',
    'Constants can carry data and behaviour (a label, a tax rate, a next() method), not just a name.',
    'The compiler helps you: a switch expression over an enum must cover every constant, so adding a new constant shows you every switch that needs updating.',
    'Built-in tools: values(), valueOf(), ordinal(), compareTo(), and the very fast EnumMap and EnumSet collections.',
    'An enum with one constant is the simplest thread-safe, serialization-safe Singleton.',
  ],
  realWorld: {
    title: 'Order tracking in a shopping app',
    text: 'An order moves PLACED → SHIPPED → DELIVERED, or it may be CANCELLED. Storing this as an enum means the database column, the REST JSON, the switch that picks the customer message and the method that moves to the next status all agree on the same four values. A typo becomes a compile error instead of a production bug.',
  },
  internal: [
    'javac compiles "enum OrderStatus { PLACED, ... }" into roughly "final class OrderStatus extends java.lang.Enum<OrderStatus>" with one public static final field per constant. (If any constant has its own body, the class is not final, because each such body becomes an anonymous subclass.)',
    'The constants are created in a static initialiser, in declaration order, when the class is first used. Class initialisation is thread-safe by JVM rules, so each constant is created exactly once.',
    'Each constant stores name (its identifier as a String) and ordinal (its 0-based position). name() and ordinal() are final methods in Enum. toString() returns the name by default but can be overridden.',
    'The compiler generates two static methods: values(), which returns a new copy of the constants array each call, and valueOf(String), which does an exact, case-sensitive lookup and throws IllegalArgumentException for an unknown name (and NullPointerException for null).',
    'Enum constructors are always private. Writing public or protected is a compile error, and you can never call new OrderStatus(...). Reflection is also blocked: Constructor.newInstance throws IllegalArgumentException("Cannot reflectively create enum objects").',
    'A constant with a body { ... } becomes an anonymous subclass (OrderStatus$1.class and so on). That is how constant-specific method bodies work. Use getDeclaringClass(), not getClass(), to get the enum type of such a constant.',
    'equals() and hashCode() are final and based on identity, so comparing with == is safe and preferred (it is also null-safe).',
    'Serialization writes only the constant\'s name. Deserialization calls valueOf, so no second instance is ever created. This is why the enum singleton is serialization-safe.',
    'EnumSet is backed by a bit vector (a single long for up to 64 constants, in OpenJDK\'s RegularEnumSet). EnumMap is backed by an array indexed by ordinal. Both iterate in declaration order and are much faster than HashSet or HashMap for enum keys.',
  ],
  syntax: {
    code: `// 1. simplest form
enum Size { SMALL, MEDIUM, LARGE }

// 2. with a field, constructor and method
enum Planet {
    MERCURY(3.303e+23), EARTH(5.976e+24);   // constants FIRST, end with ;
    private final double mass;
    Planet(double mass) { this.mass = mass; } // implicitly private
    double mass() { return mass; }
}

// 3. constant-specific bodies + interface
interface Priced { int price(); }
enum Plan implements Priced {
    FREE  { public int price() { return 0; } },
    PRO   { public int price() { return 499; } };
}

// 4. arrow switch expression (Java 14+), exhaustive: no default needed
String msg = switch (size) {
    case SMALL, MEDIUM -> "fits";
    case LARGE -> "too big";
};

// 5. singleton
enum AppConfig { INSTANCE; String env() { return "prod"; } }`,
    note: 'Constants must be the first thing in the body. If anything follows them, end the constant list with a semicolon. Inside a case label you write SHIPPED, not OrderStatus.SHIPPED (qualified names in case labels are only allowed from Java 21).',
  },
  example: {
    title: 'OrderStatus: fields, constant-specific next(), switch, EnumMap, EnumSet, valueOf',
    code: `import java.util.*;

enum OrderStatus {
    PLACED("Order placed") {
        OrderStatus next() { return SHIPPED; }
    },
    SHIPPED("On the way") {
        OrderStatus next() { return DELIVERED; }
    },
    DELIVERED("Delivered") {
        OrderStatus next() { return this; }
    },
    CANCELLED("Cancelled") {
        OrderStatus next() { return this; }
    };

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }

    String label() { return label; }

    abstract OrderStatus next();
}

public class OrderDemo {
    static String customerMessage(OrderStatus s) {
        return switch (s) {
            case PLACED -> "We received your order";
            case SHIPPED -> "Your parcel is on the way";
            case DELIVERED -> "Enjoy your purchase";
            case CANCELLED -> "Refund initiated";
        };
    }

    public static void main(String[] args) {
        for (OrderStatus s : OrderStatus.values()) {
            System.out.println(s.ordinal() + " " + s.name() + " (" + s.label() + ") -> next: " + s.next());
        }
        OrderStatus s = OrderStatus.valueOf("SHIPPED");
        System.out.println(customerMessage(s));

        EnumMap<OrderStatus, Integer> counts = new EnumMap<>(OrderStatus.class);
        counts.put(OrderStatus.DELIVERED, 7);
        counts.put(OrderStatus.PLACED, 3);
        System.out.println(counts);

        EnumSet<OrderStatus> open = EnumSet.range(OrderStatus.PLACED, OrderStatus.SHIPPED);
        System.out.println("Open: " + open + ", closed: " + EnumSet.complementOf(open));

        try {
            OrderStatus.valueOf("shipped");
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}`,
    output: `0 PLACED (Order placed) -> next: SHIPPED
1 SHIPPED (On the way) -> next: DELIVERED
2 DELIVERED (Delivered) -> next: DELIVERED
3 CANCELLED (Cancelled) -> next: CANCELLED
Your parcel is on the way
{PLACED=3, DELIVERED=7}
Open: [PLACED, SHIPPED], closed: [DELIVERED, CANCELLED]
Error: No enum constant OrderStatus.shipped`,
    lineByLine: [
      { lines: '3', text: 'Declares the enum. Behind the scenes it is a class extending java.lang.Enum<OrderStatus>.' },
      { lines: '4-6', text: 'Constant PLACED: ("Order placed") is passed to the constructor, and the { ... } body overrides next() just for this constant. It compiles to an anonymous subclass, OrderStatus$1.' },
      { lines: '7-15', text: 'The other three constants, each with its own next(). DELIVERED and CANCELLED are final states, so they return this. The list ends with ; because more members follow.' },
      { lines: '17', text: 'A normal instance field. Every constant has its own label.' },
      { lines: '19-21', text: 'Constructor with no modifier: enum constructors are implicitly private. It runs once per constant when the enum class is initialised.' },
      { lines: '23', text: 'A regular method shared by all constants.' },
      { lines: '25', text: 'An abstract method. Every constant MUST provide a body, or the code will not compile. This is the "constant-specific method" pattern and replaces a big if/else.' },
      { lines: '29-36', text: 'Arrow switch expression (Java 14+). No break is needed and nothing falls through. Because every constant is covered, no default is required. Remove one case and javac reports "the switch expression does not cover all possible input values".' },
      { lines: '39-41', text: 'values() returns all constants in declaration order. ordinal() is the 0-based position; name() is the exact identifier.' },
      { lines: '42-43', text: 'valueOf("SHIPPED") converts a String into the constant (case-sensitive), which is then passed to the switch.' },
      { lines: '45-48', text: 'EnumMap keeps keys in declaration order (PLACED before DELIVERED) no matter which order you insert them in.' },
      { lines: '50-51', text: 'EnumSet.range takes constants from PLACED to SHIPPED inclusive; complementOf gives all the others.' },
      { lines: '53-57', text: 'valueOf with the wrong case throws IllegalArgumentException with the message "No enum constant OrderStatus.shipped".' },
    ],
  },
  execution: [
    'The first use of OrderStatus (values() at line 39) triggers class initialisation. The static initialiser creates the four constants in order, calling the private constructor with each label, and builds the internal $VALUES array.',
    'The for-each loop walks over a copy of $VALUES and prints ordinal, name, label and next() for each constant. Each next() call runs that constant\'s own overriding body.',
    'valueOf("SHIPPED") looks the name up in an internal map and returns the SHIPPED constant.',
    'customerMessage evaluates the switch expression: it jumps to case SHIPPED and returns "Your parcel is on the way".',
    'EnumMap is filled out of order, but toString iterates by ordinal, so it prints {PLACED=3, DELIVERED=7}.',
    'EnumSet.range builds a bit set with bits 0 and 1. complementOf flips the bits, giving DELIVERED and CANCELLED.',
    'valueOf("shipped") finds no exact match and throws IllegalArgumentException. The catch block prints its message and the program ends.',
  ],
  diagram: {
    title: 'What the compiler builds from an enum',
    ascii: `  enum OrderStatus { PLACED, SHIPPED, DELIVERED, CANCELLED }
                          │ javac
                          ▼
  class OrderStatus extends java.lang.Enum<OrderStatus>
  ┌─────────────────────────────────────────────────────────────┐
  │ public static final OrderStatus PLACED    ──▶ [name="PLACED",    ordinal=0]
  │ public static final OrderStatus SHIPPED   ──▶ [name="SHIPPED",   ordinal=1]
  │ public static final OrderStatus DELIVERED ──▶ [name="DELIVERED", ordinal=2]
  │ public static final OrderStatus CANCELLED ──▶ [name="CANCELLED", ordinal=3]
  │ private static final OrderStatus[] $VALUES                  │
  │ private OrderStatus(String name, int ordinal, ...)          │
  │ public static OrderStatus[] values()     // copy of $VALUES │
  │ public static OrderStatus valueOf(String) // exact match    │
  └─────────────────────────────────────────────────────────────┘

  EnumSet  (bits)     PLACED SHIPPED DELIVERED CANCELLED
  open  = 0b0011  →     1      1        0         0
  EnumMap (array by ordinal): [ 3 | null | 7 | null ]`,
  },
  mistakes: [
    { mistake: 'Mapping a JPA field with @Enumerated(EnumType.ORDINAL) (the default when you write only @Enumerated or nothing at all).', fix: 'Use @Enumerated(EnumType.STRING). With ORDINAL, inserting a new constant in the middle or reordering the list silently changes the meaning of every row already in the database.' },
    { mistake: 'Calling OrderStatus.valueOf(userInput) directly on request data.', fix: 'It is case-sensitive and throws IllegalArgumentException (NullPointerException for null). Normalise the input (trim, toUpperCase(Locale.ROOT)), catch the exception, or use a lookup map that returns Optional.' },
    { mistake: 'Using ordinal() for business logic or storage ("status 2 means delivered").', fix: 'Add an explicit field (code, label, priority) and use that. ordinal is just the position in the source file.' },
    { mistake: 'Writing public OrderStatus(String label) { ... } or trying new OrderStatus("x").', fix: 'Enum constructors are always private, and constants can only be created inside the enum body.' },
    { mistake: 'Adding a default branch to a switch expression over an enum "just in case".', fix: 'Leave it out when all constants are covered. Then the compiler will point out every switch you must update when a new constant is added. A default hides that.' },
    { mistake: 'Using HashMap<OrderStatus, ...> or HashSet<OrderStatus> everywhere.', fix: 'Prefer EnumMap and EnumSet. They are faster, more compact and iterate in declaration order.' },
  ],
  realTimeUsage: [
    'JPA entities: @Enumerated(EnumType.STRING) private OrderStatus status; stores "SHIPPED" in a VARCHAR column. Teams often add a database CHECK constraint, or use an AttributeConverter to store a short stable code.',
    'Jackson serialises enums by name() by default ("SHIPPED"). @JsonValue or @JsonCreator customise the JSON form, and Spring MVC converts a @RequestParam or @PathVariable String to an enum automatically, returning 400 for an unknown value.',
    'Spring itself uses enums widely: HttpStatus, HttpMethod, Propagation and Isolation (for @Transactional), and RequestMethod.',
    'State machines: order or payment workflows where each constant knows its allowed next states (Spring Statemachine also models states as enums).',
    'Role-based security: enum Role { ADMIN, USER } mapped to "ROLE_ADMIN" authorities.',
    'Strategy per constant: tax or discount rules (enum PaymentMode { UPI, CARD, COD } each with its own fee() body) instead of long if/else chains.',
  ],
  interview: [
    {
      q: 'Why is an enum the best way to implement a Singleton?',
      a: 'enum Config { INSTANCE; } gives exactly one instance. It is created during class initialisation, which the JVM makes thread-safe. Serialization stores only the name and deserialization resolves it back to the same constant, so no readResolve is needed. Reflection cannot create enum instances either, because Constructor.newInstance throws. Joshua Bloch (Effective Java, Item 3) calls a single-element enum often the best way to implement a singleton. The limits: it cannot extend another class, and it is created eagerly when the enum class is initialised.',
      followUps: ['How can reflection break a classic private-constructor singleton?', 'Why do you need readResolve() for a serializable class-based singleton?'],
    },
    {
      q: 'Can an enum have a constructor, fields and methods? Can it extend a class or implement an interface?',
      a: 'Yes, it can have fields, methods and constructors, and the constructors are implicitly private. It can implement any number of interfaces. It cannot extend another class, because it already extends java.lang.Enum and Java has single class inheritance. It also cannot be extended by other classes (constant bodies are the only subclasses, and the compiler creates them).',
      followUps: ['What is a constant-specific method body?', 'Can an enum be declared inside a class? Is it static?'],
    },
    {
      q: 'EnumType.STRING vs EnumType.ORDINAL in JPA: which should you use and why?',
      a: 'Use STRING. ORDINAL (the JPA default) stores the 0-based position. If someone later adds ON_HOLD between PLACED and SHIPPED, every stored 1 now means ON_HOLD instead of SHIPPED, and the data is silently corrupted. STRING stores the name, which survives reordering. Its weakness is renaming a constant, which then needs a data migration. For full control, use an AttributeConverter that maps each constant to a stable code.',
      followUps: ['How would you rename an enum constant safely in production?', 'How does Jackson handle an unknown enum value in JSON?'],
    },
    {
      q: 'What do values(), valueOf(), name(), ordinal() and toString() do?',
      a: 'values() is a compiler-generated static method returning a new array of all constants in declaration order. valueOf(String) returns the constant with that exact name, or throws IllegalArgumentException (NullPointerException for null). name() returns the identifier and is final. ordinal() returns the 0-based position and is final. toString() returns name() by default but can be overridden for display, which is why parsing code should use valueOf/name, not toString.',
      followUps: ['Why is comparing enums with == safe?', 'What order does compareTo use for enums?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method returns all constants of an enum?',
      options: ['getAll()', 'values()', 'constants()', 'list()'], answer: 1,
      explanation: 'The compiler generates a static values() method returning an array of all constants in declaration order.',
      whyWrong: ['No such method.', '', 'No such method. (getEnumConstants() exists on Class, not on the enum.)', 'No such method.'],
    },
    {
      difficulty: 'BASIC', question: 'For enum Size { SMALL, MEDIUM, LARGE }, what is Size.SMALL.ordinal()?',
      options: ['0', '1', '-1', '"SMALL"'], answer: 0,
      explanation: 'Ordinals start at 0 and follow declaration order.',
      whyWrong: ['', 'MEDIUM has ordinal 1.', 'Ordinals are never negative.', 'That is name(), and ordinal() returns an int.'],
    },
    {
      difficulty: 'BASIC', question: 'What does every enum implicitly extend?',
      options: ['java.lang.Object only', 'java.lang.Record', 'java.lang.Enum', 'java.util.EnumSet'], answer: 2,
      explanation: 'Every enum extends java.lang.Enum<E>, which is why it cannot extend any other class.',
      whyWrong: ['It reaches Object through Enum, but its direct superclass is Enum.', 'Records extend java.lang.Record, not enums.', '', 'EnumSet is a collection class.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `enum Size { SMALL, MEDIUM, LARGE }
public class Main {
    public static void main(String[] args) {
        System.out.println(Size.valueOf("medium"));
    }
}`,
      options: ['Prints MEDIUM', 'Prints medium', 'Prints null', 'Throws IllegalArgumentException'], answer: 3,
      explanation: 'valueOf is case-sensitive. "medium" does not match MEDIUM, so it throws IllegalArgumentException: No enum constant Size.medium.',
      whyWrong: ['There is no case-insensitive matching.', 'valueOf never creates new constants.', 'It throws rather than returning null.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this is compiled?',
      code: `enum Level { LOW, MEDIUM, HIGH }
// in main:
Level l = Level.HIGH;
int score = switch (l) {
    case LOW -> 1;
    case MEDIUM -> 5;
};
System.out.println(score);`,
      options: ['Prints 0', 'Compilation error: the switch expression does not cover all possible input values', 'Throws MatchException at runtime', 'Prints 5'], answer: 1,
      explanation: 'A switch expression must be exhaustive. HIGH is not handled and there is no default, so javac rejects it.',
      whyWrong: ['There is no implicit default value.', '', 'That only happens for a constant added after compilation (separate compilation). Here the error is at compile time.', 'There is no fall-through with arrows.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `enum Coin {
    PENNY(1), DIME(10);
    private final int cents;
    public Coin(int cents) { this.cents = cents; }
}`,
      options: ['Compiles fine', 'Compiles, but new Coin(5) is now allowed', 'Compilation error: modifier public not allowed here', 'Runtime error on first use'], answer: 2,
      explanation: 'Enum constructors can only be private (or have no modifier, which means private). public and protected are compile errors.',
      whyWrong: ['The public modifier is rejected.', 'You can never instantiate an enum with new.', '', 'The compiler catches this.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `enum Op {
    PLUS  { int apply(int a, int b) { return a + b; } },
    TIMES { int apply(int a, int b) { return a * b; } };
    abstract int apply(int a, int b);
}
// in main:
System.out.println(Op.TIMES.apply(3, 4) + " "
    + (Op.PLUS.getClass() == Op.class) + " "
    + (Op.PLUS.getDeclaringClass() == Op.class));`,
      options: ['12 false true', '12 true true', '7 false true', '12 true false'], answer: 0,
      explanation: 'A constant with a body is an anonymous subclass (Op$1), so getClass() is not Op.class. getDeclaringClass() always returns the enum type.',
      whyWrong: ['', 'getClass() returns the anonymous subclass.', 'TIMES multiplies: 3 * 4 = 12.', 'Both parts are reversed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `enum Day { MON, TUE, WED, THU, FRI }
// in main:
Set<Day> s = EnumSet.of(Day.FRI, Day.MON, Day.WED);
System.out.println(s);`,
      options: ['[FRI, MON, WED]', 'Order is unpredictable', '[MON, WED, FRI]', '[WED, MON, FRI]'], answer: 2,
      explanation: 'EnumSet always iterates in declaration (ordinal) order, whatever the insertion order.',
      whyWrong: ['That is insertion order, which EnumSet does not keep.', 'EnumSet order is fully defined.', '', 'Not any defined order.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An entity uses @Enumerated(EnumType.ORDINAL). A developer adds ON_HOLD between PLACED and SHIPPED. What happens to existing rows?',
      options: ['Hibernate migrates the data automatically', 'Nothing, because ordinals are stored as names', 'The application fails to start', 'Old rows silently change meaning: a stored 1 that meant SHIPPED now reads as ON_HOLD'], answer: 3,
      explanation: 'ORDINAL stores positions. Reordering or inserting constants shifts the positions and silently corrupts the meaning. Use EnumType.STRING or an AttributeConverter.',
      whyWrong: ['Hibernate does no such migration.', 'ORDINAL stores integers, not names.', 'Startup succeeds. The bug is silent, which makes it worse.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is enum Singleton { INSTANCE } considered safer than a class with a private constructor and a static instance?',
      options: ['It is lazily created on first method call', 'It is automatically thread-safe, cannot be duplicated by reflection, and stays single after deserialization', 'It can extend any base class', 'It uses less memory than any other object'], answer: 1,
      explanation: 'The JVM guarantees one instance per constant: class initialisation is thread-safe, reflective creation is forbidden and deserialization resolves by name.',
      whyWrong: ['It is created eagerly when the enum class initialises.', '', 'Enums cannot extend classes.', 'Memory is not the reason.'],
    },
  ],
  keyDefinitions: [
    { term: 'Enum', meaning: 'A class with a fixed set of named instances (constants); extends java.lang.Enum.' },
    { term: 'Enum constant', meaning: 'A public static final instance of the enum, created once at class initialisation.' },
    { term: 'ordinal', meaning: '0-based position of a constant in the declaration. Do not persist it or base logic on it.' },
    { term: 'Constant-specific body', meaning: 'A { ... } after a constant that overrides methods for that constant only (an anonymous subclass).' },
    { term: 'EnumSet / EnumMap', meaning: 'High-performance Set/Map implementations for enum types, backed by a bit vector / array.' },
    { term: 'Exhaustive switch', meaning: 'A switch expression that covers every constant, so no default is needed and the compiler checks completeness.' },
  ],
  importantNotes: [
    'Constants come first in the body. End them with ; if anything follows.',
    'Constructors are implicitly private. You can never use new on an enum.',
    'valueOf is case-sensitive: an unknown name throws IllegalArgumentException, null throws NullPointerException.',
    'Compare enums with ==. It is safe and null-safe.',
    'JPA: always use @Enumerated(EnumType.STRING), never ORDINAL.',
    'Enums cannot extend classes but can implement interfaces.',
  ],
  quickRevision: [
    'enum = fixed set of objects; each is public static final.',
    'values(), valueOf(), name(), ordinal(), compareTo() (by ordinal).',
    'Arrow switch over an enum: no break; exhaustive, so no default needed.',
    'abstract method + per-constant bodies = behaviour per constant.',
    'EnumMap/EnumSet: fast, declaration order.',
    'Singleton: enum X { INSTANCE }. Thread-safe, reflection-proof and serialization-safe.',
  ],
}
