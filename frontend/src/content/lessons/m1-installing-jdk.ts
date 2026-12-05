import type { Lesson } from '../types'

export const installingJdk: Lesson = {
  slug: 'm1-installing-jdk',
  javaVersion: '21 LTS',
  readMinutes: 16,
  kidExplanation:
    'Before you can bake a cake, you need an oven and baking tools in your kitchen. Installing the JDK is like bringing the oven and tools home. Then you must tell everyone in the house where the kitchen is, so they can find it. That is what JAVA_HOME and PATH do — they are little signboards that tell your computer "the Java tools are kept HERE".',
  simplerExplanation:
    'Think of a new phone app. You download it (install the JDK), then you put its icon on your home screen so you can open it with one tap (add it to PATH). If the icon is missing, the app is still on your phone, but you cannot find it easily — that is exactly the "javac is not recognized" error. Typing "java -version" is like opening the app once to check it really works.',
  definition:
    'Installing the JDK (Java Development Kit) means putting the Java compiler (javac), the launcher (java) and the other tools plus the standard library on your computer. Two environment variables make it usable: JAVA_HOME points to the JDK root folder (used by tools like Maven, Gradle and IDEs), and PATH must include JAVA_HOME/bin so the terminal can find the java and javac commands. You verify the setup with "java -version" and "javac -version".',
  why: [
    'You cannot compile Java without a JDK — a plain runtime cannot run javac.',
    'Wrong PATH or JAVA_HOME is the number-one setup problem for beginners and for new joiners in IT companies.',
    'Projects are pinned to a Java version (e.g. 17 or 21). You must know how to install the right version and switch between versions.',
    'Maven, Gradle, Tomcat and IDEs read JAVA_HOME. If it points to the wrong place, builds fail with confusing errors.',
    'Interviewers sometimes ask what JAVA_HOME and PATH are, and which JDK vendor/version you use.',
  ],
  realWorld: {
    title: 'A new employee\'s desk',
    text: 'The company gives you a laptop full of tools (installing the JDK). The office directory says which floor the tools are on (JAVA_HOME). The lift buttons let you reach that floor quickly from anywhere (PATH). Your first day, you test your access card at the door ("java -version"). If the card works, you are ready.',
  },
  internal: [
    'Choose a version: use an LTS (Long-Term Support) release — Java 21 is the most widely used modern LTS in companies, and Java 25 (Sept 2025) is the newest LTS. Avoid non-LTS versions (22, 23, 24) for real projects because they get updates for only six months.',
    'Choose a vendor (distribution): Eclipse Temurin (from Adoptium, free and open source — recommended for learning), Oracle JDK (check Oracle\'s license terms for production), Amazon Corretto, Microsoft Build of OpenJDK, Azul Zulu. All are built from the same OpenJDK source and behave the same for learning.',
    'Windows: download the .msi installer for x64 from adoptium.net, run it, and tick "Set JAVA_HOME variable" and "Add to PATH". Default folder: C:\\Program Files\\Eclipse Adoptium\\jdk-21.x.x-hotspot. To do it manually: System Properties → Environment Variables → New system variable JAVA_HOME = that folder, then edit Path and add %JAVA_HOME%\\bin. Open a NEW Command Prompt afterwards.',
    'macOS: download the .pkg (choose aarch64 for Apple Silicon M1/M2/M3, x64 for Intel) or run "brew install --cask temurin@21". JDKs go into /Library/Java/JavaVirtualMachines. Set JAVA_HOME in ~/.zshrc with: export JAVA_HOME=$(/usr/libexec/java_home -v 21).',
    'Linux (Ubuntu/Debian): "sudo apt install openjdk-21-jdk" installs into /usr/lib/jvm/java-21-openjdk-amd64. Use "sudo update-alternatives --config java" (and javac) to switch versions. Set JAVA_HOME in ~/.bashrc. SDKMAN (sdk install java 21.0.x-tem) works on Linux and macOS and makes switching versions easy.',
    'JAVA_HOME must point to the JDK ROOT folder (the one that contains bin, lib, conf) — not to the bin folder itself.',
    'PATH is searched from left to right; the first java found wins. On Windows, the Oracle installer may add C:\\Program Files\\Common Files\\Oracle\\Java\\javapath early in PATH, which can hide another JDK you install later.',
    'Verify with "java -version" (runtime) and "javac -version" (compiler). Both should show the same major version. If java works but javac is "not recognized", you have only a runtime on PATH or PATH points to the wrong folder.',
  ],
  syntax: {
    code: `# ---- verify (all operating systems) ----
java -version
javac -version
echo $JAVA_HOME          # macOS / Linux
echo %JAVA_HOME%         # Windows Command Prompt

# ---- macOS (Homebrew) ----
brew install --cask temurin@21
export JAVA_HOME=$(/usr/libexec/java_home -v 21)   # add to ~/.zshrc

# ---- Linux (Ubuntu/Debian) ----
sudo apt update
sudo apt install openjdk-21-jdk
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64  # add to ~/.bashrc
export PATH=$JAVA_HOME/bin:$PATH
sudo update-alternatives --config java   # switch versions

# ---- Windows (PowerShell) ----
winget install EclipseAdoptium.Temurin.21.JDK
where java               # shows which java.exe is found first`,
    note: 'After changing environment variables, always open a NEW terminal window. Old windows keep the old values.',
  },
  example: {
    title: 'Check your Java setup from code',
    code: `import javax.tools.ToolProvider;

public class SetupCheck {
    public static void main(String[] args) {
        System.out.println("Java version  : " + System.getProperty("java.version"));
        System.out.println("Major version : " + Runtime.version().feature());
        System.out.println("Vendor        : " + System.getProperty("java.vendor"));
        System.out.println("Java home     : " + System.getProperty("java.home"));

        boolean hasCompiler = ToolProvider.getSystemJavaCompiler() != null;
        System.out.println("Compiler found: " + hasCompiler);
    }
}`,
    output: `Java version  : 21.0.5
Major version : 21
Vendor        : Eclipse Adoptium
Java home     : /usr/lib/jvm/temurin-21-jdk-amd64
Compiler found: true`,
    lineByLine: [
      { lines: '1', text: 'Imports ToolProvider, which can give us the system Java compiler if one is installed.' },
      { lines: '3-4', text: 'A normal class with a main method. Save as SetupCheck.java, then run "javac SetupCheck.java" and "java SetupCheck".' },
      { lines: '5', text: 'java.version is the full version string of the running JVM. Your exact numbers will differ — this sample output is from Temurin 21 on Linux.' },
      { lines: '6', text: 'Runtime.version().feature() (Java 10+) returns just the major version number, e.g. 21.' },
      { lines: '7', text: 'java.vendor shows who built your JDK (Eclipse Adoptium, Oracle Corporation, Amazon.com Inc., ...).' },
      { lines: '8', text: 'java.home is the folder of the JDK actually running this program. Compare it with your JAVA_HOME — if they differ, PATH is picking up another Java.' },
      { lines: '10-11', text: 'If a compiler is available, getSystemJavaCompiler() returns it; on a runtime-only install it returns null. true means you have a full JDK.' },
    ],
  },
  execution: [
    'Download a JDK 21 (or 25) LTS installer for your OS and CPU from adoptium.net (or use brew / apt / winget).',
    'Run the installer. Note the installation folder.',
    'Set JAVA_HOME to the JDK root folder and add JAVA_HOME/bin to PATH (installers can do this for you).',
    'Open a NEW terminal and run "java -version" and "javac -version". Both should print 21.x.',
    'Save SetupCheck.java, run "javac SetupCheck.java" — this proves javac works and creates SetupCheck.class.',
    'Run "java SetupCheck" — this proves the JVM works. Check that "Java home" matches your expectation and "Compiler found" is true.',
  ],
  diagram: {
    title: 'How the terminal finds java',
    ascii: `  You type:  javac Hello.java
                 |
                 v
  PATH = /usr/bin : /opt/jdk-21/bin : ...    (searched left to right)
                         |
                         v  found javac here
  JAVA_HOME = /opt/jdk-21          <-- Maven, Gradle, IDEs read this
     |-- bin/    java, javac, jar, javadoc, jshell, javap
     |-- lib/    modules (standard library)
     |-- conf/   security and logging settings`,
  },
  mistakes: [
    { mistake: 'Setting JAVA_HOME to the bin folder (e.g. C:\\Program Files\\Java\\jdk-21\\bin).', fix: 'JAVA_HOME = JDK root (…\\jdk-21). Put %JAVA_HOME%\\bin (or $JAVA_HOME/bin) in PATH.' },
    { mistake: '"javac is not recognized as an internal or external command" right after installing.', fix: 'Open a NEW terminal. If it still fails, PATH does not contain the JDK bin folder — fix PATH.' },
    { mistake: 'java -version shows 1.8 or 17 even though you installed 21.', fix: 'Another Java appears earlier in PATH. Use "where java" (Windows) or "which -a java" (macOS/Linux) and move your JDK first, or use update-alternatives.' },
    { mistake: 'Installing a runtime-only package (JRE / openjdk-21-jre) and wondering why javac is missing.', fix: 'Install the JDK package (openjdk-21-jdk, Temurin JDK), not the JRE.' },
    { mistake: 'Downloading the x64 build on an Apple Silicon Mac.', fix: 'Choose the aarch64 / ARM64 build for M-series Macs; it is much faster than running x64 under Rosetta.' },
    { mistake: 'Picking a non-LTS version (like 24) for a long-running project.', fix: 'Use an LTS (17, 21, 25). Non-LTS versions stop getting updates after six months.' },
  ],
  realTimeUsage: [
    'New-joiner onboarding in IT companies usually starts with "install JDK 17/21 and set JAVA_HOME" before cloning the project.',
    'Developers keep several JDKs (e.g. 8, 17, 21) for different client projects and switch with SDKMAN, update-alternatives or the IDE project SDK.',
    'CI pipelines pin the JDK with actions/setup-java (distribution: temurin, java-version: 21).',
    'Docker images start from a base like eclipse-temurin:21-jre or eclipse-temurin:21-jdk instead of installing Java by hand.',
    'Maven Toolchains and Gradle Toolchains download or select the exact JDK a project needs, independent of the machine default.',
  ],
  interview: [
    {
      q: 'What is the difference between JAVA_HOME and PATH?',
      a: 'PATH is an OS-level list of folders the shell searches when you type a command; adding JDK/bin to it lets you run java and javac from any folder. JAVA_HOME is a convention variable that points to the JDK root folder; tools like Maven, Gradle, Tomcat and IDEs read it to find the JDK. Typically PATH contains JAVA_HOME/bin.',
      followUps: ['What happens if two JDKs are in PATH?', 'Should JAVA_HOME point to bin?'],
    },
    {
      q: 'Which Java version and distribution would you use for a new project, and why?',
      a: 'An LTS release — Java 21 today is the safe, widely adopted choice (Java 25 is the newest LTS). LTS versions get security updates for years, while non-LTS versions get only six months. For the distribution, an OpenJDK build such as Eclipse Temurin or Amazon Corretto is free; Oracle JDK is also fine, but you should check Oracle\'s current license terms for production use.',
      followUps: ['What is OpenJDK?', 'What is the release cadence of Java?'],
    },
    {
      q: 'java -version works but javac -version fails. What is wrong?',
      a: 'The java on PATH comes from a runtime-only install or a different location, and no JDK bin folder is on PATH. Install a full JDK and put its bin folder on PATH (preferably via JAVA_HOME), then open a new terminal.',
      followUps: ['How do you find which java executable is used?', 'Does Java 11+ still ship a separate JRE?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What must you install to COMPILE Java programs?',
      options: ['A web browser', 'The JDK', 'Only the JVM', 'Node.js'], answer: 1,
      explanation: 'The JDK contains the compiler javac plus the runtime.',
      whyWrong: ['Browsers do not compile Java.', '', 'The JVM can only run bytecode; it has no compiler.', 'Node.js runs JavaScript.'],
    },
    {
      difficulty: 'BASIC', question: 'Which command checks the installed Java compiler version?',
      options: ['java --compiler', 'jdk -v', 'java -check', 'javac -version'], answer: 3,
      explanation: 'javac -version prints the compiler version, e.g. "javac 21.0.5".',
      whyWrong: ['There is no --compiler option.', 'There is no "jdk" command.', 'There is no -check option.', ''],
    },
    {
      difficulty: 'BASIC', question: 'JAVA_HOME should point to:',
      options: ['The JDK bin folder', 'The folder with your .java files', 'The JDK root installation folder', 'The java.exe file'], answer: 2,
      explanation: 'JAVA_HOME = root folder (containing bin, lib, conf). Tools append /bin themselves.',
      whyWrong: ['bin goes in PATH, not JAVA_HOME.', 'Your source code location has nothing to do with JAVA_HOME.', '', 'It is a folder, not a file.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'You installed JDK 21, but "java -version" still prints 17. Most likely cause?',
      options: ['JDK 21 is broken', 'Another JDK appears earlier in PATH', 'Java 21 cannot print its version', 'JAVA_HOME is not needed'], answer: 1,
      explanation: 'PATH is searched left to right; the first java found is used. Check with "where java" or "which -a java".',
      whyWrong: ['The install is usually fine; the lookup order is the problem.', '', 'All versions support -version.', 'The issue is PATH order, not whether JAVA_HOME is needed.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'After setting PATH in the Windows Environment Variables dialog, javac is still not found in an open Command Prompt. Why?',
      options: ['Windows does not support Java', 'You must reboot the laptop twice', 'The already-open terminal keeps the old environment — open a new one', 'javac only works in PowerShell'], answer: 2,
      explanation: 'Environment variables are copied when a process starts. A new terminal picks up the change.',
      whyWrong: ['Windows fully supports Java.', 'A new terminal is enough; rebooting is not required.', '', 'javac works in Command Prompt and PowerShell.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is a Long-Term Support (LTS) Java release?',
      options: ['Java 22', 'Java 23', 'Java 24', 'Java 21'], answer: 3,
      explanation: 'LTS versions: 8, 11, 17, 21, 25. A new LTS arrives every two years.',
      whyWrong: ['22 is a non-LTS feature release.', '23 is non-LTS.', '24 is non-LTS.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this print when run on a JDK 21 installation?',
      code: `public class V {
    public static void main(String[] args) {
        System.out.println(Runtime.version().feature());
    }
}`,
      options: ['21', '1.21', '21.0.0', 'Java 21'], answer: 0,
      explanation: 'feature() returns the major (feature) release number as an int: 21.',
      whyWrong: ['', 'The "1.x" style ended with Java 8.', 'That looks like the full version string, not feature().', 'feature() returns a number, not text.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Where does "java -version" write its output?',
      options: ['Standard output (stdout)', 'Standard error (stderr)', 'A log file in JAVA_HOME', 'Nowhere, it only sets an exit code'], answer: 1,
      explanation: 'java -version prints to stderr, which is why "java -version > v.txt" leaves the file empty. Java 9+ added "java --version" which prints to stdout.',
      whyWrong: ['That is java --version (two dashes, Java 9+).', '', 'No log file is written.', 'It prints the version text.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A teammate\'s Maven build fails with "No compiler is provided in this environment. Perhaps you are running on a JRE rather than a JDK?" What do you fix?',
      options: ['Delete the .m2 folder', 'Reinstall Maven', 'Point JAVA_HOME to a full JDK', 'Add more RAM'], answer: 2,
      explanation: 'Maven uses JAVA_HOME. If it points to a runtime-only install, there is no javac.',
      whyWrong: ['The local repository cache is unrelated to the compiler.', 'Maven itself is fine; it cannot find a JDK.', '', 'Memory is unrelated.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about Java distributions is correct?',
      options: ['Only Oracle JDK can run Spring Boot', 'Temurin, Corretto and Oracle JDK are all built from OpenJDK source and run the same bytecode', 'OpenJDK builds cannot compile code', 'Each vendor uses a different Java language'], answer: 1,
      explanation: 'All mainstream distributions are based on OpenJDK and pass the Java compatibility tests (TCK).',
      whyWrong: ['Any compliant JDK runs Spring Boot.', '', 'OpenJDK builds include javac.', 'The language is the same; vendors differ in support and licensing.'],
    },
  ],
  keyDefinitions: [
    { term: 'JDK', meaning: 'Java Development Kit — compiler, tools and runtime needed to build Java programs.' },
    { term: 'LTS', meaning: 'Long-Term Support release (8, 11, 17, 21, 25) that receives updates for years.' },
    { term: 'JAVA_HOME', meaning: 'Environment variable pointing to the JDK root folder; read by build tools and IDEs.' },
    { term: 'PATH', meaning: 'OS list of folders searched for commands; must include the JDK bin folder.' },
    { term: 'Distribution', meaning: 'A vendor build of OpenJDK, e.g. Eclipse Temurin, Oracle JDK, Amazon Corretto.' },
  ],
  importantNotes: [
    'Install the JDK, not just a runtime — you need javac.',
    'JAVA_HOME = root folder; PATH gets JAVA_HOME/bin.',
    'Open a new terminal after changing environment variables.',
    'java -version and javac -version should show the same major version.',
    'Use the ARM64/aarch64 build on Apple Silicon Macs.',
  ],
  quickRevision: [
    'Recommended: Eclipse Temurin 21 LTS (25 is the newest LTS).',
    'Windows: .msi or winget; macOS: .pkg or brew; Linux: apt/dnf or SDKMAN.',
    'Verify: java -version, javac -version, echo JAVA_HOME.',
    'Wrong version? Check PATH order with where / which -a.',
  ],
}
