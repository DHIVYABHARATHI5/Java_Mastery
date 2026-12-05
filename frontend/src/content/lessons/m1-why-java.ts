import type { Lesson } from '../types'

export const whyJava: Lesson = {
  slug: 'm1-why-java',
  javaVersion: '9+ (example uses List.of)',
  readMinutes: 14,
  kidExplanation:
    'Imagine you want to learn a game that ALL the kids in your school play. If you learn it, you can play with anyone, anywhere. Java is like that game for big companies. Banks, shops and phone apps use it. It has been around for a long time, it is safe, and it comes with a huge box of ready-made toys (libraries). So if you learn Java, many companies will want you on their team.',
  simplerExplanation:
    'Think of learning to ride a bicycle. Once you can ride, you can ride almost any bicycle — red, blue, big or small. Java is the bicycle of the software world: once you learn it, you can work on websites, banking software, Android apps and big data tools. Another example: English. Many countries use it, so learning it opens many doors. Java opens many job doors in IT companies.',
  definition:
    'Java is chosen for professional software because it is platform independent, stable and backward compatible, fast at runtime (JIT), safe (strong typing, garbage collection), and backed by a huge ecosystem (Spring, Hibernate, Maven, Kafka) and long-term-support releases. These qualities make it one of the most widely used languages for enterprise back-end systems.',
  why: [
    'Jobs: service and product companies (TCS, Infosys, Wipro, Accenture, banks, Amazon, Flipkart and more) hire heavily for Java + Spring Boot roles.',
    'Backward compatibility: code written for old Java versions usually still runs on new JVMs, so companies trust Java for systems that live 10-20 years.',
    'Ecosystem: you rarely build from scratch — Spring Boot for web APIs, Hibernate/JPA for databases, JUnit for tests, Maven/Gradle for builds.',
    'Performance: the JIT compiler and modern garbage collectors (G1, ZGC) handle very high traffic with low pauses.',
    'Predictable releases: a new version every six months and an LTS version every two years (17, 21, 25) let companies plan upgrades.',
    'Learning value: Java teaches strong OOP and typing concepts that make learning other languages (C#, Kotlin, TypeScript) easier.',
  ],
  realWorld: {
    title: 'Building a house with a trusted brand of bricks',
    text: 'A builder can choose new, untested bricks or a brand that has been used in millions of houses for 30 years. Big companies building software that handles money, health records or train tickets choose the trusted brand. Java is that trusted brick: proven, well-documented, with many skilled workers available — and spare parts (libraries) for almost everything.',
  },
  internal: [
    'Bytecode + JVM: you build one JAR file and deploy it on Windows, Linux, macOS, cloud servers or containers without recompiling.',
    'JIT compilation: the HotSpot JVM watches which code runs most and compiles it into optimised machine code, so long-running servers get faster after warm-up.',
    'Automatic memory management: the garbage collector frees unused objects, which removes a whole class of bugs (dangling pointers, double free) common in C/C++.',
    'Strong static typing: the compiler catches type errors before deployment, and IDEs (IntelliJ IDEA, Eclipse, VS Code) can offer reliable auto-complete and safe refactoring.',
    'Rich standard library: collections, date/time (java.time), networking, concurrency, I/O and an HTTP client (Java 11+) are built in.',
    'Ecosystem built on the JVM: Spring, Hibernate, Kafka, Elasticsearch, Hadoop and Spark run on the JVM, and other languages like Kotlin and Scala also compile to JVM bytecode.',
    'Governance: Java evolves through the open JCP/JEP process and the open-source OpenJDK project, with many vendors (Oracle, Eclipse Temurin, Amazon Corretto, Microsoft) shipping free builds.',
  ],
  example: {
    title: 'The standard library saves you work',
    code: `import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class WhyJavaDemo {
    public static void main(String[] args) {
        List<String> skills = new ArrayList<>(List.of("Spring", "Java", "SQL", "Java"));
        Collections.sort(skills);
        System.out.println("Sorted: " + skills);

        Map<String, Integer> count = new TreeMap<>();
        for (String s : skills) {
            count.merge(s, 1, Integer::sum);
        }
        System.out.println("Counts: " + count);

        LocalDate joining = LocalDate.of(2025, 1, 15);
        System.out.println("Probation ends: " + joining.plusMonths(6));

        long longSkills = skills.stream().filter(s -> s.length() > 3).count();
        System.out.println("Skills with more than 3 letters: " + longSkills);
    }
}`,
    output: `Sorted: [Java, Java, SQL, Spring]
Counts: {Java=2, SQL=1, Spring=1}
Probation ends: 2025-07-15
Skills with more than 3 letters: 3`,
    lineByLine: [
      { lines: '1-6', text: 'Imports from the standard library. No extra download needed — this is part of every JDK.' },
      { lines: '8-9', text: 'The public class (file WhyJavaDemo.java) and the main method entry point.' },
      { lines: '10', text: 'List.of (Java 9+) creates an unmodifiable list; we copy it into an ArrayList so we can sort it.' },
      { lines: '11-12', text: 'Collections.sort sorts Strings alphabetically by Unicode value. "SQL" comes before "Spring" because uppercase Q (81) is smaller than lowercase p (112).' },
      { lines: '14-17', text: 'A TreeMap keeps keys sorted. merge(s, 1, Integer::sum) puts 1 for a new key, or adds 1 to the existing count.' },
      { lines: '18', text: 'Prints the map in key order: {Java=2, SQL=1, Spring=1}.' },
      { lines: '20-21', text: 'java.time (Java 8+) handles dates correctly, including month lengths and leap years. 15 Jan 2025 + 6 months = 15 Jul 2025.' },
      { lines: '23-24', text: 'A Stream (Java 8+) filters the list. "Java", "Java" and "Spring" have more than 3 letters, so the count is 3.' },
    ],
  },
  execution: [
    'javac WhyJavaDemo.java compiles the program; the compiler checks every type, for example that count holds Integer values.',
    'java WhyJavaDemo starts the JVM and calls main.',
    'The list is created, sorted and printed.',
    'The loop counts each skill using the TreeMap; the map is printed in sorted key order.',
    'The date calculation runs using java.time and prints 2025-07-15 (LocalDate prints in ISO format yyyy-MM-dd).',
    'The stream pipeline filters and counts; 3 is printed and the program ends.',
  ],
  diagram: {
    title: 'Why companies pick Java',
    ascii: `            ┌──────────────────────────────────────┐
            │              WHY JAVA?               │
            └──────────────────┬───────────────────┘
   ┌───────────────┬───────────┼────────────┬─────────────────┐
   ▼               ▼           ▼            ▼                 ▼
┌────────┐  ┌────────────┐ ┌────────┐ ┌───────────┐  ┌──────────────┐
│ Runs   │  │ Backward   │ │ Fast   │ │ Huge      │  │ Many jobs &  │
│anywhere│  │ compatible │ │ (JIT,  │ │ ecosystem │  │ big community│
│ (JVM)  │  │ + LTS      │ │ GC)    │ │ (Spring..)│  │              │
└────────┘  └────────────┘ └────────┘ └───────────┘  └──────────────┘
   Used in: Banking | E-commerce | Android | Big Data | Cloud`,
  },
  mistakes: [
    { mistake: 'Believing "Java is old, so it is dying".', fix: 'Java gets a new release every six months (records, pattern matching, virtual threads) and remains one of the most used back-end languages.' },
    { mistake: 'Learning only syntax and skipping the ecosystem.', fix: 'Companies hire for Java + Spring Boot + SQL + Git + Maven. Learn core Java well, then the tools around it.' },
    { mistake: 'Thinking you must pay Oracle to use Java.', fix: 'OpenJDK builds (Eclipse Temurin, Amazon Corretto, Microsoft Build of OpenJDK, Oracle OpenJDK) are free to use in production.' },
    { mistake: 'Learning on a very old version only (like Java 6/7).', fix: 'Use an LTS version that companies use today: Java 17 or 21 (and know Java 8 features, as many projects still use them).' },
    { mistake: 'Answering "Why Java?" in an interview with "because it is easy".', fix: 'Give concrete reasons: platform independence, backward compatibility, ecosystem, performance, strong typing, community.' },
  ],
  realTimeUsage: [
    'Banking and fintech: payment gateways, core banking and trading systems.',
    'E-commerce: order, cart, inventory and catalog microservices written in Spring Boot.',
    'Big data and messaging: Apache Kafka, Hadoop, Spark and Elasticsearch run on the JVM.',
    'Android: much of the Android SDK and many existing apps are written in Java (Kotlin is now preferred for new apps, and both run on the same platform).',
    'Developer tools: IntelliJ IDEA, Jenkins, Maven and Gradle are themselves JVM programs.',
  ],
  interview: [
    {
      q: 'Why should a company choose Java for a new back-end project?',
      a: 'Because it is platform independent (build once, deploy anywhere), backward compatible (long-lived code keeps working), high performance with the JIT and modern GCs, safe due to strong typing and automatic memory management, and has a mature ecosystem — Spring Boot, Hibernate, Kafka clients, testing tools — plus a large pool of developers who know it.',
      followUps: ['When would you NOT choose Java?', 'What is backward compatibility?'],
    },
    {
      q: 'When might Java not be the best choice?',
      a: 'For very small scripts (Python or shell is faster to write), low-level systems or hardware drivers that need direct memory control (C/C++/Rust), browser front-ends (JavaScript/TypeScript), or serverless functions where very fast startup matters — though GraalVM native images and CDS (class data sharing) reduce Java startup time.',
      followUps: ['What is GraalVM native-image?', 'What is JVM warm-up?'],
    },
    {
      q: 'Which Java version do companies use and why LTS?',
      a: 'Most companies use LTS (Long-Term Support) versions: 8, 11, 17, 21 and now 25, because they receive security and bug fixes for years. Non-LTS versions are supported only until the next release six months later. Spring Boot 3 requires at least Java 17, which pushed many teams to upgrade.',
      followUps: ['What is the release cadence of Java since Java 9?', 'Name a feature from Java 17 or 21.'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which is a main reason companies choose Java?',
      options: ['It runs only on Windows', 'It has a huge ecosystem and runs on any OS with a JVM', 'It has no libraries', 'It needs no runtime at all'], answer: 1,
      explanation: 'Platform independence plus a massive ecosystem (Spring, Hibernate, etc.) are key reasons.',
      whyWrong: ['Java runs on many operating systems.', '', 'Java has one of the largest library ecosystems.', 'Java needs a JVM (runtime).'],
    },
    {
      difficulty: 'BASIC', question: 'Which framework is most commonly used with Java to build REST APIs and microservices?',
      options: ['Django', 'React', 'Spring Boot', 'Laravel'], answer: 2,
      explanation: 'Spring Boot is the most popular Java framework for web services and microservices.',
      whyWrong: ['Django is a Python framework.', 'React is a JavaScript UI library.', '', 'Laravel is a PHP framework.'],
    },
    {
      difficulty: 'BASIC', question: 'What does LTS stand for in Java versions?',
      options: ['Long-Term Support', 'Latest Test Snapshot', 'Low Thread Speed', 'Language Type System'], answer: 0,
      explanation: 'LTS versions receive updates and security fixes for many years.',
      whyWrong: ['', 'Not a Java term.', 'Not a Java term.', 'Not a Java term.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the output?',
      code: `System.out.println(String.join("-", "Java", "is", "fun"));`,
      options: ['Javaisfun', 'Java is fun', '-Java-is-fun-', 'Java-is-fun'], answer: 3,
      explanation: 'String.join (Java 8+) puts the separator only BETWEEN elements.',
      whyWrong: ['The separator "-" is used.', 'The separator is "-", not a space.', 'No separator is added at the start or end.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why is backward compatibility important for companies using Java?',
      options: ['It makes programs smaller', 'Old code usually runs on newer JVMs, so long-lived systems can upgrade safely', 'It removes the need for testing', 'It lets Java run without a JVM'], answer: 1,
      explanation: 'Companies have millions of lines of code; they need upgrades to not break existing programs.',
      whyWrong: ['Size is unrelated.', '', 'Upgrades still need testing.', 'A JVM is always required.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Since Java 9 (from Java 10 onward), how often is a new feature release published?',
      options: ['Every 3 months', 'Every year', 'Every 6 months', 'Every 3 years'], answer: 2,
      explanation: 'Java moved to a six-month release cadence (March and September).',
      whyWrong: ['Too frequent.', 'Too slow — that is not the cadence.', '', 'Old releases were slow like this; not anymore. LTS is every 2 years.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<Integer> nums = List.of(5, 3, 8);
int total = nums.stream().mapToInt(Integer::intValue).sum();
System.out.println(total);`,
      options: ['16', '538', '[5, 3, 8]', 'Compilation error'], answer: 0,
      explanation: 'mapToInt converts Integer to int and sum() adds them: 5 + 3 + 8 = 16.',
      whyWrong: ['', 'Numbers are added, not joined as text.', 'We print the sum, not the list.', 'The code is valid Java 9+.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this runs?',
      code: `List<String> list = List.of("a", "b");
list.add("c");
System.out.println(list);`,
      options: ['Prints [a, b, c]', 'Compilation error', 'Prints [a, b]', 'Throws UnsupportedOperationException'], answer: 3,
      explanation: 'List.of returns an unmodifiable list. add() compiles (it is a List method) but fails at runtime.',
      whyWrong: ['The list cannot be modified.', 'The type is List, which has add(), so it compiles.', 'The exception stops execution before the print.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Interviewer: "Is Java free for commercial use?" Best answer:',
      options: ['No, every company must buy a license', 'Yes — OpenJDK builds such as Eclipse Temurin and Amazon Corretto are free; Oracle JDK has its own license terms', 'Only Java 8 is free', 'Java is free only for students'], answer: 1,
      explanation: 'OpenJDK is open source (GPL with Classpath Exception). Several vendors provide free, production-ready builds.',
      whyWrong: ['Free OpenJDK builds exist.', '', 'All modern OpenJDK versions are free.', 'Companies use free OpenJDK builds commercially.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which answer best explains "Why Java for enterprise back-ends?"',
      options: ['Because it is the newest language', 'Because it has no garbage collector', 'Platform independence, backward compatibility, JIT performance, strong typing, mature ecosystem and big talent pool', 'Because it can only build desktop apps'], answer: 2,
      explanation: 'A strong interview answer lists several concrete, technical and business reasons.',
      whyWrong: ['Java is from 1995 — it is mature, not new.', 'Java has a garbage collector and it is a benefit.', '', 'Java is mainly used for server-side systems.'],
    },
  ],
  keyDefinitions: [
    { term: 'Ecosystem', meaning: 'All the libraries, frameworks, tools and community around a language.' },
    { term: 'Backward compatibility', meaning: 'New versions of Java can run programs written for older versions.' },
    { term: 'LTS', meaning: 'Long-Term Support release that gets fixes for many years (8, 11, 17, 21, 25).' },
    { term: 'OpenJDK', meaning: 'The free, open-source reference implementation of Java.' },
    { term: 'Spring Boot', meaning: 'The most popular Java framework for building web applications and microservices.' },
  ],
  importantNotes: [
    'Java is used mostly on the server side (back-end), not in browsers.',
    'Spring Boot 3 needs Java 17 or later.',
    'A new Java version comes every six months; an LTS version every two years.',
    'Kotlin and Scala also run on the JVM — learning Java helps with them too.',
  ],
  quickRevision: [
    'Why Java: runs anywhere, backward compatible, fast (JIT), safe (GC, typing).',
    'Huge ecosystem: Spring Boot, Hibernate, Maven, JUnit, Kafka.',
    'Many jobs in service and product companies.',
    'Use LTS versions (17/21) for learning and work.',
  ],
}
