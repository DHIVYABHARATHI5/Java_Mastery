import type { Lesson } from '../types'

export const comments: Lesson = {
  slug: 'm1-comments',
  readMinutes: 12,
  kidExplanation:
    'When you read a storybook, sometimes there are little notes in the margin written by the teacher, like "Read this part slowly". Those notes are for you, not part of the story. Comments in Java are exactly like those notes. They are written for people who read the code. The computer completely skips them.',
  simplerExplanation:
    'Think of sticky notes on your fridge: "Milk is for tomorrow", "Do not eat the cake!". The fridge does not read them — only people in the house do. In Java, // starts a small sticky note on one line, /* ... */ is a big note that can cover many lines, and /** ... */ is a special official note that can be turned into a help book (documentation) for other programmers.',
  definition:
    'Comments are non-executable text in source code that the compiler ignores. Java has three kinds: single-line comments (// ...), multi-line comments (/* ... */) and documentation comments (/** ... */), also called Javadoc comments, which the javadoc tool turns into HTML API documentation.',
  why: [
    'Explain WHY the code does something — the business reason that is not obvious from the code itself.',
    'Javadoc comments generate professional API documentation (the official Java docs at docs.oracle.com are generated this way).',
    'IDEs like IntelliJ and Eclipse show Javadoc as tooltips when you hover over a method.',
    'Temporarily disable a line of code while debugging ("commenting out").',
    'Mark pending work with TODO and FIXME — IDEs list these for the team.',
  ],
  realWorld: {
    title: 'Notes in a recipe book',
    text: 'A recipe says "Add 2 spoons of sugar". Grandma has written in pencil next to it: "Use only 1 spoon if guests are diabetic". The cooking steps are the code; the pencil note is a comment. The note does not change the recipe, but it tells the next cook something important. A Javadoc comment is like the printed introduction at the top of each recipe: what it makes, ingredients needed (parameters) and what you get (return value).',
  },
  internal: [
    'The compiler\'s first phase (lexical analysis) reads the source code character by character and splits it into tokens.',
    'When it sees //, it skips everything until the end of the line. When it sees /*, it skips everything until the first */.',
    'Comments are thrown away completely: they do not appear in the .class file, so they have zero effect on speed or file size of the compiled program.',
    'Multi-line comments cannot be nested: the first */ ends the comment, even if there was another /* inside.',
    'Comment markers inside a String literal are just text: "/* hi */" is a normal string, not a comment.',
    'Unicode escapes (like \\u000d) are converted BEFORE comments are recognised. So a unicode newline inside a // comment really ends the comment — a famous trick question.',
    'The javadoc tool reads /** */ comments and tags like @param, @return, @throws, @author, @since and @deprecated to build HTML pages.',
  ],
  syntax: {
    code: `// single-line comment

/* multi-line comment
   can span many lines */

/**
 * Javadoc comment for a method.
 * @param a first number
 * @param b second number
 * @return the sum of a and b
 */
int add(int a, int b) { return a + b; }`,
    note: 'Javadoc comments are placed directly above a class, method, field or constructor.',
  },
  example: {
    title: 'All three comment types in one program',
    code: `/**
 * Calculates a simple bill with GST.
 * @author Priya
 */
public class Bill {

    /**
     * Adds 18% GST to an amount.
     * @param amount the base amount in rupees
     * @return the amount including GST
     */
    static int withTax(int amount) {
        return amount + amount * 18 / 100; // 18% GST
    }

    public static void main(String[] args) {
        // single-line comment: ignored by the compiler
        int base = 200;
        /* multi-line comment:
           System.out.println("This will NOT run");
        */
        System.out.println("Base: " + base);
        System.out.println("Total: " + withTax(base));
    }
}`,
    output: `Base: 200
Total: 236`,
    lineByLine: [
      { lines: '1-4', text: 'A Javadoc comment describing the class. @author is a Javadoc tag.' },
      { lines: '5', text: 'The class declaration — the first real code the compiler sees.' },
      { lines: '7-11', text: 'Javadoc for the method. @param describes the input, @return describes the result. IDEs show this when you hover over withTax.' },
      { lines: '12-14', text: 'The method body. "// 18% GST" at the end of line 13 is an end-of-line comment.' },
      { lines: '17', text: 'A single-line comment — the whole line is skipped.' },
      { lines: '18', text: 'Real code: base is set to 200.' },
      { lines: '19-21', text: 'A multi-line comment. The println inside it is "commented out" and never runs.' },
      { lines: '22-23', text: 'Prints the base, then calls withTax(200) = 200 + 36 = 236.' },
    ],
  },
  execution: [
    'javac reads Bill.java. During lexical analysis every comment is removed.',
    'The remaining code is compiled into Bill.class — no comment text goes into it.',
    'The JVM runs main: base = 200.',
    'The commented-out println on line 20 does not exist in the bytecode, so nothing is printed for it.',
    'Line 22 prints "Base: 200".',
    'Line 23 calls withTax(200): 200 * 18 / 100 = 36, plus 200 = 236. It prints "Total: 236".',
    'Optional: running "javadoc Bill.java" creates HTML documentation from the /** */ comments.',
  ],
  diagram: {
    title: 'What the compiler keeps',
    ascii: `  Bill.java                         Bill.class
 ┌──────────────────────────┐      ┌──────────────────┐
 │ /** Javadoc */      ✗    │      │                  │
 │ // note             ✗    │ javac│  only real code  │
 │ int base = 200;     ✓    │ ───▶ │  (bytecode)      │
 │ /* old code */      ✗    │      │                  │
 └──────────────────────────┘      └──────────────────┘
  ✗ = removed   ✓ = compiled

  javadoc Bill.java ──▶ HTML docs built from /** */`,
  },
  mistakes: [
    { mistake: 'Nesting multi-line comments: /* outer /* inner */ outer */', fix: 'The first */ closes the comment and the rest becomes code (compile error). Use // on each line to comment out code containing /* */.' },
    { mistake: 'Writing comments that repeat the code: i++; // increment i', fix: 'Comment the WHY, not the WHAT: // skip header row' },
    { mistake: 'Leaving old commented-out code everywhere.', fix: 'Delete it. Version control (Git) keeps the history.' },
    { mistake: 'Using /* */ instead of /** */ above public methods and expecting documentation.', fix: 'Only /** */ (two stars) is read by the javadoc tool.' },
    { mistake: 'Comments that become outdated when code changes.', fix: 'Update comments in the same commit as the code change. A wrong comment is worse than none.' },
  ],
  realTimeUsage: [
    'Public libraries and company SDKs publish Javadoc HTML for their APIs (Spring, Apache Commons, the JDK itself).',
    'TODO / FIXME comments tracked by IntelliJ\'s TODO window and by SonarQube.',
    'Explaining business rules: // RBI rule: max 5 failed PIN attempts per day',
    'License headers at the top of every file in open-source projects.',
    'Swagger/OpenAPI and code generators often read Javadoc-style descriptions to document REST APIs.',
  ],
  interview: [
    {
      q: 'What types of comments does Java support?',
      a: 'Three: single-line (//), multi-line (/* */) and documentation or Javadoc comments (/** */). The first two are for developers reading the code; Javadoc comments can also be processed by the javadoc tool to produce HTML API documentation.',
      followUps: ['Name some Javadoc tags.', 'How do you generate Javadoc?'],
    },
    {
      q: 'Do comments affect the performance or size of a Java program?',
      a: 'No. The compiler strips comments during lexical analysis, so they never reach the .class file. They only make the .java source file bigger.',
      followUps: ['What is lexical analysis?', 'Does the .class file contain variable names?'],
    },
    {
      q: 'Can a comment ever execute code?',
      a: 'Surprisingly, yes. Unicode escapes are translated before comments are processed. If a // comment contains \\u000d or \\u000a (carriage return / line feed), the compiler sees a real line break, so the text after it becomes code and runs.',
      followUps: ['In which phase are unicode escapes processed?', 'Why is this considered a security risk in code review?'],
    },
    {
      q: 'Can multi-line comments be nested?',
      a: 'No. A multi-line comment ends at the first */, so an inner /* ... */ ends the outer comment early and the remaining text causes a compile error.',
      followUps: ['How do IDEs comment out a block (Ctrl+/)?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which symbol starts a single-line comment in Java?',
      options: ['#', '//', '<!--', '--'], answer: 1,
      explanation: '// makes the rest of that line a comment.',
      whyWrong: ['# is used in Python and shell scripts.', '', '<!-- is an HTML comment.', '-- is used in SQL.'],
    },
    {
      difficulty: 'BASIC', question: 'Which comment type is used by the javadoc tool?',
      options: ['// comment', '/* comment */', '/** comment */', '<!-- comment -->'], answer: 2,
      explanation: 'Documentation comments start with /** (two stars).',
      whyWrong: ['Single-line comments are ignored by javadoc.', 'A normal multi-line comment (one star) is ignored by javadoc.', '', 'That is HTML syntax.'],
    },
    {
      difficulty: 'BASIC', question: 'Are comments stored in the compiled .class file?',
      options: ['No, the compiler removes them', 'Yes, all comments', 'Only Javadoc comments', 'Only single-line comments'], answer: 0,
      explanation: 'The compiler throws comments away. Javadoc is generated from the .java source, not from .class files.',
      whyWrong: ['', 'No comments survive compilation.', 'Javadoc is read from source code by the javadoc tool.', 'Single-line comments are removed too.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int a = 5; // a = 10;
System.out.println(a);`,
      options: ['10', 'Compilation error', '15', '5'], answer: 3,
      explanation: 'Everything after // is a comment, so a = 10 never runs.',
      whyWrong: ['"a = 10;" is inside the comment.', 'An end-of-line comment is legal.', 'No addition happens.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this class is compiled?',
      code: `public class Test {
    /* start /* nested */ end */
}`,
      options: ['Compiles fine — nested comments are allowed', 'Compilation error', 'Compiles, but prints a warning only', 'Runtime error'], answer: 1,
      explanation: 'The comment ends at the first */. Then "end */" is treated as code, which is invalid inside a class body.',
      whyWrong: ['Java does not support nested block comments.', '', 'It is a real error, not a warning.', 'It never compiles, so it cannot run.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String s = "/* not a comment */";
System.out.println(s);`,
      options: ['An empty line', 'Compilation error', '/* not a comment */', 'not a comment'], answer: 2,
      explanation: 'Inside a String literal, /* and */ are just characters. The compiler does not treat them as a comment.',
      whyWrong: ['The string is not empty.', 'This is a normal String literal.', '', 'The /* and */ characters are printed too.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Test {
    public static void main(String[] args) {
        // \\u000d System.out.println("Hidden!");
        System.out.println("Done");
    }
}`,
      options: ['Hidden! and then Done (on two lines)', 'Done', 'Compilation error', 'Hidden!'], answer: 0,
      explanation: 'Unicode escapes are converted before comments are processed. \\u000d is a carriage return, which ends the // comment. So the println after it is real code: "Hidden!" is printed, then "Done".',
      whyWrong: ['', 'The unicode escape ends the comment early, so the hidden line runs.', 'After the escape is translated, the code is valid.', 'The second println also runs.'],
    },
    {
      difficulty: 'ADVANCED', question: 'You want to comment out a block of code that already contains a /* ... */ comment. What is the safest way?',
      options: ['Wrap it in another /* ... */', 'Wrap it in /** ... */', 'Put // at the start of each line', 'Use # at the start of each line'], answer: 2,
      explanation: '// comments are not affected by */ inside them, so they work safely. IDEs do this with Ctrl+/ (Cmd+/).',
      whyWrong: ['The inner */ would end your outer comment early.', 'A Javadoc comment also ends at the first */.', '', '# is not a comment in Java.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which Javadoc tag describes the value a method returns?',
      options: ['@param', '@throws', '@see', '@return'], answer: 3,
      explanation: '@return documents the return value. @param documents each parameter and @throws documents exceptions.',
      whyWrong: ['@param is for method parameters.', '@throws is for exceptions the method can throw.', '@see adds a "See also" link.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Will adding lots of comments slow down my Java application?" Best answer:',
      options: ['Yes, the JVM must skip them at runtime', 'No, comments are removed at compile time and never reach the bytecode', 'Only Javadoc comments slow it down', 'Yes, they increase the .class file size'], answer: 1,
      explanation: 'Comments exist only in source code. The bytecode is identical with or without them.',
      whyWrong: ['The JVM never sees comments.', '', 'Javadoc comments are also removed from bytecode.', 'The .class file does not contain comments.'],
    },
  ],
  keyDefinitions: [
    { term: 'Single-line comment', meaning: '// — everything to the end of the line is ignored.' },
    { term: 'Multi-line comment', meaning: '/* ... */ — everything between the markers is ignored; cannot be nested.' },
    { term: 'Javadoc comment', meaning: '/** ... */ — documentation comment processed by the javadoc tool.' },
    { term: 'Javadoc tag', meaning: 'Special markers like @param, @return, @throws, @author, @since, @deprecated.' },
    { term: 'Commenting out', meaning: 'Turning code into a comment so it temporarily does not run.' },
  ],
  importantNotes: [
    'Comments are removed by the compiler — no runtime cost.',
    'Block comments end at the FIRST */ — no nesting.',
    'Comment markers inside String literals are just text.',
    'Unicode escapes are processed before comments, so \\u000d in a comment can end it.',
    'Good comments explain WHY; good names explain WHAT.',
  ],
  quickRevision: [
    '// single-line, /* */ multi-line, /** */ Javadoc.',
    'Generate docs: javadoc MyClass.java → HTML.',
    'Common tags: @param, @return, @throws, @author, @since, @deprecated.',
    'IDE shortcut to toggle comments: Ctrl+/ (Cmd+/ on Mac).',
  ],
}
