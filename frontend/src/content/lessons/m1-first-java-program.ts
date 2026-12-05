import type { Lesson } from '../types'

export const firstJavaProgram: Lesson = {
  slug: 'm1-first-java-program',
  readMinutes: 15,
  kidExplanation:
    'Writing your first Java program is like writing your first note to a robot. You must write it in a neat box (a class), give the robot a clear "start here" sign (the main method), and write each instruction on its own line ending with a full stop — in Java the full stop is a semicolon (;). When everything is neat, the robot reads the note and says "Hello, World!" on the screen.',
  simplerExplanation:
    'Think of a birthday card. The envelope is the class — it has a name written on it. Inside, the first line says "Dear friend," — that is the main method, the place where reading starts. Each sentence you write is a statement. If you forget to close the envelope (a missing } brace) or spell the name wrong, the card cannot be delivered (the program will not compile).',
  definition:
    'A Java program is one or more classes saved in .java files. The simplest program is a single public class whose name matches the file name, containing a main method — public static void main(String[] args) — which is where the JVM starts execution. Statements inside main end with a semicolon, blocks are wrapped in curly braces {}, and output is printed with System.out.print, println or printf.',
  why: [
    'Every Java program you will ever write — from a coding test to a Spring Boot service — follows this same basic structure.',
    'Most beginner compile errors (missing semicolon, wrong file name, wrong case) are learned and fixed on the first program.',
    'Coding rounds in interviews (HackerRank, online tests) expect you to write a full class with main and print the exact expected output.',
    'Understanding print vs println vs printf and string concatenation avoids "wrong answer" in output-based tests.',
  ],
  realWorld: {
    title: 'A school timetable',
    text: 'A school (the program) has many classrooms (classes). The principal\'s announcement at 9 AM (the main method) is where the day starts. Each announcement line (statement) is read in order, from top to bottom. Comments are like notes teachers scribble in the margin — students (the computer) do not read them.',
  },
  internal: [
    'File name rule: a public class must be saved in a file with exactly the same name, including capital letters — public class FirstProgram → FirstProgram.java. A file may contain other non-public classes, but at most one public top-level class.',
    'Java is case-sensitive: System, String and Main are different from system, string and main. Class names use PascalCase (FirstProgram); methods and variables use camelCase (totalMarks).',
    'Comments: // single line, /* ... */ multi-line, /** ... */ Javadoc (used to generate documentation). The compiler ignores all of them.',
    'System.out is a static field of the System class (java.lang, imported automatically). It is a PrintStream object connected to the console. println(x) prints x and then a newline; print(x) prints without a newline; printf(format, values) prints formatted text (%d int, %s string, %.2f decimal with 2 places, %n newline).',
    'The + operator with a String does concatenation. Java evaluates + from left to right: 10 + 20 + " apples" is (10+20) + " apples" = "30 apples", but "apples " + 10 + 20 is ("apples 10") + 20 = "apples 1020".',
    'Escape sequences in strings: \\n new line, \\t tab, \\" double quote, \\\\ backslash.',
    'Execution is sequential: statements in main run top to bottom, one after another. When the last statement finishes, main returns and the program ends.',
    'Beginners often see "public class" — but a class without public (package-private) also works with main. The file name rule is only enforced for public classes.',
  ],
  syntax: {
    code: `// FileName.java  (must match the public class name)
public class FileName {

    public static void main(String[] args) {
        // statements, each ending with ;
        System.out.println("text");   // print + new line
        System.out.print("text");     // print, stay on the line
        System.out.printf("%d%n", 5); // formatted print
    }
}`,
    note: 'Structure: class → main method → statements. Every { needs a matching }.',
  },
  example: {
    title: 'Your first real Java program',
    code: `public class FirstProgram {
    public static void main(String[] args) {
        // Print a greeting
        System.out.println("Hello, World!");

        /* print() does not move to a new line */
        System.out.print("Java ");
        System.out.print("is ");
        System.out.println("fun!");

        int marks = 95;
        System.out.println("Marks: " + marks);
        System.out.println(10 + 20 + " apples");
        System.out.println("apples " + 10 + 20);
        System.out.printf("Average: %.2f%n", 87.456);
        System.out.println("Tab:\\tdone \\"quoted\\"");
    }
}`,
    output: `Hello, World!
Java is fun!
Marks: 95
30 apples
apples 1020
Average: 87.46
Tab:	done "quoted"`,
    lineByLine: [
      { lines: '1', text: 'Declares a public class named FirstProgram. Save the file as FirstProgram.java — exact same spelling and capitals.' },
      { lines: '2', text: 'The main method: the JVM starts running the program from here.' },
      { lines: '3', text: 'A single-line comment. The compiler ignores it; it is a note for humans.' },
      { lines: '4', text: 'println prints "Hello, World!" and moves the cursor to the next line.' },
      { lines: '6', text: 'A multi-line comment (/* ... */). Also ignored by the compiler.' },
      { lines: '7-9', text: 'print does NOT add a new line, so "Java ", "is " and "fun!" appear on the same line. The final println ends the line.' },
      { lines: '11-12', text: 'Stores 95 in an int variable and prints it joined with text: "Marks: 95".' },
      { lines: '13', text: 'Left to right: 10 + 20 is number addition (30), then 30 + " apples" becomes the String "30 apples".' },
      { lines: '14', text: 'Left to right: "apples " + 10 is already a String ("apples 10"), so + 20 just appends "20" → "apples 1020".' },
      { lines: '15', text: 'printf with %.2f rounds to 2 decimal places (87.456 → 87.46); %n prints a new line.' },
      { lines: '16', text: '\\t inserts a tab character and \\" puts a double quote inside the string.' },
      { lines: '17-18', text: 'Closing braces for main and for the class.' },
    ],
  },
  execution: [
    'Save the code as FirstProgram.java (or create the class in IntelliJ).',
    'Compile: "javac FirstProgram.java". If there are no errors, FirstProgram.class is created. Errors show the file name, line number and a message.',
    'Run: "java FirstProgram". The JVM loads the class and calls main.',
    'Line 4 prints the first line. Lines 7-9 build the second line piece by piece.',
    'Lines 11-14 show variables and left-to-right string concatenation.',
    'Line 15 prints formatted output; line 16 prints a tab and quotes.',
    'main ends → the program ends → the JVM exits.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'Anatomy of a Java program',
    ascii: `  FirstProgram.java
  +------------------------------------------------+
  | public class FirstProgram {        <- class    |
  |   +----------------------------------------+   |
  |   | public static void main(String[] a) {  |   |
  |   |    statement1;      <- runs first      |   |
  |   |    statement2;      <- then this       |   |
  |   |    ...                                 |   |
  |   | }                   <- end of main     |   |
  |   +----------------------------------------+   |
  | }                                  <- end class|
  +------------------------------------------------+`,
  },
  mistakes: [
    { mistake: 'Saving "public class FirstProgram" as firstprogram.java or Main.java.', fix: 'Error: "class FirstProgram is public, should be declared in a file named FirstProgram.java". Rename the file to match exactly.' },
    { mistake: 'Forgetting a semicolon or a closing brace.', fix: 'Read the compiler message: "\';\' expected" or "reached end of file while parsing". The line number points at (or just after) the problem.' },
    { mistake: 'Writing system.out.println or Println.', fix: 'Java is case-sensitive: System.out.println.' },
    { mistake: 'Using single quotes for text: \'Hello\'.', fix: 'Strings use double quotes "Hello". Single quotes are only for one char, like \'A\'.' },
    { mistake: 'Expecting "Sum: " + 10 + 20 to print "Sum: 30".', fix: 'It prints "Sum: 1020". Use brackets: "Sum: " + (10 + 20).' },
    { mistake: 'Mixing up print and println and getting all output on one line.', fix: 'Use println (or add %n / \\n) when you want a new line.' },
  ],
  realTimeUsage: [
    'Online coding tests (HackerRank, HackerEarth, Codility) require a full class with main and exact output formatting.',
    'Developers write small "scratch" main programs to quickly test an idea or a library before using it in the real project.',
    'Command-line tools and batch jobs in companies are Java programs with a main method, run by schedulers.',
    'printf/String.format style formatting is used for reports, logs and invoice amounts with fixed decimal places.',
  ],
  interview: [
    {
      q: 'Can a single .java file contain more than one class?',
      a: 'Yes. A file can have any number of top-level classes, but at most one of them can be public, and if there is a public class the file name must match it. javac creates a separate .class file for each class.',
      followUps: ['What if no class is public — what can the file be named?', 'Which class do you run?'],
    },
    {
      q: 'What is the difference between print, println and printf?',
      a: 'print writes text and leaves the cursor on the same line. println writes text and then a line separator. printf writes formatted text using a format string with placeholders such as %d, %s and %.2f; it does not add a newline unless you include %n.',
      followUps: ['What is String.format?', 'Why prefer %n over \\n in printf?'],
    },
    {
      q: 'What does System.out.println("" + 1 + 2) print, and why?',
      a: 'It prints 12. The expression is evaluated left to right; "" + 1 is the String "1", and "1" + 2 is "12". Once one side of + is a String, + means concatenation.',
      followUps: ['What does 1 + 2 + "" print?', 'What is printed by \'a\' + 1?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'A file contains "public class Student". What must the file be named?',
      options: ['student.java', 'Student.class', 'Main.java', 'Student.java'], answer: 3,
      explanation: 'The public class name and file name must match exactly, with .java extension.',
      whyWrong: ['Java is case-sensitive; student ≠ Student.', '.class is the compiled file, not the source.', 'The name must match the public class.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which symbol ends a statement in Java?',
      options: ['.', ';', ':', '}'], answer: 1,
      explanation: 'Every statement ends with a semicolon.',
      whyWrong: ['A dot is used to access members (System.out).', '', 'A colon is used in labels, switch and enhanced for.', '} ends a block, not a statement.'],
    },
    {
      difficulty: 'BASIC', question: 'Which line is a correct way to print text and move to a new line?',
      options: ['System.out.println("Hi");', 'system.out.println("Hi");', 'System.out.printline("Hi");', 'print("Hi");'], answer: 0,
      explanation: 'System (capital S) . out . println.',
      whyWrong: ['', 'system must be System — Java is case-sensitive.', 'There is no printline method.', 'Plain print() is not a built-in Java function.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `System.out.print("A");
System.out.println("B");
System.out.print("C");`,
      options: ['A, B and C each on its own line', 'ABC on one line', 'AB on the first line, C on the second line', 'A B C with spaces'], answer: 2,
      explanation: 'print("A") and println("B") are on one line ("AB" then newline), then "C" is printed on the next line.',
      whyWrong: ['print("A") does not add a newline.', 'println("B") adds a newline after B.', '', 'No spaces are added automatically.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(1 + 2 + "3" + 4 + 5);`,
      options: ['15', '3345', '12345', '339'], answer: 1,
      explanation: 'Left to right: 1+2 = 3 (numbers), 3+"3" = "33", "33"+4 = "334", "334"+5 = "3345".',
      whyWrong: ['That would be all number addition.', '', 'The first two numbers are added before any String appears.', 'Once a String appears, + means concatenation, so 4 and 5 are not added.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which comment style is used to generate API documentation?',
      options: ['// comment', '/* comment */', '/** comment */', '# comment'], answer: 2,
      explanation: '/** ... */ is a Javadoc comment, processed by the javadoc tool.',
      whyWrong: ['A single-line comment is ignored by javadoc.', 'A normal block comment is ignored by javadoc.', '', '# is not a Java comment.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.printf("%5.1f|%-4d|%s%n", 3.14159, 42, "ok");`,
      options: ['3.1|42|ok', '  3.1|42  |ok', '3.14159|42|ok', '  3.1|  42|ok'], answer: 1,
      explanation: '%5.1f = width 5, 1 decimal → "  3.1". %-4d = left-aligned in width 4 → "42  ". %s prints "ok".',
      whyWrong: ['Width 5 adds leading spaces.', '', '.1 rounds to one decimal place.', 'The minus sign means LEFT-aligned, so spaces go after 42.'],
    },
    {
      difficulty: 'ADVANCED', question: 'File Test.java contains only the class below (no public class). What happens when you compile and run it?',
      code: `class A {
    public static void main(String[] args) {
        System.out.println("A");
    }
}`,
      options: ['Compile error: file name must match class A', 'It compiles to A.class; run with "java A"', 'It compiles to Test.class', 'It compiles but cannot be run'], answer: 1,
      explanation: 'The name rule applies only to public classes. javac Test.java creates A.class, and "java A" prints A.',
      whyWrong: ['A is not public, so the file name can be different.', '', 'The .class file is named after the class, not the file.', 'A has a valid main, so it runs.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is System.out.println() usable without any import?',
      options: ['System is in java.lang, which is imported automatically', 'println is a keyword', 'The JVM adds all imports at run time', 'IntelliJ adds the import invisibly'], answer: 0,
      explanation: 'Every Java file implicitly imports java.lang.*, which contains System, String, Math, Integer, etc.',
      whyWrong: ['', 'println is a method of PrintStream, not a keyword.', 'Imports are a compile-time feature.', 'It works the same with plain javac, no IDE.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does System.out refer to?',
      options: ['A method of the System class', 'A keyword', 'A package', 'A static PrintStream field of the System class'], answer: 3,
      explanation: 'out is a public static final PrintStream field in java.lang.System; println is a method of PrintStream.',
      whyWrong: ['out is a field, not a method (no parentheses).', 'It is not a keyword.', 'System is a class and out is a field; neither is a package.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Class', meaning: 'A container for code; every Java program is written inside at least one class.' },
    { term: 'Statement', meaning: 'A single instruction, ending with a semicolon.' },
    { term: 'Comment', meaning: 'Text ignored by the compiler: //, /* */ or /** */ (Javadoc).' },
    { term: 'Concatenation', meaning: 'Joining strings with +, evaluated left to right.' },
    { term: 'Escape sequence', meaning: 'Special characters in strings like \\n, \\t, \\" and \\\\.' },
    { term: 'Format specifier', meaning: 'Placeholders in printf such as %d, %s, %.2f and %n.' },
  ],
  importantNotes: [
    'Public class name = file name, exactly (case-sensitive).',
    'At most one public top-level class per .java file.',
    'Strings use double quotes; chars use single quotes.',
    'Once a String is involved, + means concatenation (left to right).',
    'java.lang is imported automatically.',
  ],
  quickRevision: [
    'class → main → statements; every { has a }.',
    'print = same line, println = new line, printf = formatted.',
    'Comments: //, /* */, /** */.',
    '10 + 20 + "x" = "30x"; "x" + 10 + 20 = "x1020".',
    'Compile: javac FirstProgram.java → Run: java FirstProgram.',
  ],
}
