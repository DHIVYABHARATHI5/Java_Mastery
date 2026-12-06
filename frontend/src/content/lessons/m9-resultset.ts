import type { Lesson } from '../types'

export const resultSet: Lesson = {
  slug: 'm9-resultset',
  readMinutes: 22,
  kidExplanation:
    'Imagine your teacher gives you a long list of names on a paper, and you have a small pointer finger. At the start your finger is resting just ABOVE the first name, on the title. Each time the teacher says "next!", you move your finger down one line and read that name aloud. When your finger slides past the last name and finds nothing, you say "done!". A ResultSet is that list, and the cursor is your finger. next() moves the finger down one line and tells you whether there was a line to read.',
  simplerExplanation:
    'Think of a TV remote with only a "channel up" button. You start on a blank screen, press up to see channel 1, press again for channel 2, and so on. You cannot jump back (that is the default, forward-only ResultSet), but it is the fastest kind of remote. A fancier remote with "back", "first" and "go to channel 7" buttons is a scrollable ResultSet. Another example: a queue at a ticket counter. The clerk calls "next!", serves that one person (reads that row), and calls "next!" again until nobody is left.',
  definition:
    'java.sql.ResultSet is the object returned by executeQuery(). It represents the rows of a query result and keeps a cursor that starts before the first row. next() moves the cursor to the next row and returns false when there are no more rows. While the cursor is on a row, getXxx(columnIndex) or getXxx(columnLabel) read column values; indexes start at 1. getMetaData() returns ResultSetMetaData describing the columns. By default a ResultSet is TYPE_FORWARD_ONLY and CONCUR_READ_ONLY; scrollable and updatable types can be requested when creating the statement.',
  why: [
    'Every SELECT you run in JDBC comes back as a ResultSet, so reading it correctly is unavoidable.',
    'You must convert SQL types to Java types correctly: DECIMAL to BigDecimal (never double for money), DATE to LocalDate, nullable INT to Integer.',
    'Classic bugs come from here: forgetting next(), 0-based indexes, reading NULL as 0, leaked cursors.',
    'ResultSetMetaData lets generic tools (report exporters, SQL consoles, CSV dumps) handle any query without knowing the columns in advance.',
    'Understanding cursors, fetch size and streaming matters when a query returns millions of rows and memory runs out.',
  ],
  realWorld: {
    title: 'A bank statement printout',
    text: 'Your bank statement is a list of transaction rows with fixed columns: date, description, amount, balance. You read it top to bottom, one line at a time. Some cells are empty (no cheque number), which is different from a cheque number of 0. The header row tells you what each column means; that header is the ResultSetMetaData. A ResultSet is that printout, delivered to your Java code.',
  },
  internal: [
    'executeQuery() sends the SELECT; the driver receives rows from the server and wraps them in a ResultSet. The cursor is positioned before the first row, so you must call next() before reading anything.',
    'next() advances the cursor and returns true if it now points at a valid row. When it returns false, the cursor is after the last row.',
    'getInt(1) reads the first column of the current row; getString("name") finds the column by its label (the AS alias if there is one). Label lookups are case-insensitive. If two columns have the same label, the first one wins, so alias duplicates in joins.',
    'Getters for primitives (getInt, getLong, getDouble, getBoolean) cannot return null, so SQL NULL becomes 0/false. Call wasNull() right after the getter to tell NULL from a real 0, or use getObject(col, Integer.class).',
    'JDBC 4.2 added getObject(col, Class): getObject("added", LocalDate.class) maps DATE to java.time.LocalDate, and getBigDecimal maps DECIMAL exactly.',
    'MySQL Connector/J by default reads the whole result into memory when you execute the query. To stream rows, use a forward-only, read-only statement with setFetchSize(Integer.MIN_VALUE), or add useCursorFetch=true to the URL and set a positive fetch size so rows arrive in chunks.',
    'Closing the Statement closes its ResultSet, and re-executing a Statement closes its previous ResultSet. Close in reverse order of opening: ResultSet, then Statement, then Connection; try-with-resources does this automatically.',
  ],
  syntax: {
    code: `// MySQL
String url = "jdbc:mysql://localhost:3306/shop";
String sql = "SELECT id, name, price, stock, added FROM products WHERE price < ?";
try (Connection con = DriverManager.getConnection(url, "app_user", "secret");
     PreparedStatement ps = con.prepareStatement(sql)) {
    ps.setBigDecimal(1, new BigDecimal("500"));
    try (ResultSet rs = ps.executeQuery()) {          // cursor: before row 1
        while (rs.next()) {                            // false after last row
            long id        = rs.getLong(1);            // by index (1-based)
            String name    = rs.getString("name");     // by label
            BigDecimal p   = rs.getBigDecimal("price");
            int stock      = rs.getInt("stock");
            boolean noInfo = rs.wasNull();             // was stock NULL?
            LocalDate d    = rs.getObject("added", LocalDate.class);
        }
    }
}

// Scrollable + updatable
Statement st = con.createStatement(ResultSet.TYPE_SCROLL_INSENSITIVE,
                                   ResultSet.CONCUR_UPDATABLE);

// Streaming a huge result with MySQL Connector/J
PreparedStatement big = con.prepareStatement(sql,
        ResultSet.TYPE_FORWARD_ONLY, ResultSet.CONCUR_READ_ONLY);
big.setFetchSize(Integer.MIN_VALUE);   // row-by-row streaming
// or: jdbc:mysql://localhost:3306/shop?useCursorFetch=true + big.setFetchSize(1000)`,
    note: 'Always call next() before the first getter. Indexes are 1-based. Use BigDecimal for DECIMAL and getObject(col, LocalDate.class) for DATE.',
  },
  example: {
    title: 'Reading rows into records, metadata, NULL handling, and a scrollable updatable cursor',
    code: `import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Main {
    record Product(int id, String name, BigDecimal price, Integer stock, LocalDate added) { }

    static Product mapRow(ResultSet rs) throws SQLException {      // a tiny "RowMapper"
        int stock = rs.getInt("stock");
        Integer stockOrNull = rs.wasNull() ? null : stock;           // 0 or NULL?
        return new Product(rs.getInt(1), rs.getString("name"),
                rs.getBigDecimal("price"), stockOrNull,
                rs.getObject("added", LocalDate.class));
    }

    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";
        try (Connection con = DriverManager.getConnection(url, "app_user", "secret")) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE products (id INT PRIMARY KEY, name VARCHAR(30), "
                        + "price DECIMAL(10,2), stock INT, added DATE)");
                st.execute("INSERT INTO products VALUES "
                        + "(1, 'Pen', 10.00, 120, '2024-01-15'), "
                        + "(2, 'Book', 250.00, NULL, '2024-03-02'), "
                        + "(3, 'Bag', 900.00, 0, '2024-06-30')");
            }

            String sql = "SELECT id, name, price, stock, added FROM products ORDER BY id";
            try (PreparedStatement ps = con.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {
                ResultSetMetaData md = rs.getMetaData();
                System.out.print("Columns (" + md.getColumnCount() + "):");
                for (int i = 1; i <= md.getColumnCount(); i++) {
                    System.out.print(" " + md.getColumnLabel(i) + "/" + md.getColumnTypeName(i));
                }
                System.out.println();

                List<Product> products = new ArrayList<>();
                while (rs.next()) {                  // cursor starts BEFORE row 1
                    products.add(mapRow(rs));
                }
                products.forEach(System.out::println);
            }

            try (Statement st = con.createStatement(
                     ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_UPDATABLE);
                 ResultSet rs = st.executeQuery("SELECT id, name, stock FROM products ORDER BY id")) {
                rs.last();
                System.out.println("Last row: " + rs.getRow() + " -> " + rs.getString("name"));
                rs.previous();
                System.out.println("Previous: " + rs.getString("name"));
                rs.absolute(1);
                rs.updateInt("stock", 95);           // change the current row...
                rs.updateRow();                      // ...and write it back to the table
                System.out.println("Row 1 stock now: " + rs.getInt("stock"));
            }
        }
    }
}`,
    output: `Columns (5): ID/INTEGER NAME/CHARACTER VARYING PRICE/DECIMAL STOCK/INTEGER ADDED/DATE
Product[id=1, name=Pen, price=10.00, stock=120, added=2024-01-15]
Product[id=2, name=Book, price=250.00, stock=null, added=2024-03-02]
Product[id=3, name=Bag, price=900.00, stock=0, added=2024-06-30]
Last row: 3 -> Bag
Previous: Book
Row 1 stock now: 95`,
    lineByLine: [
      { lines: '8', text: 'A record to hold one row. stock is Integer (not int) so it can hold null, and price is BigDecimal so money is exact.' },
      { lines: '10', text: 'mapRow turns the CURRENT row into an object. This is the same idea as Spring\'s RowMapper<T>, whose mapRow(ResultSet rs, int rowNum) is called once per row.' },
      { lines: '11-12', text: 'getInt returns 0 for SQL NULL, so wasNull() is checked immediately after it. This is how Book (NULL stock) and Bag (real 0 stock) are told apart.' },
      { lines: '13', text: 'getInt(1) reads by column index, which starts at 1, not 0. getString("name") reads by label, which is clearer and survives column reordering.' },
      { lines: '14-15', text: 'getBigDecimal keeps 10.00 exactly. getObject("added", LocalDate.class) is the JDBC 4.2 way to get java.time types without going through java.sql.Date.' },
      { lines: '19', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '21-28', text: 'Creates and fills the table. Book has a NULL stock and Bag has a stock of 0 on purpose.' },
      { lines: '31-32', text: 'Both the PreparedStatement and the ResultSet are try-with-resources, so they close in reverse order: ResultSet first, then the statement.' },
      { lines: '33-38', text: 'ResultSetMetaData describes the columns: count, label and SQL type name, read in index order so the output is always the same. H2 reports labels in upper case and type names such as CHARACTER VARYING; MySQL would report id/INT, name/VARCHAR and so on.' },
      { lines: '41-43', text: 'The cursor starts before row 1. Each next() moves to the following row and returns false after row 3, ending the loop.' },
      { lines: '44', text: 'Prints the records. Notice stock=null for Book and stock=0 for Bag.' },
      { lines: '47-48', text: 'Asks for a scrollable (TYPE_SCROLL_INSENSITIVE) and updatable (CONCUR_UPDATABLE) ResultSet. Updatable results need a single-table query that includes the primary key.' },
      { lines: '50-51', text: 'last() jumps to the final row; getRow() reports its number, 3.' },
      { lines: '52-53', text: 'previous() moves back one row to Book. On a default forward-only ResultSet this would throw SQLException.' },
      { lines: '54-57', text: 'absolute(1) jumps to row 1. updateInt changes the value in the ResultSet and updateRow() writes it to the table, like an UPDATE ... WHERE id = 1. In real applications, an explicit UPDATE statement is the normal approach.' },
    ],
  },
  execution: [
    'The connection opens and the products table is created with three rows.',
    'The SELECT runs; the ResultSet is ready with its cursor before the first row.',
    'getMetaData() is read: 5 columns, printed with their labels and type names.',
    'Loop: next() → row 1 (Pen, stock 120); next() → row 2 (Book, stock NULL, so wasNull() is true and null is stored); next() → row 3 (Bag, stock 0, wasNull() false); next() → false.',
    'The three records are printed; the ResultSet and statement are closed.',
    'A scrollable, updatable ResultSet is opened. last() moves to row 3 (Bag); previous() moves to row 2 (Book).',
    'absolute(1) moves to Pen; updateInt + updateRow change its stock to 95 in the table.',
    'Everything closes in reverse order: ResultSet, Statement, Connection.',
  ],
  diagram: {
    title: 'The cursor moving through a ResultSet',
    ascii: `                     col 1   col 2    col 3    col 4   col 5
                     id      name     price    stock   added
   cursor start ──▶  ─────────────────────────────────────────────  (before first row)
   next() = true ──▶  1       Pen      10.00    120     2024-01-15
   next() = true ──▶  2       Book     250.00   NULL    2024-03-02   getInt → 0, wasNull → true
   next() = true ──▶  3       Bag      900.00   0       2024-06-30   getInt → 0, wasNull → false
   next() = false ─▶  ─────────────────────────────────────────────  (after last row)

  Default:  TYPE_FORWARD_ONLY + CONCUR_READ_ONLY  → next() only, fastest, least memory
  Scroll:   TYPE_SCROLL_INSENSITIVE  → first() last() previous() absolute(n) relative(n)
  Update:   CONCUR_UPDATABLE         → updateXxx() + updateRow() / insertRow() / deleteRow()

  Close order (reverse of open):  ResultSet ─▶ Statement ─▶ Connection`,
  },
  mistakes: [
    { mistake: 'Calling rs.getString(1) right after executeQuery(), without next().', fix: 'The cursor is before the first row; there is no current row yet, so the driver throws SQLException. Call next() (or if (rs.next()) for a single row) first.' },
    { mistake: 'Using index 0 for the first column.', fix: 'Column indexes start at 1. Prefer labels (rs.getString("name")) for readability.' },
    { mistake: 'Treating getInt() == 0 as "no value".', fix: 'SQL NULL also gives 0. Check wasNull() right after the getter, or use getObject("stock", Integer.class), which returns null.' },
    { mistake: 'Reading money with getDouble().', fix: 'Use getBigDecimal() for DECIMAL columns; double cannot represent many decimal values exactly.' },
    { mistake: 'Returning a ResultSet from a DAO method after the connection is closed (or leaving it open "for the caller").', fix: 'Map rows into objects (records/DTOs) inside the try block and return the List. A ResultSet is only usable while its statement and connection are open.' },
    { mistake: 'Loading millions of rows with MySQL Connector/J defaults and running out of memory.', fix: 'Stream: forward-only, read-only statement with setFetchSize(Integer.MIN_VALUE), or useCursorFetch=true with a positive fetch size. Better still, page with LIMIT/keyset pagination.' },
    { mistake: 'Calling previous() or absolute() on a default ResultSet.', fix: 'Default is TYPE_FORWARD_ONLY. Request TYPE_SCROLL_INSENSITIVE when creating the statement, or, usually better, load what you need into a List.' },
  ],
  realTimeUsage: [
    'Spring JdbcTemplate.query(sql, rowMapper, args) loops over the ResultSet for you and calls your RowMapper<T> once per row; BeanPropertyRowMapper and DataClassRowMapper map columns to bean properties or record components by name.',
    'Hibernate/JPA reads every entity from a JDBC ResultSet internally; hibernate.jdbc.fetch_size and JPA query hints set the JDBC fetch size.',
    'Spring Batch\'s JdbcCursorItemReader keeps one ResultSet open and reads it row by row so jobs can process millions of rows with constant memory; for MySQL it is commonly configured with fetchSize Integer.MIN_VALUE.',
    'Spring Data JPA methods returning Stream<T> (inside a transaction) stream rows from an open ResultSet and must be closed after use.',
    'Export features (CSV/Excel reports) often use ResultSetMetaData to write the header row and handle any query generically.',
  ],
  interview: [
    {
      q: 'Where is the ResultSet cursor initially and what does next() do?',
      a: 'The cursor starts before the first row, so no data can be read until next() is called. next() moves the cursor forward one row and returns true if there is a row there, false when it has moved past the last row. Hence the standard loop while (rs.next()) { ... }, and if (rs.next()) for a query expected to return at most one row.',
      followUps: ['How would you check if a ResultSet is empty without losing the first row?', 'What happens if you call a getter after next() returned false?'],
    },
    {
      q: 'How do you handle NULL values when reading a ResultSet?',
      a: 'Getters returning objects (getString, getBigDecimal, getObject, getDate) return null for SQL NULL. Getters returning primitives (getInt, getLong, getDouble, getBoolean) return 0/false, so you call wasNull() immediately after the getter, which reports whether the last column read was NULL. In modern code getObject("col", Integer.class) returns an Integer that can be null, which is simpler. Map nullable columns to wrapper types (Integer, Long) in your entities or records.',
      followUps: ['Why must wasNull() be called right after the getter?', 'How does JPA handle a NULL column mapped to a primitive int field?'],
    },
    {
      q: 'What are the ResultSet types and concurrency modes?',
      a: 'Types: TYPE_FORWARD_ONLY (default; next() only), TYPE_SCROLL_INSENSITIVE (scroll in any direction; does not usually show changes made by others after opening), TYPE_SCROLL_SENSITIVE (scrollable and may reflect changes; support varies by driver). Concurrency: CONCUR_READ_ONLY (default) or CONCUR_UPDATABLE (updateXxx, updateRow, insertRow, deleteRow). The default forward-only, read-only combination is the most efficient and lets drivers stream. Scrollable results usually need the whole result buffered on the client, so most applications read rows into a List instead. Drivers may downgrade a requested type; check getType()/getConcurrency() or SQLWarnings.',
      followUps: ['Does MySQL Connector/J support TYPE_SCROLL_SENSITIVE?', 'What does holdability (HOLD_CURSORS_OVER_COMMIT) mean?'],
    },
    {
      q: 'How do you read a query that returns 10 million rows from MySQL without running out of memory?',
      a: 'By default Connector/J buffers the whole result in memory. Options: (1) streaming: create the statement as TYPE_FORWARD_ONLY and CONCUR_READ_ONLY and call setFetchSize(Integer.MIN_VALUE); rows are then read one at a time, but the connection cannot run other statements until the ResultSet is fully read or closed; (2) cursor-based fetch: add useCursorFetch=true to the URL and setFetchSize(1000) so the server sends chunks; (3) avoid a giant result: keyset pagination (WHERE id > ? ORDER BY id LIMIT 1000) in a loop. Process each row and discard it rather than collecting everything into a List.',
      followUps: ['Why is keyset pagination better than OFFSET for deep pages?', 'How does Spring Batch handle this?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Where is the cursor of a new ResultSet positioned?',
      options: ['On the first row', 'Before the first row', 'On the last row', 'After the last row'], answer: 1,
      explanation: 'The cursor starts before the first row, so you must call next() before reading any column.',
      whyWrong: ['You have to call next() to reach the first row.', '', 'last() would move it there on a scrollable ResultSet.', 'That is where it ends up after next() returns false.'],
    },
    {
      difficulty: 'BASIC', question: 'When does rs.next() return false?',
      options: ['When the current row has NULL columns', 'When the ResultSet is scrollable', 'When the query had a WHERE clause', 'When there are no more rows'], answer: 3,
      explanation: 'next() returns false once the cursor moves past the last row (immediately, if the result is empty).',
      whyWrong: ['NULL values do not affect next().', 'Scrollability does not change what next() returns.', 'WHERE only filters which rows are returned.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the index of the first column in rs.getString(index)?',
      options: ['1', '0', '-1', 'It depends on the SELECT'], answer: 0,
      explanation: 'JDBC column indexes, like parameter indexes, start at 1.',
      whyWrong: ['', 'Index 0 throws SQLException.', 'Negative indexes are invalid for getters.', 'It is always 1 for the first column in the SELECT list.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The age of user 1 is NULL. What is printed?',
      code: `ResultSet rs = st.executeQuery("SELECT age FROM users WHERE id = 1");
rs.next();
int age = rs.getInt("age");
System.out.println(age + " " + rs.wasNull());`,
      options: ['null true', 'NullPointerException', '0 true', '0 false'], answer: 2,
      explanation: 'getInt cannot return null, so SQL NULL becomes 0; wasNull() then reports true.',
      whyWrong: ['An int can never hold null.', 'getInt does not throw for NULL; it returns 0.', '', 'wasNull() is true because the column really was NULL.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `ResultSet rs = st.executeQuery("SELECT username FROM users ORDER BY id");
System.out.println(rs.getString(1));`,
      options: ['Prints the first username', 'Prints null', 'Compilation error', 'SQLException because the cursor is not on a row yet'], answer: 3,
      explanation: 'Without next(), the cursor is still before the first row, so there is no current row to read. (H2 reports "No data is available"; MySQL reports "Before start of result set".)',
      whyWrong: ['next() must be called first.', 'Drivers throw instead of returning null.', 'It compiles; the problem is only visible at runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does rs.getObject("added", LocalDate.class) return for a DATE column?',
      options: ['A java.time.LocalDate', 'A java.util.Date', 'A String like "2024-01-15"', 'A long timestamp'], answer: 0,
      explanation: 'JDBC 4.2 lets getObject convert directly to java.time types such as LocalDate, LocalDateTime and OffsetDateTime.',
      whyWrong: ['', 'You asked for LocalDate.class, and that is what you get.', 'It is converted to the requested type, not text.', 'No epoch values are involved.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The statement was created with con.createStatement() (no arguments). What happens?',
      code: `ResultSet rs = st.executeQuery("SELECT username FROM users ORDER BY id");
rs.next();
rs.next();
rs.previous();
System.out.println(rs.getString(1));`,
      options: ['Prints the first username', 'SQLException: the ResultSet is forward-only', 'Prints the second username', 'Compilation error'], answer: 1,
      explanation: 'The default type is TYPE_FORWARD_ONLY, so previous() throws SQLException. Request TYPE_SCROLL_INSENSITIVE to move backwards.',
      whyWrong: ['That would need a scrollable ResultSet.', '', 'previous() never gets to run successfully.', 'previous() exists on the interface, so it compiles.'],
    },
    {
      difficulty: 'ADVANCED', question: 'How do you make MySQL Connector/J stream a huge result row by row instead of loading it all into memory?',
      options: ['Use TYPE_SCROLL_SENSITIVE', 'Call rs.setFetchDirection(FETCH_REVERSE)', 'Use a forward-only, read-only statement and setFetchSize(Integer.MIN_VALUE)', 'Call rs.close() after each row'], answer: 2,
      explanation: 'That combination switches Connector/J to streaming mode. Alternatively, useCursorFetch=true with a positive fetch size fetches in chunks.',
      whyWrong: ['Scrollable types need buffering, which is the opposite.', 'Fetch direction is only a hint about order.', '', 'Closing the ResultSet ends the reading.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which closing order is correct for JDBC resources?',
      options: ['Connection, Statement, ResultSet', 'Statement, Connection, ResultSet', 'Any order; it makes no difference', 'ResultSet, Statement, Connection'], answer: 3,
      explanation: 'Close in reverse order of creation. try-with-resources does this automatically when you declare Connection, then Statement, then ResultSet.',
      whyWrong: ['That is the opening order, not the closing order.', 'The ResultSet depends on the Statement, so close it first.', 'With pooled connections, leaked statements and cursors stay alive on the reused connection.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A generic CSV export must work for any SELECT. How does it find out the column names and count?',
      options: ['ResultSetMetaData from rs.getMetaData()', 'DatabaseMetaData.getTables()', 'Parsing the SQL string', 'Calling getString() until an exception occurs'], answer: 0,
      explanation: 'ResultSetMetaData gives getColumnCount(), getColumnLabel(i), getColumnTypeName(i) and more for the actual result.',
      whyWrong: ['', 'DatabaseMetaData describes the database schema, not this result.', 'Parsing SQL is fragile (SELECT *, expressions, aliases).', 'Using exceptions for flow control is wrong and slow.'],
    },
  ],
  keyDefinitions: [
    { term: 'ResultSet', meaning: 'Table of rows returned by a query, read through a cursor.' },
    { term: 'Cursor', meaning: 'Pointer to the current row; starts before the first row and moves with next().' },
    { term: 'wasNull()', meaning: 'Reports whether the last column read was SQL NULL; needed after primitive getters.' },
    { term: 'ResultSetMetaData', meaning: 'Describes the result\'s columns: count, labels, types.' },
    { term: 'TYPE_SCROLL_INSENSITIVE / CONCUR_UPDATABLE', meaning: 'Options for a ResultSet you can move around in and update.' },
    { term: 'Fetch size', meaning: 'Hint for how many rows the driver fetches from the server per round trip.' },
  ],
  importantNotes: [
    'Call next() before reading; while (rs.next()) for many rows, if (rs.next()) for one.',
    'Column indexes start at 1; labels are clearer.',
    'Primitive getters return 0/false for NULL: check wasNull() or use getObject(col, Integer.class).',
    'DECIMAL → getBigDecimal; DATE → getObject(col, LocalDate.class).',
    'Default forward-only, read-only is the most efficient; scroll/update only when really needed.',
    'Map rows to objects before closing; never return a live ResultSet from a DAO.',
  ],
  quickRevision: [
    'Cursor before row 1 → next() → getXxx(index or label) → next() false = done.',
    'NULL + getInt = 0 → wasNull() tells you.',
    'getMetaData(): getColumnCount, getColumnLabel, getColumnTypeName.',
    'Scrollable: last, previous, absolute(n); updatable: updateXxx + updateRow.',
    'MySQL big results: setFetchSize(Integer.MIN_VALUE) or useCursorFetch=true.',
    'Close: ResultSet → Statement → Connection.',
  ],
}
