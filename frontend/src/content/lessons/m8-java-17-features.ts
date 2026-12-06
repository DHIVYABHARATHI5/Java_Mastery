import type { Lesson } from '../types'

export const java17Features: Lesson = {
  slug: 'm8-java-17-features',
  javaVersion: 'Java 17 (LTS, September 2021); the example needs --release 17 or later',
  readMinutes: 22,
  kidExplanation:
    'Think of a LEGO set. With old Java, building a simple "data box" (like a box that holds a name and an age) needed lots of tiny bricks: getters, equals, hashCode, toString. Java 17 gives you ready-made pieces. A "record" is a pre-built data box in one line. A "sealed" class is like a club with a guest list: only the names on the list may join. A "switch expression" is a vending machine: press a button, get exactly one answer back. A "text block" lets you paste a whole paragraph without gluing every line together. Java 17 is the gold edition (LTS) that collected all these new pieces.',
  simplerExplanation:
    'Picture a school report card. Old Java made you draw the table, the lines and the labels by hand every time. Java 17 gives you a printed template (records), a fixed list of allowed subjects (sealed classes), a quick way to turn a mark into a grade (switch expressions), and a way to write the whole comment paragraph as it looks (text blocks). Second picture: a cooking app update. Versions 12 to 16 each added one or two new recipes as "try it" (preview) features. Java 17 is the stable cookbook where all those recipes are final and safe to use at work.',
  definition:
    'Java 17 is the Long-Term Support (LTS) release from September 2021, three years after Java 11. It contains everything from Java 12–16, most importantly switch expressions (final in 14), text blocks (final in 15), records and pattern matching for instanceof (final in 16), helpful NullPointerException messages (14) and Stream.toList() (16). Java 17 itself finalized sealed classes (JEP 409), strongly encapsulated JDK internals (JEP 403), added the RandomGenerator API (JEP 356) and the macOS Metal rendering pipeline (JEP 382), and deprecated the Security Manager (JEP 411) and the Applet API (JEP 398) for removal. Spring Boot 3 requires Java 17 as its minimum.',
  why: [
    'Java 11 → 17 was the next LTS jump; it bundles six releases of language improvements in one upgrade.',
    'Records, sealed classes, switch expressions and pattern matching let you model data with much less code and with compiler checks (the compiler can tell you when a case is missing).',
    'Text blocks make embedded JSON, SQL and HTML readable without "\\n" + concatenation.',
    'Helpful NullPointerException messages tell you exactly which variable or call was null, which saves debugging time in production logs.',
    'Spring Boot 3 / Spring Framework 6 (November 2022) require Java 17, so every modern Spring project runs on 17 or later.',
    'Strong encapsulation of JDK internals makes the platform safer and easier to evolve, but forces libraries to stop using private JDK classes.',
  ],
  realWorld: {
    title: 'A restaurant menu with a fixed set of dishes',
    text: 'A restaurant prints its menu (a sealed interface Dish permits Dosa, Idli, Vada). Each order slip is a small printed form with fixed fields (a record Order(String dish, int qty)). The cashier uses a price chart: point at a dish, get one price (a switch expression). The kitchen notice board shows the day\'s instructions written exactly as they look (a text block). Because the menu is fixed, if the owner adds a new dish, the head chef (the compiler) immediately points out every price chart that does not yet list it.',
  },
  internal: [
    'Preview features: since Java 12, new language features first ship as "preview" (you must pass --enable-preview), get feedback for one or more releases, and then become final. Java 17 is where many of them landed as final for an LTS.',
    'Switch expressions: previewed in 12 and 13, final in Java 14 (JEP 361). Arrow labels (case X ->), no fall-through, a value is returned, and yield returns a value from a block. Covered in the "Switch expressions" lesson.',
    'Text blocks: previewed in 13 and 14, final in Java 15 (JEP 378). Three double quotes open a multi-line string; incidental indentation is removed. Covered in the "Text blocks" lesson.',
    'Records: previewed in 14 and 15, final in Java 16 (JEP 395). record Point(int x, int y) generates a canonical constructor, accessors x() and y(), equals, hashCode and toString. Covered in the "Records" lesson.',
    'Pattern matching for instanceof: previewed in 14 and 15, final in Java 16 (JEP 394). if (obj instanceof String s) tests and casts in one step. Covered in the "Pattern matching" lesson.',
    'Helpful NullPointerExceptions (JEP 358, Java 14, on by default from 15): the message says e.g. Cannot invoke "String.length()" because "name" is null. Local variable names appear only if the class was compiled with -g; otherwise you see "<local1>".',
    'Stream.toList() (Java 16) returns an unmodifiable list; it is shorter than collect(Collectors.toList()), which makes no promise about mutability.',
    'Other 12–16 highlights: String.indent/transform and Collectors.teeing (12), ZGC and Shenandoah production-ready (15), hidden classes (15), jpackage and Unix-domain socket channels (16), and the JDK moving to Git/GitHub (16).',
    'Sealed classes (JEP 409, final in 17 after previews in 15 and 16): sealed interface Shape permits Circle, Square. Every permitted subclass must be final, sealed or non-sealed. Covered in the "Sealed classes" lesson.',
    'Strong encapsulation (JEP 403): internal JDK packages such as sun.security.* and com.sun.*.internal.*, and non-public members of java.* classes, are no longer reachable by reflection (sun.misc.Unsafe stays available through the jdk.unsupported module). The --illegal-access option introduced in 9 no longer works; you need explicit --add-opens.',
    'RandomGenerator API (JEP 356): a common interface java.util.random.RandomGenerator with new algorithms (e.g. "L64X128MixRandom") selectable by name via RandomGenerator.of(...).',
    'New macOS rendering pipeline (JEP 382) uses Apple\'s Metal API instead of the deprecated OpenGL for Swing/Java2D. A macOS/AArch64 (Apple Silicon) port also arrived (JEP 391).',
    'Deprecations and removals in 17: Security Manager deprecated for removal (JEP 411, permanently disabled in Java 24), Applet API deprecated for removal (JEP 398), RMI Activation removed (JEP 407), experimental AOT and Graal JIT compiler removed (JEP 410). Floating point is always strict again (JEP 306).',
    'Pattern matching for switch was only a preview in 17 (JEP 406). It became final in Java 21, so case String s -> ... does not compile with --release 17.',
  ],
  syntax: {
    code: `// Java 14: switch expression (arrow labels, returns a value)
int days = switch (month) {
    case FEBRUARY -> 28;
    case APRIL, JUNE, SEPTEMBER, NOVEMBER -> 30;
    default -> 31;
};

// Java 15: text block
String json = """
        {"name": "Asha", "role": "ADMIN"}
        """;

// Java 16: record
record Employee(long id, String name) { }

// Java 16: pattern matching for instanceof
if (obj instanceof Employee e && e.id() > 0) {
    System.out.println(e.name());
}

// Java 16: Stream.toList()  (unmodifiable)
List<String> names = employees.stream().map(Employee::name).toList();

// Java 17: sealed hierarchy
sealed interface Vehicle permits Car, Bike { }
final class Car implements Vehicle { }
non-sealed class Bike implements Vehicle { }

// Java 17: RandomGenerator API
RandomGenerator rng = RandomGenerator.of("L64X128MixRandom");
int dice = rng.nextInt(1, 7);

// Java 14+: helpful NPE message, e.g.
// Cannot invoke "String.length()" because "<local1>" is null`,
    note: 'Each feature has its own deep-dive lesson in this module ("Switch expressions", "Text blocks", "Records", "Pattern matching", "Sealed classes"). This lesson is the map; go there for the details.',
  },
  example: {
    title: 'Records + sealed + instanceof patterns + switch expression + text block in one program',
    code: `import java.util.List;

public class Java17Tour {
    sealed interface Shape permits Circle, Square, Rectangle {}
    record Circle(double radius) implements Shape {}
    record Square(double side) implements Shape {}
    record Rectangle(double width, double height) implements Shape {}

    enum Size { SMALL, MEDIUM, LARGE }

    static double area(Shape shape) {
        if (shape instanceof Circle c) return Math.PI * c.radius() * c.radius();
        if (shape instanceof Square s) return s.side() * s.side();
        if (shape instanceof Rectangle r) return r.width() * r.height();
        throw new IllegalArgumentException("unknown shape");
    }

    static String advice(double area) {
        Size size = area < 3.5 ? Size.SMALL : area < 5 ? Size.MEDIUM : Size.LARGE;
        return switch (size) {
            case SMALL -> "fits in a pocket";
            case MEDIUM -> "fits in a bag";
            case LARGE -> {
                String box = "needs a box";
                yield box.toUpperCase();
            }
        };
    }

    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1), new Square(2), new Rectangle(2, 3));
        String header = """
                Shape report
                ------------""";
        System.out.println(header);
        for (Shape s : shapes) {
            double a = area(s);
            System.out.printf("%-33s %5.2f  %s%n", s, a, advice(a));
        }
        List<Double> areas = shapes.stream().map(Java17Tour::area).toList();
        System.out.println(areas.size() + " areas, equal circles? " + shapes.get(0).equals(new Circle(1)));
    }
}`,
    output: `Shape report
------------
Circle[radius=1.0]                 3.14  fits in a pocket
Square[side=2.0]                   4.00  fits in a bag
Rectangle[width=2.0, height=3.0]   6.00  NEEDS A BOX
3 areas, equal circles? true`,
    lineByLine: [
      { lines: '4', text: 'A sealed interface (final in Java 17). Only Circle, Square and Rectangle may implement it. Compiling with --release 16 fails with "sealed classes are not supported in -source 16".' },
      { lines: '5-7', text: 'Three records (final in Java 16). Each one gets a constructor, accessors (radius(), side() ...), equals, hashCode and toString for free. Records are implicitly final, which satisfies the sealed rule.' },
      { lines: '9', text: 'A plain enum (Module 7) that the switch expression will use.' },
      { lines: '11-16', text: 'Pattern matching for instanceof (Java 16): test the type and bind a variable (c, s, r) in one step, no cast needed. In Java 17 the compiler does not treat if-chains as exhaustive, so the final throw is still required.' },
      { lines: '19', text: 'Choose a Size from the area using the ternary operator.' },
      { lines: '20-27', text: 'A switch expression (Java 14) that returns a value. Arrow labels never fall through. No default is needed because all three enum constants are covered; remove one and javac reports "the switch expression does not cover all possible input values".' },
      { lines: '23-26', text: 'A case with a block body must use yield to give back its value.' },
      { lines: '31', text: 'List.of creates an immutable list of shapes (Java 9).' },
      { lines: '32-34', text: 'A text block (Java 15). The common indentation is removed, and because the closing """ is on the same line as the dashes, there is no trailing newline.' },
      { lines: '36-39', text: 'For each shape, compute the area and print it. %-33s left-pads the record\'s automatic toString, e.g. Circle[radius=1.0].' },
      { lines: '40', text: 'Stream.toList() (Java 16) collects into an unmodifiable list.' },
      { lines: '41', text: 'Records compare by value: a new Circle(1) equals the one in the list, so this prints true.' },
    ],
  },
  execution: [
    'javac --release 17 Java17Tour.java compiles. With --release 16, javac rejects the sealed interface.',
    'main builds an immutable list of three records.',
    'The text block evaluates to "Shape report\\n------------" (indentation stripped) and is printed.',
    'Circle(1): area() matches the first instanceof pattern; π × 1 × 1 = 3.14. advice(3.14) → SMALL → "fits in a pocket".',
    'Square(2): matches the second pattern; 2 × 2 = 4.00. advice(4.0) → MEDIUM → "fits in a bag".',
    'Rectangle(2, 3): matches the third pattern; 2 × 3 = 6.00. advice(6.0) → LARGE → the block yields "NEEDS A BOX".',
    'printf uses each record\'s generated toString for the first column.',
    'The stream maps every shape to its area and toList() returns 3 elements. Record equals compares fields, so the last line prints "3 areas, equal circles? true".',
  ],
  diagram: {
    title: 'How the features arrived on the way from 11 to 17',
    ascii: `            preview ─────────────▶ final
  Java 12   switch expr (P)
  Java 13   switch expr (P)   text blocks (P)
  Java 14   SWITCH EXPR ✓     text blocks (P)   records (P)  instanceof (P)
            helpful NPEs ✓
  Java 15   TEXT BLOCKS ✓     records (P)       instanceof (P)  sealed (P)
            ZGC/Shenandoah production
  Java 16   RECORDS ✓         INSTANCEOF ✓      sealed (P)
            Stream.toList()   jpackage
  Java 17   SEALED ✓  (LTS)   JEP 403 strong encapsulation
            RandomGenerator   macOS Metal   Security Manager deprecated
            pattern switch (P) ──────────────────────────▶ final in 21

  (P) = preview, needs --enable-preview      ✓ = final`,
  },
  mistakes: [
    { mistake: 'Writing case String s -> ... in a switch and expecting it to compile on Java 17.', fix: 'Pattern matching for switch was preview in 17 (JEP 406) and final only in Java 21. On 17 use an instanceof chain or upgrade to 21.' },
    { mistake: 'Treating Stream.toList() and Collectors.toList() as identical, then calling add() on the result.', fix: 'Stream.toList() returns an unmodifiable list (add throws UnsupportedOperationException). Use collect(Collectors.toCollection(ArrayList::new)) if you need to modify it.' },
    { mistake: 'Upgrading to 17 and seeing InaccessibleObjectException from an old library (Lombok, old Mockito, Groovy, serialization frameworks).', fix: 'JEP 403 blocks reflective access to JDK internals. Upgrade the library first; only as a last resort add --add-opens java.base/java.lang=ALL-UNNAMED.' },
    { mistake: 'Using records as JPA entities.', fix: 'Records are final, immutable and have no no-arg constructor, so Hibernate cannot proxy or populate them as entities. Use records for DTOs and projections, normal classes for entities.' },
    { mistake: 'Forgetting that every subclass of a sealed type must be final, sealed or non-sealed.', fix: 'Add one of those modifiers (records and enums are implicitly final). Permitted subclasses must also be in the same module, or the same package if you are not using modules.' },
    { mistake: 'Relying on --enable-preview features in production code.', fix: 'Preview features can change or disappear (string templates were withdrawn). Use only final features in production builds.' },
  ],
  realTimeUsage: [
    'Spring Boot 3.0 (November 2022) is built on Spring Framework 6, which set Java 17 as its baseline. Together with the move from javax.* to jakarta.* (Jakarta EE 9+), this made "Java 17 + Spring Boot 3" the standard upgrade path for enterprise teams.',
    'Records are widely used as request/response DTOs in Spring MVC controllers (Jackson 2.12+ supports them) and as projections in Spring Data JPA queries (interface or class-based DTO projections).',
    'Text blocks are used for native SQL in @Query(value = """ ... """, nativeQuery = true) and for JSON payloads in MockMvc / REST-assured tests.',
    'Sealed interfaces plus records model results such as PaymentResult permits Success, Failure, or domain events, so code that handles them stays complete when new cases are added.',
    'Helpful NPE messages make production stack traces in Kibana/Splunk much easier to read, especially for chained calls like order.getCustomer().getAddress().getCity().',
    'JEP 403 forced library upgrades during 11 → 17 migrations; teams typically upgraded Lombok, Mockito, ByteBuddy and Gradle/Maven plugins first.',
  ],
  interview: [
    {
      q: 'What are the main features between Java 11 and Java 17?',
      a: 'Switch expressions (final in 14), text blocks (15), records (16), pattern matching for instanceof (16), sealed classes (17), helpful NullPointerException messages (14), Stream.toList (16), plus platform changes: ZGC and Shenandoah production-ready (15), strong encapsulation of JDK internals (17, JEP 403), the RandomGenerator API (17), and the deprecation of the Security Manager and Applet API for removal (17). Pattern matching for switch was only a preview in 17.',
      followUps: ['Which of these have you used in Spring code?', 'What is a preview feature and how do you enable it?', 'What did JEP 403 break in your migration?'],
    },
    {
      q: 'Why does Spring Boot 3 require Java 17?',
      a: 'Spring Boot 3 is built on Spring Framework 6, which chose Java 17 as its minimum. The team wanted a modern LTS baseline so the framework itself could use newer language and JDK features, drop workarounds for old JDKs, support records and sealed types naturally, and build on the Jakarta EE 9+ (jakarta.*) APIs and GraalVM native image (AOT) support that target newer JDKs. The practical consequence is that a Spring Boot 2 → 3 migration means Java 17+, javax → jakarta imports, and updated dependencies.',
      followUps: ['What else changes when migrating from Spring Boot 2 to 3?', 'Can you run Spring Boot 3 on Java 21?'],
    },
    {
      q: 'What is a preview feature?',
      a: 'A fully specified, implemented language or JVM feature that is not yet permanent. It ships so developers can try it and give feedback. You must enable it with --enable-preview at both compile time (along with --release N) and run time. It may change or be removed in later releases, so it should not be used in production. For example, records were preview in 14 and 15 and became final in 16; string templates were previewed in 21 and 22 and then withdrawn.',
      followUps: ['What is the difference between preview and incubator modules?'],
    },
    {
      q: 'What does strong encapsulation (JEP 403) mean for an application?',
      a: 'From Java 17, code on the classpath can no longer use reflection to access non-public members of JDK classes or internal packages like sun.security.*. The relaxed --illegal-access switch (available in 9–16) was removed. Libraries that relied on this fail with InaccessibleObjectException. The fix is to upgrade those libraries; as a temporary workaround you can add --add-opens module/package=ALL-UNNAMED to the JVM options. sun.misc.Unsafe is still accessible through the jdk.unsupported module.',
      followUps: ['What is the difference between --add-opens and --add-exports?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In which Java release did records become a final (non-preview) feature?',
      options: ['Java 14', 'Java 15', 'Java 16', 'Java 17'], answer: 2,
      explanation: 'Records were preview in 14 and 15 and final in Java 16 (JEP 395). Java 17 is the first LTS that contains them.',
      whyWrong: ['Java 14 had the first preview.', 'Java 15 had the second preview.', '', 'Java 17 is the first LTS with records, but they were already final in 16.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword lists the classes allowed to extend a sealed class or interface?',
      options: ['extends', 'permits', 'allows', 'only'], answer: 1,
      explanation: 'sealed interface Shape permits Circle, Square { } names the allowed subtypes.',
      whyWrong: ['extends is used by the subclass, not to list allowed subclasses.', '', 'allows is not a Java keyword.', 'only is not a Java keyword.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `String s = """
    Hi
      there""";
System.out.println(s);`,
      options: ['Two lines: "Hi" and "  there" (two leading spaces)', 'One line: "Hi there"', 'Two lines: "    Hi" and "      there"', 'Compilation error: the closing quotes must be on their own line'], answer: 0,
      explanation: 'The common (incidental) indentation of 4 spaces is removed. "there" keeps its extra 2 spaces. A closing """ on the same line simply means no trailing newline.',
      whyWrong: ['', 'The line break is kept.', 'Incidental indentation is stripped.', 'The closing delimiter may be on the last content line.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this with Java 17?',
      code: `enum Color { RED, GREEN, BLUE }

static String name(Color c) {
    return switch (c) {
        case RED -> "stop";
        case GREEN -> "go";
    };
}`,
      options: ['Compiles; BLUE returns null', 'Compiles; BLUE throws MatchException at runtime', 'Compiles with a warning only', 'Compilation error: the switch expression does not cover all possible input values'], answer: 3,
      explanation: 'A switch expression must be exhaustive. Without a BLUE case or a default, javac rejects it.',
      whyWrong: ['Switch expressions never silently return null.', 'The check happens at compile time.', 'It is an error, not a warning.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Object o = "Java17";
if (!(o instanceof String str)) return;
System.out.println(str.length());`,
      options: ['Compilation error: str is not in scope', '6', '0', 'ClassCastException'], answer: 1,
      explanation: 'Flow scoping: if the negated test is false we return, so after the if the compiler knows o is a String and str is in scope. "Java17" has 6 characters.',
      whyWrong: ['Pattern variables are in scope wherever the match is definitely true, including after an early return.', '', 'The string is not empty.', 'The instanceof check makes the cast safe.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `List<Integer> l = Stream.of(1, 2).toList();
l.add(3);
System.out.println(l);`,
      options: ['Prints [1, 2, 3]', 'Compilation error', 'UnsupportedOperationException at runtime', 'Prints [1, 2]'], answer: 2,
      explanation: 'Stream.toList() (Java 16) returns an unmodifiable list, so add() throws.',
      whyWrong: ['The list cannot be modified.', 'add() is part of List, so it compiles.', '', 'The exception is thrown before println.'],
    },
    {
      difficulty: 'ADVANCED', question: 'After upgrading from Java 11 to 17, an old library fails with InaccessibleObjectException. Which change causes this?',
      options: ['JEP 403: strong encapsulation of JDK internals', 'JEP 409: sealed classes', 'JEP 356: RandomGenerator API', 'JEP 382: macOS Metal rendering pipeline'], answer: 0,
      explanation: 'Java 17 removed the --illegal-access escape hatch, so reflection into non-public JDK internals fails unless --add-opens is given.',
      whyWrong: ['', 'Sealed classes do not affect existing libraries.', 'A new API does not break reflection.', 'Rendering changes only affect desktop graphics on macOS.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which of these compiles with javac --release 17 (without --enable-preview)?',
      options: ['switch (obj) { case String s -> 1; default -> 0; }', 'if (obj instanceof Point(int x, int y)) { }', 'int _ = 5;', 'sealed interface Animal permits Dog, Cat { }'], answer: 3,
      explanation: 'Sealed classes are final in 17. Pattern switch (preview in 17, final in 21), record patterns (final in 21) and unnamed variables (final in 22) are rejected by --release 17.',
      whyWrong: ['javac: "patterns in switch statements are not supported in -source 17".', 'Record patterns became final in Java 21.', 'javac: "unnamed variables are not supported in -source 17"; they are final in 22.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why must a project use Java 17 or later to upgrade to Spring Boot 3?',
      options: ['Java 11 cannot run any Spring application', 'Spring Framework 6, which Boot 3 is built on, set Java 17 as its minimum baseline', 'Spring Boot 3 uses virtual threads, which need Java 17', 'Oracle stopped supporting Spring on Java 11'], answer: 1,
      explanation: 'Spring Framework 6 chose a Java 17 baseline (along with Jakarta EE 9+), so Spring Boot 3 inherits that requirement.',
      whyWrong: ['Spring Boot 2.x runs fine on Java 11.', '', 'Virtual threads are Java 21 and optional in Boot 3.2+.', 'Oracle does not certify Spring; this is a Spring project decision.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `record P(int x) {}
System.out.println(new P(1).equals(new P(1)) + " " + (new P(1) == new P(1)));`,
      options: ['true true', 'false false', 'true false', 'false true'], answer: 2,
      explanation: 'Records generate a value-based equals (compares fields), but == still compares references, and two new objects are different references.',
      whyWrong: ['== compares references, not values.', 'equals is generated to compare components.', '', 'This is the opposite of the real behaviour.'],
    },
  ],
  keyDefinitions: [
    { term: 'Record', meaning: 'A concise, immutable data carrier class (final in Java 16).' },
    { term: 'Sealed class/interface', meaning: 'A type that restricts which classes may extend it, using permits (final in Java 17).' },
    { term: 'Switch expression', meaning: 'A switch that returns a value, uses -> labels and yield, and must be exhaustive (final in Java 14).' },
    { term: 'Text block', meaning: 'A multi-line string literal between """ delimiters (final in Java 15).' },
    { term: 'Pattern matching for instanceof', meaning: 'obj instanceof Type t tests and casts in one step (final in Java 16).' },
    { term: 'Preview feature', meaning: 'A complete but non-permanent feature that needs --enable-preview and may still change.' },
    { term: 'JEP 403', meaning: 'Strongly encapsulates JDK internals in Java 17; reflective access needs --add-opens.' },
  ],
  importantNotes: [
    'Know the "final in" version of each feature: switch expressions 14, text blocks 15, records 16, instanceof patterns 16, sealed 17.',
    'Pattern matching for switch was preview in 17 (JEP 406) and final in 21 (JEP 441). Record patterns are final in 21 too.',
    'Stream.toList() is unmodifiable; Collectors.toList() currently returns an ArrayList but makes no promises.',
    'The Applet API was only deprecated for removal in 17; the Security Manager was deprecated for removal in 17 and permanently disabled in 24.',
    'Spring Boot 3 = Spring Framework 6 = Java 17 minimum + jakarta.* packages.',
    'Records are great for DTOs, not for JPA entities.',
  ],
  quickRevision: [
    '17 = LTS, Sept 2021, three years after 11.',
    '14: switch expressions, helpful NPEs. 15: text blocks. 16: records, instanceof patterns, Stream.toList.',
    '17: sealed classes, strong encapsulation (JEP 403), RandomGenerator, macOS Metal, Security Manager deprecated.',
    'Preview in 17: pattern matching for switch (final in 21).',
    'Upgrade 11 → 17: update Lombok/Mockito/ByteBuddy/build plugins; watch for InaccessibleObjectException.',
    'Spring Boot 3 requires Java 17.',
  ],
}
