import type { Lesson } from '../types'

export const updateStatement: Lesson = {
  slug: 'm10-update',
  readMinutes: 20,
  kidExplanation:
    'Imagine your class marks sheet. The teacher finds a mistake: Ravi got 45 in maths, not 40. She does not throw the sheet away and write a new one; she finds Ravi\'s line and changes just that one number. UPDATE does the same in a database: it finds the right rows and changes some boxes in them. But if the teacher forgets to say whose marks to change and writes "make maths 45", EVERY child would get 45. That is why the "whose" part (WHERE) is so important.',
  simplerExplanation:
    'UPDATE means "change what is already there". Like editing a contact in your phone: you pick the contact (WHERE) and change the number (SET). Another example: a shop puts new price stickers on items. "All biscuits: increase price by 10%" changes many items at once; "item 1234: price 50" changes one. Forgetting which items to change would re-price the whole shop.',
  definition:
    'UPDATE changes column values in existing rows. SET lists the columns and their new values (constants or expressions using the current values), and WHERE chooses which rows change. Without WHERE, every row in the table is updated. The statement reports how many rows were affected, which applications use to detect "not found" and optimistic-locking conflicts.',
  why: [
    'Every "edit" or "status change" in an application is an UPDATE: change address, mark order SHIPPED, increase stock, reset password.',
    'Set-based updates (one statement for thousands of rows) are much faster than loading rows into Java, changing them and saving them one by one.',
    'The affected-row count tells you whether the row existed and whether another user changed it first (optimistic locking with a version column).',
    'A missing or wrong WHERE clause is one of the most damaging mistakes in production, so knowing the safety habits matters.',
  ],
  realWorld: {
    title: 'Annual appraisal in an HR system',
    text: 'After appraisals, HR raises salaries by rating: A gets 10%, B gets 5%, others 2%. Instead of editing 5,000 employees one at a time, one UPDATE with a CASE expression does it in a single statement inside a transaction. If two HR officers edit the same employee at the same time, a version column makes the second save fail instead of silently overwriting the first one\'s change.',
  },
  internal: [
    'MySQL finds the rows matching WHERE (using an index if one fits, otherwise scanning the table), locks each row it changes (InnoDB row locks, held until COMMIT), and writes the new values.',
    'The old version of each changed row is kept in the undo log, so the change can be rolled back and other transactions can still read the old value (MVCC).',
    'Expressions in SET use the row\'s current values: salary = salary * 1.10 reads the old salary and writes the new one. MySQL evaluates single-table SET assignments left to right, so SET a = a + 1, b = a gives b the NEW a (standard SQL would use the old value).',
    'Affected rows: the MySQL server counts only rows whose values really CHANGED. Setting a column to the value it already has counts as matched but not changed (the mysql client prints "Rows matched: 2  Changed: 1"). MySQL Connector/J by default returns the matched count to JDBC; with useAffectedRows=true it returns the changed count.',
    'Without a usable index on the WHERE column, InnoDB may lock many more rows than it changes (it locks what it scans), which hurts concurrency. Index the columns you update by.',
    'Updating a PRIMARY KEY or UNIQUE column re-checks the constraint; updating a column referenced by a FOREIGN KEY follows the ON UPDATE rule (RESTRICT by default).',
  ],
  syntax: {
    language: 'sql',
    code: `UPDATE table_name
SET col1 = value1, col2 = expression
WHERE condition;                       -- leave out WHERE = ALL rows!

-- MySQL-only extras on a single table
UPDATE task SET status = 'DONE' WHERE status = 'OPEN' ORDER BY created_at LIMIT 100;

-- MySQL multi-table UPDATE with JOIN (MySQL syntax, shown for reference;
-- the course checker's H2 engine does not support this form)
UPDATE employee e
JOIN department d ON d.name = e.dept
SET e.salary = e.salary + 500
WHERE d.location = 'Pune';

-- safe-updates mode: reject UPDATE/DELETE without a key in WHERE (or a LIMIT)
SET SESSION sql_safe_updates = 1;      -- or start the client with: mysql --safe-updates`,
    note: 'With sql_safe_updates = 1, "UPDATE employee SET salary = 0;" fails with MySQL\'s ERROR 1175 (HY000): You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column. MySQL Workbench turns this mode on by default.',
  },
  example: {
    title: 'Multi-column, CASE, subquery and optimistic-locking updates',
    language: 'sql',
    code: `CREATE TABLE department (
  name     VARCHAR(20) PRIMARY KEY,
  location VARCHAR(20) NOT NULL
);
CREATE TABLE employee (
  id      INT PRIMARY KEY,
  name    VARCHAR(30) NOT NULL,
  dept    VARCHAR(20) NOT NULL,
  salary  DECIMAL(10,2) NOT NULL,
  rating  CHAR(1) NOT NULL,
  version INT NOT NULL DEFAULT 0
);
INSERT INTO department VALUES ('IT', 'Pune'), ('HR', 'Delhi'), ('Sales', 'Pune');
INSERT INTO employee (id, name, dept, salary, rating) VALUES
  (1, 'Asha Rao', 'IT', 80000, 'A'),
  (2, 'Vikram Singh', 'HR', 50000, 'B'),
  (3, 'Meera Iyer', 'Sales', 60000, 'C'),
  (4, 'Tom Wilson', 'IT', 70000, 'B');
-- @echo -- 1. several columns for one row
UPDATE employee SET dept = 'Sales', rating = 'A' WHERE id = 4;
-- @echo -- 2. no row matches: 0 rows affected, not an error
UPDATE employee SET salary = salary + 1000 WHERE id = 99;
-- @echo -- 3. raise by rating with CASE (an expression per row)
UPDATE employee
SET salary = salary * CASE rating WHEN 'A' THEN 1.10
                                  WHEN 'B' THEN 1.05
                                  ELSE 1.02 END;
-- @echo -- 4. subquery: +500 for everyone in a Pune department
UPDATE employee SET salary = salary + 500
WHERE dept IN (SELECT name FROM department WHERE location = 'Pune');
-- @echo -- 5. optimistic locking: second writer still has version 0
UPDATE employee SET salary = 55000, version = version + 1 WHERE id = 2 AND version = 0;
UPDATE employee SET salary = 99000, version = version + 1 WHERE id = 2 AND version = 0;
SELECT id, name, dept, salary, rating, version FROM employee ORDER BY id;`,
    output: `Query OK, 3 rows affected

Query OK, 4 rows affected

-- 1. several columns for one row
Query OK, 1 row affected

-- 2. no row matches: 0 rows affected, not an error
Query OK, 0 rows affected

-- 3. raise by rating with CASE (an expression per row)
Query OK, 4 rows affected

-- 4. subquery: +500 for everyone in a Pune department
Query OK, 3 rows affected

-- 5. optimistic locking: second writer still has version 0
Query OK, 1 row affected

Query OK, 0 rows affected

+----+--------------+-------+----------+--------+---------+
| id | name         | dept  | salary   | rating | version |
+----+--------------+-------+----------+--------+---------+
|  1 | Asha Rao     | IT    | 88500.00 | A      |       0 |
|  2 | Vikram Singh | HR    | 55000.00 | B      |       1 |
|  3 | Meera Iyer   | Sales | 61700.00 | C      |       0 |
|  4 | Tom Wilson   | Sales | 77500.00 | A      |       0 |
+----+--------------+-------+----------+--------+---------+
4 rows in set`,
    lineByLine: [
      { lines: '1-4', text: 'department holds each department\'s location; we use it in a subquery later.' },
      { lines: '5-12', text: 'employee has a rating (A/B/C) and a version column that starts at 0, the same idea as a JPA @Version field.' },
      { lines: '13-18', text: 'Seed data: 3 departments, 4 employees. version gets its DEFAULT 0 because it is not in the column list.' },
      { lines: '19', text: '"-- @echo" lines are labels printed by this course\'s checker; MySQL treats them as comments.' },
      { lines: '20', text: 'Changes two columns of one row, chosen by primary key. Tom moves to Sales with rating A.' },
      { lines: '22', text: 'No employee has id 99. UPDATE is not an error here; it simply affects 0 rows. Java code checks this number to return "404 not found".' },
      { lines: '24-27', text: 'One statement, different raise per row: CASE picks the multiplier from each row\'s rating (A ×1.10, B ×1.05, others ×1.02). There is no WHERE on purpose, so all 4 rows change.' },
      { lines: '29-30', text: 'The subquery returns the Pune departments (IT, Sales); everyone in them gets +500. Asha, Meera and Tom: 3 rows.' },
      { lines: '32', text: 'Writer 1 read Vikram with version 0. It saves only if the version is still 0, and bumps it to 1. 1 row affected: success.' },
      { lines: '33', text: 'Writer 2 also read version 0 earlier. The version is now 1, so WHERE matches nothing: 0 rows affected. The application must treat this as a conflict, not as success.' },
      { lines: '34', text: 'Final state. Vikram has 55000 from writer 1; writer 2\'s 99000 never landed.' },
    ],
  },
  execution: [
    'Tables are created and seeded (3 + 4 rows).',
    'Update 1: id = 4 matches Tom; dept and rating change in one row.',
    'Update 2: id = 99 matches no row; 0 rows affected.',
    'Update 3 (CASE): Asha 80000 × 1.10 = 88000; Vikram 50000 × 1.05 = 52500; Meera 60000 × 1.02 = 61200; Tom (now A) 70000 × 1.10 = 77000.',
    'Update 4 (subquery): IT and Sales are in Pune → Asha 88500, Meera 61700, Tom 77500. Vikram (HR, Delhi) is untouched.',
    'Update 5a: id = 2 AND version = 0 matches → salary 55000, version 1.',
    'Update 5b: id = 2 AND version = 0 no longer matches → 0 rows; the stale write is rejected.',
    'The final SELECT shows the result of all updates.',
  ],
  diagram: {
    title: 'How WHERE limits an UPDATE, and how a version column stops lost updates',
    ascii: `  UPDATE employee SET salary = salary + 500 WHERE dept IN ('IT','Sales');

   employee                         after
  ┌────┬─────────┬───────┐         ┌────┬─────────┐
  │ id │ dept    │salary │         │ id │ salary  │
  ├────┼─────────┼───────┤  match  ├────┼─────────┤
  │ 1  │ IT      │ 88000 │ ──✔──▶  │ 1  │ 88500   │
  │ 2  │ HR      │ 52500 │ ──✘     │ 2  │ 52500   │ (unchanged)
  │ 3  │ Sales   │ 61200 │ ──✔──▶  │ 3  │ 61700   │
  │ 4  │ Sales   │ 77000 │ ──✔──▶  │ 4  │ 77500   │
  └────┴─────────┴───────┘         └────┴─────────┘
   no WHERE  ⇒  every row is ✔  (the forgotten-WHERE disaster)

  Optimistic locking (version column / JPA @Version)
   Writer 1: read v=0 ──▶ UPDATE ... WHERE id=2 AND version=0  → 1 row  ✔ (v becomes 1)
   Writer 2: read v=0 ──▶ UPDATE ... WHERE id=2 AND version=0  → 0 rows ✘ conflict
                                         └─▶ JPA: OptimisticLockException`,
  },
  mistakes: [
    { mistake: 'Forgetting the WHERE clause (or highlighting only the first line in a SQL client and running it).', fix: 'Run a SELECT with the same WHERE first, work inside START TRANSACTION so you can ROLLBACK, and enable sql_safe_updates / mysql --safe-updates in interactive sessions.' },
    { mistake: 'Writing a CASE without ELSE in SET: SET bonus = CASE WHEN rating = \'A\' THEN 5000 END.', fix: 'Rows that match no WHEN get NULL (or MySQL rejects it with ERROR 1048 if the column is NOT NULL). Add ELSE bonus to keep the old value, or limit the rows with WHERE.' },
    { mistake: 'Writing SET a = 1 AND b = 2 instead of SET a = 1, b = 2.', fix: 'MySQL reads it as a = (1 AND b = 2), a boolean expression, so a becomes 0 or 1 and b does not change. Separate assignments with commas.' },
    { mistake: 'Treating 0 affected rows as success.', fix: 'Check the count returned by executeUpdate() or a @Modifying query. 0 means the row does not exist or (with a version check) someone else changed it.' },
    { mistake: 'Updating a table using a subquery on the SAME table in MySQL: UPDATE employee SET salary = salary + 100 WHERE salary < (SELECT AVG(salary) FROM employee).', fix: 'MySQL rejects it with ERROR 1093 (HY000): You can\'t specify target table \'employee\' for update in FROM clause. Compute the value first (in a variable or the application), or use a multi-table UPDATE with a JOIN to a derived table.' },
    { mistake: 'Loading 10,000 entities in JPA, changing a field in a loop and saving each one.', fix: 'That causes 10,000 UPDATE statements and a huge persistence context. For bulk changes use one @Modifying @Query update (or enable JDBC batching if you really need entity logic).' },
  ],
  realTimeUsage: [
    'JPA dirty checking: change a field on a managed entity inside @Transactional (employee.setSalary(...)) and Hibernate issues UPDATE employee SET ... WHERE id = ? at flush/commit. By default it updates all mapped columns; @DynamicUpdate makes it include only the changed columns.',
    'Optimistic locking: add @Version private Integer version; to the entity. Hibernate then writes UPDATE employee SET salary = ?, version = ? WHERE id = ? AND version = ?, and if 0 rows are affected it throws OptimisticLockException (Spring wraps it as ObjectOptimisticLockingFailureException), which the API usually maps to HTTP 409 Conflict.',
    'Bulk updates in Spring Data: @Modifying @Query("update Employee e set e.salary = e.salary * :factor where e.dept = :dept") int raise(...); inside a @Transactional method. It returns the affected count, bypasses the persistence context (use clearAutomatically = true to avoid stale entities) and does not increment @Version unless you write it yourself.',
    'Status workflows (PENDING → PAID → SHIPPED) often use a guarded update, UPDATE orders SET status = \'PAID\' WHERE id = ? AND status = \'PENDING\', so that two concurrent payment callbacks cannot both succeed: the second one sees 0 rows affected.',
    'Stock counters use UPDATE product SET stock = stock - ? WHERE id = ? AND stock >= ?, an atomic check-and-decrement that avoids overselling without a separate SELECT.',
    'Data fixes in production are written as reviewed Flyway/Liquibase migration scripts (V7__fix_null_ratings.sql), not typed by hand into a live session.',
  ],
  interview: [
    {
      q: 'What happens if you run an UPDATE without a WHERE clause, and how do you protect against it?',
      a: 'Every row in the table is updated. With autocommit on (the MySQL default), it is committed immediately and can only be undone from a backup or binlog-based recovery. Protection: preview with a SELECT using the same WHERE, run risky changes inside START TRANSACTION and check the affected count before COMMIT, enable sql_safe_updates (mysql --safe-updates; Workbench enables it by default) which rejects UPDATE/DELETE without a key-based WHERE or LIMIT, give application users only the privileges they need, and run production data fixes as reviewed migration scripts.',
      followUps: ['What does ERROR 1175 mean in MySQL?', 'How would you recover a table after a bad UPDATE?'],
    },
    {
      q: 'Explain optimistic locking with a version column. How does JPA implement it?',
      a: 'Each row has a version number. A writer reads the row with its version, and when saving it runs UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?. If another writer saved first, the version has changed, the WHERE matches nothing and 0 rows are affected, so the change is rejected instead of silently overwriting the other one (the "lost update" problem). JPA does this automatically for an entity with a @Version field: Hibernate adds the version check to every UPDATE/DELETE and throws OptimisticLockException when the count is 0. It suits systems where conflicts are rare; pessimistic locking (SELECT ... FOR UPDATE) suits hot rows with frequent conflicts.',
      followUps: ['What is the lost update problem?', 'When would you choose pessimistic locking instead?'],
    },
    {
      q: 'How do you update rows in one table based on data in another table in MySQL?',
      a: 'Two ways. A subquery in WHERE or SET: UPDATE employee SET salary = salary + 500 WHERE dept IN (SELECT name FROM department WHERE location = \'Pune\'). Or MySQL\'s multi-table syntax: UPDATE employee e JOIN department d ON d.name = e.dept SET e.salary = e.salary + 500 WHERE d.location = \'Pune\'. The JOIN form is MySQL-specific (SQL Server uses UPDATE ... FROM, PostgreSQL UPDATE ... FROM, the standard has MERGE). One MySQL limitation: a subquery cannot read from the same table you are updating (ERROR 1093); a JOIN to a derived table works around it.',
      followUps: ['Can a multi-table UPDATE use ORDER BY and LIMIT in MySQL?', 'What is ERROR 1093 and why does MySQL raise it?'],
    },
    {
      q: 'What does the "rows affected" count of an UPDATE mean in MySQL, and why can JDBC report a different number?',
      a: 'The server distinguishes rows matched by WHERE from rows actually changed. The mysql client prints both, e.g. "Query OK, 1 row affected ... Rows matched: 2  Changed: 1" when one row already had the new value. MySQL Connector/J returns the matched count to executeUpdate() by default (so "found" checks behave like other databases); with useAffectedRows=true it returns the changed count. This matters when you use the count to decide "not found" or to detect an optimistic-lock conflict.',
      followUps: ['Which number does Hibernate rely on for @Version checks?', 'How do you return the count from a Spring Data @Modifying query?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement gives employee 7 a new salary AND a new rating?',
      options: [
        `UPDATE employee SET salary = 60000, rating = 'A' WHERE id = 7;`,
        `UPDATE employee SET salary = 60000 AND rating = 'A' WHERE id = 7;`,
        `UPDATE employee (salary, rating) VALUES (60000, 'A') WHERE id = 7;`,
        `UPDATE employee WHERE id = 7 SET salary = 60000, rating = 'A';`,
      ], answer: 0,
      explanation: 'SET lists assignments separated by commas, and WHERE comes after SET.',
      whyWrong: ['', 'AND turns it into salary = (60000 AND rating = \'A\'), a boolean; rating is not changed.', 'That is INSERT-style syntax; UPDATE does not use VALUES.', 'WHERE must come after SET.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens when you run UPDATE employee SET salary = 0; (no WHERE) with autocommit on and safe-updates off?',
      options: ['MySQL asks for confirmation', 'Nothing, because WHERE is required', 'Only the first row is updated', 'Every row\'s salary becomes 0 and is committed immediately'], answer: 3,
      explanation: 'Without WHERE every row matches. With autocommit on, the change is committed as soon as the statement finishes.',
      whyWrong: ['MySQL never asks for confirmation.', 'WHERE is optional in UPDATE (sql_safe_updates is what would reject it).', 'There is no "first row" rule.', ''],
    },
    {
      difficulty: 'BASIC', question: 'UPDATE employee SET salary = salary + 1000 WHERE id = 99; and no employee has id 99. What does MySQL report?',
      options: ['ERROR: row not found', 'Query OK, 0 rows affected', 'Query OK, 1 row affected', 'A new row with id 99 is inserted'], answer: 1,
      explanation: 'An UPDATE that matches no rows is not an error; it affects 0 rows. Applications check this count.',
      whyWrong: ['UPDATE does not raise an error for zero matches.', '', 'No row matched, so none was affected.', 'UPDATE never inserts rows (that would be an upsert).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Salaries: Asha (IT, A) 80000, Vikram (HR, B) 50000, Meera (Sales, C) 60000, Tom (IT, B) 70000. After this statement, what is the SUM of all salaries?',
      code: `UPDATE employee SET salary = salary * 1.10 WHERE dept = 'IT' AND rating = 'B';`,
      options: ['260000.00', '267000.00', '275000.00', '286000.00'], answer: 1,
      explanation: 'Only Tom matches both conditions: 70000 → 77000. Sum = 80000 + 50000 + 60000 + 77000 = 267000.00.',
      whyWrong: ['That is the sum before the update.', '', 'That would mean both IT employees got 10%.', 'That would mean everyone got 10%.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'bonus is a nullable INT and every row starts with bonus = 1000. Only Asha has rating \'A\' (4 rows in total). What does the SELECT return?',
      code: `UPDATE employee SET bonus = CASE WHEN rating = 'A' THEN 5000 END;
SELECT COUNT(bonus) AS with_bonus, SUM(bonus) AS total FROM employee;`,
      options: ['with_bonus = 1, total = 5000', 'with_bonus = 4, total = 8000', 'with_bonus = 4, total = 5000', 'with_bonus = 1, total = 8000'], answer: 0,
      explanation: 'A CASE with no matching WHEN and no ELSE returns NULL, so the three non-A rows lose their 1000 bonus and become NULL. COUNT(bonus) and SUM skip NULLs: 1 and 5000.',
      whyWrong: ['', 'That would need ELSE bonus to keep the old values.', 'COUNT(bonus) does not count NULLs.', 'The three 1000 bonuses were overwritten with NULL.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'With a JPA entity that has @Version, what SQL does Hibernate generate when saving a changed salary?',
      options: [
        'UPDATE employee SET salary = ? WHERE id = ?',
        'SELECT ... FOR UPDATE, then UPDATE employee SET salary = ? WHERE id = ?',
        'UPDATE employee SET salary = ?, version = ? WHERE id = ? AND version = ?',
        'DELETE the row, then INSERT the new version',
      ], answer: 2,
      explanation: 'Hibernate writes the incremented version and checks the old one in WHERE. 0 affected rows means a concurrent change and causes OptimisticLockException.',
      whyWrong: ['That has no version check, so concurrent updates would overwrite each other.', 'That is pessimistic locking, which @Version does not use.', '', 'Entities are updated in place.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In MySQL, Vikram\'s rating is already \'B\' and Meera\'s is \'C\'. What does the mysql command-line client print?',
      code: `UPDATE employee SET rating = 'B' WHERE id IN (2, 3);`,
      options: [
        'Query OK, 2 rows affected / Rows matched: 2  Changed: 2',
        'Query OK, 1 row affected / Rows matched: 2  Changed: 1',
        'Query OK, 0 rows affected / Rows matched: 0  Changed: 0',
        'Query OK, 2 rows affected / Rows matched: 1  Changed: 1',
      ], answer: 1,
      explanation: 'Both rows match, but only Meera\'s value actually changes. The MySQL server reports changed rows as "affected" and shows the matched count separately. (Connector/J would return 2, the matched count, unless useAffectedRows=true.)',
      whyWrong: ['Writing the same value to Vikram\'s row is not counted as a change.', '', 'Both rows match the WHERE clause.', 'Matched can never be smaller than changed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In MySQL, what happens with this statement?',
      code: `UPDATE employee
SET salary = salary + 100
WHERE salary < (SELECT AVG(salary) FROM employee);`,
      options: [
        'Below-average employees get +100',
        'Everyone gets +100',
        'The average is recalculated after each row, so results depend on row order',
        'ERROR 1093: You can\'t specify target table \'employee\' for update in FROM clause',
      ], answer: 3,
      explanation: 'MySQL does not allow a subquery in an UPDATE to read from the same table being updated (ERROR 1093 (HY000)). Compute the average first, or JOIN to a derived table. Some other databases accept this query.',
      whyWrong: ['That is the intent, but MySQL rejects the statement.', 'The statement does not run at all.', 'MySQL refuses the statement rather than running it row by row.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Two users load employee 2 (version 0) and both click Save. With UPDATE ... SET ..., version = version + 1 WHERE id = 2 AND version = 0, what happens?',
      options: [
        'Both updates succeed; the last one wins',
        'The first update affects 1 row; the second affects 0 rows and should be reported as a conflict',
        'Both updates fail',
        'The second update waits forever for a lock',
      ], answer: 1,
      explanation: 'After the first save the version is 1, so the second WHERE matches nothing. This is optimistic locking; JPA turns the 0 into OptimisticLockException (HTTP 409 in most APIs).',
      whyWrong: ['That is the lost-update problem the version column prevents.', '', 'The first one matches version 0 and succeeds.', 'The second update only waits until the first transaction commits, then finds 0 matching rows.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about a Spring Data @Modifying @Query("update Employee e set e.salary = e.salary * 1.1 where e.dept = :dept") method is TRUE?',
      options: [
        'It loads every matching entity and saves them one by one',
        'It automatically increments the @Version field of each row',
        'It runs as a single bulk UPDATE, can return the affected count, and bypasses the persistence context',
        'It works without a transaction',
      ], answer: 2,
      explanation: 'Bulk JPQL updates go straight to the database as one statement. Managed entities in memory are not updated (use clearAutomatically = true), @Version is not touched unless you set it, and the call needs a transaction (@Transactional).',
      whyWrong: ['That is what a save() loop would do.', 'Bulk updates do not update @Version automatically.', '', 'Modifying queries need an active transaction; otherwise Spring throws TransactionRequiredException / InvalidDataAccessApiUsageException.'],
    },
  ],
  keyDefinitions: [
    { term: 'SET clause', meaning: 'Comma-separated list of column = value/expression assignments in an UPDATE.' },
    { term: 'Affected rows', meaning: 'In the MySQL server, rows actually changed; JDBC (Connector/J) returns matched rows by default.' },
    { term: 'Safe-updates mode', meaning: 'sql_safe_updates = 1 (mysql --safe-updates): rejects UPDATE/DELETE without a key-based WHERE or LIMIT.' },
    { term: 'Optimistic locking', meaning: 'Detecting concurrent changes with a version check in WHERE instead of holding locks.' },
    { term: '@Version', meaning: 'JPA annotation that makes Hibernate add and check a version column on every update.' },
    { term: 'Lost update', meaning: 'Two writers read the same data and the later save silently overwrites the earlier one.' },
    { term: 'Multi-table UPDATE', meaning: 'MySQL syntax UPDATE a JOIN b ON ... SET ... to update using another table\'s data.' },
  ],
  importantNotes: [
    'No WHERE = every row. With autocommit on, it is committed at once.',
    'Preview with SELECT, use a transaction, and use safe-updates mode for manual changes.',
    'Separate assignments with commas, never AND.',
    'CASE in SET without ELSE writes NULL for non-matching rows.',
    'MySQL cannot UPDATE a table while selecting from the same table in a subquery (ERROR 1093).',
    'The multi-table UPDATE ... JOIN shown in the syntax block is MySQL syntax shown for reference; the course\'s checker (H2) cannot run it.',
    'The real mysql client also prints "Rows matched: N  Changed: N  Warnings: 0" after an UPDATE; the course\'s output shows only the first line.',
  ],
  quickRevision: [
    'UPDATE t SET a = x, b = y WHERE cond;',
    'Expressions use the old values: salary = salary * 1.10.',
    'CASE in SET = different value per row in one statement.',
    '0 rows affected = not found (or version conflict).',
    'Optimistic lock: WHERE id = ? AND version = ?; JPA @Version.',
    'Bulk changes: @Modifying @Query + @Transactional, not a save() loop.',
  ],
}
