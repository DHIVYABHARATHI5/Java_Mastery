import type { Lesson } from '../types'

export const understandingMainMethod: Lesson = {
  slug: 'm1-understanding-main-method',
  readMinutes: 20,
  kidExplanation:
    'Every race needs a starting line. When the whistle blows, all runners start from the same place. In Java, the main method is the starting line of your program. When you type "java MyProgram", the JVM (the referee) looks for a method with the exact name main and starts running from there. If it cannot find the starting line, the race does not begin.',
  simplerExplanation:
    'Think of the front door of a house. A house may have many rooms (methods), but guests always come in through the front door first. "public" means the door is open to visitors, "static" means you can walk in without anyone opening the house first, "void" means the guest does not have to bring anything back, and "String[] args" is a basket where the guest can carry small notes (words typed after the program name).',
  definition:
    'The main method is the entry point of a standalone Java application. The classic signature is public static void main(String[] args): public so the JVM can access it from outside the class, static so it can be called without creating an object, void because it returns nothing to the JVM, main because the launcher looks for that exact name, and String[] args to receive command-line arguments. Since Java 25 (JEP 512), the launcher also accepts instance main methods and a main without parameters, e.g. void main().',
  why: [
    '"Explain public static void main(String[] args)" is one of the most frequently asked Java fresher interview questions.',
    'Trick questions are common: Can main be overloaded? Can it be private? Can it be final? What if static is missing? You must know each answer.',
    'Command-line arguments (args) are how batch jobs, tools and scripts receive input such as file names or dates.',
    'Modern Java (25) changed the rules for beginners — knowing both the classic and the new rules shows you are up to date.',
  ],
  realWorld: {
    title: 'The reception desk of an office',
    text: 'Every visitor to an office goes to the reception desk first (main). The desk is open to the public (public), it exists even before any employee arrives (static — no object needed), the receptionist does not hand you anything back as a result (void), and you can hand over papers when you arrive (args). There may be other desks also named "reception" in different departments (overloaded main), but visitors from outside are always sent to the official one.',
  },
  internal: [
    'public: the java launcher calls main from outside your class (via JNI and reflection), so it must be accessible. In classic Java (up to 24) main MUST be public; if it is not, you get "Main method not found in class X".',
    'static: when the program starts, no object of your class exists. A static method belongs to the class, so the JVM can call ClassName.main(args) without "new". Without static (Java 8 – 20, or 21 – 24 without preview), the code compiles but the launcher prints "Error: Main method is not static in class X, please define the main method as: public static void main(String[] args)".',
    'void: main returns nothing. To report success or failure to the operating system, call System.exit(code) — 0 means success, non-zero means error. A main declared as int main() is "Main method must return a value of type void".',
    'main: just an identifier, but the launcher searches for exactly this name (case-sensitive). Main or MAIN will not be found.',
    'String[] args: the words typed after the class name, split by spaces. "java App Ravi 25" → args[0] = "Ravi", args[1] = "25" (always Strings; convert with Integer.parseInt). With no arguments, args is an empty array (length 0), never null. args[0] is the first argument — NOT the program name as in C.',
    'Valid variations of the classic form: String[] args, String args[], String... args (varargs); any parameter name (String[] a); modifiers in any order (static public void main); extra modifiers final, synchronized and strictfp are allowed; it may declare throws Exception. A main can also be in an interface, enum or record.',
    'Overloading: you may write other methods called main with different parameters (main(int x), main(String s)). They are ordinary methods; the launcher only uses the entry-point signature. You can call the overloads yourself from main.',
    'Inheritance: a static main is inherited. If class Child extends Parent and only Parent has main, "java Child" runs Parent\'s main. If Child declares its own main, it hides the parent one (static methods are hidden, not overridden).',
    'Java 21 – 25 instance main methods: Java 21 previewed "Unnamed Classes and Instance Main Methods" (JEP 445, needs --enable-preview). It was previewed again in 22, 23 and 24 (JEPs 463, 477, 495) and became final in Java 25 as "Compact Source Files and Instance Main Methods" (JEP 512). Now main may be non-static, non-public (but not private) and may have no parameters. If the chosen main is an instance method, the launcher creates the object using the no-argument constructor and then calls main. If a class has both main(String[]) and main(), the String[] version is chosen.',
    'Compact source files (Java 25): a file may contain just "void main() { IO.println("Hi"); }" with no class declaration. The compiler wraps it in an implicitly declared final class named after the file, and automatically imports the whole java.base module. IO (java.lang.IO) offers println, print and readln for beginners. Production code and most interviews still use the classic public static void main(String[] args).',
  ],
  syntax: {
    code: `// Classic entry point (works in every Java version)
public static void main(String[] args) { }

// Also valid classic forms
public static void main(String... args) { }
static public void main(String args[]) { }
public static final synchronized void main(final String[] a) { }
public static void main(String[] args) throws Exception { }

// Java 25+ (JEP 512) -- also accepted by the launcher
void main(String[] args) { }   // instance main
void main() { }                // instance main, no parameters
static void main() { }         // static, no parameters`,
    note: 'NOT valid entry points in any version: private main, int main(...), main(String args) with a single String, or misspelled Main. In Java 21 – 24 the instance forms need --enable-preview.',
  },
  example: {
    title: 'main with command-line arguments and overloads (run: java MainDemo Java 21)',
    code: `public class MainDemo {
    public static void main(String[] args) {
        System.out.println("JVM called main(String[] args)");
        System.out.println("Argument count: " + args.length);
        for (String arg : args) {
            System.out.println("Argument: " + arg);
        }
        main(42);
        System.out.println(main("Ravi"));
    }

    public static void main(int number) {
        System.out.println("Overloaded main(int) got " + number);
    }

    static String main(String name) {
        return "Overloaded main(String) returned Hi " + name;
    }
}`,
    output: `JVM called main(String[] args)
Argument count: 2
Argument: Java
Argument: 21
Overloaded main(int) got 42
Overloaded main(String) returned Hi Ravi`,
    lineByLine: [
      { lines: '1', text: 'Save as MainDemo.java. Compile with "javac MainDemo.java" and run with "java MainDemo Java 21". The output shown is for those two arguments.' },
      { lines: '2', text: 'The real entry point. The JVM calls only this method, passing the arguments as a String array: {"Java", "21"}.' },
      { lines: '3', text: 'Proves the JVM started here.' },
      { lines: '4', text: 'args.length is 2. Run without arguments and it prints 0 — args is an empty array, not null.' },
      { lines: '5-7', text: 'An enhanced for loop prints every argument. Note "21" is the String "21", not the number 21.' },
      { lines: '8', text: 'Calls our overloaded main(int) like any normal static method.' },
      { lines: '9', text: 'Calls main(String) — a different overload — and prints the String it returns.' },
      { lines: '12-14', text: 'An overload of main with an int parameter. Legal, but the JVM never calls it automatically.' },
      { lines: '16-18', text: 'Another overload: package-private, returns a String. Overloads can have any modifiers and return type; only the parameter list must differ.' },
    ],
  },
  execution: [
    'You type "java MainDemo Java 21". The launcher starts the JVM and loads and links MainDemo.',
    'Before initializing the class, the launcher looks up the entry point public static void main(String[] args). Found.',
    'MainDemo is initialized (static fields/blocks would run now), then the launcher builds the array {"Java", "21"} and calls main on the "main" thread.',
    'Lines 3-7 print the header, the count (2) and each argument.',
    'Line 8 calls main(int) → prints "Overloaded main(int) got 42".',
    'Line 9 calls main(String), which returns a String that is printed.',
    'main(String[]) returns, no other threads are running, and the JVM exits with status 0.',
  ],
  diagram: {
    title: 'How the launcher finds main',
    ascii: `  java MainDemo Java 21
        |
        v
  load MainDemo --> find entry point
        |
        +-- Java 8-24: public static void main(String[])  only
        |
        +-- Java 25+ : 1) main(String[])  else  2) main()
        |              static? call it directly
        |              instance? new MainDemo() then call
        v
  main(args)   args = ["Java", "21"]
        |
        v
  returns --> JVM exits (status 0, or System.exit(n))`,
  },
  mistakes: [
    { mistake: 'Writing "public void main(String[] args)" (no static) on Java 8 – 24.', fix: 'It compiles, but the launcher refuses to run it. Add static — or, on Java 25+, this instance main is allowed.' },
    { mistake: 'Writing "Public Static Void Main" or "main(string[] args)".', fix: 'Everything is case-sensitive: public static void main(String[] args).' },
    { mistake: 'Accessing args[0] when no arguments were given.', fix: 'Throws ArrayIndexOutOfBoundsException. Check args.length first.' },
    { mistake: 'Treating args as numbers: int age = args[1];', fix: 'args are always Strings. Convert: int age = Integer.parseInt(args[1]);' },
    { mistake: 'Thinking args[0] is the program name (like C).', fix: 'In Java args[0] is the first user argument; the class name is not included.' },
    { mistake: 'Making main private.', fix: 'private main is never an entry point (in any version). Use public static void main.' },
  ],
  realTimeUsage: [
    'Spring Boot applications start from a main method that calls SpringApplication.run(App.class, args); args can override properties, e.g. --server.port=9090.',
    'Batch jobs and schedulers run "java -jar report.jar 2024-12-31" and read the date from args.',
    'Command-line tools (Maven, Gradle wrappers, Kafka tools) are Java programs with a main method that parse args.',
    'Exit codes from System.exit() tell CI pipelines and shell scripts whether a job succeeded.',
    'Java 25 compact source files with void main() are used for quick scripts, demos and teaching.',
  ],
  interview: [
    {
      q: 'Explain each keyword in public static void main(String[] args).',
      a: 'public — the JVM must be able to call it from outside the class. static — the JVM calls it without creating an object, because none exists at startup. void — it returns nothing to the JVM; exit status is set with System.exit. main — the name the launcher looks for. String[] args — command-line arguments as an array of Strings; empty if none are passed. Since Java 25, instance and parameterless main methods are also allowed as entry points, but this classic form is still the standard.',
      followUps: ['Why is main static?', 'Can we change String[] args to String... args?', 'Can main be final or synchronized?'],
    },
    {
      q: 'Can we overload the main method? Can we override it?',
      a: 'Yes, main can be overloaded — you can declare main(int), main(String) etc. — but the JVM only calls the entry-point signature; the others run only if you call them. A static main cannot be overridden; if a subclass declares the same static main, it hides the parent\'s. Running "java Child" uses Child\'s main if it has one, otherwise the inherited one from Parent.',
      followUps: ['What is method hiding?', 'Which main runs if only the parent declares it?'],
    },
    {
      q: 'What happens if main is not static?',
      a: 'In Java 8 through 20 (and 21 – 24 without --enable-preview) the class compiles, but running it fails with "Error: Main method is not static in class X, please define the main method as: public static void main(String[] args)". In Java 25 (JEP 512, final) a non-static main is a valid instance main method: the launcher creates an object using the class\'s non-private no-argument constructor and then calls main.',
      followUps: ['What if the class has no no-arg constructor?', 'What are compact source files?'],
    },
    {
      q: 'Can a Java program run without a main method?',
      a: 'A standalone application launched with the java command needs a main method. Before Java 7, a static block could print something before the "main not found" error; since Java 7 the launcher checks for main before initializing the class, so the static block does not run. Code inside frameworks and servers (servlets, JUnit tests, Android activities) runs without your own main because the container\'s main calls your code.',
      followUps: ['When does a static block run?', 'Who calls a servlet\'s methods?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Why is the main method static?',
      options: ['So it runs faster', 'So the JVM can call it without creating an object', 'So it cannot be overloaded', 'So it can return a value'], answer: 1,
      explanation: 'At startup no object exists. A static method belongs to the class and can be called directly.',
      whyWrong: ['static is not about speed.', '', 'Static methods can be overloaded.', 'main returns void.'],
    },
    {
      difficulty: 'BASIC', question: 'What is args.length when you run "java App" with no arguments?',
      options: ['null', '1', '0', 'It throws an exception'], answer: 2,
      explanation: 'The JVM passes an empty array, so length is 0.',
      whyWrong: ['args is never null when started by the launcher.', 'The class name is not part of args.', '', 'Reading length of an empty array is fine.'],
    },
    {
      difficulty: 'BASIC', question: 'Which is a valid classic main signature?',
      options: ['public void main(String[] args)', 'public static int main(String[] args)', 'public static void Main(String[] args)', 'static public void main(String... args)'], answer: 3,
      explanation: 'Modifier order can change and varargs String... is equivalent to String[].',
      whyWrong: ['Missing static (only accepted as an instance main in Java 25+).', 'Return type must be void.', 'Main with capital M is a different name.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Run as "java Calc 10 20". What is printed?',
      code: `public class Calc {
    public static void main(String[] args) {
        System.out.println(args[0] + args[1]);
    }
}`,
      options: ['30', '1020', 'Compile error', 'ArrayIndexOutOfBoundsException'], answer: 1,
      explanation: 'Arguments are Strings, so + concatenates "10" and "20". Use Integer.parseInt to add them.',
      whyWrong: ['That would need Integer.parseInt on both.', '', 'String + String compiles fine.', 'Two arguments were given, so indices 0 and 1 exist.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed by "java Test"?',
      code: `public class Test {
    public static void main(String[] args) {
        System.out.print("A");
        main(5);
    }
    public static void main(int x) {
        System.out.print("B" + x);
    }
}`,
      options: ['A', 'AB5', 'B5A', 'Compile error: duplicate main'], answer: 1,
      explanation: 'main is overloaded legally. The JVM calls main(String[]) which prints A, then calls main(int) which prints B5.',
      whyWrong: ['main(5) is called explicitly, so B5 is printed too.', '', 'The JVM starts with main(String[]), so A is first.', 'Different parameter lists make it a valid overload.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which modifier is NOT allowed on a classic entry-point main?',
      options: ['final', 'synchronized', 'private', 'strictfp'], answer: 2,
      explanation: 'The entry point must be accessible to the launcher; private main is never chosen.',
      whyWrong: ['final static void main is allowed.', 'synchronized is allowed.', '', 'strictfp is allowed (redundant since Java 17, but compiles).'],
    },
    {
      difficulty: 'ADVANCED', question: 'On Java 17, this compiles. What happens on "java Demo"?',
      code: `public class Demo {
    public void main(String[] args) {
        System.out.println("Hi");
    }
}`,
      options: ['Prints Hi', 'Compile error', 'Error: Main method is not static in class Demo', 'Prints nothing and exits normally'], answer: 2,
      explanation: 'Before instance main methods were final (Java 25), the launcher requires main to be static. On Java 25 the same code prints Hi.',
      whyWrong: ['That is the Java 25+ behaviour.', 'A non-static method named main is perfectly legal code.', '', 'The launcher reports an error and exits with a non-zero status.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In which Java version did instance main methods and compact source files become a FINAL (non-preview) feature?',
      options: ['Java 21', 'Java 23', 'Java 17', 'Java 25'], answer: 3,
      explanation: 'Previewed in 21 (JEP 445), 22, 23 and 24; finalized in Java 25 by JEP 512.',
      whyWrong: ['Java 21 had the first preview, requiring --enable-preview.', 'Java 23 was the third preview.', 'Java 17 had no such feature.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Parent has public static void main; Child extends Parent and has no main. What does "java Child" do?',
      options: ['Runs Parent\'s main (static methods are inherited)', 'Error: Main method not found in class Child', 'Compile error', 'Runs Child\'s constructor only'], answer: 0,
      explanation: 'Static methods are inherited, so the launcher finds main through Child and runs it.',
      whyWrong: ['', 'The inherited main counts as Child\'s main.', 'Nothing illegal in this code.', 'No object is created for a static main.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Since Java 7, what happens when a class has a static block but no main method, and you run it with "java"?',
      options: ['The static block runs, then the program exits normally', 'The static block runs, then a "main not found" error', 'Only the "Main method not found" error is shown; the static block does not run', 'Compile error'], answer: 2,
      explanation: 'Since Java 7 the launcher checks for main before initializing the class, so the static block is never executed.',
      whyWrong: ['A launch without main always fails.', 'That was the behaviour of Java 6 and earlier.', '', 'A class without main compiles fine.'],
    },
  ],
  keyDefinitions: [
    { term: 'Entry point', meaning: 'The method the JVM calls first: main.' },
    { term: 'Command-line arguments', meaning: 'Words typed after the class name, received in String[] args.' },
    { term: 'Overloading main', meaning: 'Declaring other methods named main with different parameters; the JVM ignores them.' },
    { term: 'Instance main method', meaning: 'A non-static main (Java 25+); the launcher creates an object and calls it.' },
    { term: 'Compact source file', meaning: 'Java 25+ file with methods but no class declaration; wrapped in an implicit class.' },
    { term: 'Exit status', meaning: 'Number returned to the OS; set with System.exit(n), 0 = success.' },
  ],
  importantNotes: [
    'Classic entry point: public static void main(String[] args) — works in every version.',
    'args is never null when launched by java; it is empty if no arguments are given.',
    'main can be overloaded, but only the entry-point form is called by the JVM.',
    'Instance / no-arg main: preview in 21 – 24, final in Java 25 (JEP 512).',
    'private main and non-void main are never entry points.',
  ],
  quickRevision: [
    'public = accessible, static = no object needed, void = returns nothing, main = name, args = inputs.',
    'Valid: String[] args, String args[], String... args, any modifier order, final/synchronized.',
    'Missing static before Java 25 → "Main method is not static" at run time.',
    'Overload: yes. Override: no (static methods are hidden).',
    'Java 25: void main() { IO.println("Hi"); } is a complete program.',
  ],
}
