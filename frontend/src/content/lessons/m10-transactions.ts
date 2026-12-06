import type { Lesson } from '../types'

export const sqlTransactions: Lesson = {
  slug: 'm10-transactions',
  readMinutes: 22,
  kidExplanation:
    'Imagine building a tower of blocks for a school show. You keep adding blocks, but the tower only counts when the teacher takes a photo of it. If a block falls halfway, you knock the whole unfinished tower down and start again, so nobody ever sees a half tower in the photo. A transaction is that: a group of changes that only "counts" when you say COMMIT (the photo). If something goes wrong, ROLLBACK knocks everything back to how it was before you started.',
  simplerExplanation:
    'A transaction is "all or nothing". When you send money to a friend, two things must happen: money leaves your account and arrives in theirs. If only the first part happened, money would vanish. So the bank does both inside one transaction: both happen, or neither does. Another example: a pencil sketch before inking. You can erase any part of the pencil drawing (ROLLBACK), or erase back to a point you marked (SAVEPOINT), and only when you ink it (COMMIT) is it permanent.',
  definition:
    'A transaction is a group of SQL statements executed as one unit of work. In MySQL you start one with START TRANSACTION (or BEGIN), make it permanent with COMMIT, or undo all its changes with ROLLBACK. SAVEPOINT name marks a point you can return to with ROLLBACK TO SAVEPOINT name without ending the transaction. With autocommit on (the MySQL default), every statement outside an explicit transaction is committed immediately.',
  why: [
    'Money transfers, order placement (order + order items + stock + payment) and similar multi-step changes must never be left half done.',
    'Concurrent users need isolation: one user\'s unfinished changes must not be visible to others, and two users must not overwrite each other\'s work.',
    'Running risky manual fixes inside START TRANSACTION lets you check the result and ROLLBACK if the affected count is wrong.',
    'Module 9 showed the JDBC side (setAutoCommit(false), commit(), rollback()); this lesson shows what those calls do inside MySQL, which is exactly what Spring\'s @Transactional ends up sending.',
  ],
  realWorld: {
    title: 'Booking the last seat on a train',
    text: 'Two people click "Book" on the last seat at the same moment. The booking service starts a transaction, locks the seat row with SELECT ... FOR UPDATE, checks it is still free, inserts the booking, marks the seat taken, takes the payment record and COMMITs. The second request waits on the lock; when it gets the row, it sees the seat is taken and rolls back with "sold out". Without the transaction and the lock, both could be told they got the seat.',
  },
  internal: [
    'ACID recap (details and the JDBC API are in Module 9): Atomicity (all or nothing, via the undo log), Consistency (constraints hold before and after), Isolation (concurrent transactions do not see each other\'s unfinished work, via MVCC and locks), Durability (after COMMIT the change survives a crash, via the redo log flushed to disk).',
    'Autocommit: MySQL sessions start with autocommit = 1, so each statement is its own transaction. START TRANSACTION suspends autocommit until the next COMMIT or ROLLBACK, after which the session returns to autocommit mode. SET autocommit = 0 instead keeps every following statement inside an open transaction until you COMMIT or ROLLBACK, and a new one begins right after.',
    'Undo log: every change made by InnoDB records the old row version. ROLLBACK applies these to restore the rows, ROLLBACK TO SAVEPOINT applies only the ones recorded after the savepoint, and other transactions read old versions from it (MVCC) instead of waiting.',
    'Isolation levels: READ UNCOMMITTED (may see others\' uncommitted data: dirty reads), READ COMMITTED (each statement sees the latest committed data), REPEATABLE READ (the InnoDB default: plain SELECTs in a transaction read one consistent snapshot taken at the first read) and SERIALIZABLE (plain SELECTs become locking reads).',
    'Locking reads: plain SELECT never locks in InnoDB (except SERIALIZABLE). SELECT ... FOR UPDATE takes exclusive locks on the rows it reads (others cannot update, delete or lock them until you commit); SELECT ... FOR SHARE (LOCK IN SHARE MODE before 8.0) takes shared locks. MySQL 8 adds NOWAIT and SKIP LOCKED. Under REPEATABLE READ, locking reads and updates use next-key locks, which also lock gaps between index records to stop phantom inserts.',
    'Deadlock: transaction A holds lock 1 and waits for lock 2 while B holds lock 2 and waits for lock 1. InnoDB detects the cycle, rolls back one victim and returns MySQL\'s ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction. The whole victim transaction is rolled back, so the application must retry it from the start.',
    'Lock waits that do not form a cycle end after innodb_lock_wait_timeout (50 seconds by default) with ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction. By default only that statement is rolled back, not the whole transaction.',
    'Implicit commit: DDL statements (CREATE/ALTER/DROP/TRUNCATE/RENAME TABLE, CREATE INDEX ...), LOCK TABLES, and even a new START TRANSACTION commit the current transaction first. DDL cannot be rolled back in MySQL.',
  ],
  syntax: {
    language: 'sql',
    code: `START TRANSACTION;              -- or BEGIN; / BEGIN WORK;
  -- statements ...
  SAVEPOINT before_fee;
  -- more statements ...
  ROLLBACK TO SAVEPOINT before_fee;   -- undo only the part after the savepoint
COMMIT;                         -- or ROLLBACK; to undo everything

SET autocommit = 0;             -- every statement now waits for COMMIT/ROLLBACK
SET autocommit = 1;             -- back to the default (also commits open work)

-- MySQL syntax below is shown for reference; the course checker's H2 engine
-- does not run these exact forms.
SELECT @@autocommit, @@transaction_isolation;      -- 1, REPEATABLE-READ
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;       -- next transaction only
START TRANSACTION READ ONLY;

SELECT * FROM account WHERE id = 1 FOR UPDATE;            -- exclusive row lock
SELECT * FROM account WHERE id = 1 FOR SHARE;             -- shared lock (8.0+)
SELECT * FROM job WHERE status = 'NEW' LIMIT 10 FOR UPDATE SKIP LOCKED;
SELECT * FROM seat WHERE id = 7 FOR UPDATE NOWAIT;        -- fail instead of waiting`,
    note: 'Inside stored procedures and triggers, BEGIN starts a code block, so use START TRANSACTION there. The variable is @@transaction_isolation in MySQL 8 (the old @@tx_isolation was removed in 8.0).',
  },
  example: {
    title: 'Bank transfer: ROLLBACK, SAVEPOINT, FOR UPDATE and an implicit commit',
    language: 'sql',
    code: `CREATE TABLE account (
  id      INT PRIMARY KEY,
  holder  VARCHAR(20) NOT NULL,
  balance DECIMAL(10,2) NOT NULL
);
INSERT INTO account VALUES (1, 'Asha', 5000.00), (2, 'Ravi', 2000.00), (3, 'Meera', 1000.00);
-- @echo -- T1: transfer 1500 Asha -> Ravi, then change our mind
START TRANSACTION;
UPDATE account SET balance = balance - 1500 WHERE id = 1;
UPDATE account SET balance = balance + 1500 WHERE id = 2;
SELECT id, holder, balance FROM account ORDER BY id;
ROLLBACK;
-- @echo -- after ROLLBACK: balances restored
SELECT id, holder, balance FROM account ORDER BY id;
-- @echo -- T2: lock, transfer 500, undo only the mistake with a SAVEPOINT
START TRANSACTION;
SELECT balance FROM account WHERE id = 1 FOR UPDATE;
UPDATE account SET balance = balance - 500 WHERE id = 1;
UPDATE account SET balance = balance + 500 WHERE id = 2;
SAVEPOINT transfer_done;
UPDATE account SET balance = balance + 999 WHERE id = 3;
ROLLBACK TO SAVEPOINT transfer_done;
COMMIT;
-- @echo -- T3: DDL inside a transaction commits implicitly
START TRANSACTION;
UPDATE account SET balance = balance - 100 WHERE id = 3;
CREATE TABLE transfer_log (id INT PRIMARY KEY, note VARCHAR(40));
ROLLBACK;
SELECT id, holder, balance FROM account ORDER BY id;`,
    output: `Query OK, 3 rows affected

-- T1: transfer 1500 Asha -> Ravi, then change our mind
Query OK, 1 row affected

Query OK, 1 row affected

+----+--------+---------+
| id | holder | balance |
+----+--------+---------+
|  1 | Asha   | 3500.00 |
|  2 | Ravi   | 3500.00 |
|  3 | Meera  | 1000.00 |
+----+--------+---------+
3 rows in set

-- after ROLLBACK: balances restored
+----+--------+---------+
| id | holder | balance |
+----+--------+---------+
|  1 | Asha   | 5000.00 |
|  2 | Ravi   | 2000.00 |
|  3 | Meera  | 1000.00 |
+----+--------+---------+
3 rows in set

-- T2: lock, transfer 500, undo only the mistake with a SAVEPOINT
+---------+
| balance |
+---------+
| 5000.00 |
+---------+
1 row in set

Query OK, 1 row affected

Query OK, 1 row affected

Query OK, 1 row affected

-- T3: DDL inside a transaction commits implicitly
Query OK, 1 row affected

+----+--------+---------+
| id | holder | balance |
+----+--------+---------+
|  1 | Asha   | 4500.00 |
|  2 | Ravi   | 2500.00 |
|  3 | Meera  |  900.00 |
+----+--------+---------+
3 rows in set`,
    lineByLine: [
      { lines: '1-6', text: 'An account table with three customers: Asha 5000, Ravi 2000, Meera 1000 (total 8000). The seed INSERT runs in autocommit mode, so it is committed at once.' },
      { lines: '7', text: '"-- @echo" lines are labels printed by this course\'s checker; MySQL treats them as comments.' },
      { lines: '8', text: 'START TRANSACTION switches off autocommit until the next COMMIT or ROLLBACK. (BEGIN does the same.)' },
      { lines: '9-10', text: 'The two halves of a transfer: debit Asha, credit Ravi. Neither change is permanent yet.' },
      { lines: '11', text: 'Inside the transaction we see our own uncommitted changes (3500 / 3500). Other sessions would still see 5000 / 2000.' },
      { lines: '12', text: 'ROLLBACK undoes both updates using InnoDB\'s undo log and ends the transaction.' },
      { lines: '14', text: 'The balances are back to 5000 / 2000 / 1000, as if T1 never happened.' },
      { lines: '17', text: 'SELECT ... FOR UPDATE reads Asha\'s balance AND locks her row until the transaction ends, so no other session can change it between our check and our update.' },
      { lines: '18-19', text: 'The real transfer: 500 from Asha to Ravi.' },
      { lines: '20', text: 'SAVEPOINT marks this point inside the still-open transaction.' },
      { lines: '21', text: 'A mistaken extra update (999 to Meera).' },
      { lines: '22', text: 'ROLLBACK TO SAVEPOINT undoes only the work done after transfer_done; the transfer itself is kept and the transaction stays open. (The checker prints nothing for it; MySQL replies "Query OK, 0 rows affected".)' },
      { lines: '23', text: 'COMMIT makes the transfer permanent and releases the lock taken on line 17.' },
      { lines: '25-26', text: 'T3 starts and takes 100 from Meera.' },
      { lines: '27', text: 'CREATE TABLE is DDL. MySQL first commits the open transaction implicitly, so Meera\'s -100 becomes permanent.' },
      { lines: '28', text: 'This ROLLBACK has nothing left to undo: the transaction was already committed by the DDL.' },
      { lines: '29', text: 'Final state: Asha 4500, Ravi 2500 (T2), Meera 900 (T3). The total is 7900 because T3 removed 100 without crediting anyone, a reminder never to mix DDL with data changes in one transaction.' },
    ],
  },
  execution: [
    'The table is created and seeded; autocommit commits the INSERT immediately.',
    'T1: START TRANSACTION → two UPDATEs (1 row each) → the SELECT shows 3500 / 3500 / 1000 inside the transaction.',
    'ROLLBACK restores the old row versions from the undo log; the SELECT shows 5000 / 2000 / 1000.',
    'T2: FOR UPDATE returns 5000 and locks row 1 → debit 500 and credit 500 → SAVEPOINT transfer_done → Meera +999 → ROLLBACK TO SAVEPOINT undoes only the +999 → COMMIT makes 4500 / 2500 permanent and releases the lock.',
    'T3: START TRANSACTION → Meera −100 → CREATE TABLE triggers an implicit COMMIT → the ROLLBACK finds no open transaction work to undo.',
    'Final SELECT: 4500 / 2500 / 900.',
    'Checker note: H2 does not understand START TRANSACTION, so this example was verified with a variant of the course\'s SQL checker that maps START TRANSACTION/COMMIT/ROLLBACK onto one JDBC connection\'s autocommit switch, the way MySQL handles them. The same script written with BEGIN gives identical output on the unmodified checker.',
  ],
  diagram: {
    title: 'Transaction lifecycle, and two sessions deadlocking on row locks',
    ascii: `  autocommit=1 ──▶ START TRANSACTION ──▶ stmt ──▶ stmt ──▶ SAVEPOINT sp ──▶ stmt
                                                                       │
                          ROLLBACK TO sp ◀─────────────────────────────┘ (undo after sp)
                                │
                   ┌────────────┴────────────┐
                COMMIT                    ROLLBACK
          (redo log flushed:         (undo log applied:
           changes permanent)         back to start)
                   └────────────┬────────────┘
                                ▼
                       back to autocommit=1

  Deadlock (ERROR 1213):
   time   Session A                          Session B
    t1    START TRANSACTION                  START TRANSACTION
    t2    UPDATE account ... id=1  [lock 1]
    t3                                       UPDATE account ... id=2  [lock 2]
    t4    UPDATE account ... id=2  (waits B)
    t5                                       UPDATE account ... id=1  (waits A)
    t6    ◀──── cycle detected: InnoDB rolls back B (ERROR 1213) ────▶
    t7    A gets lock 2, COMMIT             B retries the whole transaction

  Fix: always lock rows in the same order (e.g. lower id first).`,
  },
  mistakes: [
    { mistake: 'Running UPDATE then ROLLBACK in a normal session and expecting the change to disappear.', fix: 'With autocommit = 1 the UPDATE was committed the moment it finished. Start with START TRANSACTION (or SET autocommit = 0) before changes you may want to undo.' },
    { mistake: 'Mixing DDL (ALTER TABLE, CREATE INDEX, TRUNCATE) into a data transaction.', fix: 'DDL commits implicitly in MySQL, so the earlier changes become permanent and cannot be rolled back. Keep schema changes in separate migration steps.' },
    { mistake: 'Checking a balance with a plain SELECT and then updating it ("check-then-act") under concurrency.', fix: 'Two sessions can both pass the check. Lock the row with SELECT ... FOR UPDATE, use an atomic guarded UPDATE (SET balance = balance - ? WHERE id = ? AND balance >= ?), or use optimistic locking with a version column.' },
    { mistake: 'Treating a deadlock (ERROR 1213) as a fatal bug and showing the user an error.', fix: 'Deadlocks are normal under concurrency. The victim transaction is fully rolled back, so retry the whole transaction a few times with a short back-off, and reduce deadlocks by locking rows in a consistent order and keeping transactions short.' },
    { mistake: 'Keeping a transaction open while waiting for a user, a slow HTTP call or a long computation.', fix: 'Locks and undo history are held the whole time, blocking others and growing the undo log. Do slow work outside the transaction and keep the transaction to the database statements only.' },
    { mistake: 'Raising the isolation level to SERIALIZABLE everywhere "to be safe".', fix: 'It turns plain reads into locking reads, increasing waits and deadlocks. Keep REPEATABLE READ (or READ COMMITTED) and add explicit locking only where the logic needs it.' },
  ],
  realTimeUsage: [
    'Spring\'s @Transactional sends exactly these commands through JDBC: at method start the connection gets setAutoCommit(false) (MySQL sees autocommit = 0 / a new transaction), at the end commit() or, on a RuntimeException, rollback(). Module 9 covers the JDBC calls; enabling DEBUG logging for org.springframework.transaction shows each step.',
    '@Transactional(isolation = Isolation.READ_COMMITTED) makes Spring set the isolation level on the connection for that transaction; without it, MySQL\'s REPEATABLE READ default applies. Some teams set READ COMMITTED globally to reduce gap locking.',
    'Pessimistic locking in Spring Data JPA: @Lock(LockModeType.PESSIMISTIC_WRITE) on a repository method makes Hibernate append FOR UPDATE to the SELECT (PESSIMISTIC_READ maps to a shared lock on MySQL), typically for balances, inventory and seat booking.',
    'Job queues in MySQL 8 use SELECT ... FOR UPDATE SKIP LOCKED so several worker instances can each grab different pending rows without blocking each other.',
    'Deadlocks reach Java as SQLException with error code 1213 / SQLState 40001; Spring translates them into a subclass of PessimisticLockingFailureException (which subclass depends on the Spring version). Teams retry with Spring Retry\'s @Retryable around the @Transactional method, and use SHOW ENGINE INNODB STATUS to read the latest deadlock report.',
    '@Transactional(readOnly = true) lets Spring/Hibernate skip dirty checking and lets the MySQL driver mark the transaction read-only, a common optimisation for query-only service methods.',
  ],
  interview: [
    {
      q: 'What is autocommit in MySQL, and how do START TRANSACTION and SET autocommit = 0 differ?',
      a: 'Autocommit (on by default) commits every statement as soon as it succeeds, so each statement is its own transaction. START TRANSACTION (or BEGIN) opens an explicit transaction: autocommit is suspended until COMMIT or ROLLBACK, then the session returns to autocommit mode. SET autocommit = 0 switches the session mode: every statement belongs to an open transaction until you COMMIT or ROLLBACK, and the next statement automatically starts a new one; setting it back to 1 commits any open work. JDBC\'s setAutoCommit(false), used by Spring\'s @Transactional, corresponds to the second mode.',
      followUps: ['What happens to an open transaction when the connection is closed?', 'Which statements cause an implicit commit in MySQL?'],
    },
    {
      q: 'Explain the isolation levels and the anomalies each one prevents. What is MySQL\'s default?',
      a: 'READ UNCOMMITTED allows dirty reads (seeing uncommitted data). READ COMMITTED prevents dirty reads, but a row read twice can change in between (non-repeatable read) and new matching rows can appear (phantoms). REPEATABLE READ prevents dirty and non-repeatable reads; in InnoDB, plain SELECTs read one snapshot for the whole transaction, and locking reads use next-key locks that block phantom inserts. SERIALIZABLE behaves as if transactions ran one after another; in InnoDB plain SELECTs become shared locking reads when autocommit is off. MySQL InnoDB\'s default is REPEATABLE READ (PostgreSQL, Oracle and SQL Server default to READ COMMITTED). Check it with SELECT @@transaction_isolation.',
      followUps: ['What is MVCC?', 'Can REPEATABLE READ in InnoDB still suffer a lost update with plain SELECT then UPDATE?'],
    },
    {
      q: 'What is a deadlock in MySQL and how do you handle it in a Java application?',
      a: 'Two transactions each hold a lock the other needs, for example A updates account 1 then 2 while B updates account 2 then 1. InnoDB detects the cycle immediately, rolls back the cheaper transaction, and returns ERROR 1213 (40001) "Deadlock found when trying to get lock; try restarting transaction" to it. Because the victim is fully rolled back, the application must retry the whole unit of work, typically 3 times with a small random back-off (Spring Retry around the @Transactional method, never inside it). To reduce deadlocks: access rows in a consistent order (lower id first), keep transactions short, index the columns used in WHERE so fewer rows are locked, and avoid user interaction inside transactions. SHOW ENGINE INNODB STATUS shows the latest deadlock.',
      followUps: ['Why must the retry wrap the transaction and not run inside it?', 'What is the difference between ERROR 1213 and ERROR 1205?'],
    },
    {
      q: 'When would you use SELECT ... FOR UPDATE instead of optimistic locking?',
      a: 'FOR UPDATE (pessimistic locking) locks the rows when you read them, so other writers wait until you commit. It suits short transactions on "hot" rows where conflicts are frequent and a retry is expensive or unacceptable: account balances, stock of a popular item, seat booking, picking jobs from a queue (with SKIP LOCKED). Optimistic locking (a version column, JPA @Version) takes no locks and detects conflicts at UPDATE time, which suits web forms and rarely conflicting edits where holding locks across user think-time is impossible. FOR UPDATE must run inside a transaction (with autocommit on, the lock is released immediately) and should use an indexed WHERE, otherwise InnoDB locks every row it scans.',
      followUps: ['What do NOWAIT and SKIP LOCKED do?', 'How does Spring Data JPA issue a FOR UPDATE query?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which command makes the changes of the current MySQL transaction permanent?',
      options: ['SAVEPOINT', 'ROLLBACK', 'COMMIT', 'START TRANSACTION'], answer: 2,
      explanation: 'COMMIT ends the transaction and makes its changes durable and visible to others.',
      whyWrong: ['SAVEPOINT only marks a point inside the transaction.', 'ROLLBACK undoes the changes.', '', 'START TRANSACTION begins a transaction; it does not save anything.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default transaction isolation level of MySQL\'s InnoDB engine?',
      options: ['READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE', 'REPEATABLE READ'], answer: 3,
      explanation: 'InnoDB defaults to REPEATABLE READ (SELECT @@transaction_isolation returns REPEATABLE-READ).',
      whyWrong: ['That is the weakest level and is not the default.', 'That is the default in PostgreSQL, Oracle and SQL Server, not MySQL.', 'SERIALIZABLE must be set explicitly.', ''],
    },
    {
      difficulty: 'BASIC', question: 'In a normal MySQL session (autocommit = 1, no START TRANSACTION), Meera\'s balance is 1000.00. What does the SELECT return?',
      code: `UPDATE account SET balance = balance + 100 WHERE id = 3;
ROLLBACK;
SELECT balance FROM account WHERE id = 3;`,
      options: ['1100.00', '1000.00', 'NULL', 'An error: no transaction to roll back'], answer: 0,
      explanation: 'With autocommit on, the UPDATE was committed as soon as it ran. The ROLLBACK has nothing to undo (MySQL does not raise an error for that).',
      whyWrong: ['', 'That would need START TRANSACTION (or autocommit = 0) before the UPDATE.', 'The balance column is not touched by ROLLBACK.', 'MySQL accepts a ROLLBACK with no open transaction.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Balances: Asha (1) 5000, Ravi (2) 2000, Meera (3) 1000. What does the final SELECT return?',
      code: `START TRANSACTION;
UPDATE account SET balance = balance - 200 WHERE id = 1;
SAVEPOINT s1;
UPDATE account SET balance = balance + 200 WHERE id = 2;
ROLLBACK TO SAVEPOINT s1;
UPDATE account SET balance = balance + 200 WHERE id = 3;
COMMIT;
SELECT id, balance FROM account ORDER BY id;`,
      options: ['4800, 2200, 1000', '4800, 2000, 1200', '5000, 2000, 1000', '4800, 2200, 1200'], answer: 1,
      explanation: 'ROLLBACK TO SAVEPOINT s1 undoes only Ravi\'s +200; the transaction continues, Meera gets +200, and COMMIT keeps Asha −200 and Meera +200.',
      whyWrong: ['Ravi\'s update was undone, and Meera\'s update happened after the savepoint rollback.', '', 'ROLLBACK TO SAVEPOINT does not end or undo the whole transaction.', 'Ravi\'s +200 was rolled back to the savepoint.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Balances: Asha (1) 5000, Ravi (2) 2000. What does the SELECT return?',
      code: `START TRANSACTION;
UPDATE account SET balance = 0 WHERE id = 1;
SAVEPOINT s1;
UPDATE account SET balance = 0 WHERE id = 2;
ROLLBACK TO SAVEPOINT s1;
ROLLBACK;
SELECT id, balance FROM account WHERE id IN (1, 2) ORDER BY id;`,
      options: ['0, 2000', '0, 0', '5000, 2000', '5000, 0'], answer: 2,
      explanation: 'The final plain ROLLBACK undoes the whole transaction, including the work before the savepoint. Both balances are unchanged.',
      whyWrong: ['That would be the state after ROLLBACK TO SAVEPOINT followed by COMMIT.', 'Both updates were undone.', '', 'Ravi\'s update was undone first by the savepoint rollback, and Asha\'s by the full ROLLBACK.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Inside START TRANSACTION you run an UPDATE, then ALTER TABLE account ADD COLUMN note VARCHAR(20), then ROLLBACK. What happens to the UPDATE in MySQL?',
      options: ['It is rolled back with the ALTER TABLE', 'It is rolled back, but the ALTER TABLE stays', 'It stays: the ALTER TABLE caused an implicit commit before running', 'MySQL rejects ALTER TABLE inside a transaction'], answer: 2,
      explanation: 'DDL statements commit the current transaction implicitly before they execute (and cannot themselves be rolled back), so the UPDATE is already permanent.',
      whyWrong: ['DDL is not transactional in MySQL.', 'The UPDATE was committed by the implicit commit.', '', 'MySQL allows it; it just commits first.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Session A ran START TRANSACTION; SELECT * FROM account WHERE id = 1 FOR UPDATE; and has not committed. Session B now runs UPDATE account SET balance = 0 WHERE id = 1; What happens to B?',
      options: [
        'B\'s update succeeds immediately and A sees the new value',
        'B waits until A commits or rolls back (or fails after innodb_lock_wait_timeout with ERROR 1205)',
        'B fails immediately with ERROR 1213',
        'B\'s update is silently ignored',
      ], answer: 1,
      explanation: 'FOR UPDATE holds an exclusive lock on row 1 until A\'s transaction ends. B blocks; after 50 seconds by default it gets ERROR 1205 (Lock wait timeout exceeded).',
      whyWrong: ['The row is locked by A.', '', 'ERROR 1213 is for deadlocks (a cycle of waits); this is a simple wait.', 'MySQL never silently ignores a blocked UPDATE.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Under InnoDB REPEATABLE READ, transaction A runs SELECT balance FROM account WHERE id = 1 (sees 5000). Session B then updates it to 3000 and commits. A runs the same plain SELECT again. What does A see?',
      options: ['3000', 'NULL', 'An error: the row changed', '5000'], answer: 3,
      explanation: 'In REPEATABLE READ, plain (non-locking) SELECTs in a transaction read the snapshot taken at the first read, so A still sees 5000. A locking read (FOR UPDATE) or an UPDATE would see the latest committed value 3000.',
      whyWrong: ['That is what READ COMMITTED would show.', 'The row still exists.', 'InnoDB does not raise an error; it serves the old version from the undo log.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Your Spring Boot service sometimes logs "ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction". What is the best response?',
      options: [
        'Switch every transaction to SERIALIZABLE',
        'Retry the whole transaction a few times with back-off, and lock rows in a consistent order to make deadlocks rarer',
        'Catch the exception and continue, because MySQL already retried',
        'Disable autocommit in MySQL',
      ], answer: 1,
      explanation: 'InnoDB rolled the victim transaction back completely, so it must be retried from the start (e.g. Spring Retry around the @Transactional method). Consistent lock ordering and short transactions reduce how often it happens.',
      whyWrong: ['SERIALIZABLE adds more locking and usually more deadlocks.', '', 'MySQL does not retry; the victim\'s work is gone.', 'Autocommit is unrelated; @Transactional already disables it.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which SQL does Spring Data JPA/Hibernate generate on MySQL for a repository method annotated with @Lock(LockModeType.PESSIMISTIC_WRITE)?',
      options: [
        'SELECT ... FOR UPDATE',
        'LOCK TABLES account WRITE',
        'SELECT ... with an extra version check in WHERE',
        'SET TRANSACTION ISOLATION LEVEL SERIALIZABLE',
      ], answer: 0,
      explanation: 'PESSIMISTIC_WRITE adds FOR UPDATE to the query, locking the selected rows until the transaction ends. It therefore needs an active @Transactional.',
      whyWrong: ['', 'Hibernate locks rows, not whole tables.', 'That describes optimistic locking (@Version).', 'The lock mode does not change the isolation level.'],
    },
  ],
  keyDefinitions: [
    { term: 'Transaction', meaning: 'A group of statements that succeed or fail as one unit (START TRANSACTION ... COMMIT/ROLLBACK).' },
    { term: 'Autocommit', meaning: 'MySQL default mode in which every statement is committed immediately.' },
    { term: 'SAVEPOINT', meaning: 'A named point inside a transaction; ROLLBACK TO SAVEPOINT undoes only the work after it.' },
    { term: 'Implicit commit', meaning: 'A commit MySQL performs automatically before DDL and some other statements.' },
    { term: 'Isolation level', meaning: 'How much concurrent transactions can see of each other: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ (InnoDB default), SERIALIZABLE.' },
    { term: 'MVCC', meaning: 'Multi-version concurrency control: readers see an older committed row version from the undo log instead of waiting for writers.' },
    { term: 'Locking read', meaning: 'SELECT ... FOR UPDATE / FOR SHARE: reads the latest data and locks the rows until the transaction ends.' },
    { term: 'Deadlock', meaning: 'A cycle of transactions waiting for each other\'s locks; InnoDB rolls one back with ERROR 1213.' },
  ],
  importantNotes: [
    'MySQL autocommit is ON by default: an UPDATE outside a transaction cannot be rolled back.',
    'START TRANSACTION / BEGIN, COMMIT, ROLLBACK, SAVEPOINT, ROLLBACK TO SAVEPOINT.',
    'DDL (CREATE, ALTER, DROP, TRUNCATE) commits the open transaction implicitly.',
    'InnoDB default isolation: REPEATABLE READ. Check with SELECT @@transaction_isolation.',
    'FOR UPDATE locks only inside a transaction; use an indexed WHERE so InnoDB locks few rows.',
    'Deadlock (ERROR 1213) = whole transaction rolled back: retry it. Lock wait timeout (ERROR 1205) = only the statement rolled back by default.',
    'The SET TRANSACTION, @@ variables, FOR SHARE, NOWAIT and SKIP LOCKED lines in the syntax block are MySQL syntax shown for reference; the course\'s checker (H2) does not run them.',
    'The runnable example was verified with a variant of the course\'s checker that handles START TRANSACTION/COMMIT/ROLLBACK the MySQL way on one connection; written with BEGIN it gives the same output on the standard checker.',
  ],
  quickRevision: [
    'START TRANSACTION → statements → COMMIT (keep) or ROLLBACK (undo).',
    'SAVEPOINT sp / ROLLBACK TO SAVEPOINT sp = partial undo, transaction stays open.',
    'ACID: Atomicity, Consistency, Isolation, Durability (JDBC side in Module 9).',
    'Autocommit on by default; @Transactional = setAutoCommit(false) + commit/rollback.',
    'Isolation: RU < RC < RR (InnoDB default) < SERIALIZABLE.',
    'FOR UPDATE = exclusive row lock; FOR SHARE = shared lock; SKIP LOCKED for queues.',
    'Deadlock 1213 → retry the whole transaction; lock rows in a fixed order.',
    'DDL causes an implicit commit.',
  ],
}
