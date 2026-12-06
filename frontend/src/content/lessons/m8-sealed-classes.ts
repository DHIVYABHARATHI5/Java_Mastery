import type { Lesson } from '../types'

export const sealedClasses: Lesson = {
  slug: 'm8-sealed-classes',
  javaVersion: 'Java 17+ (preview in 15 and 16, final in 17 via JEP 409); exhaustive pattern switch needs Java 21',
  readMinutes: 20,
  kidExplanation:
    'Think of a traffic light. It can only be RED, YELLOW or GREEN. Nobody is allowed to add a PURPLE light. Because there are only three choices, a driving teacher can write rules for all of them and be sure nothing is missing. A sealed class is like that traffic light: the parent class writes down the exact list of children it allows, and nobody else can join the family.',
  simplerExplanation:
    'A sealed class is a club with a guest list at the door. Only the names on the list may come in. Another example: a school has exactly three houses, Red House, Blue House and Green House. Every student belongs to one of them and you cannot invent a fourth house. When the sports teacher plans the prize list, she knows she only needs three trophies. In Java, "sealed" is the guest list and "permits" lists the allowed names.',
  definition:
    'A sealed class or interface (final in Java 17, JEP 409, after previews in Java 15 and 16) restricts which classes may extend or implement it. You declare it with the sealed modifier and list the allowed subtypes with permits. Every permitted subclass must itself be declared final, sealed or non-sealed (records and enums are implicitly final). Because the compiler knows the complete list of subtypes, a pattern-matching switch over a sealed type can be checked for exhaustiveness without a default branch (pattern matching for switch is final in Java 21, JEP 441).',
  why: [
    'Model a fixed set of possibilities in the type system: a PaymentResult is exactly Success, Failure or Pending, nothing else.',
    'Exhaustive switch: the compiler tells you when a case is missing, so adding a new subtype makes every incomplete switch fail to compile instead of failing in production.',
    'More control than final (which allows no subclasses) and more control than public (which allows any subclass): you choose exactly who may extend.',
    'Library authors can expose a public interface for use while preventing outsiders from implementing it.',
    'Together with records and pattern matching, sealed types give Java "algebraic data types" (sum types), a style common in Kotlin, Scala and functional languages.',
  ],
  realWorld: {
    title: 'Payment status in a UPI app',
    text: 'When you pay with a UPI app, the result shown is always one of a few states: Success (with a transaction ID), Failure (with a reason) or Pending (check again later). The app\'s screen has one design for each state. If the bank introduced a new state, every screen would need updating. With sealed interface PaymentResult permits Success, Failure, Pending, the Java compiler acts as the reviewer who checks that every screen handles every state.',
  },
  internal: [
    'The compiler records the permitted subclasses in a PermittedSubclasses attribute in the .class file. The JVM checks this attribute when loading a class: a class that tries to extend a sealed class without being listed is rejected, even if it was compiled separately.',
    'At runtime you can inspect it with Class.isSealed() and Class.getPermittedSubclasses() (reflection).',
    'Each permitted subclass must choose one modifier: final (the hierarchy stops here), sealed (it has its own permits list) or non-sealed (it is open again and anyone may extend it). Missing modifier → "sealed, non-sealed or final modifiers expected".',
    'If the sealed class and all its subclasses are in the same source file, permits can be omitted and the compiler infers the list from that file.',
    'Location rule: in a named module, permitted subclasses must be in the same module; in the unnamed module (normal classpath code), they must be in the same package. A permitted class must also directly extend the sealed class, otherwise "invalid permits clause".',
    'A sealed class must have at least one permitted subclass ("sealed class must have subclasses").',
    'Exhaustiveness: for switch (shape) with case Circle c, case Square s, case Rectangle r, the compiler knows the cases cover every permitted subtype, so no default is needed. Remove one case and you get "the switch expression does not cover all possible input values". The compiler also adds a hidden default that throws MatchException at runtime in case a new subclass appears through separate compilation.',
    'non-sealed is the first hyphenated keyword in Java. sealed and permits are contextual keywords, so old code using them as variable names still compiles.',
  ],
  syntax: {
    code: `// Sealed interface + records = algebraic data type (sum type)
sealed interface Shape permits Circle, Square, Rectangle { }
record Circle(double r) implements Shape { }          // records are implicitly final
record Square(double side) implements Shape { }
record Rectangle(double w, double h) implements Shape { }

// Sealed class: every subclass picks final, sealed or non-sealed
sealed abstract class Vehicle permits Car, Truck, Bus { }
final class Car extends Vehicle { }                    // closed
sealed class Truck extends Vehicle permits Tipper { }  // restricted again
final class Tipper extends Truck { }
non-sealed class Bus extends Vehicle { }               // open to anyone

// Exhaustive switch (Java 21): no default needed
double area(Shape s) {
    return switch (s) {
        case Circle c    -> Math.PI * c.r() * c.r();
        case Square sq   -> sq.side() * sq.side();
        case Rectangle r -> r.w() * r.h();
    };
}`,
    note: 'sealed classes compile with javac --release 17; the pattern-matching switch above needs --release 21. On Java 17 use instanceof patterns (final in 16) instead.',
  },
  example: {
    title: 'PaymentResult = Success | Failure | Pending, plus a sealed class hierarchy',
    code: `import java.util.Arrays;
import java.util.List;

public class SealedDemo {

    sealed interface PaymentResult permits Success, Failure, Pending { }

    record Success(String txnId, long amount) implements PaymentResult { }
    record Failure(String code, String reason) implements PaymentResult { }
    record Pending(String txnId, int retryAfterSec) implements PaymentResult { }

    static String describe(PaymentResult result) {
        return switch (result) {
            case Success s -> "PAID " + s.amount() + " (txn " + s.txnId() + ")";
            case Failure f when f.code().equals("NO_FUNDS") -> "DECLINED: please top up";
            case Failure f -> "FAILED " + f.code() + ": " + f.reason();
            case Pending p -> "PENDING, retry in " + p.retryAfterSec() + "s";
        };
    }

    static sealed abstract class Account { }
    static final class Savings extends Account { }
    static sealed class Current extends Account permits Overdraft { }
    static final class Overdraft extends Current { }
    static non-sealed class Wallet extends Account { }
    static class GiftWallet extends Wallet { }

    public static void main(String[] args) {
        List<PaymentResult> results = List.of(
                new Success("T100", 2500),
                new Failure("NO_FUNDS", "balance too low"),
                new Failure("BANK_DOWN", "issuer unavailable"),
                new Pending("T101", 30));
        for (PaymentResult r : results) {
            System.out.println(describe(r));
        }

        System.out.println("PaymentResult sealed? " + PaymentResult.class.isSealed());
        System.out.println("Account permits: " + Arrays.stream(Account.class.getPermittedSubclasses())
                .map(Class::getSimpleName).toList());
        System.out.println("GiftWallet is an Account? " + (new GiftWallet() instanceof Account));
    }
}`,
    output: `PAID 2500 (txn T100)
DECLINED: please top up
FAILED BANK_DOWN: issuer unavailable
PENDING, retry in 30s
PaymentResult sealed? true
Account permits: [Savings, Current, Wallet]
GiftWallet is an Account? true`,
    lineByLine: [
      { lines: '6', text: 'A sealed interface. Only Success, Failure and Pending may implement it.' },
      { lines: '8-10', text: 'The three permitted implementations are records. Records are implicitly final, which satisfies the "final, sealed or non-sealed" rule automatically.' },
      { lines: '12-13', text: 'A switch expression over the sealed type. It must cover every possibility; there is no default branch.' },
      { lines: '14', text: 'Type pattern: if result is a Success, bind it to s and use its accessors (Java 21 pattern matching for switch).' },
      { lines: '15', text: 'A guarded case with when: only Failures whose code is NO_FUNDS match here.' },
      { lines: '16', text: 'All other Failures. This unguarded case is required; guarded cases alone do not count towards exhaustiveness.' },
      { lines: '17', text: 'Pending. Delete this line and javac reports "the switch expression does not cover all possible input values".' },
      { lines: '21', text: 'A sealed abstract class with NO permits clause: all its subclasses are in this same file, so the compiler infers the list.' },
      { lines: '22', text: 'final: Savings cannot be extended further.' },
      { lines: '23-24', text: 'sealed: Current restricts its own children to Overdraft, which is final.' },
      { lines: '25-26', text: 'non-sealed: Wallet re-opens the hierarchy, so GiftWallet (with no modifier) may extend it.' },
      { lines: '29-33', text: 'Four sample results, two of them Failures with different codes.' },
      { lines: '34-36', text: 'Each result goes through the exhaustive switch.' },
      { lines: '38', text: 'Reflection: Class.isSealed() returns true.' },
      { lines: '39-40', text: 'getPermittedSubclasses() returns the inferred list: Savings, Current, Wallet (not Overdraft or GiftWallet, which are grandchildren).' },
      { lines: '41', text: 'GiftWallet is still an Account through Wallet. non-sealed does not break the type relationship; it only allows more subclasses.' },
    ],
  },
  execution: [
    'javac checks the sealed rules: every permitted type directly implements/extends its parent and is final, sealed or non-sealed; the switch covers Success, Failure and Pending.',
    'Success("T100", 2500) matches the first case: "PAID 2500 (txn T100)".',
    'Failure("NO_FUNDS", ...) matches the guarded case because the guard is true: "DECLINED: please top up".',
    'Failure("BANK_DOWN", ...) fails the guard and falls to the unguarded Failure case: "FAILED BANK_DOWN: issuer unavailable".',
    'Pending("T101", 30) matches the Pending case: "PENDING, retry in 30s".',
    'isSealed() reads the PermittedSubclasses attribute and returns true.',
    'getPermittedSubclasses() lists the direct children of Account: [Savings, Current, Wallet].',
    'new GiftWallet() instanceof Account is true. Program ends.',
  ],
  diagram: {
    title: 'A sealed hierarchy: who may extend whom',
    ascii: `                    sealed interface PaymentResult
                    permits Success, Failure, Pending
             ┌──────────────────┼──────────────────┐
             ▼                  ▼                  ▼
      record Success     record Failure     record Pending       (records = implicitly final)
                                                   ✗ record Refunded  → not in permits: compile error

                       sealed abstract class Account
             ┌──────────────────┼──────────────────────┐
             ▼                  ▼                      ▼
     final Savings     sealed Current          non-sealed Wallet
       (closed)        permits Overdraft          (open again)
                              │                        │
                              ▼                        ▼
                       final Overdraft         class GiftWallet   ✓ allowed
                                               class AnyoneElse   ✓ allowed

  switch (paymentResult) { case Success s -> ..; case Failure f -> ..; case Pending p -> ..; }
  → exhaustive, no default. Remove one case → "does not cover all possible input values"`,
  },
  mistakes: [
    { mistake: 'Writing a permitted subclass with no modifier: class Car extends Vehicle { }', fix: 'Compile error "sealed, non-sealed or final modifiers expected". Choose final (most common), sealed (with its own permits) or non-sealed. Records and enums are implicitly final.' },
    { mistake: 'Adding a default branch to every switch over a sealed type "just in case".', fix: 'A default hides missing cases: when a new subtype is added, the switch still compiles and silently goes to default. Leave default out so the compiler forces you to handle the new type.' },
    { mistake: 'Putting permitted subclasses in a different package on the classpath.', fix: 'Outside a named module, all permitted subclasses must be in the same package ("cannot extend a sealed class in a different package"). In a named module (module-info.java) they may be in other packages of the same module.' },
    { mistake: 'Listing a class in permits that does not extend the sealed type.', fix: 'Compile error "invalid permits clause (class Dog must extend sealed interface)". Every permitted class must directly extend or implement the sealed type.' },
    { mistake: 'Expecting the Java 21 pattern switch to work on Java 17.', fix: 'Sealed classes are final in 17, but pattern matching for switch is final only in 21. With --release 17 you get "patterns in switch statements are not supported in -source 17". On 17, use an if/else chain with instanceof patterns.' },
    { mistake: 'Writing only guarded cases for a subtype: case Square s when s.side() > 5 -> ...', fix: 'Guarded cases do not count for exhaustiveness. Add an unguarded case Square s after the guarded one.' },
    { mistake: 'Making a class sealed but declaring no subclasses.', fix: 'Compile error "sealed class must have subclasses". If nobody should extend it, make it final instead.' },
  ],
  realTimeUsage: [
    'Service-layer result types in Spring Boot: sealed interface PaymentResult permits Success, Failure, Pending, returned from a PaymentService and turned into ResponseEntity values with an exhaustive switch in the controller.',
    'Domain events and commands: sealed interface OrderEvent permits OrderPlaced, OrderShipped, OrderCancelled with record implementations, handled by Kafka listeners or Spring @EventListener methods that switch over the event type.',
    'Error modelling instead of many exception types: sealed interface ValidationError permits MissingField, InvalidFormat, OutOfRange, collected into a list and mapped to an API error response.',
    'Polymorphic JSON with Jackson: a sealed interface annotated with @JsonTypeInfo and @JsonSubTypes lets a REST endpoint accept {"type": "card", ...} or {"type": "upi", ...} and deserialise to the right record.',
    'The JDK itself uses sealed types, for example java.lang.constant.ConstantDesc is a sealed interface in Java 17+.',
    'Library and framework code uses sealed (or package-private constructors, the older trick) to expose a public type that outsiders may use but not implement.',
  ],
  interview: [
    {
      q: 'What are sealed classes and why were they added?',
      a: 'A sealed class or interface restricts which classes may extend or implement it, using sealed and permits. They were previewed in Java 15 and 16 and finalized in Java 17 (JEP 409). They let you model a closed set of alternatives (a sum type) in the type system, give more control than final or public, and allow the compiler to check that a switch handles every subtype without a default.',
      followUps: ['What are the three modifiers a permitted subclass can use?', 'When can you omit the permits clause?', 'How does the JVM enforce sealing at runtime?'],
    },
    {
      q: 'Explain final vs sealed vs non-sealed for a permitted subclass.',
      a: 'final: no class can extend it, so that branch of the hierarchy is closed. sealed: it may be extended only by its own permitted list. non-sealed: it re-opens that branch, so any class may extend it, while the parent still controls its direct children. Records and enums are implicitly final, so they need no modifier.',
      followUps: ['Why would you ever use non-sealed?', 'Does non-sealed break exhaustiveness for a switch over the parent type?'],
    },
    {
      q: 'How do sealed types enable exhaustive switch, and why is leaving out default a good thing?',
      a: 'Because the compiler knows every permitted subtype, a pattern switch (Java 21) that has a case for each one is exhaustive and needs no default. If someone later adds a new permitted record, every such switch stops compiling until the new case is handled. With a default branch, the new type would silently fall into default and the bug would only show up at runtime.',
      followUps: ['What happens at runtime if a new subclass appears through separate compilation (MatchException)?', 'Do guarded cases count towards exhaustiveness?', 'How would you write the same logic on Java 17?'],
    },
    {
      q: 'Sealed class vs final class vs package-private constructor: how do you restrict inheritance?',
      a: 'final allows no subclasses at all. A package-private constructor (the pre-17 trick) allows subclasses only inside the package, but the compiler does not know the full list, so there is no exhaustiveness checking and it is easy to break. sealed lists the exact subclasses, is checked by both javac and the JVM, documents the design, and allows the type itself to stay public for everyone to use.',
      followUps: ['Can a sealed class be abstract?', 'What are the package and module rules for permitted subclasses?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In which Java version did sealed classes become final (non-preview)?',
      options: ['Java 11', 'Java 15', 'Java 17', 'Java 21'], answer: 2,
      explanation: 'Previewed in Java 15 (JEP 360) and 16 (JEP 397), finalized in Java 17 (JEP 409). javac --release 16 rejects sealed classes without preview flags.',
      whyWrong: ['Java 11 has no sealed classes.', 'Java 15 had only the first preview.', '', 'Java 21 finalized pattern matching for switch, not sealed classes.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword lists the classes allowed to extend a sealed class?',
      options: ['extends', 'permits', 'allows', 'sealed'], answer: 1,
      explanation: 'sealed class Vehicle permits Car, Truck { } – permits names the allowed subclasses.',
      whyWrong: ['extends is used by the subclass, not the parent.', '', 'allows is not a Java keyword.', 'sealed marks the class as restricted; it does not list anything.'],
    },
    {
      difficulty: 'BASIC', question: 'Which modifiers can a permitted subclass of a sealed class use?',
      options: ['public, private or protected', 'only final', 'abstract or static', 'final, sealed or non-sealed'], answer: 3,
      explanation: 'Every permitted subclass must say how the hierarchy continues: final (closed), sealed (restricted) or non-sealed (open).',
      whyWrong: ['These are access modifiers; the rule is about the sealing modifiers.', 'sealed and non-sealed are also allowed.', 'These do not satisfy the rule.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `sealed class Vehicle permits Car, Truck { }
class Car extends Vehicle { }
final class Truck extends Vehicle { }`,
      options: ['Compilation error: sealed, non-sealed or final modifiers expected (on Car)', 'Compiles fine', 'Compiles, but Car becomes final automatically', 'Runtime error when Car is loaded'], answer: 0,
      explanation: 'A permitted class must declare final, sealed or non-sealed. Car has none of them.',
      whyWrong: ['', 'Car is missing its modifier.', 'Only records and enums are implicitly final.', 'The compiler catches it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `sealed interface Shape permits Circle, Square { }
record Circle(int r) implements Shape { }
record Square(int s) implements Shape { }

Shape sh = new Square(3);
String out = switch (sh) {
    case Circle c -> "C" + c.r();
    case Square s when s.s() > 5 -> "Big";
    case Square s -> "S" + s.s();
};
System.out.println(out);`,
      options: ['Big', 'C3', 'S3', 'Compilation error: missing default'], answer: 2,
      explanation: 'The guard s.s() > 5 is false for 3, so the next case Square s matches and returns "S3". The switch is exhaustive, so no default is needed (Java 21).',
      whyWrong: ['3 is not greater than 5.', 'sh is a Square, not a Circle.', '', 'Circle and Square cover every permitted type.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'When may the permits clause be left out?',
      options: ['Never', 'When the permitted subclasses are declared in the same source file', 'When the class is abstract', 'When the subclasses are records'], answer: 1,
      explanation: 'If all subclasses are in the same compilation unit, the compiler infers the permitted list from that file.',
      whyWrong: ['It can be omitted in the same-file case.', '', 'Being abstract has nothing to do with it.', 'Records in other files still need to be listed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you compile this (Java 21)?',
      code: `sealed interface Shape permits Circle, Square { }
record Circle(int r) implements Shape { }
record Square(int s) implements Shape { }

static String f(Shape sh) {
    return switch (sh) {
        case Circle c -> "C";
        case Square s when s.s() > 5 -> "Big";
    };
}`,
      options: ['Compiles; small squares return null', 'Compiles; small squares throw MatchException', 'Compiles with a warning', 'Compilation error: the switch expression does not cover all possible input values'], answer: 3,
      explanation: 'Guarded cases do not count towards exhaustiveness. Squares with s <= 5 are not covered, so javac rejects the switch.',
      whyWrong: ['A switch expression never silently yields null.', 'The compiler rejects it before it can run.', 'It is an error, not a warning.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Given sealed class Account { } with non-sealed class Wallet extends Account { }, which statement is true?',
      options: ['Any class may extend Wallet, and such classes are still Accounts', 'Wallet cannot have subclasses', 'Classes extending Wallet are no longer Accounts', 'non-sealed makes Account itself open to everyone'], answer: 0,
      explanation: 'non-sealed re-opens only that branch. Account still controls its direct children, but anyone can extend Wallet, and those classes are Accounts through Wallet.',
      whyWrong: ['', 'That would be final.', 'Inheritance still makes them Accounts (instanceof Account is true).', 'Account\'s direct children are still restricted.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is it usually better NOT to add a default branch to a switch over a sealed type?',
      options: ['default is slower', 'Without default, adding a new permitted subtype makes incomplete switches fail to compile, so nothing is forgotten', 'default is not allowed in a switch over a sealed type', 'default causes a MatchException'], answer: 1,
      explanation: 'The compiler can only warn you about a missing case if you have not told it "everything else goes to default".',
      whyWrong: ['Performance is not the reason.', '', 'default is allowed, just usually unwise here.', 'MatchException is unrelated to default.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Your project runs on Java 17. How do you handle each case of a sealed interface Shape?',
      options: ['Use switch (shape) { case Circle c -> ... } exactly as in Java 21', 'Sealed interfaces cannot be used on Java 17', 'Use an if / else-if chain with instanceof patterns (if (s instanceof Circle c) ...)', 'Use reflection with getPermittedSubclasses() in every method'], answer: 2,
      explanation: 'Sealed types are final in 17 and instanceof patterns in 16, but pattern matching for switch is final only in 21 (--release 17 gives "patterns in switch statements are not supported").',
      whyWrong: ['Patterns in switch need Java 21.', 'Sealed types are final in Java 17.', '', 'Reflection is unnecessary and loses type safety.'],
    },
  ],
  keyDefinitions: [
    { term: 'Sealed class / interface', meaning: 'A type that lists exactly which classes may extend or implement it (sealed + permits). Final in Java 17.' },
    { term: 'permits', meaning: 'The clause naming the allowed direct subtypes. Optional when they are all in the same file.' },
    { term: 'non-sealed', meaning: 'Modifier on a permitted subclass that re-opens it for unrestricted extension.' },
    { term: 'Exhaustive switch', meaning: 'A switch whose cases cover every possible value or subtype, so no default is needed.' },
    { term: 'Algebraic data type (sum type)', meaning: 'A type that is exactly one of a fixed set of alternatives, e.g. Shape = Circle | Square | Rectangle.' },
  ],
  importantNotes: [
    'Sealed classes: preview 15 and 16, final in 17 (JEP 409). Pattern switch: final in 21 (JEP 441).',
    'Each permitted subclass must be final, sealed or non-sealed; records and enums are implicitly final.',
    'Unnamed module: permitted subclasses in the same package. Named module: same module.',
    'permits can be omitted when all subclasses are in the same file.',
    'A sealed class must have at least one subclass; otherwise use final.',
    'Guarded cases (when) do not count towards exhaustiveness.',
  ],
  quickRevision: [
    'sealed + permits = a guest list for subclasses.',
    'Subclass modifiers: final (closed), sealed (restricted), non-sealed (open).',
    'Sealed interface + records = Shape = Circle | Square | Rectangle.',
    'Exhaustive switch without default; missing case → "does not cover all possible input values".',
    'final = no children; package-private constructor = old trick; sealed = exact, checked list.',
    'Domain use: PaymentResult = Success | Failure | Pending, events, errors.',
  ],
}
