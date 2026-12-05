import type { Lesson } from '../types'

export const operators: Lesson = {
  slug: 'm1-operators',
  readMinutes: 18,
  kidExplanation:
    'Operators are like the buttons on a calculator. The + button adds, the - button takes away, and the = button gives the answer. In Java, operators are small symbols like +, -, >, == and && that tell the computer to do something with numbers or with true/false values. For example, "5 > 3" is a question, and Java answers "true".',
  simplerExplanation:
    'Think of a kitchen. The ingredients (numbers, variables) are the things, and the tools (knife, mixer, weighing scale) are the operators. A knife cuts (/ divides), a mixer mixes (+ joins), and a weighing scale compares which is heavier (> compares). Another example: a traffic signal guard asks "Is the light green AND is the road clear?" — that "AND" is the && operator.',
  definition:
    'An operator is a symbol that performs an operation on one, two or three operands and produces a result. Java has arithmetic (+ - * / %), relational (== != > < >= <=), logical (&& || !), bitwise (& | ^ ~), shift (<< >> >>>), assignment (= += -= *= /= %= etc.), unary (++ -- + - !), ternary (?:) and the instanceof operator. When several operators appear in one expression, precedence and associativity decide the order of evaluation.',
  why: [
    'Every program calculates or compares something — totals, discounts, eligibility checks. Operators do all of that.',
    'Interviewers love tricky operator questions: i++ vs ++i, integer division, short-circuit && and the >> vs >>> difference.',
    'Short-circuit operators (&& and ||) prevent NullPointerException and other crashes when used correctly.',
    'Bitwise and shift operators are used in performance-sensitive code such as HashMap (hash spreading), flags and permissions.',
    'Knowing precedence avoids silent bugs where an expression is calculated in a different order than you expected.',
  ],
  realWorld: {
    title: 'A shopping bill',
    text: 'At a supermarket billing counter, the cashier multiplies price by quantity (*), adds all items (+), subtracts a discount (-), checks "is the total above 1000?" (>) to give free delivery, and checks "is the customer a member AND is the total above 500?" (&&) to give extra points. Every step is an operator. The final line "Pay: 950" is an assignment (=).',
  },
  internal: [
    'Arithmetic: + - * / %. With two ints, / does integer division and drops the decimal part (17 / 5 = 3). % gives the remainder (17 % 5 = 2). If either operand is double, the result is double (17 / 5.0 = 3.4).',
    'Numeric promotion: before arithmetic, byte, short and char are promoted to int. That is why "byte b = b1 + b2;" does not compile without a cast.',
    'Relational operators (== != > < >= <=) always return a boolean. For objects, == compares references (addresses), not contents — use equals() for Strings.',
    'Logical && and || are short-circuit: in "a && b", if a is false, b is never evaluated; in "a || b", if a is true, b is never evaluated. The non-short-circuit versions & and | always evaluate both sides.',
    'Bitwise & | ^ ~ work on each bit of an int/long. Shift: << shifts left (multiplies by 2 per step), >> is a signed right shift (keeps the sign bit), >>> is an unsigned right shift (fills with 0s, so negative numbers become large positive numbers).',
    'Pre-increment ++x adds 1 first and then uses the new value. Post-increment x++ uses the old value first and then adds 1.',
    'Compound assignment (+=, -=, *= ...) contains a hidden cast: "byte b = 10; b += 5;" compiles, but "b = b + 5;" does not.',
    'Ternary "condition ? valueIfTrue : valueIfFalse" is a short if-else that returns a value. instanceof checks whether an object is of a given type and returns false for null.',
    'Precedence (high to low, simplified): postfix x++ → unary ++x ! ~ → * / % → + - → << >> >>> → < > <= >= instanceof → == != → & → ^ → | → && → || → ?: → = += -=. Assignment and ternary are right-to-left; most others are left-to-right.',
  ],
  syntax: {
    code: `int sum      = a + b;            // arithmetic
boolean big  = a > b;            // relational
boolean ok   = a > 0 && b > 0;   // logical (short-circuit)
int bits     = a & b;            // bitwise AND
int half     = a >> 1;           // signed right shift
a += 5;                          // compound assignment (a = a + 5)
int next     = ++a;              // pre-increment
String label = (a > 10) ? "Big" : "Small";   // ternary
boolean isStr = obj instanceof String;      // type check`,
    note: 'Use brackets () whenever the order is not obvious. Readable code is better than clever code.',
  },
  example: {
    title: 'Operators in action',
    code: `public class OperatorsDemo {
    public static void main(String[] args) {
        int a = 17, b = 5;
        System.out.println("a + b = " + (a + b));
        System.out.println("a / b = " + (a / b));
        System.out.println("a % b = " + (a % b));
        System.out.println("a > b is " + (a > b));

        int x = 5;
        int y = x++ + ++x;
        System.out.println("x = " + x + ", y = " + y);

        System.out.println("a & b = " + (a & b));
        System.out.println("-16 >> 2 = " + (-16 >> 2));
        System.out.println("-16 >>> 28 = " + (-16 >>> 28));

        int marks = 72;
        String result = (marks >= 40) ? "Pass" : "Fail";
        System.out.println("Result: " + result);

        String s = null;
        if (s != null && s.length() > 0) {
            System.out.println("Not empty");
        } else {
            System.out.println("Safe: && skipped s.length()");
        }
    }
}`,
    output: `a + b = 22
a / b = 3
a % b = 2
a > b is true
x = 7, y = 12
a & b = 1
-16 >> 2 = -4
-16 >>> 28 = 15
Result: Pass
Safe: && skipped s.length()`,
    lineByLine: [
      { lines: '3', text: 'Declares two int variables in one statement: a = 17 and b = 5.' },
      { lines: '4', text: 'The brackets (a + b) make Java add first (22) and then join the result to the text. Without them you would get "a + b = 175".' },
      { lines: '5', text: 'Both values are int, so / does integer division: 17 / 5 = 3 (the .4 is thrown away, not rounded).' },
      { lines: '6', text: '% gives the remainder: 17 = 5 × 3 + 2, so the answer is 2.' },
      { lines: '7', text: 'A relational operator returns a boolean: 17 > 5 is true.' },
      { lines: '9-10', text: 'x++ gives the old value 5 and then x becomes 6. ++x makes x 7 first and gives 7. So y = 5 + 7 = 12 and x ends at 7.' },
      { lines: '11', text: 'Prints the final values of x and y.' },
      { lines: '13', text: 'Bitwise AND: 17 = 10001, 5 = 00101. Only the last bit is 1 in both, so the result is 00001 = 1.' },
      { lines: '14', text: 'Signed right shift keeps the sign: -16 / 2 / 2 = -4.' },
      { lines: '15', text: 'Unsigned right shift fills with zeros. -16 is 0xFFFFFFF0; shifting 28 places leaves 0xF = 15, a positive number.' },
      { lines: '17-19', text: 'The ternary operator picks "Pass" because 72 >= 40 is true. It is a one-line if-else that returns a value.' },
      { lines: '21-26', text: 's is null. Because s != null is false, && does not evaluate s.length() at all — so no NullPointerException. The else branch runs.' },
    ],
  },
  execution: [
    'The JVM calls main. a = 17 and b = 5 are stored on the stack.',
    'Lines 4-7: each expression inside brackets is evaluated first, then converted to text and concatenated with the label, then printed.',
    'Line 10: Java evaluates left to right. x++ returns 5 (x becomes 6), then ++x makes x 7 and returns 7. 5 + 7 = 12 is stored in y.',
    'Lines 13-15: the CPU works on the 32-bit binary form of the ints for &, >> and >>>.',
    'Line 18: the condition marks >= 40 is true, so the ternary returns "Pass".',
    'Line 22: s != null is false. && short-circuits and jumps straight to the else block on line 25.',
    'main ends and the program exits.',
  ],
  diagram: {
    title: 'Operator precedence ladder (top = evaluated first)',
    ascii: `  HIGH  ┌──────────────────────────────────────────┐
        │ x++  x--              (postfix)          │
        │ ++x  --x  +  -  !  ~  (unary)            │
        │ *  /  %               (multiplicative)   │
        │ +  -                  (additive)         │
        │ <<  >>  >>>           (shift)            │
        │ <  >  <=  >=  instanceof                 │
        │ ==  !=                (equality)         │
        │ &   then  ^  then  |  (bitwise)          │
        │ &&                    (logical AND)      │
        │ ||                    (logical OR)       │
        │ ?:                    (ternary)          │
  LOW   │ =  +=  -=  *=  /=  %= (assignment)       │
        └──────────────────────────────────────────┘
   Example: 2 + 3 * 4  →  2 + 12  →  14   (* before +)`,
  },
  mistakes: [
    { mistake: 'Expecting 7 / 2 to be 3.5.', fix: 'int / int is integer division (3). Make one operand a double: 7 / 2.0 or (double) 7 / 2.' },
    { mistake: 'Using = instead of == in a condition, e.g. if (x = 5).', fix: '= assigns, == compares. In Java, if (x = 5) with an int is a compile error, which helps you catch it.' },
    { mistake: 'Comparing Strings with ==.', fix: '== checks if both references point to the same object. Use s1.equals(s2) to compare text.' },
    { mistake: 'Writing "Sum: " + a + b and expecting the sum.', fix: 'Once a String appears, + becomes concatenation left to right. Use "Sum: " + (a + b).' },
    { mistake: 'Using & or | when you meant && or ||, causing a NullPointerException or ArithmeticException.', fix: '& and | evaluate both sides. Use && and || for conditions so the right side is skipped when not needed.' },
    { mistake: 'Writing x = x++ and expecting x to increase.', fix: 'x++ returns the old value, which is then assigned back, so x does not change. Just write x++ on its own.' },
  ],
  realTimeUsage: [
    'E-commerce: price * quantity, discount percentages with % and totals with +=.',
    'Validation: if (user != null && user.isActive()) — short-circuit && avoids NullPointerException.',
    'Pagination: page number from offset / pageSize, and odd/even rows with index % 2.',
    'HashMap internals use (h ^ (h >>> 16)) and (n - 1) & hash to pick a bucket quickly.',
    'Permissions and feature flags stored as bits: READ = 1, WRITE = 2, EXEC = 4, checked with (perm & WRITE) != 0.',
  ],
  interview: [
    {
      q: 'What is the difference between i++ and ++i?',
      a: 'Both increase i by 1. i++ (post-increment) returns the old value and then increments. ++i (pre-increment) increments first and returns the new value. On its own line (i++; or ++i;) there is no difference. Inside an expression there is: if i = 5, then int a = i++ gives a = 5, while int b = ++i gives b = 7 (i was already 6).',
      followUps: ['What does i = i++ do?', 'Is i++ thread-safe? (No — it is read, add, write; use AtomicInteger.)'],
    },
    {
      q: 'What is the difference between & and &&?',
      a: '&& is the logical short-circuit AND: if the left side is false, the right side is not evaluated. & evaluates both sides always. & is also the bitwise AND for integers (5 & 3 = 1). In conditions, prefer && — for example "obj != null && obj.isValid()" is safe, but with & it throws NullPointerException when obj is null.',
      followUps: ['What is the difference between | and ||?', 'When would you deliberately use & in a condition?'],
    },
    {
      q: 'What is the difference between >> and >>>?',
      a: '>> is the signed right shift: it fills the left side with the sign bit, so negative numbers stay negative (-16 >> 2 = -4). >>> is the unsigned right shift: it always fills with 0, so a negative number becomes a large positive number (-16 >>> 28 = 15). There is no <<< operator because left shift always fills with 0 on the right.',
      followUps: ['Why does HashMap use h ^ (h >>> 16)?', 'What does x << 3 do mathematically?'],
    },
    {
      q: 'Why does "byte b = 10; b = b + 5;" fail but "b += 5;" compile?',
      a: 'In b + 5, b is promoted to int, so the result is int and cannot be stored in a byte without a cast. Compound assignment operators include an automatic cast: b += 5 is treated as b = (byte)(b + 5). This can silently overflow, e.g. byte b = 127; b += 1; gives -128.',
      followUps: ['What is numeric promotion?', 'What is the result of (byte) 130?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println(10 / 4);`,
      options: ['2.5', '2', '3', '2.0'], answer: 1,
      explanation: 'Both operands are int, so Java performs integer division and drops the decimal part: 10 / 4 = 2.',
      whyWrong: ['You get 2.5 only if one operand is a double, e.g. 10 / 4.0.', '', 'Integer division truncates; it never rounds up.', 'The result is an int, so there is no ".0".'],
    },
    {
      difficulty: 'BASIC', question: 'Which operator gives the remainder of a division?',
      options: ['/', '\\', '//', '%'], answer: 3,
      explanation: 'The modulus operator % returns the remainder, e.g. 17 % 5 = 2.',
      whyWrong: ['/ gives the quotient, not the remainder.', 'Backslash is not an operator in Java; it is used for escape sequences.', '// starts a comment in Java.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which operator checks whether two int values are equal?',
      options: ['==', '=', 'equals', '!='], answer: 0,
      explanation: '== is the equality operator. For primitives like int it compares the values.',
      whyWrong: ['', '= is the assignment operator; it stores a value.', 'equals() is a method for comparing objects, not an operator, and cannot be called on an int.', '!= checks for "not equal".'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int i = 5;
i = i++ + ++i;
System.out.println(i);`,
      options: ['11', '10', '12', '13'], answer: 2,
      explanation: 'i++ returns 5 (i becomes 6), then ++i makes i 7 and returns 7. 5 + 7 = 12 is assigned to i.',
      whyWrong: ['That would need 5 + 6, but ++i increments again before returning.', 'That would be 5 + 5, ignoring both increments.', '', 'The final assignment overwrites i, so no extra increment is applied.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code runs?',
      code: `int x = 0;
boolean r = (x != 0) & (10 / x > 1);
System.out.println(r);`,
      options: ['Prints false', 'Prints true', 'Compilation error', 'Throws ArithmeticException'], answer: 3,
      explanation: 'The single & is not short-circuit, so 10 / x is evaluated even though the left side is false. Integer division by zero throws ArithmeticException: / by zero.',
      whyWrong: ['It would print false only with &&, which skips the right side.', 'The left side is false, so true is impossible anyway.', '& on two booleans is valid Java.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int a = 10, b = 20;
System.out.println(a > b ? "A" : a == b ? "EQ" : "B");`,
      options: ['A', 'B', 'EQ', 'Compilation error'], answer: 1,
      explanation: 'The ternary is right-associative: a > b ? "A" : (a == b ? "EQ" : "B"). 10 > 20 is false, 10 == 20 is false, so "B".',
      whyWrong: ['"A" needs a > b to be true.', '', '"EQ" needs a == b to be true.', 'Nested ternaries are legal Java.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println(-8 >> 1);
System.out.println(-8 >>> 28);`,
      options: ['-4 and 15', '-4 and -1', '4 and 15', '-4 and 268435455'], answer: 0,
      explanation: '>> keeps the sign: -8 >> 1 = -4. -8 is 0xFFFFFFF8; >>> 28 fills with zeros and leaves 0xF = 15.',
      whyWrong: ['', '-1 would be the result of -8 >> 28 (signed shift), not >>>.', 'The signed shift keeps the result negative.', '268435455 is 0x0FFFFFFF, which is -8 >>> 4, not >>> 28.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line compiles without error? (b is a byte variable)',
      options: ['b = b + 1;', 'b = b * 2;', 'b += 1;', 'b = -b;'], answer: 2,
      explanation: 'Compound assignment includes an implicit cast: b += 1 means b = (byte)(b + 1). All the others produce an int that cannot be stored in a byte without a cast.',
      whyWrong: ['b + 1 is promoted to int; assigning int to byte needs a cast.', 'b * 2 is also int.', '', 'Unary minus also promotes byte to int.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `System.out.println(2 + 3 * 4 % 5);`,
      options: ['0', '2', '14', '4'], answer: 3,
      explanation: '* and % have the same precedence (higher than +) and run left to right: 3 * 4 = 12, 12 % 5 = 2, then 2 + 2 = 4.',
      whyWrong: ['0 would need (2 + 3) * 4 % 5 = 20 % 5, but + does not run before * and %.', '2 is only the value of 12 % 5; the + 2 is still pending.', '14 ignores the % 5.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `String s = null;
System.out.println(s instanceof String);`,
      options: ['true', 'false', 'Throws NullPointerException', 'Compilation error'], answer: 1,
      explanation: 'instanceof always returns false for null. It never throws NullPointerException, which is why it is safe to use before a cast.',
      whyWrong: ['The declared type is String, but instanceof checks the actual object, and there is none.', '', 'instanceof is null-safe by design.', 'The code is valid Java.'],
    },
  ],
  keyDefinitions: [
    { term: 'Operand', meaning: 'The value an operator works on. In a + b, a and b are operands.' },
    { term: 'Short-circuit', meaning: '&& and || stop evaluating as soon as the result is known.' },
    { term: 'Precedence', meaning: 'Which operator is applied first when several appear in one expression.' },
    { term: 'Associativity', meaning: 'The direction (left-to-right or right-to-left) used when operators have the same precedence.' },
    { term: 'Unsigned shift (>>>)', meaning: 'Right shift that fills with zeros regardless of sign.' },
    { term: 'Ternary operator', meaning: 'condition ? a : b — the only operator with three operands.' },
  ],
  importantNotes: [
    'int / int is always an int. Cast to double if you need decimals.',
    'Integer division by zero throws ArithmeticException, but 10.0 / 0 gives Infinity.',
    'Use && and || in conditions; & and | do not short-circuit.',
    'Compound assignment (+= etc.) hides a cast and can overflow silently.',
    'instanceof returns false for null.',
    'When in doubt, add brackets.',
  ],
  quickRevision: [
    'Arithmetic + - * / %, relational == != < > <= >=, logical && || !.',
    'Bitwise & | ^ ~, shift << >> >>>.',
    'x++ uses then adds; ++x adds then uses.',
    'Ternary: cond ? a : b. instanceof: type check, false for null.',
    'Precedence: unary > * / % > + - > shift > relational > equality > bitwise > && > || > ?: > =.',
  ],
}
