import type { Lesson } from '../types'

export const jdbcDrivers: Lesson = {
  slug: 'm9-jdbc-drivers',
  readMinutes: 18,
  kidExplanation:
    'Suppose you speak only English and your new friend speaks only Japanese. You need a translator. A JDBC driver is the translator between Java and a database. Java says "getConnection" and "executeQuery" in its own words, and the MySQL driver turns that into the special language MySQL understands, then translates the answer back. Each database needs its own translator: one for MySQL, another for PostgreSQL, another for Oracle.',
  simplerExplanation:
    'Think of a printer. When you plug a new printer into a computer, the computer needs a "printer driver" so it knows how to talk to that exact printer. A JDBC driver is the same idea for databases: a small JAR file that teaches Java how to talk to one kind of database. Another example: game cartridges. The console (Java) is the same, but you slot in the cartridge (driver) for the game (database) you want to play.',
  definition:
    'A JDBC driver is a vendor-supplied library that implements the java.sql interfaces (Driver, Connection, Statement, ResultSet, ...) for one database. The JDBC specification describes four driver types: Type 1 (JDBC-ODBC bridge), Type 2 (native-API, partly Java), Type 3 (network protocol through middleware) and Type 4 (thin, pure Java, speaks the database\'s own protocol). Modern drivers such as MySQL Connector/J and the PostgreSQL JDBC driver are Type 4.',
  why: [
    'The JDK contains only the JDBC interfaces. Without a driver JAR on the classpath you cannot connect to any database.',
    'Choosing the right driver dependency (and version) is part of every project setup, and "No suitable driver found" is one of the first errors beginners hit.',
    'Understanding driver auto-loading explains why old tutorials used Class.forName and why modern code does not.',
    'Interviewers like the four driver types question; the important practical answer is "Type 4, because it is pure Java and needs no native install".',
  ],
  realWorld: {
    title: 'Electrical plug adapters when travelling',
    text: 'Your laptop charger (Java app) is the same everywhere, but each country has its own socket (database). You carry an adapter for the country you visit. The old way (Type 1) was like chaining two adapters plus a converter box: it worked but was slow and fragile. Type 2 needed the hotel to install something in the wall (native client libraries). Type 3 sent your power through a middle box. Type 4 is a single adapter that plugs straight into the wall, which is why everybody uses it now.',
  },
  internal: [
    'Each driver JAR contains a text file META-INF/services/java.sql.Driver whose content is the driver class name, e.g. com.mysql.cj.jdbc.Driver.',
    'The first time DriverManager is used, it loads all classes listed in such files with ServiceLoader. Loading the driver class runs its static initializer, which calls DriverManager.registerDriver(new Driver()).',
    'Before JDBC 4.0 (Java 6) there was no ServiceLoader step, so you had to write Class.forName("com.mysql.jdbc.Driver") to load the class and trigger that static block. Today the call is harmless but unnecessary in normal applications.',
    'On getConnection(url, ...), DriverManager tries each registered driver in turn. A driver returns null from connect() (and false from acceptsURL) when the URL prefix is not its own, so the next driver is tried.',
    'If no driver accepts the URL, DriverManager throws SQLException "No suitable driver found for <url>" with SQLState 08001. Usual causes: the driver JAR is missing from the runtime classpath, the URL is misspelled (jdbc:mysql:/localhost, jdbc:mysq://, missing jdbc:), or the driver class was loaded by a class loader DriverManager cannot see.',
    'A Type 4 driver opens a plain TCP socket to the server (MySQL on port 3306, PostgreSQL on 5432) and speaks the vendor\'s wire protocol directly in Java code.',
  ],
  syntax: {
    code: `<!-- Maven: MySQL Connector/J (Type 4). Spring Boot manages the version. -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>

<!-- Maven: PostgreSQL JDBC driver (Type 4) -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>

// Driver classes and URLs
// MySQL      : com.mysql.cj.jdbc.Driver   jdbc:mysql://localhost:3306/shop
// PostgreSQL : org.postgresql.Driver      jdbc:postgresql://localhost:5432/shop
// Old MySQL 5.x name (deprecated): com.mysql.jdbc.Driver

// Not needed since JDBC 4.0, but you may see it in old code:
// Class.forName("com.mysql.cj.jdbc.Driver");`,
    note: 'Outside Spring Boot\'s dependency management, add an explicit <version>. The old coordinates mysql:mysql-connector-java were relocated to com.mysql:mysql-connector-j starting with Connector/J 8.0.31. runtime scope means the driver is not needed to compile your code, only to run it, because your code uses java.sql interfaces.',
  },
  example: {
    title: 'Watching driver auto-loading and the "No suitable driver" error',
    code: `import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.sql.Connection;
import java.sql.Driver;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.List;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. Drivers found automatically by ServiceLoader (no Class.forName)
        List<String> names = DriverManager.drivers()
                .map(d -> d.getClass().getName())
                .sorted()
                .toList();
        System.out.println("Registered drivers: " + names);

        // 2. The file inside the driver JAR that makes auto-loading work
        try (InputStream in = Main.class.getClassLoader()
                .getResourceAsStream("META-INF/services/java.sql.Driver");
             BufferedReader reader = new BufferedReader(new InputStreamReader(in))) {
            System.out.println("META-INF/services/java.sql.Driver -> " + reader.readLine());
        }

        // 3. DriverManager asks each driver: "do you accept this URL?"
        String h2Url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";
        Driver driver = DriverManager.getDriver(h2Url);
        System.out.println("Accepts H2 URL?    " + driver.acceptsURL(h2Url));
        System.out.println("Accepts MySQL URL? " + driver.acceptsURL("jdbc:mysql://localhost:3306/shop"));
        System.out.println("Driver version:    " + driver.getMajorVersion() + "." + driver.getMinorVersion());

        try (Connection con = DriverManager.getConnection(h2Url, "app_user", "secret")) {
            System.out.println("Connected with:    " + con.getMetaData().getDriverName());
        }

        // 4. MySQL Connector/J is NOT on the classpath -> classic error
        try {
            DriverManager.getConnection("jdbc:mysql://localhost:3306/shop", "app_user", "secret");
        } catch (SQLException e) {
            System.out.println("Error:    " + e.getMessage());
            System.out.println("SQLState: " + e.getSQLState());
        }
    }
}`,
    output: `Registered drivers: [org.h2.Driver]
META-INF/services/java.sql.Driver -> org.h2.Driver
Accepts H2 URL?    true
Accepts MySQL URL? false
Driver version:    2.4
Connected with:    H2 JDBC Driver
Error:    No suitable driver found for jdbc:mysql://localhost:3306/shop
SQLState: 08001`,
    lineByLine: [
      { lines: '12-16', text: 'DriverManager.drivers() (Java 9+) returns a Stream of all registered drivers. We never called Class.forName; the H2 driver is there because ServiceLoader found it. The names are sorted so the output is always the same.' },
      { lines: '17', text: 'Only the H2 JAR is on the classpath, so only org.h2.Driver is listed. Add mysql-connector-j and com.mysql.cj.jdbc.Driver would appear too.' },
      { lines: '20-23', text: 'Reads the service file from the driver JAR. Its single line names the driver class. This file is the whole secret behind auto-loading.' },
      { lines: '27', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '28', text: 'getDriver(url) asks DriverManager which registered driver accepts this URL.' },
      { lines: '29-30', text: 'acceptsURL is how a driver says "this URL is mine". The H2 driver accepts jdbc:h2: URLs and rejects jdbc:mysql: URLs.' },
      { lines: '31', text: 'Every Driver reports its own major and minor version (2.4 for H2 2.4.x).' },
      { lines: '33-35', text: 'A normal connection through the auto-loaded driver.' },
      { lines: '37-43', text: 'No registered driver accepts jdbc:mysql:, so DriverManager throws SQLException "No suitable driver found" with SQLState 08001 (unable to establish connection). This is exactly what you see when mysql-connector-j is missing from the classpath.' },
    ],
  },
  execution: [
    'The first use of DriverManager triggers driver loading: ServiceLoader reads META-INF/services/java.sql.Driver from the H2 JAR and loads org.h2.Driver, whose static block registers it.',
    'drivers() lists the registered drivers: "[org.h2.Driver]" is printed.',
    'The service file is read from the classpath and its single line, "org.h2.Driver", is printed.',
    'getDriver(h2Url) returns the H2 driver. acceptsURL returns true for the H2 URL and false for the MySQL URL. The version 2.4 is printed.',
    'A connection is opened and the driver name "H2 JDBC Driver" is printed; try-with-resources closes it.',
    'getConnection with a jdbc:mysql: URL is attempted. The H2 driver declines it and no other driver is registered, so SQLException is thrown.',
    'The catch block prints the message and SQLState 08001.',
  ],
  diagram: {
    title: 'Driver types and auto-loading',
    ascii: `  Type 1  Java ─▶ JDBC-ODBC bridge ─▶ ODBC driver ─▶ DB  (removed in Java 8)
  Type 2  Java ─▶ JDBC driver ─▶ native client lib (C) ─▶ DB
  Type 3  Java ─▶ JDBC driver ─▶ middleware server ─────▶ DB
  Type 4  Java ─▶ pure-Java driver ──── DB protocol ────▶ DB   ✔ used today

  Auto-loading (JDBC 4.0+)
  mysql-connector-j.jar
   └─ META-INF/services/java.sql.Driver  ──contains──▶ "com.mysql.cj.jdbc.Driver"
                    │
        ServiceLoader (inside DriverManager)
                    │ loads class → static block → registerDriver(...)
                    ▼
  getConnection("jdbc:mysql://...")
     driver 1: acceptsURL? no  → next
     driver 2: acceptsURL? yes → connect()
     none?  → SQLException: No suitable driver found (SQLState 08001)`,
  },
  mistakes: [
    { mistake: 'Forgetting the driver dependency, or adding it with test scope only, and getting "No suitable driver found".', fix: 'Add com.mysql:mysql-connector-j (runtime scope is fine) so the JAR is on the runtime classpath.' },
    { mistake: 'Typos in the URL: jdbc:mysql:/localhost:3306/shop, mysql://localhost/shop (missing jdbc:), jdbc:mysq://...', fix: 'Use the exact form jdbc:mysql://host:3306/db. A wrong prefix also produces "No suitable driver found", even with the JAR present.' },
    { mistake: 'Using the old artifact mysql:mysql-connector-java or the old class com.mysql.jdbc.Driver.', fix: 'Use com.mysql:mysql-connector-j and, if a class name is needed (e.g. spring.datasource.driver-class-name), com.mysql.cj.jdbc.Driver.' },
    { mistake: 'Writing Class.forName(...) everywhere "to be safe".', fix: 'Not needed with JDBC 4 drivers. If you hard-code the class name, a ClassNotFoundException will appear when the JAR is missing, but the real fix is still adding the dependency.' },
    { mistake: 'Mixing up the driver version with the database version.', fix: 'Connector/J 8.x and 9.x support current MySQL servers; check the vendor compatibility notes rather than matching numbers.' },
  ],
  realTimeUsage: [
    'Spring Boot projects created with Spring Initializr add com.mysql:mysql-connector-j with runtime scope when you choose the "MySQL Driver" option.',
    'Spring Boot usually infers the driver class from spring.datasource.url, so spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver is optional.',
    'Integration tests often swap in H2 or a Testcontainers MySQL instance just by changing the URL and driver dependency, thanks to the standard API.',
    'In application servers (Tomcat, WildFly) the driver JAR is sometimes placed in the server\'s lib folder and connections are exposed as a JNDI DataSource.',
    'Cloud databases (Amazon RDS for MySQL, Azure Database for MySQL) are reached with the same Type 4 Connector/J driver, just with a different host and SSL settings.',
  ],
  interview: [
    {
      q: 'What are the four types of JDBC drivers? Which one is used today and why?',
      a: 'Type 1: JDBC-ODBC bridge, translated JDBC to ODBC; slow and removed in Java 8. Type 2: native-API driver, partly Java and partly native client library; needs a native install on every machine. Type 3: network-protocol driver, talks to a middleware server that talks to the database. Type 4: thin, pure-Java driver that speaks the database protocol directly over TCP. Type 4 is used today because it is platform-independent, needs no native libraries or middleware, and is distributed as a single JAR (MySQL Connector/J, PostgreSQL JDBC).',
      followUps: ['Is the Oracle OCI driver Type 2 or Type 4?', 'Why was the JDBC-ODBC bridge removed?'],
    },
    {
      q: 'Why is Class.forName no longer needed to load a JDBC driver?',
      a: 'Since JDBC 4.0 (Java 6), DriverManager uses ServiceLoader to find drivers. Each driver JAR has a META-INF/services/java.sql.Driver file listing its driver class; DriverManager loads that class, and its static initializer registers the driver. Before JDBC 4.0, Class.forName was the way to load the class and trigger the static registration.',
      followUps: ['What does a driver\'s static initializer do?', 'When might you still need to register a driver manually?'],
    },
    {
      q: 'What causes "No suitable driver found for jdbc:mysql://..."?',
      a: 'DriverManager found no registered driver that accepts the URL. Common causes: the driver JAR is not on the runtime classpath (missing dependency, wrong scope, not packaged), the URL is malformed (wrong prefix or typo), or the driver was loaded by a class loader DriverManager cannot see, which can happen in some container setups.',
      followUps: ['How is this different from a "Communications link failure"?', 'How do you list registered drivers?'],
    },
    {
      q: 'Which Maven dependency and driver class would you use for MySQL today?',
      a: 'Dependency com.mysql:mysql-connector-j (usually runtime scope; Spring Boot manages its version). Driver class com.mysql.cj.jdbc.Driver. The older mysql:mysql-connector-java coordinates and the com.mysql.jdbc.Driver class name are legacy.',
      followUps: ['Why is runtime scope enough?', 'What is the default MySQL port?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JDBC driver type is a pure-Java driver that talks directly to the database using its network protocol?',
      options: ['Type 1', 'Type 2', 'Type 3', 'Type 4'], answer: 3,
      explanation: 'Type 4 (thin) drivers are written entirely in Java and speak the database\'s wire protocol directly.',
      whyWrong: ['Type 1 went through ODBC.', 'Type 2 relies on native client libraries.', 'Type 3 goes through a middleware server.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the driver class name for current MySQL Connector/J?',
      options: ['com.mysql.cj.jdbc.Driver', 'com.mysql.jdbc.Driver', 'java.sql.MySqlDriver', 'org.mysql.Driver'], answer: 0,
      explanation: 'Connector/J 8.0 and later use com.mysql.cj.jdbc.Driver.',
      whyWrong: ['', 'This is the old, deprecated name from Connector/J 5.x.', 'The JDK contains no MySQL driver.', 'This class does not exist.'],
    },
    {
      difficulty: 'BASIC', question: 'In which Java version was the JDBC-ODBC bridge (Type 1) removed from the JDK?',
      options: ['Java 5', 'Java 8', 'Java 11', 'Java 17'], answer: 1,
      explanation: 'The sun.jdbc.odbc bridge was removed in Java 8.',
      whyWrong: ['It still existed in Java 5.', '', 'It was already gone before Java 11.', 'It was already gone before Java 17.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Only the H2 driver is on the classpath. What is printed?',
      code: `try {
    Connection con = DriverManager.getConnection(
        "jdbc:postgresql://localhost:5432/shop", "app_user", "secret");
    System.out.println("Connected");
} catch (SQLException e) {
    System.out.println(e.getMessage());
}`,
      options: ['Connected', 'Connection refused', 'No suitable driver found for jdbc:postgresql://localhost:5432/shop', 'ClassNotFoundException'], answer: 2,
      explanation: 'No registered driver accepts the jdbc:postgresql: prefix, so DriverManager throws SQLException with that message before any network call.',
      whyWrong: ['There is no PostgreSQL driver to connect with.', 'No network connection is even attempted without a matching driver.', '', 'DriverManager does not load classes by name here; it throws SQLException.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The MySQL driver JAR is NOT on the classpath. What is printed?',
      code: `try {
    Class.forName("com.mysql.cj.jdbc.Driver");
    System.out.println("Loaded");
} catch (ClassNotFoundException e) {
    System.out.println("ClassNotFoundException");
}`,
      options: ['Loaded', 'ClassNotFoundException', 'No suitable driver found', 'Nothing; it fails to compile'], answer: 1,
      explanation: 'Class.forName looks for the class at runtime. It is not on the classpath, so ClassNotFoundException is thrown and caught.',
      whyWrong: ['The class cannot be found.', '', 'That SQLException message comes from DriverManager.getConnection, not Class.forName.', 'It compiles: the class name is just a String.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which file inside a driver JAR enables automatic driver loading?',
      options: ['META-INF/MANIFEST.MF', 'jdbc.properties', 'META-INF/services/java.sql.Driver', 'module-info.java only'], answer: 2,
      explanation: 'ServiceLoader reads META-INF/services/java.sql.Driver, which names the driver class to load.',
      whyWrong: ['The manifest is not used for driver discovery.', 'There is no standard file with this name.', '', 'Modular JARs can declare "provides java.sql.Driver", but the classic, universal mechanism is the services file.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A Spring Boot app has mysql-connector-j declared with <scope>test</scope>. What happens when the packaged app starts with spring.datasource.url=jdbc:mysql://...?',
      options: ['It works because Spring Boot includes MySQL', 'It works only on Linux', 'Hibernate generates the driver', 'Startup fails because the driver is not on the runtime classpath'], answer: 3,
      explanation: 'Test-scoped dependencies are not packaged into the application, so no MySQL driver is available at runtime and DataSource creation fails.',
      whyWrong: ['Spring Boot does not ship database drivers by default.', 'The OS is irrelevant.', 'Hibernate needs a JDBC driver; it cannot create one.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Why can a driver dependency be given runtime scope in Maven?',
      options: ['Application code compiles against java.sql interfaces, so the driver is needed only when the program runs', 'Drivers are downloaded at runtime from the internet', 'runtime scope makes the driver faster', 'The compiler cannot read driver JARs'], answer: 0,
      explanation: 'Nothing in your source code references driver classes directly, so the compiler does not need them; the runtime does.',
      whyWrong: ['', 'Maven packages it; nothing is downloaded at runtime.', 'Scope does not affect speed.', 'The compiler can read any JAR; it just does not need this one.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is the Type 4 driver the standard choice today?',
      options: ['It is the only type that supports SQL', 'It needs a native client installed on every machine', 'It is pure Java, platform-independent, needs no native libraries or middleware, and ships as one JAR', 'It is bundled with the JDK'], answer: 2,
      explanation: 'Type 4 drivers just need to be on the classpath; they work on any OS where Java runs.',
      whyWrong: ['All driver types send SQL.', 'That describes Type 2.', '', 'No vendor driver is bundled with the JDK.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is NOT a cause of "No suitable driver found"?',
      options: ['Driver JAR missing from the runtime classpath', 'URL written as jdbc:mysq://localhost:3306/shop', 'Wrong database password', 'URL missing the "jdbc:" prefix'], answer: 2,
      explanation: 'A wrong password means a driver was found and connected, so the server rejects the login with an "Access denied" error instead.',
      whyWrong: ['A missing JAR is the most common cause.', 'A misspelled prefix matches no driver.', '', 'Without "jdbc:" no driver accepts the URL.'],
    },
  ],
  keyDefinitions: [
    { term: 'JDBC driver', meaning: 'Vendor library implementing java.sql interfaces for one database.' },
    { term: 'Type 4 (thin) driver', meaning: 'Pure-Java driver speaking the database protocol directly; e.g. MySQL Connector/J.' },
    { term: 'ServiceLoader', meaning: 'JDK mechanism that discovers implementations listed in META-INF/services files.' },
    { term: 'META-INF/services/java.sql.Driver', meaning: 'File in a driver JAR naming its Driver class for auto-loading.' },
    { term: 'SQLState 08001', meaning: 'Standard code for "unable to establish connection", used with "No suitable driver found".' },
  ],
  importantNotes: [
    'Four types: 1 bridge (removed in Java 8), 2 native-API, 3 network/middleware, 4 thin pure Java.',
    'Use Type 4: com.mysql:mysql-connector-j, class com.mysql.cj.jdbc.Driver.',
    'Auto-loading via ServiceLoader since JDBC 4.0; Class.forName is legacy.',
    '"No suitable driver" = no driver accepted the URL: missing JAR or bad URL.',
    'Wrong password or server down produce different errors, not "No suitable driver".',
  ],
  quickRevision: [
    'Type 4 = pure Java = what everyone uses.',
    'MySQL: com.mysql:mysql-connector-j, com.mysql.cj.jdbc.Driver, jdbc:mysql://localhost:3306/db.',
    'PostgreSQL: org.postgresql:postgresql, org.postgresql.Driver, jdbc:postgresql://localhost:5432/db.',
    'DriverManager.drivers() lists registered drivers (Java 9+).',
  ],
}
