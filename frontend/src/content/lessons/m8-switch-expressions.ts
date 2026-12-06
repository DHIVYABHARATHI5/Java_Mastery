import type { Lesson } from '../types'

export const switchExpressions: Lesson = {
  slug: 'm8-switch-expressions',
  javaVersion: 'Java 14+ (preview in 12 and 13, standard in 14 via JEP 361); case null needs Java 21',
  readMinutes: 18,
  kidExplanation:
    'Imagine a juice machine with buttons. In the old machine, if you pressed "Orange" and the machine had no wall between the cups, orange juice would also spill into the apple cup and the mango cup below it, unless someone remembered to put a stopper ("break") after every cup. The new machine has a separate pipe for every button: press "Orange" and you get exactly one cup of orange juice, nothing spills, and the machine hands the cup straight to you. That new machine is the modern switch: each case -> goes to exactly one answer, and the whole switch gives you back a value.',
  simplerExplanation:
    'A switch expression is a question with a fixed list of answers: "What day is it? Monday to Thursday -> 8 hours, Friday -> 6 hours, weekend -> 0 hours." You ask once and get one answer back. Another example: a lift (elevator) panel. You press "3" and the lift goes to floor 3 only. It does not stop at floors 4, 5 and 6 on the way just because you forgot to say "stop". The old switch was a lift that kept going until it saw a "break" sign.',
  definition:
    'A switch expression (standard since Java 14, JEP 361) is a form of switch that produces a value. It uses arrow labels (case X -> result), allows several labels per case (case A, B ->), never falls through to the next case, and must be exhaustive: every possible input value must be covered, either by listing all enum constants or by a default. Inside a block body, the value is returned with the yield keyword.',
  why: [
    'The classic switch statement falls through: forgetting one break silently runs the next case too. Arrow cases never fall through.',
    'Old code needed a temporary variable plus an assignment and a break in every case just to compute one value. A switch expression returns the value directly, so the variable can be final.',
    'Exhaustiveness checking: if an expression switch does not cover every value, the code does not compile. Bugs are caught by the compiler instead of in production.',
    'Several labels in one case (case SAT, SUN ->) replace stacked empty cases that relied on fall-through.',
    'It is the foundation of pattern matching for switch (Java 21), records patterns and sealed-type switches covered in the next lesson.',
  ],
  realWorld: {
    title: 'A railway ticket counter',
    text: 'The clerk asks "Which class?" and the answer decides the price: Sleeper -> 500, 3AC -> 1200, 2AC -> 1800, 1AC -> 3000. The clerk gives you exactly one price and never adds the next class\'s price by mistake. If the railway introduces a new class and the clerk\'s price chart does not list it, the chart is rejected before the counter opens (compile error), instead of a passenger getting a wrong ticket.',
  },
  internal: [
    'A switch expression is compiled to the same bytecode instructions as a classic switch: tableswitch (dense int values, a jump table) or lookupswitch (sparse values, a sorted key search).',
    'Switching on a String first calls hashCode() to pick a bucket, then equals() to confirm the match. That is why a null String throws NullPointerException: there is no hashCode() on null.',
    'Switching on an enum uses the constant\'s ordinal() through a small synthetic lookup array, so it is fast and also breaks with NullPointerException on a null enum reference.',
    'For an exhaustive enum switch expression without default, the compiler adds a hidden default that throws. If someone later adds a constant and recompiles only the enum, old code throws MatchException (Java 21+) or IncompatibleClassChangeError (classes compiled for 14 to 20) instead of returning a wrong value.',
    'yield is a contextual keyword (it is only special inside a switch expression), so old code that uses yield as a variable name mostly still compiles.',
    'Version history: preview in Java 12 (JEP 325, which used break value), second preview in Java 13 (JEP 354, introduced yield), standard in Java 14 (JEP 361). case null and patterns in switch came later with Java 21 (JEP 441).',
  ],
  syntax: {
    code: `// 1. Old switch statement (colon form, falls through without break)
String type;
switch (day) {
    case SAT:
    case SUN:
        type = "weekend";
        break;
    default:
        type = "weekday";
}

// 2. Switch expression with arrow labels (Java 14+)
String type = switch (day) {
    case SAT, SUN -> "weekend";       // several labels, no break needed
    default       -> "weekday";
};                                    // note the semicolon: it is an expression

// 3. Block body: use yield to give back the value
int fee = switch (plan) {
    case "GOLD" -> 0;
    case "SILVER" -> {
        int base = 100;
        yield base / 2;               // not return, not break
    }
    default -> 100;
};

// 4. Colon form can also be an expression, but then you need yield
int n = switch (k) {
    case 1:  yield 10;
    default: yield 0;
};`,
    note: 'Arrow form: no fall-through, one expression, block or throw per case. A switch used as a value needs a semicolon at the end and must be exhaustive. Do not mix "case X ->" and "case Y:" in the same switch.',
  },
  example: {
    title: 'Work hours, HTTP status text and discounts with switch expressions',
    code: `public class SwitchDemo {
    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

    static int workHours(Day day) {
        return switch (day) {
            case MON, TUE, WED, THU -> 8;
            case FRI -> 6;
            case SAT, SUN -> 0;
        };
    }

    static String httpStatus(int code) {
        return switch (code) {
            case 200 -> "OK";
            case 404 -> "Not Found";
            case 500 -> "Server Error";
            default -> "Unknown (" + code + ")";
        };
    }

    static double discount(String plan, double amount) {
        return switch (plan) {
            case "GOLD" -> amount * 0.20;
            case "SILVER" -> {
                double d = amount * 0.10;
                yield Math.min(d, 50.0);
            }
            default -> 0.0;
        };
    }

    public static void main(String[] args) {
        int total = 0;
        for (Day d : Day.values()) {
            total += workHours(d);
        }
        System.out.println("Weekly hours: " + total);
        System.out.println("FRI -> " + workHours(Day.FRI));
        System.out.println("404 -> " + httpStatus(404));
        System.out.println("418 -> " + httpStatus(418));
        System.out.println("GOLD 1000 -> " + discount("GOLD", 1000));
        System.out.println("SILVER 1000 -> " + discount("SILVER", 1000));
        System.out.println("BASIC 1000 -> " + discount("BASIC", 1000));
    }
}`,
    output: `Weekly hours: 38
FRI -> 6
404 -> Not Found
418 -> Unknown (418)
GOLD 1000 -> 200.0
SILVER 1000 -> 50.0
BASIC 1000 -> 0.0`,
    lineByLine: [
      { lines: '2', text: 'An enum with seven constants (enums were covered in Module 7). We will switch on it.' },
      { lines: '5', text: 'return switch (day) { ... }: the whole switch is an expression whose value is returned directly. No temporary variable needed.' },
      { lines: '6', text: 'Four labels share one result. The old way needed four stacked "case X:" lines falling through.' },
      { lines: '7-8', text: 'Each arrow case produces exactly one value and never falls into the next case.' },
      { lines: '9', text: 'No default: all seven constants are listed, so the switch is exhaustive and the compiler accepts it. Remove SUN and you get a compile error.' },
      { lines: '13-18', text: 'Switch on an int. Integers have billions of possible values, so default is mandatory for an expression switch.' },
      { lines: '17', text: 'default can use the input value to build its result.' },
      { lines: '22', text: 'Switch on a String. Matching uses hashCode() and then equals(), so "gold" (lower case) would not match.' },
      { lines: '24-27', text: 'A block body. Several statements are allowed, and yield hands back the value of the whole switch. return here would be a compile error.' },
      { lines: '28', text: 'default covers every other plan name.' },
      { lines: '33-36', text: 'Loop over all days and add up the hours: 8 x 4 + 6 + 0 + 0 = 38.' },
      { lines: '37-43', text: 'Print the results. SILVER gives 10% of 1000 = 100, but Math.min caps it at 50.0.' },
    ],
  },
  execution: [
    'main starts with total = 0 and loops over Day.values() in declaration order: MON, TUE, ... SUN.',
    'workHours(MON): the switch compares MON against the labels, matches "case MON, TUE, WED, THU" and the expression evaluates to 8. Same for TUE, WED, THU.',
    'workHours(FRI) evaluates to 6; SAT and SUN evaluate to 0. total = 32 + 6 = 38, printed as "Weekly hours: 38".',
    'httpStatus(404) matches "case 404" and returns "Not Found". httpStatus(418) matches nothing, so default builds "Unknown (418)".',
    'discount("GOLD", 1000): "GOLD".hashCode() selects the GOLD case, equals() confirms it, and 1000 * 0.20 = 200.0 is returned.',
    'discount("SILVER", 1000): the block body runs, d = 100.0, and yield Math.min(100.0, 50.0) makes the switch value 50.0.',
    'discount("BASIC", 1000) falls to default and returns 0.0. The program ends.',
  ],
  diagram: {
    title: 'Classic switch statement vs switch expression',
    ascii: `  CLASSIC SWITCH (colon form)            SWITCH EXPRESSION (arrow form)
  ─────────────────────────────          ─────────────────────────────────
  switch (x) {                           int r = switch (x) {
    case 1: a(); ───┐ no break?            case 1    -> 10;    ──▶ r = 10
    case 2: b(); ◀──┘ falls through!       case 2, 3 -> 20;    ──▶ r = 20
            break;                         default   -> {
    default: c();                              log();
  }                                            yield 0;        ──▶ r = 0
                                           }
                                         };
  - statement: gives no value            - expression: gives ONE value
  - fall-through by default              - never falls through
  - missing cases compile fine           - must be exhaustive (compile error)
  - null  -> NullPointerException        - null  -> NPE unless "case null" (21+)

  Rule: arrow (->) and colon (:) labels can NOT be mixed in one switch.`,
  },
  mistakes: [
    { mistake: 'Writing return inside a switch-expression block: case "A" -> { return 5; }', fix: 'Use yield 5; inside the block. return would try to leave the whole method, which is not allowed from inside a switch expression.' },
    { mistake: 'Forgetting the semicolon after the closing brace of a switch expression used in an assignment or return.', fix: 'int r = switch (x) { ... }; the expression is part of a statement, so the statement needs its semicolon.' },
    { mistake: 'Mixing arrow and colon labels in one switch, e.g. case 1 -> ...; case 2: ...', fix: 'Pick one style per switch. The compiler reports "different case kinds used in the switch". Prefer the arrow form.' },
    { mistake: 'Adding a default to an enum switch expression that already lists every constant.', fix: 'Leave default out. Then, if a new constant is added to the enum later, every switch that does not handle it fails to compile and you find all the places to update.' },
    { mistake: 'Assuming the arrow form protects against null: switch (str) { case "a" -> ...; default -> ... } with str == null.', fix: 'It still throws NullPointerException, even with default. In Java 21+ add case null -> ... (or case null, default -> ...), or check for null first.' },
    { mistake: 'Writing an expression switch on an int or String without default.', fix: 'Only enums (and sealed types, Java 21) can be covered completely by listing values. Other types need a default to be exhaustive.' },
  ],
  realTimeUsage: [
    'Spring MVC / Spring Boot controllers and exception handlers often map an internal error code or enum to an HTTP status: HttpStatus status = switch (error) { case NOT_FOUND -> HttpStatus.NOT_FOUND; case INVALID -> HttpStatus.BAD_REQUEST; ... };',
    'JPA entities store an enum such as OrderStatus with @Enumerated(EnumType.STRING); service code then uses an exhaustive switch expression on it, so adding a new status breaks the build until every rule is updated.',
    'Spring Batch and message consumers (Kafka, RabbitMQ) route records by a type field: switch (event.type()) { case "CREATED" -> ...; case "DELETED" -> ...; default -> throw new IllegalArgumentException(...); }',
    'Mapping layers (DTO to entity, API enums to database codes) are a natural fit because each input gives exactly one output value.',
    'Spring Boot 3 requires Java 17, so switch expressions are available in every Spring Boot 3 project. Pattern-matching switch and case null need Java 21.',
  ],
  interview: [
    {
      q: 'What is the difference between a switch statement and a switch expression?',
      a: 'A switch statement performs actions and produces no value; with the colon form it falls through unless you write break, and it does not have to cover every value. A switch expression (standard in Java 14, JEP 361) evaluates to a single value that can be assigned or returned, must be exhaustive, and with arrow labels never falls through. A switch can also be a statement with arrow labels, which removes fall-through without returning a value.',
      followUps: ['Can a switch statement use arrow labels?', 'Can a switch expression use the colon form?', 'In which versions were switch expressions previewed?'],
    },
    {
      q: 'What does yield do and why not use return?',
      a: 'yield gives the value of the switch expression from a block body (case X -> { ...; yield v; }) or from a colon-form case. return cannot be used because it would exit the whole enclosing method, which would make the switch expression produce no value. In the first preview (Java 12) the value was given with break value; Java 13 replaced it with yield.',
      followUps: ['Is yield a reserved keyword?', 'Can you throw an exception from a case of a switch expression?'],
    },
    {
      q: 'Why does a switch expression on an enum compile without default, and what happens if a new constant is added later?',
      a: 'If every constant is listed, the switch is exhaustive, so no default is needed. The compiler still inserts a hidden default that throws at runtime. If the enum gets a new constant and the switch is recompiled, it fails to compile ("does not cover all possible input values"), pointing you to the code that must change. If only the enum is recompiled, the old switch throws MatchException (Java 21+) instead of silently returning a wrong value. Writing your own default hides this compile-time safety net.',
      followUps: ['Does a switch statement on an enum have to be exhaustive?', 'How do sealed interfaces extend this idea?'],
    },
    {
      q: 'How does switch handle null?',
      a: 'Before Java 21, any switch on a null String, enum or boxed type throws NullPointerException, even if there is a default (the arrow form does not change this). Java 21 (JEP 441) allows case null -> ... and the combined case null, default -> ... so null can be handled inside the switch. Without case null, Java 21 keeps the old behaviour and throws NPE.',
      followUps: ['Why does a null String cause an NPE in switch?', 'What does case null, default mean?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'In which Java release did switch expressions become a standard (non-preview) feature?',
      options: ['Java 8', 'Java 12', 'Java 14', 'Java 17'],
      answer: 2,
      explanation: 'They were previewed in Java 12 (JEP 325) and Java 13 (JEP 354) and finalized in Java 14 by JEP 361. javac --release 13 rejects them without preview flags; --release 14 accepts them.',
      whyWrong: ['Java 8 brought lambdas and streams, not switch expressions.', 'Java 12 had only the first preview.', '', 'Java 17 is an LTS release that already includes them, but they were standard from 14.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What does the label "case SAT, SUN ->" mean in a switch?',
      options: ['The case matches if the value is SAT or SUN', 'The case matches only if the value is both SAT and SUN', 'SAT is checked, then execution falls through to SUN', 'It is a syntax error; only one label per case is allowed'],
      answer: 0,
      explanation: 'A comma-separated list of labels means "any of these". It replaces stacked case SAT: case SUN: lines.',
      whyWrong: ['', 'A value cannot equal two different constants at once.', 'Arrow cases never fall through.', 'Multiple labels per case are allowed since Java 14.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `int x = 2;
switch (x) {
    case 1: System.out.print("one ");
    case 2: System.out.print("two ");
    case 3: System.out.print("three ");
    default: System.out.print("other ");
}`,
      options: ['two', 'two three other', 'two other', 'Compilation error'],
      answer: 1,
      explanation: 'The colon form falls through. After matching case 2, execution continues through case 3 and default because there is no break.',
      whyWrong: ['That would need a break after case 2.', '', 'Fall-through also runs case 3, not just default.', 'Fall-through is legal Java, just error-prone.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this code is compiled?',
      code: `enum Size { S, M, L }

Size s = Size.M;
String r = switch (s) {
    case S -> "small";
    case M -> "medium";
};
System.out.println(r);`,
      options: ['It prints medium', 'It prints null', 'Compilation error: the switch expression does not cover all possible input values', 'It compiles but throws MatchException at runtime'],
      answer: 2,
      explanation: 'A switch expression must be exhaustive. L is not handled and there is no default, so javac rejects the code.',
      whyWrong: ['The code never runs; it does not compile.', 'A switch expression never quietly produces null for missing cases.', '', 'The check happens at compile time. MatchException is only for classes that changed after compilation.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `String day = "SAT";
int r = switch (day) {
    case "SAT", "SUN" -> {
        System.out.print("weekend ");
        yield 0;
    }
    default -> 8;
};
System.out.println(r);`,
      options: ['0', 'weekend 0', 'weekend 8', 'Compilation error: yield is not allowed in arrow cases'],
      answer: 1,
      explanation: 'The block runs, prints "weekend ", and yield 0 becomes the value of the switch. Arrow cases do not fall through to default.',
      whyWrong: ['The print statement inside the block also runs.', '', 'There is no fall-through to default.', 'yield is exactly how a block body in an arrow case returns its value.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens with this code?',
      code: `int x = 2;
switch (x) {
    case 1 -> System.out.print("one ");
    case 2: System.out.print("two ");
}`,
      options: ['Prints two', 'Prints one two', 'Prints nothing', 'Compilation error: different case kinds used in the switch'],
      answer: 3,
      explanation: 'A switch must use either arrow labels or colon labels, never both.',
      whyWrong: ['It does not compile.', 'It does not compile, and arrow cases never fall through anyway.', 'It does not compile.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `int n = 3;
int r = switch (n) {
    case 1, 2: yield 10;
    case 3: System.out.print("three ");
    case 4: yield 40;
    default: yield 0;
};
System.out.println(r);`,
      options: ['three 40', 'three 0', '40', 'Compilation error: case 3 does not yield a value'],
      answer: 0,
      explanation: 'A switch expression may use the colon form, and then fall-through still exists. case 3 prints and falls into case 4, which yields 40.',
      whyWrong: ['', 'Execution stops at the first yield, in case 4.', 'The print in case 3 runs before falling through.', 'Falling through to a case that yields is legal; only falling off the end of the switch without a value is an error.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens at runtime (Java 21)?',
      code: `String s = null;
switch (s) {
    case "a" -> System.out.println("A");
    default -> System.out.println("other");
}`,
      options: ['Prints other', 'Prints A', 'Compilation error', 'Throws NullPointerException'],
      answer: 3,
      explanation: 'default does not match null. Without an explicit case null (Java 21+), a switch on a null reference throws NullPointerException, in arrow form too.',
      whyWrong: ['default never catches null.', 'null is not equal to "a".', 'The code is valid; the problem appears at runtime.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'This arrow-form switch STATEMENT on an enum does not handle L. What happens?',
      code: `enum Size { S, M, L }

Size s = Size.L;
switch (s) {
    case S -> System.out.println("small");
    case M -> System.out.println("medium");
}
System.out.println("done");`,
      options: ['Prints done', 'Compilation error: not exhaustive', 'Throws MatchException', 'Prints small, then done'],
      answer: 0,
      explanation: 'Exhaustiveness is required for switch expressions (and for switches that use patterns or case null). A plain switch statement on an enum may skip constants, so nothing matches and execution continues.',
      whyWrong: ['', 'Only expression switches and pattern switches must be exhaustive.', 'No hidden default is added to a non-exhaustive statement.', 'Arrow cases never fall through, and S does not match L.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Why does a switch expression use yield inside a block instead of return?',
      options: ['yield is faster than return', 'return is reserved for lambdas only', 'return would exit the enclosing method, but the switch must produce a value for the expression', 'yield also breaks out of the loop that contains the switch'],
      answer: 2,
      explanation: 'A switch expression is part of a larger expression, so it needs a way to hand back a value without leaving the method. yield does that; return is not allowed to jump out of a switch expression.',
      whyWrong: ['There is no performance difference; it is about meaning.', 'return works in methods and lambdas; it is just not allowed to jump out of a switch expression.', '', 'yield only completes the switch expression; it does not affect enclosing loops.'],
    },
  ],
  keyDefinitions: [
    { term: 'Switch expression', meaning: 'A switch that evaluates to a value; standard since Java 14 (JEP 361).' },
    { term: 'Arrow label', meaning: 'case X -> ...: runs one expression, block or throw, with no fall-through.' },
    { term: 'Fall-through', meaning: 'In the colon form, execution continues into the next case unless break (or yield) stops it.' },
    { term: 'yield', meaning: 'Contextual keyword that gives the value of a switch expression from a block or colon-form case.' },
    { term: 'Exhaustive', meaning: 'Every possible input is covered, by listing all enum constants or by default; required for switch expressions.' },
    { term: 'case null', meaning: 'Java 21 label that matches a null selector instead of throwing NullPointerException.' },
  ],
  importantNotes: [
    'Switch expressions: preview 12 (JEP 325), preview 13 (JEP 354, yield), standard 14 (JEP 361).',
    'Arrow form never falls through; colon form still does, even inside a switch expression.',
    'Arrow and colon labels cannot be mixed in one switch.',
    'Expression switches must be exhaustive. Enums can be covered without default; int and String need default.',
    'A switch on null throws NullPointerException unless the switch has case null (Java 21+). default alone does not match null.',
    'Supported selector types (before patterns): byte, short, char, int, their wrappers, String and enums. Not long, float, double or boolean.',
  ],
  quickRevision: [
    'return switch (x) { case A, B -> 1; default -> 0; };  <- note the final semicolon.',
    'Block body: case X -> { ...; yield value; }',
    'No default on an enum switch expression = the compiler tells you when a new constant appears.',
    'case null, default -> ... handles null and everything else together (Java 21).',
    'Next lesson: switch on types and records with pattern matching (Java 21).',
  ],
}
