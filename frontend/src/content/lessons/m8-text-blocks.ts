import type { Lesson } from '../types'

export const textBlocks: Lesson = {
  slug: 'm8-text-blocks',
  javaVersion: 'Java 15+ (preview in 13 and 14, final in 15 via JEP 378)',
  readMinutes: 20,
  kidExplanation:
    'Imagine copying a poem from a book into your notebook. With normal Java strings you would have to write it on ONE long line, and every time the poem goes to the next line you must write a secret code (\\n), and every quote mark needs a slash in front of it. A text block lets you copy the poem exactly as it looks, line by line, inside three quote marks """ at the top and """ at the bottom. Java keeps the lines and removes the extra spaces you used to make your notebook look neat.',
  simplerExplanation:
    'A text block is a big box for words. You open the box with """ (and then press Enter), put the text inside exactly as you want it to look, and close the box with """. Another example: think of a photo frame. Whatever you put inside the frame shows up as it is. Where you hang the frame on the wall (how far right you indent the code) does not change the photo. Java only looks at how the lines sit compared to each other and to the bottom """.',
  definition:
    'A text block (final in Java 15, JEP 378, after previews in Java 13 and 14) is a multi-line String literal written between """ delimiters. The opening """ must be followed by a line break. The compiler removes incidental indentation (the common leading whitespace, whose amount is also influenced by the position of the closing delimiter), strips trailing spaces on every line, normalises line endings to \\n, and then processes escape sequences, including two new ones: \\<line-end> (join with the next line) and \\s (a single space). The result is an ordinary java.lang.String.',
  why: [
    'Embedded JSON, SQL, HTML, XML and YAML become readable: no "\\n" + "..." concatenation and no \\" escaping of every quote.',
    'What you see in the source is what you get, so copying a query from a SQL tool into Java (and back) is easy.',
    'Fewer bugs from missing spaces or newlines when long strings are split across many concatenations.',
    'The indentation of the Java code does not leak into the string, so the code can stay nicely formatted.',
    'Pairs well with String.formatted() (Java 15) for simple templates, and with tests that compare expected JSON or error messages.',
  ],
  realWorld: {
    title: 'Pasting an address onto an envelope',
    text: 'If you write an address on an envelope, you write it on several lines, exactly as the postman wants to read it: name, street, city, PIN code. Whether the envelope lies at the left or right side of your table does not change the address. A text block is the envelope: the lines inside keep their shape, and the indentation of your Java code (where the envelope lies on the table) is removed.',
  },
  internal: [
    'Text blocks are processed entirely by javac. In the .class file there is just a normal String constant; at runtime there is no way to tell a text block from "..." (json.equals("{\\n  ...") is true).',
    'Step 1, line terminators: every CR LF or CR in the source is turned into LF (\\n), so the string is the same on Windows and Linux.',
    'Step 2, incidental whitespace: the compiler looks at all non-blank content lines plus the closing-delimiter line (if """ is on its own line) and finds the smallest leading-whitespace count. That many characters are removed from every line. Moving the closing """ to the LEFT of the content therefore keeps extra spaces in the result; moving it to the right of the content changes nothing.',
    'Step 3, trailing whitespace on each line is removed. That is why \\s exists: it is translated only after stripping, so it survives as a real space and also protects the spaces before it.',
    'Step 4, escape sequences are translated last: \\n, \\t, \\", \\\\, plus \\s (space) and \\<line-terminator> (no newline here, join with the next line).',
    'The content starts on the line after the opening """. If the closing """ is on its own line, the string ends with \\n; if it is right after the last word, there is no final newline.',
    'A single " or two "" can be written directly. Three quotes in a row would close the block, so write \\""" (escaping one quote is enough).',
    'Java 15 also standardised three String methods that perform the same steps on any string: stripIndent() (step 2 and 3), translateEscapes() (step 4) and formatted(args) (same as String.format(this, args)).',
  ],
  syntax: {
    code: `String html = """
        <html>
            <body>Hello</body>
        </html>
        """;            // closing delimiter decides the indentation

// Escapes that only make sense in text blocks:
String oneLine = """
        SELECT * \\
        FROM orders""";   // \\ = join with the next line (no newline)
String keepSpace = """
        name \\s
        """;              // \\s = one space, and stops trailing-space stripping

// Three quotes inside: escape one of them
String q = """
        He said \\"""wow\\""" loudly""";

// Formatting (Java 15+)
String msg = """
        Dear %s,
        your order %d is shipped.
        """.formatted("Asha", 1042);`,
    note: 'The opening """ must be followed by a line break; the content starts on the next line. Text blocks are plain Strings: every String method works on them.',
  },
  example: {
    title: 'Indentation, escapes, quotes and formatted() with visible [ ] markers',
    code: `public class TextBlocksDemo {
    static void show(String label, String text) {
        System.out.println(label);
        text.lines().forEach(line -> System.out.println("[" + line + "]"));
    }

    public static void main(String[] args) {
        String json = """
                {
                  "name": "Asha",
                  "role": "dev"
                }
                """;
        show("1) closing delimiter under the content:", json);
        System.out.println("same as the old way? "
                + json.equals("{\\n  \\"name\\": \\"Asha\\",\\n  \\"role\\": \\"dev\\"\\n}\\n"));

        String shifted = """
                {
                  "name": "Asha"
                }
            """;
        show("2) closing delimiter 4 spaces further left:", shifted);

        String noNewline = """
                Hello""";
        System.out.println("3) ends with \\\\n? json=" + json.endsWith("\\n")
                + " noNewline=" + noNewline.endsWith("\\n"));

        String sql = """
                SELECT id, name \\
                FROM employee \\
                WHERE dept = ?""";
        System.out.println("4) [" + sql + "]");

        String padded = """
                red  \\s
                green\\s
                blue
                """;
        show("5) \\\\s keeps trailing spaces:", padded);

        String quotes = """
                She said "hi" and ""ok"", even \\"""triple\\""" quotes""";
        System.out.println("6) " + quotes);

        String html = """
                <p>Hello, %s!</p>
                <p>You have %d new orders.</p>
                """.formatted("Ravi", 3);
        show("7) formatted():", html);

        String messy = "    a\\n      b\\n    c";
        show("8) stripIndent():", messy.stripIndent());

        String typed = "Line1\\\\nLine2";
        System.out.println("9) before: " + typed);
        System.out.println("   after translateEscapes():");
        System.out.println(typed.translateEscapes());
    }
}`,
    output: `1) closing delimiter under the content:
[{]
[  "name": "Asha",]
[  "role": "dev"]
[}]
same as the old way? true
2) closing delimiter 4 spaces further left:
[    {]
[      "name": "Asha"]
[    }]
3) ends with \\n? json=true noNewline=false
4) [SELECT id, name FROM employee WHERE dept = ?]
5) \\s keeps trailing spaces:
[red   ]
[green ]
[blue]
6) She said "hi" and ""ok"", even """triple""" quotes
7) formatted():
[<p>Hello, Ravi!</p>]
[<p>You have 3 new orders.</p>]
8) stripIndent():
[a]
[  b]
[c]
9) before: Line1\\nLine2
   after translateEscapes():
Line1
Line2`,
    lineByLine: [
      { lines: '2-5', text: 'Helper that prints each line of a string between [ and ], so leading and trailing spaces become visible. String.lines() (Java 11) splits on line terminators.' },
      { lines: '8-13', text: 'A JSON text block. The opening """ is followed by a line break. The closing """ is at the same column as {, so all 16 leading spaces are incidental and removed.' },
      { lines: '14', text: 'Output: [{] with no leading spaces, the inner lines keep their 2 extra spaces of relative indentation.' },
      { lines: '15-16', text: 'The text block equals the old-style escaped literal exactly, including the final \\n. It is just a String.' },
      { lines: '18-22', text: 'Same content, but the closing """ is 4 columns further left (12 spaces instead of 16). Only 12 spaces are removed, so every line keeps 4 extra spaces.' },
      { lines: '25-26', text: 'The closing """ directly after Hello means the string has no trailing newline.' },
      { lines: '27-28', text: 'json ends with \\n (its closing delimiter is on its own line), noNewline does not. The \\\\n in the Java source prints a literal \\n.' },
      { lines: '30-33', text: 'A backslash at the end of a line means "no line break here". The SQL is written on three lines but becomes one line. The space before each \\ is kept because it is not trailing whitespace once the line is joined.' },
      { lines: '36-40', text: '\\s is a space that is not stripped. "red  \\s" keeps all three spaces (the \\s also protects the two before it); "green\\s" gets one trailing space; plain "blue" has nothing to keep.' },
      { lines: '43-44', text: 'One or two quotes need no escaping. Three quotes in a row would end the block, so one of them is escaped: \\""".' },
      { lines: '47-50', text: 'formatted() is an instance method (Java 15), so it can be called directly on the text block: same as String.format(template, "Ravi", 3).' },
      { lines: '53-54', text: 'stripIndent() applies the text-block indentation algorithm to any string at runtime: the common 4 spaces are removed, b keeps its relative 2.' },
      { lines: '56-59', text: 'typed contains a real backslash followed by n (two characters). translateEscapes() turns it into a newline character, so Line1 and Line2 print on separate lines.' },
    ],
  },
  execution: [
    'javac turns every text block into a constant String: normalise line endings, remove incidental indentation, strip trailing spaces, translate escapes.',
    'show() prints the JSON lines with no leading spaces, and equals() confirms it matches the escaped literal.',
    'shifted keeps 4 extra spaces per line because its closing delimiter is 4 columns further left.',
    'endsWith("\\n") is true for json and false for noNewline.',
    'The SQL text block is one line: [SELECT id, name FROM employee WHERE dept = ?].',
    'padded shows [red   ], [green ] and [blue]: \\s protected the trailing spaces.',
    'The quotes line prints with "", "" and """ exactly as intended.',
    'formatted() fills %s and %d; stripIndent() and translateEscapes() show the same rules working on normal strings.',
  ],
  diagram: {
    title: 'How the closing delimiter decides the incidental indentation',
    ascii: `  source (dots = spaces)                 result (shown between [ ])
  ─────────────────────────────────────  ──────────────────────────
  String a = """
  ................{                      [{]
  .................."k": 1               [  "k": 1]
  ................}                      [}]
  ................""";   ◀─ 16 spaces    16 removed from every line

  String b = """
  ................{                      [    {]
  .................."k": 1               [      "k": 1]
  ................}                      [    }]
  ............""";       ◀─ 12 spaces    only 12 removed → 4 kept

  Processing order:  CRLF → LF  ▶  strip incidental indent  ▶  strip trailing spaces
                     ▶  translate escapes (\\n \\t \\" \\s \\<newline>)  ▶  plain String`,
  },
  mistakes: [
    { mistake: 'Putting text right after the opening delimiter: String s = """Hello""";', fix: 'Compile error "illegal text block open delimiter sequence, missing line terminator". Press Enter after """; for a one-line string just use "Hello".' },
    { mistake: 'Not noticing the final newline: comparing a text block that ends with """ on its own line to "expected" without \\n.', fix: 'If the closing """ is on its own line, the string ends with \\n. Put """ right after the last character when you do not want it.' },
    { mistake: 'Moving the closing """ left "to make it look nicer" and getting unexpected leading spaces.', fix: 'The closing delimiter takes part in the indentation calculation. Keep it at the same column as the content (or to the right of it) unless you want extra indentation.' },
    { mistake: 'Relying on trailing spaces typed in the source (e.g. for fixed-width files or Markdown line breaks).', fix: 'Trailing whitespace is always stripped (and editors often remove it too). Use \\s at the end of the line, or \\040 / formatted() with padding.' },
    { mistake: 'Building SQL with user input via """...""".formatted(userInput).', fix: 'That is SQL injection, exactly as with + concatenation. Use text blocks only for the fixed query text and bind values with ? or :name parameters.' },
    { mistake: 'Splitting a long log message over lines and getting newlines inside it.', fix: 'End each line with \\ to join it with the next line, and remember to keep a space before the backslash.' },
    { mistake: 'Mixing tabs and spaces for indentation inside a text block.', fix: 'Each tab and each space counts as one whitespace character, so the result can look misaligned. Use spaces only (configure your IDE).' },
  ],
  realTimeUsage: [
    'Spring Data JPA queries: @Query(""" followed by the JPQL or native SQL on several lines and a closing """) keeps long queries readable while values are still passed as bind parameters (:status, :min). This works because a text block is a compile-time constant, which annotations require.',
    'JdbcTemplate and NamedParameterJdbcTemplate DAOs keep multi-line SQL (joins, CTEs) in text blocks so they can be copied into a SQL client unchanged.',
    'Spring Boot tests: multi-line JSON request bodies for MockMvc .content(...) and expected JSON responses compared with JSONAssert or AssertJ are commonly written as text blocks.',
    'Small HTML or email bodies with """...""".formatted(name, orderId) in notification services (larger templates usually belong in Thymeleaf or FreeMarker).',
    'GraphQL queries, embedded YAML/JSON for configuration tests, and Testcontainers init scripts are often written as text blocks.',
    'Log and exception messages that need a multi-line layout, e.g. a formatted summary table in a batch job report.',
  ],
  interview: [
    {
      q: 'What is a text block, and how is it different from a normal String literal?',
      a: 'A text block is a multi-line String literal between """ delimiters, final in Java 15 (JEP 378). Unlike "...", it can span lines, needs no \\n or \\" escapes for normal text, and the compiler removes incidental indentation and trailing spaces and normalises line endings to \\n. The result is an ordinary java.lang.String: there is no new type and no runtime difference.',
      followUps: ['Why must the opening """ be followed by a line break?', 'Is a text block interned like a normal literal?', 'Does a text block end with a newline?'],
    },
    {
      q: 'How does Java decide how much indentation to remove from a text block?',
      a: 'It takes every non-blank line of content plus the line holding the closing """ (when that line contains only whitespace before the delimiter) and finds the minimum number of leading whitespace characters. That many characters are removed from every line. So moving the closing delimiter to the left of the content keeps extra indentation in the result, while placing it to the right of the content changes nothing. The same algorithm is available at runtime as String.stripIndent().',
      followUps: ['What happens if you mix tabs and spaces?', 'How would you add 4 spaces of indentation to every line on purpose?', 'What does String.indent(n) do?'],
    },
    {
      q: 'What do the escape sequences \\<newline> and \\s do?',
      a: 'A backslash at the end of a line suppresses that newline, so a long line can be written across several source lines (useful for long SQL or log messages). \\s is translated into a single space; because escapes are translated after trailing whitespace is stripped, \\s survives and also protects any spaces before it on that line. Both arrived with text blocks (Java 15); \\s also works in ordinary "..." literals, while \\<newline> only makes sense in a text block.',
      followUps: ['Why are trailing spaces stripped at all?', 'How do you write three double quotes inside a text block?'],
    },
    {
      q: 'formatted() vs String.format(): which would you use with text blocks, and is it safe for SQL?',
      a: 'They do the same thing: "...".formatted(args) is equivalent to String.format("...", args). formatted() (Java 15) is an instance method, so it chains nicely onto a text block: """ ... """.formatted(name). It must never be used to put user input into SQL; that is SQL injection. In Spring Data or JdbcTemplate, keep the SQL text in a text block and pass values as bind parameters (?, :name).',
      followUps: ['How would you write a multi-line @Query in Spring Data JPA?', 'What does %n produce versus \\n inside formatted()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In which Java version did text blocks become a final (non-preview) feature?',
      options: ['Java 11', 'Java 15', 'Java 13', 'Java 17'], answer: 1,
      explanation: 'Text blocks were previewed in Java 13 (JEP 355) and 14 (JEP 368) and finalized in Java 15 (JEP 378). javac --release 14 rejects them without preview flags.',
      whyWrong: ['Java 11 has no text blocks.', '', 'Java 13 had only the first preview.', 'Java 17 already had them; they were final two releases earlier.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens when you compile this line?',
      code: `String s = """Hello""";`,
      options: ['It is a String with the value Hello', 'It is an empty String', 'Compilation error: illegal text block open delimiter sequence, missing line terminator', 'It is a String with the value "Hello" including quotes'], answer: 2,
      explanation: 'The opening """ must be followed by a line terminator. Content may only start on the next line.',
      whyWrong: ['Text blocks cannot be written on a single line.', 'It does not compile at all.', '', 'It does not compile at all.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the type of a text block expression?',
      options: ['java.lang.String', 'java.lang.TextBlock', 'java.lang.StringBuilder', 'char[]'], answer: 0,
      explanation: 'A text block is just another way to write a String literal. After compilation nobody can tell the difference.',
      whyWrong: ['', 'There is no TextBlock class.', 'It is immutable like any String literal.', 'It is a String, not an array.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String s = """
    Hi
    Bye""";
String t = """
    Hi
    Bye
    """;
System.out.println(s.length() + " " + t.length());`,
      options: ['6 6', '7 7', '8 9', '6 7'], answer: 3,
      explanation: 's is "Hi\\nBye" (6 chars). t also ends with \\n because its closing """ is on its own line (7 chars). The 4 leading spaces are incidental and removed.',
      whyWrong: ['t has an extra trailing newline.', 's has no trailing newline.', 'The leading spaces are removed, and there is no \\r.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String u = """
    one \\
    two""";
System.out.println("[" + u + "]");`,
      options: ['[one \\ two]', '[one\\ntwo] on two lines', '[one two]', '[onetwo]'], answer: 2,
      explanation: 'A backslash at the end of a line removes that line break. The space before the backslash is kept, giving "one two".',
      whyWrong: ['The backslash is an escape, not a printed character.', 'The \\<newline> escape removes the newline.', '', 'The space before the backslash is not trailing whitespace, so it is kept.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why would you write \\s at the end of a line in a text block?',
      options: ['To insert a tab', 'To keep a trailing space that would otherwise be stripped', 'To start a new paragraph', 'To mark the end of the text block'], answer: 1,
      explanation: 'Trailing whitespace is removed from every line. \\s is translated after that step, so it becomes a real space that survives.',
      whyWrong: ['A tab is \\t.', '', 'There is no paragraph escape.', 'The closing """ ends the block.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed? (The closing """ is 2 columns left of A.)',
      code: `String v = """
        A
      """;
System.out.println("[" + v + "]");`,
      options: ['[A] on one line', '[A then ] on the next line (no leading spaces)', '[      A] on one line', '[  A then ] on the next line (two leading spaces)'], answer: 3,
      explanation: 'The minimum indentation is decided by the closing delimiter line (6 spaces), so only 6 of A\'s 8 spaces are removed, leaving 2. The closing """ is on its own line, so the string ends with \\n, which pushes ] to the next line.',
      whyWrong: ['The string ends with \\n and keeps 2 spaces.', 'The closing delimiter is further left, so 2 spaces remain.', 'Incidental indentation (6 spaces) is still removed, and the newline is missing here.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String q = """
    say ""hi"" and \\"""bye\\"""
    """;
System.out.print(q);`,
      options: ['say ""hi"" and """bye"""', 'say "hi" and "bye"', 'Compilation error: "" ends the text block', 'say \\"\\"hi\\"\\" and \\"""bye\\"""'], answer: 0,
      explanation: 'One or two consecutive quotes are allowed as-is. Three in a row must be escaped: \\""" produces """.',
      whyWrong: ['', 'Nothing collapses the doubled quotes.', 'Only """ (three quotes) ends the block.', 'The escape \\" is translated into a plain quote.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed (on any OS)?',
      code: `String s = """
    Hi %s, you are %d
    """.formatted("Ravi", 25);
System.out.print(s);
System.out.println(s.equals(String.format("Hi %s, you are %d\\n", "Ravi", 25)));`,
      options: ['Hi %s, you are %d and then false', 'Hi Ravi, you are 25 and then true', 'Hi Ravi, you are 25 and then false', 'Compilation error: formatted() does not exist'], answer: 1,
      explanation: 'formatted(args) is the instance-method form of String.format (Java 15). Both produce "Hi Ravi, you are 25\\n", so equals is true.',
      whyWrong: ['formatted() replaces the placeholders.', '', 'Both strings are identical, including the final \\n.', 'String.formatted is standard since Java 15.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Data repository you need a long native SQL query filtered by a user-supplied status. What is the best approach?',
      options: ['Write the SQL in a text block in @Query and bind the status as a parameter (:status)', 'Build it with """...""".formatted(status) so it stays readable', 'Concatenate strings because text blocks are not allowed in annotations', 'Put the status inside the text block using \\s'], answer: 0,
      explanation: 'Text blocks are compile-time constants, so they work in annotations like @Query. The value must still be bound as a parameter to avoid SQL injection.',
      whyWrong: ['', 'formatted() with user input is SQL injection.', 'Text blocks are constant expressions and are allowed in annotations.', '\\s only adds a space; it has nothing to do with parameters.'],
    },
  ],
  keyDefinitions: [
    { term: 'Text block', meaning: 'A multi-line String literal between """ delimiters. Final in Java 15 (JEP 378).' },
    { term: 'Incidental whitespace', meaning: 'Leading indentation that exists only because of code formatting; the compiler removes it.' },
    { term: 'Essential whitespace', meaning: 'Indentation relative to the minimum (e.g. nested JSON); it is kept.' },
    { term: '\\<line-terminator>', meaning: 'Escape that suppresses the newline, joining the line with the next one.' },
    { term: '\\s', meaning: 'Escape for a single space that survives trailing-whitespace stripping.' },
    { term: 'formatted()', meaning: 'Instance method (Java 15) equivalent to String.format(this, args).' },
  ],
  importantNotes: [
    'Preview: Java 13 and 14. Final: Java 15 (JEP 378). formatted(), stripIndent() and translateEscapes() also became standard in 15.',
    'The opening """ must be followed by a line break.',
    'The closing delimiter position affects indentation only when it is LEFT of the content.',
    'Closing """ on its own line → the string ends with \\n.',
    'Trailing spaces are stripped; use \\s to keep one.',
    'A text block is a constant String: usable in switch labels, annotations (@Query) and static final constants.',
  ],
  quickRevision: [
    '""" + Enter ... """ = multi-line String.',
    'Indentation removed = minimum of content lines and the closing-delimiter line.',
    '\\ at line end = join lines; \\s = keep a space; \\""" = three quotes.',
    '"" and " need no escaping.',
    '"""...""".formatted(a, b) = String.format(text, a, b).',
    'Great for JSON, SQL, HTML; never use formatted() to put user input into SQL.',
  ],
}
