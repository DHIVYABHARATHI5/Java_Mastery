import type { Lesson } from '../types'

export const transactionManagement: Lesson = {
  slug: 'm9-transaction-management',
  readMinutes: 24,
  kidExplanation:
    'You want to swap your pencil for your friend\'s eraser. The swap only makes sense if BOTH things happen: you give the pencil AND you get the eraser. If you hand over the pencil and your friend runs away, that is not a swap, that is a loss! A transaction is a promise from the database: "either every step happens, or none of them do." And while you are in the middle of swapping, other kids watching should not see a half-finished swap.',
  simplerExplanation:
    'Think of an online shopping checkout: take money from your card, reduce the stock, create the order. If the stock step fails, you want your money back automatically. A transaction groups those steps into one "all or nothing" package. Another example: a railway ticket booking. Seat blocked + payment done = ticket. If payment fails, the seat is released as if you never touched it.',
  definition:
    'A transaction is a group of SQL statements that the database treats as one single unit of work: either all of them are made permanent (commit) or all of them are undone (rollback). Transactions guarantee the ACID properties: Atomicity, Consistency, Isolation and Durability. In JDBC you control them through the Connection: setAutoCommit(false), commit(), rollback() and setTransactionIsolation(level).',
  why: [
    'Business operations usually need several statements: a money transfer is a debit AND a credit. Without a transaction, a crash between them loses money.',
    'By default every JDBC statement commits on its own (auto-commit), so you must turn auto-commit off to group statements.',
    'Many users hit the same rows at the same time. Isolation levels decide what one transaction can see of another\'s unfinished work.',
    'Picking the right isolation level is a trade-off between correctness (fewer anomalies) and speed (less locking).',
    'In Spring Boot you rarely call commit() yourself: @Transactional does it, and interviewers love asking how it works and when it does NOT roll back.',
  ],
  realWorld: {
    title: 'A UPI / bank transfer',
    text: 'You send 300 rupees to a friend. The bank must debit your account and credit your friend\'s account. If the server crashes after the debit, the money must come back (atomicity). The total money in the bank must stay the same (consistency). Your friend\'s balance screen must not show the credit before it is final (isolation). And once the app says "Success", a power cut cannot undo it (durability).',
  },
  internal: [
    'Atomicity: the database records every change in an undo log. On rollback (or a crash before commit) it uses the log to put the old values back.',
    'Consistency: constraints (PRIMARY KEY, FOREIGN KEY, CHECK, NOT NULL) plus your business rules hold before and after every transaction. A transaction that would break them is rejected.',
    'Isolation: the database uses locks and/or multi-version snapshots (MVCC, used by MySQL InnoDB) so concurrent transactions do not see each other\'s half-done work, to the degree the isolation level promises.',
    'Durability: on commit, InnoDB writes the change to its redo log on disk before saying "OK", so a crash after commit can be recovered.',
    'Auto-commit: a new JDBC Connection starts with autoCommit = true, meaning each statement is its own transaction. setAutoCommit(false) makes the connection keep a transaction open until you call commit() or rollback().',
    'setTransactionIsolation(level) changes the isolation level for that connection. Call it before the transaction starts; changing it in the middle of a transaction is driver-dependent.',
    'Spring\'s @Transactional: Spring wraps your bean in a proxy. When a @Transactional method is called through the proxy, it borrows a connection, sets autoCommit(false), binds the connection to the current thread, calls your method, and then commits, or rolls back if a RuntimeException or Error escapes.',
  ],
  syntax: {
    code: `// ---- Plain JDBC transaction (MySQL) ----
try (Connection con = DriverManager.getConnection(
        "jdbc:mysql://localhost:3306/bank", "app_user", "secret")) {
    con.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
    con.setAutoCommit(false);              // BEGIN
    try {
        debit(con, "Asha", 300);
        credit(con, "Ravi", 300);
        con.commit();                      // COMMIT: both or...
    } catch (SQLException e) {
        con.rollback();                    // ROLLBACK: ...neither
        throw e;
    }
}

-- The same in MySQL SQL
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
START TRANSACTION;
UPDATE account SET balance = balance - 300 WHERE owner = 'Asha';
UPDATE account SET balance = balance + 300 WHERE owner = 'Ravi';
COMMIT;
SELECT @@transaction_isolation;           -- REPEATABLE-READ by default in InnoDB

// ---- Spring (illustrative) ----
@Service
public class TransferService {
    private final AccountRepository accounts;
    private final AuditService audit;

    public TransferService(AccountRepository accounts, AuditService audit) {
        this.accounts = accounts; this.audit = audit;
    }

    @Transactional                                   // propagation = REQUIRED
    public void transfer(String from, String to, BigDecimal amount) {
        accounts.debit(from, amount);
        accounts.credit(to, amount);                 // RuntimeException here → both undone
        audit.record(from, to, amount);
    }
}

@Service
class AuditService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)   // own, separate transaction
    public void record(String from, String to, BigDecimal amount) { /* insert audit row */ }
}

@Transactional(isolation = Isolation.SERIALIZABLE, rollbackFor = Exception.class, readOnly = false)`,
    note: 'Isolation constants: TRANSACTION_READ_UNCOMMITTED, TRANSACTION_READ_COMMITTED, TRANSACTION_REPEATABLE_READ, TRANSACTION_SERIALIZABLE. The exact try/catch/finally rollback pattern and savepoints are covered in the Commit and Rollback lesson.',
  },
  example: {
    title: 'A transfer as one unit, seen from a second connection at two isolation levels',
    code: `import java.sql.*;

public class Main {
    static final String URL = "jdbc:h2:mem:bank;MODE=MySQL;DB_CLOSE_DELAY=-1";

    static int balance(Connection con, String owner) throws SQLException {
        try (PreparedStatement ps = con.prepareStatement("SELECT balance FROM account WHERE owner = ?")) {
            ps.setString(1, owner);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        }
    }

    static void move(Connection con, String owner, int delta) throws SQLException {
        try (PreparedStatement ps = con.prepareStatement(
                "UPDATE account SET balance = balance + ? WHERE owner = ?")) {
            ps.setInt(1, delta);
            ps.setString(2, owner);
            ps.executeUpdate();
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection setup = DriverManager.getConnection(URL); Statement st = setup.createStatement()) {
            st.execute("CREATE TABLE account (owner VARCHAR(20) PRIMARY KEY, balance INT)");
            st.execute("INSERT INTO account VALUES ('Asha', 1000), ('Ravi', 500)");
        }

        try (Connection tx = DriverManager.getConnection(URL);
             Connection reader = DriverManager.getConnection(URL)) {
            System.out.println("Default auto-commit: " + tx.getAutoCommit());
            tx.setAutoCommit(false);
            tx.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
            System.out.println("Isolation is READ COMMITTED? "
                + (tx.getTransactionIsolation() == Connection.TRANSACTION_READ_COMMITTED));

            move(tx, "Asha", -300);
            System.out.println("Inside tx, Asha = " + balance(tx, "Asha"));

            reader.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
            System.out.println("Reader (READ COMMITTED) sees Asha = " + balance(reader, "Asha"));
            reader.setTransactionIsolation(Connection.TRANSACTION_READ_UNCOMMITTED);
            System.out.println("Reader (READ UNCOMMITTED) sees Asha = " + balance(reader, "Asha") + "  <- dirty read");

            move(tx, "Ravi", +300);
            tx.commit();
            System.out.println("Committed transfer of 300");

            reader.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
            System.out.println("After commit: Asha = " + balance(reader, "Asha")
                + ", Ravi = " + balance(reader, "Ravi"));
            System.out.println("Total money = " + (balance(reader, "Asha") + balance(reader, "Ravi")));
        }
    }
}`,
    output: `Default auto-commit: true
Isolation is READ COMMITTED? true
Inside tx, Asha = 700
Reader (READ COMMITTED) sees Asha = 1000
Reader (READ UNCOMMITTED) sees Asha = 700  <- dirty read
Committed transfer of 300
After commit: Asha = 700, Ravi = 800
Total money = 1500`,
    lineByLine: [
      { lines: '4', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL. (The database here is named bank.) DB_CLOSE_DELAY=-1 keeps the in-memory database alive so two connections can share it.' },
      { lines: '6-14', text: 'Helper that reads one balance using the given connection. Which connection you pass decides what you are allowed to see.' },
      { lines: '16-23', text: 'Helper that adds delta (negative for a debit) to one account with a PreparedStatement.' },
      { lines: '26-29', text: 'Setup in auto-commit mode: each statement commits immediately. Asha has 1000, Ravi has 500, total 1500.' },
      { lines: '31-32', text: 'Two separate connections = two separate database sessions: tx performs the transfer, reader plays "another user" looking at the data.' },
      { lines: '33', text: 'A fresh connection is in auto-commit mode, so this prints true.' },
      { lines: '34', text: 'Turns auto-commit off: from now on tx keeps one transaction open until commit() or rollback().' },
      { lines: '35-37', text: 'Sets and reads back the isolation level for tx. MySQL InnoDB\'s default would be REPEATABLE READ; here we choose READ COMMITTED explicitly.' },
      { lines: '39-40', text: 'Debit step. Inside its own transaction, tx already sees its change: 700.' },
      { lines: '42-43', text: 'reader at READ COMMITTED only sees committed data, so it still sees 1000. No dirty read.' },
      { lines: '44-45', text: 'reader at READ UNCOMMITTED is allowed to see tx\'s unfinished change: 700. That is a dirty read. If tx rolled back now, reader would have acted on money that never moved.' },
      { lines: '47-49', text: 'Credit step, then commit(): both updates become permanent and visible together.' },
      { lines: '51-54', text: 'After the commit every reader sees 700 and 800, and the total is still 1500 (consistency).' },
    ],
  },
  execution: [
    'Setup creates the account table and commits two rows (auto-commit is on for the setup connection).',
    'Two connections open. tx reports auto-commit true, then turns it off and selects READ COMMITTED.',
    'tx debits Asha by 300. The change exists only inside tx\'s open transaction.',
    'reader (READ COMMITTED) asks for Asha → 1000, because the debit is not committed.',
    'reader switches to READ UNCOMMITTED and asks again → 700. It is reading uncommitted (dirty) data.',
    'tx credits Ravi and commits. Both changes become durable at the same moment.',
    'reader (back to READ COMMITTED) sees Asha 700 and Ravi 800; the total 1500 is unchanged.',
    'try-with-resources closes both connections.',
  ],
  diagram: {
    title: 'Transaction timeline and isolation levels',
    ascii: ` time ─────────────────────────────────────────────────────────▶
 tx     │ autoCommit=false │ UPDATE Asha -300 │ UPDATE Ravi +300 │ COMMIT │
        └──────────────── one transaction (all or nothing) ──────────────┘
 reader              READ COMMITTED  → sees 1000        after COMMIT → 700
                     READ UNCOMMITTED→ sees 700 (dirty)

 ┌──────────────────┬────────────┬─────────────────────┬─────────┐
 │ Isolation level  │ Dirty read │ Non-repeatable read │ Phantom │
 ├──────────────────┼────────────┼─────────────────────┼─────────┤
 │ READ UNCOMMITTED │  possible  │      possible       │ possible│
 │ READ COMMITTED   │  prevented │      possible       │ possible│
 │ REPEATABLE READ  │  prevented │      prevented      │possible*│
 │ SERIALIZABLE     │  prevented │      prevented      │prevented│
 └──────────────────┴────────────┴─────────────────────┴─────────┘
  * SQL-standard view. MySQL InnoDB (default REPEATABLE READ) avoids most
    phantoms using consistent snapshots and next-key (gap) locks.
  higher level → fewer anomalies → more locking/waiting → less throughput`,
  },
  mistakes: [
    { mistake: 'Running a debit and a credit with auto-commit still on.', fix: 'Each statement commits separately, so a failure in between leaves money missing. Call setAutoCommit(false) before the first statement and commit() after the last.' },
    { mistake: 'Assuming @Transactional rolls back on every exception.', fix: 'By default Spring rolls back only for RuntimeException and Error. For checked exceptions use @Transactional(rollbackFor = Exception.class).' },
    { mistake: 'Calling a @Transactional method from another method in the same class (this.save()).', fix: 'The call bypasses the Spring proxy, so no transaction starts. Move the method to another bean, or put @Transactional on the outer public method.' },
    { mistake: 'Putting @Transactional on private methods.', fix: 'Proxy-based Spring AOP only intercepts calls coming through the proxy, so put it on public methods (Spring 6 also supports protected/package-private for class-based proxies, but public is the safe rule).' },
    { mistake: 'Using SERIALIZABLE "to be safe" everywhere.', fix: 'It adds locking and can cause timeouts and deadlocks under load. Use the database default and add explicit locking (SELECT ... FOR UPDATE) or optimistic locking (@Version) where needed.' },
    { mistake: 'Keeping a transaction open while calling a slow external API or waiting for user input.', fix: 'Locks and the pooled connection are held the whole time. Keep transactions short: do remote calls before or after the transaction.' },
  ],
  realTimeUsage: [
    'Spring\'s @Transactional is the standard way to define transaction boundaries in Spring Boot services; DataSourceTransactionManager (JDBC) or JpaTransactionManager (JPA) does the setAutoCommit/commit/rollback calls underneath.',
    'Spring Data JPA repository methods are transactional by default (read-only for finder methods), so a single repository.save() runs in its own transaction when no outer one exists.',
    'Propagation.REQUIRES_NEW is commonly used for audit or error logging that must be saved even if the main business transaction rolls back.',
    'Banking and payment systems combine transactions with row locks (SELECT ... FOR UPDATE) or optimistic locking (JPA @Version) to stop double spending under concurrency.',
    'MySQL InnoDB defaults to REPEATABLE READ; many teams run at READ COMMITTED (via transaction-isolation in my.cnf or Spring\'s isolation attribute) to reduce gap locking, which is a deliberate trade-off.',
  ],
  interview: [
    {
      q: 'Explain ACID with an example.',
      a: 'Take a transfer of 300 from Asha to Ravi. Atomicity: the debit and credit both happen or neither does. Consistency: the total money and all constraints (no negative balance) are valid before and after. Isolation: other users do not see the half-done transfer, to the degree the isolation level promises. Durability: once committed, the transfer survives a crash because the database has written it to its log on disk.',
      followUps: ['Which component of the database provides durability?', 'Is consistency the database\'s job or the application\'s?'],
    },
    {
      q: 'What are dirty reads, non-repeatable reads and phantom reads? Which isolation levels prevent them?',
      a: 'A dirty read is reading another transaction\'s uncommitted change. A non-repeatable read is reading the same row twice in one transaction and getting different values because someone committed an update in between. A phantom is running the same range query twice and getting new or missing rows because someone inserted or deleted in between. READ COMMITTED prevents dirty reads; REPEATABLE READ also prevents non-repeatable reads; SERIALIZABLE prevents all three. MySQL InnoDB defaults to REPEATABLE READ and also blocks most phantoms using snapshots and gap locks.',
      followUps: ['What is MVCC?', 'What is the default isolation level in PostgreSQL and Oracle?'],
    },
    {
      q: 'How does Spring\'s @Transactional work internally?',
      a: 'Spring creates a proxy around the bean. When a @Transactional method is called through the proxy, a TransactionInterceptor asks the PlatformTransactionManager to begin a transaction: it gets a connection from the pool, turns auto-commit off and binds the connection to the current thread so every repository/JdbcTemplate call in that thread uses it. When the method returns normally, the manager commits; if a RuntimeException or Error is thrown, it rolls back (checked exceptions commit unless rollbackFor says otherwise). Then the connection is returned to the pool.',
      followUps: ['Why does self-invocation skip the transaction?', 'What does readOnly = true actually do?'],
    },
    {
      q: 'What is the difference between Propagation.REQUIRED and REQUIRES_NEW?',
      a: 'REQUIRED (the default) joins the current transaction if one exists, otherwise starts a new one, so the inner and outer methods commit or roll back together. REQUIRES_NEW always suspends the current transaction and starts a separate one with its own connection; it commits or rolls back on its own. That is useful for audit logs that must survive an outer rollback, but it uses an extra pooled connection while the outer one waits.',
      followUps: ['What happens if the inner REQUIRED method throws but the outer catches the exception?', 'What is NESTED propagation?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In ACID, what does the "A" stand for?',
      options: ['Atomicity', 'Availability', 'Authentication', 'Accuracy'], answer: 0,
      explanation: 'Atomicity: all statements in the transaction succeed together or are all undone.',
      whyWrong: ['', 'Availability belongs to the CAP theorem, not ACID.', 'Authentication is about login, not transactions.', 'Accuracy is not one of the ACID properties.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the auto-commit setting of a newly opened JDBC Connection?',
      options: ['false', 'It depends on the isolation level', 'true', 'It is undefined until you set it'], answer: 2,
      explanation: 'The JDBC specification says new connections are in auto-commit mode: every statement is committed as soon as it completes.',
      whyWrong: ['You must explicitly call setAutoCommit(false).', 'Isolation level and auto-commit are independent settings.', '', 'The default is defined: true.'],
    },
    {
      difficulty: 'BASIC', question: 'Reading data that another transaction has changed but not yet committed is called a…',
      options: ['Phantom read', 'Dirty read', 'Lost update', 'Non-repeatable read'], answer: 1,
      explanation: 'A dirty read sees uncommitted data, which might later be rolled back.',
      whyWrong: ['A phantom is new/missing rows in a repeated range query.', '', 'A lost update is two writers overwriting each other.', 'That is re-reading a committed row and getting a different value.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the default transaction isolation level of MySQL\'s InnoDB engine?',
      options: ['READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE', 'REPEATABLE READ'], answer: 3,
      explanation: 'InnoDB defaults to REPEATABLE READ (SELECT @@transaction_isolation shows REPEATABLE-READ).',
      whyWrong: ['That is the weakest level and never a sensible default.', 'READ COMMITTED is the default in PostgreSQL, Oracle and SQL Server, not MySQL.', 'SERIALIZABLE is too expensive to be a default.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'According to the SQL standard, which is the lowest isolation level that prevents phantom reads?',
      options: ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE', 'READ UNCOMMITTED'], answer: 2,
      explanation: 'Only SERIALIZABLE is required by the standard to prevent phantoms. (InnoDB\'s REPEATABLE READ goes further than the standard, but the standard answer is SERIALIZABLE.)',
      whyWrong: ['READ COMMITTED allows both non-repeatable and phantom reads.', 'The standard allows phantoms at REPEATABLE READ.', '', 'It allows every anomaly.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Asha\'s committed balance is 1000. Connection a has auto-commit off; b uses READ COMMITTED. What does b print?',
      code: `a.setAutoCommit(false);
a.createStatement().executeUpdate(
    "UPDATE account SET balance = 400 WHERE owner = 'Asha'");
b.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
ResultSet rs = b.createStatement().executeQuery(
    "SELECT balance FROM account WHERE owner = 'Asha'");
rs.next();
System.out.println(rs.getInt(1));`,
      options: ['1000', '400', '600', 'An SQLException because the row is locked'], answer: 0,
      explanation: 'a has not committed, and READ COMMITTED only shows committed data, so b sees the old value. With MVCC databases (InnoDB, H2) the reader does not block.',
      whyWrong: ['', '400 would be a dirty read, which READ COMMITTED prevents.', 'Nothing computes 1000 - 400.', 'Under MVCC a plain SELECT reads the last committed version instead of waiting for the lock.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A Spring @Transactional method (default settings) inserts a row and then throws a checked IOException. What happens to the insert?',
      options: ['It is rolled back', 'It is committed', 'Spring throws IllegalTransactionStateException', 'The application refuses to start'], answer: 1,
      explanation: 'By default Spring rolls back only for RuntimeException and Error. A checked exception leads to a commit unless you add rollbackFor = Exception.class (or IOException.class).',
      whyWrong: ['That only happens for unchecked exceptions by default.', '', 'No such exception is thrown in this case.', 'This is a runtime decision, not a startup error.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Inside OrderService, a non-transactional method calls this.saveOrder(), which is annotated @Transactional. What happens?',
      options: ['saveOrder runs in a new transaction', 'Compilation error', 'Spring throws an exception at startup', 'No transaction is started, because the call does not go through the Spring proxy'], answer: 3,
      explanation: 'Spring\'s @Transactional is applied by a proxy. A call on "this" goes straight to the target object and skips the proxy, so the annotation has no effect.',
      whyWrong: ['The proxy never sees the call, so it cannot start one.', 'It compiles fine.', 'Spring does not detect self-invocation.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'When would you use Propagation.REQUIRES_NEW?',
      options: ['To make every repository call faster', 'To share one transaction across all methods', 'To save an audit/log record that must persist even if the caller\'s transaction rolls back', 'To disable transactions for a method'], answer: 2,
      explanation: 'REQUIRES_NEW suspends the outer transaction and commits the inner work independently, which suits audit and failure logs.',
      whyWrong: ['It adds overhead (an extra connection), not speed.', 'That describes REQUIRED, the default.', '', 'That is Propagation.NOT_SUPPORTED or NEVER.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the main cost of raising the isolation level to SERIALIZABLE?',
      options: ['More locking or aborted transactions, so lower concurrency and throughput', 'Data is no longer durable', 'Dirty reads become possible', 'Auto-commit is forced on'], answer: 0,
      explanation: 'Stronger isolation is enforced by more locking or by aborting conflicting transactions, so users wait longer and retries/deadlocks increase.',
      whyWrong: ['', 'Durability does not depend on the isolation level.', 'SERIALIZABLE prevents dirty reads.', 'Auto-commit is independent of isolation.'],
    },
  ],
  keyDefinitions: [
    { term: 'Transaction', meaning: 'A group of statements treated as one unit: all committed or all rolled back.' },
    { term: 'ACID', meaning: 'Atomicity, Consistency, Isolation, Durability: the guarantees a transaction gives.' },
    { term: 'Auto-commit', meaning: 'JDBC default mode where each statement commits immediately on its own.' },
    { term: 'Isolation level', meaning: 'How much of other transactions\' in-progress work a transaction may see.' },
    { term: 'Dirty read', meaning: 'Reading uncommitted data from another transaction.' },
    { term: 'Non-repeatable read', meaning: 'Same row read twice in one transaction returns different committed values.' },
    { term: 'Phantom read', meaning: 'Same range query run twice returns rows that appeared or disappeared.' },
    { term: 'Propagation', meaning: 'Spring rule for what a @Transactional method does when a transaction already exists (REQUIRED, REQUIRES_NEW, ...).' },
  ],
  importantNotes: [
    'New JDBC connections are in auto-commit mode; turn it off to group statements.',
    'Isolation levels from weakest to strongest: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE.',
    'MySQL InnoDB default: REPEATABLE READ. PostgreSQL, Oracle and SQL Server default: READ COMMITTED.',
    'Spring @Transactional rolls back on RuntimeException/Error by default; checked exceptions commit unless rollbackFor is set.',
    'Self-invocation bypasses the proxy, so @Transactional is ignored.',
    'The runnable example uses H2 in MySQL mode; in a real project the URL is jdbc:mysql://localhost:3306/bank with MySQL Connector/J.',
  ],
  quickRevision: [
    'Transaction = all or nothing.',
    'A: all or none. C: rules hold. I: no peeking at half-done work. D: committed = permanent.',
    'setAutoCommit(false) → statements → commit() / rollback().',
    'Dirty → READ COMMITTED fixes. Non-repeatable → REPEATABLE READ fixes. Phantom → SERIALIZABLE fixes.',
    '@Transactional = proxy: begin → your method → commit, or rollback on unchecked exceptions.',
    'REQUIRED joins; REQUIRES_NEW starts a separate transaction.',
  ],
}
