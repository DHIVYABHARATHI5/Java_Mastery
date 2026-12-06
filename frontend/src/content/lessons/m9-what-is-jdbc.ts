import type { Lesson } from '../types'

export const whatIsJdbc: Lesson = {
  slug: 'm9-what-is-jdbc',
  readMinutes: 20,
  kidExplanation:
    'Imagine your school library keeps all its books in a big locked room. You cannot walk in yourself. Instead there is a librarian at the window: you hand her a slip that says "Give me all books about animals", she goes inside, and comes back with a pile of books. JDBC is that librarian window for Java. The locked room is the database, the slip is an SQL query, and the pile of books is the result. Java never walks into the database; it always talks through JDBC.',
  simplerExplanation:
    'Think of a TV remote. One remote has the same buttons (power, volume, channel) whatever brand of TV you point it at, because each TV understands the remote\'s signals. JDBC is the "remote" with standard buttons like getConnection, executeQuery and next. The database driver is the part inside each TV brand that understands those buttons. Another example: a phone charger with a universal plug. Your Java program is the phone, the database is the power socket, and the driver is the adapter for that country (MySQL, PostgreSQL, Oracle). Change the adapter, keep the phone.',
  definition:
    'JDBC (Java Database Connectivity) is the standard Java API for connecting to relational databases, sending SQL statements and reading the results. It lives in the java.sql package (Connection, DriverManager, Statement, PreparedStatement, ResultSet, SQLException) and the javax.sql package (DataSource, connection pooling and RowSet support). JDBC itself is mostly interfaces; each database vendor ships a driver JAR that implements them.',
  why: [
    'Java programs need a way to store and read data that survives after the program stops: orders, users, payments. Relational databases like MySQL do that, and JDBC is how Java talks to them.',
    'Write once, switch the driver: your code uses only java.sql interfaces, so moving from MySQL to PostgreSQL is mostly a change of driver JAR and JDBC URL (plus any vendor-specific SQL you used).',
    'It gives one consistent set of steps for every database: get a connection, create a statement, execute SQL, read the ResultSet, close everything.',
    'Every higher-level tool is built on it: JPA, Hibernate, Spring Data JPA, Spring JdbcTemplate, MyBatis, jOOQ and Flyway all call JDBC underneath. Knowing JDBC helps you debug them.',
    'It is a classic interview topic: the JDBC steps, Statement vs PreparedStatement, and SQL injection come up again and again.',
  ],
  realWorld: {
    title: 'An online shop showing its product list',
    text: 'When you open the "Products under 100 rupees" page of a shopping site written in Java, the server asks its MySQL database: SELECT id, name, price FROM product WHERE price < 100. That question travels through JDBC: the app borrows a Connection, sends the query with a PreparedStatement, walks through the ResultSet row by row to build product objects, and returns the connection. In a Spring Boot shop you rarely see these calls because Spring Data JPA or JdbcTemplate writes them for you, but they still happen on every request.',
  },
  internal: [
    'Your code calls DriverManager.getConnection(url, user, password). DriverManager looks at the URL prefix (jdbc:mysql:, jdbc:postgresql:, jdbc:h2:) and asks each registered driver whether it accepts that URL.',
    'The matching driver (for MySQL, com.mysql.cj.jdbc.Driver from Connector/J) opens a TCP connection to the database server (MySQL listens on port 3306 by default), logs in, and returns an object that implements java.sql.Connection.',
    'con.createStatement() or con.prepareStatement(sql) returns the driver\'s own implementation of Statement or PreparedStatement. Your variables are typed as interfaces, so your code never depends on the vendor classes.',
    'executeQuery(...) sends the SQL to the server, which parses it, plans it, runs it and streams rows back. The driver wraps those rows in a ResultSet.',
    'A ResultSet has a cursor that starts before the first row. Each rs.next() moves it forward one row and returns false when there are no more rows. getInt/getString/getObject read columns of the current row.',
    'close() releases the server-side session, memory and the network socket. With try-with-resources, Java closes ResultSet, then Statement, then Connection automatically (in reverse order of opening), even if an exception is thrown.',
  ],
  syntax: {
    code: `// The classic JDBC steps against MySQL
// (needs com.mysql:mysql-connector-j on the classpath)
String url = "jdbc:mysql://localhost:3306/shop";

try (Connection con = DriverManager.getConnection(url, "app_user", "secret");      // 1. connect
     PreparedStatement ps = con.prepareStatement(                                    // 2. statement
             "SELECT id, name, price FROM product WHERE price < ?")) {
    ps.setBigDecimal(1, new BigDecimal("100"));                                     //    bind value
    try (ResultSet rs = ps.executeQuery()) {                                        // 3. execute
        while (rs.next()) {                                                         // 4. process
            System.out.println(rs.getInt("id") + " " + rs.getString("name"));
        }
    }
}                                                                                   // 5. auto-close
// SQLException must be caught or declared (it is a checked exception)`,
    note: 'Since JDBC 4.0 (Java 6) you do not need Class.forName("com.mysql.cj.jdbc.Driver"): drivers on the classpath register themselves through ServiceLoader. Use executeQuery for SELECT (returns a ResultSet) and executeUpdate for INSERT/UPDATE/DELETE/DDL (returns the affected row count).',
  },
  example: {
    title: 'A first complete JDBC program: create, insert, query, close',
    code: `import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

public class Main {
    public static void main(String[] args) {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";

        try (Connection con = DriverManager.getConnection(url, "app_user", "secret");
             Statement st = con.createStatement()) {

            st.executeUpdate("CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(50), price DECIMAL(10,2))");
            int rows = st.executeUpdate("INSERT INTO product VALUES (1, 'Pen', 20.00), (2, 'Notebook', 55.50), (3, 'Bag', 799.00)");
            System.out.println("Inserted rows: " + rows);

            String sql = "SELECT id, name, price FROM product WHERE price < ? ORDER BY id";
            try (PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setInt(1, 100);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        int id = rs.getInt("id");
                        String name = rs.getString("name");
                        double price = rs.getDouble("price");
                        System.out.println(id + " | " + name + " | " + price);
                    }
                }
            }
            System.out.println("Connection open inside try? " + !con.isClosed());
        } catch (SQLException e) {
            System.out.println("Database error: " + e.getMessage());
        }
        System.out.println("All resources closed");
    }
}`,
    output: `Inserted rows: 3
1 | Pen | 20.0
2 | Notebook | 55.5
Connection open inside try? true
All resources closed`,
    lineByLine: [
      { lines: '1-6', text: 'Every JDBC type used here comes from java.sql. They are interfaces (except DriverManager and SQLException); the driver supplies the real classes.' },
      { lines: '10', text: 'The JDBC URL tells DriverManager which driver and which database to use. In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL. MODE=MySQL makes H2 accept MySQL-style SQL, and DB_CLOSE_DELAY=-1 keeps the in-memory database alive while the JVM runs.' },
      { lines: '12', text: 'Step 1: get a Connection. No Class.forName is needed: the H2 (or MySQL) driver registers itself automatically. "app_user" / "secret" are placeholders; never hard-code real credentials.' },
      { lines: '13', text: 'Step 2: create a plain Statement for fixed SQL with no user input. Both resources are in the try-with-resources header, so both are closed automatically.' },
      { lines: '15', text: 'executeUpdate runs DDL (CREATE TABLE). For DDL it returns 0.' },
      { lines: '16-17', text: 'executeUpdate on an INSERT returns how many rows were affected: one statement inserted three rows, so rows is 3.' },
      { lines: '19', text: 'The ? is a placeholder for a value. Using placeholders (PreparedStatement) is how you keep user input out of the SQL text and prevent SQL injection.' },
      { lines: '20-21', text: 'prepareStatement sends the SQL shape; setInt(1, 100) fills the first ? (parameter indexes start at 1, not 0).' },
      { lines: '22', text: 'Step 3: executeQuery runs the SELECT and returns a ResultSet. It gets its own try-with-resources so it is closed as soon as we are done reading.' },
      { lines: '23', text: 'Step 4: the cursor starts before the first row. next() moves to the next row and returns false when rows run out. Only Pen (20.00) and Notebook (55.50) are below 100.' },
      { lines: '24-26', text: 'Read columns of the current row by column label (or by 1-based index). DECIMAL is read as double here only for a short demo; in real money code use getBigDecimal.' },
      { lines: '31', text: 'Inside the try block the connection is still open.' },
      { lines: '32-33', text: 'Step 5 (error handling): almost every JDBC method throws the checked SQLException, so it must be caught or declared.' },
      { lines: '35', text: 'By the time this line runs, try-with-resources has closed the Statement and then the Connection.' },
    ],
  },
  execution: [
    'main() starts. The url variable holds the JDBC URL of an in-memory H2 database in MySQL mode.',
    'DriverManager.getConnection finds the H2 driver (auto-registered via ServiceLoader), which creates the database "shop" in memory and returns a Connection.',
    'con.createStatement() returns a Statement. CREATE TABLE product runs; executeUpdate returns 0.',
    'The multi-row INSERT adds Pen, Notebook and Bag; executeUpdate returns 3, so "Inserted rows: 3" is printed.',
    'A PreparedStatement is created for the SELECT, and the ? is bound to 100.',
    'executeQuery returns a ResultSet. The while loop calls next(): row 1 (Pen, 20.0) is printed, then row 2 (Notebook, 55.5). Bag (799.00) was filtered out by the WHERE clause. The third next() returns false and the loop ends.',
    'The inner try blocks end: the ResultSet and then the PreparedStatement are closed.',
    '"Connection open inside try? true" is printed, then the outer try ends and the Statement and Connection are closed in reverse order.',
    'No exception occurred, so the catch block is skipped and "All resources closed" is printed.',
  ],
  diagram: {
    title: 'Where JDBC sits and the five steps',
    ascii: `  Your Java code (uses only java.sql interfaces)
          │
          │ 1. DriverManager.getConnection(url, user, pwd)
          ▼
  ┌──────────────────┐   picks driver by URL prefix
  │  DriverManager   │── jdbc:mysql:  → MySQL Connector/J
  └──────────────────┘   jdbc:h2:     → H2 driver
          │
          ▼
  ┌──────────────────┐  TCP :3306   ┌──────────────┐
  │  JDBC driver JAR │─────────────▶│  MySQL server │
  └──────────────────┘◀─────────────│   (tables)    │
          ▲                rows      └──────────────┘
          │
  2. con.prepareStatement(sql)   → PreparedStatement
  3. ps.executeQuery()           → ResultSet
  4. while (rs.next()) { rs.getXxx(...) }
  5. close: ResultSet → Statement → Connection (try-with-resources)

  Built on top of JDBC:  Spring Data JPA → JPA → Hibernate → JDBC
                         JdbcTemplate / JdbcClient    → JDBC`,
  },
  mistakes: [
    { mistake: 'Forgetting to close Connection, Statement or ResultSet.', fix: 'Open them in try-with-resources so they are closed automatically, even when an exception happens. Leaked connections eventually exhaust the database or the pool.' },
    { mistake: 'Building SQL with string concatenation: "SELECT * FROM users WHERE name = \'" + name + "\'".', fix: 'Use PreparedStatement with ? placeholders and setString(...). Concatenation allows SQL injection.' },
    { mistake: 'Reading a column before calling rs.next().', fix: 'The cursor starts before the first row. Call next() first (and check it returned true), then read the columns.' },
    { mistake: 'Using index 0 for parameters or columns: ps.setInt(0, ...) or rs.getString(0).', fix: 'JDBC indexes start at 1. Index 0 throws SQLException.' },
    { mistake: 'Calling executeQuery for an INSERT/UPDATE, or executeUpdate for a SELECT.', fix: 'Use executeQuery for SELECT (ResultSet) and executeUpdate for INSERT/UPDATE/DELETE/DDL (row count). execute() works for both and returns a boolean.' },
    { mistake: 'Still writing Class.forName("com.mysql.jdbc.Driver") from old tutorials.', fix: 'Not needed since JDBC 4.0, and com.mysql.jdbc.Driver is the old, deprecated name. Current Connector/J uses com.mysql.cj.jdbc.Driver and loads itself.' },
  ],
  realTimeUsage: [
    'Spring Data JPA repositories (findById, save) are turned into SQL by Hibernate, which executes it through JDBC PreparedStatements on connections from a pool.',
    'Spring Boot auto-configures a HikariCP DataSource from spring.datasource.url / username / password; HikariCP hands out pooled JDBC connections.',
    'Spring\'s JdbcTemplate removes the boilerplate (opening, closing, exception translation) while you still write SQL. Spring Framework 6.1 added JdbcClient, a fluent API: jdbcClient.sql("SELECT ...").param(id).query(Product.class).list().',
    'Database migration tools such as Flyway and Liquibase run their scripts over plain JDBC connections at application startup.',
    'Batch jobs and reports that move large amounts of data often use plain JDBC (or Spring Batch\'s JDBC readers and writers) for speed and control.',
  ],
  interview: [
    {
      q: 'What is JDBC and what are the steps to use it?',
      a: 'JDBC is the standard Java API (java.sql and javax.sql) for working with relational databases. Steps: (1) make sure the driver JAR is on the classpath (it registers itself since JDBC 4.0), (2) get a Connection from DriverManager or a DataSource, (3) create a Statement or PreparedStatement, (4) execute the SQL with executeQuery or executeUpdate, (5) process the ResultSet with next() and getXxx(), (6) close the ResultSet, Statement and Connection, ideally with try-with-resources.',
      followUps: ['Why is Class.forName no longer needed?', 'What is the difference between execute, executeQuery and executeUpdate?', 'Why use PreparedStatement over Statement?'],
    },
    {
      q: 'How do JPA, Hibernate and Spring Data JPA relate to JDBC?',
      a: 'They are layers on top of JDBC. JPA is a specification for mapping objects to tables. Hibernate is the most common JPA implementation; it generates SQL and runs it through JDBC. Spring Data JPA sits on top of JPA and generates repository implementations. Under all of them, a JDBC driver and a JDBC connection pool (HikariCP in Spring Boot) do the real work.',
      followUps: ['When would you choose plain JDBC or JdbcTemplate over JPA?', 'How can you see the SQL Hibernate sends?'],
    },
    {
      q: 'Why is JDBC designed as interfaces plus vendor drivers?',
      a: 'So application code depends only on the standard API, not on a particular database. Each vendor implements Connection, Statement, ResultSet and so on in its driver. Switching databases is then mostly a change of driver dependency and URL, as long as your SQL is portable.',
      followUps: ['Name the main interfaces in java.sql.', 'Is SQL itself fully portable between MySQL and Oracle?'],
    },
    {
      q: 'What is JdbcTemplate and what problem does it solve?',
      a: 'JdbcTemplate is Spring\'s helper for JDBC. It gets and releases connections, creates and closes statements, maps rows through a RowMapper, and translates SQLException into Spring\'s unchecked DataAccessException hierarchy. You write only the SQL and the row mapping. JdbcClient (Spring 6.1+) offers the same features with a fluent API.',
      followUps: ['What is a RowMapper?', 'How does JdbcTemplate take part in @Transactional transactions?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which packages contain the JDBC API?',
      options: ['java.io and java.nio', 'java.sql and javax.sql', 'java.db and javax.db', 'java.util.sql'], answer: 1,
      explanation: 'Core JDBC types (Connection, DriverManager, ResultSet) are in java.sql; DataSource and pooling support are in javax.sql.',
      whyWrong: ['These are for files and streams.', '', 'These packages do not exist.', 'There is no java.util.sql package.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method should you use to run a SELECT query and get rows back?',
      options: ['executeUpdate()', 'executeBatch()', 'commit()', 'executeQuery()'], answer: 3,
      explanation: 'executeQuery returns a ResultSet containing the selected rows.',
      whyWrong: ['executeUpdate returns a row count and is for INSERT/UPDATE/DELETE/DDL.', 'executeBatch runs a group of update statements.', 'commit ends a transaction; it does not run queries.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Where is the ResultSet cursor positioned right after executeQuery returns?',
      options: ['Before the first row', 'On the first row', 'On the last row', 'After the last row'], answer: 0,
      explanation: 'The cursor starts before the first row; you must call next() to move onto row 1.',
      whyWrong: ['', 'You need next() to reach the first row.', 'A forward-only ResultSet starts at the beginning, not the end.', 'That is where it ends after next() returns false.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed? (table t starts empty)',
      code: `int n = st.executeUpdate("INSERT INTO t VALUES (1), (2)");
System.out.println(n);
try (ResultSet rs = st.executeQuery("SELECT id FROM t ORDER BY id")) {
    rs.next();
    System.out.println(rs.getInt(1));
}`,
      options: ['1 then 1', '2 then 0', '2 then 1', '1 then 2'], answer: 2,
      explanation: 'executeUpdate returns the number of affected rows (2). After one next() the cursor is on the first row, whose id is 1. getInt(1) means "column 1", not "row 1".',
      whyWrong: ['One INSERT statement inserted two rows, so the count is 2.', 'Column 1 of the first row holds 1, not 0.', '', 'The count is 2 and the first id is 1.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `try (Connection con = DriverManager.getConnection(url);
     Statement st = con.createStatement();
     ResultSet rs = st.executeQuery("SELECT 'Asha' AS name")) {
    System.out.println(rs.getString("name"));
} catch (SQLException e) {
    System.out.println("SQLException");
}`,
      options: ['Asha', 'null', 'An empty line', 'SQLException'], answer: 3,
      explanation: 'rs.next() was never called, so the cursor is still before the first row. Reading a column there throws SQLException.',
      whyWrong: ['The row exists, but the cursor is not on it yet.', 'JDBC throws instead of returning null here.', 'Nothing is read successfully, so nothing like that is printed.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Since JDBC 4.0, why is Class.forName("com.mysql.cj.jdbc.Driver") usually unnecessary?',
      options: ['DriverManager loads drivers listed in META-INF/services/java.sql.Driver using ServiceLoader', 'The JVM ships a built-in MySQL driver', 'Class.forName was removed from Java', 'Spring Boot is always required'], answer: 0,
      explanation: 'Driver JARs list their driver class in META-INF/services/java.sql.Driver, and DriverManager loads them automatically with ServiceLoader.',
      whyWrong: ['', 'The JDK contains no MySQL driver; you add mysql-connector-j yourself.', 'Class.forName still exists; it is just not needed for drivers.', 'Plain Java programs get auto-loading too.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In what order does try-with-resources close these resources?',
      code: `try (Connection con = ds.getConnection();
     PreparedStatement ps = con.prepareStatement(sql);
     ResultSet rs = ps.executeQuery()) {
    // ...
}`,
      options: ['con, ps, rs', 'Only con is closed; it closes the others', 'rs, ps, con', 'In random order'], answer: 2,
      explanation: 'Resources are closed in the reverse order of declaration: ResultSet, then PreparedStatement, then Connection.',
      whyWrong: ['That is the opening order, not the closing order.', 'All three declared resources are closed explicitly by try-with-resources.', '', 'The order is defined by the language: reverse order of declaration.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A Spring Boot app uses Spring Data JPA with MySQL. Which statement is true?',
      options: ['JPA replaces JDBC, so no JDBC driver is needed', 'Hibernate still uses a JDBC driver and pooled JDBC connections to run its generated SQL', 'Spring Data JPA talks to MySQL over HTTP', 'JDBC is only used at startup'], answer: 1,
      explanation: 'JPA/Hibernate generate SQL and execute it with JDBC. You still need mysql-connector-j, and Spring Boot provides a HikariCP pool of JDBC connections.',
      whyWrong: ['JPA is built on JDBC; the driver is required.', '', 'MySQL uses its own binary protocol over TCP, spoken by the JDBC driver.', 'Every query at runtime goes through JDBC.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the main benefit of JDBC being an API of interfaces implemented by vendor drivers?',
      options: ['The same code works with different databases by changing the driver and URL', 'Queries automatically become faster', 'SQL is no longer needed', 'It removes the need to close connections'], answer: 0,
      explanation: 'Code written against java.sql interfaces is database-independent; the driver supplies the vendor-specific implementation.',
      whyWrong: ['', 'Speed depends on the database, SQL and driver, not on the interface design.', 'JDBC sends SQL; you still write it.', 'You must still close resources.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which Spring API, added in Spring Framework 6.1, offers a fluent way to run SQL over JDBC?',
      options: ['RestClient', 'JpaRepository', 'JdbcClient', 'EntityManager'], answer: 2,
      explanation: 'JdbcClient (Spring 6.1) wraps JdbcTemplate/NamedParameterJdbcTemplate with a fluent API: sql(...).param(...).query(...).',
      whyWrong: ['RestClient (also 6.1) is for HTTP calls, not databases.', 'JpaRepository is Spring Data JPA, not a JDBC helper.', '', 'EntityManager is the JPA API.'],
    },
  ],
  keyDefinitions: [
    { term: 'JDBC', meaning: 'Java Database Connectivity: the standard Java API (java.sql, javax.sql) for talking to relational databases.' },
    { term: 'JDBC driver', meaning: 'A vendor JAR (e.g. MySQL Connector/J) that implements the JDBC interfaces for one database.' },
    { term: 'Connection', meaning: 'An open session with the database; statements are created from it.' },
    { term: 'Statement / PreparedStatement', meaning: 'Objects that send SQL. PreparedStatement is precompiled and uses ? placeholders for values.' },
    { term: 'ResultSet', meaning: 'A table of rows returned by a query, read with a cursor using next() and getXxx().' },
    { term: 'SQLException', meaning: 'The checked exception thrown by JDBC methods when something goes wrong.' },
  ],
  importantNotes: [
    'JDBC = interfaces in java.sql/javax.sql + a vendor driver JAR on the classpath.',
    'No Class.forName needed since JDBC 4.0 (Java 6): drivers are found through ServiceLoader.',
    'executeQuery → ResultSet; executeUpdate → int row count; execute → boolean.',
    'Indexes for parameters and columns start at 1.',
    'Always close resources: use try-with-resources.',
    'JPA, Hibernate, Spring Data JPA, JdbcTemplate and JdbcClient all run on top of JDBC.',
  ],
  quickRevision: [
    'Steps: driver on classpath → getConnection → prepareStatement → executeQuery/executeUpdate → loop rs.next() → close.',
    'MySQL URL: jdbc:mysql://localhost:3306/shop, driver class com.mysql.cj.jdbc.Driver.',
    'Cursor starts before row 1; next() returns false at the end.',
    'Use PreparedStatement with ? to avoid SQL injection.',
    'Spring Boot: HikariCP pool + JDBC driver under JPA / JdbcTemplate / JdbcClient.',
  ],
}
