import type { Lesson } from '../types'

export const keywordsIdentifiersLiterals: Lesson = {
  slug: 'm1-keywords-identifiers-literals',
  readMinutes: 14,
  kidExplanation:
    'Imagine a classroom. Some words belong only to the teacher, like "Attendance!" or "Silence!" — students cannot use them as their names. In Java those special teacher words are called keywords (like class, int, if). Every student has their own name, like "Riya" or "Arjun" — in Java, the names you give to things are called identifiers. And the actual things you write on the board, like the number 5 or the word "Hello", are called literals.',
  simplerExplanation:
    'Think of a form you fill at a bank. The printed labels on the form ("Name:", "Amount:") are fixed — you cannot change them. Those are like keywords. The box where you write a name for your account nickname is like an identifier — you choose it. The actual values you write in the boxes, like 5000 or "Savings", are literals. Keywords = fixed words, identifiers = names you choose, literals = the actual values.',
  definition:
    'Keywords are reserved words that have a predefined meaning for the Java compiler (for example class, public, static, int, if, return). They cannot be used as names. Identifiers are the names programmers give to classes, methods, variables, packages and so on. Literals are fixed values written directly in the source code, such as 100, 3.14, \'A\', "Hello", true and null.',
  why: [
    'Every line of Java you write uses all three — you cannot read or write code without recognising them.',
    'Most beginner compile errors ("<identifier> expected", "not a statement") come from using a keyword as a name or breaking identifier rules.',
    'Interviewers love quick questions like "Is main a keyword?" or "Is null a keyword?" to check your basics.',
    'Knowing literal formats (binary 0b, octal 0, hex 0x, L for long, f for float) avoids silent bugs, such as 010 being 8 and not 10.',
    'Good identifiers (meaningful names) make code readable for your team — a key skill in real projects and code reviews.',
  ],
  realWorld: {
    title: 'A railway reservation form',
    text: 'The column headings printed on the form ("PNR", "Coach", "Berth") are fixed by the railways — those are keywords. The passenger name you write is chosen by you — that is an identifier. The actual entries like "S4", 23 or "Lower" are the literal values. You cannot rename the column "PNR" to "Ticket" — just like you cannot rename the keyword class.',
  },
  internal: [
    'The compiler first breaks your source code into small pieces called tokens. There are five kinds of tokens: keywords, identifiers, literals, operators and separators (like ; , { }).',
    'When the compiler reads a word, it checks it against the list of reserved keywords. If it matches, it is treated as a keyword; otherwise, it is treated as an identifier.',
    'Java has around 50 reserved keywords (like class, int, static, if, for, return, new, this, try). goto and const are reserved but not used.',
    'true, false and null look like keywords but are technically literals. var (Java 10), record, yield, sealed and permits are "contextual" words — they have special meaning only in certain places, so you can still use var as a variable name.',
    'Identifier rules: can contain letters, digits, _ and $; must not start with a digit; cannot be a keyword or true/false/null; are case-sensitive (total and Total are different); have no length limit.',
    'Literals are stored in the .class file as constants. Integer literals are int by default, decimal literals are double by default. Suffix L makes a long, f makes a float.',
  ],
  syntax: {
    code: `// keyword  identifier   literal
   int        age      =   25;
   double     price    =   99.5;
   char       grade    =   'A';
   boolean    active   =   true;
   String     city     =   "Chennai";   // String is a class, not a keyword
   long       views    =   9_000_000_000L;
   int        mask     =   0xFF;        // hex literal`,
    note: 'Integer literals can be written in decimal (25), binary (0b11001), octal (031) or hexadecimal (0x19). Underscores (Java 7+) can separate digits for readability.',
  },
  example: {
    title: 'All literal types in one program',
    code: `public class LiteralsDemo {
    public static void main(String[] args) {
        int decimal = 100;
        int binary = 0b1010;
        int octal = 017;
        int hex = 0x1F;
        long big = 9_000_000_000L;
        double price = 99.5;
        float rate = 4.5f;
        char grade = 'A';
        boolean passed = true;
        String name = "Ravi";
        System.out.println(decimal + " " + binary + " " + octal + " " + hex);
        System.out.println(big);
        System.out.println(price + " " + rate);
        System.out.println(grade + " " + passed + " " + name);
    }
}`,
    output: `100 10 15 31
9000000000
99.5 4.5
A true Ravi`,
    lineByLine: [
      { lines: '1', text: '"public" and "class" are keywords. "LiteralsDemo" is an identifier (the class name) that we chose.' },
      { lines: '2', text: 'public, static and void are keywords. main and args are identifiers. String is a class name, not a keyword.' },
      { lines: '3', text: '100 is a decimal integer literal.' },
      { lines: '4', text: '0b1010 is a binary literal (prefix 0b). 1010 in binary = 8 + 2 = 10.' },
      { lines: '5', text: '017 is an octal literal (prefix 0). 1×8 + 7 = 15. A leading zero changes the meaning!' },
      { lines: '6', text: '0x1F is a hexadecimal literal (prefix 0x). 1×16 + 15 = 31.' },
      { lines: '7', text: 'The value is bigger than the int range, so it needs the L suffix. Underscores make it readable and are ignored by the compiler.' },
      { lines: '8-9', text: '99.5 is a double literal (default for decimals). 4.5f needs the f suffix to be a float.' },
      { lines: '10-12', text: "'A' is a char literal (single quotes), true is a boolean literal, and \"Ravi\" is a String literal (double quotes)." },
      { lines: '13-16', text: 'println always prints numbers in decimal, no matter how they were written in the source code.' },
    ],
  },
  execution: [
    'javac reads LiteralsDemo.java and splits it into tokens: keywords (public, class, int...), identifiers (LiteralsDemo, decimal, binary...), literals (100, 0b1010...), operators (=, +) and separators (; { }).',
    'It checks every identifier follows the rules and is not a keyword.',
    'It converts every literal into its actual value: 0b1010 → 10, 017 → 15, 0x1F → 31. The .class file stores only these values.',
    'At runtime, main runs and each variable gets its value.',
    'Line 13 joins the numbers with spaces and prints "100 10 15 31".',
    'Lines 14-16 print the long, the double/float pair and the char/boolean/String values.',
  ],
  diagram: {
    title: 'How the compiler sees one line',
    ascii: `   int     marks    =    95    ;
    │        │       │     │     │
    ▼        ▼       ▼     ▼     ▼
 keyword identifier operator literal separator

 Integer literal forms (all = 10):
   decimal 10   binary 0b1010   octal 012   hex 0xA`,
  },
  mistakes: [
    { mistake: 'Using a keyword as a variable name, e.g. int class = 5; or int new = 3;', fix: 'Choose a different name like className or newCount. Keywords are reserved.' },
    { mistake: 'Starting an identifier with a digit, e.g. int 2ndPlace = 2;', fix: 'Identifiers cannot start with a digit. Use secondPlace or place2.' },
    { mistake: 'Writing int x = 010; expecting 10.', fix: 'A leading 0 means octal, so 010 is 8. Remove the leading zero.' },
    { mistake: 'Writing float f = 3.14; or long l = 9000000000;', fix: 'Decimal literals are double by default — use 3.14f. Integer literals are int by default — use 9000000000L.' },
    { mistake: 'Using lowercase l for long, e.g. 100l.', fix: 'It is legal but looks like the digit 1. Always use capital L: 100L.' },
    { mistake: 'Writing "A" when a char is needed: char c = "A";', fix: "Characters use single quotes ('A'); strings use double quotes (\"A\")." },
  ],
  realTimeUsage: [
    'Naming conventions in every company codebase: classes in PascalCase (OrderService), variables and methods in camelCase (totalAmount), constants in UPPER_SNAKE_CASE (MAX_RETRY).',
    'Hex literals for colors, bit masks and flags (0xFF0000 for red, permissions masks).',
    'Underscore literals for big readable numbers in config: 1_000_000 or timeouts like 30_000 ms.',
    'Long literals with L for timestamps and IDs, e.g. long epochMillis = 1_700_000_000_000L;',
    'Code review tools (SonarQube, Checkstyle) flag bad identifiers and lowercase l in long literals.',
  ],
  interview: [
    {
      q: 'What is the difference between a keyword, an identifier and a literal?',
      a: 'A keyword is a reserved word with a fixed meaning for the compiler (class, int, if). An identifier is a name chosen by the programmer for a class, method or variable (Student, getMarks, age). A literal is a fixed value written directly in code (25, 3.14, \'A\', "hi", true, null).',
      followUps: ['Is String a keyword?', 'Is main a keyword?'],
    },
    {
      q: 'Are true, false and null keywords?',
      a: 'No. They are literals — true and false are boolean literals and null is the null literal. But you still cannot use them as identifiers because they are reserved.',
      followUps: ['What is the type of null?', 'Can you assign null to a primitive?'],
    },
    {
      q: 'What are the rules for a valid identifier in Java?',
      a: 'It can contain letters, digits, underscore (_) and dollar ($). It cannot start with a digit. It cannot be a keyword or true/false/null. It is case-sensitive and has no length limit. Since Java 9, a single underscore "_" alone is not a valid identifier.',
      followUps: ['Is $ alone a valid identifier?', 'What naming conventions does Java follow?'],
    },
    {
      q: 'Are goto and const keywords in Java?',
      a: 'Yes, they are reserved keywords, but Java does not use them. They were reserved so that C/C++ programmers get a clear error instead of confusing behaviour. Labeled break/continue replace goto, and final replaces const.',
      followUps: ['What is a labeled break?', 'Is var a keyword?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of the following is NOT a Java keyword?',
      options: ['static', 'class', 'main', 'void'], answer: 2,
      explanation: 'main is just the name (identifier) of a method that the JVM looks for. It is not reserved.',
      whyWrong: ['static is a keyword.', 'class is a keyword.', '', 'void is a keyword.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is a valid identifier?',
      options: ['2total', 'my-name', 'int', '_total$'], answer: 3,
      explanation: 'Identifiers may contain letters, digits, _ and $, and must not start with a digit. _total$ follows all rules.',
      whyWrong: ['It starts with a digit.', 'The hyphen (-) is not allowed; it is the minus operator.', 'int is a keyword.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the default type of the literal 10.5 in Java?',
      options: ['double', 'float', 'long', 'int'], answer: 0,
      explanation: 'Any decimal literal without a suffix is a double. Add f (10.5f) to make it a float.',
      whyWrong: ['', 'float needs the f suffix.', 'long is an integer type; it cannot hold 10.5.', 'int cannot hold decimals.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int x = 010;
System.out.println(x);`,
      options: ['10', '8', '2', 'Compilation error'], answer: 1,
      explanation: 'A leading 0 makes it an octal literal. Octal 10 = 1×8 + 0 = 8.',
      whyWrong: ['The leading zero changes the number base to octal.', '', '2 would be binary 0b10.', 'Octal literals are legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this line?',
      code: `float f = 3.14;`,
      options: ['f stores 3.14', 'f stores 3.0', 'Compilation error: possible lossy conversion from double to float', 'Runtime exception'], answer: 2,
      explanation: '3.14 is a double literal. Assigning a double to a float may lose precision, so the compiler refuses. Use 3.14f.',
      whyWrong: ['It never compiles, so nothing is stored.', 'Java does not silently truncate here.', '', 'The problem is detected at compile time, not runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(0x10 + 0b10);`,
      options: ['18', '1010', '12', 'Compilation error'], answer: 0,
      explanation: '0x10 is hex 16 and 0b10 is binary 2. Both are int, so 16 + 2 = 18.',
      whyWrong: ['', 'These are numbers, not strings — they are added, not joined.', '12 would mean reading both as decimal digits wrongly.', 'Hex and binary literals are legal (binary since Java 7).'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int $ = 5;
int $_ = 6;
System.out.println($ + $_);`,
      options: ['Compilation error: $ is not allowed', '56', '11', 'Compilation error: $_ is reserved'], answer: 2,
      explanation: '$ and $_ are both valid identifiers ($ and _ are allowed characters). 5 + 6 = 11. (Legal, but $ is meant for generated code — avoid it in real projects.)',
      whyWrong: ['$ is an allowed identifier character, even alone.', 'Both are ints, so + adds them.', '', '$_ is not reserved.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you compile this line?',
      code: `long population = 2147483648;`,
      options: ['It compiles fine because the variable is long', 'It compiles and stores a negative number', 'Runtime ArithmeticException', 'Compilation error: integer number too large'], answer: 3,
      explanation: 'The literal itself is an int literal, and 2147483648 is one more than Integer.MAX_VALUE. The compiler rejects the literal before even looking at the variable type. Write 2147483648L.',
      whyWrong: ['The literal is checked as an int first, regardless of the target type.', 'The compiler does not wrap literals; it reports an error.', 'Literal errors are compile-time errors.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about goto and const is correct?',
      options: ['They are not reserved; you can use them as variable names', 'They are reserved keywords but are not used by Java', 'goto works like in C, const works like final', 'They were added in Java 8'], answer: 1,
      explanation: 'Both are reserved so they cannot be identifiers, but they have no function in Java.',
      whyWrong: ['int goto = 1; fails to compile because goto is reserved.', '', 'Neither has any behaviour in Java.', 'They have been reserved since Java 1.0.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which line compiles successfully (Java 11+)?',
      options: ['int var = 10;', 'int class = 10;', 'int true = 10;', 'int goto = 10;'], answer: 0,
      explanation: 'var is a reserved type name, not a keyword. It has special meaning only as a local variable type, so it can still be used as a variable name.',
      whyWrong: ['', 'class is a keyword.', 'true is a reserved literal.', 'goto is a reserved (unused) keyword.'],
    },
  ],
  keyDefinitions: [
    { term: 'Keyword', meaning: 'A reserved word with a fixed meaning for the compiler (class, int, if, return).' },
    { term: 'Identifier', meaning: 'A name you give to a class, method, variable or package.' },
    { term: 'Literal', meaning: 'A fixed value written directly in code: 10, 2.5, \'A\', "Hi", true, null.' },
    { term: 'Token', meaning: 'The smallest unit the compiler reads: keyword, identifier, literal, operator or separator.' },
    { term: 'Contextual keyword', meaning: 'A word like var, record or yield that is special only in certain places.' },
  ],
  importantNotes: [
    'All Java keywords are lowercase. String, System and Integer are class names, not keywords.',
    'true, false and null are literals, not keywords — but they are still reserved.',
    'Integer literals are int by default; decimal literals are double by default.',
    'Leading 0 = octal, 0x = hex, 0b = binary. 010 is 8!',
    'Since Java 9, "_" alone is not a valid identifier.',
  ],
  quickRevision: [
    'Keywords: reserved, lowercase, ~50 of them; goto and const are reserved but unused.',
    'Identifier rules: letters, digits, _, $; no digit at start; no keywords; case-sensitive.',
    'Literal suffixes: L for long, f for float, d (optional) for double.',
    'char uses single quotes, String uses double quotes.',
    'Conventions: PascalCase classes, camelCase variables/methods, UPPER_SNAKE_CASE constants.',
  ],
}
