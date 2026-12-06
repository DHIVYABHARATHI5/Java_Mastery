import type { Lesson } from '../types'

export const callableStatement: Lesson = {
  slug: 'm9-callablestatement',
  readMinutes: 22,
  kidExplanation:
    'Imagine a pizza shop with a "Family Special" button. You do not tell the cook every step (make dough, add sauce, add cheese, bake 12 minutes). You just press "Family Special, size large" and the cook already knows the recipe, because it is written on the kitchen wall. A stored procedure is a recipe saved inside the database kitchen. A CallableStatement is how your Java program presses that button and tells the kitchen which size you want. Sometimes the kitchen also writes something back on your slip, like "ready in 20 minutes".',
  simplerExplanation:
    'Think of a calculator\'s memory button. Someone already saved a formula in it. You type a number, press the button, and the answer appears. You never see the formula. A CallableStatement types your number in (IN parameter), presses the button ({call ...}) and reads the answer back (OUT parameter). Another example: dropping a letter at the post office counter. You hand over the letter and address (inputs), the post office does all the internal work, and hands you a receipt with a tracking number (output).',
  definition:
    'java.sql.CallableStatement is a sub-interface of PreparedStatement used to call stored procedures and stored functions that live in the database. You create it with con.prepareCall("{call proc(?, ?)}") or, for a function, con.prepareCall("{? = call func(?)}"). IN parameters are set with setXxx; OUT parameters must be registered with registerOutParameter(index, Types.X) before executing and are read afterwards with getXxx(index); INOUT parameters are both set and registered. A procedure can also return one or more ResultSets.',
  why: [
    'Many enterprise databases (banking, telecom, ERP) already contain business logic in stored procedures, and Java code has to call it.',
    'A procedure that loops over many rows inside the database avoids sending all those rows over the network.',
    'Database teams can grant EXECUTE on a procedure without granting direct table access, a common security pattern.',
    'The {call ...} escape syntax is portable: the driver translates it to the database\'s native CALL syntax.',
    'Interviewers like to ask about IN/OUT/INOUT parameters and registerOutParameter, and about whether stored procedures still make sense in microservices.',
  ],
  realWorld: {
    title: 'An ATM',
    text: 'At an ATM you never touch the bank\'s ledgers. You choose "Withdraw", enter the amount (IN), and the machine runs the bank\'s own fixed procedure: check balance, lock the account, debit, log the transaction. It hands back cash and a slip showing your new balance (OUT). The bank keeps the rules in one place for every ATM and branch. Stored procedures do the same for databases: many applications call the same procedure, and the rules live next to the data.',
  },
  internal: [
    'prepareCall("{call proc(?, ?)}") parses the JDBC escape syntax. The driver rewrites it to the native form (CALL proc(?, ?) on MySQL) and prepares it.',
    'For each IN parameter you call setXxx(index, value), exactly as with PreparedStatement.',
    'For each OUT parameter you call registerOutParameter(index, Types.DECIMAL) (or another java.sql.Types / JDBCType value) before executing, so the driver knows a value will come back and what type to convert it to.',
    'execute() runs the procedure. The boolean result tells you whether the first result is a ResultSet. Procedures may return several ResultSets; walk them with getResultSet() and getMoreResults().',
    'After execution, getXxx(index) on the CallableStatement reads the OUT and INOUT values. With MySQL, read all returned ResultSets first; OUT values are available after them.',
    'For a function, "{? = call func(?)}" makes the return value parameter 1. You register it as an OUT parameter, and the function\'s inputs start at index 2.',
    'H2 (used in the runnable example) does not have MySQL-style CREATE PROCEDURE ... BEGIN ... END. Instead, CREATE ALIAS maps a SQL name to a public static Java method, which can then be called through {call ...} or {? = call ...}. H2 supports the return value of such a call, but not true OUT/INOUT parameters, so those are shown in MySQL syntax only.',
  ],
  syntax: {
    code: `-- MySQL: create a procedure (in the mysql CLI / Workbench)
DELIMITER //
CREATE PROCEDURE place_order(
    IN    p_product_id INT,
    IN    p_qty        INT,
    OUT   p_order_id   BIGINT,
    INOUT p_wallet     DECIMAL(10,2))
BEGIN
    DECLARE v_price DECIMAL(10,2);
    SELECT price INTO v_price FROM products WHERE id = p_product_id;
    INSERT INTO orders (product_id, qty, total) VALUES (p_product_id, p_qty, v_price * p_qty);
    SET p_order_id = LAST_INSERT_ID();
    SET p_wallet   = p_wallet - v_price * p_qty;
END //
DELIMITER ;

-- MySQL: a stored function
CREATE FUNCTION gst(amount DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC
RETURN ROUND(amount * 0.18, 2);

// Java: calling them with MySQL Connector/J
try (Connection con = DriverManager.getConnection(
         "jdbc:mysql://localhost:3306/shop", "app_user", "secret");
     CallableStatement cs = con.prepareCall("{call place_order(?, ?, ?, ?)}")) {
    cs.setInt(1, 7);                                // IN
    cs.setInt(2, 2);                                // IN
    cs.registerOutParameter(3, Types.BIGINT);       // OUT
    cs.setBigDecimal(4, new BigDecimal("5000.00")); // INOUT: set ...
    cs.registerOutParameter(4, Types.DECIMAL);      //        ... and register
    cs.execute();
    long orderId = cs.getLong(3);
    BigDecimal walletLeft = cs.getBigDecimal(4);
}

try (CallableStatement f = con.prepareCall("{? = call gst(?)}")) {
    f.registerOutParameter(1, Types.DECIMAL);       // return value = index 1
    f.setBigDecimal(2, new BigDecimal("1000.00"));  // first input = index 2
    f.execute();
    BigDecimal tax = f.getBigDecimal(1);
}`,
    note: 'DELIMITER is a mysql client command, not SQL: it lets the ; inside BEGIN ... END stay part of the procedure. When you send CREATE PROCEDURE through JDBC you send the statement on its own, without DELIMITER lines. This MySQL code is illustrative; the runnable example below uses H2.',
  },
  example: {
    title: 'Calling a stored function and a result-set procedure (H2 CREATE ALIAS)',
    code: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.*;

public class Main {
    // These two static methods play the role of stored routines inside H2.
    public static BigDecimal gst(BigDecimal amount) {
        return amount.multiply(new BigDecimal("0.18")).setScale(2, RoundingMode.HALF_UP);
    }

    public static ResultSet productsUnder(Connection con, BigDecimal max) throws SQLException {
        PreparedStatement ps = con.prepareStatement(
            "SELECT name, price FROM products WHERE price <= ? ORDER BY price");
        ps.setBigDecimal(1, max);
        return ps.executeQuery();
    }

    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";
        try (Connection con = DriverManager.getConnection(url, "app_user", "secret")) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE products (name VARCHAR(30), price DECIMAL(10,2))");
                st.execute("INSERT INTO products VALUES ('Pen', 10.00), "
                         + "('Book', 250.00), ('Bag', 900.00)");
                st.execute("CREATE ALIAS GST FOR \\"Main.gst\\"");
                st.execute("CREATE ALIAS PRODUCTS_UNDER FOR \\"Main.productsUnder\\"");
            }

            // 1. Function call: the return value comes back through parameter 1
            try (CallableStatement cs = con.prepareCall("{? = call GST(?)}")) {
                cs.registerOutParameter(1, Types.DECIMAL);
                cs.setBigDecimal(2, new BigDecimal("1000.00"));
                cs.execute();
                System.out.println("GST on 1000.00 = " + cs.getBigDecimal(1));
            }

            // 2. Procedure call that returns a result set
            try (CallableStatement cs = con.prepareCall("{call PRODUCTS_UNDER(?)}")) {
                cs.setBigDecimal(1, new BigDecimal("300"));
                try (ResultSet rs = cs.executeQuery()) {
                    while (rs.next()) {
                        System.out.println(rs.getString("name") + " costs " + rs.getBigDecimal("price"));
                    }
                }
            }

            // 3. A stored function can also be used inside plain SQL
            try (Statement st = con.createStatement();
                 ResultSet rs = st.executeQuery(
                     "SELECT name, GST(price) AS tax FROM products ORDER BY price")) {
                while (rs.next()) {
                    System.out.println("Tax on " + rs.getString(1) + ": " + rs.getBigDecimal("tax"));
                }
            }
        }
    }
}`,
    output: `GST on 1000.00 = 180.00
Pen costs 10.00
Book costs 250.00
Tax on Pen: 1.80
Tax on Book: 45.00
Tax on Bag: 162.00`,
    lineByLine: [
      { lines: '6-9', text: 'A public static method that acts as a stored function: it takes an amount and returns 18% GST rounded to 2 decimals. In MySQL this would be CREATE FUNCTION gst(...) written in SQL (see the syntax section).' },
      { lines: '11-16', text: 'A method that returns a ResultSet acts as a procedure returning rows. H2 passes the current Connection automatically when the first parameter is a Connection, so callers only supply max.' },
      { lines: '19', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL.' },
      { lines: '22-24', text: 'Fixed DDL and seed data through a plain Statement.' },
      { lines: '25-26', text: 'H2-specific: CREATE ALIAS registers a Java static method under an SQL name. This replaces MySQL\'s CREATE PROCEDURE/CREATE FUNCTION, which H2 does not support. The \\" are escaped double quotes around the class.method name.' },
      { lines: '30', text: 'prepareCall with the function escape syntax {? = call GST(?)}. The first ? is the return value; the second is the input.' },
      { lines: '31', text: 'registerOutParameter(1, Types.DECIMAL) must happen before execute(), telling the driver to expect a DECIMAL back in slot 1. H2 2.4 supports this for the return value of {? = call ...}; it does not support separate OUT/INOUT parameters, which MySQL does.' },
      { lines: '32', text: 'The input is index 2 because index 1 is taken by the return value.' },
      { lines: '33-34', text: 'execute() runs the call; getBigDecimal(1) reads the returned value: 180.00.' },
      { lines: '38-45', text: 'A procedure that returns rows. Bind the IN parameter, then executeQuery() gives the ResultSet produced by the routine. For procedures that return several result sets, use execute() and getMoreResults() instead.' },
      { lines: '49-54', text: 'Stored functions (unlike procedures) can be used inside ordinary SQL expressions, here GST(price) for every product.' },
    ],
  },
  execution: [
    'The connection opens an in-memory H2 database in MySQL mode.',
    'The products table is created with three rows; GST and PRODUCTS_UNDER are registered as aliases for the two static Java methods.',
    'prepareCall("{? = call GST(?)}"): slot 1 is registered as a DECIMAL OUT value and slot 2 is set to 1000.00.',
    'execute() calls Main.gst(1000.00) inside the database; the return value 180.00 is placed in slot 1 and printed.',
    'prepareCall("{call PRODUCTS_UNDER(?)}") with 300: H2 calls productsUnder(connection, 300), which returns Pen and Book ordered by price.',
    'executeQuery() hands that ResultSet to the caller, which prints both rows.',
    'A normal SELECT uses GST(price) per row and prints 1.80, 45.00 and 162.00.',
    'try-with-resources closes every ResultSet, statement and finally the connection.',
  ],
  diagram: {
    title: 'IN, OUT and INOUT through a CallableStatement',
    ascii: `  Java                                 JDBC driver            Database
 ┌────────────────────────────────┐ prepareCall ┌─────────────┐  CALL   ┌─────────────┐
 │ {call place_order(?, ?, ?, ?)} │ ──────────▶ │ escape      │ ──────▶ │ stored proc │
 │ setInt(1, 7)            IN   ──┼── value ──▶ │ syntax  ──▶ │         │ BEGIN       │
 │ setInt(2, 2)            IN   ──┼── value ──▶ │ native CALL │         │   ...logic  │
 │ registerOut(3)          OUT  ◀─┼── order id ─│             │ ◀────── │ END         │
 │ set + registerOut(4)    INOUT ◀┼▶ wallet ────│             │         │             │
 └────────────────────────────────┘             └─────────────┘         └─────────────┘

  Function:  {? = call gst(?)}
              │          └── index 2: input
              └── index 1: return value (registerOutParameter)

  H2 (this lesson's runnable demo):  CREATE ALIAS GST FOR "Main.gst"
  SQL name ──▶ public static Java method   (return value yes, OUT/INOUT params no)`,
  },
  mistakes: [
    { mistake: 'Reading an OUT parameter without calling registerOutParameter first.', fix: 'Register every OUT and INOUT parameter with its SQL type before execute(); otherwise the driver throws SQLException.' },
    { mistake: 'Numbering the input as 1 in "{? = call f(?)}".', fix: 'The return value is parameter 1, so the first input is 2.' },
    { mistake: 'Sending DELIMITER // through JDBC.', fix: 'DELIMITER is a mysql command-line client feature. Through JDBC, send the CREATE PROCEDURE statement on its own (usually from a migration script run by Flyway/Liquibase).' },
    { mistake: 'Setting an INOUT parameter but forgetting to register it (or the opposite).', fix: 'INOUT needs both setXxx(i, value) and registerOutParameter(i, type).' },
    { mistake: 'Reading OUT values before consuming the result sets the procedure returned (MySQL).', fix: 'Process all ResultSets (getResultSet/getMoreResults) first, then read the OUT parameters.' },
    { mistake: 'Building the call string with user input: prepareCall("{call " + procName + "(?)}").', fix: 'Bind values with ?, and pick procedure names from a fixed set if they must vary.' },
  ],
  realTimeUsage: [
    'Spring JDBC\'s SimpleJdbcCall wraps CallableStatement: new SimpleJdbcCall(dataSource).withProcedureName("place_order").execute(params) returns the OUT parameters as a Map, reading parameter metadata from the database.',
    'Spring Data JPA supports @Procedure on repository methods (and entities can declare @NamedStoredProcedureQuery); JPA 2.1 added EntityManager.createStoredProcedureQuery for the same purpose.',
    'Banks, insurers and telecom billing systems often have large Oracle PL/SQL or SQL Server T-SQL procedure layers that newer Java services must call rather than rewrite.',
    'Batch and reporting jobs run heavy set-based work (month-end aggregation, archiving) as procedures so millions of rows never leave the database.',
    'Many modern microservice teams avoid new stored procedures and keep business logic in Java, where it is version-controlled, unit-tested and database-independent; procedures are kept for performance-critical or legacy cases.',
  ],
  interview: [
    {
      q: 'What is CallableStatement and how do you use IN, OUT and INOUT parameters?',
      a: 'CallableStatement extends PreparedStatement and calls stored procedures/functions with the JDBC escape syntax {call proc(?, ?)} or {? = call func(?)}. IN parameters are set with setXxx. OUT parameters are registered with registerOutParameter(index, Types.X) before execute() and read with getXxx(index) afterwards. INOUT parameters are set and registered. For functions, the return value is parameter 1, registered as OUT. A procedure can also return ResultSets, read with getResultSet()/getMoreResults().',
      followUps: ['Why must you register OUT parameters before executing?', 'Can you use named parameters with CallableStatement? (Yes: setXxx(String name, ...) and registerOutParameter(String name, ...), if the driver supports it.)'],
    },
    {
      q: 'What are the pros and cons of stored procedures in a modern Java application?',
      a: 'Pros: logic runs next to the data, so set-based work avoids network transfer; one shared implementation for many applications; fine-grained security via EXECUTE grants; sometimes a mandated part of legacy systems. Cons: business logic split between Java and SQL; harder to unit test, debug, code-review and version; vendor lock-in (PL/SQL, T-SQL and MySQL syntax all differ); scaling the database is harder and more expensive than scaling application servers; ORMs and caches cannot see what the procedure changed. A common modern view: keep business rules in Java and use procedures selectively for heavy data processing or when the database is shared and owned by a DBA team.',
      followUps: ['How would you test a stored procedure?', 'How do you version stored procedures? (migration tools like Flyway with repeatable R__ scripts)'],
    },
    {
      q: 'How do you call a stored procedure in Spring Boot?',
      a: 'Options: (1) JdbcTemplate.call with a CallableStatementCreator, the lowest level; (2) SimpleJdbcCall, which reads parameter metadata and returns OUT values in a Map, e.g. new SimpleJdbcCall(jdbcTemplate).withProcedureName("place_order").execute(Map.of("p_product_id", 7, "p_qty", 2)); (3) with Spring Data JPA, annotate a repository method with @Procedure(procedureName = "place_order") or use @NamedStoredProcedureQuery on an entity; (4) EntityManager.createStoredProcedureQuery in plain JPA. All of them end up using a JDBC CallableStatement.',
      followUps: ['How do you map a procedure\'s result set to objects with SimpleJdbcCall? (returningResultSet with a RowMapper)', 'How does a transaction around a procedure call work in Spring?'],
    },
    {
      q: 'What is the difference between a stored procedure and a stored function?',
      a: 'A function returns a single value (MySQL: RETURNS type) and can be used inside SQL expressions such as SELECT gst(price) FROM products; MySQL functions cannot return result sets and are restricted in what they can do. A procedure is invoked with CALL, has IN/OUT/INOUT parameters, can return zero or more result sets, and can run transaction-control statements. In JDBC: {? = call func(?)} for a function, {call proc(?, ?)} for a procedure.',
      followUps: ['Why does MySQL require DETERMINISTIC (or similar) when binary logging is on?', 'Can a function modify data?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JDBC interface is designed for calling stored procedures?',
      options: ['Statement', 'PreparedStatement', 'CallableStatement', 'ResultSet'], answer: 2,
      explanation: 'CallableStatement extends PreparedStatement and adds OUT parameter support for procedures and functions.',
      whyWrong: ['Statement cannot register OUT parameters.', 'PreparedStatement has no registerOutParameter.', '', 'ResultSet holds rows; it does not run anything.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you create a CallableStatement for procedure update_stock with two parameters?',
      options: ['con.prepareCall("{call update_stock(?, ?)}")', 'con.createStatement("CALL update_stock")', 'new CallableStatement("update_stock")', 'con.prepareStatement("{proc update_stock}")'], answer: 0,
      explanation: 'prepareCall takes the JDBC escape syntax {call name(?, ...)}, which the driver translates to the native CALL.',
      whyWrong: ['', 'createStatement takes no SQL and returns a plain Statement.', 'CallableStatement is an interface.', 'That is not valid escape syntax, and prepareStatement returns a PreparedStatement.'],
    },
    {
      difficulty: 'BASIC', question: 'What must you call before execute() to read an OUT parameter afterwards?',
      options: ['setNull()', 'registerOutParameter()', 'getResultSet()', 'addBatch()'], answer: 1,
      explanation: 'registerOutParameter(index, sqlType) tells the driver a value will come back in that slot and its type.',
      whyWrong: ['setNull binds a NULL input value.', '', 'getResultSet reads returned rows, not OUT parameters.', 'addBatch queues parameter sets.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In "{? = call gst(?)}", which index is the function\'s input?',
      options: ['1', '2', '0', 'Both are 1'], answer: 1,
      explanation: 'The return value takes index 1, so the first input is index 2.',
      whyWrong: ['Index 1 is the return value.', '', 'JDBC indexes start at 1.', 'Each ? has its own index.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A MySQL procedure has an INOUT parameter at index 3. What does the Java code need?',
      options: ['Only setXxx(3, value)', 'Only registerOutParameter(3, type)', 'Nothing; INOUT is handled automatically', 'Both setXxx(3, value) and registerOutParameter(3, type)'], answer: 3,
      explanation: 'INOUT carries a value in and a value out, so you bind the input and register the output.',
      whyWrong: ['Without registering, you cannot read the changed value.', 'Without setting, the procedure gets no input value.', 'The driver needs both pieces of information.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why do MySQL scripts wrap CREATE PROCEDURE in DELIMITER // ... DELIMITER ; ?',
      options: ['So the ; inside BEGIN ... END does not end the CREATE statement in the mysql client', 'Because JDBC requires it', 'To make the procedure run faster', 'To mark the procedure as deterministic'], answer: 0,
      explanation: 'DELIMITER is a client command that changes the statement terminator temporarily. Through JDBC you send the CREATE PROCEDURE statement without it.',
      whyWrong: ['', 'JDBC does not understand DELIMITER; sending it fails.', 'It has no effect on performance.', 'That is the DETERMINISTIC characteristic.'],
    },
    {
      difficulty: 'ADVANCED', question: 'GST is an alias for a method returning amount * 0.18 rounded to 2 decimals (HALF_UP). What is printed?',
      code: `try (CallableStatement cs = con.prepareCall("{? = call GST(?)}")) {
    cs.registerOutParameter(1, Types.DECIMAL);
    cs.setBigDecimal(2, new BigDecimal("500"));
    cs.execute();
    System.out.println(cs.getBigDecimal(1));
}`,
      options: ['90.0', '90.00', '500.00', 'SQLException: OUT parameters are not supported'], answer: 1,
      explanation: '500 × 0.18 = 90.00 with scale 2. The function\'s return value is delivered through parameter 1 (verified with H2 2.4).',
      whyWrong: ['setScale(2) keeps two decimal places.', '', 'Index 1 is the result, not the input.', 'Registering the return value of {? = call ...} works.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A procedure returns two result sets. How do you read both?',
      options: ['Call executeQuery() twice', 'Use two CallableStatements', 'execute(), then getResultSet(), then getMoreResults() and getResultSet() again', 'It is impossible in JDBC'], answer: 2,
      explanation: 'execute() handles multiple results; getMoreResults() moves to the next one and returns true if it is a ResultSet.',
      whyWrong: ['That would call the procedure twice.', 'That also runs it twice.', '', 'JDBC supports multiple results with getMoreResults.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is a real drawback of putting business logic in stored procedures?',
      options: ['Procedures cannot accept parameters', 'JDBC cannot call them', 'They always run slower than Java code', 'Logic is harder to unit test and version and ties you to one database vendor'], answer: 3,
      explanation: 'Testing, code review, versioning and portability are the usual concerns; performance can actually be better for set-based work.',
      whyWrong: ['They support IN/OUT/INOUT parameters.', 'CallableStatement exists for this.', 'For heavy set-based work they are often faster.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring, which is a higher-level way to call a stored procedure than raw CallableStatement?',
      options: ['@Transactional', 'RestTemplate', 'SimpleJdbcCall, or @Procedure in Spring Data JPA', '@Cacheable'], answer: 2,
      explanation: 'SimpleJdbcCall reads parameter metadata and returns OUT values as a Map; @Procedure maps a repository method to a procedure.',
      whyWrong: ['@Transactional manages transactions; it does not call procedures.', 'RestTemplate is an HTTP client.', '', '@Cacheable caches method results.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stored procedure', meaning: 'Named SQL routine stored in the database, invoked with CALL; can have IN/OUT/INOUT parameters and return result sets.' },
    { term: 'Stored function', meaning: 'Routine returning one value; usable inside SQL expressions.' },
    { term: 'CallableStatement', meaning: 'JDBC interface (extends PreparedStatement) for calling procedures and functions.' },
    { term: 'registerOutParameter', meaning: 'Declares an OUT/INOUT slot and its SQL type before execution.' },
    { term: 'JDBC escape syntax', meaning: '{call proc(?)} / {? = call func(?)}, translated by the driver to native syntax.' },
    { term: 'H2 CREATE ALIAS', meaning: 'H2 feature mapping an SQL name to a public static Java method; stands in for procedures in this lesson.' },
  ],
  importantNotes: [
    'prepareCall, not prepareStatement, for procedures.',
    'Register OUT/INOUT parameters before execute(); read them after.',
    'In {? = call f(?)}, the return value is index 1 and inputs start at 2.',
    'DELIMITER is for the mysql client only, never sent through JDBC.',
    'H2 has no MySQL-style CREATE PROCEDURE; CREATE ALIAS calls Java static methods and supports return values but not OUT/INOUT parameters.',
    'Stored procedures are a design choice: good for heavy data work and legacy systems, costly for testability and portability.',
  ],
  quickRevision: [
    'prepareCall("{call p(?, ?)}") → setXxx for IN → registerOutParameter for OUT → execute() → getXxx.',
    'INOUT = set + register.',
    'Multiple result sets: execute() + getResultSet() + getMoreResults().',
    'Spring: SimpleJdbcCall; Spring Data JPA: @Procedure.',
  ],
}
