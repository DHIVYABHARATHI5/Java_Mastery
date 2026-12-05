import type { Lesson } from '../types'

export const historyOfJava: Lesson = {
  slug: 'm1-history-of-java',
  readMinutes: 12,
  kidExplanation:
    'Long ago, in 1991, a small team at a company called Sun Microsystems wanted to make TVs, set-top boxes and other gadgets "smart". Every gadget had a different chip inside, so a program written for one gadget did not work on another. A man named James Gosling and his friends made a new language that could work on ALL gadgets. First they called it "Oak" because an oak tree stood outside James\'s office. Later they renamed it "Java", after a kind of coffee they loved. That is why the Java logo is a coffee cup!',
  simplerExplanation:
    'Imagine every house in your street had a different kind of door lock. You would need a different key for every house. The Java team made one "master key" (Java) and gave every house a small helper (the JVM) that understands the master key. The language was first called Oak, then Green, and finally Java — named after coffee from the island of Java in Indonesia. It came out to the public in 1995 and is still used everywhere today, 30 years later.',
  definition:
    'Java was started in June 1991 as the "Green Project" at Sun Microsystems by James Gosling, Mike Sheridan and Patrick Naughton. It was first named Oak, renamed Java in 1995, and JDK 1.0 was released in January 1996. Oracle bought Sun in 2010 and now leads Java. Since Java 9 (2017), a new version is released every 6 months, and every few releases is a Long-Term Support (LTS) version: 8, 11, 17, 21 and 25.',
  why: [
    'Interviewers often start with "Who created Java and when?" — it is an easy mark to collect.',
    'Knowing which version added which feature (lambdas in 8, var in 10, records in 16) tells you what code you can write on a given project.',
    'Companies run specific LTS versions (8, 11, 17, 21). You must know what is available on the version your project uses.',
    'It explains Java\'s design: it was built for different devices, which is why "Write Once, Run Anywhere" is its core idea.',
  ],
  realWorld: {
    title: 'A smartphone and its updates',
    text: 'Your phone was launched once, but it keeps getting updates with new features, while old apps keep working. Java is the same: it launched in 1996, and every new version adds features (lambdas, streams, records, virtual threads) while code written 20 years ago still runs. Companies usually stay on the "long support" versions, just like many people stay on a stable phone OS version for years.',
  },
  internal: [
    '1991 — The Green Project starts at Sun Microsystems. Goal: software for consumer electronics (TV set-top boxes, remotes).',
    '1992 — The language is called Oak. The team demos a hand-held device called *7 (Star Seven).',
    '1995 — "Oak" was already a trademark, so it is renamed Java. Sun announces Java publicly (May 23, 1995). The web browser HotJava shows Java applets running inside web pages.',
    'January 1996 — JDK 1.0 is released. 1997 — JDK 1.1 adds inner classes, JDBC and reflection.',
    '1998 — J2SE 1.2 ("Java 2") adds the Collections Framework and Swing. Java splits into editions: J2SE (standard), J2EE (enterprise) and J2ME (mobile).',
    '2004 — Java 5 is a huge release: generics, enhanced for-loop, autoboxing, enums, varargs and annotations.',
    '2006 — Sun makes Java open source (OpenJDK). 2010 — Oracle buys Sun and takes over Java.',
    '2014 — Java 8 (LTS): lambda expressions, Stream API, Optional, default methods and the new Date/Time API. Still very common in companies.',
    '2017 — Java 9 adds modules (JPMS) and JShell. From now on, a new version every 6 months (March and September).',
    '2018 — Java 10 adds var. Java 11 (LTS) adds new String methods, the HTTP Client and running "java File.java" directly.',
    '2021 — Java 17 (LTS): records, sealed classes, text blocks, pattern matching for instanceof, switch expressions.',
    '2023 — Java 21 (LTS): virtual threads, record patterns, pattern matching for switch, sequenced collections. 2025 — Java 25 is the newest LTS.',
  ],
  syntax: {
    code: `# Check which Java version is installed on your computer
java -version

# Example output
openjdk version "21.0.2" 2024-01-16 LTS`,
    note: 'From Java 9 onwards, versions are plain numbers (9, 10, 11 …). Older versions were written as 1.5, 1.6, 1.7, 1.8 — so "Java 1.8" and "Java 8" mean the same thing.',
  },
  example: {
    title: 'Find out which Java version your program runs on',
    code: `public class JavaVersion {
    public static void main(String[] args) {
        String version = System.getProperty("java.version");
        String vendor = System.getProperty("java.vendor");
        int feature = Runtime.version().feature();

        System.out.println("Java version : " + version);
        System.out.println("Vendor       : " + vendor);
        System.out.println("Major version: " + feature);
        System.out.println("Is LTS?      : " + (feature == 8 || feature == 11 || feature == 17 || feature == 21 || feature == 25));
    }
}`,
    output: `Java version : 21.0.2
Vendor       : Oracle Corporation
Major version: 21
Is LTS?      : true`,
    lineByLine: [
      { lines: '1', text: 'Creates a public class named JavaVersion. Save the file as JavaVersion.java.' },
      { lines: '2', text: 'The main method, where the program starts.' },
      { lines: '3', text: 'System.getProperty("java.version") asks the JVM for its full version text, for example "21.0.2".' },
      { lines: '4', text: '"java.vendor" tells you who built this JDK (Oracle, Eclipse Adoptium, Amazon Corretto, and so on).' },
      { lines: '5', text: 'Runtime.version() was added in Java 9. .feature() returns only the major number (21). This line will not compile on Java 8.' },
      { lines: '7-9', text: 'Print the three values. The + operator joins text and numbers into one String.' },
      { lines: '10', text: 'Checks whether the major version is one of the LTS versions. The brackets make the || comparisons run before the result is joined to the text.' },
    ],
  },
  execution: [
    'javac JavaVersion.java compiles the source into JavaVersion.class.',
    'java JavaVersion starts the JVM, loads the class and calls main.',
    'Line 3: the JVM reads its own system property "java.version" and stores it in version.',
    'Line 4: the vendor name is read the same way.',
    'Line 5: Runtime.version() returns a Version object; feature() gives 21.',
    'Lines 7-9 print the values.',
    'Line 10: 21 == 21 is true, so the whole || expression is true and "Is LTS? : true" is printed.',
    'main ends and the JVM exits. Your exact output depends on the JDK installed on your machine.',
  ],
  diagram: {
    title: 'Java timeline — the versions you must remember',
    ascii: `1991  Green Project starts (James Gosling, Sun Microsystems) — language "Oak"
1995  Renamed "Java", announced publicly
1996  JDK 1.0
1998  J2SE 1.2  → Collections, Swing
2004  Java 5    → Generics, enums, autoboxing, for-each, annotations
2006  OpenJDK   → Java becomes open source
2010  Oracle acquires Sun
2014  Java 8  ★ LTS → Lambdas, Streams, Optional, Date/Time API
2017  Java 9    → Modules, JShell, 6-month release cycle begins
2018  Java 11 ★ LTS → var in lambdas, HttpClient, String methods
2021  Java 17 ★ LTS → Records, sealed classes, text blocks
2023  Java 21 ★ LTS → Virtual threads, pattern matching for switch
2025  Java 25 ★ LTS

★ = Long-Term Support: what companies use in production`,
  },
  mistakes: [
    { mistake: 'Saying Java was created by Oracle.', fix: 'Java was created at Sun Microsystems (James Gosling, 1991–1995). Oracle bought Sun in 2010.' },
    { mistake: 'Thinking Java 1.8 and Java 8 are different versions.', fix: 'They are the same. Old numbering was 1.x; from Java 9 the "1." was dropped.' },
    { mistake: 'Using a new feature (var, records, text blocks) on a project that runs Java 8.', fix: 'Check the project\'s Java version first (pom.xml/build.gradle or java -version). var needs Java 10+, records need 16+.' },
    { mistake: 'Believing Java is named after an abbreviation such as "Just Another Virtual Accelerator".', fix: 'Java is not an abbreviation. It is named after Java coffee, which the team drank a lot of.' },
    { mistake: 'Thinking every new Java version is used in companies.', fix: 'Most companies use only LTS versions (8, 11, 17, 21) because they get updates and security fixes for many years.' },
  ],
  realTimeUsage: [
    'Older banking and insurance systems often still run on Java 8; you will see this in many enterprise projects.',
    'Spring Boot 3 requires at least Java 17, so new microservice projects usually start on Java 17 or 21.',
    'Migration projects ("upgrade from Java 8 to 17") are common work in IT companies, and knowing what changed between versions helps.',
    'The pom.xml line <java.version>17</java.version> fixes which Java version a Maven project compiles for.',
    'Distributions you will meet at work: Oracle JDK, Eclipse Temurin (Adoptium), Amazon Corretto, Microsoft Build of OpenJDK — all built from OpenJDK.',
  ],
  interview: [
    {
      q: 'Who developed Java and when?',
      a: 'Java was developed by James Gosling and his team (Mike Sheridan, Patrick Naughton) at Sun Microsystems. Work started in 1991 as the Green Project; the language was first called Oak, renamed Java and announced in 1995, and JDK 1.0 was released in January 1996. Oracle acquired Sun Microsystems in 2010 and now maintains Java.',
      followUps: ['Why was it renamed from Oak to Java?', 'What was the original goal of the Green Project?'],
    },
    {
      q: 'What are LTS versions of Java and which ones have you used?',
      a: 'LTS means Long-Term Support: the vendor provides security and bug fixes for many years. Since Java 9, a new version comes every 6 months, but only some are LTS: 8, 11, 17, 21 and 25. Companies use LTS versions in production. A good answer: "My project used Java 17 with Spring Boot 3; I have also worked on Java 8 code."',
      followUps: ['What is the difference between Oracle JDK and OpenJDK?', 'What changed between Java 8 and Java 17?'],
    },
    {
      q: 'Name the main features added in Java 8.',
      a: 'Lambda expressions, functional interfaces (Predicate, Function, Consumer, Supplier), the Stream API, method references, Optional, default and static methods in interfaces, the new java.time Date/Time API, and CompletableFuture. Java 8 was the biggest change since Java 5 because it brought functional programming to Java.',
      followUps: ['Why were default methods added to interfaces?', 'What is the difference between map() and flatMap()?'],
    },
    {
      q: 'What important features came after Java 8?',
      a: 'Java 9: modules and JShell. Java 10: var for local variables. Java 11: HttpClient, String methods such as isBlank(), strip() and repeat(). Java 14: switch expressions. Java 15: text blocks. Java 16: records and pattern matching for instanceof. Java 17: sealed classes. Java 21: virtual threads, record patterns and pattern matching for switch.',
      followUps: ['What is a record?', 'What are virtual threads and why do they matter?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What was Java originally called?',
      options: ['Coffee', 'Oak', 'C++ 2.0', 'Pine'], answer: 1,
      explanation: 'Gosling named it Oak after an oak tree outside his office. It was renamed Java in 1995 because "Oak" was already trademarked.',
      whyWrong: ['Coffee inspired the name Java, but the language was never called Coffee.', '', 'Java was influenced by C++, but it was never named C++ 2.0.', 'Pine is not a former name of Java.'],
    },
    {
      difficulty: 'BASIC', question: 'Which company originally created Java?',
      options: ['Oracle', 'Microsoft', 'Sun Microsystems', 'IBM'], answer: 2,
      explanation: 'Java was created at Sun Microsystems. Oracle acquired Sun in 2010.',
      whyWrong: ['Oracle took over Java later, in 2010.', 'Microsoft created C#, not Java.', '', 'IBM uses Java heavily but did not create it.'],
    },
    {
      difficulty: 'BASIC', question: 'In which year was Java first announced to the public?',
      options: ['1991', '1995', '2000', '2004'], answer: 1,
      explanation: 'Sun announced Java in May 1995. Development started in 1991, and JDK 1.0 shipped in January 1996.',
      whyWrong: ['1991 is when the Green Project started, not the public release.', '', 'Java was already popular by 2000.', '2004 is the release of Java 5.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which version introduced lambda expressions and the Stream API?',
      options: ['Java 5', 'Java 7', 'Java 8', 'Java 11'], answer: 2,
      explanation: 'Java 8 (2014) introduced lambdas, streams, Optional and the java.time API.',
      whyWrong: ['Java 5 introduced generics, enums and autoboxing.', 'Java 7 added try-with-resources and the diamond operator <>.', '', 'Java 11 came later and built on top of Java 8 features.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Generics, enums, autoboxing and the enhanced for-loop were added in:',
      options: ['Java 1.2', 'Java 5', 'Java 8', 'Java 10'], answer: 1,
      explanation: 'Java 5 (2004, also called 1.5 or "Tiger") added all of these language features.',
      whyWrong: ['Java 1.2 added the Collections Framework and Swing.', '', 'Java 8 added lambdas and streams.', 'Java 10 added var.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is NOT a Long-Term Support (LTS) version?',
      options: ['Java 11', 'Java 17', 'Java 19', 'Java 21'], answer: 2,
      explanation: 'LTS versions are 8, 11, 17, 21 and 25. Java 19 was a non-LTS release supported for only 6 months.',
      whyWrong: ['Java 11 is LTS (2018).', 'Java 17 is LTS (2021).', '', 'Java 21 is LTS (2023).'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line compiles on Java 10 and later, but NOT on Java 8?',
      options: ['List<String> list = new ArrayList<>();', 'var list = new ArrayList<String>();', 'list.forEach(s -> System.out.println(s));', 'list.stream().count();'], answer: 1,
      explanation: 'Local-variable type inference with var arrived in Java 10.',
      whyWrong: ['The diamond operator <> works since Java 7.', '', 'Lambdas and forEach exist since Java 8.', 'Streams exist since Java 8.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Since Java 9, how often is a new feature release of Java published?',
      options: ['Every year', 'Every 6 months', 'Every 3 years', 'Only when Oracle decides'], answer: 1,
      explanation: 'Java moved to a fixed 6-month release cycle (every March and September), with an LTS version every two years since Java 17.',
      whyWrong: ['It is twice a year, not once.', '', 'Before Java 9, big releases took about 3 years; this changed with the new cycle.', 'The schedule is fixed and published in advance.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which feature is a headline feature of Java 21?',
      options: ['Lambda expressions', 'Virtual threads', 'Generics', 'The Collections Framework'], answer: 1,
      explanation: 'Virtual threads (Project Loom) became final in Java 21. They make it cheap to run millions of concurrent tasks.',
      whyWrong: ['Lambdas came in Java 8.', '', 'Generics came in Java 5.', 'Collections came in Java 1.2.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "What is the relationship between OpenJDK and Oracle JDK?" Best answer:',
      options: ['They are unrelated languages', 'OpenJDK is the open-source reference implementation; Oracle JDK and others (Temurin, Corretto) are builds based on it', 'Oracle JDK is open source and OpenJDK is paid', 'OpenJDK only supports Java 8'], answer: 1,
      explanation: 'Since Java 11, Oracle JDK and OpenJDK are built from almost the same code. Vendors differ mainly in licensing and support.',
      whyWrong: ['Both are implementations of the same Java platform.', '', 'It is the other way round: OpenJDK is open source; Oracle JDK has its own licence terms.', 'OpenJDK ships every Java version.'],
    },
  ],
  keyDefinitions: [
    { term: 'Green Project', meaning: 'The 1991 Sun Microsystems project that created Java for consumer electronics.' },
    { term: 'LTS', meaning: 'Long-Term Support — a version that gets fixes for many years (8, 11, 17, 21, 25).' },
    { term: 'OpenJDK', meaning: 'The free, open-source implementation of Java that all major JDKs are built from.' },
    { term: 'JDK distribution', meaning: 'A build of OpenJDK from a vendor, such as Oracle JDK, Eclipse Temurin or Amazon Corretto.' },
  ],
  importantNotes: [
    'Father of Java: James Gosling. Company: Sun Microsystems. Owner today: Oracle.',
    'Oak → Java (1995). JDK 1.0 released in January 1996.',
    'Java 1.8 = Java 8. The "1." prefix was dropped from Java 9.',
    'Remember the LTS versions: 8, 11, 17, 21, 25.',
  ],
  quickRevision: [
    '1991 Green Project → 1995 Java announced → 1996 JDK 1.0.',
    'Java 5: generics, enums, autoboxing. Java 8: lambdas, streams, Optional.',
    'Java 10: var. Java 11: HttpClient. Java 17: records, sealed classes. Java 21: virtual threads.',
    'New release every 6 months since Java 9; companies use LTS versions.',
  ],
}
