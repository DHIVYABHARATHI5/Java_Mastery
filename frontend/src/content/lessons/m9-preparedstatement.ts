import type { Lesson } from '../types'

export const preparedStatement: Lesson = {
  slug: 'm9-preparedstatement',
  readMinutes: 22,
  kidExplanation:
    'Think of a fill-in-the-blanks worksheet: "My name is ____ and I am ____ years old." The sentence is printed already. You can only write in the blanks, and whatever you write stays inside the blank. Even if you write "and I am the king" in the name blank, the teacher just reads it as a funny name, not as a new sentence. A PreparedStatement is that worksheet. The SQL sentence is fixed, the ? marks are the blanks, and anything you put in a blank is treated as plain data.',
  simplerExplanation:
    'Imagine an online shop form with a box that says "Quantity". You can type anything into the box, but the shop only ever treats it as a quantity; it can never change the rest of your order. That is what a ? does in SQL. Another example: a rubber stamp that says "PAID: ____". The shop makes the stamp once (prepares it) and then stamps hundreds of receipts, only writing a new amount in the blank each time. Making the stamp once and reusing it is the "prepared" part.',
  definition:
    'java.sql.PreparedStatement is a sub-interface of Statement that holds an SQL string with ? placeholders. You create it with con.prepareStatement(sql), bind a value to each placeholder with setXxx(index, value) (index starting at 1), and run it with executeQuery() or executeUpdate() without passing the SQL again. Bound values are sent as data, separate from the SQL grammar, which prevents SQL injection. The same object can be re-executed with new values and can queue rows with addBatch().',
  why: [
    'Security: values are never parsed as SQL, so the \' OR \'1\'=\'1 trick stops working.',
    'Correct typing: setInt, setBigDecimal, setObject(LocalDate) send real types, so you never have to format dates or worry about quotes and decimal separators.',
    'Performance on repeated SQL: the statement can be parsed/planned once and executed many times with different values, and batches cut network round trips.',
    'Cleaner code: no long chains of + and \' quotes.',
    'Every serious Java data layer (Spring JdbcTemplate, Hibernate/JPA, jOOQ, MyBatis) uses PreparedStatement under the hood.',
  ],
  realWorld: {
    title: 'A cheque book',
    text: 'A cheque is a pre-printed template: bank name, account number and the words "Pay ____ the sum of ____" are already fixed. You only fill in the payee and the amount. Writing "Rahul, and also empty my account" in the payee box does not create a second instruction; the bank just sees a strange payee name. PreparedStatement turns your SQL into a cheque: fixed structure, safe blanks.',
  },
  internal: [
    'con.prepareStatement(sql) sends (or remembers) the SQL template with its ? markers. With true server-side preparation, the database parses it and builds a plan once and returns a statement handle.',
    'setString(1, "asha") stores the value in the driver\'s parameter slot 1. Nothing is concatenated into the SQL text by your code.',
    'On executeQuery/executeUpdate, the values are sent as typed parameters. The database already knows where each value goes, so a quote inside a value is just a character in a string.',
    'MySQL Connector/J detail: by default (useServerPrepStmts=false) it emulates preparation on the client. It still escapes and binds every value safely, so injection is still prevented, but the server parses the final SQL each time. Set useServerPrepStmts=true for real server-side prepared statements, and cachePrepStmts=true (with prepStmtCacheSize, prepStmtCacheSqlLimit) so the driver reuses them instead of preparing again.',
    'addBatch() copies the current parameter values into a batch list; executeBatch() sends all rows. With MySQL, rewriteBatchedStatements=true lets Connector/J rewrite a batch of INSERTs into one multi-row INSERT, which is usually much faster.',
    'prepareStatement(sql, Statement.RETURN_GENERATED_KEYS) asks the driver to fetch auto-generated keys (AUTO_INCREMENT ids); you read them with getGeneratedKeys().',
    'Placeholders can stand only for values. Table names, column names, ORDER BY direction and SQL keywords are part of the grammar and cannot be ? parameters.',
  ],
  syntax: {
    code: `// MySQL URL with useful prepared-statement options
String url = "jdbc:mysql://localhost:3306/shop"
           + "?useServerPrepStmts=true&cachePrepStmts=true"
           + "&rewriteBatchedStatements=true";

String sql = "INSERT INTO users (username, email, birth_date) VALUES (?, ?, ?)";
try (Connection con = DriverManager.getConnection(url, "app_user", "secret");
     PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

    ps.setString(1, "asha");                         // index starts at 1
    ps.setString(2, "asha@example.com");
    ps.setObject(3, LocalDate.of(1998, 5, 14));      // java.time via setObject
    ps.executeUpdate();

    try (ResultSet keys = ps.getGeneratedKeys()) {
        if (keys.next()) System.out.println("id = " + keys.getLong(1));
    }

    ps.setNull(3, Types.DATE);                       // explicit SQL NULL
    ps.addBatch();                                   // queue a row
    int[] counts = ps.executeBatch();
}

// Dynamic column names: whitelist, never bind or concatenate raw input
String col = Set.of("name", "price", "created_at").contains(sortBy) ? sortBy : "name";
String q = "SELECT * FROM products ORDER BY " + col + " LIMIT ?";`,
    note: 'One ? per value, setXxx(index, value) starting at 1, then executeQuery/executeUpdate with no arguments. Calling ps.executeQuery(sql) with a String on a PreparedStatement throws SQLException.',
  },
  example: {
    title: 'Insert with generated key, batch with setNull, and the injection attempt failing',
    code: `import java.sql.*;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";
        try (Connection con = DriverManager.getConnection(url, "app_user", "secret")) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, "
                        + "username VARCHAR(30), password VARCHAR(30), age INT)");
            }

            String insert = "INSERT INTO users (username, password, age) VALUES (?, ?, ?)";
            try (PreparedStatement ps =
                     con.prepareStatement(insert, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, "asha");
                ps.setString(2, "pass123");
                ps.setInt(3, 28);
                int rows = ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    keys.next();
                    System.out.println("Inserted " + rows + " row, new id = " + keys.getLong(1));
                }

                String[][] more = {{"ravi", "qwerty"}, {"meena", "abc"}};
                for (String[] u : more) {
                    ps.setString(1, u[0]);
                    ps.setString(2, u[1]);
                    ps.setNull(3, Types.INTEGER);     // age unknown
                    ps.addBatch();
                }
                int[] counts = ps.executeBatch();
                System.out.println("Batch counts: " + Arrays.toString(counts));
            }

            String login = "SELECT username FROM users WHERE username = ? AND password = ?";
            try (PreparedStatement ps = con.prepareStatement(login)) {
                System.out.println("asha / pass123     -> rows: " + countRows(ps, "asha", "pass123"));
                System.out.println("asha / ' OR '1'='1 -> rows: " + countRows(ps, "asha", "' OR '1'='1"));
            }
        }
    }

    static int countRows(PreparedStatement ps, String user, String pass) throws SQLException {
        ps.setString(1, user);
        ps.setObject(2, pass);
        int rows = 0;
        try (ResultSet rs = ps.executeQuery()) {
            while (rs.next()) rows++;
        }
        return rows;
    }
}`,
    output: `Inserted 1 row, new id = 1
Batch counts: [1, 1]
asha / pass123     -> rows: 1
asha / ' OR '1'='1 -> rows: 0`,
    lineByLine: [
      { lines: '6', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '7', text: 'The Connection is opened in try-with-resources so it is always closed. "app_user"/"secret" are placeholders.' },
      { lines: '8-11', text: 'Fixed DDL with no user input, so a plain Statement is fine. AUTO_INCREMENT makes the database generate id values.' },
      { lines: '13', text: 'The SQL template. Each ? is a value slot. There are no quotes around the ? marks: the driver handles quoting and types.' },
      { lines: '14-15', text: 'prepareStatement with RETURN_GENERATED_KEYS asks the driver to make the new AUTO_INCREMENT id available afterwards.' },
      { lines: '16-18', text: 'Bind the values. Index 1 is the first ?, so username = "asha", password = "pass123", age = 28 (as a real INT, not text).' },
      { lines: '19', text: 'executeUpdate() takes no SQL argument; the PreparedStatement already has it. It returns 1 (one row inserted).' },
      { lines: '20-23', text: 'getGeneratedKeys() returns a small ResultSet with the generated id. A fresh in-memory table starts at 1.' },
      { lines: '25-31', text: 'The same PreparedStatement is reused for more rows. For each row: set values, then addBatch() copies them into the batch.' },
      { lines: '29', text: 'setNull(3, Types.INTEGER) stores SQL NULL in age. You cannot call setInt with a null Integer: unboxing would throw NullPointerException.' },
      { lines: '32-33', text: 'executeBatch() sends both rows together and returns one count per row: [1, 1]. On MySQL add rewriteBatchedStatements=true to send them as one multi-row INSERT.' },
      { lines: '36-37', text: 'A second PreparedStatement for the login check. It is prepared once and executed twice with different values.' },
      { lines: '38', text: 'Correct credentials: exactly 1 matching row.' },
      { lines: '39', text: 'The same attack that broke the Statement lesson. Here it finds 0 rows, because the whole text \' OR \'1\'=\'1 is compared as a password value.' },
      { lines: '44-46', text: 'setString and setObject bind the values. setObject picks the SQL type from the Java type (String here). The previous values in the slots are simply overwritten.' },
      { lines: '48-50', text: 'executeQuery() returns a ResultSet, closed by try-with-resources after counting rows.' },
    ],
  },
  execution: [
    'The H2 driver is discovered automatically and an in-memory database is opened.',
    'A Statement creates the users table and is closed immediately.',
    'prepareStatement(insert, RETURN_GENERATED_KEYS) prepares the INSERT template once.',
    'Values asha / pass123 / 28 are bound and executeUpdate inserts the row; getGeneratedKeys returns id 1.',
    'For ravi and meena, values are bound (age = NULL) and queued with addBatch; executeBatch inserts both and returns [1, 1].',
    'The login PreparedStatement is prepared. countRows binds asha / pass123 and finds 1 row.',
    'countRows binds asha / \' OR \'1\'=\'1. The database looks for a user whose password is literally that string and finds 0 rows.',
    'All statements and the connection are closed in reverse order by try-with-resources.',
  ],
  diagram: {
    title: 'Template once, values many times (plus Statement vs PreparedStatement)',
    ascii: `  prepareStatement("... WHERE username = ? AND password = ?")
          │
          ▼
  ┌──────────────────────┐   1. SQL template (once)   ┌────────────────────┐
  │  PreparedStatement   │ ─────────────────────────▶ │ DB: parse + plan   │
  │  slot1 = "asha"      │                            │ WHERE username = $1│
  │  slot2 = "' OR '1'='1"│  2. values only (each run) │   AND password = $2│
  │                      │ ─────────────────────────▶ │ $2 is DATA, never  │
  └──────────────────────┘                            │ parsed as SQL      │
                                                      └────────────────────┘
  Batch:  set → addBatch → set → addBatch → executeBatch() ──▶ int[] {1, 1}
  MySQL:  rewriteBatchedStatements=true → INSERT ... VALUES (..),(..)  (one trip)

 ┌─────────────────────┬──────────────────────────┬──────────────────────────────┐
 │                     │ Statement                │ PreparedStatement            │
 ├─────────────────────┼──────────────────────────┼──────────────────────────────┤
 │ SQL given           │ on every execute(sql)    │ once, at prepareStatement    │
 │ Values              │ concatenated into text   │ bound with setXxx(1..n)      │
 │ SQL injection       │ vulnerable               │ safe for values              │
 │ Parse / plan        │ every call               │ once (server-side prep)      │
 │ Batch               │ different SQL per entry  │ same SQL, new values per row │
 │ Types (dates, NULL) │ you format strings       │ setObject / setNull          │
 │ Good for            │ fixed DDL, admin scripts │ everything with values       │
 └─────────────────────┴──────────────────────────┴──────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Starting parameter indexes at 0: ps.setString(0, name).', fix: 'JDBC indexes start at 1. Index 0 throws SQLException (invalid parameter index).' },
    { mistake: 'Putting quotes around placeholders: "WHERE name = \'?\'".', fix: 'Then ? is a literal question-mark character, not a parameter. Write WHERE name = ? with no quotes.' },
    { mistake: 'Trying to bind a table or column name: "SELECT * FROM ? ORDER BY ?".', fix: 'Placeholders only work for values. Pick identifiers from a fixed whitelist (a Set or enum) and insert the chosen constant into the SQL.' },
    { mistake: 'Still concatenating part of the query: prepareStatement("... WHERE name LIKE \'%" + q + "%\'").', fix: 'Bind the whole pattern: "... WHERE name LIKE ?" and ps.setString(1, "%" + q + "%").' },
    { mistake: 'ps.setInt(3, ageObject) where ageObject is a null Integer.', fix: 'That throws NullPointerException while unboxing. Use ps.setNull(3, Types.INTEGER) or ps.setObject(3, ageObject, Types.INTEGER).' },
    { mistake: 'Calling ps.executeQuery(sql) with a String on a PreparedStatement.', fix: 'Call ps.executeQuery() with no arguments. The String overloads come from Statement and throw SQLException on a PreparedStatement.' },
    { mistake: 'Building an IN list with one ? for many values: "WHERE id IN (?)" with "1,2,3".', fix: 'Generate one ? per value ("IN (?, ?, ?)") and bind each, or use Spring NamedParameterJdbcTemplate, which expands a collection for you.' },
  ],
  realTimeUsage: [
    'Spring JdbcTemplate.query(sql, rowMapper, args...) and update(sql, args...) create a PreparedStatement and bind the args for you; NamedParameterJdbcTemplate lets you write :name instead of ? and converts it to ? markers.',
    'Hibernate/JPA turns every JPQL/Criteria query and every entity save into PreparedStatements. With spring.jpa.show-sql=true you can see the ? markers in the log, and hibernate.jdbc.batch_size enables JDBC batching.',
    'A common Spring Boot MySQL setting is spring.datasource.url=jdbc:mysql://localhost:3306/shop?rewriteBatchedStatements=true to speed up bulk inserts with saveAll or JdbcTemplate.batchUpdate.',
    'HikariCP documentation recommends MySQL properties such as cachePrepStmts=true, prepStmtCacheSize and useServerPrepStmts=true for better prepared-statement performance.',
    'Spring Data JPA repository save() with IDENTITY ids relies on getGeneratedKeys to fill the entity id after INSERT.',
  ],
  interview: [
    {
      q: 'How does PreparedStatement prevent SQL injection?',
      a: 'The SQL structure is fixed when the statement is prepared, and each user value is bound to a ? placeholder with setXxx. Values are sent (or, with client-side emulation, escaped by the driver) as data for a slot whose meaning is already decided, so quotes or SQL keywords inside a value cannot change the query. For example, the password \' OR \'1\'=\'1 is compared as a literal string and matches nothing. It protects values only: if you concatenate a table name or ORDER BY clause, you can still be injected, so use a whitelist for identifiers.',
      followUps: ['Can PreparedStatement still be vulnerable?', 'How do you safely support a user-chosen sort column?', 'Is it safe with LIKE queries?'],
    },
    {
      q: 'Statement vs PreparedStatement: what are the differences?',
      a: 'Statement: SQL passed on every execute call, values concatenated, vulnerable to injection, parsed every time, fine for fixed DDL. PreparedStatement: SQL given once at creation with ? placeholders, typed setters (setInt, setObject, setNull), injection-safe, can be executed repeatedly and batched efficiently, can return generated keys, and with server-side preparation the plan can be reused. PreparedStatement extends Statement, and CallableStatement extends PreparedStatement.',
      followUps: ['Is PreparedStatement always faster?', 'What is the class hierarchy of Statement, PreparedStatement and CallableStatement?'],
    },
    {
      q: 'Is a PreparedStatement really precompiled on MySQL?',
      a: 'Not by default. MySQL Connector/J uses client-side prepared statements unless useServerPrepStmts=true: the driver keeps the template, safely escapes the bound values and sends the final SQL text, so injection is prevented but the server parses each execution. With useServerPrepStmts=true, the server prepares the statement once and later executions send only values. Server-side statements are tied to a connection, so to benefit across calls you also enable cachePrepStmts=true (with prepStmtCacheSize and prepStmtCacheSqlLimit) so the driver reuses them instead of re-preparing. Whether it helps depends on the workload, so measure.',
      followUps: ['Why are prepared statements per connection?', 'How does a connection pool interact with statement caching?'],
    },
    {
      q: 'How do you insert 100,000 rows efficiently with JDBC and get generated ids?',
      a: 'Use one PreparedStatement, set values and addBatch() for each row, and call executeBatch() every 500-1000 rows to limit memory, all inside a transaction (setAutoCommit(false) then commit) so the database does not commit per row. On MySQL add rewriteBatchedStatements=true so the driver sends multi-row INSERTs. For ids, prepare with Statement.RETURN_GENERATED_KEYS and read getGeneratedKeys() after executeBatch (supported by Connector/J and most drivers, but check your driver). Catch BatchUpdateException to see which rows failed.',
      followUps: ['Why commit in chunks instead of once?', 'What does executeBatch return with rewriteBatchedStatements?', 'How does Hibernate batch inserts and why does IDENTITY disable it?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which character marks a parameter in a JDBC PreparedStatement?',
      options: [':name', '?', '$1', '%s'], answer: 1,
      explanation: 'Plain JDBC uses positional ? placeholders. Named parameters (:name) are a Spring NamedParameterJdbcTemplate / JPA feature.',
      whyWrong: ['Named parameters are not part of plain JDBC.', '', '$1 is PostgreSQL\'s native protocol syntax, not JDBC.', '%s is String.format syntax.'],
    },
    {
      difficulty: 'BASIC', question: 'What index refers to the first ? in a PreparedStatement?',
      options: ['0', '-1', '1', 'It depends on the driver'], answer: 2,
      explanation: 'JDBC parameter (and column) indexes are 1-based.',
      whyWrong: ['Index 0 throws SQLException.', 'Negative indexes are invalid.', '', 'The JDBC specification fixes it at 1 for every driver.'],
    },
    {
      difficulty: 'BASIC', question: 'Why does PreparedStatement stop SQL injection?',
      options: ['Bound values are treated as data and cannot change the SQL structure', 'It encrypts the SQL before sending it', 'It removes all quote characters from input', 'It only allows SELECT statements'], answer: 0,
      explanation: 'The query shape is fixed first; each ? receives a value that is never interpreted as SQL code.',
      whyWrong: ['', 'There is no encryption involved (that is TLS on the connection).', 'Quotes are kept; they are just treated as characters in the value.', 'PreparedStatement supports INSERT, UPDATE, DELETE and DDL too.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `PreparedStatement ps = con.prepareStatement(
    "SELECT * FROM users WHERE username = ?");
ps.setString(0, "asha");`,
      options: ['It binds "asha" to the first ?', 'Compilation error', 'SQLException at runtime: invalid parameter index', 'It is ignored silently'], answer: 2,
      explanation: 'The index is just an int to the compiler, so it compiles, but the driver rejects 0 at runtime because indexes start at 1.',
      whyWrong: ['The first ? is index 1.', 'The compiler cannot know the valid range.', '', 'Drivers throw, they do not ignore it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A developer wants the user to pick the table. What happens?',
      code: `PreparedStatement ps = con.prepareStatement(
    "SELECT * FROM ? WHERE id = ?");
ps.setString(1, "users");
ps.setInt(2, 1);`,
      options: ['It queries the users table', 'Compilation error', 'It queries a table literally named ?', 'SQLException: a ? can only stand for a value, not a table name'], answer: 3,
      explanation: 'Identifiers are part of the SQL grammar and cannot be parameters. H2 rejects it at prepare time; MySQL fails when it runs (it would see FROM \'users\'). Use a whitelist.',
      whyWrong: ['Table names cannot be bound.', 'SQL is a String; the compiler does not check it.', 'The ? is a placeholder, not a table name, and the SQL is invalid.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How do you read the AUTO_INCREMENT id after an INSERT through a PreparedStatement?',
      options: ['Pass Statement.RETURN_GENERATED_KEYS to prepareStatement, then call getGeneratedKeys()', 'Call executeUpdate(), which returns the new id', 'Run SELECT MAX(id) right after', 'Call ps.getLastId()'], answer: 0,
      explanation: 'executeUpdate returns the row count; the generated key comes from getGeneratedKeys() when requested with RETURN_GENERATED_KEYS (or an array of column names).',
      whyWrong: ['', 'executeUpdate returns the number of rows, not the key.', 'MAX(id) is wrong under concurrency: another insert may happen in between.', 'There is no such method.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens? (the age column allows NULL)',
      code: `Integer age = null;
ps.setInt(5, age);
ps.executeUpdate();`,
      options: ['NULL is inserted', 'Compilation error', '0 is inserted', 'NullPointerException at runtime'], answer: 3,
      explanation: 'setInt takes a primitive int, so Java unboxes age by calling age.intValue(), which throws NullPointerException before JDBC is involved. Use setNull(5, Types.INTEGER) or setObject(5, age, Types.INTEGER).',
      whyWrong: ['setInt cannot represent NULL.', 'Auto-unboxing makes it compile.', 'Unboxing null does not give 0; it throws.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What does rewriteBatchedStatements=true do in MySQL Connector/J?',
      options: ['Makes every statement a server-side prepared statement', 'Rewrites a batch of INSERTs into multi-row INSERT statements to cut round trips', 'Retries failed batches automatically', 'Turns off auto-commit for batches'], answer: 1,
      explanation: 'Without it, Connector/J sends batched INSERTs one by one. With it, the driver combines them (INSERT ... VALUES (...),(...)), which is often many times faster.',
      whyWrong: ['That is useServerPrepStmts.', '', 'There is no automatic retry.', 'Auto-commit is controlled by setAutoCommit.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Users can sort a product list by a column they choose. What is the safe approach?',
      options: ['Check the input against a fixed whitelist of column names and use the matching constant in the SQL', 'Bind it: ORDER BY ?', 'Concatenate it after removing spaces', 'Wrap it in quotes: ORDER BY \'" + col + "\''], answer: 0,
      explanation: 'Identifiers cannot be parameters, so map the user choice to a known-good constant (Set or enum) and reject anything else.',
      whyWrong: ['', 'ORDER BY ? binds a constant value, so every row sorts the same; the user choice is ignored.', 'Removing spaces does not stop injection.', 'Quotes make it a string literal, and an attacker can close the quote.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'With default settings, what does MySQL Connector/J do with a PreparedStatement?',
      options: ['Always prepares it on the server once and caches it forever', 'Sends values unescaped for speed', 'Emulates it on the client: binds and escapes values safely, but the server parses the SQL each time unless useServerPrepStmts=true', 'Refuses to run it without cachePrepStmts=true'], answer: 2,
      explanation: 'useServerPrepStmts defaults to false. Injection protection still works; true server-side preparation and caching need useServerPrepStmts=true and cachePrepStmts=true.',
      whyWrong: ['That is not the default and caching needs cachePrepStmts.', 'Values are always escaped safely.', '', 'cachePrepStmts is an optional optimisation.'],
    },
  ],
  keyDefinitions: [
    { term: 'PreparedStatement', meaning: 'A Statement with a fixed SQL template and ? placeholders for values.' },
    { term: 'Placeholder (?)', meaning: 'A positional value slot, bound with setXxx(index, value), index starting at 1.' },
    { term: 'setNull', meaning: 'Binds SQL NULL to a parameter, giving its SQL type (e.g. Types.INTEGER).' },
    { term: 'RETURN_GENERATED_KEYS', meaning: 'Flag that makes getGeneratedKeys() return auto-generated ids.' },
    { term: 'useServerPrepStmts / cachePrepStmts', meaning: 'MySQL Connector/J options for real server-side preparation and reuse.' },
    { term: 'rewriteBatchedStatements', meaning: 'MySQL Connector/J option that merges batched INSERTs into multi-row INSERTs.' },
  ],
  importantNotes: [
    'Indexes start at 1. No quotes around ?.',
    'Only values can be parameters. Table/column names: whitelist.',
    'Use setNull or setObject for nullable values; setInt with a null Integer throws NPE.',
    'java.time works with setObject(i, LocalDate) and getObject(col, LocalDate.class) in JDBC 4.2+.',
    'executeQuery()/executeUpdate() take no SQL argument on a PreparedStatement.',
    'Server-side caching on MySQL needs useServerPrepStmts=true and cachePrepStmts=true; injection protection works either way.',
  ],
  quickRevision: [
    'prepareStatement(sql with ?) → setXxx(1..n) → executeQuery()/executeUpdate().',
    'Same attack, 0 rows: values are data, not SQL.',
    'Reuse: set → addBatch → executeBatch; MySQL: rewriteBatchedStatements=true.',
    'Ids: RETURN_GENERATED_KEYS + getGeneratedKeys().',
    'Statement for fixed DDL; PreparedStatement for everything with values.',
  ],
}
