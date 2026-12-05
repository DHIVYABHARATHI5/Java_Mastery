import type { Lesson } from '../types'

export const string: Lesson = {
  slug: 'm3-string',
  javaVersion: '17+',
  readMinutes: 20,
  kidExplanation:
    'Think of a bead necklace with letters on it: J-A-V-A. The beads sit in a fixed order, one after another, and together they spell a word. In Java, that necklace is called a String. It is just a row of characters. If you want a different word, you do not pull beads off the old necklace. You make a brand-new necklace and keep the old one as it was.',
  simplerExplanation:
    'A String is any text inside double quotes, like "Hello" or "Asha". That is all. Second example: think of a name tag at a party. The tag says "Ravi". You can read it, count its letters, or write a new tag that says "RAVI". The old tag still says "Ravi". Java Strings work like those name tags: you read them, and when you need something different you get a new one.',
  definition:
    'A String in Java is an object of the class java.lang.String that represents a sequence of characters. It is not a primitive type, but Java gives it special support: you can create one with a literal ("text"), join Strings with the + operator, and you never need to import it. The String class is declared final (it cannot be subclassed) and its objects are immutable (their content never changes after creation).',
  why: [
    'Almost every program works with text: names, emails, passwords, JSON, URLs, log messages, SQL. String is the type for all of it.',
    'Java gives String special syntax (literals and +) because text is so common, which makes code short and readable.',
    'String has dozens of ready-made methods (length, toUpperCase, substring, split...) so you do not have to work with raw char arrays.',
    'Knowing how Strings are created and compared (== vs equals) avoids some of the most common bugs, and it is one of the most asked topics in Java interviews.',
  ],
  realWorld: {
    title: 'A login form',
    text: 'When you type your username "priya.k" and click Login, the browser sends that text to the server. In a Spring Boot backend it arrives as a String. The code checks it with username.equals(dbUser.getUsername()), trims spaces, maybe lowercases it, and builds a message like "Welcome, " + name. Every one of those steps is String work.',
  },
  internal: [
    'String lives in the java.lang package, which every Java file imports automatically. That is why you can write String without an import.',
    'A String object holds its characters in a private final array. Since Java 9 (JEP 254, "Compact Strings") that array is a byte[] plus a coder flag: text that fits in Latin-1 uses 1 byte per character, otherwise UTF-16 (2 bytes per char) is used. Before Java 9 it was a char[].',
    'A literal such as "Java" is stored in the class file. When the code runs, the JVM makes sure there is exactly one String object for that literal in the String pool, so every "Java" literal in the program refers to the same object (the next lesson covers the pool in depth).',
    'new String("Java") always creates a new, separate object on the heap, even if an equal String already exists.',
    'The + operator on Strings is compiled to concatenation code. Since Java 9 javac emits an invokedynamic call to StringConcatFactory; earlier versions generated StringBuilder.append(...) calls. Either way the result is a new String.',
    '== on two references compares the addresses (are they the very same object?). equals() is overridden in String to compare the characters one by one.',
    'The class is declared "public final class String", so nobody can extend it and change how it behaves. This protects its immutability.',
  ],
  syntax: {
    code: `// 1. Literal (preferred)
String city = "Chennai";

// 2. Using new (creates a separate object every time)
String copy = new String("Chennai");

// 3. From a char array
char[] letters = {'J', 'a', 'v', 'a'};
String word = new String(letters);

// Concatenation
String msg = "Hello, " + city + "!";

// Comparing content
boolean same = city.equals(copy);           // true
boolean sameIgnoreCase = city.equalsIgnoreCase("CHENNAI");`,
    note: 'Use literals by default. Use equals() to compare content. Use == only when you really mean "is it the same object?".',
  },
  example: {
    title: 'Creating, joining and comparing Strings',
    code: `public class StringBasics {
    public static void main(String[] args) {
        String a = "Java";
        String b = "Java";
        String c = new String("Java");

        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));

        String full = a + " " + 21;
        System.out.println(full);
        System.out.println(1 + 2 + "3" + 4 + 5);

        System.out.println("Length: " + full.length());
        System.out.println(full.toUpperCase());
        System.out.println(a);

        String nothing = null;
        System.out.println("Java".equals(nothing));
        System.out.println("Hi " + nothing);
    }
}`,
    output: `true
false
true
Java 21
3345
Length: 7
JAVA 21
Java
false
Hi null`,
    lineByLine: [
      { lines: '3-4', text: 'Two literals with the same text. Both variables refer to the same String object in the pool.' },
      { lines: '5', text: 'new String("Java") forces a brand-new object on the heap with the same characters.' },
      { lines: '7', text: 'a == b is true: both references point to the same pooled object. The JLS guarantees this for identical literals.' },
      { lines: '8', text: 'a == c is false: c is a different object, even though the text is the same.' },
      { lines: '9', text: 'equals() compares characters, so it is true. This is the correct way to compare text.' },
      { lines: '11-12', text: 'The + operator joins a String with another String and an int. The int 21 is converted to "21". The result is a new String "Java 21".' },
      { lines: '13', text: '+ works left to right. 1 + 2 is integer addition (3). Then 3 + "3" becomes "33", and after that every + is concatenation: "334", then "3345".' },
      { lines: '15', text: 'length() returns the number of characters (7 for "Java 21"). Note it is a method with (), unlike array.length.' },
      { lines: '16-17', text: 'toUpperCase() returns a NEW String. a itself is unchanged, so line 17 still prints "Java".' },
      { lines: '19-20', text: 'Calling equals on the literal ("Java".equals(x)) is null-safe: it returns false instead of throwing NullPointerException.' },
      { lines: '21', text: 'Concatenating null does not crash. It appends the four characters "null".' },
    ],
  },
  execution: [
    'The JVM loads StringBasics and calls main().',
    'Line 3: the literal "Java" is resolved to its pooled String object; its reference goes into a (on the stack).',
    'Line 4: the same literal resolves to the same pooled object, so b holds the same reference as a.',
    'Line 5: new String("Java") allocates a new object on the heap that copies the pooled one\'s content; c refers to it.',
    'Lines 7-9 print true (same object), false (different objects) and true (same characters).',
    'Line 11 builds a new String "Java 21". Line 13 evaluates left to right: 3, then "33", "334", "3345".',
    'Line 16 creates another new String "JAVA 21" just for printing. Line 17 proves a was not touched.',
    'Lines 19-21 show null handling: equals returns false, and + appends the text "null".',
  ],
  diagram: {
    title: 'Literal vs new String',
    ascii: `   STACK (main)                     HEAP
  ┌──────────────┐     ┌────────────────────────────────────┐
  │              │     │   STRING POOL                       │
  │ a  ──────────┼──┐  │  ┌──────────────────┐               │
  │              │  ├──┼─▶│ "Java"  (@100)   │◀───┐          │
  │ b  ──────────┼──┘  │  └──────────────────┘    │ copies    │
  │              │     │                          │ content   │
  │ c  ──────────┼──┐  │  ┌──────────────────┐    │           │
  │              │  └──┼─▶│ "Java"  (@200)   │────┘          │
  └──────────────┘     │  └──────────────────┘ (outside pool)│
                       └────────────────────────────────────┘
   a == b  → true   (same address @100)
   a == c  → false  (@100 vs @200)
   a.equals(c) → true (same characters J,a,v,a)`,
  },
  mistakes: [
    { mistake: 'Comparing text with ==, e.g. if (input == "yes").', fix: 'Use input.equals("yes") or "yes".equals(input). == checks object identity, and Strings that come from user input, files or the network are usually different objects.' },
    { mistake: 'Calling a method on a String that might be null: status.equals("ACTIVE").', fix: 'Put the literal first: "ACTIVE".equals(status), or use Objects.equals(a, b).' },
    { mistake: 'Writing new String("text") everywhere.', fix: 'It creates an extra object for no benefit. Just write "text".' },
    { mistake: 'Expecting name.toUpperCase() to change name.', fix: 'String methods return a new String. Assign it: name = name.toUpperCase();' },
    { mistake: 'Forgetting that + evaluates left to right: "Total: " + 10 + 20 prints "Total: 1020".', fix: 'Use brackets: "Total: " + (10 + 20) prints "Total: 30".' },
    { mistake: 'Using string.length (without brackets).', fix: 'For a String it is length(), a method. For arrays it is length, a field.' },
  ],
  realTimeUsage: [
    'Spring MVC passes request data as Strings: @PathVariable String id, @RequestParam String email, request headers and cookies.',
    'Configuration values from application.properties / application.yml are read as Strings (@Value("${app.name}") String appName) and converted when needed.',
    'Validation in REST APIs: Bean Validation annotations such as @NotBlank and @Email on String fields of request DTOs.',
    'Comparisons of enum-like text, roles and status codes: "ADMIN".equals(user.getRole()) or role.equalsIgnoreCase("admin").',
    'Logging with SLF4J uses String templates: log.info("Order {} created for {}", orderId, customer).',
    'JPA entity fields like name, email and address are mapped to VARCHAR columns as String.',
  ],
  interview: [
    {
      q: 'What is the difference between == and equals() for Strings?',
      a: '== compares references: it is true only when both variables point to the exact same object. String overrides equals() to compare the characters, so two different objects with the same text are equal. Two identical literals are guaranteed to be the same pooled object, so == happens to be true for them, but Strings built at runtime (user input, concatenation with variables, new String) are separate objects. Always use equals() for content.',
      followUps: ['What does "Java" == new String("Java") return?', 'Why is "abc".equals(str) safer than str.equals("abc")?', 'What is the contract between equals() and hashCode()?'],
    },
    {
      q: 'What are the ways to create a String, and which is preferred?',
      a: 'Using a literal ("abc"), using new String("abc"), from a char[] or byte[] with a constructor, with String.valueOf(x), or as the result of methods and concatenation. A literal is preferred because the JVM reuses one pooled object for every occurrence of the same literal. new String("abc") always creates an extra heap object, which is rarely needed.',
      followUps: ['How many objects does new String("abc") create?', 'What is String.valueOf(null) for a char[] vs an Object?'],
    },
    {
      q: 'Why is the String class declared final?',
      a: 'So nobody can subclass it and override its methods. If a subclass could change equals(), hashCode() or add mutable state, a "String" passed into your code might change later, which would break immutability, the String pool, HashMap keys and security checks (for example, a file path or class name checked once and then changed). Making the class final guarantees every String behaves exactly as java.lang.String defines.',
      followUps: ['Is final the same as immutable?', 'Name other final classes in the JDK.'],
    },
    {
      q: 'Is String a primitive type? Why can we use + with it?',
      a: 'No, String is a class (reference type). The language gives it special treatment: string literals, and the + operator, which the compiler turns into concatenation code (StringConcatFactory via invokedynamic since Java 9, StringBuilder before that). Its default value as a field is null, not "".',
      followUps: ['What is printed by "" + null?', 'What does 1 + 2 + "3" evaluate to?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In which package is the String class?',
      options: ['java.util', 'java.lang', 'java.io', 'java.text'], answer: 1,
      explanation: 'String is java.lang.String. java.lang is imported automatically, so no import is needed.',
      whyWrong: ['java.util has collections like List and Map.', '', 'java.io is for input/output streams.', 'java.text has formatting classes like SimpleDateFormat.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `String s = "Hi";
System.out.println(s + 1 + 2);`,
      options: ['Hi3', '3Hi', 'Compilation error', 'Hi12'], answer: 3,
      explanation: 'Evaluation goes left to right. "Hi" + 1 is "Hi1", then "Hi1" + 2 is "Hi12".',
      whyWrong: ['1 + 2 is never added as numbers because the left side is already a String.', 'The String comes first, so it cannot end up at the end.', 'Concatenating a String with ints is legal.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which is the correct way to check whether two Strings have the same text?',
      options: ['s1.equals(s2)', 's1 == s2', 's1 = s2', 's1.compare(s2)'], answer: 0,
      explanation: 'equals() compares the characters. == compares references.',
      whyWrong: ['', '== checks whether both are the same object, not the same text.', '= is assignment, not comparison.', 'There is no compare() method on String (there is compareTo).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(1 + 2 + "3" + 1 + 2);`,
      options: ['9', '12312', '3312', '336'], answer: 2,
      explanation: '1 + 2 = 3 (int). 3 + "3" = "33". From then on everything is concatenation: "331", "3312".',
      whyWrong: ['Once a String appears, + means concatenation, not addition.', 'The first two ints are added before any String appears.', '', '1 + 2 at the end is not added; the left operand is already a String.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String s1 = new String("A");
String s2 = "A";
System.out.println((s1 == s2) + " " + s1.equals(s2));`,
      options: ['true true', 'false false', 'true false', 'false true'], answer: 3,
      explanation: 's1 is a new heap object, s2 is the pooled literal: different references (false), same characters (true).',
      whyWrong: ['new always creates a separate object, so == is false.', 'equals compares content, which is the same.', 'It is the other way round.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you compile this?',
      code: `class MyString extends String { }`,
      options: ['Compiles fine', 'Compiles, but throws an exception at runtime', 'Compilation error: cannot inherit from final String', 'Compiles only with Java 8'], answer: 2,
      explanation: 'String is declared final, so no class can extend it. javac reports "cannot inherit from final String".',
      whyWrong: ['final classes cannot be extended.', 'The error is caught by the compiler, not at runtime.', '', 'String has been final in every Java version.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String a = "Java";
String b = "Java";
System.out.println("a==b: " + a == b);`,
      options: ['a==b: true', 'false', 'a==b: false', 'true'], answer: 1,
      explanation: '+ has higher precedence than ==. So Java first builds "a==b: Java" and then compares that new String with b using ==, which is false. Only the word false is printed.',
      whyWrong: ['The label is part of the left operand of ==, so it is never printed.', '', 'The label is not printed at all; the whole expression is a boolean.', '"a==b: Java" is a different object from "Java", so == is false.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println('a' + 'b' + "c");`,
      options: ['195c', 'abc', 'ab c', 'Compilation error'], answer: 0,
      explanation: '\'a\' and \'b\' are chars, which are numeric types. \'a\' + \'b\' = 97 + 98 = 195 (an int). Then 195 + "c" = "195c".',
      whyWrong: ['', 'chars are added as numbers before any String appears.', 'No space is ever added.', 'Adding chars and Strings is legal.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is "ACTIVE".equals(status) preferred over status.equals("ACTIVE")?',
      options: ['It avoids a NullPointerException when status is null', 'It is faster', 'It compares references instead of content', 'It ignores upper and lower case'], answer: 0,
      explanation: 'The literal is never null. If status is null, "ACTIVE".equals(null) simply returns false, whereas null.equals(...) throws NullPointerException.',
      whyWrong: ['', 'Speed is the same.', 'Both forms compare content.', 'That is equalsIgnoreCase().'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about java.lang.String is FALSE?',
      options: ['String is a final class', 'String objects are immutable', 'String is a primitive data type', 'String overrides equals() and hashCode()'], answer: 2,
      explanation: 'String is a class (reference type). The 8 primitives are byte, short, int, long, float, double, char and boolean.',
      whyWrong: ['True: it is declared public final class String.', 'True: its content never changes after creation.', '', 'True: both are overridden to work on the characters.'],
    },
  ],
  keyDefinitions: [
    { term: 'String', meaning: 'An object of java.lang.String representing an immutable sequence of characters.' },
    { term: 'String literal', meaning: 'Text in double quotes in source code, e.g. "Java". Identical literals refer to the same pooled object.' },
    { term: 'Concatenation', meaning: 'Joining Strings with + or concat(); always produces a new String.' },
    { term: '== (on objects)', meaning: 'Reference comparison: true only if both sides are the same object.' },
    { term: 'equals()', meaning: 'Content comparison: String overrides it to compare characters.' },
    { term: 'final class', meaning: 'A class that cannot be extended. String is one.' },
  ],
  importantNotes: [
    'String is a class, not a primitive. Its default value as a field is null.',
    'Identical literals are guaranteed (by the JLS) to be the same object; new String(...) is guaranteed to be a different object.',
    'Use equals() / equalsIgnoreCase() for text. Use == only for identity checks.',
    '+ goes left to right: numbers before the first String are added, everything after is concatenated.',
    'Concatenating null gives the text "null"; calling a method on null throws NullPointerException.',
    'Since Java 9, Strings store characters in a byte[] (Compact Strings), not char[].',
  ],
  quickRevision: [
    'String = immutable, final class in java.lang.',
    'Literal → pooled & reused. new String() → always a new heap object.',
    '== compares addresses; equals() compares characters.',
    '"Total: " + 10 + 20 → "Total: 1020"; 10 + 20 + " total" → "30 total".',
    'Null-safe compare: "LITERAL".equals(var) or Objects.equals(a, b).',
  ],
}
