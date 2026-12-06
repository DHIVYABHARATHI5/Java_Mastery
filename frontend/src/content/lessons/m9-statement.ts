import type { Lesson } from '../types'

export const statement: Lesson = {
  slug: 'm9-statement',
  readMinutes: 20,
  kidExplanation:
    'Imagine you want a book from the school library, but you are not allowed inside. You write your request on a slip of paper ("Please give me all books about dinosaurs") and pass it through a little window. The librarian reads the slip, does the work, and passes back either the books (a list of results) or a note saying "Done, I put away 3 books" (a count). A Statement is that slip of paper. Your Java program writes an SQL sentence on it and passes it through the connection window to the database.',
  simplerExplanation:
    'Think of shouting an order at a fast-food counter: "One burger, no onions!" The cook does exactly what you shouted. A Statement sends your exact sentence to the database, and the database does exactly what it says. That is also its danger: if a naughty friend adds words to your order ("...and give me the cash register"), the cook still does exactly what was shouted. Another example: a note to your mum. If you write the note yourself, fine. If you let a stranger finish your sentence before you hand it over, the note might say something you never meant. Building SQL from user text is letting a stranger finish your sentence.',
  definition:
    'java.sql.Statement is the simplest JDBC object for sending an SQL string to the database. You get one from Connection.createStatement(). It has three main methods: executeQuery(sql) for SELECT, which returns a ResultSet; executeUpdate(sql) for INSERT/UPDATE/DELETE/DDL, which returns an int row count; and execute(sql) for anything, which returns true if the result is a ResultSet and false if it is an update count. A Statement sends the SQL text exactly as written, so it must never be built from user input.',
  why: [
    'It is the first step in learning JDBC: one object, one SQL string, one result.',
    'It is a good fit for fixed SQL that contains no user values, such as CREATE TABLE, DROP TABLE, ALTER TABLE or a fixed "SELECT COUNT(*) FROM orders".',
    'execute() lets tools (SQL consoles, migration runners) run SQL whose type they do not know ahead of time.',
    'addBatch()/executeBatch() can send several fixed SQL commands in one round trip.',
    'Knowing exactly why it is dangerous (SQL injection) is one of the most asked JDBC interview topics, and it is the reason PreparedStatement exists.',
  ],
  realWorld: {
    title: 'A bank teller reading your form aloud',
    text: 'A teller takes your filled form and reads it straight into the system: "Transfer 500 from account 1234". If the bank let customers write anything in the "account" box, someone could write "1234; also transfer everything from account 9999" and the system would obey. Banks fix this by using boxes that only accept an account number (PreparedStatement). A plain Statement is the free-text form: fine for staff writing fixed instructions, dangerous for anything a customer types.',
  },
  internal: [
    'con.createStatement() asks the driver for a Statement object tied to that connection. Nothing is sent to the database yet.',
    'When you call executeQuery/executeUpdate/execute, the driver sends the full SQL text to the server. The server parses it, checks it, builds an execution plan and runs it, every single time, because the text can be different on every call.',
    'executeQuery returns a ResultSet (a cursor over the rows). executeUpdate returns the number of rows affected; for DDL such as CREATE TABLE it returns 0. execute returns a boolean: true means "call getResultSet()", false means "call getUpdateCount()".',
    'A Statement can have only one open ResultSet at a time. Executing another SQL on the same Statement automatically closes the previous ResultSet.',
    'addBatch(sql) only stores the SQL in a list inside the driver. executeBatch() sends the whole list and returns an int[] with one update count per command, in order.',
    'The driver does no escaping or checking of your string. If you glue user text into the SQL, the quotes in that text become part of the SQL grammar. That is SQL injection.',
    'Since JDBC 4.0 you do not need Class.forName("com.mysql.cj.jdbc.Driver"): DriverManager uses ServiceLoader to find drivers listed in META-INF/services/java.sql.Driver inside the driver jar.',
  ],
  syntax: {
    code: `// MySQL version (needs mysql-connector-j on the classpath)
String url = "jdbc:mysql://localhost:3306/shop";
try (Connection con = DriverManager.getConnection(url, "app_user", "secret");
     Statement st = con.createStatement()) {

    // DDL: fixed text, no user input -> Statement is fine
    st.executeUpdate("CREATE TABLE IF NOT EXISTS users ("
        + "id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(30))");

    int rows = st.executeUpdate("UPDATE users SET active = 1");   // row count
    try (ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM users")) {
        rs.next();
        long total = rs.getLong(1);
    }

    boolean isResultSet = st.execute(anySql);   // true -> getResultSet()
                                                // false -> getUpdateCount()
    st.addBatch("DELETE FROM sessions WHERE expired = 1");
    st.addBatch("DELETE FROM carts WHERE abandoned = 1");
    int[] counts = st.executeBatch();
}`,
    note: 'executeQuery → ResultSet, executeUpdate → int, execute → boolean, executeBatch → int[]. Use Statement only for SQL that contains no user-supplied values.',
  },
  example: {
    title: 'Statement return values, a batch, and a SQL injection login bypass',
    code: `import java.sql.*;
import java.util.Arrays;

public class Main {
    static final String URL = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";

    public static void main(String[] args) throws SQLException {
        try (Connection con = DriverManager.getConnection(URL, "app_user", "secret");
             Statement st = con.createStatement()) {

            int ddl = st.executeUpdate("CREATE TABLE users ("
                    + "id INT PRIMARY KEY, username VARCHAR(30), password VARCHAR(30))");
            System.out.println("executeUpdate(DDL) returned: " + ddl);

            int inserted = st.executeUpdate("INSERT INTO users VALUES "
                    + "(1, 'asha', 'pass123'), (2, 'ravi', 'qwerty')");
            System.out.println("Rows inserted: " + inserted);

            boolean hasResultSet = st.execute("SELECT COUNT(*) FROM users");
            System.out.println("execute(SELECT) returned: " + hasResultSet);
            boolean isUpdate = st.execute("DELETE FROM users WHERE id = 99");
            System.out.println("execute(DELETE) returned: " + isUpdate
                    + ", update count: " + st.getUpdateCount());

            st.addBatch("INSERT INTO users VALUES (3, 'meena', 'abc')");
            st.addBatch("UPDATE users SET password = 'new456' WHERE id = 1");
            int[] counts = st.executeBatch();
            System.out.println("Batch counts: " + Arrays.toString(counts));

            String user = "asha";
            String pass = "' OR '1'='1";          // typed into the login form
            String sql = "SELECT username FROM users WHERE username = '" + user
                       + "' AND password = '" + pass + "'";
            System.out.println("SQL sent: " + sql);

            try (ResultSet rs = st.executeQuery(sql)) {
                while (rs.next()) {
                    System.out.println("Logged in as: " + rs.getString("username"));
                }
            }
        }
    }
}`,
    output: `executeUpdate(DDL) returned: 0
Rows inserted: 2
execute(SELECT) returned: true
execute(DELETE) returned: false, update count: 0
Batch counts: [1, 1]
SQL sent: SELECT username FROM users WHERE username = 'asha' AND password = '' OR '1'='1'
Logged in as: asha
Logged in as: ravi
Logged in as: meena`,
    lineByLine: [
      { lines: '1-2', text: 'java.sql.* brings in Connection, DriverManager, Statement, ResultSet and SQLException. No Class.forName is needed: JDBC 4 drivers register themselves through ServiceLoader.' },
      { lines: '5', text: 'An in-memory H2 database in MySQL compatibility mode. In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '8-9', text: 'try-with-resources opens the Connection and then the Statement, and closes them in reverse order (Statement first) even if an exception is thrown. "app_user"/"secret" are placeholders.' },
      { lines: '11-13', text: 'DDL through executeUpdate. CREATE TABLE changes no rows, so the return value is 0. Fixed DDL text like this is the classic case where a plain Statement is acceptable.' },
      { lines: '15-17', text: 'A multi-row INSERT. executeUpdate returns how many rows were affected: 2.' },
      { lines: '19-20', text: 'execute() works for any SQL. It returns true because a SELECT produces a ResultSet (you would read it with st.getResultSet()).' },
      { lines: '21-23', text: 'For DML, execute() returns false. The row count is then available from getUpdateCount(): 0 here, because no user has id 99. Deleting nothing is not an error.' },
      { lines: '25-28', text: 'addBatch only queues the SQL. executeBatch sends both commands together and returns one count per command, in the order they were added: [1, 1].' },
      { lines: '30-31', text: 'Pretend these came from a login form. The attacker typed \' OR \'1\'=\'1 as the password. This is a teaching demo run only against a throw-away in-memory database.' },
      { lines: '32-33', text: 'The bug: user text is glued straight into the SQL. The quote in the password closes the string literal early, and the rest becomes SQL code.' },
      { lines: '34', text: 'Printing the final SQL shows the problem: ... AND password = \'\' OR \'1\'=\'1\'. AND binds tighter than OR, so the WHERE clause is (username = \'asha\' AND password = \'\') OR TRUE, which is true for every row.' },
      { lines: '36-40', text: 'executeQuery returns ALL three users even though no password was right. A real login check written like this would let the attacker in (often as the first user, who is frequently an admin).' },
    ],
  },
  execution: [
    'DriverManager.getConnection finds the H2 driver via ServiceLoader and opens an in-memory database named shop.',
    'createStatement() creates a Statement object on the Java side; nothing goes over the wire yet.',
    'executeUpdate("CREATE TABLE ...") sends the text; the table is created; 0 is returned and printed.',
    'executeUpdate("INSERT ...") inserts 2 rows and returns 2.',
    'execute("SELECT COUNT(*) ...") returns true (a ResultSet is waiting). execute("DELETE ... id = 99") returns false and getUpdateCount() gives 0.',
    'Two commands are queued with addBatch and sent together by executeBatch, which returns [1, 1]: one row inserted (meena) and one row updated (asha\'s password).',
    'The login SQL is built by concatenation. The attacker\'s quote characters change the meaning of the WHERE clause.',
    'executeQuery runs the injected SQL; the condition is true for every row, so asha, ravi and meena are all printed.',
    'The try-with-resources block closes the ResultSet, then the Statement, then the Connection.',
  ],
  diagram: {
    title: 'What Statement sends, and how injection rewrites it',
    ascii: `  Java app                      JDBC driver                 Database
 ┌───────────┐ createStatement() ┌─────────────┐   full SQL text   ┌──────────┐
 │  Main     │ ────────────────▶ │  Statement  │ ────────────────▶ │ parse    │
 │           │ executeXxx(sql)   │ (no checks) │  every call       │ plan     │
 │           │ ◀──────────────── │             │ ◀──────────────── │ execute  │
 └───────────┘ ResultSet / int   └─────────────┘                   └──────────┘

 executeQuery(sql)  ──▶ ResultSet        (SELECT)
 executeUpdate(sql) ──▶ int rows         (INSERT/UPDATE/DELETE, DDL → 0)
 execute(sql)       ──▶ boolean          (true = ResultSet, false = update count)
 executeBatch()     ──▶ int[]            (one count per addBatch)

 Injection:
   "... password = '" + input + "'"      input = ' OR '1'='1
   ... password = '' OR '1'='1'
                   └┬┘ └───┬───┘
            string ends   becomes SQL code  → WHERE is true for every row`,
  },
  mistakes: [
    { mistake: 'Building SQL with + from request parameters: "WHERE email = \'" + email + "\'".', fix: 'Use PreparedStatement with ? placeholders. The value is then sent as data and can never change the SQL grammar.' },
    { mistake: 'Trying to "fix" injection by replacing \' with \'\' yourself.', fix: 'Hand-made escaping misses cases (backslashes, character sets, numeric fields without quotes). Use PreparedStatement; do not escape by hand.' },
    { mistake: 'Calling executeQuery() with an INSERT/UPDATE.', fix: 'executeQuery is only for statements that return rows; drivers throw SQLException for DML. Use executeUpdate (or execute) instead.' },
    { mistake: 'Opening a second ResultSet on the same Statement and still reading the first one.', fix: 'Re-executing a Statement closes its current ResultSet. Use a separate Statement for each ResultSet you need open at the same time.' },
    { mistake: 'Forgetting to close Statement and ResultSet (only closing the Connection, or nothing).', fix: 'Use try-with-resources. With a connection pool, close() returns the connection to the pool, so leaked statements pile up on a live connection.' },
    { mistake: 'Adding Class.forName("com.mysql.jdbc.Driver") everywhere.', fix: 'Not needed since JDBC 4.0; the old class name is also deprecated. Connector/J 8+ uses com.mysql.cj.jdbc.Driver and is found automatically.' },
  ],
  realTimeUsage: [
    'Database migration tools such as Flyway and Liquibase run the plain SQL from your migration scripts (V1__create_users.sql) using JDBC Statement execution, since that DDL has no parameters.',
    'Spring\'s JdbcTemplate.execute(String sql) runs fixed SQL such as DDL through a Statement; its query/update methods with arguments switch to PreparedStatement.',
    'Spring Boot\'s schema.sql/data.sql initialisation (ScriptUtils) splits the script and executes each command with a Statement.',
    'SQL injection through string-built queries is consistently listed in the OWASP Top 10 (Injection). Security code reviews and static analysis tools (SonarQube, SpotBugs with Find Security Bugs) flag Statement used with concatenated input.',
    'Health checks and admin tools often run a fixed "SELECT 1" or COUNT query with a plain Statement.',
  ],
  interview: [
    {
      q: 'What is the difference between execute(), executeQuery() and executeUpdate()?',
      a: 'executeQuery(sql) is for SELECT and returns a ResultSet. executeUpdate(sql) is for INSERT, UPDATE, DELETE and DDL and returns an int: the number of rows affected (0 for DDL). execute(sql) works for any SQL and returns a boolean: true if the first result is a ResultSet (read it with getResultSet()), false if it is an update count (read it with getUpdateCount()). execute() is useful when the SQL type is not known in advance, for example in an SQL console, or when a call can return several results.',
      followUps: ['What happens if you call executeQuery with an INSERT?', 'How do you read multiple results from execute()? (getMoreResults)', 'What does executeLargeUpdate return?'],
    },
    {
      q: 'What is SQL injection? Show an example.',
      a: 'SQL injection is when user input is concatenated into an SQL string so that the input changes the structure of the query. Example: "SELECT * FROM users WHERE username = \'" + u + "\' AND password = \'" + p + "\'". If p is \' OR \'1\'=\'1, the query becomes ... AND password = \'\' OR \'1\'=\'1\', which is true for every row, so a login check passes without a password. Worse inputs can read other tables (UNION SELECT) or, if the driver allows multiple statements, run destructive SQL. The fix is PreparedStatement with ? placeholders, plus least-privilege database users.',
      followUps: ['Does MySQL Connector/J allow "; DROP TABLE" by default? (No: allowMultiQueries is false by default, but UNION-based and boolean-based injection still work.)', 'Is escaping quotes enough?', 'How would you find injection bugs in an existing codebase?'],
    },
    {
      q: 'When is it acceptable to use Statement instead of PreparedStatement?',
      a: 'When the SQL text is completely fixed and contains no external values: DDL such as CREATE TABLE or ALTER TABLE, schema scripts, a constant query like SELECT COUNT(*) FROM orders, or admin commands. Even then, many teams default to PreparedStatement for consistency. Anything that includes a value from a user, a request, a file or another system should use PreparedStatement.',
      followUps: ['Can you parameterise a table name with PreparedStatement?', 'Why might Statement be slightly cheaper for a one-off DDL command?'],
    },
    {
      q: 'How does batching work with Statement and why is it faster?',
      a: 'addBatch(sql) stores each SQL string in a list inside the driver; executeBatch() sends the list and returns an int[] of update counts in the same order. It is faster because many commands share fewer network round trips. With Statement each command in the batch can be different SQL. For many rows of the same INSERT, PreparedStatement batching is better because the SQL is parsed once and values are bound per row. If one command fails, the driver throws BatchUpdateException, whose getUpdateCounts() tells you what ran.',
      followUps: ['What is BatchUpdateException?', 'Should a batch run inside a transaction?', 'What does Statement.SUCCESS_NO_INFO mean?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which Statement method should you use to run a SELECT and read the rows?',
      options: ['executeUpdate()', 'executeBatch()', 'executeQuery()', 'addBatch()'], answer: 2,
      explanation: 'executeQuery(sql) runs a query and returns a ResultSet you can loop over with next().',
      whyWrong: ['executeUpdate returns an int row count; it is for DML/DDL.', 'executeBatch sends queued update commands and returns int[].', '', 'addBatch only queues a command; it does not run anything.'],
    },
    {
      difficulty: 'BASIC', question: 'An UPDATE changes 3 rows. What does executeUpdate() return?',
      options: ['A ResultSet with 3 rows', 'The int 3', 'true', 'Nothing (void)'], answer: 1,
      explanation: 'executeUpdate returns the number of rows affected by INSERT, UPDATE or DELETE (and 0 for DDL).',
      whyWrong: ['DML does not produce a ResultSet.', '', 'A boolean is what execute() returns, not executeUpdate().', 'Its return type is int.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you obtain a Statement object?',
      options: ['con.createStatement()', 'new Statement(con)', 'DriverManager.getStatement()', 'Statement.open(url)'], answer: 0,
      explanation: 'Statement is an interface; the driver provides the implementation through Connection.createStatement().',
      whyWrong: ['', 'Statement is an interface, so it cannot be instantiated with new.', 'DriverManager gives you connections, not statements.', 'There is no such static method.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed? (users has 3 rows)',
      code: `boolean r1 = st.execute("SELECT * FROM users");
boolean r2 = st.execute("UPDATE users SET city = 'Goa' WHERE id = 1");
System.out.println(r1 + " " + r2);`,
      options: ['true true', 'false true', '3 1', 'true false'], answer: 3,
      explanation: 'execute() returns true when the result is a ResultSet (the SELECT) and false when it is an update count (the UPDATE).',
      whyWrong: ['An UPDATE gives an update count, so execute returns false.', 'It is the other way round.', 'execute returns boolean, not counts; use getUpdateCount() for the count.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The users table has 3 rows and none is named x. How many rows does the loop count?',
      code: `String name = "x' OR '1'='1";
ResultSet rs = st.executeQuery(
    "SELECT * FROM users WHERE username = '" + name + "'");
int n = 0;
while (rs.next()) n++;
System.out.println(n);`,
      options: ['3', '0', '1', 'SQLException: syntax error'], answer: 0,
      explanation: 'The SQL becomes WHERE username = \'x\' OR \'1\'=\'1\'. The OR condition is true for every row, so all 3 are returned. This is SQL injection.',
      whyWrong: ['', 'It would be 0 only if the input were treated as data (PreparedStatement).', 'The condition is true for every row, not just one.', 'The quotes balance perfectly, so the SQL is valid. That is what makes the attack work.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Two users live in Pune. What is printed?',
      code: `st.addBatch("UPDATE users SET city = 'Goa' WHERE city = 'Pune'");
st.addBatch("INSERT INTO users VALUES (4, 'john', 'p4', 'Goa', 40)");
System.out.println(Arrays.toString(st.executeBatch()));`,
      options: ['[1, 1]', '3', '[2, 1]', '[true, true]'], answer: 2,
      explanation: 'executeBatch returns one update count per queued command, in order: the UPDATE changed 2 rows, the INSERT added 1.',
      whyWrong: ['The UPDATE affected 2 rows, not 1.', 'It returns an int[], not a total.', '', 'Counts are ints, not booleans.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you pass an INSERT to executeQuery()?',
      code: `ResultSet rs = st.executeQuery(
    "INSERT INTO users VALUES (5, 'x', 'y', 'z', 1)");`,
      options: ['The row is inserted and rs is empty', 'An SQLException is thrown because executeQuery only accepts statements that return rows', 'Compilation error', 'rs contains the inserted row'], answer: 1,
      explanation: 'The JDBC spec says executeQuery must produce a ResultSet; drivers (MySQL Connector/J, H2) throw SQLException for DML. Use executeUpdate or execute.',
      whyWrong: ['Drivers reject it instead of returning an empty result.', '', 'SQL is just a String to the compiler, so it compiles.', 'An INSERT does not return rows through executeQuery.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed before the exception?',
      code: `ResultSet rs1 = st.executeQuery("SELECT username FROM users");
ResultSet rs2 = st.executeQuery("SELECT city FROM users");
System.out.print(rs1.isClosed() + " ");
rs1.next();`,
      options: ['false, and rs1.next() works', 'Compilation error', 'Nothing; the second executeQuery throws', 'true, and rs1.next() throws SQLException'], answer: 3,
      explanation: 'A Statement has at most one open ResultSet. Executing again closes rs1 automatically, so isClosed() is true and using it throws SQLException.',
      whyWrong: ['rs1 was closed when the Statement was re-executed.', 'It compiles fine.', 'Re-executing a Statement is allowed; it just closes the old ResultSet.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In which situation is a plain Statement a reasonable choice?',
      options: ['Running a fixed CREATE TABLE script with no user input', 'Searching products by a keyword typed by the user', 'Inserting 10,000 rows of the same INSERT', 'Login checks with username and password'], answer: 0,
      explanation: 'Static SQL with no external values cannot be injected, so Statement is fine there. Everything else should use PreparedStatement.',
      whyWrong: ['', 'User keywords must be bound as parameters.', 'PreparedStatement batching parses the SQL once and binds values per row.', 'This is exactly the case attackers target.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the correct primary defence against SQL injection in JDBC code?',
      options: ['Replace every \' with \'\' before concatenating', 'Validate input length on the front end', 'Use PreparedStatement with ? placeholders so values are sent as data', 'Use execute() instead of executeQuery()'], answer: 2,
      explanation: 'Bound parameters are never parsed as SQL. Input validation and least-privilege DB users are extra layers, not replacements.',
      whyWrong: ['Manual escaping is error-prone and misses cases.', 'Front-end checks are easily bypassed by calling the API directly.', '', 'Which execute method you use makes no difference to injection.'],
    },
  ],
  keyDefinitions: [
    { term: 'Statement', meaning: 'JDBC interface that sends a complete SQL string to the database each time it runs.' },
    { term: 'executeQuery', meaning: 'Runs a SELECT and returns a ResultSet.' },
    { term: 'executeUpdate', meaning: 'Runs INSERT/UPDATE/DELETE/DDL and returns the number of rows affected (0 for DDL).' },
    { term: 'execute', meaning: 'Runs any SQL; returns true for a ResultSet, false for an update count.' },
    { term: 'Batch', meaning: 'A list of commands queued with addBatch and sent together with executeBatch, returning int[].' },
    { term: 'SQL injection', meaning: 'An attack where input concatenated into SQL changes the meaning of the query.' },
  ],
  importantNotes: [
    'Statement sends your text as-is. Any user value in that text is a SQL injection risk.',
    'executeUpdate returns 0 for DDL such as CREATE TABLE.',
    'Re-executing a Statement closes its previous ResultSet.',
    'Use try-with-resources for Connection, Statement and ResultSet.',
    'No Class.forName needed since JDBC 4.0 (ServiceLoader finds the driver).',
    'MySQL Connector/J rejects multiple statements separated by ; unless allowMultiQueries=true, but injection is still possible without it.',
  ],
  quickRevision: [
    'createStatement() → executeQuery (ResultSet) / executeUpdate (int) / execute (boolean) / executeBatch (int[]).',
    '\' OR \'1\'=\'1 turns a WHERE clause into "true for every row".',
    'Statement is OK only for fixed SQL (DDL, constant queries).',
    'User input → PreparedStatement, always.',
  ],
}
