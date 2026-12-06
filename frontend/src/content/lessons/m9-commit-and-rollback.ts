import type { Lesson } from '../types'

export const commitAndRollback: Lesson = {
  slug: 'm9-commit-and-rollback',
  readMinutes: 22,
  kidExplanation:
    'When you draw with a pencil, you can rub out mistakes with an eraser. When you are happy, you go over the drawing with a pen, and then it cannot be erased any more. In a database, rollback() is the eraser: it rubs out everything you changed since you last used the pen. commit() is the pen: it makes your changes permanent. A savepoint is like a little pencil mark that says "if I mess up, erase only back to here."',
  simplerExplanation:
    'Think of a shopping cart. You keep adding and removing things (your changes). Pressing "Place order" is commit: now it is final. Pressing "Empty cart" is rollback: everything goes back as if you never started. Another example: a video game checkpoint. If you die, you go back to the last checkpoint (savepoint) instead of the very beginning of the level (full rollback).',
  definition:
    'commit() makes all changes of the current transaction permanent and visible to others. rollback() undoes all changes since the transaction began (the last commit). They are only meaningful after setAutoCommit(false). A Savepoint marks a point inside a transaction so that rollback(savepoint) can undo only the work done after it, while keeping the earlier work in the transaction.',
  why: [
    'Without explicit commit/rollback, every JDBC statement is committed on its own, so a failure halfway through a multi-step operation leaves half the changes saved.',
    'The commit/rollback code must be written in an exact pattern (try/catch/finally), or failures will leave connections in a strange state or lose the original error.',
    'Savepoints let you undo a small optional part (a bonus, one line of an order) without throwing away the whole transaction.',
    'Batch imports (thousands of rows) are often required to be all-or-nothing: wrapping the batch in one transaction gives that guarantee and is also much faster.',
    'Knowing what happens when a connection closes with uncommitted work, and which statements commit implicitly in MySQL, prevents nasty production surprises.',
  ],
  realWorld: {
    title: 'Importing a salary file at month end',
    text: 'Payroll uploads a CSV with 5,000 salary rows. If row 4,812 has a duplicate employee id, the business wants none of the rows applied, so they can fix the file and upload again. The importer turns auto-commit off, adds every row to a batch, executes it, and commits only if everything worked. On any SQLException it calls rollback(), and the table looks exactly as it did before the upload.',
  },
  internal: [
    'setAutoCommit(false) does not send anything magical: the driver simply stops committing after each statement. The database opens a transaction with the next statement and keeps it open.',
    'commit() tells the database to make the changes durable (InnoDB flushes its redo log) and release the locks the transaction held. A new transaction starts with the next statement.',
    'rollback() tells the database to undo the changes using its undo log and release the locks. The connection stays open and usable.',
    'setSavepoint("name") sends SAVEPOINT name (MySQL syntax). rollback(sp) sends ROLLBACK TO SAVEPOINT name: work after the mark is undone, work before it stays, and the transaction is still open. releaseSavepoint(sp) sends RELEASE SAVEPOINT name to free it. commit() or a full rollback() also ends all savepoints, so using one afterwards throws SQLException.',
    'Calling setAutoCommit(true) while a transaction is open commits it, according to the JDBC specification. That is why the finally block restores auto-commit only after commit() or rollback() has already run.',
    'Closing a connection with an open transaction: the JDBC spec says the result is implementation-defined. With MySQL the server rolls back an open transaction when the session ends, but Oracle\'s JDBC driver commits on close. Pools such as HikariCP roll back uncommitted work when a connection is returned. Never rely on any of these; always commit or roll back explicitly.',
    'In MySQL, DDL statements such as CREATE TABLE, ALTER TABLE, DROP TABLE and TRUNCATE TABLE cause an implicit commit: anything done earlier in the transaction is committed and can no longer be rolled back.',
  ],
  syntax: {
    code: `// ---- The correct pattern (MySQL) ----
Connection con = dataSource.getConnection();   // or DriverManager.getConnection(
                                               //   "jdbc:mysql://localhost:3306/bank", "app_user", "secret")
try (con) {
    boolean old = con.getAutoCommit();
    try {
        con.setAutoCommit(false);
        // ... statement 1, statement 2, ...
        con.commit();
    } catch (SQLException e) {
        try {
            con.rollback();
        } catch (SQLException rb) {
            e.addSuppressed(rb);                // don't lose the original error
        }
        throw e;                                // let the caller know
    } finally {
        con.setAutoCommit(old);                 // after commit/rollback, never before
    }
}

// ---- Savepoints ----
con.setAutoCommit(false);
insertOrder(con);
Savepoint sp = con.setSavepoint("gift_wrap");
try {
    addGiftWrap(con);
} catch (SQLException e) {
    con.rollback(sp);                           // undo only the gift wrap
}
con.releaseSavepoint(sp);
con.commit();                                   // order is saved either way

-- MySQL SQL equivalents
START TRANSACTION;
SAVEPOINT gift_wrap;
ROLLBACK TO SAVEPOINT gift_wrap;
RELEASE SAVEPOINT gift_wrap;
COMMIT;      -- or ROLLBACK;

// ---- Batch + transaction = all-or-nothing import ----
con.setAutoCommit(false);
try (PreparedStatement ps = con.prepareStatement("INSERT INTO salary (emp_id, amount) VALUES (?, ?)")) {
    for (Row r : rows) { ps.setLong(1, r.empId()); ps.setBigDecimal(2, r.amount()); ps.addBatch(); }
    ps.executeBatch();
    con.commit();
} catch (SQLException e) {                      // BatchUpdateException is a subclass
    con.rollback();
    throw e;
} finally {
    con.setAutoCommit(true);
}
// MySQL tip: add rewriteBatchedStatements=true to the URL so Connector/J
// sends multi-row INSERTs instead of one round trip per row.`,
    note: 'Order matters: setAutoCommit(false) → work → commit() in try; rollback() in catch; restore auto-commit in finally. Spring\'s @Transactional runs this same pattern for you.',
  },
  example: {
    title: 'Failed transfer rolled back, savepoint demo and all-or-nothing batch import',
    code: `import java.sql.*;

public class Main {
    static final String URL = "jdbc:h2:mem:bank;MODE=MySQL;DB_CLOSE_DELAY=-1";

    static void transfer(Connection con, String from, String to, int amount) throws SQLException {
        String sql = "UPDATE account SET balance = balance + ? WHERE owner = ?";
        boolean oldAutoCommit = con.getAutoCommit();
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            con.setAutoCommit(false);
            ps.setInt(1, -amount); ps.setString(2, from); ps.executeUpdate();
            ps.setInt(1, amount);  ps.setString(2, to);
            if (ps.executeUpdate() == 0) throw new SQLException("No account: " + to);
            con.commit();
            System.out.println("Transfer committed");
        } catch (SQLException e) {
            con.rollback();
            System.out.println("Rolled back: " + e.getMessage());
        } finally {
            con.setAutoCommit(oldAutoCommit);
        }
    }

    static void printBalances(Connection con, String label) throws SQLException {
        StringBuilder sb = new StringBuilder(label + ": ");
        try (Statement st = con.createStatement();
             ResultSet rs = st.executeQuery("SELECT owner, balance FROM account ORDER BY owner")) {
            while (rs.next()) sb.append(rs.getString(1)).append('=').append(rs.getInt(2)).append(' ');
        }
        System.out.println(sb.toString().trim());
    }

    public static void main(String[] args) throws SQLException {
        try (Connection con = DriverManager.getConnection(URL)) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE account (owner VARCHAR(20) PRIMARY KEY, balance INT CHECK (balance >= 0))");
                st.execute("INSERT INTO account VALUES ('Asha', 1000), ('Ravi', 500)");
            }
            printBalances(con, "Before");
            transfer(con, "Asha", "Zara", 200);
            printBalances(con, "After failed transfer");
            transfer(con, "Asha", "Ravi", 200);
            printBalances(con, "After good transfer");

            con.setAutoCommit(false);
            try (Statement st = con.createStatement()) {
                st.executeUpdate("UPDATE account SET balance = balance + 50 WHERE owner = 'Ravi'");
                Savepoint sp = con.setSavepoint("bonus");
                st.executeUpdate("UPDATE account SET balance = balance + 9999 WHERE owner = 'Ravi'");
                con.rollback(sp);
                con.releaseSavepoint(sp);
                con.commit();
            } finally {
                con.setAutoCommit(true);
            }
            printBalances(con, "After savepoint demo");

            con.setAutoCommit(false);
            try (PreparedStatement ps = con.prepareStatement("INSERT INTO account VALUES (?, ?)")) {
                String[][] rows = { {"Kiran", "300"}, {"Meena", "400"}, {"Asha", "1"} };
                for (String[] r : rows) {
                    ps.setString(1, r[0]); ps.setInt(2, Integer.parseInt(r[1])); ps.addBatch();
                }
                ps.executeBatch();
                con.commit();
            } catch (SQLException e) {
                con.rollback();
                System.out.println("Import failed, rolled back all rows");
            } finally {
                con.setAutoCommit(true);
            }
            printBalances(con, "After failed import");
        }
    }
}`,
    output: `Before: Asha=1000 Ravi=500
Rolled back: No account: Zara
After failed transfer: Asha=1000 Ravi=500
Transfer committed
After good transfer: Asha=800 Ravi=700
After savepoint demo: Asha=800 Ravi=750
Import failed, rolled back all rows
After failed import: Asha=800 Ravi=750`,
    lineByLine: [
      { lines: '4', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL. (This database is named bank.)' },
      { lines: '6-8', text: 'transfer() remembers the caller\'s auto-commit setting so it can put it back exactly as it was.' },
      { lines: '9-10', text: 'The PreparedStatement is a resource; auto-commit is switched off so both updates belong to one transaction.' },
      { lines: '11', text: 'Debit: subtract the amount from the sender.' },
      { lines: '12-13', text: 'Credit: add to the receiver. If 0 rows were updated, the receiver does not exist, so we throw. The debit has already run, so it must be undone.' },
      { lines: '14-15', text: 'Reached only when both steps succeeded: commit makes them permanent together.' },
      { lines: '16-18', text: 'Any SQLException: rollback() undoes the debit. Here we print the message to keep the demo short; real code would rethrow it (see syntax).' },
      { lines: '19-21', text: 'finally always restores auto-commit, after commit() or rollback() has already ended the transaction.' },
      { lines: '24-31', text: 'Prints all balances in a fixed order (ORDER BY owner) on one line.' },
      { lines: '36-37', text: 'Setup, in auto-commit mode: Asha 1000, Ravi 500.' },
      { lines: '39-41', text: 'Transfer to Zara fails (no such account). The balances before and after are identical: Asha did not lose 200.' },
      { lines: '42-43', text: 'A valid transfer commits: Asha 800, Ravi 700.' },
      { lines: '45-47', text: 'Starts a manual transaction and gives Ravi +50.' },
      { lines: '48', text: 'Marks a savepoint named bonus. Everything before it (+50) is kept if we roll back to it.' },
      { lines: '49-50', text: 'A wrong +9999 update, then rollback(sp) undoes only that update.' },
      { lines: '51-52', text: 'Releases the savepoint and commits the remaining +50. Ravi ends with 750.' },
      { lines: '53-55', text: 'Restore auto-commit in finally.' },
      { lines: '58-64', text: 'Batch import in one transaction. The third row reuses the primary key Asha, so executeBatch() throws a BatchUpdateException (a kind of SQLException).' },
      { lines: '66-68', text: 'rollback() removes Kiran and Meena as well, even if the database had already inserted them: all or nothing.' },
      { lines: '72', text: 'The final balances are unchanged by the failed import.' },
    ],
  },
  execution: [
    'Table created and two accounts inserted with auto-commit on. "Before: Asha=1000 Ravi=500".',
    'transfer to Zara: auto-commit off → debit Asha (now 800 inside the transaction) → credit Zara updates 0 rows → SQLException thrown.',
    'catch calls rollback(): Asha is 1000 again. finally restores auto-commit. Balances printed: unchanged.',
    'transfer to Ravi: both updates succeed → commit(). Asha=800, Ravi=700.',
    'Savepoint demo: +50 for Ravi, savepoint bonus, +9999, rollback to bonus (the +9999 disappears), release, commit. Ravi=750.',
    'Batch import: three inserts queued; executeBatch() fails on the duplicate key Asha → rollback() discards the whole batch.',
    'Final print shows the same balances as before the import, and no Kiran or Meena rows.',
  ],
  diagram: {
    title: 'commit, rollback and savepoint on a timeline',
    ascii: ` setAutoCommit(false)
        │
        ▼
 ──[UPDATE +50]──[SAVEPOINT bonus]──[UPDATE +9999]──┐
                        ▲                            │ rollback(bonus)
                        └──────── undo back to here ─┘
 ──[RELEASE bonus]──[COMMIT]  →  +50 is permanent, +9999 never happened

 Failed transfer:
 ──[debit Asha -200]──[credit Zara: 0 rows → throw]──[ROLLBACK]
   Asha: 1000 → 800 (inside tx only) ────────────────▶ 1000 again

 try   { setAutoCommit(false); work; commit(); }
 catch { rollback(); rethrow; }
 finally { setAutoCommit(original); }

 MySQL: CREATE / ALTER / DROP / TRUNCATE → implicit COMMIT (cannot roll back)`,
  },
  mistakes: [
    { mistake: 'Calling commit() after the try/catch, so it also runs after a failure.', fix: 'Put commit() as the last line inside try. Only reach it when every statement succeeded.' },
    { mistake: 'Catching the exception, rolling back and then swallowing it.', fix: 'Rethrow (or wrap) the exception after rollback so the caller knows the operation failed.' },
    { mistake: 'Letting an exception from rollback() replace the real error.', fix: 'Wrap rollback() in its own try/catch and attach its exception with e.addSuppressed(rb).' },
    { mistake: 'Restoring setAutoCommit(true) before commit() or rollback().', fix: 'Turning auto-commit on commits the open transaction. Restore it in finally, after the transaction has ended.' },
    { mistake: 'Relying on connection.close() to roll back unfinished work.', fix: 'The result is driver-dependent (Oracle commits, MySQL rolls back). Always call commit() or rollback() explicitly.' },
    { mistake: 'Running CREATE TABLE or TRUNCATE in the middle of a MySQL transaction and expecting rollback to undo earlier inserts.', fix: 'DDL causes an implicit commit in MySQL. Run DDL separately (ideally through migration tools like Flyway or Liquibase).' },
    { mistake: 'Using rollback(sp) after commit().', fix: 'commit() ends the transaction and all its savepoints; the call throws SQLException. Savepoints only live inside the open transaction.' },
  ],
  realTimeUsage: [
    'Spring\'s DataSourceTransactionManager performs exactly this pattern: setAutoCommit(false) at the start, commit() or rollback() at the end, then restores the original auto-commit flag before the connection goes back to the pool.',
    'Spring\'s JDBC transaction support implements Propagation.NESTED using JDBC savepoints, so an inner failure can roll back to the savepoint while the outer transaction continues.',
    'Spring Batch commits after every chunk (e.g. every 100 items) so a failure only rolls back the current chunk; this is a common middle ground between one huge transaction and per-row commits.',
    'HikariCP rolls back any uncommitted work and resets auto-commit when a connection is returned to the pool, protecting the next borrower, but application code should still end transactions itself.',
    'Bulk data loaders commonly combine addBatch/executeBatch with one transaction (and rewriteBatchedStatements=true on MySQL Connector/J) for all-or-nothing imports that are also fast.',
  ],
  interview: [
    {
      q: 'Write the correct JDBC pattern for a manual transaction.',
      a: 'Get the connection in try-with-resources. Remember the original auto-commit flag. In try: setAutoCommit(false), run all statements, then commit() as the last line. In catch (SQLException e): call rollback() inside its own try/catch, attach any rollback failure with e.addSuppressed, then rethrow e. In finally: restore the original auto-commit value. This guarantees all-or-nothing behaviour, keeps the original error and leaves the connection clean for reuse.',
      followUps: ['Why restore auto-commit in finally rather than in try?', 'How does Spring\'s @Transactional replace this code?'],
    },
    {
      q: 'What is a savepoint and when would you use it?',
      a: 'A savepoint is a named marker inside an open transaction created with con.setSavepoint(). rollback(savepoint) undoes only the work done after the marker, and the transaction stays open so you can continue and commit. It is useful for optional sub-steps, such as applying a discount or processing one line of a multi-line order, where a failure should not discard the whole transaction. releaseSavepoint frees it, and commit or full rollback ends all savepoints.',
      followUps: ['How does Spring use savepoints for Propagation.NESTED?', 'Does every database support savepoints?'],
    },
    {
      q: 'What happens if you close a connection without committing?',
      a: 'The JDBC specification says the outcome is implementation-defined and strongly recommends committing or rolling back before close. In practice MySQL rolls back an open transaction when the session ends, while Oracle\'s JDBC driver commits. With a pool, close() does not end the physical session; HikariCP rolls back uncommitted work when the connection is returned. Because behaviour differs, code must always commit or roll back explicitly.',
      followUps: ['What does a pool do to a connection\'s state when it is returned?', 'How would you find code that forgets to commit?'],
    },
    {
      q: 'Why can\'t you roll back a CREATE TABLE in MySQL, and what does it do to the current transaction?',
      a: 'In MySQL, DDL statements (CREATE, ALTER, DROP, TRUNCATE, RENAME and others) cause an implicit commit before they execute, so any earlier changes in the transaction are committed, and the DDL itself is not transactional. A later rollback() cannot undo either. PostgreSQL, by contrast, supports transactional DDL. Schema changes should be run separately, typically with Flyway or Liquibase migrations.',
      followUps: ['Which other statements cause implicit commits in MySQL?', 'How do migration tools handle a failed migration in MySQL?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does con.rollback() do?',
      options: ['Closes the connection', 'Undoes every change made since the transaction began', 'Undoes only the last statement', 'Turns auto-commit back on'], answer: 1,
      explanation: 'rollback() discards all uncommitted changes of the current transaction and releases its locks.',
      whyWrong: ['The connection stays open.', '', 'It undoes the whole transaction (use a savepoint to undo part of it).', 'Auto-commit is unchanged; you restore it yourself.'],
    },
    {
      difficulty: 'BASIC', question: 'Which call lets you group several statements into one transaction in JDBC?',
      options: ['con.beginTransaction()', 'con.commit()', 'con.setTransactionIsolation(...)', 'con.setAutoCommit(false)'], answer: 3,
      explanation: 'Turning auto-commit off keeps the transaction open until you call commit() or rollback().',
      whyWrong: ['JDBC has no beginTransaction() method.', 'commit() ends a transaction; it does not start grouping.', 'Isolation controls visibility, not grouping.', ''],
    },
    {
      difficulty: 'BASIC', question: 'In the standard pattern, where should the original auto-commit value be restored?',
      options: ['In the finally block', 'Before commit()', 'At the start of the catch block, before rollback()', 'It never needs to be restored'], answer: 0,
      explanation: 'finally runs after commit() or rollback() in every case, so the connection is always returned in its original state.',
      whyWrong: ['', 'Turning auto-commit on before commit() would commit implicitly, and it would be skipped if an exception happened earlier.', 'Turning auto-commit on before rollback() would commit the failed work!', 'Pooled connections are reused, so leaving auto-commit off can surprise the next user.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Ravi\'s balance starts at 100. What is printed?',
      code: `con.setAutoCommit(false);
st.executeUpdate("UPDATE account SET balance = balance + 50");
Savepoint sp = con.setSavepoint();
st.executeUpdate("UPDATE account SET balance = balance + 1000");
con.rollback(sp);
con.commit();
con.setAutoCommit(true);
ResultSet r = st.executeQuery("SELECT balance FROM account");
r.next();
System.out.println(r.getInt(1));`,
      options: ['100', '1150', '150', '1100'], answer: 2,
      explanation: 'rollback(sp) undoes only the +1000 after the savepoint. The +50 before it stays and is committed.',
      whyWrong: ['That would need a full rollback().', 'The +1000 was rolled back.', '', 'The +50 was kept and the +1000 removed, not the other way round.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'item has a primary key on id and is empty. What is printed?',
      code: `con.setAutoCommit(false);
try (PreparedStatement ps = con.prepareStatement("INSERT INTO item VALUES (?)")) {
    for (int id : new int[]{1, 2, 2}) { ps.setInt(1, id); ps.addBatch(); }
    ps.executeBatch();
    con.commit();
} catch (SQLException e) {
    con.rollback();
}
con.setAutoCommit(true);
ResultSet r = st.executeQuery("SELECT COUNT(*) FROM item");
r.next();
System.out.println(r.getInt(1));`,
      options: ['0', '1', '2', '3'], answer: 0,
      explanation: 'The duplicate id 2 makes executeBatch() throw a BatchUpdateException. Because the batch ran inside one transaction, rollback() removes rows 1 and 2 as well.',
      whyWrong: ['', 'Row 1 was rolled back too.', 'Rows inserted before the failure are undone by rollback().', 'The duplicate key can never be inserted.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In MySQL, a transaction inserts a row and then runs CREATE TABLE audit (...). Then the code calls rollback(). What happens to the inserted row?',
      options: ['It is rolled back', 'It stays, because CREATE TABLE caused an implicit commit', 'MySQL throws an error on the CREATE TABLE', 'It depends on the isolation level'], answer: 1,
      explanation: 'DDL in MySQL implicitly commits the open transaction before running, so the earlier insert is already permanent.',
      whyWrong: ['The implicit commit happened before rollback() was called.', '', 'DDL is allowed; it just commits implicitly.', 'Implicit commit does not depend on isolation.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens on the last line?',
      code: `con.setAutoCommit(false);
Savepoint sp = con.setSavepoint("s1");
st.executeUpdate("UPDATE account SET balance = 0");
con.commit();
con.rollback(sp);`,
      options: ['The balance update is undone', 'Nothing; the call is silently ignored', 'SQLException, because commit() ended the transaction and its savepoints', 'A new transaction is started at s1'], answer: 2,
      explanation: 'Savepoints exist only inside the transaction that created them. After commit() the savepoint is gone and rollback(sp) throws SQLException. The update stays committed.',
      whyWrong: ['Committed changes cannot be undone with rollback.', 'The driver reports the invalid savepoint with an exception.', '', 'Savepoints cannot be reused across transactions.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Auto-commit is off, an UPDATE has run, and the code calls con.close() without commit() or rollback(). What happens to the UPDATE?',
      options: ['It is always committed', 'It is always rolled back', 'close() throws an exception and keeps the connection open', 'It is implementation-defined, so code must commit or roll back explicitly'], answer: 3,
      explanation: 'The JDBC spec leaves this to the driver. MySQL rolls back when the session ends, Oracle\'s driver commits, and pools have their own reset logic.',
      whyWrong: ['Oracle commits, but MySQL does not.', 'MySQL rolls back, but other drivers commit.', 'close() does not refuse to close.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why should rollback() in the catch block be wrapped in its own try/catch with e.addSuppressed(rb)?',
      options: ['Because rollback() never throws', 'So a failure in rollback() does not hide the original exception that caused it', 'Because addSuppressed commits the transaction', 'It makes rollback faster'], answer: 1,
      explanation: 'If rollback() throws (for example the connection broke), that new exception would replace the real cause. addSuppressed keeps both, with the original as the main exception.',
      whyWrong: ['rollback() can throw SQLException, e.g. if the connection is broken.', '', 'addSuppressed only records an exception; it does nothing to the database.', 'It has no effect on speed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is it important to leave a connection in auto-commit mode (its original state) before it goes back to a pool?',
      options: ['Pools cannot close connections that have auto-commit off', 'Auto-commit off makes connections slower', 'The next code that borrows it may expect auto-commit and leave its work uncommitted', 'MySQL refuses connections with auto-commit off'], answer: 2,
      explanation: 'Pooled connections are reused. HikariCP does reset auto-commit on return, but code should not depend on a particular pool; leaving a dirty state is a classic source of "my insert disappeared" bugs.',
      whyWrong: ['Pools can close any connection.', 'Auto-commit mode is not a speed problem.', '', 'MySQL accepts both modes.'],
    },
  ],
  keyDefinitions: [
    { term: 'commit()', meaning: 'Makes all changes of the current transaction permanent and releases its locks.' },
    { term: 'rollback()', meaning: 'Undoes all uncommitted changes of the current transaction.' },
    { term: 'Savepoint', meaning: 'A named marker inside a transaction; rollback(sp) undoes only the work after it.' },
    { term: 'releaseSavepoint', meaning: 'Removes a savepoint from the current transaction.' },
    { term: 'Implicit commit', meaning: 'A commit the database performs automatically, e.g. before DDL in MySQL.' },
    { term: 'BatchUpdateException', meaning: 'Subclass of SQLException thrown when a statement in executeBatch() fails.' },
  ],
  importantNotes: [
    'commit() last in try, rollback() in catch, restore auto-commit in finally.',
    'Rethrow after rollback; never swallow the failure silently.',
    'Turning auto-commit back on with an open transaction commits it.',
    'Savepoints live only until commit() or full rollback().',
    'Closing a connection with an open transaction is implementation-defined: never rely on it.',
    'MySQL DDL (CREATE, ALTER, DROP, TRUNCATE) causes an implicit commit.',
    'The example uses H2 in MySQL mode; in a real project the URL is jdbc:mysql://localhost:3306/bank with MySQL Connector/J.',
  ],
  quickRevision: [
    'Pencil = uncommitted, pen = commit(), eraser = rollback(), checkpoint = savepoint.',
    'setAutoCommit(false) → work → commit(); catch → rollback() + rethrow; finally → restore.',
    'setSavepoint → rollback(sp) undoes after the mark → releaseSavepoint → commit.',
    'Batch inside one transaction = all-or-nothing import.',
    'Failed transfer: balances before == balances after.',
  ],
}
