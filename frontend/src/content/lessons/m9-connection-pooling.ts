import type { Lesson } from '../types'

export const connectionPooling: Lesson = {
  slug: 'm9-connection-pooling',
  readMinutes: 22,
  kidExplanation:
    'At a park there is a stand with 10 bicycles. When you want to ride, you borrow one, and when you are done, you put it back so the next kid can use it. Nobody builds a brand-new bicycle every time they want a ride, and nobody throws a bicycle away after one ride. A connection pool is that bicycle stand: the program borrows a ready database connection, uses it, and gives it back.',
  simplerExplanation:
    'Think of a taxi stand at the airport. Taxis wait in a line; a passenger takes the first one, and when the ride is over the taxi comes back to the line. If all taxis are out, new passengers wait in a queue, and if they wait too long they give up. Another example: library books. The library owns a fixed number of copies; you borrow and return them, and if every copy is out you wait.',
  definition:
    'A connection pool is a cache of open, ready-to-use database connections that an application reuses instead of opening a new physical connection for every request. Code borrows a connection with dataSource.getConnection() and returns it by calling close(), which, for a pooled connection, gives it back to the pool instead of closing the socket. HikariCP is the default pool in Spring Boot.',
  why: [
    'Opening a physical database connection is slow: a TCP handshake (plus TLS if enabled), MySQL authentication, and session setup (character set, time zone, auto-commit, etc.) can easily take several milliseconds or more, compared with a fraction of a millisecond to borrow from a pool.',
    'Databases can only handle a limited number of connections (MySQL\'s max_connections defaults to 151). A pool caps how many your application uses.',
    'Reusing connections smooths out traffic spikes: requests wait briefly for a free connection instead of hammering the database with new logins.',
    'Pools add safety features: timeouts when the pool is exhausted, retiring old connections before the network or database kills them, and leak detection.',
    'Every Spring Boot app with a database uses a pool, and interviews often ask about pool sizing, "Connection is not available" errors and connection leaks.',
  ],
  realWorld: {
    title: 'A food delivery app at lunchtime',
    text: 'At 1 pm thousands of requests per second hit the order service. Each request needs the database for a few milliseconds. With a pool of 20 connections, those 20 are borrowed and returned hundreds of times per second. If one slow report query holds connections for 40 seconds, the pool runs dry and other requests start failing with "Connection is not available, request timed out after 30000ms" - which is why teams monitor pool metrics.',
  },
  internal: [
    'At startup the pool opens connections up to minimumIdle (HikariCP opens one immediately to check the database is reachable, then fills the rest in the background). In HikariCP, minimumIdle defaults to maximumPoolSize, so by default the pool is fixed-size.',
    'getConnection(): the pool hands out an idle connection if one is available. If none is idle and the pool is below maximumPoolSize, it creates a new one. Otherwise the caller waits up to connectionTimeout (default 30000 ms), then gets an SQLTransientConnectionException.',
    'The object you get is a proxy wrapping the real driver connection. Calling close() on it does not close the socket; it resets state (rolls back uncommitted work, restores auto-commit, read-only, isolation if they were changed) and marks the connection idle again.',
    'idleTimeout (default 600000 ms = 10 min) retires idle connections above minimumIdle. maxLifetime (default 1800000 ms = 30 min) retires every connection after that age, once it is not in use, so the database or a firewall never kills it first. Keep it a few seconds shorter than any database or network time limit, such as MySQL\'s wait_timeout.',
    'leakDetectionThreshold (default 0 = off): if a connection is out of the pool longer than this, HikariCP logs a warning with the stack trace of the code that borrowed it.',
    'A connection leak is borrowing a connection and never calling close(). The pool thinks it is still in use, so after enough leaks the pool is empty forever and every request times out.',
    'Since JDBC 4.0, drivers register through ServiceLoader, so you only give the pool the URL (jdbc:mysql://...) and it finds com.mysql.cj.jdbc.Driver itself; driverClassName is optional.',
  ],
  syntax: {
    code: `# ---- Spring Boot application.properties (HikariCP is the default pool) ----
spring.datasource.url=jdbc:mysql://localhost:3306/shop
spring.datasource.username=app_user
spring.datasource.password=secret
# driver class is auto-detected; explicitly it is com.mysql.cj.jdbc.Driver

spring.datasource.hikari.pool-name=ShopPool
spring.datasource.hikari.maximum-pool-size=10          # default 10
spring.datasource.hikari.minimum-idle=10               # default = maximum-pool-size
spring.datasource.hikari.connection-timeout=30000      # ms to wait for a free connection
spring.datasource.hikari.idle-timeout=600000           # ms an extra idle connection may live
spring.datasource.hikari.max-lifetime=1800000          # ms; keep below MySQL wait_timeout
spring.datasource.hikari.leak-detection-threshold=20000 # ms; 0 = disabled (default)

// ---- Plain Java HikariCP setup ----
HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:mysql://localhost:3306/shop");
config.setUsername("app_user");
config.setPassword("secret");
config.setMaximumPoolSize(10);
config.setConnectionTimeout(30_000);
HikariDataSource ds = new HikariDataSource(config);   // create ONCE, share everywhere

try (Connection con = ds.getConnection();             // borrow
     PreparedStatement ps = con.prepareStatement("SELECT name FROM product WHERE id = ?")) {
    ps.setInt(1, 1);
    // ...
}                                                      // close() = return to pool

ds.close();                                            // at application shutdown

// Sizing starting point from the HikariCP wiki ("About Pool Sizing"):
// connections = (core_count * 2) + effective_spindle_count
// e.g. DB server with 4 cores and 1 disk → (4 * 2) + 1 = 9, then load-test and adjust.`,
    note: 'In Spring Boot you normally never create the pool yourself: adding spring-boot-starter-jdbc or spring-boot-starter-data-jpa brings in HikariCP, and the spring.datasource.* properties configure it.',
  },
  example: {
    title: 'A real HikariCP pool (on in-memory H2): borrow, exhaust, return',
    code: `import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;
import java.sql.*;

public class Main {
    static void stats(HikariPoolMXBean pool, String label) {
        System.out.println(label + " -> active=" + pool.getActiveConnections()
            + ", idle=" + pool.getIdleConnections()
            + ", total=" + pool.getTotalConnections());
    }

    public static void main(String[] args) throws SQLException {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl("jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1");
        config.setUsername("app_user");
        config.setPassword("secret");
        config.setPoolName("ShopPool");
        config.setMaximumPoolSize(2);
        config.setMinimumIdle(2);
        config.setConnectionTimeout(500);

        try (HikariDataSource ds = new HikariDataSource(config)) {
            HikariPoolMXBean pool = ds.getHikariPoolMXBean();
            System.out.println("Pool name: " + ds.getPoolName());
            System.out.println("Max pool size: " + ds.getMaximumPoolSize());

            try (Connection setup = ds.getConnection(); Statement st = setup.createStatement()) {
                st.execute("CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(30))");
                st.execute("INSERT INTO product VALUES (1, 'Pen'), (2, 'Book')");
            }

            Connection c1 = ds.getConnection();
            Connection c2 = ds.getConnection();
            stats(pool, "Borrowed 2");

            try (Connection c3 = ds.getConnection()) {
                System.out.println("Got a third connection?!");
            } catch (SQLTransientConnectionException e) {
                String msg = e.getMessage();
                System.out.println("Pool exhausted: " + msg.substring(0, msg.indexOf(", request")));
            }

            c1.close();
            stats(pool, "Returned 1");
            c2.close();
            stats(pool, "Returned 2");

            try (Connection con = ds.getConnection();
                 PreparedStatement ps = con.prepareStatement("SELECT COUNT(*) FROM product");
                 ResultSet rs = ps.executeQuery()) {
                rs.next();
                System.out.println("Products: " + rs.getInt(1));
                stats(pool, "During query");
            }
            stats(pool, "After query");
        }
        System.out.println("Pool closed");
    }
}`,
    output: `Pool name: ShopPool
Max pool size: 2
Borrowed 2 -> active=2, idle=0, total=2
Pool exhausted: ShopPool - Connection is not available
Returned 1 -> active=1, idle=1, total=2
Returned 2 -> active=0, idle=2, total=2
Products: 2
During query -> active=1, idle=1, total=2
After query -> active=0, idle=2, total=2
Pool closed`,
    lineByLine: [
      { lines: '1-4', text: 'HikariConfig holds settings, HikariDataSource is the pool, HikariPoolMXBean exposes live counts (the same numbers Spring Boot Actuator reports as hikaricp.connections.active/idle).' },
      { lines: '7-11', text: 'Helper that prints how many connections are borrowed (active), waiting in the pool (idle) and open in total.' },
      { lines: '15', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '16-17', text: 'Placeholder credentials. Never hard-code real passwords; Spring Boot reads them from properties or environment variables.' },
      { lines: '18-21', text: 'Pool name ShopPool, at most 2 connections, keep 2 open, and wait at most 500 ms for a free one (the default is 30000 ms; we shorten it so the demo is quick).' },
      { lines: '23', text: 'Creating HikariDataSource starts the pool. try-with-resources closes the pool (and all its physical connections) at the end.' },
      { lines: '28-31', text: 'Borrow a connection, create and fill the product table, return it automatically.' },
      { lines: '33-35', text: 'Borrow both connections and keep them. active=2, idle=0: the pool is empty.' },
      { lines: '37-42', text: 'A third request waits 500 ms, then HikariCP throws SQLTransientConnectionException. We print only the stable part of the message, because the exact waited milliseconds vary slightly between runs.' },
      { lines: '44-47', text: 'close() on a pooled connection returns it to the pool. Notice total stays 2: nothing was physically closed.' },
      { lines: '49-55', text: 'A normal request: borrow, run a query, and inside the block one connection is active.' },
      { lines: '56', text: 'After the try block, the connection is back: active=0, idle=2.' },
      { lines: '58', text: 'The pool has been shut down. SLF4J may print "No SLF4J providers were found" warnings to stderr because no logging backend is on the classpath; the output shown is stdout only.' },
    ],
  },
  execution: [
    'The pool starts with name ShopPool and opens connections to the H2 database (in MySQL mode).',
    'The setup connection is borrowed, the table is created, and the connection goes back to the pool.',
    'c1 and c2 are borrowed and not returned: active=2, idle=0, total=2.',
    'The third getConnection() finds no idle connection and the pool is at its maximum, so it waits 500 ms and throws "ShopPool - Connection is not available, request timed out after ...ms."',
    'c1.close() returns one connection (active=1, idle=1); c2.close() returns the other (active=0, idle=2). total stays 2 the whole time.',
    'A query borrows one connection (active=1 while it runs) and returns it at the end of try-with-resources.',
    'Leaving the outer try closes the pool and its physical connections; "Pool closed" is printed.',
  ],
  diagram: {
    title: 'How a connection pool works',
    ascii: `            requests (threads)
   T1      T2      T3      T4      T5
    │ get   │ get   │ get   │ get   │ get  (waits ≤ connectionTimeout)
    ▼       ▼       ▼       ▼       ▼
 ┌──────────────────── HikariCP pool (max = 4) ───────────────────┐
 │  [conn1: ACTIVE] [conn2: ACTIVE] [conn3: ACTIVE] [conn4: IDLE]  │
 │       ▲  close() = give back, NOT a real close                  │
 │  housekeeping: idleTimeout, maxLifetime, leakDetectionThreshold │
 └───────────────┬─────────────┬─────────────┬────────────────────┘
                 │ TCP + auth done once, then reused               │
                 ▼             ▼             ▼
            ┌─────────────────────────────────────┐
            │        MySQL (max_connections)       │
            └─────────────────────────────────────┘

 Without a pool:  request → open TCP → authenticate → set up session
                  → query → close   (every single time)
 With a pool:     request → borrow → query → return`,
  },
  mistakes: [
    { mistake: 'Forgetting to close a connection borrowed from the pool (a connection leak).', fix: 'Always use try-with-resources. Turn on leakDetectionThreshold in test/staging to find the code that borrows without returning.' },
    { mistake: 'Making the pool huge (e.g. 200) "to handle more traffic".', fix: 'More connections than the database can actively run means more contention, context switching and memory. Start from (cores * 2) + spindles and load-test.' },
    { mistake: 'Creating a new HikariDataSource per request or per DAO.', fix: 'Create one pool per database for the whole application (Spring does this for you) and share it.' },
    { mistake: 'Setting maxLifetime longer than MySQL\'s wait_timeout or a firewall idle limit.', fix: 'Keep maxLifetime several seconds shorter, so HikariCP retires connections before the server drops them and you avoid "Communications link failure" errors.' },
    { mistake: 'Holding a connection during slow work (HTTP calls, file processing) inside a long @Transactional method.', fix: 'Keep transactions and connection usage short; do slow non-database work outside them so other requests can use the connection.' },
    { mistake: 'Treating "Connection is not available, request timed out after 30000ms" as a reason to just raise connectionTimeout.', fix: 'Find out why connections are not coming back: leaks, slow queries, long transactions, or a pool that is genuinely too small for the load.' },
  ],
  realTimeUsage: [
    'Spring Boot auto-configures HikariCP when it is on the classpath (it comes with spring-boot-starter-jdbc and spring-boot-starter-data-jpa) and binds spring.datasource.hikari.* properties to it.',
    'Spring Boot Actuator with Micrometer exposes HikariCP metrics such as hikaricp.connections.active, hikaricp.connections.idle, hikaricp.connections.pending and hikaricp.connections.timeout, which teams chart in Grafana/Prometheus.',
    'Hibernate/JPA, JdbcTemplate and Spring\'s transaction manager all get their connections from this same DataSource pool.',
    'In microservices, total connections = pool size × number of service instances, so teams size pools so the sum stays below the database\'s max_connections (or use a proxy such as ProxySQL for MySQL).',
    'Other pools you may meet: Tomcat JDBC Pool, Apache Commons DBCP2, and Oracle UCP; Spring Boot falls back to them only if HikariCP is not available.',
  ],
  interview: [
    {
      q: 'Why do we need connection pooling?',
      a: 'Opening a physical connection is expensive: TCP (and possibly TLS) handshake, authentication and session setup on the database. Doing that for every request adds latency and load. A pool keeps a set of open connections and lends them out; close() returns the connection to the pool instead of closing it. It also caps the number of connections so the database is not overwhelmed, and adds timeouts, health checks and leak detection.',
      followUps: ['What does close() actually do on a pooled connection?', 'Which pool does Spring Boot use by default and why?'],
    },
    {
      q: 'Explain the important HikariCP settings.',
      a: 'maximumPoolSize: the most connections the pool will open (default 10). minimumIdle: how many idle connections to keep (defaults to maximumPoolSize, i.e. a fixed-size pool, which HikariCP recommends). connectionTimeout: how long getConnection() waits before throwing (default 30 s). idleTimeout: how long an idle connection above minimumIdle may live (default 10 min). maxLifetime: maximum age of a connection (default 30 min), set a little below database/network limits. leakDetectionThreshold: log a warning with a stack trace if a connection is held longer than this (off by default).',
      followUps: ['Why is a fixed-size pool recommended?', 'How do you configure these in Spring Boot?'],
    },
    {
      q: 'How do you size a connection pool?',
      a: 'Start from the formula on the HikariCP wiki: connections = (core_count * 2) + effective_spindle_count, using the database server\'s cores. For a 4-core server with one disk that is about 9. It is a starting point, not a law: load-test and watch metrics such as pending threads, connection wait time and database CPU. Counter-intuitively, a smaller pool often gives better throughput than a large one, because the database can only truly run a few queries in parallel per core. Also remember total connections across all service instances must fit the database\'s max_connections.',
      followUps: ['What happens with 10 instances × pool size 50 against MySQL defaults?', 'Why can a bigger pool make things slower?'],
    },
    {
      q: 'Your service logs "Connection is not available, request timed out after 30000ms". How do you investigate?',
      a: 'It means every connection was in use for the whole connectionTimeout. Check pool metrics (active, idle, pending) to confirm exhaustion. Turn on leakDetectionThreshold to find code that borrows without closing. Look for slow queries (MySQL slow query log, missing indexes), long-running transactions or remote calls inside @Transactional methods holding connections, and thread dumps showing threads waiting in getConnection(). Only after that consider whether the pool is genuinely too small for the load.',
      followUps: ['What does a leak-detection warning look like and what does it contain?', 'How can open-session-in-view in Spring Boot hold connections longer than expected?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the main reason to use a connection pool?',
      options: ['Opening a new physical database connection is slow, so reusing open connections saves time', 'It encrypts SQL queries', 'It removes the need for SQL', 'It makes the database store data in memory'], answer: 0,
      explanation: 'Each new connection needs a TCP handshake, authentication and session setup. A pool pays that cost once and reuses the connection many times.',
      whyWrong: ['', 'Encryption is handled by TLS settings, not by pooling.', 'You still write SQL (or JPA generates it).', 'Pooling does not change how the database stores data.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens when you call close() on a connection obtained from a HikariCP pool?',
      options: ['The TCP socket to the database is closed', 'An exception is thrown because pooled connections must not be closed', 'The connection is returned to the pool for reuse', 'Nothing at all'], answer: 2,
      explanation: 'The pool gives you a proxy; its close() resets the connection state and puts it back into the pool.',
      whyWrong: ['The physical connection stays open.', 'You must close pooled connections; that is how they go back.', '', 'It returns the connection and resets its state.'],
    },
    {
      difficulty: 'BASIC', question: 'Which connection pool does Spring Boot use by default?',
      options: ['Apache DBCP2', 'Tomcat JDBC Pool', 'C3P0', 'HikariCP'], answer: 3,
      explanation: 'Since Spring Boot 2.0, HikariCP is the preferred default pool when it is on the classpath.',
      whyWrong: ['DBCP2 is only a fallback.', 'Tomcat JDBC was the default in Spring Boot 1.x.', 'C3P0 is not auto-configured by Spring Boot.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which Spring Boot property limits the maximum number of connections in the HikariCP pool?',
      options: ['spring.datasource.max-connections', 'spring.datasource.hikari.maximum-pool-size', 'spring.jpa.pool.size', 'server.tomcat.max-threads'], answer: 1,
      explanation: 'HikariCP settings are bound under spring.datasource.hikari.*, and maximum-pool-size maps to setMaximumPoolSize.',
      whyWrong: ['There is no such property.', '', 'JPA does not own the pool size.', 'That limits web request threads, not database connections.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this print?',
      code: `HikariConfig cfg = new HikariConfig();
cfg.setJdbcUrl("jdbc:h2:mem:p");
cfg.setMaximumPoolSize(2);
try (HikariDataSource ds = new HikariDataSource(cfg)) {
    Connection c1 = ds.getConnection();
    Connection c2 = ds.getConnection();
    c1.close();
    System.out.println(ds.getHikariPoolMXBean().getActiveConnections());
    c2.close();
}`,
      options: ['1', '2', '0', '3'], answer: 0,
      explanation: 'Two connections were borrowed and one returned, so exactly one is still active (borrowed).',
      whyWrong: ['', 'c1.close() already returned one connection.', 'c2 is still borrowed at the time of printing.', 'The pool can never hand out more than 2.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does "HikariPool-1 - Connection is not available, request timed out after 30000ms" mean?',
      options: ['The database password is wrong', 'The SQL query took longer than 30 seconds', 'No connection became free within connectionTimeout because all were in use', 'The pool has not been created yet'], answer: 2,
      explanation: 'getConnection() waited the full connectionTimeout (default 30 s) and no connection was returned to the pool in that time.',
      whyWrong: ['A wrong password gives an authentication error from the driver.', 'Query time limits are a separate setting (query timeout).', '', 'The message comes from a running pool.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the purpose of HikariCP\'s maxLifetime setting?',
      options: ['Limit how long a query may run', 'Limit how long a thread may wait for a connection', 'Close the whole pool after this time', 'Retire each connection after a maximum age, before the database or network drops it'], answer: 3,
      explanation: 'Connections are replaced once they reach maxLifetime (when not in use). Set it a few seconds below limits like MySQL\'s wait_timeout or firewall idle timeouts.',
      whyWrong: ['That is a statement/query timeout.', 'That is connectionTimeout.', 'The pool keeps running; only individual connections are replaced.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'The pool has maximumPoolSize = 2 and connectionTimeout = 300 ms. What is printed?',
      code: `for (int i = 1; i <= 3; i++) {
    try {
        Connection con = ds.getConnection();   // never closed!
        System.out.println("call " + i + " ok");
    } catch (SQLException e) {
        System.out.println("call " + i + " failed");
    }
}`,
      options: ['call 1 ok / call 2 ok / call 3 ok', 'call 1 ok / call 2 ok / call 3 failed', 'call 1 ok / call 2 failed / call 3 failed', 'call 1 failed / call 2 failed / call 3 failed'], answer: 1,
      explanation: 'The first two calls take both connections and never return them (a leak). The third call waits 300 ms and fails with SQLTransientConnectionException.',
      whyWrong: ['The pool cannot exceed 2 connections.', '', 'The second call still finds a free connection.', 'The pool starts with free connections.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Using the HikariCP wiki formula connections = (core_count * 2) + effective_spindle_count, what is the starting pool size for a database server with 4 cores and 1 disk?',
      options: ['5', '8', '9', '16'], answer: 2,
      explanation: '(4 * 2) + 1 = 9. It is a starting point; you still load-test and tune.',
      whyWrong: ['That is 4 + 1, forgetting the * 2.', 'That forgets the spindle count.', '', 'That is 4 * 4, not the formula.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does a bigger connection pool not always give better performance?',
      options: ['HikariCP refuses pools larger than 10', 'The database can only run a limited number of queries truly in parallel, so extra connections add contention and context switching', 'Each connection uses a separate database file', 'Larger pools disable caching'], answer: 1,
      explanation: 'A database server has limited CPU cores and disk. Beyond a point, more concurrent connections just wait on locks, CPU and I/O, increasing latency.',
      whyWrong: ['HikariCP allows much larger pools; 10 is just the default.', '', 'Connections do not map to files.', 'Pool size does not disable any cache.'],
    },
  ],
  keyDefinitions: [
    { term: 'Connection pool', meaning: 'A cache of open database connections that are borrowed and returned instead of opened and closed.' },
    { term: 'HikariCP', meaning: 'A fast, lightweight JDBC connection pool; the default in Spring Boot.' },
    { term: 'maximumPoolSize', meaning: 'The maximum number of connections (active + idle) the pool will hold.' },
    { term: 'connectionTimeout', meaning: 'How long getConnection() waits for a free connection before throwing (default 30 s).' },
    { term: 'maxLifetime', meaning: 'Maximum age of a connection before the pool replaces it (default 30 min).' },
    { term: 'Connection leak', meaning: 'Borrowing a connection and never returning it with close().' },
    { term: 'Pool exhaustion', meaning: 'All connections are in use and new requests wait or time out.' },
  ],
  importantNotes: [
    'Pooled close() = return to pool, so always close (try-with-resources).',
    'HikariCP defaults: maximumPoolSize 10, minimumIdle = maximumPoolSize, connectionTimeout 30 s, idleTimeout 10 min, maxLifetime 30 min, leak detection off.',
    'Configure in Spring Boot with spring.datasource.hikari.*.',
    'Sizing starting point: (core_count * 2) + effective_spindle_count, then load-test.',
    'Pool size × service instances must stay below the database\'s max_connections.',
    'The example uses a real HikariCP pool on H2 in MySQL mode; in a real project the URL is jdbc:mysql://localhost:3306/shop with MySQL Connector/J.',
  ],
  quickRevision: [
    'Pool = bicycle stand: borrow, ride, return.',
    'getConnection() → idle one, or new one if below max, or wait up to connectionTimeout → exception.',
    'close() resets state and returns the connection; total connections do not drop.',
    'maxLifetime < database/network timeouts; leakDetectionThreshold finds missing close() calls.',
    '"Connection is not available, request timed out" = exhaustion: look for leaks, slow queries, long transactions.',
  ],
}
