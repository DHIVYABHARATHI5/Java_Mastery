import type { Lesson } from '../types'

export const commandLineArguments: Lesson = {
  slug: 'm1-command-line-arguments',
  readMinutes: 12,
  kidExplanation:
    'When you order a pizza, you tell the shop "Large, cheese, extra olives" at the moment you place the order. The shop does not ask you again later. Command-line arguments work the same way: when you start a Java program, you can give it some words right away, like "java Pizza Large Cheese". The program receives those words in a list called args and can use them.',
  simplerExplanation:
    'Think of a school bag. Before you leave home, your mom puts a lunch box, a water bottle and a book inside. When you reach school, you open the bag and take them out one by one: first item, second item, third item. The args array is that bag — whatever you put in it while starting the program (java MyApp lunch water book) is waiting inside when main starts: args[0] = "lunch", args[1] = "water", args[2] = "book".',
  definition:
    'Command-line arguments are values passed to a Java program when it is launched, written after the class name: java ClassName arg1 arg2 .... The JVM collects them, as Strings, into the String[] args parameter of the main method. args[0] is the first argument (not the class name), args.length is the number of arguments, and when nothing is passed args is an empty array, never null.',
  why: [
    'They let you change a program\'s behaviour without changing its code — for example, passing a file name, an environment ("dev"/"prod") or a port number.',
    'Real tools work this way: java -jar app.jar --server.port=9090, git commit -m "msg", mvn clean install.',
    'Batch jobs and scripts scheduled by cron or Jenkins receive their inputs (dates, file paths) as arguments.',
    'Interviewers ask about String[] args: what it contains, whether it can be null, and what happens with missing arguments.',
  ],
  realWorld: {
    title: 'A TV remote shortcut',
    text: 'Instead of turning on the TV and then searching for a channel, some remotes let you press "TV + 5 + 0" to switch on directly at channel 50. The channel number is given at start-up. Command-line arguments are start-up instructions for your program: java Player song.mp3 starts the music player and immediately plays song.mp3.',
  },
  internal: [
    'When you run java SumArgs Ravi 10 20, the java launcher reads everything after the class name, splits it on spaces, and builds a String array {"Ravi", "10", "20"}.',
    'The JVM loads the class and calls main(String[] args) with that array. The class name itself and JVM options (like -Xmx512m, which come before the class name) are NOT included in args.',
    'All arguments are Strings, even if they look like numbers. Convert them with Integer.parseInt(), Double.parseDouble(), Boolean.parseBoolean() etc. Invalid text throws NumberFormatException.',
    'The operating system shell decides how words are split. Text in double quotes ("Ravi Kumar") is passed as one argument, and the quotes themselves are removed.',
    'If no arguments are given, args is an empty array (length 0), not null. Accessing args[0] then throws ArrayIndexOutOfBoundsException.',
    'main can also be written as public static void main(String... args) (varargs) or with the brackets after the name: String args[]. The parameter name args is only a convention.',
    'In IntelliJ IDEA: Run → Edit Configurations… → select your class → type the values in the "Program arguments" box. (VM options such as -Xmx go in a different box.) In Eclipse: Run Configurations → Arguments tab.',
  ],
  syntax: {
    code: `# Compile, then run with arguments
javac SumArgs.java
java SumArgs "Ravi Kumar" 10 20

# Inside main:
args.length               // 3
args[0]                   // "Ravi Kumar"
Integer.parseInt(args[1]) // 10 (converted from String)`,
    note: 'Always check args.length before reading args[i], and print a helpful usage message if something is missing.',
  },
  example: {
    title: 'Greeting a user and adding numbers passed on the command line',
    code: `public class SumArgs {
    public static void main(String[] args) {
        System.out.println("Number of arguments: " + args.length);
        if (args.length < 2) {
            System.out.println("Usage: java SumArgs <name> <num1> <num2> ...");
            return;
        }
        String name = args[0];
        int sum = 0;
        for (int i = 1; i < args.length; i++) {
            try {
                sum += Integer.parseInt(args[i]);
            } catch (NumberFormatException e) {
                System.out.println("Skipping '" + args[i] + "' (not a number)");
            }
        }
        System.out.println("Hello " + name + ", sum = " + sum);
    }
}`,
    output: `$ java SumArgs "Ravi Kumar" 10 20 abc 5
Number of arguments: 5
Skipping 'abc' (not a number)
Hello Ravi Kumar, sum = 35`,
    lineByLine: [
      { lines: '2', text: 'args receives every word typed after the class name, as Strings.' },
      { lines: '3', text: 'args.length tells how many arguments were passed. "Ravi Kumar" was in quotes, so it counts as one: 5 in total.' },
      { lines: '4-7', text: 'Defensive check: if fewer than 2 arguments are given, print a usage message and return early instead of crashing with ArrayIndexOutOfBoundsException.' },
      { lines: '8', text: 'args[0] is the first argument (the name) — not the class name.' },
      { lines: '10', text: 'Loops over the remaining arguments starting from index 1.' },
      { lines: '11-15', text: 'Integer.parseInt converts "10" to 10. For "abc" it throws NumberFormatException, which we catch and report instead of crashing.' },
      { lines: '17', text: '10 + 20 + 5 = 35 is printed with the name.' },
    ],
  },
  execution: [
    'You type: java SumArgs "Ravi Kumar" 10 20 abc 5. The shell removes the quotes and passes 5 words to the java launcher.',
    'The JVM creates args = {"Ravi Kumar", "10", "20", "abc", "5"} and calls main(args).',
    'Line 3 prints 5. The check on line 4 passes, so the program continues.',
    'name = "Ravi Kumar". The loop parses "10" (sum 10), "20" (sum 30), fails on "abc" and prints the skip message, then parses "5" (sum 35).',
    'Line 17 prints the greeting and total. main returns and the program ends.',
    'If you run just "java SumArgs", args is an empty array: the program prints "Number of arguments: 0" followed by the usage line.',
  ],
  diagram: {
    title: 'How the command line becomes the args array',
    ascii: `  $ java  -Xmx256m  SumArgs  "Ravi Kumar"  10   20   abc   5
     │       │         │          │         │    │     │    │
   launcher JVM opt  class        ▼         ▼    ▼     ▼    ▼
   (not in args)            ┌────────────┬────┬────┬─────┬───┐
                     args = │"Ravi Kumar"│"10"│"20"│"abc"│"5"│
                            └────────────┴────┴────┴─────┴───┘
                     index:       0        1    2     3    4
                     args.length = 5     (all elements are Strings)`,
  },
  mistakes: [
    { mistake: 'Reading args[0] without checking whether any argument was passed.', fix: 'Check args.length first; otherwise running with no arguments throws ArrayIndexOutOfBoundsException.' },
    { mistake: 'Treating arguments as numbers directly, e.g. args[0] + args[1] expecting 30.', fix: 'Arguments are Strings, so + joins them ("1020"). Convert with Integer.parseInt() first.' },
    { mistake: 'Expecting args[0] to be the program/class name (as in C).', fix: 'In Java, args[0] is the first real argument. The class name is not included.' },
    { mistake: 'Passing a value with spaces without quotes (java App Ravi Kumar) and getting two arguments.', fix: 'Wrap it in double quotes: java App "Ravi Kumar".' },
    { mistake: 'Putting program arguments in IntelliJ\'s "VM options" box.', fix: 'VM options (-Xmx, -D...) are for the JVM. Values for args go in the "Program arguments" box.' },
  ],
  realTimeUsage: [
    'Spring Boot apps: java -jar app.jar --spring.profiles.active=prod --server.port=9090.',
    'Batch/ETL jobs: java ReportJob 2024-03-31 /data/input.csv run nightly from cron or Jenkins.',
    'Developer tools written in Java (Maven, Gradle) read goals and flags as arguments.',
    'Utility programs: java FileCopy source.txt target.txt.',
    'Passing a configuration file path to a server at start-up.',
  ],
  interview: [
    {
      q: 'What is String[] args in the main method?',
      a: 'It is an array of Strings holding the command-line arguments passed when the program starts (java ClassName a b c → args = {"a", "b", "c"}). If no arguments are passed, it is an empty array of length 0 — not null. The name args is just a convention; any valid identifier works.',
      followUps: ['Can main be written as main(String... args)?', 'Is args ever null when started from the command line?'],
    },
    {
      q: 'How do you pass a number as a command-line argument and use it?',
      a: 'All arguments arrive as Strings. Convert them using wrapper parse methods: int n = Integer.parseInt(args[0]); double d = Double.parseDouble(args[1]). Wrap it in try-catch for NumberFormatException and check args.length first to avoid ArrayIndexOutOfBoundsException.',
      followUps: ['What is the difference between Integer.parseInt() and Integer.valueOf()?'],
    },
    {
      q: 'What is the difference between program arguments and VM options?',
      a: 'VM options (like -Xmx512m, -Dkey=value) are written before the class name and configure the JVM itself — they are not in args. -D values can be read with System.getProperty("key"). Program arguments come after the class name and are delivered to main in the args array.',
      followUps: ['How do you set them in IntelliJ? (Run → Edit Configurations → VM options / Program arguments)', 'What are environment variables and how do you read them? (System.getenv)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the data type of the args parameter in main?',
      options: ['int[]', 'String[]', 'char[]', 'Object[]'], answer: 1,
      explanation: 'The standard main signature is public static void main(String[] args). Every argument arrives as a String.',
      whyWrong: ['Numbers are passed as text and must be parsed.', '', 'Each argument is a whole String, not a single char.', 'The JVM requires String[] for main.'],
    },
    {
      difficulty: 'BASIC', question: 'The program is run as: java Test red green blue. What is args.length?',
      options: ['4', '1', '3', '0'], answer: 2,
      explanation: 'Only the three values after the class name are arguments: red, green and blue.',
      whyWrong: ['The class name Test is not counted.', 'Each space-separated word is a separate argument.', '', 'Three arguments were passed.'],
    },
    {
      difficulty: 'BASIC', question: 'The program is run as: java Test hello world. What is args[0]?',
      options: ['"Test"', '"hello world"', '"world"', '"hello"'], answer: 3,
      explanation: 'args[0] is the first argument after the class name: "hello".',
      whyWrong: ['Unlike C, Java does not put the program name in args.', 'Without quotes, hello and world are two separate arguments.', '"world" is args[1].', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Run as: java Demo 10 20. What is printed?',
      code: `public class Demo {
    public static void main(String[] args) {
        System.out.println(args[0] + args[1]);
    }
}`,
      options: ['1020', '30', '10 20', 'Compilation error'], answer: 0,
      explanation: 'args[0] and args[1] are the Strings "10" and "20", so + concatenates them into "1020".',
      whyWrong: ['', 'Addition needs Integer.parseInt() on both values first.', 'No space is added during concatenation.', 'Joining two Strings with + is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Run as: java Demo (no arguments). What is printed?',
      code: `public class Demo {
    public static void main(String[] args) {
        System.out.println(args.length);
    }
}`,
      options: ['Throws NullPointerException', '0', '1', 'null'], answer: 1,
      explanation: 'With no arguments, the JVM passes an empty array, so args.length is 0.',
      whyWrong: ['args is never null when the program is started normally.', '', 'The class name is not counted.', 'We print the length, and the array exists.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Run as: java Demo "Hello World" Java. What is printed?',
      code: `public class Demo {
    public static void main(String[] args) {
        System.out.println(args.length + " " + args[0]);
    }
}`,
      options: ['3 Hello', '2 "Hello World"', '3 "Hello', '2 Hello World'], answer: 3,
      explanation: 'The quotes group "Hello World" into one argument and are removed by the shell. So there are 2 arguments and args[0] is Hello World.',
      whyWrong: ['The quoted text is a single argument.', 'The shell strips the quotes; they are not part of the String.', 'Quotes are neither split nor kept.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Run as: java Demo (no arguments). What happens?',
      code: `public class Demo {
    public static void main(String[] args) {
        String first = args[0];
        System.out.println(first);
    }
}`,
      options: ['Prints null', 'Prints an empty line', 'Throws ArrayIndexOutOfBoundsException', 'Compilation error'], answer: 2,
      explanation: 'args is an empty array, so index 0 does not exist: ArrayIndexOutOfBoundsException: Index 0 out of bounds for length 0.',
      whyWrong: ['There is no element at index 0 to be null.', 'Nothing is printed; the exception happens first.', '', 'The compiler cannot know how many arguments will be passed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Run as: java Demo 12.5. What happens?',
      code: `public class Demo {
    public static void main(String[] args) {
        int n = Integer.parseInt(args[0]);
        System.out.println(n * 2);
    }
}`,
      options: ['Throws NumberFormatException', 'Prints 25', 'Prints 24', 'Prints 25.0'], answer: 0,
      explanation: '"12.5" is not a valid integer, so Integer.parseInt throws NumberFormatException. Use Double.parseDouble for decimals.',
      whyWrong: ['', 'parseInt does not accept decimals at all.', 'parseInt does not truncate "12.5" to 12; it throws.', 'The result would be an int even if parsing worked.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which of these main method declarations is a valid entry point?',
      options: ['public static int main(String[] args)', 'public static void Main(String[] args)', 'public static void main(String... args)', 'public static void main(String args)'], answer: 2,
      explanation: 'Varargs String... is equivalent to String[] for the main method, so it is a valid entry point.',
      whyWrong: ['main must return void.', 'Java is case-sensitive: the JVM looks for main, not Main.', '', 'The parameter must be a String array, not a single String.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Run as: java Demo 5 3. What is printed?',
      code: `public class Demo {
    public static void main(String[] args) {
        int x = Integer.parseInt(args[0]) + Integer.parseInt(args[1]);
        System.out.println(args[0] + args[1] + x);
    }
}`,
      options: ['16', '538', '88', '53 8'], answer: 1,
      explanation: 'x = 5 + 3 = 8. In the println, args[0] + args[1] is String concatenation "53", then + x gives "538".',
      whyWrong: ['That would need all values added as numbers.', '', 'args[0] + args[1] are Strings, so they are joined, not added.', 'No space is inserted.'],
    },
  ],
  keyDefinitions: [
    { term: 'Command-line argument', meaning: 'A value typed after the class name when starting a program.' },
    { term: 'args', meaning: 'The String[] parameter of main that holds the arguments.' },
    { term: 'args.length', meaning: 'The number of arguments passed; 0 if none.' },
    { term: 'VM option', meaning: 'A JVM setting such as -Xmx512m, placed before the class name; not part of args.' },
    { term: 'NumberFormatException', meaning: 'Thrown when parsing text that is not a valid number.' },
  ],
  importantNotes: [
    'All arguments are Strings — parse them to use as numbers.',
    'args[0] is the first argument, not the class name.',
    'No arguments → empty array (length 0), not null.',
    'Use double quotes to pass a value containing spaces.',
    'IntelliJ: Run → Edit Configurations → Program arguments.',
  ],
  quickRevision: [
    'java ClassName a b c → args = {"a", "b", "c"}.',
    'Check args.length before using args[i].',
    'Integer.parseInt / Double.parseDouble to convert.',
    'Missing argument → ArrayIndexOutOfBoundsException; bad number → NumberFormatException.',
    'main(String... args) is also valid.',
  ],
}
