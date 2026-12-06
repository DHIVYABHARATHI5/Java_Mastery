import type { Lesson } from '../types'

export const deleteStatement: Lesson = {
  slug: 'm10-delete',
  readMinutes: 19,
  kidExplanation:
    'Think of your drawing book. If one drawing has gone wrong, you tear out just that page: that is DELETE with a WHERE. If you want an empty book, you can tear out every page one by one (DELETE without WHERE), or you can swap it for a brand-new empty book with the same cover in one go (TRUNCATE). Throwing the whole book in the bin, cover and all, is DROP. And sometimes, instead of tearing a page, you just fold it so nobody sees it but you can unfold it later: that is a "soft delete".',
  simplerExplanation:
    'DELETE removes rows that match a condition. Like clearing old messages on your phone: "delete all messages older than one year" removes only those. Another example: a library removes damaged books from its catalogue (DELETE WHERE condition = \'damaged\'), but if it wants to keep a record, it just marks them "withdrawn" and hides them from the search screen (soft delete).',
  definition:
    'DELETE removes rows from a table. WHERE chooses which rows go; without WHERE, all rows are removed but the table remains. DELETE is DML: it is logged row by row, fires DELETE triggers, respects foreign keys and can be rolled back inside a transaction. TRUNCATE TABLE empties a table quickly as a DDL operation, and DROP TABLE removes the table itself.',
  why: [
    'Applications delete data all the time: remove a cart item, cancel a draft, purge expired sessions or old logs.',
    'Choosing between DELETE, TRUNCATE and DROP decides whether you can roll back, whether ids restart, and how long the table is locked.',
    'Foreign keys decide whether deleting a parent row is blocked, cascades to children, or leaves NULLs, so you must know the rules before deleting.',
    'Many real systems never physically delete business data (orders, users) and use soft delete for audits, undo and legal reasons; JPA/Hibernate supports this directly.',
  ],
  realWorld: {
    title: 'Clearing out an e-commerce database',
    text: 'Every night a job removes expired carts: DELETE FROM cart WHERE updated_at < NOW() - INTERVAL 30 DAY LIMIT 5000, repeated until nothing is left, so the table is never locked for long. When a customer closes an account, the user row is not removed: it is marked is_deleted = 1, so past orders and invoices still point to a valid customer. In the test environment, the QA team runs TRUNCATE TABLE on scratch tables before each test run because it is instant and resets the ids.',
  },
  internal: [
    'DELETE finds matching rows (using an index if possible), locks each row (InnoDB row locks until COMMIT), writes the old row to the undo log (so ROLLBACK can restore it) and marks the row as deleted. The space is reused later; the file does not shrink by itself.',
    'For every deleted row, foreign keys that point at it are checked: ON DELETE RESTRICT / NO ACTION (the default) blocks the delete with MySQL\'s ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails; CASCADE deletes the child rows too; SET NULL clears the child\'s FK column. (The keys and constraints lesson covers these rules in detail.)',
    'DELETE without WHERE removes rows one by one: slow on big tables, big undo log, but it can be rolled back and the AUTO_INCREMENT counter keeps its value.',
    'TRUNCATE TABLE drops and recreates the table internally: very fast, resets AUTO_INCREMENT, does not fire DELETE triggers, causes an implicit COMMIT (so it cannot be rolled back in MySQL) and fails on InnoDB if another table has a foreign key referencing it.',
    'DROP TABLE removes the data, the structure, its indexes and triggers. It also commits implicitly.',
    'MySQL allows ORDER BY and LIMIT on a single-table DELETE. Deleting in batches keeps each transaction small, reduces lock time and replication lag, and avoids a huge undo log.',
    'MySQL cannot DELETE from a table while a subquery in the same statement reads that same table (ERROR 1093). Use a JOIN-based multi-table DELETE or a derived table instead.',
  ],
  syntax: {
    language: 'sql',
    code: `DELETE FROM table_name WHERE condition;      -- remove matching rows
DELETE FROM table_name;                      -- remove ALL rows, keep the table
TRUNCATE TABLE table_name;                   -- empty the table fast (DDL)
DROP TABLE table_name;                       -- remove the table itself

-- MySQL: delete oldest rows in batches
DELETE FROM audit_log WHERE created_at < '2024-01-01' ORDER BY id LIMIT 1000;

-- MySQL multi-table DELETE with JOIN (MySQL syntax, shown for reference;
-- the course checker's H2 engine does not support this form)
DELETE o
FROM orders o
JOIN customer c ON c.id = o.customer_id
WHERE c.is_test = 1;

-- soft delete instead of DELETE
UPDATE customer SET is_deleted = 1 WHERE id = ?;`,
    note: 'Habit: write the statement as SELECT * FROM ... WHERE ... first, check the rows and the count, then change SELECT * to DELETE without touching the WHERE clause.',
  },
  example: {
    title: 'Safe deletes, subquery deletes, batches, soft delete and DELETE vs TRUNCATE',
    language: 'sql',
    code: `CREATE TABLE customer (
  id         INT PRIMARY KEY,
  name       VARCHAR(30) NOT NULL,
  is_test    TINYINT NOT NULL DEFAULT 0,
  is_deleted TINYINT NOT NULL DEFAULT 0
);
CREATE TABLE orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  status      VARCHAR(10) NOT NULL,
  amount      DECIMAL(10,2) NOT NULL
);
INSERT INTO customer (id, name, is_test) VALUES
  (1, 'Kavya Reddy', 0), (2, 'QA Bot', 1), (3, 'Daniel Brooks', 0);
INSERT INTO orders (customer_id, status, amount) VALUES
  (1, 'PAID', 1200), (1, 'CANCELLED', 300), (2, 'PAID', 10), (3, 'EXPIRED', 450),
  (3, 'EXPIRED', 990), (1, 'EXPIRED', 75), (3, 'PAID', 2500), (2, 'CANCELLED', 5);
-- @echo -- 1. look before you delete: same WHERE, as a SELECT
SELECT id, status FROM orders WHERE status = 'CANCELLED' ORDER BY id;
DELETE FROM orders WHERE status = 'CANCELLED';
-- @echo -- 2. delete with a subquery: orders of test accounts
DELETE FROM orders WHERE customer_id IN (SELECT id FROM customer WHERE is_test = 1);
-- @echo -- 3. delete in small batches (MySQL LIMIT): repeat until 0
DELETE FROM orders WHERE status = 'EXPIRED' LIMIT 2;
DELETE FROM orders WHERE status = 'EXPIRED' LIMIT 2;
DELETE FROM orders WHERE status = 'EXPIRED' LIMIT 2;
-- @echo -- 4. soft delete: hide the customer, keep the row
UPDATE customer SET is_deleted = 1 WHERE id = 2;
SELECT id, name FROM customer WHERE is_deleted = 0 ORDER BY id;
SELECT id, customer_id, status, amount FROM orders ORDER BY id;
-- @echo -- 5. DELETE keeps the AUTO_INCREMENT counter, TRUNCATE resets it
DELETE FROM orders;
INSERT INTO orders (customer_id, status, amount) VALUES (1, 'PAID', 99);
SELECT id FROM orders;
TRUNCATE TABLE orders;
INSERT INTO orders (customer_id, status, amount) VALUES (1, 'PAID', 99);
SELECT id FROM orders;`,
    output: `Query OK, 3 rows affected

Query OK, 8 rows affected

-- 1. look before you delete: same WHERE, as a SELECT
+----+-----------+
| id | status    |
+----+-----------+
|  2 | CANCELLED |
|  8 | CANCELLED |
+----+-----------+
2 rows in set

Query OK, 2 rows affected

-- 2. delete with a subquery: orders of test accounts
Query OK, 1 row affected

-- 3. delete in small batches (MySQL LIMIT): repeat until 0
Query OK, 2 rows affected

Query OK, 1 row affected

Query OK, 0 rows affected

-- 4. soft delete: hide the customer, keep the row
Query OK, 1 row affected

+----+---------------+
| id | name          |
+----+---------------+
|  1 | Kavya Reddy   |
|  3 | Daniel Brooks |
+----+---------------+
2 rows in set

+----+-------------+--------+---------+
| id | customer_id | status | amount  |
+----+-------------+--------+---------+
|  1 |           1 | PAID   | 1200.00 |
|  7 |           3 | PAID   | 2500.00 |
+----+-------------+--------+---------+
2 rows in set

-- 5. DELETE keeps the AUTO_INCREMENT counter, TRUNCATE resets it
Query OK, 2 rows affected

Query OK, 1 row affected

+----+
| id |
+----+
|  9 |
+----+
1 row in set

Query OK, 1 row affected

+----+
| id |
+----+
|  1 |
+----+
1 row in set`,
    lineByLine: [
      { lines: '1-6', text: 'customer has two flags: is_test marks QA accounts, is_deleted is the soft-delete flag (0 = visible).' },
      { lines: '7-12', text: 'orders uses an AUTO_INCREMENT id, so we can see what DELETE and TRUNCATE do to the counter at the end.' },
      { lines: '13-17', text: 'Seed data: 3 customers and 8 orders (ids 1–8): 3 PAID, 2 CANCELLED, 3 EXPIRED.' },
      { lines: '18', text: '"-- @echo" lines are labels printed by this course\'s checker; MySQL treats them as comments.' },
      { lines: '19', text: 'The safe habit: run a SELECT with exactly the WHERE you plan to delete with, and check what comes back (orders 2 and 8).' },
      { lines: '20', text: 'Same WHERE, now as DELETE: 2 rows affected, matching the preview.' },
      { lines: '22', text: 'The subquery finds the test customers (id 2). Only order 3 is left for that customer (order 8 was already deleted), so 1 row is affected.' },
      { lines: '24-26', text: 'Batch deletion with LIMIT 2: 2 rows, then 1 row, then 0, which tells the job to stop. LIMIT without ORDER BY deletes any 2 matching rows; add ORDER BY id when the order matters.' },
      { lines: '28', text: 'Soft delete is just an UPDATE: the QA Bot row stays in the table but is flagged.' },
      { lines: '29', text: 'Every normal query must now filter is_deleted = 0. Hibernate\'s @SQLRestriction adds this filter for you.' },
      { lines: '30', text: 'Only the two PAID orders of real customers remain.' },
      { lines: '32-34', text: 'DELETE without WHERE empties the table, but the AUTO_INCREMENT counter continues: the next id is 9.' },
      { lines: '35-37', text: 'TRUNCATE empties the table AND resets the counter, so the next id is 1. The checker prints nothing for TRUNCATE; the mysql client would print "Query OK, 0 rows affected".' },
    ],
  },
  execution: [
    'Tables are created; 3 customers and 8 orders are inserted.',
    'Preview SELECT returns orders 2 and 8; the DELETE with the same WHERE removes exactly those.',
    'The subquery returns customer 2; its remaining order (3) is deleted.',
    'EXPIRED orders 4, 5, 6 are removed in batches of at most 2: 2 rows, 1 row, 0 rows.',
    'The soft delete sets is_deleted = 1 for customer 2; the filtered SELECT shows only customers 1 and 3.',
    'The orders table now holds orders 1 and 7.',
    'DELETE FROM orders removes both rows; a new insert gets id 9 because the counter was not reset.',
    'TRUNCATE TABLE orders recreates the table; the next insert gets id 1.',
  ],
  diagram: {
    title: 'DELETE vs TRUNCATE vs DROP, and what happens to child rows',
    ascii: `                     DELETE (no WHERE)   TRUNCATE TABLE        DROP TABLE
  ─────────────────  ─────────────────   ───────────────────   ──────────────────
  type               DML                 DDL                   DDL
  removes            rows (one by one)   all rows (recreate)   rows + structure
  WHERE allowed      yes                 no                    no
  ROLLBACK possible  yes (in a txn)      no (implicit COMMIT)  no (implicit COMMIT)
  AUTO_INCREMENT     keeps counting      reset to 1            table is gone
  DELETE triggers    fire                do not fire           dropped with table
  speed (big table)  slow                very fast             very fast
  referenced by FK   checked per row     fails (ERROR 1701)    fails unless child dropped

  Parent delete:  DELETE FROM customer WHERE id = 1
     customer(1) ◀── orders.customer_id = 1
        ON DELETE RESTRICT (default) → ERROR 1451, nothing deleted
        ON DELETE CASCADE            → child orders deleted too
        ON DELETE SET NULL           → orders.customer_id becomes NULL

  Soft delete:  row stays ──▶ is_deleted = 1 ──▶ hidden by WHERE is_deleted = 0`,
  },
  mistakes: [
    { mistake: 'Running DELETE without WHERE (or with the WHERE line not selected in the SQL editor).', fix: 'Preview with SELECT, work inside START TRANSACTION and check the count before COMMIT, and enable sql_safe_updates for manual sessions (it rejects DELETE without a key in WHERE or a LIMIT).' },
    { mistake: 'Using TRUNCATE when you might need to undo.', fix: 'TRUNCATE commits implicitly in MySQL and cannot be rolled back. Use DELETE inside a transaction if you need that safety (and take a backup before big clean-ups).' },
    { mistake: 'Deleting millions of rows in one statement on a live system.', fix: 'Delete in batches (DELETE ... WHERE ... ORDER BY id LIMIT 5000) in a loop, committing each batch, to keep locks short and replication lag low. For whole-period purges, table partitioning with DROP PARTITION is even faster.' },
    { mistake: 'Adding ON DELETE CASCADE everywhere "to make deletes work".', fix: 'One DELETE can then silently remove large amounts of related data. Prefer RESTRICT for important business data and delete or archive children explicitly (or use soft delete).' },
    { mistake: 'Implementing soft delete and forgetting the filter in one query or report.', fix: 'Centralise the filter (Hibernate @SQLRestriction / @SoftDelete, a database view, or Spring Data Specifications) and add an index that includes the flag if the table is large.' },
    { mistake: 'Writing DELETE FROM employee WHERE id IN (SELECT id FROM employee WHERE ...) in MySQL.', fix: 'MySQL refuses with ERROR 1093 because the subquery reads the target table. Put the condition directly in WHERE, or use a multi-table DELETE with a JOIN.' },
  ],
  realTimeUsage: [
    'Spring Data: repository.deleteById(id) first loads the entity with a SELECT and then issues DELETE FROM customer WHERE id = ?, so entity lifecycle callbacks and cascades run. A derived deleteByStatus(...) also loads each entity and deletes them one by one; for bulk deletes write @Modifying @Query("delete from Order o where o.status = :status") inside @Transactional.',
    'Soft delete in Hibernate 6: annotate the entity with @SQLDelete(sql = "UPDATE customer SET is_deleted = 1 WHERE id = ?") so repository.delete() runs an UPDATE, and @SQLRestriction("is_deleted = 0") so every query filters deleted rows. Older Hibernate versions use @Where(clause = "is_deleted = 0") (deprecated since 6.3), and Hibernate 6.4+ also offers a built-in @SoftDelete annotation.',
    'JPA cascades are separate from database cascades: @OneToMany(cascade = CascadeType.REMOVE, orphanRemoval = true) makes Hibernate issue DELETEs for children itself, while ON DELETE CASCADE in the DDL makes MySQL do it. Mixing them without care leads to surprises; foreign key columns should be indexed either way so these checks are fast.',
    'Scheduled clean-up jobs (@Scheduled in Spring) purge expired tokens, sessions and logs in batches with DELETE ... LIMIT, looping until the affected count is 0.',
    'Integration tests often reset tables with TRUNCATE (or @Sql scripts / Testcontainers fresh databases) so ids and data are predictable for every test.',
    'GDPR "right to be forgotten" requests are usually handled by anonymising or hard-deleting personal columns while keeping the order and invoice rows for accounting.',
  ],
  interview: [
    {
      q: 'What is the difference between DELETE, TRUNCATE and DROP in MySQL?',
      a: 'DELETE is DML: it removes the rows matching an optional WHERE clause one by one, fires DELETE triggers, checks foreign keys per row, can be rolled back inside a transaction and keeps the AUTO_INCREMENT counter. TRUNCATE TABLE is DDL: it removes all rows by recreating the table, is much faster, resets AUTO_INCREMENT, fires no triggers, causes an implicit commit (no rollback) and fails if another InnoDB table references it with a foreign key. DROP TABLE removes the table structure, data, indexes and triggers completely, also with an implicit commit.',
      followUps: ['Which of them can be rolled back in MySQL?', 'Why does TRUNCATE fail on a table referenced by a foreign key?'],
    },
    {
      q: 'What is soft delete, and how do you implement it with Spring Boot and Hibernate?',
      a: 'Instead of removing the row, you set a flag (is_deleted = 1, or a deleted_at timestamp) and make all normal queries ignore flagged rows. It keeps history for audits, allows undo, and keeps foreign keys from orders/invoices valid. With Hibernate 6: @SQLDelete(sql = "UPDATE customer SET is_deleted = 1 WHERE id = ?") turns repository.delete() into that UPDATE, and @SQLRestriction("is_deleted = 0") (earlier @Where) adds the filter to every query and association; Hibernate 6.4+ also has @SoftDelete. Downsides: tables keep growing, UNIQUE constraints (e.g. email) must account for deleted rows, and native queries must remember the filter.',
      followUps: ['How do you keep an email UNIQUE when deleted users keep their rows?', 'How would you eventually purge soft-deleted data?'],
    },
    {
      q: 'How would you delete 50 million old rows from a busy production table?',
      a: 'Not in one statement: that holds locks for a long time, builds a huge undo log, and causes replication lag. Delete in batches: DELETE FROM audit_log WHERE created_at < ? ORDER BY id LIMIT 5000, commit, repeat until 0 rows (with a short pause between batches), making sure created_at or id is indexed. If the table is partitioned by date, ALTER TABLE ... DROP PARTITION removes a whole month instantly. If you keep only a small part of the table, it can be faster to copy the rows to keep into a new table and swap names. Archive first (INSERT ... SELECT into an archive table) if the data must be retained.',
      followUps: ['Why is LIMIT without ORDER BY risky with replication?', 'What does partitioning give you here?'],
    },
    {
      q: 'You try to delete a customer and MySQL returns ERROR 1451. What does it mean and what are your options?',
      a: 'ERROR 1451 (23000) "Cannot delete or update a parent row: a foreign key constraint fails" means child rows (e.g. orders) still reference this customer and the FK uses RESTRICT/NO ACTION (the default). Options: delete or reassign the children first in the same transaction; change the FK to ON DELETE CASCADE if children should disappear with the parent (or SET NULL if they may become orphans); or use soft delete so the parent row is never physically removed. Turning off foreign_key_checks to force it is not an option in production, because it leaves orphan rows.',
      followUps: ['What is the difference between RESTRICT and NO ACTION in MySQL?', 'Does JPA CascadeType.REMOVE use the database ON DELETE CASCADE?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does DELETE FROM orders; (no WHERE) do?',
      options: ['Removes the orders table', 'Removes all rows but keeps the table', 'Fails because WHERE is mandatory', 'Removes only the first row'], answer: 1,
      explanation: 'Without WHERE every row matches, so all rows are deleted. The table and its structure remain.',
      whyWrong: ['Removing the table is DROP TABLE.', '', 'WHERE is optional (only safe-updates mode would reject it).', 'There is no "first row" behaviour.'],
    },
    {
      difficulty: 'BASIC', question: 'Which command can be rolled back when run inside START TRANSACTION in MySQL?',
      options: ['TRUNCATE TABLE orders', 'DROP TABLE orders', 'DELETE FROM orders WHERE id = 5', 'All three'], answer: 2,
      explanation: 'DELETE is DML and is undone by ROLLBACK. TRUNCATE and DROP are DDL and cause an implicit commit in MySQL.',
      whyWrong: ['TRUNCATE commits implicitly.', 'DROP commits implicitly.', '', 'Only DELETE can be rolled back.'],
    },
    {
      difficulty: 'BASIC', question: 'What is a "soft delete"?',
      options: ['Deleting rows slowly in batches', 'A DELETE that ignores foreign keys', 'A TRUNCATE that keeps AUTO_INCREMENT', 'Marking a row as deleted with a flag instead of removing it'], answer: 3,
      explanation: 'Soft delete sets a column such as is_deleted = 1 (or deleted_at) and queries filter those rows out. The row stays in the table.',
      whyWrong: ['Batch deletion still removes rows physically.', 'Foreign keys are never ignored by a normal DELETE.', 'That is not a real feature.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'orders has 8 rows: amounts 1200, 300, 10, 450, 990, 75, 2500, 5 with statuses PAID, CANCELLED, PAID, EXPIRED, EXPIRED, EXPIRED, PAID, CANCELLED. How many rows remain?',
      code: `DELETE FROM orders WHERE amount < 100 OR status = 'CANCELLED';
SELECT COUNT(*) FROM orders;`,
      options: ['3', '5', '6', '4'], answer: 3,
      explanation: 'amount < 100 matches 10, 75 and 5; CANCELLED matches 300 and 5. The union is 4 rows (the 5 order matches both), so 8 − 4 = 4 remain.',
      whyWrong: ['That would mean 5 rows were deleted; the 5-amount order is counted twice.', 'That counts only the amount condition.', 'That counts only the CANCELLED condition.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'emp.dept_id references dept(id) ON DELETE CASCADE; badge.emp_id references emp(id) ON DELETE SET NULL. Data: dept 1, 2; emp 10 (dept 1), 11 (dept 1), 12 (dept 2); badge 100 (emp 10), 101 (emp 12). What does the SELECT return?',
      code: `DELETE FROM dept WHERE id = 1;
SELECT (SELECT COUNT(*) FROM emp) AS emps,
       (SELECT COUNT(*) FROM badge) AS badges,
       (SELECT COUNT(*) FROM badge WHERE emp_id IS NULL) AS orphan_badges;`,
      options: ['emps 1, badges 2, orphan_badges 1', 'emps 3, badges 2, orphan_badges 0', 'emps 1, badges 1, orphan_badges 0', 'ERROR 1451, nothing deleted'], answer: 0,
      explanation: 'Deleting dept 1 cascades to emp 10 and 11. Deleting emp 10 sets badge 100\'s emp_id to NULL; the badge row stays. Left: 1 employee, 2 badges, 1 with NULL emp_id.',
      whyWrong: ['', 'CASCADE removes the employees of dept 1.', 'SET NULL keeps the badge row and only clears its emp_id.', 'ERROR 1451 happens only with RESTRICT/NO ACTION.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'orders has AUTO_INCREMENT and its last id was 8. What id does the new row get?',
      code: `DELETE FROM orders;
INSERT INTO orders (customer_id, status, amount) VALUES (1, 'PAID', 99);
SELECT id FROM orders;`,
      options: ['1', '9', '0', 'NULL'], answer: 1,
      explanation: 'DELETE removes rows but does not reset the AUTO_INCREMENT counter, so the next id is 9. TRUNCATE TABLE would reset it to 1.',
      whyWrong: ['That is what happens after TRUNCATE.', '', 'AUTO_INCREMENT values start at 1, and the counter is not reset.', 'An AUTO_INCREMENT primary key is never NULL.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why do teams delete large amounts of old data with a loop of DELETE ... WHERE created_at < ? ORDER BY id LIMIT 5000 instead of one big DELETE?',
      options: [
        'MySQL cannot delete more than 5000 rows per statement',
        'Each batch is a short transaction: locks are held briefly, the undo log stays small and replicas do not fall far behind',
        'LIMIT makes MySQL skip foreign key checks',
        'One big DELETE cannot be rolled back',
      ], answer: 1,
      explanation: 'A single huge DELETE holds row locks for its whole duration, builds a large undo log and replicates as one long event. Small batches avoid all three. ORDER BY makes the batches deterministic.',
      whyWrong: ['There is no such limit.', '', 'Foreign keys are always checked.', 'A big DELETE can be rolled back; it is just slow and painful to do so.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about TRUNCATE TABLE in MySQL (InnoDB) is FALSE?',
      options: [
        'It resets the AUTO_INCREMENT counter',
        'It does not fire DELETE triggers',
        'It can be rolled back if run inside START TRANSACTION',
        'It fails if another table has a foreign key referencing this table',
      ], answer: 2,
      explanation: 'TRUNCATE is DDL and causes an implicit commit, so it cannot be rolled back. The other three statements are true.',
      whyWrong: ['True: the counter restarts.', 'True: no row-by-row delete happens, so no DELETE triggers fire.', '', 'True: MySQL refuses with ERROR 1701 (Cannot truncate a table referenced in a foreign key constraint).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which Hibernate 6 mapping implements soft delete so that repository.delete(customer) runs an UPDATE and queries skip deleted rows?',
      options: [
        '@Transient on the is_deleted field',
        '@SQLDelete(sql = "UPDATE customer SET is_deleted = 1 WHERE id = ?") plus @SQLRestriction("is_deleted = 0")',
        'cascade = CascadeType.REMOVE on all relations',
        '@Version on the is_deleted field',
      ], answer: 1,
      explanation: '@SQLDelete replaces the DELETE statement Hibernate would issue; @SQLRestriction (formerly @Where) adds the filter to every query of the entity. Hibernate 6.4+ also offers @SoftDelete.',
      whyWrong: ['@Transient means the field is not stored at all.', '', 'CascadeType.REMOVE deletes children physically.', '@Version is for optimistic locking.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Before running a risky DELETE on production, which habit is MOST valuable?',
      options: [
        'Run the same WHERE as a SELECT (or SELECT COUNT(*)) first, then run the DELETE inside a transaction and check the affected count before COMMIT',
        'Always use TRUNCATE because it is faster',
        'Disable foreign_key_checks so the delete cannot fail',
        'Add LIMIT 1 to every DELETE',
      ], answer: 0,
      explanation: 'Previewing with the identical WHERE shows exactly which rows will go, and the transaction gives you a way back if the count is not what you expected.',
      whyWrong: ['', 'TRUNCATE removes everything and cannot be rolled back.', 'That allows orphan rows and corrupts data relationships.', 'It limits damage but also stops you deleting what you actually meant to.'],
    },
  ],
  keyDefinitions: [
    { term: 'DELETE', meaning: 'DML statement that removes the rows matching WHERE (or all rows); can be rolled back.' },
    { term: 'TRUNCATE TABLE', meaning: 'DDL that empties a table by recreating it; fast, resets AUTO_INCREMENT, implicit commit.' },
    { term: 'DROP TABLE', meaning: 'DDL that removes the table definition and all its data.' },
    { term: 'ON DELETE CASCADE', meaning: 'FK rule: deleting a parent row also deletes the child rows that reference it.' },
    { term: 'Soft delete', meaning: 'Marking a row as deleted (flag or timestamp) instead of physically removing it.' },
    { term: '@SQLDelete / @SQLRestriction', meaning: 'Hibernate annotations to replace the DELETE with an UPDATE and filter flagged rows (@Where in older versions).' },
    { term: 'Batch delete', meaning: 'Removing rows in limited chunks (LIMIT n) in a loop to keep transactions short.' },
  ],
  importantNotes: [
    'Preview with SELECT using the same WHERE, then DELETE.',
    'DELETE can be rolled back; TRUNCATE and DROP commit implicitly in MySQL.',
    'DELETE keeps the AUTO_INCREMENT counter; TRUNCATE resets it.',
    'Foreign keys: RESTRICT (default) blocks, CASCADE removes children, SET NULL clears the reference. See the keys and constraints lesson.',
    'MySQL refuses a DELETE whose subquery reads the same table (ERROR 1093).',
    'The multi-table DELETE ... JOIN in the syntax block is MySQL syntax shown for reference; the course\'s checker (H2) cannot run it.',
  ],
  quickRevision: [
    'DELETE FROM t WHERE cond;  (no WHERE = all rows)',
    'DELETE = DML, row by row, rollback OK, triggers fire, counter kept.',
    'TRUNCATE = DDL, fast, counter reset, no rollback, no triggers.',
    'DROP = table gone.',
    'Big purges: DELETE ... ORDER BY id LIMIT n in a loop.',
    'Soft delete: is_deleted flag + @SQLDelete + @SQLRestriction.',
  ],
}
