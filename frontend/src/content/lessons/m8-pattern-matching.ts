import type { Lesson } from '../types'

export const patternMatching: Lesson = {
  slug: 'm8-pattern-matching',
  javaVersion: 'instanceof patterns: Java 16 (JEP 394); switch patterns and record patterns: Java 21 (JEP 441, JEP 440); unnamed _ : Java 22 (JEP 456)',
  readMinutes: 22,
  kidExplanation:
    'Think of a toy sorting box with differently shaped holes: a circle hole, a square hole, a star hole. You push a toy in, and it drops through the hole that fits its shape. You do not have to look at the toy, decide "this is a star", then pick it up again and push it through the star hole. The box checks the shape and puts it in the right place in one step. Pattern matching is that sorting box for Java objects: "if this thing is a String, call it s and use it" in one move, and a switch can even open a parcel and take out what is inside.',
  simplerExplanation:
    'Old Java was like a guard who asks "Are you a student?", hears "yes", and then asks again "Please show your student card" before letting you in. Pattern matching asks once and remembers the answer: "If you are a student, here is your card, go in." Another example: opening a gift box. A record pattern is like opening the box, then the smaller box inside it, and taking out the gift, all in one line: if the box contains a box that contains a toy car, give me the car.',
  definition:
    'Pattern matching lets you test an object against a pattern and, if it matches, extract data from it into new variables in the same step. Java has type patterns (o instanceof String s, final in Java 16), patterns in switch with guards (case Integer i when i > 0, final in Java 21), and record patterns that deconstruct a record into its components, even nested (case Add(Num(var a), var right), final in Java 21). Combined with sealed interfaces, the compiler can check that a switch handles every possible subtype.',
  why: [
    'Removes the repeated test-then-cast code: if (o instanceof String) { String s = (String) o; ... } becomes if (o instanceof String s) { ... }.',
    'A cast written by hand can be wrong (cast to the wrong type) and only fails at runtime with ClassCastException. A pattern variable always has the type that was tested.',
    'Long if / else-if instanceof chains turn into one readable switch where each case is a type, an optional guard and a result.',
    'Record patterns pull out the fields of a record directly, so code reads like the data shape: case Add(var l, var r) -> eval(l) + eval(r).',
    'With a sealed hierarchy, a switch needs no default and the compiler reports every switch that forgot a new subtype. This is called data-oriented programming: model data with records and sealed types, process it with pattern switches.',
  ],
  realWorld: {
    title: 'A post office sorting parcels',
    text: 'Every item arriving at the post office is one of a fixed set: Letter, Parcel or Registered Post (a sealed set, nobody can invent a fourth kind). The sorter looks at each item and acts by its kind: Letter -> stamp it, Parcel heavier than 5 kg -> send to the heavy counter (a guard), Parcel -> normal counter, Registered Post -> open the envelope and read the receiver\'s name inside (a record pattern that deconstructs). Because the set of kinds is fixed, the manager can check that the sorting rules cover every kind before the office opens.',
  },
  internal: [
    'instanceof with a pattern compiles to the same instanceof check plus a checkcast, but the compiler generates the cast for you, so it can never be the wrong type.',
    'Flow scoping: a pattern variable exists only where the compiler can prove the match succeeded. In a && b, b is evaluated only if a matched, so s is in scope there. In a || b, b runs when a did NOT match, so s is not in scope. With if (!(o instanceof String s)) return; the variable s is in scope after the if, because the method would have returned otherwise.',
    'A pattern switch is compiled using invokedynamic and the bootstrap method java.lang.runtime.SwitchBootstraps.typeSwitch, which tests the case labels in order and returns the index of the first match. Cases are checked top to bottom, which is why order and dominance matter.',
    'Dominance: a case is a compile error if an earlier case already matches everything it would match (case CharSequence cs before case String s, or case Integer i before case Integer i when i > 10).',
    'Record patterns call the record\'s accessor methods (left(), right()) to get the components and then match each component against the nested pattern. var in a record pattern lets the compiler infer the component type.',
    'Exhaustiveness: for a sealed type, the compiler knows the full list of permitted subtypes, so a switch covering all of them needs no default. It inserts a hidden default that throws MatchException if a new subtype appears at runtime without recompilation.',
    'Version history: instanceof patterns previewed in 14 and 15, final in 16 (JEP 394). Switch patterns previewed in 17 to 20, final in 21 (JEP 441). Record patterns previewed in 19 and 20, final in 21 (JEP 440). Unnamed variables and patterns (_) previewed in 21, final in 22 (JEP 456). Primitive types in patterns (case int i) are still a preview feature (first previewed in Java 23, still preview in 25).',
  ],
  syntax: {
    code: `// BEFORE (Java 8 to 15): test, then cast by hand, in an if-else chain
static String describeOld(Object o) {
    if (o instanceof Integer) {
        Integer i = (Integer) o;              // cast repeats the type
        return i > 100 ? "big int" : "int";
    } else if (o instanceof String) {
        String s = (String) o;
        return "text of length " + s.length();
    } else if (o == null) {
        return "nothing";
    } else {
        return "something else";
    }
}

// AFTER (Java 21): one switch, type patterns, guards, case null
static String describe(Object o) {
    return switch (o) {
        case null                   -> "nothing";
        case Integer i when i > 100 -> "big int";   // guard with when
        case Integer i              -> "int";
        case String s               -> "text of length " + s.length();
        default                     -> "something else";
    };
}

// instanceof pattern (Java 16)
if (o instanceof String s && !s.isBlank()) { use(s); }

// Negated form: s is usable after the if
if (!(o instanceof String s)) return;
use(s);

// Record pattern, nested (Java 21)
if (shape instanceof Line(Point(var x1, var y1), Point p2)) { ... }

// Unnamed pattern _ (Java 22+; preview only in 21)
case Line(Point(var x, _), _) -> x;`,
    note: 'The pattern variable is in scope only where the match is certain. Specific cases go before general ones (dominance). A switch on a sealed type, or with patterns, must be exhaustive.',
  },
  example: {
    title: 'An expression evaluator with a sealed interface, records and pattern switches',
    code: `public class Evaluator {
    sealed interface Expr permits Num, Add, Mul, Neg {}
    record Num(int value) implements Expr {}
    record Add(Expr left, Expr right) implements Expr {}
    record Mul(Expr left, Expr right) implements Expr {}
    record Neg(Expr inner) implements Expr {}

    static int eval(Expr e) {
        return switch (e) {
            case Num n -> n.value();
            case Add(Expr l, Expr r) -> eval(l) + eval(r);
            case Mul(Expr l, Expr r) -> eval(l) * eval(r);
            case Neg(Expr inner) -> -eval(inner);
        };
    }

    static String show(Expr e) {
        return switch (e) {
            case Num(int v) when v < 0 -> "(" + v + ")";
            case Num(int v) -> String.valueOf(v);
            case Add(Expr l, Expr r) -> "(" + show(l) + " + " + show(r) + ")";
            case Mul(Num(var a), Num(var b)) when a == 1 -> show(new Num(b));
            case Mul(Expr l, Expr r) -> show(l) + " * " + show(r);
            case Neg(Expr inner) -> "-" + show(inner);
        };
    }

    static String describe(Object o) {
        return switch (o) {
            case null -> "nothing";
            case Integer i when i > 100 -> "big int " + i;
            case Integer i -> "int " + i;
            case String s -> "text of length " + s.length();
            case Expr ex -> "expression = " + eval(ex);
            default -> "something else";
        };
    }

    public static void main(String[] args) {
        Expr e = new Add(new Num(2), new Mul(new Num(3), new Num(4)));
        System.out.println(show(e) + " = " + eval(e));
        Expr f = new Mul(new Num(1), new Neg(new Num(-5)));
        System.out.println(show(f) + " = " + eval(f));
        Expr g = new Mul(new Num(1), new Num(7));
        System.out.println(show(g) + " = " + eval(g));

        Object[] things = { 42, 500, "hello", e, null, 3.14 };
        for (Object o : things) {
            System.out.println(describe(o));
        }
    }
}`,
    output: `(2 + 3 * 4) = 14
1 * -(-5) = 5
7 = 7
int 42
big int 500
text of length 5
expression = 14
nothing
something else`,
    lineByLine: [
      { lines: '2', text: 'A sealed interface: only Num, Add, Mul and Neg may implement it (sealed classes have their own lesson). The compiler therefore knows every possible kind of Expr.' },
      { lines: '3-6', text: 'Each kind of expression is a record. Add and Mul hold two sub-expressions, so the data forms a tree.' },
      { lines: '9', text: 'A pattern switch on the sealed type. No default is needed because all four permitted records are covered.' },
      { lines: '10', text: 'Type pattern: if e is a Num, bind it to n and call its accessor.' },
      { lines: '11-12', text: 'Record patterns: match an Add (or Mul) and pull its two components straight into l and r. No casts, no getter calls.' },
      { lines: '13', text: 'Deconstruct Neg and negate the value of its inner expression. Recursion walks the whole tree.' },
      { lines: '19', text: 'A guard: this case matches only a Num whose value is negative, so it can be shown in brackets.' },
      { lines: '20', text: 'The unguarded Num case catches every other Num. It must come after the guarded one, otherwise the guarded case would be dominated (compile error).' },
      { lines: '22', text: 'Nested record pattern plus guard: a Mul whose two children are both Num and whose left value is 1. var lets the compiler infer int. Multiplying by 1 is simplified away.' },
      { lines: '23', text: 'Any other Mul. If line 22 did not match (for example the right side is a Neg), this case does.' },
      { lines: '29', text: 'A switch on Object. Since Object is not sealed, a default is required at the end.' },
      { lines: '30', text: 'case null (Java 21): handles null inside the switch instead of throwing NullPointerException.' },
      { lines: '31-32', text: 'Guarded case first, then the general Integer case. Reversing them is a dominance compile error.' },
      { lines: '34', text: 'A pattern can test for an interface type too; any Expr is evaluated.' },
      { lines: '40-45', text: 'Build three trees: 2 + 3 * 4, 1 * -(-5) and 1 * 7, then print each one with its value.' },
      { lines: '47-50', text: 'Pass mixed values, including null and a Double, through describe().' },
    ],
  },
  execution: [
    'e = Add(Num(2), Mul(Num(3), Num(4))). show(e) matches the Add case and calls show on both children: "2" and, for the Mul, line 22 fails (left value is 3, not 1) so line 23 gives "3 * 4". Result "(2 + 3 * 4)".',
    'eval(e): Add -> eval(Num 2) + eval(Mul) = 2 + (3 * 4) = 14. Printed "(2 + 3 * 4) = 14".',
    'f = Mul(Num(1), Neg(Num(-5))). Line 22 needs both children to be Num, but the right child is a Neg, so line 23 matches: "1" + " * " + show(Neg). show(Neg) gives "-" + show(Num(-5)), and Num(-5) matches the guarded case on line 19: "(-5)". Result "1 * -(-5)", value 1 * 5 = 5.',
    'g = Mul(Num(1), Num(7)). Line 22 matches with a = 1, b = 7 and the guard a == 1 is true, so show returns show(new Num(7)) = "7". eval gives 7.',
    'describe(42): not null, guard 42 > 100 false, so case Integer i matches: "int 42". describe(500) matches the guarded case: "big int 500".',
    'describe("hello") -> "text of length 5". describe(e) matches case Expr ex and evaluates the tree: "expression = 14".',
    'describe(null) matches case null: "nothing". describe(3.14) is a Double, no case matches, so default returns "something else".',
  ],
  diagram: {
    title: 'How a pattern switch walks an expression tree',
    ascii: `   Add( Num(2), Mul( Num(3), Num(4) ) )        2 + 3 * 4

              Add                switch (e) {                     tested
             /   \\                 case Num n             -> ... top to
        Num(2)   Mul               case Add(Expr l, Expr r)-> ... bottom,
                /   \\              case Mul(Expr l, Expr r)-> ... first
           Num(3)   Num(4)         case Neg(Expr inner)   -> ... match wins
                                 }   // no default: Expr is sealed

   eval(Add) = eval(Num 2) + eval(Mul)
             =      2      + (eval(Num 3) * eval(Num 4))
             =      2      + (     3      *      4     )  = 14

   SCOPING OF  o instanceof String s
     if (o instanceof String s && s.isEmpty())   s visible on the right of &&
     if (o instanceof String s || s.isEmpty())   ERROR: s may not exist
     if (!(o instanceof String s)) return;       s visible AFTER the if

   DOMINANCE (specific first)
     case Integer i when i > 10   ✔        case Integer i              ✔
     case Integer i               ✔        case Integer i when i > 10  ✘ dominated`,
  },
  mistakes: [
    { mistake: 'Using the pattern variable after ||: if (o instanceof String s || s.isEmpty()).', fix: 'With || the right side runs only when the match FAILED, so s does not exist there. Use && or split the condition.' },
    { mistake: 'Putting a general case before a specific one: case CharSequence cs before case String s, or case Integer i before case Integer i when i > 10.', fix: 'The compiler reports "this case label is dominated by a preceding case label". Order cases from most specific to most general.' },
    { mistake: 'Adding a default to a switch over a sealed interface "just in case".', fix: 'Leave it out. Without default the compiler flags every switch that misses a newly permitted subtype; with default, the new subtype silently goes to the default branch.' },
    { mistake: 'Forgetting that a pattern switch on Object (or another non-sealed type) must be exhaustive.', fix: 'Add a default, or a final case Object o, otherwise you get "the switch expression does not cover all possible input values".' },
    { mistake: 'Writing _ in patterns on Java 21 without preview flags.', fix: 'The unnamed pattern _ is final from Java 22. On Java 21 use a named variable or var x you simply do not use.' },
    { mistake: 'Expecting a pattern switch to handle null without case null.', fix: 'Like classic switch, a pattern switch throws NullPointerException on null unless it has case null (or case null, default).' },
    { mistake: 'Trying to assign to a pattern variable expecting it to change the original object, or confusing it with the original reference.', fix: 'The pattern variable is a new local variable referring to the same object. Reassigning it changes only the local variable.' },
  ],
  realTimeUsage: [
    'Spring Boot 3 projects on Java 21 use sealed result types such as sealed interface PaymentResult permits Approved, Declined, Failed and an exhaustive switch in the controller to turn each result into a ResponseEntity with the right HTTP status.',
    'Exception mapping: switch (ex) { case EntityNotFoundException e -> 404; case ConstraintViolationException e -> 400; default -> 500; } in a @RestControllerAdvice helper replaces long instanceof chains.',
    'Event-driven services (Kafka listeners, Spring Application Events) model events as records implementing a sealed interface and dispatch them with a pattern switch, getting compile errors when a new event type is added but not handled.',
    'equals() implementations became shorter: return o instanceof Money m && amount == m.amount && currency.equals(m.currency);',
    'Parsers, rule engines and query builders (an AST of records, exactly like the evaluator above) are the classic use case. JPA and Hibernate themselves do not need patterns, but code around them (mapping results, handling Optional results, error handling) benefits.',
  ],
  interview: [
    {
      q: 'What is pattern matching for instanceof and what is flow scoping?',
      a: 'Since Java 16 (JEP 394), o instanceof String s tests the type and, if it matches, declares s already cast to String. The variable is in scope only where the compiler can prove the test succeeded: in the if body, on the right of &&, and after an if whose negated test returns or throws. It is not in scope on the right of || or in the else branch of a positive test.',
      followUps: ['Why does the negated if-return idiom work?', 'Can a pattern variable shadow a field?', 'What happens if o is null?'],
    },
    {
      q: 'Explain guards and dominance in a pattern switch.',
      a: 'A guard is a boolean condition after when that must be true for the case to match: case Integer i when i > 100. Cases are tested top to bottom. A case is dominated if an earlier case matches every value it would match, for example an unguarded case Integer i before a guarded Integer case, or case Object o before case String s. Dominated cases are compile errors, so specific (or guarded) cases must come first.',
      followUps: ['Is a guarded case ever considered to dominate another case?', 'Where must default go in a pattern switch?'],
    },
    {
      q: 'What are record patterns and how do they work with sealed interfaces?',
      a: 'A record pattern such as Add(Expr l, Expr r) matches a record type and binds its components using the accessor methods. Patterns can be nested: Mul(Num(var a), Num(var b)). With a sealed interface whose permitted subtypes are records, a switch that covers every record is exhaustive without default. If a new permitted record is added, every such switch fails to compile until it handles it. Record patterns became final in Java 21 (JEP 440).',
      followUps: ['Can you use var inside a record pattern?', 'What happens at runtime if a new subtype appears without recompiling?', 'How is this different from the Visitor pattern?'],
    },
    {
      q: 'How would you refactor a long if-else instanceof chain in Java 21?',
      a: 'Replace it with a switch expression: case null if needed, then type patterns ordered from specific to general, guards with when for extra conditions, and default for non-sealed types. If the types are under your control, make them a sealed hierarchy of records so the switch needs no default and the compiler checks completeness. This also often replaces the Visitor pattern with less boilerplate.',
      followUps: ['When would you still prefer polymorphism (an overridden method) over a switch?', 'What is the unnamed pattern _ and from which version is it final?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'In which Java release did pattern matching for instanceof become final?',
      options: ['Java 14', 'Java 16', 'Java 17', 'Java 21'],
      answer: 1,
      explanation: 'It was previewed in Java 14 and 15 and finalized in Java 16 (JEP 394). javac --release 15 rejects it; --release 16 accepts it.',
      whyWrong: ['Java 14 had only the first preview.', '', 'Java 17 (LTS) already includes it, but it was final from 16.', 'Java 21 finalized pattern matching for switch and record patterns, not instanceof.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `Object o = "Java";
if (o instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
}`,
      options: ['JAVA', 'Java', 'Nothing is printed', 'Compilation error: s is not in scope'],
      answer: 0,
      explanation: 'o is a String of length 4, so both conditions are true. s is in scope on the right of && and inside the if body.',
      whyWrong: ['', 'toUpperCase() is called before printing.', 'Both conditions are true.', 'With && the pattern variable is in scope on the right side.'],
    },
    {
      difficulty: 'BASIC',
      question: 'In "case Integer i when i > 10 ->", what is "when i > 10"?',
      options: ['A loop condition', 'A label for break', 'A type cast', 'A guard: an extra condition that must be true for the case to match'],
      answer: 3,
      explanation: 'when introduces a guard. The case matches only if the value is an Integer AND the guard is true.',
      whyWrong: ['Nothing loops here.', 'Labels for break use a different syntax.', 'The type pattern does the cast; the guard is a condition.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this is compiled?',
      code: `Object o = "Java";
if (o instanceof String s || s.length() > 3) {
    System.out.println("yes");
}`,
      options: ['Prints yes', 'Prints nothing', 'Compilation error: cannot find symbol s', 'NullPointerException'],
      answer: 2,
      explanation: 'The right side of || runs only when the left side is false, meaning the match failed, so s is not in scope there.',
      whyWrong: ['It never compiles.', 'It never compiles.', '', 'It is rejected at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `static int len(Object o) {
    if (!(o instanceof String s)) {
        return -1;
    }
    return s.length();
}
// in main:
System.out.println(len("hello") + " " + len(10));`,
      options: ['5 -1', '5 0', 'Compilation error: s is out of scope', 'ClassCastException'],
      answer: 0,
      explanation: 'If o is not a String, the method returns early. So after the if, the compiler knows o matched and s is in scope.',
      whyWrong: ['', 'len(10) returns -1 from the early return.', 'This negated if-return idiom is exactly where flow scoping keeps s in scope.', 'No cast to String is attempted on 10.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `static String f(Object o) {
    return switch (o) {
        case Integer i when i > 10 -> "big";
        case Integer i -> "small";
        default -> "other";
    };
}
// in main:
System.out.println(f(5) + " " + f(50) + " " + f("x"));`,
      options: ['big big other', 'small small other', 'Compilation error: dominance', 'small big other'],
      answer: 3,
      explanation: '5 fails the guard and matches the plain Integer case; 50 matches the guarded case; "x" goes to default. The guarded case comes first, so there is no dominance problem.',
      whyWrong: ['5 does not satisfy i > 10.', '50 matches the guarded case first.', 'Specific (guarded) before general is the correct order.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Why does this fail to compile?',
      code: `static String f(Object o) {
    return switch (o) {
        case CharSequence cs -> "chars";
        case String s -> "string";
        default -> "other";
    };
}`,
      options: ['String cannot be used in a pattern', 'case String s is dominated by case CharSequence cs', 'default must come first', 'A switch on Object needs case null'],
      answer: 1,
      explanation: 'Every String is a CharSequence, so the second case could never be reached. javac reports "this case label is dominated by a preceding case label".',
      whyWrong: ['Any reference type can be used in a type pattern.', '', 'default goes last.', 'case null is optional.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed (Java 21)?',
      code: `record Box(Object content) {}

Object o = new Box(new Box("gift"));
if (o instanceof Box(Box(String s))) {
    System.out.println("Nested: " + s);
} else {
    System.out.println("No match");
}`,
      options: ['No match', 'Box[content=Box[content=gift]]', 'Nested: gift', 'Compilation error: record patterns cannot be nested'],
      answer: 2,
      explanation: 'The outer Box\'s content is a Box whose content is the String "gift". The nested record pattern matches and binds s = "gift".',
      whyWrong: ['Every level of the pattern matches.', 'The record\'s toString() is never called here.', '', 'Nesting record patterns is allowed since Java 21 (JEP 440).'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A switch over sealed interface Shape permits Circle, Square handles Circle and Square with no default. A teammate adds Triangle to the permits list. What happens?',
      options: ['Triangle values go to a hidden default that returns null', 'Nothing; the switch keeps working', 'Every such switch expression fails to compile until it handles Triangle', 'A warning is printed at runtime'],
      answer: 2,
      explanation: 'Exhaustiveness is checked against the permitted subtypes. After Triangle is added, the switch no longer covers all inputs, so it is a compile error. This is why you should not add a default to sealed switches.',
      whyWrong: ['A switch expression never silently returns null for missing cases.', 'The compiler now sees an uncovered subtype.', '', 'The problem is found at compile time; at runtime (without recompiling) a MatchException would be thrown, not a warning.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about this code is correct?',
      code: `record Point(int x, int y) {}

Object o = new Point(3, 0);
String r = switch (o) {
    case Point(int x, _) when x > 5 -> "far";
    case Point(_, int y) when y == 0 -> "on x-axis";
    default -> "elsewhere";
};
System.out.println(r);`,
      options: ['It prints far on Java 21', 'It prints elsewhere on Java 22+', 'It throws MatchException', 'It does not compile on Java 21 without preview, and prints on x-axis on Java 22+'],
      answer: 3,
      explanation: 'The unnamed pattern _ was a preview in Java 21 (JEP 443) and became final in Java 22 (JEP 456). On 22+, x = 3 fails the first guard and y = 0 passes the second.',
      whyWrong: ['x is 3, and on Java 21 it does not compile anyway.', 'The second case matches because y == 0.', 'default makes the switch exhaustive, so nothing is thrown.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Type pattern', meaning: 'A type plus a variable name (String s) that matches if the value is of that type and binds it.' },
    { term: 'Flow scoping', meaning: 'A pattern variable is in scope only where the compiler can prove the match succeeded.' },
    { term: 'Guard', meaning: 'A when condition on a case label that must also be true for the case to match.' },
    { term: 'Dominance', meaning: 'A case that can never match because an earlier case covers all its values; a compile error.' },
    { term: 'Record pattern', meaning: 'Point(int x, int y): matches a record and binds its components, can be nested.' },
    { term: 'Unnamed pattern _', meaning: 'Matches anything without binding a variable; final in Java 22 (JEP 456).' },
    { term: 'MatchException', meaning: 'Thrown when an exhaustive pattern switch meets a subtype that did not exist when it was compiled.' },
  ],
  importantNotes: [
    'instanceof patterns: final in Java 16. Switch patterns and record patterns: final in Java 21. _ : final in Java 22. Primitive patterns: still preview (since 23).',
    'Order cases from specific to general; guarded before unguarded for the same type.',
    'A pattern switch (expression or statement) must be exhaustive: use sealed types or add default.',
    'Do not add default to a switch over a sealed type unless you really want new subtypes to fall into it.',
    'null still throws NullPointerException unless the switch has case null.',
    'o instanceof String s is false for null, so s is never null inside the if.',
  ],
  quickRevision: [
    'if (o instanceof String s && s.length() > 3)  <- s works after &&, not after ||.',
    'if (!(o instanceof String s)) return;  then use s.',
    'case Integer i when i > 0 -> ...  (guard)',
    'case Add(var l, var r) -> eval(l) + eval(r);  (record pattern)',
    'sealed + records + switch = exhaustive, no default, compiler-checked.',
  ],
}
