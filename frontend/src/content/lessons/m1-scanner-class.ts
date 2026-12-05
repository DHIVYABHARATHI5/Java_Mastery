import type { Lesson } from '../types'

export const scannerClass: Lesson = {
  slug: 'm1-scanner-class',
  readMinutes: 16,
  kidExplanation:
    'Until now, our programs only talked — they printed things on the screen. But a good friend also listens! The Scanner class is the program\'s ears. When the program asks "What is your name?", Scanner waits for you to type on the keyboard and press Enter, and then gives your answer to the program so it can use it.',
  simplerExplanation:
    'Think of a shop where you write your order on a slip and drop it in a box. The shopkeeper (Scanner) picks up the slip and reads it. If he only needs a number, he reads just the number (nextInt). If he needs your full address, he reads the whole line (nextLine). Another example: a ticket counter clerk who listens to you and writes down exactly what you say — Scanner is that clerk for your Java program.',
  definition:
    'java.util.Scanner is a class that reads and parses text input from a source such as the keyboard (System.in), a file or a String. It breaks the input into tokens using a delimiter (whitespace by default) and converts them into primitive types or Strings using methods like nextInt(), nextDouble(), next(), nextLine() and nextBoolean(). hasNextXxx() methods check what the next token is without consuming it.',
  why: [
    'Interactive programs need user input: calculators, menu-driven programs, coding test problems.',
    'Most online coding rounds (HackerRank, HackerEarth, company tests) read input from System.in — Scanner is the quickest way to start.',
    'The nextInt() followed by nextLine() "skip" bug is one of the most asked beginner interview questions.',
    'Knowing when to switch to BufferedReader (for large input) shows performance awareness.',
  ],
  realWorld: {
    title: 'A bank form at the counter',
    text: 'At a bank counter, the clerk asks for your account number (a number — nextInt), then your full name (a whole line with spaces — nextLine), then the amount (a decimal — nextDouble). The clerk reads each answer in order. If you write letters where a number was expected, the clerk rejects the form — just like Scanner throws InputMismatchException.',
  },
  internal: [
    'new Scanner(System.in) wraps the standard input stream. System.in is an InputStream connected to the keyboard (or to a file/pipe if input is redirected).',
    'Scanner reads characters into an internal buffer and splits them into tokens using a delimiter pattern (whitespace by default: spaces, tabs, newlines).',
    'nextInt(), nextDouble(), next() etc. skip leading whitespace, read ONE token, and leave the rest — including the newline from Enter — in the buffer.',
    'nextLine() reads everything up to the end of the current line and consumes the newline character. That is why nextLine() right after nextInt() returns an empty string: it only sees the leftover newline.',
    'hasNextInt(), hasNextLine(), hasNext() look ahead without consuming. They return false at end of input (EOF) or if the next token is not of that type. They may block and wait for the user to type.',
    'If the token does not match the type (e.g. "abc" for nextInt) Scanner throws InputMismatchException. If there is no more input at all, it throws NoSuchElementException.',
    'scanner.close() also closes the underlying System.in. After that, no part of the program (not even a new Scanner) can read from the keyboard again.',
    'Scanner uses regular expressions internally, so it is slower than BufferedReader for very large inputs (lakhs of lines).',
  ],
  syntax: {
    code: `import java.util.Scanner;

Scanner sc = new Scanner(System.in);

int n        = sc.nextInt();      // one int token
double d     = sc.nextDouble();   // one double token
String word  = sc.next();         // one word (stops at space)
sc.nextLine();                    // consume the leftover newline
String line  = sc.nextLine();     // the whole line, with spaces
boolean flag = sc.nextBoolean();  // true / false

while (sc.hasNextInt()) {         // read until a non-int or end of input
    int x = sc.nextInt();
}
sc.close();                       // also closes System.in`,
    note: 'Create only ONE Scanner on System.in for the whole program, and reuse it.',
  },
  example: {
    title: 'Reading a student\'s details (and avoiding the nextLine trap)',
    code: `import java.util.Scanner;

public class StudentInput {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter age: ");
        int age = sc.nextInt();
        sc.nextLine(); // eat the leftover Enter (newline)

        System.out.print("Enter full name: ");
        String name = sc.nextLine();

        System.out.print("Enter CGPA: ");
        double cgpa = sc.nextDouble();

        System.out.println("Name: " + name + ", Age: " + age + ", CGPA: " + cgpa);
        sc.close();
    }
}`,
    output: `Enter age: 21
Enter full name: Priya Sharma
Enter CGPA: 8.7
Name: Priya Sharma, Age: 21, CGPA: 8.7

(The user typed 21, Priya Sharma and 8.7, pressing Enter after each.)`,
    lineByLine: [
      { lines: '1', text: 'Scanner lives in the java.util package, so it must be imported.' },
      { lines: '5', text: 'Creates one Scanner that reads from System.in (the keyboard).' },
      { lines: '7', text: 'print (not println) keeps the cursor on the same line, so the user types next to the prompt.' },
      { lines: '8', text: 'nextInt() reads the token "21" and converts it to an int. The newline from Enter is left in the buffer.' },
      { lines: '9', text: 'This extra nextLine() consumes that leftover newline. Without it, line 12 would read an empty string.' },
      { lines: '12', text: 'nextLine() reads the whole line including the space: "Priya Sharma". next() would have returned only "Priya".' },
      { lines: '15', text: 'nextDouble() reads "8.7" as a double.' },
      { lines: '17', text: 'Prints all values joined into one line.' },
      { lines: '18', text: 'Closes the Scanner (and System.in). Fine here because the program is ending.' },
    ],
  },
  execution: [
    'The JVM starts main and creates a Scanner around System.in.',
    '"Enter age: " is printed and nextInt() blocks (waits) until the user types 21 and presses Enter. The buffer now holds "21\\n".',
    'nextInt() takes "21". The buffer still has "\\n".',
    'sc.nextLine() reads up to and including that "\\n" and returns "" (ignored). The buffer is empty.',
    '"Enter full name: " is printed; nextLine() waits, the user types "Priya Sharma" + Enter, and the whole line is returned.',
    '"Enter CGPA: " is printed; nextDouble() reads 8.7.',
    'The summary line is printed, the Scanner is closed and the program ends.',
  ],
  diagram: {
    title: 'Why nextLine() after nextInt() returns ""',
    ascii: `  User types:  2 1 ⏎ P r i y a ⏎
  Buffer:      [ "21" ][ \\n ][ "Priya" ][ \\n ]

  sc.nextInt()   → takes "21"        buffer: [\\n]["Priya"][\\n]
  sc.nextLine()  → reads up to \\n    returns ""   (the trap!)
  sc.nextLine()  → reads "Priya"     returns "Priya"

  Fix: call sc.nextLine() once after nextInt() to eat the \\n,
       or read every line with nextLine() and Integer.parseInt().`,
  },
  mistakes: [
    { mistake: 'Calling nextLine() right after nextInt()/nextDouble() and getting an empty string.', fix: 'Add an extra sc.nextLine() to consume the leftover newline, or read all input with nextLine() and convert using Integer.parseInt(line.trim()).' },
    { mistake: 'Using next() to read a full name like "Ravi Kumar".', fix: 'next() reads only one word ("Ravi"). Use nextLine() for text that may contain spaces.' },
    { mistake: 'Creating a new Scanner(System.in) inside a loop or in many methods, and closing each one.', fix: 'Create one Scanner and pass it around (or keep it as a static field). Closing one closes System.in for everybody.' },
    { mistake: 'Not handling wrong input, so typing "abc" crashes the program with InputMismatchException.', fix: 'Check with hasNextInt() first, or catch InputMismatchException and call sc.next() to discard the bad token.' },
    { mistake: 'Forgetting import java.util.Scanner;', fix: 'Add the import at the top; otherwise the compiler says "cannot find symbol: class Scanner".' },
  ],
  realTimeUsage: [
    'Online coding tests and competitive programming read test cases from standard input.',
    'Command-line tools and menu-driven console apps (ATM simulator, library system) used in training projects.',
    'Reading and parsing simple text files: new Scanner(new File("data.txt")).',
    'Parsing a String into tokens: new Scanner("10,20,30").useDelimiter(",").',
    'Quick admin/maintenance scripts that ask the operator to confirm (y/n) before running.',
  ],
  interview: [
    {
      q: 'Why does nextLine() return an empty string when used after nextInt()?',
      a: 'nextInt() reads only the number token and leaves the newline character (from pressing Enter) in the input buffer. The next nextLine() reads until the end of the current line — which is that leftover newline — and returns an empty string. Fix it by calling an extra nextLine() after nextInt(), or by reading every input with nextLine() and converting with Integer.parseInt().',
      followUps: ['Does the same happen with next() after nextInt()? (No — next() skips leading whitespace.)', 'What does next() return for input "Ravi Kumar"?'],
    },
    {
      q: 'What is the difference between Scanner and BufferedReader?',
      a: 'Scanner (java.util) parses input into typed tokens (nextInt, nextDouble) and is easy to use, but it is slower because it uses regular expressions and has a small 1 KB buffer. BufferedReader (java.io) only reads text — readLine() returns a String that you parse yourself — but it has an 8 KB buffer and is much faster for large input. BufferedReader.readLine() throws a checked IOException; Scanner methods do not throw checked exceptions. Scanner is not thread-safe; BufferedReader is synchronized.',
      followUps: ['How do you read an int with BufferedReader? (Integer.parseInt(br.readLine().trim()))', 'What is StringTokenizer?'],
    },
    {
      q: 'Should you close a Scanner that wraps System.in?',
      a: 'Closing the Scanner also closes System.in, and System.in cannot be reopened. In a small program that is about to end, closing is fine (and avoids a resource-leak warning). In a larger application where other code may need to read from the console later, do not close it — or use one shared Scanner and close it only at the very end. For files, always close the Scanner, ideally with try-with-resources.',
      followUps: ['What exception do you get when reading after System.in is closed? (NoSuchElementException)', 'What is try-with-resources?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which package contains the Scanner class?',
      options: ['java.io', 'java.lang', 'java.util', 'java.input'], answer: 2,
      explanation: 'Scanner is java.util.Scanner, so you write import java.util.Scanner;',
      whyWrong: ['java.io has BufferedReader and InputStreamReader, not Scanner.', 'java.lang classes (String, System) are imported automatically; Scanner is not one of them.', '', 'There is no java.input package.'],
    },
    {
      difficulty: 'BASIC', question: 'Which Scanner method reads a full line of text, including spaces?',
      options: ['nextLine()', 'next()', 'nextString()', 'readLine()'], answer: 0,
      explanation: 'nextLine() returns the rest of the current line and consumes the newline.',
      whyWrong: ['', 'next() returns only one token (word).', 'Scanner has no nextString() method.', 'readLine() belongs to BufferedReader, not Scanner.'],
    },
    {
      difficulty: 'BASIC', question: 'The user types "Ravi Kumar" and presses Enter. What is printed?',
      code: `Scanner sc = new Scanner(System.in);
String s = sc.next();
System.out.println(s);`,
      options: ['Ravi Kumar', 'Kumar', 'Ravi', 'An empty line'], answer: 2,
      explanation: 'next() reads one token and stops at whitespace, so it returns "Ravi".',
      whyWrong: ['The whole line needs nextLine().', 'next() returns the first token, not the last.', '', 'next() skips leading whitespace and returns a real token.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The user types 25, presses Enter, then types Asha and presses Enter. What is printed?',
      code: `Scanner sc = new Scanner(System.in);
int age = sc.nextInt();
String name = sc.nextLine();
System.out.println("[" + name + "]");`,
      options: ['[Asha]', '[25]', '[ Asha]', '[]'], answer: 3,
      explanation: 'nextInt() leaves the newline after 25 in the buffer. nextLine() reads that empty rest-of-line immediately, so name is "".',
      whyWrong: ['"Asha" would be read only by a second nextLine().', '25 was already consumed by nextInt().', 'There is no space before Asha, and Asha is never read.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The user types abc for this code. What happens?',
      code: `Scanner sc = new Scanner(System.in);
int n = sc.nextInt();`,
      options: ['n becomes 0', 'InputMismatchException is thrown', 'NumberFormatException is thrown', 'The program waits for a valid number'], answer: 1,
      explanation: 'When the next token cannot be read as an int, Scanner throws java.util.InputMismatchException.',
      whyWrong: ['Scanner never silently uses a default value.', '', 'NumberFormatException comes from Integer.parseInt(), not from Scanner.', 'Scanner does not retry automatically; you must handle it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The input is "10 20 x 30". What is printed?',
      code: `Scanner sc = new Scanner(System.in);
int sum = 0;
while (sc.hasNextInt()) {
    sum += sc.nextInt();
}
System.out.println(sum);`,
      options: ['60', '30', 'InputMismatchException', '0'], answer: 1,
      explanation: 'hasNextInt() is true for 10 and 20. For "x" it returns false (without throwing), so the loop ends. 30 is never read. sum = 30.',
      whyWrong: ['The loop stops at "x" and never reaches 30.', '', 'hasNextInt() only checks; it does not throw.', '10 and 20 are added before the loop stops.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The user types "hello" and presses Enter. What happens?',
      code: `Scanner s1 = new Scanner(System.in);
s1.close();
Scanner s2 = new Scanner(System.in);
String line = s2.nextLine();
System.out.println(line);`,
      options: ['Prints hello', 'Prints an empty line', 'Compilation error', 'Throws NoSuchElementException'], answer: 3,
      explanation: 's1.close() closed System.in itself. The new Scanner sees no input at all, so nextLine() throws NoSuchElementException: No line found.',
      whyWrong: ['System.in is already closed, so "hello" can never be read.', 'It throws instead of returning an empty string.', 'The code compiles fine; the problem is at runtime.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about BufferedReader compared with Scanner is correct?',
      options: ['BufferedReader can read an int directly with readInt()', 'BufferedReader is slower because it parses tokens', 'BufferedReader.readLine() throws a checked IOException and is faster for large input', 'Scanner must be wrapped in an InputStreamReader'], answer: 2,
      explanation: 'BufferedReader reads raw lines with a larger buffer and no regex parsing, so it is faster. readLine() declares IOException, which you must handle.',
      whyWrong: ['BufferedReader has no readInt(); use Integer.parseInt(br.readLine()).', 'It is Scanner that parses tokens and is slower.', '', 'It is BufferedReader that wraps new InputStreamReader(System.in).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'The user types "5 6" and presses Enter. What is printed?',
      code: `Scanner sc = new Scanner(System.in);
int a = sc.nextInt();
String rest = sc.nextLine();
System.out.println("[" + rest + "]");`,
      options: ['[ 6]', '[6]', '[]', '[5 6]'], answer: 0,
      explanation: 'nextInt() reads only "5". nextLine() returns the rest of the same line, which is " 6" — including the leading space.',
      whyWrong: ['', 'nextLine() does not trim the leading space.', 'The rest of the line is not empty this time; it contains " 6".', '5 was already consumed by nextInt().'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the safest way to read a number followed by a full line of text?',
      options: ['Call nextInt() then nextLine()', 'Create a second Scanner for the text', 'Call next() twice', 'Read both with nextLine() and convert the first using Integer.parseInt()'], answer: 3,
      explanation: 'Reading every line with nextLine() avoids the leftover-newline problem completely; you convert numbers yourself.',
      whyWrong: ['This hits the empty-string trap.', 'Multiple Scanners on System.in can lose buffered data and cause bugs.', 'next() only reads single words, so text with spaces is broken.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'System.in', meaning: 'The standard input stream — usually the keyboard.' },
    { term: 'Token', meaning: 'A piece of input separated by the delimiter (whitespace by default).' },
    { term: 'Delimiter', meaning: 'The pattern Scanner uses to split input into tokens; change it with useDelimiter().' },
    { term: 'InputMismatchException', meaning: 'Thrown when the next token is not of the requested type.' },
    { term: 'NoSuchElementException', meaning: 'Thrown when no more input is available.' },
    { term: 'BufferedReader', meaning: 'java.io class that reads text lines quickly; you parse values yourself.' },
  ],
  importantNotes: [
    'import java.util.Scanner; is required.',
    'next() reads a word; nextLine() reads the whole line.',
    'After nextInt()/nextDouble(), call nextLine() once before reading a line.',
    'Closing a Scanner on System.in closes System.in permanently.',
    'Use BufferedReader for very large inputs in coding tests.',
  ],
  quickRevision: [
    'Scanner sc = new Scanner(System.in);',
    'nextInt, nextDouble, nextBoolean, next (word), nextLine (line).',
    'hasNextInt()/hasNext() check before reading; false at end of input.',
    'Bad input → InputMismatchException; no input → NoSuchElementException.',
    'BufferedReader: faster, readLine() + parse, throws IOException.',
  ],
}
