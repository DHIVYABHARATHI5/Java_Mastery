import type { Lesson } from '../types'

export const typeCasting: Lesson = {
  slug: 'm1-type-casting',
  readMinutes: 17,
  kidExplanation:
    'Imagine pouring water from a small glass into a big jug. Easy! Nothing spills. That is like moving a small number type (int) into a big one (double) — Java does it by itself. Now imagine pouring a full big jug into a small glass. Some water will spill out! Java will not do that by itself. You have to say "Yes, I know some may spill, do it anyway" — that is called a cast, and you write it like (int).',
  simplerExplanation:
    'Think of shoes. A child\'s foot fits easily into an adult\'s shoe (small into big) — no problem, that is widening and it is automatic. But an adult\'s foot does not fit into a child\'s shoe (big into small) — you would have to cut the shoe, and something gets lost. That is narrowing, and Java makes you write the cast yourself, like (byte) or (int), to show you accept the loss.',
  definition:
    'Type casting is converting a value from one data type to another. Widening (implicit) casting converts a smaller type to a larger type automatically: byte → short → int → long → float → double, and char → int. Narrowing (explicit) casting converts a larger type to a smaller one and must be written with the cast operator, e.g. (int) 9.99; it can lose data. For objects, upcasting (child → parent) is automatic and downcasting (parent → child) needs an explicit cast that is checked at runtime.',
  why: [
    'Everyday code mixes types: int marks divided to get a double average, double prices rounded to int rupees.',
    'Many compile errors ("possible lossy conversion from double to int") are about narrowing — you must know how to fix them correctly.',
    'Numeric promotion rules explain tricky interview outputs like byte b = b + 1 failing, or \'A\' + \'B\' printing 131.',
    'Silent data loss during narrowing (130 becoming -126 as a byte) is a real source of bugs.',
    'Downcasting objects and ClassCastException are core OOP interview topics.',
  ],
  realWorld: {
    title: 'Rounding a bill at the shop',
    text: 'Your bill is ₹99.99. The shopkeeper says "just give ₹99" — the 99 paise are dropped. That is narrowing: (int) 99.99 = 99. The decimal part is not rounded, it is simply cut off. On the other hand, when the shopkeeper writes ₹100 in a register that has a paise column, it becomes ₹100.00 — nothing is lost. That is widening: int 100 → double 100.0.',
  },
  internal: [
    'Widening order (automatic): byte → short → int → long → float → double. char → int → long → float → double. No data is lost in magnitude, though int → float or long → float/double may lose some precision for very large values.',
    'Narrowing (explicit cast required): for example double → int, int → byte, long → int. For integer types Java keeps only the lower bits: (byte) 130 keeps the low 8 bits, which means -126.',
    'Floating-point to integer casts truncate toward zero: (int) 9.99 = 9, (int) -9.99 = -9. Values beyond the int range become Integer.MAX_VALUE or MIN_VALUE.',
    'Binary numeric promotion: in an arithmetic expression, byte, short and char are first promoted to int. If either operand is long the result is long; if float, float; if double, double. So byte + byte is an int.',
    'Compound assignment operators (+=, -=, *=, ...) include a hidden cast: b += 1 means b = (byte)(b + 1). That is why b += 1 compiles but b = b + 1 does not.',
    'A compile-time constant int that fits in the target range can be assigned without a cast: byte b = 10; or final int x = 10; byte c = x;',
    'boolean cannot be cast to or from any other type.',
    'Objects: upcasting (Dog → Animal) is automatic. Downcasting (Animal → Dog) needs (Dog) animal and is checked at runtime; if the object is not really a Dog, ClassCastException is thrown. Use instanceof to check first.',
  ],
  syntax: {
    code: `// Widening (implicit)
int i = 100;
long l = i;           // int  -> long
double d = l;         // long -> double

// Narrowing (explicit)
double price = 99.99;
int rupees = (int) price;     // 99

// Object casting
Object o = "hello";           // upcasting (automatic)
String s = (String) o;        // downcasting (explicit)`,
    note: 'Syntax for an explicit cast: (targetType) value',
  },
  example: {
    title: 'Widening, narrowing, char arithmetic and +=',
    code: `public class CastingDemo {
    public static void main(String[] args) {
        int marks = 85;
        double avg = marks;            // widening: automatic
        System.out.println("Widened: " + avg);

        double price = 99.99;
        int rupees = (int) price;      // narrowing: decimals dropped
        System.out.println("Narrowed: " + rupees);

        int big = 130;
        byte small = (byte) big;       // narrowing: overflow
        System.out.println("130 as byte: " + small);

        char ch = 'A';
        int code = ch;                 // char -> int
        System.out.println("Code of A: " + code);
        System.out.println("Next letter: " + (char) (ch + 1));

        byte b = 10;
        b += 5;                        // hidden cast back to byte
        System.out.println("b = " + b);
    }
}`,
    output: `Widened: 85.0
Narrowed: 99
130 as byte: -126
Code of A: 65
Next letter: B
b = 15`,
    lineByLine: [
      { lines: '3-5', text: 'int to double is widening, so no cast is needed. 85 becomes 85.0.' },
      { lines: '7-9', text: 'double to int is narrowing, so (int) is required. The .99 is cut off (truncated), not rounded: 99.' },
      { lines: '11-13', text: '130 does not fit in a byte (max 127). Only the lower 8 bits are kept: 130 - 256 = -126.' },
      { lines: '15-17', text: 'A char is a 16-bit number internally. Assigning it to int gives its Unicode value: 65 for A.' },
      { lines: '18', text: 'ch + 1 is an int (66). Casting it back to char gives B.' },
      { lines: '20-22', text: 'b += 5 is really b = (byte)(b + 5), so it compiles. b = b + 5 would NOT compile because b + 5 is an int.' },
    ],
  },
  execution: [
    'marks = 85 is stored. Assigning to avg widens it to the double 85.0 automatically.',
    'price = 99.99. The explicit cast truncates toward zero, giving 99.',
    'big = 130 in binary is 1000 0010 (in the lowest byte). As a signed byte the top bit means negative, so it is -126.',
    'ch = \'A\' is stored as the number 65. int code = ch copies 65.',
    'ch + 1 is promoted to int 66; (char) 66 is B, which is printed.',
    'b += 5 computes 15 as an int, casts it back to byte and stores 15.',
  ],
  diagram: {
    title: 'Widening (automatic) vs narrowing (needs a cast)',
    ascii: `  Widening — automatic, left to right ──────────────▶
  byte ─▶ short ─▶ int ─▶ long ─▶ float ─▶ double
                    ▲
           char ────┘

  ◀────────────── Narrowing — explicit cast (type)
  e.g.  int x = (int) 9.99;      // 9
        byte b = (byte) 130;     // -126

  Objects:  Animal a = new Dog();   // upcast (auto)
            Dog d = (Dog) a;        // downcast (explicit)`,
  },
  mistakes: [
    { mistake: 'byte b = 10; b = b + 1; → "possible lossy conversion from int to byte".', fix: 'b + 1 is an int. Write b = (byte) (b + 1); or use b += 1; / b++;' },
    { mistake: 'Expecting (int) 9.99 to round to 10.', fix: 'Casting truncates. Use Math.round(9.99) (returns long for double) if you want rounding.' },
    { mistake: 'double avg = total / count; with int total and count gives a whole number.', fix: 'The division happens in int first. Cast one operand: (double) total / count.' },
    { mistake: 'Writing (double) (total / count) and expecting decimals.', fix: 'The integer division has already happened inside the brackets. Cast before dividing: (double) total / count.' },
    { mistake: 'Downcasting without checking: Dog d = (Dog) animal;', fix: 'Check with if (animal instanceof Dog) first, or ClassCastException may be thrown.' },
    { mistake: 'Casting large values to smaller types without range checks (e.g. long ID to int).', fix: 'Use Math.toIntExact(longValue), which throws an exception instead of silently corrupting the value.' },
  ],
  realTimeUsage: [
    'Calculating averages and percentages: (double) obtained / total * 100.',
    'Converting a long from the database to an int for pagination with Math.toIntExact.',
    'Byte manipulation in file, network and encryption code: (byte) and & 0xFF to read unsigned values.',
    'Char arithmetic for algorithms: c - \'a\' to get a letter\'s index (very common in coding interviews).',
    'Downcasting objects returned from older APIs that return Object, guarded with instanceof.',
  ],
  interview: [
    {
      q: 'What is the difference between widening and narrowing casting?',
      a: 'Widening converts a smaller type to a larger one (int → long → double). It is automatic and safe. Narrowing converts a larger type to a smaller one (double → int, int → byte). It requires an explicit cast and may lose data — decimals are truncated and integer values outside the range wrap around.',
      followUps: ['Can widening ever lose information?', 'Is char to short widening?'],
    },
    {
      q: 'Why does byte b = 10; b = b + 1; fail but b += 1; compile?',
      a: 'In arithmetic, byte, short and char are promoted to int, so b + 1 is an int, and assigning an int to a byte needs an explicit cast. Compound assignment operators like += automatically cast the result back to the type of the left-hand variable: b += 1 is equivalent to b = (byte)(b + 1).',
      followUps: ['What does b++ do?', 'What happens if b is 127 and you do b += 1?'],
    },
    {
      q: 'What is upcasting and downcasting?',
      a: 'Upcasting is treating a child object as its parent type (Animal a = new Dog();) — automatic and always safe. Downcasting is converting a parent reference back to the child type (Dog d = (Dog) a;) — it needs an explicit cast and is checked at runtime; if the object is not actually that type, ClassCastException is thrown. Use instanceof (or Java 16+ pattern matching: if (a instanceof Dog d)) before downcasting.',
      followUps: ['What is pattern matching for instanceof?', 'Can you cast between two unrelated classes?'],
    },
    {
      q: 'What does (byte) 200 give and why?',
      a: '-56. A cast to byte keeps only the lowest 8 bits. 200 in binary is 1100 1000; as a signed 8-bit number the top bit is the sign, so its value is 200 - 256 = -56.',
      followUps: ['What is (byte) 256?', 'How do you read a byte as an unsigned value (0-255)?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which conversion happens automatically (without a cast)?',
      options: ['double to int', 'long to int', 'int to long', 'float to int'], answer: 2,
      explanation: 'int to long is widening (smaller to larger type), so Java does it automatically.',
      whyWrong: ['double → int is narrowing and needs (int).', 'long → int is narrowing and needs (int).', '', 'float → int is narrowing and needs (int).'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println((int) 9.99);`,
      options: ['10', '9', '9.99', '9.0'], answer: 1,
      explanation: 'Casting a double to int truncates the decimal part — it does not round.',
      whyWrong: ['Casting does not round; use Math.round for that.', '', 'The cast changes the type to int.', 'An int is printed without a decimal point.'],
    },
    {
      difficulty: 'BASIC', question: 'Narrowing type casting means:',
      options: ['Converting a larger type to a smaller type, using an explicit cast', 'Converting a smaller type to a larger type automatically', 'Converting a primitive to a wrapper object', 'Converting a String to an int'], answer: 0,
      explanation: 'Narrowing goes from larger to smaller (e.g. double → int) and must be written explicitly because data can be lost.',
      whyWrong: ['', 'That is widening.', 'That is autoboxing.', 'That is parsing (Integer.parseInt), not casting.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `byte b = 10;
b = b + 1;`,
      options: ['b becomes 11', 'Runtime exception', 'b becomes 10', 'Compilation error: possible lossy conversion from int to byte'], answer: 3,
      explanation: 'b + 1 is promoted to int. Assigning an int to a byte needs an explicit cast. (b += 1 would compile.)',
      whyWrong: ['It never compiles.', 'The problem is found at compile time.', 'It never compiles.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `char c = 'A';
c += 2;
System.out.println(c);`,
      options: ['67', 'C', 'A2', 'Compilation error'], answer: 1,
      explanation: '+= casts the result back to char. \'A\' (65) + 2 = 67, which is the character C.',
      whyWrong: ['c is still a char, so it prints as a character, not a number.', '', 'This is arithmetic, not string joining.', 'Compound assignment includes an automatic cast.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println('A' + 'B');`,
      options: ['AB', '131', 'A B', 'Compilation error'], answer: 1,
      explanation: 'Two chars with + are promoted to int: 65 + 66 = 131. No String is involved, so there is no concatenation.',
      whyWrong: ['Concatenation needs at least one String operand, like "" + \'A\' + \'B\'.', '', 'There is no space and no concatenation.', 'Adding chars is legal.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println((byte) 200);`,
      options: ['200', '127', '-56', 'Compilation error'], answer: 2,
      explanation: 'Only the lowest 8 bits are kept. 200 - 256 = -56.',
      whyWrong: ['A byte cannot hold 200.', 'Casting does not clamp to the max value for integer types.', '', 'An explicit cast is legal.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `double d = 10 / 4;
System.out.println(d);`,
      options: ['2.5', '2.0', '2', 'Compilation error'], answer: 1,
      explanation: '10 / 4 is integer division = 2. Only then is 2 widened to the double 2.0.',
      whyWrong: ['The division happens before widening. Use 10.0 / 4 or (double) 10 / 4 for 2.5.', '', 'd is a double, so it prints with .0.', 'Widening int → double is automatic.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens at runtime?',
      code: `Object o = "hello";
Integer i = (Integer) o;`,
      options: ['ClassCastException', 'i becomes 0', 'Compilation error', 'i becomes null'], answer: 0,
      explanation: 'The compiler allows the cast because an Object could be an Integer. At runtime the JVM sees the object is a String, not an Integer, and throws ClassCastException.',
      whyWrong: ['', 'A cast never converts a String into a number; use Integer.parseInt for that.', 'Casting Object to Integer is allowed at compile time.', 'A failed cast throws; it does not return null.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which code compiles without errors?',
      options: ['int x = 10; byte b = x;', 'final int x = 10; byte b = x;', 'long x = 10; int y = x;', 'float f = 10.5;'], answer: 1,
      explanation: 'A final variable initialised with a constant is a compile-time constant. If its value fits in a byte, the compiler allows the assignment without a cast.',
      whyWrong: ['x is not a constant, so int → byte needs a cast.', '', 'long → int is narrowing and needs a cast.', '10.5 is a double; float needs 10.5f or a cast.'],
    },
  ],
  keyDefinitions: [
    { term: 'Type casting', meaning: 'Converting a value from one type to another.' },
    { term: 'Widening (implicit)', meaning: 'Smaller → larger type; automatic and safe.' },
    { term: 'Narrowing (explicit)', meaning: 'Larger → smaller type; needs (type) and may lose data.' },
    { term: 'Numeric promotion', meaning: 'byte, short and char are promoted to int (or higher) in arithmetic.' },
    { term: 'Upcasting / Downcasting', meaning: 'Child → parent reference (automatic) / parent → child (explicit, runtime-checked).' },
    { term: 'ClassCastException', meaning: 'Runtime error when an object is cast to a type it is not.' },
  ],
  importantNotes: [
    'byte + byte, short + short, char + char → int.',
    'Compound operators (+=, -=, ++) hide a cast: b += 1 compiles, b = b + 1 does not.',
    'Double → int truncates toward zero; it never rounds.',
    'Integer narrowing keeps only the low bits: (byte) 130 = -126, (byte) 200 = -56.',
    'boolean cannot be cast to or from any number.',
    'Casting is not parsing: use Integer.parseInt("12") to turn a String into an int.',
  ],
  quickRevision: [
    'Widening: byte → short → int → long → float → double; char → int.',
    'Narrowing: (int) 9.99 = 9.',
    'char arithmetic: \'A\' + 1 = 66; (char) (\'A\' + 1) = B.',
    '10 / 4 = 2, 10 / 4.0 = 2.5.',
    'Downcast safely with instanceof; otherwise risk ClassCastException.',
  ],
}
