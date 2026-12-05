import type { Lesson } from '../types'

export const settingUpIntellijIdea: Lesson = {
  slug: 'm1-setting-up-intellij-idea',
  readMinutes: 17,
  kidExplanation:
    'Writing Java in Notepad is like doing homework with only a pencil. IntelliJ IDEA is like a magic school bag: it has a pencil that suggests the next word, an eraser that shows your spelling mistakes in red, a calculator, and a big green "Play" button that runs your program. It even has a magnifying glass (the debugger) that lets you stop your program and look inside, step by step.',
  simplerExplanation:
    'Think of a smart kitchen. In a normal kitchen (Notepad + terminal) you fetch every ingredient, light the stove and watch the clock yourself. In a smart kitchen (IntelliJ) the shelves show what you need, the oven starts with one button, and a camera lets you pause and look inside the oven while the cake bakes. You still cook — the kitchen just helps you.',
  definition:
    'IntelliJ IDEA is an Integrated Development Environment (IDE) by JetBrains for Java and other JVM languages. It combines an editor with code completion and error highlighting, a project/build system (IntelliJ build, Maven or Gradle), a run tool that calls javac and java for you, a debugger, refactoring tools and version control. The free Community features are enough for core Java. Each project is linked to a Project SDK — the JDK used to compile and run its code.',
  why: [
    'Almost every Java team in IT companies uses IntelliJ IDEA (or Eclipse/VS Code). You are expected to be productive in an IDE from day one.',
    'Errors are shown while you type, so you fix compile errors before you even run.',
    'Code completion and live templates (psvm, sout) save a lot of typing and prevent spelling mistakes in long names.',
    'The debugger is the fastest way to understand a bug — far better than adding print statements everywhere.',
    'Safe refactoring (rename, extract method) updates every usage in the project at once.',
  ],
  realWorld: {
    title: 'A car dashboard',
    text: 'You can drive a car without a dashboard, but you would not know your speed, fuel or engine warnings. IntelliJ is the dashboard for your code: warnings light up (red/yellow underlines), the speedometer shows what is happening (run console), and the debugger is like a mechanic pausing the engine to check each part.',
  },
  internal: [
    'Install: download from jetbrains.com/idea or use JetBrains Toolbox App (easiest for updates). Up to version 2025.2 there was a separate free "Community Edition" download. From 2025.3 JetBrains ships one unified IntelliJ IDEA; without a subscription you still get all the former Community features free, which is everything needed for core Java. Ultimate (paid) adds Spring, database and web tooling.',
    'New project: File → New → Project → choose "Java". Give a Name and Location, Build system = IntelliJ (simplest for learning; choose Maven or Gradle for real projects), select the JDK, and optionally tick "Add sample code".',
    'JDK / SDK selection: the JDK dropdown lists JDKs IntelliJ found on your machine. "Add JDK from disk" lets you point to an existing JDK folder (e.g. your JAVA_HOME). "Download JDK" can install, for example, Eclipse Temurin 21 for you. Change it later under File → Project Structure → Project → SDK, and Language level.',
    'Project layout (IntelliJ build system): src/ is the source root (blue folder) where your .java files and packages go; .idea/ holds IDE settings; compiled classes go to out/production/<ProjectName>. With Maven the source root is src/main/java and output goes to target/classes.',
    'Running: click the green triangle next to main (or press Shift+F10 / Ctrl+R on macOS). IntelliJ compiles changed files with javac, then launches java with the right classpath. Output appears in the Run tool window at the bottom. A Run Configuration is saved so you can rerun it.',
    'Debugging: click the gutter next to a line number to set a breakpoint (red dot). Start with the bug icon (Shift+F9 / Ctrl+D on macOS). Execution pauses at the breakpoint; the Debug window shows variables, the call stack (Frames) and lets you step line by line or evaluate expressions.',
    'Live templates: type psvm + Tab → public static void main(String[] args) {}. Type sout + Tab → System.out.println();. Type fori + Tab → a for loop. Type main + Tab also works in recent versions.',
  ],
  syntax: {
    code: `# Useful shortcuts   (Windows/Linux  |  macOS)
# Search everywhere        Shift Shift      | Shift Shift
# Find action              Ctrl+Shift+A     | Cmd+Shift+A
# Code completion          Ctrl+Space       | Ctrl+Space
# Quick fix / suggestions  Alt+Enter        | Option+Enter
# Run current file         Ctrl+Shift+F10   | Ctrl+Shift+R
# Re-run last config       Shift+F10        | Ctrl+R
# Debug last config        Shift+F9         | Ctrl+D
# Reformat code            Ctrl+Alt+L       | Cmd+Option+L
# Comment line             Ctrl+/           | Cmd+/
# Duplicate line           Ctrl+D           | Cmd+D
# Delete line              Ctrl+Y           | Cmd+Backspace
# Rename (refactor)        Shift+F6         | Shift+F6
# Go to declaration        Ctrl+B           | Cmd+B
#
# Debugger
# Toggle breakpoint        Ctrl+F8          | Cmd+F8
# Step over / into / out   F8 / F7 / Shift+F8 (same on macOS)
# Resume program           F9               | Cmd+Option+R
# Evaluate expression      Alt+F8           | Option+F8`,
    note: 'These are the default keymaps. Find any shortcut with Find Action (Ctrl+Shift+A / Cmd+Shift+A) — it shows the key next to each action.',
  },
  example: {
    title: 'A program to run and debug in IntelliJ',
    code: `public class IdeCheck {
    public static void main(String[] args) {
        System.out.println("Running on Java " + System.getProperty("java.specification.version"));
        int total = 0;
        for (int i = 1; i <= 3; i++) {
            total = total + i;
            System.out.println("i = " + i + ", total = " + total);
        }
        System.out.println("Final total: " + total);
    }
}`,
    output: `Running on Java 21
i = 1, total = 1
i = 2, total = 3
i = 3, total = 6
Final total: 6`,
    lineByLine: [
      { lines: '1', text: 'Right-click src → New → Java Class → type IdeCheck. IntelliJ creates IdeCheck.java with the class already written.' },
      { lines: '2', text: 'Type psvm and press Tab — IntelliJ writes this whole main signature for you. A green Run arrow appears in the gutter.' },
      { lines: '3', text: 'Type sout + Tab for System.out.println. java.specification.version shows the major Java version of the Project SDK (21 if you selected JDK 21) — a quick check that the right SDK is used.' },
      { lines: '4', text: 'A variable to collect the sum. Put a breakpoint on line 6 to watch it change.' },
      { lines: '5', text: 'Type fori + Tab to generate a for loop. It runs with i = 1, 2, 3.' },
      { lines: '6', text: 'Breakpoint here: when paused, the Variables pane shows i and total. Press F8 (Step Over) to go to the next line and watch total update.' },
      { lines: '7', text: 'Prints the current values on each loop iteration.' },
      { lines: '9', text: 'After the loop, prints the final sum 1 + 2 + 3 = 6.' },
    ],
  },
  execution: [
    'Open IntelliJ → New Project → Java, Build system IntelliJ, JDK 21 → Create.',
    'Right-click src → New → Java Class → IdeCheck, and type the code (use psvm, sout, fori).',
    'Click the green arrow next to main → Run \'IdeCheck.main()\'. IntelliJ compiles IdeCheck.java into out/production/<Project>/IdeCheck.class.',
    'IntelliJ starts the JDK\'s java with that output folder on the classpath. The Run window shows the full command line at the top and then the program output.',
    'To debug: click the gutter at line 6 to add a red breakpoint, then click the bug icon (Debug). The program pauses at line 6 with i = 1, total = 0.',
    'Press F8 to step over: total becomes 1. Press F9 to resume until the breakpoint is hit again, and so on.',
    'When main finishes, the console shows "Process finished with exit code 0".',
  ],
  diagram: {
    title: 'What the Run button does',
    ascii: `  [ Editor: IdeCheck.java ]
           |  click Run (Shift+F10)
           v
  [ Build ]  javac (Project SDK 21) -> out/production/App/IdeCheck.class
           |
           v
  [ Run ]    <JDK>/bin/java -cp out/production/App IdeCheck
           |
           v
  [ Run tool window ]  program output + "exit code 0"

  Debug (Shift+F9) = same, but JVM started with a debug agent,
  so IntelliJ can pause at breakpoints and show variables.`,
  },
  mistakes: [
    { mistake: '"Project JDK is not defined" banner, or red code everywhere even though the code is correct.', fix: 'Set the SDK: File → Project Structure → Project → SDK, choose or download a JDK.' },
    { mistake: 'Creating the .java file outside the src folder, so there is no Run arrow.', fix: 'Put classes inside the source root (blue src folder). Right-click a folder → Mark Directory as → Sources Root if needed.' },
    { mistake: 'Using a language feature (e.g. records, text blocks) and getting "not supported at language level 8".', fix: 'Project Structure → Project → Language level: set it to match your SDK (e.g. 21).' },
    { mistake: 'Adding print statements everywhere instead of using the debugger.', fix: 'Set a breakpoint, run in Debug mode, and inspect variables. Use conditional breakpoints (right-click the red dot) inside loops.' },
    { mistake: 'Running an old Run Configuration for a different class and wondering why output does not change.', fix: 'Use the green arrow next to the main method you want, or Ctrl+Shift+F10 (Ctrl+Shift+R on macOS) to run the current file.' },
  ],
  realTimeUsage: [
    'Teams open company projects with File → Open on the pom.xml or build.gradle; IntelliJ imports the Maven/Gradle project and downloads dependencies.',
    'Developers debug failing API requests by putting breakpoints in Spring controllers and stepping through service code.',
    'Built-in Git integration is used daily for commits, branches, diffs and resolving merge conflicts.',
    'Refactorings like Rename (Shift+F6) and Extract Method are used to clean code safely across hundreds of files.',
    'Inspections and "Reformat Code" keep code consistent with the team style before raising a pull request.',
  ],
  interview: [
    {
      q: 'Which IDE do you use, and how do you debug a Java program in it?',
      a: 'IntelliJ IDEA. I set a breakpoint by clicking the gutter, start the program in Debug mode, and when it pauses I inspect variables and the call stack. I use Step Over (F8) to go line by line, Step Into (F7) to go inside a method, Step Out (Shift+F8) to return, Resume (F9) to continue, and Evaluate Expression (Alt+F8) to test values. For loops I use conditional breakpoints so it only stops when, say, i == 500.',
      followUps: ['What is a conditional breakpoint?', 'How do you debug an application running on a remote server?'],
    },
    {
      q: 'What is the difference between Step Over and Step Into?',
      a: 'Step Over executes the current line completely — if it calls a method, the whole method runs — and stops at the next line. Step Into enters the method being called on that line so you can debug it line by line. Step Out finishes the current method and returns to the caller.',
      followUps: ['What is Force Step Into?', 'How do you skip library code while stepping?'],
    },
    {
      q: 'What is the Project SDK in IntelliJ, and how is it different from JAVA_HOME?',
      a: 'The Project SDK is the JDK IntelliJ uses to compile and run that specific project. It is configured per project in Project Structure and can differ from the system JAVA_HOME. That is how one IDE can open a Java 8 project and a Java 21 project side by side. Maven/Gradle builds run from the terminal still use JAVA_HOME (or toolchains).',
      followUps: ['What is the language level?', 'What happens if the SDK is lower than the language level?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In IntelliJ IDEA, what does typing "sout" and pressing Tab produce?',
      options: ['System.out.println();', 'public static void main(String[] args)', 'String output;', 'A for loop'], answer: 0,
      explanation: 'sout is a live template that expands to System.out.println();.',
      whyWrong: ['', 'That is psvm (or main).', 'There is no such template.', 'That is fori.'],
    },
    {
      difficulty: 'BASIC', question: 'Which live template generates the main method?',
      options: ['sout', 'fori', 'psvm', 'iter'], answer: 2,
      explanation: 'psvm = public static void main.',
      whyWrong: ['sout prints.', 'fori creates an index-based for loop.', '', 'iter creates an enhanced for loop.'],
    },
    {
      difficulty: 'BASIC', question: 'What is a breakpoint?',
      options: ['A line where the program crashes', 'A marker where the debugger pauses execution', 'A compile error', 'A comment that stops compilation'], answer: 1,
      explanation: 'A breakpoint tells the debugger to pause before that line runs, so you can inspect state.',
      whyWrong: ['Crashes are exceptions, not breakpoints.', '', 'Breakpoints have nothing to do with compile errors.', 'Comments are ignored by the compiler.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Paused on a line that calls calculateTax(), you want to go INSIDE calculateTax(). Which action?',
      options: ['Step Over (F8)', 'Resume (F9)', 'Step Out (Shift+F8)', 'Step Into (F7)'], answer: 3,
      explanation: 'Step Into enters the called method.',
      whyWrong: ['Step Over runs the whole method and stops at the next line.', 'Resume runs until the next breakpoint.', 'Step Out leaves the current method.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Where do you change the JDK used by an IntelliJ project?',
      options: ['Settings → Editor → Font', 'File → Project Structure → Project → SDK', 'Run → Stop', 'VCS → Commit'], answer: 1,
      explanation: 'Project Structure holds the Project SDK and Language level.',
      whyWrong: ['That controls the editor font.', '', 'That stops a running program.', 'That is for version control.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'You use a record class but IntelliJ says "Records are not supported at language level 8", while the SDK is 21. What should you change?',
      options: ['Reinstall IntelliJ', 'The project Language level', 'The editor theme', 'Delete the src folder'], answer: 1,
      explanation: 'Language level controls which Java features the compiler accepts. Set it to 21 (or "SDK default").',
      whyWrong: ['The IDE is fine; the setting is wrong.', '', 'Themes only change colours.', 'That deletes your code.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Paused at a breakpoint on line 5, what is the value of total?',
      code: `1 int total = 0;
2 for (int i = 1; i <= 4; i++) {
3     total += i;
4 }
5 System.out.println(total);`,
      options: ['4', '6', '10', '0'], answer: 2,
      explanation: 'The program pauses BEFORE line 5 runs, but after the loop finished: 1+2+3+4 = 10.',
      whyWrong: ['4 is the last value of i, not total.', '6 is the sum of only 1..3.', '', 'The loop has already run.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A loop runs 10,000 times and fails only when id == 7342. Best debugger technique?',
      options: ['Press F8 10,000 times', 'Add a conditional breakpoint with condition id == 7342', 'Restart the IDE', 'Remove all breakpoints and use Run'], answer: 1,
      explanation: 'Right-click a breakpoint and add a condition — the debugger pauses only when it is true.',
      whyWrong: ['Possible but extremely slow.', '', 'Restarting does not help find the bug.', 'Without breakpoints you cannot inspect state.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'When you click Run on a plain IntelliJ (non-Maven) Java project, what actually happens?',
      options: ['IntelliJ interprets the .java file directly without compiling', 'IntelliJ compiles with the Project SDK\'s javac and runs java with the output folder on the classpath', 'IntelliJ sends the code to a JetBrains server', 'IntelliJ converts Java to JavaScript'], answer: 1,
      explanation: 'The IDE automates javac + java. The first line in the Run window shows the exact java command used.',
      whyWrong: ['The code is compiled into out/production first.', '', 'Everything runs locally.', 'Java is not converted to JavaScript.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Two projects need Java 8 and Java 21. How do you handle this in IntelliJ?',
      options: ['Install two copies of IntelliJ', 'Change JAVA_HOME each time you switch windows', 'Set a different Project SDK for each project', 'It is impossible'], answer: 2,
      explanation: 'Each project has its own SDK setting, so both can be open at once.',
      whyWrong: ['One IntelliJ can manage many JDKs.', 'The IDE does not need JAVA_HOME changes per project.', '', 'It is a normal, everyday setup.'],
    },
  ],
  keyDefinitions: [
    { term: 'IDE', meaning: 'Integrated Development Environment — editor, build, run and debug tools in one application.' },
    { term: 'Project SDK', meaning: 'The JDK IntelliJ uses to compile and run a project.' },
    { term: 'Language level', meaning: 'Which Java language features the compiler should accept for the project.' },
    { term: 'Live template', meaning: 'A short abbreviation (psvm, sout, fori) that expands to code.' },
    { term: 'Breakpoint', meaning: 'A marker where the debugger pauses the program before running that line.' },
    { term: 'Run Configuration', meaning: 'Saved settings (main class, JDK, arguments) used to run or debug a program.' },
  ],
  importantNotes: [
    'The free features (formerly Community Edition) are enough for core Java.',
    'Keep .java files inside the source root (src, or src/main/java for Maven).',
    'Program arguments are set in Run → Edit Configurations → Program arguments.',
    'Debugging beats println: breakpoints + F8/F7 + Evaluate Expression.',
  ],
  quickRevision: [
    'New Project → Java → choose build system and JDK → Create.',
    'psvm, sout, fori + Tab; Alt+Enter fixes almost anything.',
    'Run: green arrow / Shift+F10; Debug: bug icon / Shift+F9.',
    'F8 over, F7 into, Shift+F8 out, F9 resume.',
    'Project SDK and Language level are in Project Structure.',
  ],
}
