import type { Lesson } from '../types'

export const connection: Lesson = {
  slug: 'm9-connection',
  readMinutes: 20,
  kidExplanation:
    'Calling your grandmother on the phone is like a database Connection. First you dial her number (the JDBC URL) and she checks it is really you (user and password). While the call is on, you can ask many questions. When you are done, you must hang up. If you forget to hang up, the line stays busy and nobody else can call her. Java programs must "hang up" their database connections too, by closing them.',
  simplerExplanation:
    'Think of borrowing a library card reader at the counter. You give your name and card (user and password), get the reader, use it, and give it back. If everyone keeps readers and never returns them, the counter runs out and the next person waits forever. A Connection is that reader. Another example: a taxi. Booking one takes time (connecting is slow), so you do not book a new taxi for every street; and when you reach home you let it go so others can use it.',
  definition:
    'java.sql.Connection represents a session with a specific database. You obtain one with DriverManager.getConnection(url, user, password), DriverManager.getConnection(url, Properties) or DataSource.getConnection(). Through it you create statements, control transactions (auto-commit, commit, rollback, isolation level) and read metadata. A Connection holds a network socket and server-side resources, so it must be closed, ideally with try-with-resources.',
  why: [
    'Every query needs a Connection; nothing in JDBC works without one.',
    'Opening a physical connection is expensive: TCP handshake, often TLS, authentication and session setup on the server. Knowing this explains why apps use connection pools.',
    'Connections are limited: MySQL has a max_connections setting (151 by default). Leaking connections makes the app and sometimes the whole database stop accepting work.',
    'Transaction behaviour (auto-commit, isolation level, read-only) is controlled on the Connection, so it decides whether your updates are saved together or not.',
    'Credentials and URLs are a security concern: they must come from configuration or environment variables, not source code.',
  ],
  realWorld: {
    title: 'A hotel room key card',
    text: 'At check-in (getConnection) the receptionist verifies your identity and gives you a key card. While you hold it you can use the room, gym and pool (run statements). At checkout you return the card (close). If guests never check out, the hotel looks full even though rooms are empty: that is a connection leak. Big hotels keep cards pre-programmed at the desk to hand out quickly: that is a connection pool (DataSource) in a Spring Boot app.',
  },
  internal: [
    'getConnection parses the URL. For jdbc:mysql://localhost:3306/shop?useSSL=true&serverTimezone=UTC: "jdbc" is the protocol, "mysql" the sub-protocol that selects Connector/J, "localhost" the host, "3306" the port (MySQL\'s default), "shop" the default database, and everything after ? are driver properties separated by &.',
    'Common MySQL Connector/J properties: useSSL / sslMode (TLS settings; sslMode is the newer one), serverTimezone or connectionTimeZone (how date/time values are converted), allowPublicKeyRetrieval=true (lets the client fetch the server\'s RSA key for caching_sha2_password logins without TLS; use only on trusted networks), useUnicode / characterEncoding, connectTimeout.',
    'The driver opens a TCP socket, negotiates TLS if required, authenticates, and sets session defaults. Only then does it return a Connection object. This is why one physical connection can take milliseconds to much longer over a network.',
    'New connections start in auto-commit mode (getAutoCommit() is true): each statement is committed as soon as it completes. setAutoCommit(false) starts manual transaction control with commit() and rollback().',
    'getTransactionIsolation() returns an int constant such as Connection.TRANSACTION_READ_COMMITTED (2) or TRANSACTION_REPEATABLE_READ (4). MySQL InnoDB defaults to REPEATABLE READ; H2 and PostgreSQL default to READ COMMITTED.',
    'isClosed() only tells you whether close() was called. isValid(timeoutSeconds) actually checks the connection is still usable, often with a lightweight round trip to the server. setReadOnly(true) is a hint; MySQL Connector/J passes it to the server so writes are rejected, while some drivers ignore it.',
    'close() releases the socket and server session. With a pooled DataSource, close() on the proxy returns the physical connection to the pool instead of closing it.',
  ],
  syntax: {
    code: `// 1. URL + user + password (MySQL)
String url = "jdbc:mysql://localhost:3306/shop"
           + "?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"; // local dev only
try (Connection con = DriverManager.getConnection(url,
        System.getenv("DB_USER"), System.getenv("DB_PASSWORD"))) {
    // use con
}

// 2. URL + Properties
Properties props = new Properties();
props.setProperty("user", System.getenv("DB_USER"));
props.setProperty("password", System.getenv("DB_PASSWORD"));
props.setProperty("connectTimeout", "5000");
Connection con2 = DriverManager.getConnection("jdbc:mysql://localhost:3306/shop", props);

// 3. Spring Boot: application.properties (values from env variables)
// spring.datasource.url=jdbc:mysql://localhost:3306/shop
// spring.datasource.username=\${DB_USER}
// spring.datasource.password=\${DB_PASSWORD}
// → Spring creates a pooled DataSource (HikariCP); inject it or use JdbcTemplate`,
    note: 'Useful Connection methods: getAutoCommit/setAutoCommit, commit/rollback, isValid(seconds), isClosed, setReadOnly/isReadOnly, getTransactionIsolation/setTransactionIsolation, getMetaData, getCatalog, close.',
  },
  example: {
    title: 'Opening, inspecting and closing a Connection',
    code: `import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

public class Main {
    public static void main(String[] args) {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";

        String user = System.getenv().getOrDefault("DB_USER", "app_user");
        String password = System.getenv().getOrDefault("DB_PASSWORD", "secret");

        Properties props = new Properties();
        props.setProperty("user", user);
        props.setProperty("password", password);

        Connection saved;
        try (Connection con = DriverManager.getConnection(url, props)) {
            saved = con;
            System.out.println("Valid?        " + con.isValid(2));
            System.out.println("Closed?       " + con.isClosed());
            System.out.println("Auto-commit?  " + con.getAutoCommit());
            System.out.println("Read-only?    " + con.isReadOnly());
            System.out.println("Isolation:    " + isolationName(con.getTransactionIsolation()));
            System.out.println("Catalog:      " + con.getCatalog());

            con.setAutoCommit(false);
            System.out.println("Auto-commit after change? " + con.getAutoCommit());
            con.commit();
        } catch (SQLException e) {
            System.out.println("Could not connect: " + e.getMessage());
            return;
        }

        try {
            System.out.println("Closed after try? " + saved.isClosed());
            saved.createStatement();
        } catch (SQLException e) {
            System.out.println("Using a closed connection fails: " + e.getClass().getSimpleName());
        }
    }

    static String isolationName(int level) {
        return switch (level) {
            case Connection.TRANSACTION_READ_UNCOMMITTED -> "READ_UNCOMMITTED";
            case Connection.TRANSACTION_READ_COMMITTED -> "READ_COMMITTED";
            case Connection.TRANSACTION_REPEATABLE_READ -> "REPEATABLE_READ";
            case Connection.TRANSACTION_SERIALIZABLE -> "SERIALIZABLE";
            default -> "NONE";
        };
    }
}`,
    output: `Valid?        true
Closed?       false
Auto-commit?  true
Read-only?    false
Isolation:    READ_COMMITTED
Catalog:      SHOP
Auto-commit after change? false
Closed after try? true
Using a closed connection fails: JdbcSQLNonTransientException`,
    lineByLine: [
      { lines: '8', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '10-11', text: 'Credentials come from environment variables DB_USER / DB_PASSWORD. The defaults "app_user" / "secret" are placeholders so the demo runs; never hard-code real credentials.' },
      { lines: '13-15', text: 'The Properties form of getConnection: "user" and "password" are standard keys, and you can add driver properties (e.g. connectTimeout) in the same object.' },
      { lines: '17-19', text: 'try-with-resources guarantees close(). We keep a second reference only to prove, later, that the connection really was closed.' },
      { lines: '20', text: 'isValid(2) checks the connection is alive, waiting at most 2 seconds.' },
      { lines: '21', text: 'isClosed() is false: close() has not been called yet.' },
      { lines: '22', text: 'Auto-commit is true by default: every statement would be committed immediately.' },
      { lines: '23', text: 'Connections are read-write unless you call setReadOnly(true).' },
      { lines: '24', text: 'getTransactionIsolation returns an int; the helper turns it into a name. H2 defaults to READ_COMMITTED; MySQL InnoDB would give REPEATABLE_READ.' },
      { lines: '25', text: 'getCatalog returns the current database. H2 uppercases the name to SHOP; MySQL would return shop.' },
      { lines: '27-29', text: 'Turning auto-commit off starts manual transaction mode; commit() saves the (empty) unit of work. Transactions get their own lesson.' },
      { lines: '30-33', text: 'SQLException is checked. If the database is down or the password is wrong, we land here.' },
      { lines: '36', text: 'After the try block, the connection is closed, so isClosed() is true.' },
      { lines: '37-39', text: 'Using a closed connection throws an SQLException (H2\'s subclass is JdbcSQLNonTransientException).' },
      { lines: '43-51', text: 'A switch expression mapping the Connection.TRANSACTION_* constants to readable names.' },
    ],
  },
  execution: [
    'main() reads DB_USER / DB_PASSWORD from the environment (falling back to placeholders) and puts them in a Properties object.',
    'DriverManager.getConnection(url, props) finds the H2 driver, creates the in-memory database "shop" and returns a Connection.',
    'isValid(2) → true and isClosed() → false are printed.',
    'getAutoCommit() → true, isReadOnly() → false, isolation → READ_COMMITTED and catalog → SHOP are printed.',
    'setAutoCommit(false) switches to manual transactions; "Auto-commit after change? false" is printed and commit() is called.',
    'The try block ends: try-with-resources calls con.close().',
    'saved.isClosed() now returns true, which is printed.',
    'saved.createStatement() on the closed connection throws an SQLException; the catch prints its class name.',
  ],
  diagram: {
    title: 'JDBC URL anatomy and connection life cycle',
    ascii: `  jdbc:mysql://localhost:3306/shop?useSSL=true&serverTimezone=UTC
  └┬─┘ └┬──┘   └───┬───┘ └┬─┘ └┬─┘ └──────────────┬───────────────┘
 protocol sub-     host   port  db       driver properties (&-separated)
          protocol

  getConnection ──▶ TCP connect ──▶ TLS ──▶ login ──▶ session ready
        (expensive: do it rarely, or let a pool do it)
                                │
          ┌─────────────────────▼─────────────────────┐
          │ Connection: autoCommit=true, read-write,  │
          │ isolation = DB default                    │
          │  createStatement / prepareStatement       │
          └─────────────────────┬─────────────────────┘
                                │ close()  (try-with-resources)
               DriverManager: socket closed
               DataSource pool: returned to pool for reuse

  Leak: connection never closed → pool/server slots run out
        → next getConnection waits or fails`,
  },
  mistakes: [
    { mistake: 'Not closing connections (or closing only on the happy path).', fix: 'Always use try-with-resources. Closing in a finally block works too but is longer and easier to get wrong.' },
    { mistake: 'Opening a new DriverManager connection for every query in a web app.', fix: 'Use a pooled DataSource (HikariCP, the Spring Boot default) and borrow a connection per unit of work.' },
    { mistake: 'Hard-coding the username and password in Java code or committing them to Git.', fix: 'Read them from environment variables, a secrets manager, or Spring\'s application.properties with ${DB_PASSWORD} placeholders.' },
    { mistake: 'Storing one Connection in a static field and sharing it across threads.', fix: 'Connections are not meant to be shared between concurrent threads. Get one per task from a pool.' },
    { mistake: 'Trusting isClosed() to detect a dead connection.', fix: 'isClosed() only reports whether close() was called. Use isValid(timeout); pools do this validation for you.' },
    { mistake: 'Copying allowPublicKeyRetrieval=true&useSSL=false into production.', fix: 'Those settings are for local development. In production enable TLS (sslMode=REQUIRED or stronger).' },
  ],
  realTimeUsage: [
    'Spring Boot reads spring.datasource.url, username and password (often supplied through environment variables or a secrets store) and builds a HikariCP DataSource. Code never calls DriverManager.',
    'HikariCP\'s leakDetectionThreshold logs a stack trace when a connection is held longer than the threshold, which is how teams find connection leaks.',
    'Spring\'s @Transactional binds one connection to the current thread, calls setAutoCommit(false), and commits or rolls back at the end of the method. @Transactional(readOnly = true) also passes a read-only hint down to the connection.',
    'Kubernetes / Docker deployments pass DB_USER and DB_PASSWORD as environment variables or mounted secrets, which Spring maps into the datasource properties.',
    'Production MySQL URLs commonly set sslMode, connectionTimeZone/serverTimezone and characterEncoding explicitly so behaviour does not depend on server defaults.',
  ],
  interview: [
    {
      q: 'How do you create a JDBC connection, and why must it be closed?',
      a: 'Call DriverManager.getConnection(url, user, password) (or with a Properties object), or preferably DataSource.getConnection(). A Connection holds a socket and a server-side session; MySQL limits concurrent connections (max_connections). If you do not close it, those resources leak until the server or pool runs out. Use try-with-resources so close() always runs; with a pool, close() returns the connection for reuse.',
      followUps: ['What happens in a pool if connections are never closed?', 'Is closing a Connection enough to close its Statements and ResultSets?'],
    },
    {
      q: 'Explain the parts of a MySQL JDBC URL.',
      a: 'jdbc:mysql://host:port/database?key=value&key2=value2. "jdbc" is the protocol, "mysql" the sub-protocol that selects the driver, then host, port (3306 by default), the default database, and optional driver properties such as sslMode/useSSL, serverTimezone, allowPublicKeyRetrieval, connectTimeout and characterEncoding.',
      followUps: ['What does allowPublicKeyRetrieval do and why is it risky?', 'Why set serverTimezone?'],
    },
    {
      q: 'What is auto-commit mode?',
      a: 'By default a new Connection has auto-commit set to true, so each SQL statement is its own transaction and is committed immediately. To group several statements into one transaction, call setAutoCommit(false), run them, then commit() or rollback() on error.',
      followUps: ['What happens to uncommitted work when a connection is closed?', 'How does @Transactional use this?'],
    },
    {
      q: 'What is a connection leak and how do you detect it?',
      a: 'A leak is a connection that is obtained but never closed (often because an exception skipped the close call). Pool connections run out, and requests hang waiting for a connection and then time out. Prevent it with try-with-resources; detect it with pool metrics (active connections stuck at maximum), HikariCP\'s leakDetectionThreshold, or database views like SHOW PROCESSLIST in MySQL.',
      followUps: ['What is a reasonable pool size?', 'What error does HikariCP throw when it cannot get a connection in time?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the default port of MySQL in a JDBC URL like jdbc:mysql://localhost:3306/shop?',
      options: ['8080', '5432', '1521', '3306'], answer: 3,
      explanation: 'MySQL listens on 3306 by default.',
      whyWrong: ['8080 is a common HTTP port (e.g. Tomcat).', '5432 is PostgreSQL.', '1521 is Oracle.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the default auto-commit mode of a new JDBC Connection?',
      options: ['true', 'false', 'Depends on the JVM version', 'It is undefined until setAutoCommit is called'], answer: 0,
      explanation: 'The JDBC specification says new connections start in auto-commit mode.',
      whyWrong: ['', 'You must call setAutoCommit(false) yourself to turn it off.', 'The JVM version does not change it.', 'It has a defined default: true.'],
    },
    {
      difficulty: 'BASIC', question: 'Where should database passwords come from in a real application?',
      options: ['A constant in the DAO class', 'A comment in the code', 'Environment variables, a secrets store, or externalised config such as application.properties with placeholders', 'The JDBC URL committed to Git'], answer: 2,
      explanation: 'Keep secrets out of source code; inject them through environment variables or secret managers.',
      whyWrong: ['Hard-coded secrets end up in Git and builds.', 'Comments are still in source code.', '', 'Committing credentials exposes them to everyone with repo access.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Connection ref;
try (Connection con = DriverManager.getConnection("jdbc:h2:mem:t")) {
    ref = con;
    System.out.print(con.getAutoCommit() + " ");
}
System.out.println(ref.isClosed());`,
      options: ['true false', 'true true', 'false true', 'false false'], answer: 1,
      explanation: 'Auto-commit defaults to true. try-with-resources closed the connection, and ref points to the same object, so isClosed() is true.',
      whyWrong: ['The connection was closed at the end of the try block.', '', 'Auto-commit is true by default.', 'Both values are wrong.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which call actually checks that a connection is still usable?',
      options: ['con.isClosed()', 'con.getAutoCommit()', 'con.getCatalog()', 'con.isValid(2)'], answer: 3,
      explanation: 'isValid(timeout) verifies the connection is alive (often with a round trip). isClosed() only reports whether close() was called.',
      whyWrong: ['A dropped network connection can still report isClosed() == false.', 'This just reads a setting.', 'This returns the current database name.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In jdbc:mysql://db.example.com:3307/sales?useSSL=true, what is "sales"?',
      options: ['The default database (schema)', 'The user name', 'The driver class', 'A driver property'], answer: 0,
      explanation: 'The path after host:port is the database to use by default.',
      whyWrong: ['', 'The user is passed separately or as a user= property.', 'The driver is chosen by the "mysql" sub-protocol.', 'Properties come after the "?".'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which isolation level does con.getTransactionIsolation() typically return on MySQL with InnoDB defaults?',
      options: ['TRANSACTION_READ_UNCOMMITTED', 'TRANSACTION_READ_COMMITTED', 'TRANSACTION_REPEATABLE_READ', 'TRANSACTION_SERIALIZABLE'], answer: 2,
      explanation: 'InnoDB\'s default isolation level is REPEATABLE READ (PostgreSQL and H2 default to READ COMMITTED).',
      whyWrong: ['That is the weakest level, not the default.', 'That is the default of PostgreSQL, Oracle and H2, not MySQL.', '', 'SERIALIZABLE must be set explicitly.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A web app calls dataSource.getConnection() but never closes it when an exception occurs. After some time, what is the most likely symptom?',
      options: ['Queries return wrong data', 'Requests hang waiting for a connection and then fail with a connection timeout', 'MySQL automatically closes the connections instantly', 'The JVM runs out of stack space'], answer: 1,
      explanation: 'The pool runs out of free connections; new requests wait until the pool\'s connection timeout (HikariCP connectionTimeout, 30 s by default) and then fail.',
      whyWrong: ['Leaks cause unavailability, not wrong results.', '', 'The server keeps idle sessions until its own wait_timeout expires, typically hours.', 'Stack overflow is unrelated.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why are connection pools used instead of calling DriverManager.getConnection for every request?',
      options: ['DriverManager cannot connect to MySQL', 'Pools let you skip closing connections', 'Pools remove the need for transactions', 'Opening a physical connection is expensive (TCP, TLS, authentication); a pool reuses a limited set of open connections'], answer: 3,
      explanation: 'Reusing connections avoids repeated setup cost and caps the number of concurrent connections hitting the database.',
      whyWrong: ['DriverManager works fine with MySQL; it is just slow per call.', 'You must still close, which returns the connection to the pool.', 'Transactions are unrelated to pooling.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does setReadOnly(true) on a Connection mean?',
      options: ['It is a hint that the connection will only read; drivers may optimise or enforce it (MySQL Connector/J makes the session read-only), but some ignore it', 'It encrypts the connection', 'It guarantees no other user can write to the database', 'It closes the connection after the first query'], answer: 0,
      explanation: 'The JDBC spec defines it as a hint. Spring\'s @Transactional(readOnly = true) uses it.',
      whyWrong: ['', 'Encryption is controlled by TLS settings such as sslMode.', 'It affects only this connection, not other users.', 'It does not close anything.'],
    },
  ],
  keyDefinitions: [
    { term: 'Connection', meaning: 'A session with a database used to create statements and control transactions.' },
    { term: 'JDBC URL', meaning: 'String like jdbc:mysql://host:3306/db?props that selects the driver, server, database and options.' },
    { term: 'Auto-commit', meaning: 'Mode (default true) where each statement is committed immediately.' },
    { term: 'Connection leak', meaning: 'A connection obtained but never closed, eventually exhausting the pool or server.' },
    { term: 'DataSource', meaning: 'Factory for connections, usually pooled; preferred over DriverManager in apps.' },
    { term: 'Transaction isolation', meaning: 'How much one transaction sees of others\' uncommitted or concurrent changes; read with getTransactionIsolation().' },
  ],
  importantNotes: [
    'getConnection(url, user, password) or getConnection(url, Properties); prefer DataSource in real apps.',
    'Connections are expensive and limited: always close them with try-with-resources.',
    'Auto-commit is true by default.',
    'isClosed() ≠ alive; use isValid(seconds).',
    'MySQL InnoDB default isolation: REPEATABLE READ.',
    'Never hard-code credentials; use environment variables / Spring config.',
  ],
  quickRevision: [
    'jdbc:mysql://localhost:3306/shop?useSSL=true&serverTimezone=UTC',
    'Properties: "user", "password" + driver options.',
    'try (Connection con = ds.getConnection()) { ... } — close returns it to the pool.',
    'setAutoCommit(false) → commit()/rollback().',
    'Leak → pool exhausted → requests time out.',
  ],
}
