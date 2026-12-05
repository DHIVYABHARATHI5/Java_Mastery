import type { Lesson } from '../types'

export const dataTypes: Lesson = {
  slug: 'm1-data-types',
  readMinutes: 18,
  kidExplanation:
    'Imagine you have different containers in your kitchen: a tiny spoon, a cup, a bowl and a big bucket. You would not use a bucket to hold one drop of honey, and you cannot pour a bucket of water into a spoon. Java has different-sized containers for different kinds of data too. Small numbers go in small containers (byte), bigger numbers in bigger ones (int, long), numbers with a decimal point go in special ones (float, double), a single letter goes in a char, and a yes/no answer goes in a boolean.',
  simplerExplanation:
    'Think of choosing a bag for shopping. For one chocolate you take a small pouch (byte). For groceries you take a normal bag (int). For moving house you take a huge suitcase (long). For milk you need a bottle, not a bag — that is like a decimal number needing float or double. For a single alphabet card you use a card holder (char). And a light switch that is only ON or OFF is a boolean. The data type tells Java which bag to use and how big it is.',
  definition:
    'A data type specifies the kind of value a variable can hold, how much memory it takes and what operations are allowed on it. Java has 8 primitive data types: byte (1 byte), short (2), int (4), long (8), float (4), double (8), char (2) and boolean (true/false). Everything else (String, arrays, classes) is a non-primitive (reference) type. Java is statically and strongly typed: every variable\'s type is fixed at compile time.',
  why: [
    'Choosing the right type saves memory and avoids bugs like overflow (a number becoming negative when it gets too big).',
    'Interview favourite: "List the 8 primitive types with sizes and default values."',
    'Understanding float/double precision explains why 0.1 + 0.2 is not exactly 0.3 — and why money uses BigDecimal.',
    'Java\'s type sizes are the same on every platform (int is always 32-bit), which is part of platform independence.',
    'Strong typing lets the compiler catch mistakes like putting text into a number variable before the program runs.',
  ],
  realWorld: {
    title: 'Courier boxes of different sizes',
    text: 'A courier company has fixed box sizes: XS, S, M, L, XL. A ring goes in XS (byte), a phone in S (short), shoes in M (int), a TV in XL (long). If you try to force a TV into the S box, it does not fit — in Java, if a number is too big for its type, it "overflows" and wraps around to a wrong value. Fragile items like glass need a special padded box (float/double for decimals), and a single letter envelope is a char.',
  },
  internal: [
    'Integer types store whole numbers in two\'s complement form. With n bits, the range is -2^(n-1) to 2^(n-1) - 1. That is why byte is -128 to 127 (8 bits).',
    'byte: 8 bits, -128 to 127. short: 16 bits, -32,768 to 32,767. int: 32 bits, about ±2.1 billion (-2,147,483,648 to 2,147,483,647). long: 64 bits, about ±9.2 × 10^18.',
    'float (32-bit) and double (64-bit) follow the IEEE 754 standard. float gives about 6-7 significant decimal digits; double about 15-16. Many decimals (like 0.1) cannot be stored exactly in binary, causing tiny rounding errors.',
    'char is a 16-bit unsigned type holding a UTF-16 code unit: 0 to 65,535 (\\u0000 to \\uffff). That is why it can store letters from many languages, and why char can take part in arithmetic.',
    'boolean holds only true or false. Its size is not defined precisely by the Java spec (JVM-dependent); it cannot be converted to or from numbers.',
    'Default values (for fields and array elements): 0 for byte/short/int, 0L for long, 0.0f for float, 0.0 for double, \\u0000 for char, false for boolean.',
    'Integer overflow does not throw an error: Integer.MAX_VALUE + 1 silently wraps to Integer.MIN_VALUE. Integer division by zero throws ArithmeticException, but floating-point division by zero gives Infinity or NaN.',
  ],
  syntax: {
    code: `byte    b = 100;
short   s = 30000;
int     i = 2_000_000_000;
long    l = 9_000_000_000L;      // L suffix
float   f = 3.14f;               // f suffix
double  d = 3.14159265358979;
char    c = 'J';
boolean flag = true;`,
    note: 'Use int for whole numbers and double for decimals unless you have a reason to choose otherwise.',
  },
  example: {
    title: 'The 8 primitive types, overflow and precision',
    code: `public class DataTypesDemo {
    public static void main(String[] args) {
        byte b = 127;
        short s = 32767;
        int i = 2147483647;
        long l = 9223372036854775807L;
        float f = 3.14f;
        double d = 3.14159;
        char c = 'J';
        boolean ok = true;
        System.out.println("byte: " + b + ", short: " + s);
        System.out.println("int max: " + i + ", long max: " + l);
        System.out.println("float: " + f + ", double: " + d);
        System.out.println("char: " + c + ", boolean: " + ok);
        System.out.println("int max + 1 = " + (i + 1));
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2));
    }
}`,
    output: `byte: 127, short: 32767
int max: 2147483647, long max: 9223372036854775807
float: 3.14, double: 3.14159
char: J, boolean: true
int max + 1 = -2147483648
0.1 + 0.2 = 0.30000000000000004`,
    lineByLine: [
      { lines: '3-4', text: 'byte and short hold their maximum values: 127 and 32,767.' },
      { lines: '5', text: 'int holds its maximum value: 2,147,483,647 (Integer.MAX_VALUE).' },
      { lines: '6', text: 'long holds its maximum value. The L suffix is needed because the literal is bigger than int.' },
      { lines: '7-8', text: 'float needs the f suffix; double is the default for decimal literals.' },
      { lines: '9-10', text: "char holds one character in single quotes; boolean holds true or false." },
      { lines: '11-14', text: 'Print every value.' },
      { lines: '15', text: 'Overflow: adding 1 to the max int wraps around to the minimum int, -2,147,483,648. No error is thrown!' },
      { lines: '16', text: 'Precision: 0.1 and 0.2 cannot be stored exactly in binary, so the sum is 0.30000000000000004.' },
    ],
  },
  execution: [
    'main starts and 8 local variables are created in its stack frame, each with the exact size of its type.',
    'Lines 11-14 convert each value to text and print it.',
    'Line 15: i + 1 is computed as an int. 01111...1 (max) + 1 = 10000...0 in binary, which in two\'s complement is the most negative int.',
    'Line 16: 0.1 and 0.2 are stored as the nearest binary fractions. Their sum is slightly more than 0.3, and Java prints the shortest decimal that uniquely identifies that double.',
    'main ends and the program exits.',
  ],
  diagram: {
    title: 'The 8 primitive types',
    ascii: ` Type     Size    Range / values                     Default
 ───────  ──────  ─────────────────────────────────  ───────
 byte     1 byte  -128 to 127                        0
 short    2 byte  -32,768 to 32,767                  0
 int      4 byte  -2,147,483,648 to 2,147,483,647    0
 long     8 byte  about ±9.22 × 10^18                0L
 float    4 byte  ~6-7 significant digits            0.0f
 double   8 byte  ~15-16 significant digits          0.0
 char     2 byte  0 to 65,535 (\\u0000 to \\uffff)     \\u0000
 boolean  JVM-dep true / false                       false

 Overflow:  ... 2147483646 → 2147483647 → -2147483648 ...`,
  },
  mistakes: [
    { mistake: 'Using int for values that can exceed 2.1 billion (phone numbers, file sizes, milliseconds).', fix: 'Use long. Store phone numbers as String since you never do maths on them.' },
    { mistake: 'Using double or float for money: 0.1 + 0.2 != 0.3.', fix: 'Use BigDecimal (or store paise/cents in a long).' },
    { mistake: 'Writing long ms = 24 * 60 * 60 * 1000 * 1000; and expecting 86,400,000,000.', fix: 'The multiplication happens in int and overflows first. Make one operand long: 24L * 60 * 60 * 1000 * 1000.' },
    { mistake: 'Comparing doubles with ==.', fix: 'Compare with a tolerance: Math.abs(a - b) < 1e-9, or use BigDecimal.compareTo.' },
    { mistake: 'Expecting 10 / 4 to be 2.5.', fix: 'int / int is integer division (2). Make one operand double: 10 / 4.0 or 10.0 / 4.' },
    { mistake: 'Using 1 and 0 as boolean values like in C.', fix: 'Java booleans are only true or false; int cannot be used as a condition.' },
  ],
  realTimeUsage: [
    'int for counts, quantities, ages, page numbers and loop counters.',
    'long for database IDs, timestamps (System.currentTimeMillis()) and large counters.',
    'BigDecimal (not double) for prices, salaries and bank balances in fintech projects.',
    'boolean for flags like isActive, isVerified, isDeleted on entities.',
    'byte / byte[] for raw data: file contents, images, network packets, encryption.',
  ],
  interview: [
    {
      q: 'What are the primitive data types in Java? Give their sizes.',
      a: 'There are 8: byte (1 byte), short (2 bytes), int (4 bytes), long (8 bytes), float (4 bytes), double (8 bytes), char (2 bytes) and boolean (true/false; size is JVM-dependent). The sizes are fixed on every platform, which helps portability.',
      followUps: ['Why is char 2 bytes in Java but 1 byte in C?', 'What is the default value of each type?'],
    },
    {
      q: 'Why is 0.1 + 0.2 not equal to 0.3 in Java?',
      a: 'float and double store numbers in binary (IEEE 754). Fractions like 0.1 have no exact binary representation, just as 1/3 has none in decimal, so small rounding errors appear. The result is 0.30000000000000004. For exact decimal maths such as money, use BigDecimal.',
      followUps: ['How do you create a BigDecimal correctly — new BigDecimal(0.1) or BigDecimal.valueOf(0.1)?', 'How should you compare two doubles?'],
    },
    {
      q: 'What happens when an int exceeds its maximum value?',
      a: 'It overflows silently and wraps around: Integer.MAX_VALUE + 1 becomes Integer.MIN_VALUE. Java does not throw an exception. If you need detection, use Math.addExact (throws ArithmeticException) or a bigger type like long or BigInteger.',
      followUps: ['What does Math.addExact do?', 'Does dividing an int by zero throw an exception? What about a double?'],
    },
    {
      q: 'Why is the range of byte -128 to 127 and not -127 to 127?',
      a: 'Java uses two\'s complement for integers. With 8 bits there are 256 patterns. Zero takes one positive-side pattern, so there are 128 negative values (-1 to -128) and 128 non-negative values (0 to 127).',
      followUps: ['What is two\'s complement?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the size of int in Java?',
      options: ['2 bytes', '4 bytes', '8 bytes', 'Depends on the operating system'], answer: 1,
      explanation: 'int is always 32 bits (4 bytes) on every platform.',
      whyWrong: ['2 bytes is the size of short and char.', '', '8 bytes is the size of long and double.', 'Unlike C, Java sizes never depend on the OS.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default value of a boolean instance variable?',
      options: ['true', '0', 'null', 'false'], answer: 3,
      explanation: 'boolean fields default to false.',
      whyWrong: ['Defaults are always "zero-like"; for boolean that is false.', 'Java booleans are not numbers.', 'Primitives can never be null.', ''],
    },
    {
      difficulty: 'BASIC', question: 'How many primitive data types does Java have?',
      options: ['8', '6', '10', '4'], answer: 0,
      explanation: 'byte, short, int, long, float, double, char, boolean.',
      whyWrong: ['', 'Count again: 4 integer types, 2 floating types, char and boolean.', 'String and arrays are not primitives.', 'There are 4 integer types alone.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int x = Integer.MAX_VALUE;
x++;
System.out.println(x);`,
      options: ['2147483648', 'ArithmeticException', '-2147483648', '0'], answer: 2,
      explanation: 'Integer overflow wraps around silently to Integer.MIN_VALUE.',
      whyWrong: ['An int cannot hold 2147483648.', 'Overflow does not throw an exception in Java.', '', 'It wraps to the minimum value, not to zero.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(0.1 + 0.2 == 0.3);`,
      options: ['false', 'true', 'Compilation error', '0.3'], answer: 0,
      explanation: '0.1 + 0.2 is 0.30000000000000004 as a double, which is not exactly equal to 0.3.',
      whyWrong: ['', 'Binary floating point cannot represent these values exactly.', 'Comparing doubles with == is legal (just risky).', '== produces a boolean, not a number.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(10 / 4 + " " + 10 / 4.0);`,
      options: ['2.5 2.5', '2 2', '2.0 2.5', '2 2.5'], answer: 3,
      explanation: '10 / 4 is int division = 2. 10 / 4.0 involves a double, so the result is 2.5.',
      whyWrong: ['int / int never produces a decimal.', '4.0 is a double, so the second division is decimal.', 'The first result is an int, printed as 2.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println(1.0 / 0);`,
      options: ['ArithmeticException', 'Infinity', 'NaN', '0.0'], answer: 1,
      explanation: 'With a double, division by zero follows IEEE 754 and gives Infinity. Only integer division by zero (1 / 0) throws ArithmeticException.',
      whyWrong: ['That happens only for integer division by zero.', '', 'NaN comes from 0.0 / 0.', 'Dividing a positive number by zero is not zero.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `long micros = 24 * 60 * 60 * 1000 * 1000;
System.out.println(micros);`,
      options: ['86400000000', 'Compilation error', '500654080', 'ArithmeticException'], answer: 2,
      explanation: 'All operands are int, so the multiplication is done in int and overflows before being stored in the long. 86,400,000,000 wraps to 500,654,080. Fix: 24L * 60 * 60 * 1000 * 1000.',
      whyWrong: ['The long type of the variable does not change how the right side is calculated.', 'The code is legal.', '', 'Overflow never throws an exception.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which type should you use to store a bank account balance like 1050.75?',
      options: ['float', 'double', 'int', 'BigDecimal'], answer: 3,
      explanation: 'BigDecimal stores exact decimal values and lets you control rounding — the industry standard for money.',
      whyWrong: ['float has only ~7 digits of precision and rounding errors.', 'double still has binary rounding errors (0.1 + 0.2 problem).', 'int cannot store paise unless you store everything in the smallest unit.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the range of the byte data type?',
      options: ['0 to 255', '-128 to 127', '-127 to 127', '-256 to 255'], answer: 1,
      explanation: 'byte is a signed 8-bit two\'s complement type: -2^7 to 2^7 - 1.',
      whyWrong: ['Java bytes are signed (0-255 is an unsigned byte in other languages).', '', 'Two\'s complement gives one extra negative value: -128.', '8 bits can hold only 256 different values.'],
    },
  ],
  keyDefinitions: [
    { term: 'Data type', meaning: 'Defines what kind of value a variable holds, its size and allowed operations.' },
    { term: 'Primitive type', meaning: 'One of the 8 built-in value types: byte, short, int, long, float, double, char, boolean.' },
    { term: 'Overflow', meaning: 'When a value exceeds a type\'s range and wraps around to the other end.' },
    { term: 'IEEE 754', meaning: 'The standard used for float and double binary floating-point numbers.' },
    { term: 'Two\'s complement', meaning: 'The binary format used for signed integers in Java.' },
  ],
  importantNotes: [
    'Integer literals default to int; decimal literals default to double.',
    'Java has no unsigned integer types (char is the only unsigned one).',
    'Integer overflow is silent; use Math.addExact / multiplyExact to detect it.',
    'Never use float/double for money — use BigDecimal.',
    'Integer / 0 → ArithmeticException; double / 0 → Infinity (0.0 / 0 → NaN).',
  ],
  quickRevision: [
    'Sizes: byte 1, short 2, int 4, long 8, float 4, double 8, char 2 bytes.',
    'byte -128..127, short -32768..32767, int ≈ ±2.1 billion.',
    'Defaults: 0, 0L, 0.0f, 0.0, \\u0000, false.',
    'int / int = int (10 / 4 = 2).',
    'Integer.MAX_VALUE + 1 = Integer.MIN_VALUE.',
  ],
}
