import type { Lesson } from '../types'

export const java11Features: Lesson = {
  slug: 'm8-java-11-features',
  javaVersion: 'Java 11 (LTS, September 2018); the example needs --release 11 or later',
  readMinutes: 20,
  kidExplanation:
    'Imagine your favourite video game. Every few months the makers send a small update with a couple of new things. But every few years they release a big "gold edition" that they promise to fix and support for a long, long time. Most schools and shops wait for the gold edition before they switch. Java works the same way: a new version comes out every six months, and some of them are "LTS" (Long-Term Support) gold editions. Java 11 was the first gold edition after Java 8, so it is the version most companies jumped to. It brought handy new tools, like a way to cut extra spaces off words, repeat words, and talk to websites.',
  simplerExplanation:
    'Think of a phone. Your phone gets small updates often, but the big yearly update is the one everyone installs. Java 11 was that big update after Java 8. It added small helpers so you write less code: "strip" removes extra spaces, "repeat" copies a word many times, "isBlank" checks whether there is anything real in the text. A second picture: a toolbox. Java 8 gave you a good toolbox. Java 9, 10 and 11 slipped new tools into it, like a ready-made list maker (List.of) and a built-in internet caller (HttpClient), and took out some old dusty tools nobody used.',
  definition:
    'Java 11 is a Long-Term Support (LTS) release of the Java SE platform, released in September 2018. It is the first LTS after Java 8 and it includes everything added in Java 9 and 10 (modules, JShell, collection factory methods, var) plus its own features: new String methods (isBlank, strip, lines, repeat), Files.readString/writeString, the standard HTTP client in java.net.http, var in lambda parameters, single-file source launch (java Hello.java), Optional.isEmpty, Collection.toArray(IntFunction) and Predicate.not. It also removed the Java EE and CORBA modules from the JDK.',
  why: [
    'Java 8 was getting old; companies needed a supported version with security fixes for years. Java 11 was the first LTS after 8, so it became the standard upgrade target.',
    'Since Java 10 (March 2018), Java ships a new feature release every six months. Non-LTS releases (9, 10, 12, 13 ...) only get about six months of updates from Oracle, so most teams jump from LTS to LTS: 8 → 11 → 17 → 21 → 25.',
    'Java 11 bundles three releases of improvements (9, 10, 11), so upgrading from 8 gives you modules, JShell, List.of, var and the new APIs in one step.',
    'Small everyday helpers (strip, isBlank, repeat, Predicate.not) remove boilerplate and third-party utility code such as Apache Commons StringUtils for simple cases.',
    'A standard, modern HttpClient (HTTP/2, async) removed the need for old HttpURLConnection code in many small services.',
    'Interviewers often ask "what changed between Java 8 and 11?" because many real projects did exactly that migration.',
  ],
  realWorld: {
    title: 'Moving house to a bigger flat',
    text: 'A family stayed in the same flat (Java 8) for years. The building is now old and the owner will stop repairs. They move to a newer building with a long lease (Java 11 LTS). The new flat has some built-in appliances (new APIs like HttpClient and String.strip), so they throw out a few gadgets they brought along (utility libraries). But a few things the old flat had are no longer included, like the old storeroom (Java EE modules such as JAXB), so they must bring those separately (add Maven dependencies). That is exactly what a Java 8 → 11 migration feels like.',
  },
  internal: [
    'Release model: since Java 10, a feature release ships every six months (March and September). Oracle marks some as LTS: 8 (2014), 11 (2018), 17 (2021), 21 (2023), 25 (2025). The LTS gap was three years up to 17, then changed to two years.',
    'Java 9 (2017) added the Java Platform Module System (JPMS, Project Jigsaw, JEP 261): the JDK itself was split into modules such as java.base, java.sql and java.net.http. Your code can stay on the classpath; modules are optional for applications.',
    'Java 9 also added JShell (JEP 222, an interactive REPL), immutable collection factories List.of / Set.of / Map.of (JEP 269), private methods in interfaces, Stream.takeWhile/dropWhile, and Optional.ifPresentOrElse / or / stream.',
    'Java 10 (March 2018) added var for local variables (JEP 286), Optional.orElseThrow() with no arguments, List.copyOf and Collectors.toUnmodifiableList. The "var keyword" lesson covers var in depth.',
    'Java 11 String methods: isBlank() (true for empty or only whitespace), strip()/stripLeading()/stripTrailing() (Unicode-aware, unlike trim() which only removes chars <= U+0020), lines() (a Stream<String> of lines) and repeat(n).',
    'Java 11 file helpers: Files.readString(path) and Files.writeString(path, text) read and write a whole file as a String (UTF-8 by default).',
    'Java 11 standardised the HTTP Client (JEP 321) in the java.net.http module: HttpClient, HttpRequest, HttpResponse, with HTTP/2, WebSocket and async (CompletableFuture) support. It was incubating in 9 and 10.',
    'Java 11 allows var in lambda parameters (JEP 323): (var a, var b) -> a + b. It is useful when you want annotations on lambda parameters, e.g. (@NonNull var s) -> s.length(). All parameters must use var, or none.',
    'Java 11 can run a single source file directly (JEP 330): java Hello.java compiles it in memory and runs it; no .class file is written. Java 22 later extended this to multi-file programs.',
    'Other Java 11 API additions: Optional.isEmpty(), Collection.toArray(IntFunction) (e.g. list.toArray(String[]::new)), Predicate.not(...) and Character.toString(int).',
    'Removals in 11: the Java EE and CORBA modules (JEP 320: java.xml.bind/JAXB, java.xml.ws/JAX-WS, javax.activation, javax.annotation common annotations, java.corba, java.transaction). JavaFX is no longer bundled with Oracle JDK; it lives on as the separate OpenJFX project. Nashorn JavaScript engine was deprecated (removed in 15).',
    'Also in 11: TLS 1.3, ZGC as an experimental collector (JEP 333), Epsilon no-op GC (JEP 318), and Java Flight Recorder open-sourced into OpenJDK (JEP 328).',
    'Licensing: from Java 11, Oracle JDK required a paid subscription for production use under its OTN licence. OpenJDK builds with the same code are free: Eclipse Temurin (Adoptium), Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK, Red Hat. Oracle later made Oracle JDK 17+ free again under its No-Fee Terms and Conditions licence for a limited period, but most teams simply use Temurin or a cloud vendor build.',
  ],
  syntax: {
    code: `// Java 9: immutable collection factories
List<String> roles = List.of("ADMIN", "USER");
Map<String, Integer> stock = Map.of("pen", 10, "book", 4);

// Java 10: var for local variables
var count = roles.size();

// Java 11: String helpers
"  hi  ".strip();        // "hi"
"   ".isBlank();         // true
"a\\nb".lines().count();  // 2
"-".repeat(5);           // "-----"

// Java 11: files
String text = Files.readString(Path.of("notes.txt"));
Files.writeString(Path.of("out.txt"), text.toUpperCase());

// Java 11: standard HTTP client (java.net.http), illustrative only
HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder(URI.create("https://example.com/api/users"))
        .header("Accept", "application/json")
        .GET()
        .build();
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.statusCode() + " " + response.body());
// async: client.sendAsync(request, BodyHandlers.ofString()).thenApply(HttpResponse::body)

// Java 11: var in lambda parameters, Predicate.not, toArray(IntFunction)
BiFunction<Integer, Integer, Integer> add = (var a, var b) -> a + b;
list.stream().filter(Predicate.not(String::isBlank));
String[] arr = list.toArray(String[]::new);

// Java 11: run a single file without javac
// $ java Hello.java`,
    note: 'Files.readString, Files.writeString and HttpClient.send throw IOException (send also throws InterruptedException), so real code must handle or declare them. HttpClient lives in the java.net.http module.',
  },
  example: {
    title: 'A tour of everyday Java 9–11 APIs',
    code: `import java.util.List;
import java.util.Optional;
import java.util.function.Predicate;
import java.util.stream.Collectors;

public class Java11Tour {
    public static void main(String[] args) {
        String raw = "  Asha  ";
        System.out.println("[" + raw.strip() + "]");
        System.out.println("blank? " + "   ".isBlank());
        System.out.println("=".repeat(10));

        String report = "alpha\\nbeta\\n\\ngamma";
        System.out.println("lines = " + report.lines().count());

        List<String> names = List.of("Ravi", " ", "Meena", "");
        List<String> real = names.stream()
                .filter(Predicate.not(String::isBlank))
                .collect(Collectors.toList());
        System.out.println("real = " + real);

        String[] arr = real.toArray(String[]::new);
        System.out.println("array length = " + arr.length);

        Optional<String> nick = Optional.empty();
        System.out.println("nick empty? " + nick.isEmpty());

        var total = real.stream()
                .map((var s) -> s.length())
                .reduce(0, Integer::sum);
        System.out.println("total letters = " + total);
    }
}`,
    output: `[Asha]
blank? true
==========
lines = 4
real = [Ravi, Meena]
array length = 2
nick empty? true
total letters = 9`,
    lineByLine: [
      { lines: '1-4', text: 'Imports. Predicate.not lives on java.util.function.Predicate; Collectors is from Java 8.' },
      { lines: '6-7', text: 'A normal class with main. You could also run this file directly with "java Java11Tour.java" (single-file source launch, Java 11).' },
      { lines: '8-9', text: 'strip() removes leading and trailing whitespace (Unicode-aware). The square brackets show that the spaces are gone.' },
      { lines: '10', text: 'isBlank() is true for a string that is empty or contains only whitespace. isEmpty() (older) would be false here because the length is 3.' },
      { lines: '11', text: 'repeat(10) builds "==========" without a loop or StringBuilder.' },
      { lines: '13-14', text: 'lines() splits on line terminators and returns a Stream<String>. The empty line between beta and gamma counts, so there are 4 lines.' },
      { lines: '16', text: 'List.of (Java 9) creates an immutable list. It does not allow null elements; calling add() on it throws UnsupportedOperationException.' },
      { lines: '17-19', text: 'Predicate.not(String::isBlank) flips the method reference, so we keep only the non-blank names. Before Java 11 you had to write s -> !s.isBlank() because a method reference cannot be negated directly.' },
      { lines: '20', text: 'Prints the filtered list: [Ravi, Meena].' },
      { lines: '22-23', text: 'toArray(String[]::new) (Java 11) creates a correctly typed array using an array constructor reference. Older code wrote toArray(new String[0]).' },
      { lines: '25-26', text: 'Optional.isEmpty() (Java 11) is the opposite of isPresent(). It reads better in if conditions.' },
      { lines: '28-30', text: 'var total (Java 10) infers Integer. (var s) -> s.length() uses var in a lambda parameter (Java 11). Integer::sum adds the lengths: 4 + 5 = 9.' },
      { lines: '31', text: 'Prints the total number of letters.' },
    ],
  },
  execution: [
    'Compile with "javac --release 11 Java11Tour.java". With --release 10 the compiler rejects it (var in lambda parameters and the new String methods do not exist in 10). Or skip javac and run "java Java11Tour.java".',
    'main starts. raw.strip() returns "Asha", printed inside brackets: [Asha].',
    '"   ".isBlank() is true. "=".repeat(10) prints ten equals signs.',
    'report.lines() produces "alpha", "beta", "", "gamma"; count() returns 4.',
    'The stream over List.of("Ravi", " ", "Meena", "") keeps elements where isBlank() is false, giving [Ravi, Meena].',
    'real.toArray(String[]::new) calls the IntFunction with size 0 and then fills a new String[2]; arr.length is 2.',
    'Optional.empty().isEmpty() is true.',
    'The last stream maps each name to its length (4, 5) using (var s) -> s.length() and reduces with Integer::sum to 9.',
  ],
  diagram: {
    title: 'The road from Java 8 to Java 11 (and the LTS train after it)',
    ascii: `  Java 8 (LTS, 2014)  lambdas, streams, Optional
     │
     ▼
  Java 9 (2017)   modules (JPMS), JShell, List.of/Set.of/Map.of,
     │            private interface methods, Optional.or/stream
     ▼
  Java 10 (Mar 2018)   var, List.copyOf, orElseThrow()
     │                 ── 6-month release train starts ──
     ▼
  Java 11 (LTS, Sep 2018)
     ├─ String: isBlank strip lines repeat
     ├─ Files.readString / writeString
     ├─ java.net.http.HttpClient (standard)
     ├─ (var x, var y) -> ...   java Hello.java
     ├─ Optional.isEmpty  Predicate.not  toArray(String[]::new)
     └─ REMOVED: Java EE (JAXB, JAX-WS), CORBA   JavaFX unbundled

  LTS train:  8 ──▶ 11 ──▶ 17 ──▶ 21 ──▶ 25
             2014  2018   2021   2023   2025`,
  },
  mistakes: [
    { mistake: 'Upgrading from 8 to 11 and getting NoClassDefFoundError / ClassNotFoundException for javax.xml.bind.JAXBContext or javax.annotation.PostConstruct.', fix: 'Those Java EE modules were removed in Java 11 (JEP 320). Add them as normal dependencies (e.g. jakarta.xml.bind-api plus an implementation such as org.glassfish.jaxb:jaxb-runtime, jakarta.annotation-api).' },
    { mistake: 'Using trim() and expecting it to remove all kinds of whitespace, e.g. a non-breaking or em space copied from a web page.', fix: 'trim() only removes characters <= U+0020. strip() uses Character.isWhitespace and handles Unicode spaces such as U+2003. Note that U+00A0 (non-breaking space) is not whitespace for either method.' },
    { mistake: 'Calling add() or put() on List.of / Map.of results, or passing null to them.', fix: 'These factories return immutable collections that reject null. Wrap in new ArrayList<>(List.of(...)) if you need a mutable list.' },
    { mistake: 'Mixing var and non-var lambda parameters: (var a, b) -> a + b.', fix: 'Either all parameters use var, or none. Also var a -> a (without parentheses) is not allowed.' },
    { mistake: 'Thinking OpenJDK is a "lower quality" Java and paying for Oracle JDK by default.', fix: 'Oracle JDK and OpenJDK builds such as Temurin or Corretto are built from the same code base. Choose based on support needs and licence, not features.' },
    { mistake: 'Upgrading only the JDK and not the libraries and build plugins (old Lombok, Mockito, ASM, Maven compiler plugin).', fix: 'Upgrade build tools and bytecode-reading libraries together with the JDK, and set maven.compiler.release=11 so javac checks against the Java 11 API.' },
  ],
  realTimeUsage: [
    'Spring Boot 2.1 (late 2018) was the first Spring Boot line to officially support Java 11, and for years Java 11 was the most common runtime for Spring Boot 2.x services. Spring Boot 3 later raised the minimum to Java 17.',
    'Many Java 8 → 11 migrations hit the JAXB removal: SOAP clients, older Swagger/springfox versions and some JWT libraries needed explicit jakarta.xml.bind / jaxb-runtime dependencies.',
    'Docker images for Java services moved to slimmer base images such as eclipse-temurin:11-jre, and jlink (from Java 9 modules) can build a trimmed runtime with only the modules the app needs.',
    'java.net.http.HttpClient is used in small services, CLI tools and tests where pulling in RestTemplate/WebClient or OkHttp is unnecessary. Spring\'s WebClient can also run on top of it through JdkClientHttpConnector (Spring 5.3+).',
    'Java 11 has no records, so DTOs in Java 11 projects usually rely on Lombok. String.isBlank and Predicate.not replaced many StringUtils.isNotBlank calls in validation code.',
    'CI pipelines started using single-file launch (java Script.java) for small helper scripts instead of shell or Python.',
  ],
  interview: [
    {
      q: 'What are the major changes between Java 8 and Java 11?',
      a: 'Java 9: the module system (JPMS), JShell, List.of/Set.of/Map.of, private interface methods, Stream.takeWhile/dropWhile and new Optional methods. Java 10: var for local variables and a six-month release cadence. Java 11: new String methods (isBlank, strip, lines, repeat), Files.readString/writeString, the standard HttpClient in java.net.http, var in lambda parameters, single-file source launch, Optional.isEmpty, Predicate.not, toArray(IntFunction). It also removed the Java EE and CORBA modules and unbundled JavaFX. G1 had already become the default GC in Java 9.',
      followUps: ['Which of these did you actually use in a project?', 'What broke when you migrated from 8 to 11?', 'What is the default garbage collector in Java 11?'],
    },
    {
      q: 'What is an LTS release, and why do companies care?',
      a: 'LTS (Long-Term Support) releases get security and bug fixes for many years from Oracle and other vendors, while non-LTS releases are only updated until the next release six months later. Companies want stable, patched runtimes, so they upgrade from LTS to LTS: 8, 11, 17, 21, 25. The LTS interval was three years up to 17 and became two years after that.',
      followUps: ['Is Java 15 an LTS?', 'Who provides free long-term updates for OpenJDK?'],
    },
    {
      q: 'What is the difference between trim() and strip()?',
      a: 'trim() (Java 1.0) removes leading and trailing characters whose code is <= U+0020, which includes ASCII spaces and control characters. strip() (Java 11) removes leading and trailing characters for which Character.isWhitespace is true, so it also handles Unicode whitespace such as U+2003 (em space). stripLeading and stripTrailing remove only one side. isBlank() is true when the string is empty or contains only whitespace.',
      followUps: ['What is the difference between isEmpty() and isBlank()?', 'Does strip() remove a non-breaking space (U+00A0)?'],
    },
    {
      q: 'Oracle JDK vs OpenJDK: which should a company use?',
      a: 'They share the same source code. Since Java 11 the differences are mainly licence and support: Oracle JDK 11 needed a paid subscription for production, and Oracle JDK 17+ is free under its No-Fee Terms for a period. OpenJDK builds such as Eclipse Temurin, Amazon Corretto, Azul Zulu and Microsoft Build of OpenJDK are free under GPL with the Classpath Exception, and several vendors provide long-term updates. Most companies use one of these builds or the one bundled by their cloud provider.',
      followUps: ['What is Adoptium?', 'What licence does OpenJDK use?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these Java releases is an LTS (Long-Term Support) release?',
      options: ['Java 9', 'Java 10', 'Java 11', 'Java 13'], answer: 2,
      explanation: 'The LTS releases are 8, 11, 17, 21 and 25. Java 9, 10 and 13 were short-lived feature releases.',
      whyWrong: ['Java 9 was supported only until Java 10 came out.', 'Java 10 was a six-month feature release.', '', 'Java 13 was a non-LTS feature release.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println("  hi  ".strip().length());`,
      options: ['6', '2', '4', '0'], answer: 1,
      explanation: 'strip() removes the two leading and two trailing spaces, leaving "hi" with length 2.',
      whyWrong: ['That is the length before stripping.', '', 'Both sides are stripped, not just one.', 'The letters h and i remain.'],
    },
    {
      difficulty: 'BASIC', question: 'In Java 11, what does the command "java Hello.java" do?',
      options: ['Fails, because java only runs .class files', 'Converts Hello.java to Hello.class on disk and exits', 'Opens JShell with Hello.java loaded', 'Compiles the file in memory and runs it, without writing a .class file'], answer: 3,
      explanation: 'JEP 330 (Java 11) added single-file source-code launch: the launcher compiles the source in memory and runs its main method.',
      whyWrong: ['That was true before Java 11.', 'No .class file is written.', 'JShell is a separate tool (jshell).', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println("ab".repeat(3) + "|" + "".isBlank() + "|" + " \\t ".isBlank());`,
      options: ['ababab|true|true', 'ababab|true|false', 'ab ab ab|false|true', 'ababab|false|false'], answer: 0,
      explanation: 'repeat(3) gives "ababab". isBlank() is true for an empty string and for a string of only whitespace (space and tab).',
      whyWrong: ['', 'Tabs are whitespace, so " \\t " is blank.', 'repeat adds no separator, and "" is blank.', 'Both strings are blank.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed? (\\u2003 is the Unicode EM SPACE character)',
      code: `String s = "\\u2003Hi\\u2003";
System.out.println(s.trim().length() + " " + s.strip().length());`,
      options: ['2 2', '4 4', '4 2', '2 4'], answer: 2,
      explanation: 'trim() only removes characters <= U+0020, so the em spaces stay (length 4). strip() is Unicode-aware and removes them (length 2).',
      whyWrong: ['trim() does not remove U+2003.', 'strip() does remove U+2003 because Character.isWhitespace is true for it.', '', 'This is reversed: strip removes more than trim.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which lambda compiles in Java 11?',
      options: ['(var a, b) -> a + b', '(var a, var b) -> a + b', '(var a, Integer b) -> a + b', 'var a -> a * 2'], answer: 1,
      explanation: 'JEP 323 allows var for lambda parameters, but all parameters must use var, and parentheses are required.',
      whyWrong: ['Cannot mix var and implicitly typed parameters (javac: "cannot mix \'var\' and implicitly-typed parameters").', '', 'Cannot mix var and explicitly typed parameters.', 'var parameters need parentheses.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this runs?',
      code: `List<Integer> l = List.of(1, 2, 3);
l.add(4);
System.out.println(l);`,
      options: ['Prints [1, 2, 3, 4]', 'Compilation error', 'Prints [1, 2, 3]', 'UnsupportedOperationException at runtime'], answer: 3,
      explanation: 'List.of (Java 9) returns an immutable list. add() compiles (it is part of the List interface) but throws UnsupportedOperationException.',
      whyWrong: ['The list cannot grow.', 'add() exists on the List interface, so it compiles.', 'The exception happens before println runs.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `long n = Stream.of("a", "", " ", "b")
        .filter(Predicate.not(String::isEmpty))
        .count();
System.out.println(n);`,
      options: ['3', '2', '4', '1'], answer: 0,
      explanation: 'Predicate.not(String::isEmpty) keeps non-empty strings: "a", " " and "b". A single space is not empty (it is blank), so the count is 3.',
      whyWrong: ['', 'That would be the answer with isBlank instead of isEmpty.', 'The empty string "" is removed.', 'Only one element is removed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why did most companies upgrade from Java 8 straight to Java 11 instead of 9 or 10?',
      options: ['Java 9 and 10 were never released to the public', 'Java 11 was the first LTS after 8; 9 and 10 only got about six months of updates', 'Java 11 is the only version that supports lambdas', 'Java 9 and 10 required a paid licence while 11 is free'], answer: 1,
      explanation: 'Production systems need long-term security patches. 9 and 10 were short-lived feature releases, so teams waited for the next LTS, Java 11.',
      whyWrong: ['They were public releases.', '', 'Lambdas exist since Java 8.', 'Licensing became stricter for Oracle JDK with 11, not looser.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'After moving a Spring app from Java 8 to 11, startup fails with ClassNotFoundException: javax.xml.bind.JAXBContext. What is the cause?',
      options: ['A bug in Spring that was fixed in Java 12', 'The application must be converted to JPMS modules', 'The JAXB module was removed from the JDK in Java 11, so it must be added as a dependency', 'JAXB only works with Oracle JDK, not OpenJDK'], answer: 2,
      explanation: 'JEP 320 removed the Java EE and CORBA modules (including java.xml.bind) from Java 11. Add the JAXB API and an implementation as Maven/Gradle dependencies.',
      whyWrong: ['It is a JDK change, not a Spring bug.', 'Classpath applications still work; modules are optional.', '', 'Neither Oracle JDK 11 nor OpenJDK 11 contains JAXB.'],
    },
  ],
  keyDefinitions: [
    { term: 'LTS', meaning: 'Long-Term Support release that receives fixes for years: 8, 11, 17, 21, 25.' },
    { term: 'Six-month cadence', meaning: 'Since Java 10, a new feature release ships every March and September.' },
    { term: 'JPMS', meaning: 'Java Platform Module System (Java 9). Splits the JDK and optionally apps into modules with module-info.java.' },
    { term: 'JShell', meaning: 'Interactive Java REPL added in Java 9 for trying code without a class or main method.' },
    { term: 'java.net.http.HttpClient', meaning: 'Standard HTTP client finalized in Java 11 (JEP 321), supporting HTTP/2 and async calls.' },
    { term: 'Single-file source launch', meaning: 'java Hello.java compiles in memory and runs a one-file program (JEP 330, Java 11).' },
    { term: 'OpenJDK build', meaning: 'A free binary of the OpenJDK source, e.g. Eclipse Temurin, Amazon Corretto, Azul Zulu.' },
  ],
  importantNotes: [
    'Java 11 = everything from 9 and 10 + its own features. When someone says "Java 11 features" they often include List.of and var too.',
    'var for local variables arrived in Java 10; Java 11 only extended it to lambda parameters.',
    'Java EE and CORBA modules were removed in 11. Add JAXB / JAX-WS / javax.annotation as dependencies if you still need them.',
    'strip() is Unicode-aware; trim() is not. isBlank() is not the same as isEmpty().',
    'Collection factories (List.of, Map.of) are immutable and reject nulls.',
    'Show HttpClient in code reviews, but in Spring apps you will more often see RestTemplate, WebClient or the newer RestClient.',
    'Java 11 reached the end of Oracle Premier Support in 2023; vendors such as Temurin and Corretto still publish updates, but new projects should start on 21 or 25.',
  ],
  quickRevision: [
    'LTS: 8 → 11 → 17 → 21 → 25. New release every 6 months since Java 10.',
    '9: modules, JShell, List.of/Set.of/Map.of. 10: var.',
    '11 String: isBlank, strip, stripLeading, stripTrailing, lines, repeat.',
    '11 APIs: Files.readString/writeString, HttpClient, Optional.isEmpty, Predicate.not, toArray(String[]::new).',
    '11 language/tools: (var a, var b) -> ..., java Hello.java.',
    '11 removed: Java EE + CORBA modules; JavaFX unbundled.',
    'Oracle JDK vs OpenJDK: same code, different licence. Temurin/Corretto are free.',
  ],
}
