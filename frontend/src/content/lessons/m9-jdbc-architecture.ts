import type { Lesson } from '../types'

export const jdbcArchitecture: Lesson = {
  slug: 'm9-jdbc-architecture',
  readMinutes: 18,
  kidExplanation:
    'Think of ordering food at a big restaurant. You (the Java program) only talk to the waiter using the menu words everybody knows: "order", "bill". The waiter (the JDBC API) takes your order to the kitchen counter (DriverManager or DataSource), which hands it to the right cook (the driver) who knows exactly how that kitchen (the database) works. You never need to know how the cook cooks. You just use the menu words, and food comes back.',
  simplerExplanation:
    'Picture a wall plug. Every phone charger has the same plug shape (the JDBC interfaces). Behind the wall, one house may get power from solar panels and another from the city grid (MySQL, PostgreSQL, Oracle). The plug shape stays the same, so your phone does not care. Another example: a USB port. A USB mouse from any company works because each company builds its mouse to the USB rules. JDBC is the rulebook, and each database company builds a driver that follows it.',
  definition:
    'JDBC architecture is the layered design that connects a Java application to a database: Application → JDBC API (java.sql/javax.sql interfaces) → DriverManager or DataSource → JDBC driver (vendor implementation) → database. The API defines interfaces such as Driver, Connection, Statement, PreparedStatement, CallableStatement, ResultSet, DatabaseMetaData and ResultSetMetaData; each vendor driver supplies classes that implement them.',
  why: [
    'Loose coupling: the application depends only on interfaces, so the database vendor can change without rewriting business code.',
    'Each layer has one job: the API defines what you can do, DriverManager/DataSource decides how you get connections, the driver knows the database\'s network protocol.',
    'It explains common errors: "No suitable driver" is a DriverManager-layer problem, "Communications link failure" is a driver-to-network problem, a syntax error comes back from the database layer.',
    'It shows why DataSource and pooling matter in servers: the connection-acquiring layer can be swapped (HikariCP) without touching the code that runs queries.',
    'Metadata interfaces let tools (IDEs, Flyway, Hibernate) discover the database product, version and table structure at runtime.',
  ],
  realWorld: {
    title: 'A bank branch and the head office',
    text: 'A customer at a branch (the browser) never walks into the head-office vault (the database). The branch clerk (the application server in a three-tier system) fills standard forms (JDBC calls) and sends them by the bank\'s internal courier (the driver) to the vault team. If the bank changes its vault software, the forms stay the same; only the courier service is replaced. That is exactly why enterprise Java apps are three-tier and code against JDBC interfaces.',
  },
  internal: [
    'Application layer: your DAO/repository code. It uses only types like Connection and PreparedStatement.',
    'JDBC API layer: interfaces in java.sql (Driver, Connection, Statement, PreparedStatement, CallableStatement, ResultSet, DatabaseMetaData, ResultSetMetaData) and javax.sql (DataSource, ConnectionPoolDataSource, XADataSource). Only a few are concrete classes, such as DriverManager, SQLException and the java.sql date/time types.',
    'Connection-acquiring layer: DriverManager (a simple class that keeps a list of registered drivers and opens a new physical connection on every call) or a DataSource (an interface; implementations like HikariDataSource usually hand out pooled connections).',
    'Driver layer: the vendor JAR. The Driver class accepts URLs (acceptsURL) and creates connections; the vendor\'s Connection, Statement and ResultSet classes translate JDBC calls into the database\'s wire protocol.',
    'Database layer: the server parses, plans and executes SQL, then returns result rows, update counts or errors (SQLState + vendor error code) to the driver.',
    'Two-tier: the Java client talks directly to the database (a desktop app with a JDBC driver). Three-tier: browser/mobile → application server (Spring Boot, with JDBC and a pool) → database. The client never holds database credentials in three-tier, which is the norm for web apps.',
  ],
  syntax: {
    code: `// Layer 3: acquiring a connection — two options
// (a) DriverManager: simple, new physical connection every time
Connection c1 = DriverManager.getConnection(
        "jdbc:mysql://localhost:3306/shop", "app_user", "secret");

// (b) DataSource: configured once, usually pooled (HikariCP)
HikariDataSource ds = new HikariDataSource();
ds.setJdbcUrl("jdbc:mysql://localhost:3306/shop");
ds.setUsername("app_user");
ds.setPassword("secret");
Connection c2 = ds.getConnection();   // borrowed from the pool

// Metadata interfaces
DatabaseMetaData db = c2.getMetaData();        // about the database
db.getDatabaseProductName();                   // "MySQL"
db.getDriverName();                            // "MySQL Connector/J"
ResultSetMetaData cols = rs.getMetaData();     // about one result
cols.getColumnCount(); cols.getColumnName(1);`,
    note: 'Variables are typed as interfaces (Connection, DataSource). With MySQL Connector/J the real Connection class is com.mysql.cj.jdbc.ConnectionImpl; with a pool you get a wrapper (HikariProxyConnection) whose close() returns the connection to the pool.',
  },
  example: {
    title: 'Seeing the layers: interfaces in your code, driver classes at runtime',
    code: `import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;

public class Main {
    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";

        try (Connection con = DriverManager.getConnection(url, "app_user", "secret")) {
            System.out.println("Driver     : " + DriverManager.getDriver(url).getClass().getName());
            System.out.println("Connection : " + con.getClass().getName());

            DatabaseMetaData meta = con.getMetaData();
            System.out.println("MetaData   : " + meta.getClass().getName());
            System.out.println("Product    : " + meta.getDatabaseProductName());
            System.out.println("Driver name: " + meta.getDriverName());
            System.out.println("JDBC spec  : " + meta.getJDBCMajorVersion() + "." + meta.getJDBCMinorVersion());

            try (Statement st = con.createStatement()) {
                System.out.println("Statement  : " + st.getClass().getName());
                st.executeUpdate("CREATE TABLE customer (id INT PRIMARY KEY, name VARCHAR(40))");
                st.executeUpdate("INSERT INTO customer VALUES (1, 'Asha')");
            }

            try (PreparedStatement ps = con.prepareStatement("SELECT id, name FROM customer");
                 ResultSet rs = ps.executeQuery()) {
                System.out.println("Prepared   : " + ps.getClass().getName());
                System.out.println("ResultSet  : " + rs.getClass().getName());

                ResultSetMetaData rsMeta = rs.getMetaData();
                for (int i = 1; i <= rsMeta.getColumnCount(); i++) {
                    System.out.println("Column " + i + "   : " + rsMeta.getColumnName(i) + " " + rsMeta.getColumnTypeName(i));
                }
            }
        }
    }
}`,
    output: `Driver     : org.h2.Driver
Connection : org.h2.jdbc.JdbcConnection
MetaData   : org.h2.jdbc.JdbcDatabaseMetaData
Product    : H2
Driver name: H2 JDBC Driver
JDBC spec  : 4.3
Statement  : org.h2.jdbc.JdbcStatement
Prepared   : org.h2.jdbc.JdbcPreparedStatement
ResultSet  : org.h2.jdbc.JdbcResultSet
Column 1   : ID INTEGER
Column 2   : NAME CHARACTER VARYING`,
    lineByLine: [
      { lines: '1-8', text: 'All imports are java.sql types. Apart from DriverManager and SQLException these are interfaces; no H2 or MySQL class is imported anywhere.' },
      { lines: '12', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '14', text: 'DriverManager (the connection-acquiring layer) picks the driver that accepts this URL and asks it for a Connection.' },
      { lines: '15', text: 'getDriver(url) returns the registered Driver object for that URL. Its runtime class is the vendor\'s: org.h2.Driver here, com.mysql.cj.jdbc.Driver for MySQL.' },
      { lines: '16', text: 'The variable is typed Connection (interface), but the object is org.h2.jdbc.JdbcConnection, the driver\'s implementation.' },
      { lines: '18-19', text: 'getMetaData() returns a DatabaseMetaData implementation describing the database and driver.' },
      { lines: '20-21', text: 'Product and driver names. With MySQL these would print "MySQL" and "MySQL Connector/J".' },
      { lines: '22', text: 'The JDBC specification version the driver implements. 4.3 is the version that ships with Java 9 and later.' },
      { lines: '24-28', text: 'A Statement is created and used for fixed DDL/DML. Again we see the vendor class at runtime.' },
      { lines: '30-33', text: 'PreparedStatement and ResultSet, both opened in try-with-resources, are also vendor classes behind interfaces.' },
      { lines: '35-38', text: 'ResultSetMetaData describes the columns of this result: count, names and SQL type names. Columns are numbered from 1. H2 reports VARCHAR as its standard name CHARACTER VARYING; MySQL would report VARCHAR.' },
    ],
  },
  execution: [
    'main() builds the URL and calls DriverManager.getConnection. DriverManager loops through registered drivers; the H2 driver accepts jdbc:h2: and returns a JdbcConnection.',
    'DriverManager.getDriver(url) returns the same driver object: "org.h2.Driver" is printed, followed by the Connection\'s class name.',
    'con.getMetaData() returns JdbcDatabaseMetaData. Product "H2", driver name "H2 JDBC Driver" and JDBC spec "4.3" are printed.',
    'createStatement() returns a JdbcStatement (printed). The customer table is created and one row is inserted. The Statement is closed.',
    'prepareStatement + executeQuery return JdbcPreparedStatement and JdbcResultSet (printed).',
    'rs.getMetaData() reports 2 columns; the loop prints ID INTEGER and NAME CHARACTER VARYING.',
    'try-with-resources closes ResultSet, PreparedStatement and finally the Connection.',
  ],
  diagram: {
    title: 'JDBC layers and tiers',
    ascii: `  ┌─────────────────────────────────────────┐
  │ Application (DAO / repository code)     │
  └───────────────────┬─────────────────────┘
                      │ uses interfaces only
  ┌───────────────────▼─────────────────────┐
  │ JDBC API: Connection, Statement,        │
  │ PreparedStatement, CallableStatement,   │
  │ ResultSet, DatabaseMetaData, ...        │
  └───────────────────┬─────────────────────┘
       ┌──────────────┴──────────────┐
  ┌────▼──────────┐          ┌───────▼──────────┐
  │ DriverManager │          │ DataSource (pool)│
  │ new conn/call │          │ e.g. HikariCP    │
  └────┬──────────┘          └───────┬──────────┘
       └──────────────┬──────────────┘
  ┌───────────────────▼─────────────────────┐
  │ Driver: com.mysql.cj.jdbc.Driver ...    │
  │ implements the interfaces               │
  └───────────────────┬─────────────────────┘
                      │ MySQL protocol, TCP 3306
              ┌───────▼────────┐
              │ MySQL database │
              └────────────────┘

  Two-tier:   [Java desktop app + driver] ───────────▶ [DB]
  Three-tier: [Browser] ─HTTP─▶ [Spring Boot + JDBC] ─▶ [DB]`,
  },
  mistakes: [
    { mistake: 'Importing vendor classes (com.mysql.cj.jdbc.ConnectionImpl) and casting to them.', fix: 'Code against java.sql interfaces. If you truly need a vendor feature, use con.unwrap(VendorType.class) in one isolated place.' },
    { mistake: 'Thinking DriverManager is a connection pool.', fix: 'DriverManager opens a brand-new physical connection on every call. Use a pooled DataSource such as HikariCP in servers.' },
    { mistake: 'Building a two-tier design for a public app, putting DB credentials in the client.', fix: 'Use three-tier: clients call your API, and only the application server holds credentials and talks JDBC.' },
    { mistake: 'Reading column names with getColumnName when the query uses aliases.', fix: 'For "SELECT name AS customer_name" use getColumnLabel, which returns the alias; getColumnName may return the underlying column.' },
    { mistake: 'Assuming every DatabaseMetaData method returns the same thing on every database.', fix: 'Product name, identifier case (H2 uppercases unquoted names, MySQL keeps them) and type names vary by vendor. Test against your real database.' },
  ],
  realTimeUsage: [
    'Spring Boot creates a DataSource bean (HikariDataSource by default) from spring.datasource.* properties; JdbcTemplate, JPA and Flyway all take connections from that one DataSource.',
    'Hibernate reads DatabaseMetaData at startup (for example to choose a dialect and to find out what the driver supports) when no dialect is forced.',
    'Flyway and Liquibase use DatabaseMetaData to detect the database type and choose the right SQL for their schema history table.',
    'Admin tools and IDE database consoles (IntelliJ, DBeaver) list tables and columns using DatabaseMetaData.getTables/getColumns over JDBC.',
    'Monitoring: HikariCP wraps Connection/Statement objects with its own proxy classes, which is only possible because application code uses the interfaces.',
  ],
  interview: [
    {
      q: 'Explain the JDBC architecture.',
      a: 'The application calls the JDBC API, a set of interfaces in java.sql/javax.sql. Connections come from DriverManager or a DataSource. The vendor driver implements the interfaces and speaks the database\'s network protocol. The database runs the SQL and returns rows or update counts. Because the app depends only on interfaces, the driver and database can be swapped.',
      followUps: ['Which JDBC types are classes rather than interfaces?', 'Where does the connection pool fit in this picture?'],
    },
    {
      q: 'What is the difference between DriverManager and DataSource?',
      a: 'DriverManager is a basic class: you pass a URL and credentials on every call and get a new physical connection each time. DataSource is an interface that is configured once (URL, credentials, pool size) and is usually backed by a pool, so getConnection() is fast and close() returns the connection to the pool. DataSource is preferred in applications and is what Spring Boot uses.',
      followUps: ['What does close() do on a pooled connection?', 'Name a DataSource implementation.'],
    },
    {
      q: 'What is the difference between two-tier and three-tier JDBC architecture?',
      a: 'In two-tier, the client application contains the JDBC driver and talks directly to the database. In three-tier, the client talks to a middle tier (application server or Spring Boot service) which holds the business logic, the connection pool and the credentials, and that tier talks to the database. Three-tier is more secure and scalable and is standard for web applications.',
      followUps: ['Where is two-tier still reasonable?'],
    },
    {
      q: 'What are DatabaseMetaData and ResultSetMetaData used for?',
      a: 'DatabaseMetaData (from con.getMetaData()) describes the database and driver: product name and version, driver name, supported features, and catalogs, tables and columns. ResultSetMetaData (from rs.getMetaData()) describes one result: the number of columns and each column\'s name, label and SQL type. Tools and frameworks use them to work generically with any database.',
      followUps: ['How would you print every column of an unknown query result?', 'getColumnName vs getColumnLabel?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is a class, not an interface, in java.sql?',
      options: ['Connection', 'ResultSet', 'DriverManager', 'PreparedStatement'], answer: 2,
      explanation: 'DriverManager is a concrete class with static methods. Connection, ResultSet and PreparedStatement are interfaces implemented by drivers.',
      whyWrong: ['Connection is an interface.', 'ResultSet is an interface.', '', 'PreparedStatement is an interface.'],
    },
    {
      difficulty: 'BASIC', question: 'Who provides the classes that implement Connection, Statement and ResultSet?',
      options: ['The JDK itself', 'The JDBC driver from the database vendor', 'Spring Boot', 'The operating system'], answer: 1,
      explanation: 'The JDK only defines the interfaces; a vendor driver (e.g. MySQL Connector/J) implements them.',
      whyWrong: ['The JDK contains the interfaces, not database-specific implementations.', '', 'Spring Boot uses JDBC but does not implement the driver.', 'The OS has nothing to do with JDBC types.'],
    },
    {
      difficulty: 'BASIC', question: 'In a three-tier architecture, which tier talks to the database through JDBC?',
      options: ['The middle tier (application server / Spring Boot service)', 'The browser', 'The mobile app', 'The database talks to itself'], answer: 0,
      explanation: 'Clients call the middle tier over HTTP; only the middle tier holds the pool and credentials and uses JDBC.',
      whyWrong: ['', 'Browsers do not use JDBC.', 'Mobile clients call an API, not the DB directly.', 'The database answers JDBC calls; it does not make them.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `import java.sql.*;
public class Q4 {
    public static void main(String[] args) {
        Connection c = new Connection();
    }
}`,
      options: ['Creates an unconnected Connection', 'Runtime SQLException', 'Compiles and prints nothing', 'Compilation error: Connection is abstract; cannot be instantiated'], answer: 3,
      explanation: 'Connection is an interface, so it cannot be instantiated with new. You get one from DriverManager or a DataSource.',
      whyWrong: ['Interfaces cannot be instantiated.', 'It never compiles, so it cannot run.', 'It does not compile.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'With H2 on the classpath, what does this print?',
      code: `try (Connection con = DriverManager.getConnection("jdbc:h2:mem:t")) {
    DatabaseMetaData m = con.getMetaData();
    System.out.println(m instanceof DatabaseMetaData);
    System.out.println(m.getClass().getName().startsWith("java.sql"));
}`,
      options: ['true then true', 'true then false', 'false then false', 'false then true'], answer: 1,
      explanation: 'The object implements the DatabaseMetaData interface (true), but its class is the driver\'s own (org.h2.jdbc.JdbcDatabaseMetaData), not a java.sql class (false).',
      whyWrong: ['The runtime class comes from the driver package, not java.sql.', '', 'The object does implement DatabaseMetaData.', 'Both parts are the other way round.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which method gives you the number of columns in a query result?',
      options: ['rs.getMetaData().getColumnCount()', 'con.getMetaData().getColumnCount()', 'rs.getColumnCount()', 'rs.size()'], answer: 0,
      explanation: 'ResultSetMetaData, obtained from rs.getMetaData(), has getColumnCount().',
      whyWrong: ['', 'DatabaseMetaData describes the whole database and has no getColumnCount().', 'ResultSet has no getColumnCount method.', 'ResultSet has no size method.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about DriverManager vs a HikariCP DataSource is correct?',
      options: ['Both pool connections by default', 'DriverManager pools connections; DataSource does not', 'DriverManager opens a new physical connection on each call; HikariDataSource reuses pooled connections, and close() returns them to the pool', 'DataSource can only be used inside Spring'], answer: 2,
      explanation: 'DriverManager has no pooling. HikariDataSource keeps a pool; the Connection it returns is a proxy whose close() gives it back.',
      whyWrong: ['DriverManager does not pool.', 'It is the other way round.', '', 'DataSource is a plain javax.sql interface usable anywhere.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which interface is used to call a stored procedure such as {call get_orders(?)}?',
      options: ['Statement', 'PreparedStatement', 'RowSet', 'CallableStatement'], answer: 3,
      explanation: 'CallableStatement (from con.prepareCall) supports stored procedures, including OUT parameters registered with registerOutParameter.',
      whyWrong: ['Statement runs plain SQL text.', 'PreparedStatement has no support for OUT parameters.', 'RowSet is a ResultSet wrapper, not a procedure caller.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why should application code be written against java.sql interfaces rather than driver classes?',
      options: ['Driver classes are private', 'It keeps the code database-independent and lets pools and frameworks wrap the objects', 'Interfaces run faster', 'Drivers do not have public classes'], answer: 1,
      explanation: 'Interfaces decouple the code from the vendor and allow proxies (pool wrappers, tracing tools) to be substituted transparently.',
      whyWrong: ['Driver classes are usually public; you simply should not depend on them.', '', 'Performance is not the reason.', 'They do have public classes such as com.mysql.cj.jdbc.Driver.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does con.getMetaData().getDatabaseProductName() return when connected to MySQL with Connector/J?',
      options: ['"MySQL"', '"Connector/J"', '"jdbc:mysql"', '"InnoDB"'], answer: 0,
      explanation: 'getDatabaseProductName returns the product name of the database, "MySQL". The driver name ("MySQL Connector/J") comes from getDriverName().',
      whyWrong: ['', 'That is part of the driver name, from getDriverName().', 'That is the URL prefix.', 'InnoDB is a storage engine, not the product name.'],
    },
  ],
  keyDefinitions: [
    { term: 'JDBC API', meaning: 'The java.sql/javax.sql interfaces and classes your code uses.' },
    { term: 'DriverManager', meaning: 'Class that keeps registered drivers and opens a new connection for a URL.' },
    { term: 'DataSource', meaning: 'javax.sql interface for obtaining connections, usually backed by a pool (HikariCP).' },
    { term: 'DatabaseMetaData', meaning: 'Information about the database and driver: product, versions, tables, features.' },
    { term: 'ResultSetMetaData', meaning: 'Information about a result\'s columns: count, names, labels, SQL types.' },
    { term: 'Three-tier architecture', meaning: 'Client → application server (JDBC + pool) → database.' },
  ],
  importantNotes: [
    'Layers: Application → JDBC API → DriverManager/DataSource → Driver → Database.',
    'Driver, Connection, Statement, PreparedStatement, CallableStatement, ResultSet, DatabaseMetaData, ResultSetMetaData are interfaces.',
    'DriverManager and SQLException are classes.',
    'DriverManager = new physical connection each time; DataSource = configured once, usually pooled.',
    'JDBC 4.3 is the spec version for Java 9+.',
    'Web apps use three-tier; clients never hold DB credentials.',
  ],
  quickRevision: [
    'Code to interfaces; the driver supplies the classes (ConnectionImpl for MySQL, JdbcConnection for H2).',
    'con.getMetaData() → database info; rs.getMetaData() → column info.',
    'CallableStatement → stored procedures.',
    'Spring Boot: one HikariDataSource shared by JPA, JdbcTemplate and Flyway.',
  ],
}
