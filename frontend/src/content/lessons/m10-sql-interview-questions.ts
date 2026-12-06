import type { Lesson } from '../types'

export const sqlInterviewQuestions: Lesson = {
  slug: 'm10-sql-interview-questions',
  readMinutes: 30,
  kidExplanation:
    'Before a big exam, your teacher gives you a sheet of the questions that come every year: "find the second tallest", "find who got more marks than their group leader", "find the names written twice in the register". If you practise those few patterns, most exam questions feel familiar. This lesson is that practice sheet for SQL interviews. All the answers use one small office: a few departments and the people who work in them.',
  simplerExplanation:
    'Think of a puzzle book where every puzzle uses the same picture. Once you know the picture well (our employee and department tables), each new puzzle is just a new question about it: who earns the second most? which team has nobody? whose email is typed twice? Another example: a cricket scorecard. "Second highest score", "top 2 scorers per team" and "runs added up over by over" are the same questions as "second highest salary", "top 2 per department" and "running total".',
  definition:
    'SQL interview questions are a well-known set of query patterns that test whether you can combine the building blocks of SQL: ORDER BY with LIMIT/OFFSET, aggregates with GROUP BY and HAVING, subqueries, self joins, anti-joins (NOT EXISTS / LEFT JOIN ... IS NULL), and window functions such as ROW_NUMBER(), RANK(), DENSE_RANK() and SUM() OVER (...). A window function computes a value for each row from a set of related rows (its window, defined by PARTITION BY and ORDER BY) without collapsing the rows the way GROUP BY does. Window functions need MySQL 8.0 or later.',
  why: [
    'Almost every Java backend interview has a "write a query" round, and the same 10 to 15 problems come up again and again.',
    'Each problem has several valid solutions with different trade-offs (ties, NULLs, performance, MySQL version), and interviewers judge you on discussing those, not only on the first answer.',
    'These patterns are real work: leaderboards (top N per group), finance reports (running totals), data cleaning (duplicates) and HR queries (reporting lines).',
    'Window functions replace many clumsy self joins and correlated subqueries, and knowing them signals that you are comfortable with MySQL 8.',
  ],
  realWorld: {
    title: 'A sales leaderboard and a monthly report',
    text: 'A sales app shows "Top 2 sellers in every region" (DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC)), "Revenue so far this year" on a line chart (SUM(revenue) OVER (ORDER BY month)), and an admin page that warns "3 customer accounts share the same email" (GROUP BY email HAVING COUNT(*) > 1). Before a UNIQUE constraint is added to the email column in a migration, a clean-up job deletes the duplicates and keeps the oldest account (the lowest id).',
  },
  internal: [
    'Window functions are evaluated after WHERE, GROUP BY and HAVING, and before ORDER BY and LIMIT. That is why you cannot write WHERE rnk <= 2 in the same query that computes rnk: you wrap it in a derived table or CTE and filter outside.',
    'PARTITION BY splits rows into groups (like GROUP BY) but keeps every row; ORDER BY inside OVER defines the order used for ranking or running totals.',
    'ROW_NUMBER() gives 1, 2, 3, 4 with no ties (ties are broken arbitrarily unless you add a tie-breaker column). RANK() gives tied rows the same number and then skips (1, 2, 2, 4). DENSE_RANK() gives tied rows the same number without gaps (1, 2, 2, 3).',
    'SUM(x) OVER (ORDER BY y) uses the default frame RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, so rows with equal y (ties) get the same running total. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW or add a unique tie-breaker for a strict row-by-row total.',
    'An aggregate without GROUP BY over zero rows still returns one row: MAX(...) over nothing is NULL. LIMIT/OFFSET past the end returns an empty set. This difference matters for "second highest salary" when there is no second salary.',
    'MySQL refuses to read from the table it is deleting from in a subquery (ERROR 1093). A derived table with GROUP BY is materialised into a temporary table first, which is why the "wrap it in a derived table" workaround works.',
  ],
  syntax: {
    language: 'sql',
    code: `-- Second highest: LIMIT/OFFSET (DISTINCT handles ties; empty set if none)
SELECT DISTINCT salary FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 1;

-- Nth highest (N = 3) with DENSE_RANK
WITH r AS (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employee)
SELECT DISTINCT salary FROM r WHERE rnk = 3;

-- Highest salary per department (all tied top earners)
SELECT e.dept_id, e.name, e.salary FROM employee e
WHERE e.salary = (SELECT MAX(x.salary) FROM employee x WHERE x.dept_id = e.dept_id);

-- Odd rows (1st, 3rd, 5th ...) by position, not by id
SELECT * FROM (SELECT e.*, ROW_NUMBER() OVER (ORDER BY emp_id) AS rn FROM employee e) t
WHERE MOD(rn, 2) = 1;

-- Count per month including the year (MySQL DATE_FORMAT)
SELECT DATE_FORMAT(hire_date, '%Y-%m') AS ym, COUNT(*) AS hires
FROM employee GROUP BY ym ORDER BY ym;

-- Delete duplicates keeping the lowest id (MySQL multi-table DELETE)
DELETE e1 FROM employee e1
JOIN employee e2 ON e1.email = e2.email AND e1.emp_id > e2.emp_id;`,
    note: 'The last two queries are MySQL syntax shown for reference: the course checker (H2) has no DATE_FORMAT and no multi-table DELETE, so the runnable example uses MONTH() and a NOT IN + derived table instead. Everything else here is standard MySQL 8 SQL.',
  },
  example: {
    title: 'Eight classic interview queries on one employee/department dataset',
    language: 'sql',
    code: `CREATE TABLE department (dept_id INT PRIMARY KEY, dept_name VARCHAR(20) NOT NULL);
CREATE TABLE employee (
  emp_id INT PRIMARY KEY, name VARCHAR(20) NOT NULL, dept_id INT, salary DECIMAL(10,2) NOT NULL,
  manager_id INT, email VARCHAR(40) NOT NULL, hire_date DATE NOT NULL
);
INSERT INTO department VALUES (1,'IT'),(2,'Sales'),(3,'HR'),(4,'Legal');
INSERT INTO employee VALUES
  (1,'Anil',1,120000,NULL,'anil@co.in','2024-01-10'),(2,'Bhavna',1,95000,1,'bhavna@co.in','2024-01-25'),
  (3,'Chetan',1,95000,1,'chetan@co.in','2024-03-05'),(4,'Deepa',1,70000,2,'deepa@co.in','2024-03-18'),
  (5,'Elena',2,80000,1,'elena@co.in','2024-03-30'),(6,'Farhan',2,85000,5,'farhan@co.in','2024-05-02'),
  (7,'Gauri',2,60000,5,'elena@co.in','2024-05-20'),(8,'Harish',3,50000,1,'harish@co.in','2024-05-28');
-- @echo -- Q1. Second-highest salary (subquery)
SELECT MAX(salary) AS second_highest FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);
-- @echo -- Q2. ROW_NUMBER vs RANK vs DENSE_RANK (the tie at 95000)
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC, emp_id) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM employee WHERE dept_id = 1 ORDER BY row_num;
-- @echo -- Q3. Top 2 salaries per department (DENSE_RANK + PARTITION BY)
SELECT dept_name, name, salary FROM (
  SELECT d.dept_name, e.name, e.salary,
         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM employee e JOIN department d ON d.dept_id = e.dept_id) ranked
WHERE rnk <= 2 ORDER BY dept_name, salary DESC, name;
-- @echo -- Q4. Employees earning more than their manager (self join)
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employee e JOIN employee m ON e.manager_id = m.emp_id
WHERE e.salary > m.salary;
-- @echo -- Q5. Duplicate emails
SELECT email, COUNT(*) AS cnt FROM employee GROUP BY email HAVING COUNT(*) > 1;
-- @echo -- Q6. Departments without employees
SELECT d.dept_name FROM department d
WHERE NOT EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);
-- @echo -- Q7. Hires per month with a running total
SELECT hire_month, hires, SUM(hires) OVER (ORDER BY hire_month) AS running_total
FROM (SELECT MONTH(hire_date) AS hire_month, COUNT(*) AS hires
      FROM employee GROUP BY MONTH(hire_date)) AS m
ORDER BY hire_month;
-- @echo -- Q8. Delete duplicate emails, keeping the lowest emp_id
DELETE FROM employee WHERE emp_id NOT IN (
  SELECT keep_id FROM (SELECT MIN(emp_id) AS keep_id FROM employee GROUP BY email) AS k);
SELECT COUNT(*) AS remaining FROM employee;`,
    output: `Query OK, 4 rows affected

Query OK, 8 rows affected

-- Q1. Second-highest salary (subquery)
+----------------+
| second_highest |
+----------------+
|       95000.00 |
+----------------+
1 row in set

-- Q2. ROW_NUMBER vs RANK vs DENSE_RANK (the tie at 95000)
+--------+-----------+---------+-----+-----------+
| name   | salary    | row_num | rnk | dense_rnk |
+--------+-----------+---------+-----+-----------+
| Anil   | 120000.00 |       1 |   1 |         1 |
| Bhavna |  95000.00 |       2 |   2 |         2 |
| Chetan |  95000.00 |       3 |   2 |         2 |
| Deepa  |  70000.00 |       4 |   4 |         3 |
+--------+-----------+---------+-----+-----------+
4 rows in set

-- Q3. Top 2 salaries per department (DENSE_RANK + PARTITION BY)
+-----------+--------+-----------+
| dept_name | name   | salary    |
+-----------+--------+-----------+
| HR        | Harish |  50000.00 |
| IT        | Anil   | 120000.00 |
| IT        | Bhavna |  95000.00 |
| IT        | Chetan |  95000.00 |
| Sales     | Farhan |  85000.00 |
| Sales     | Elena  |  80000.00 |
+-----------+--------+-----------+
6 rows in set

-- Q4. Employees earning more than their manager (self join)
+--------+----------+---------+----------------+
| name   | salary   | manager | manager_salary |
+--------+----------+---------+----------------+
| Farhan | 85000.00 | Elena   |       80000.00 |
+--------+----------+---------+----------------+
1 row in set

-- Q5. Duplicate emails
+-------------+-----+
| email       | cnt |
+-------------+-----+
| elena@co.in |   2 |
+-------------+-----+
1 row in set

-- Q6. Departments without employees
+-----------+
| dept_name |
+-----------+
| Legal     |
+-----------+
1 row in set

-- Q7. Hires per month with a running total
+------------+-------+---------------+
| hire_month | hires | running_total |
+------------+-------+---------------+
|          1 |     2 |             2 |
|          3 |     3 |             5 |
|          5 |     3 |             8 |
+------------+-------+---------------+
3 rows in set

-- Q8. Delete duplicate emails, keeping the lowest emp_id
Query OK, 1 row affected

+-----------+
| remaining |
+-----------+
|         7 |
+-----------+
1 row in set`,
    lineByLine: [
      { lines: '1', text: 'Four departments. Legal will stay empty (Q6).' },
      { lines: '2-5', text: 'employee with salary (DECIMAL), a self-referencing manager_id, an email and a hire date.' },
      { lines: '6', text: 'Seed the departments.' },
      { lines: '7-11', text: 'Eight employees. Bhavna and Chetan tie at 95000 (to compare the ranking functions). Farhan earns more than his manager Elena (Q4). Gauri reuses elena@co.in (Q5, Q8). Hires fall in January, March and May 2024 (Q7).' },
      { lines: '13-14', text: 'Q1: the largest salary that is smaller than the maximum = the second-highest distinct salary (95000). If there is no second salary this returns one row with NULL, which many interviewers prefer to an empty set.' },
      { lines: '16-20', text: 'Q2: three ranking functions side by side for IT. ROW_NUMBER needs a tie-breaker (emp_id) to be deterministic; RANK leaves a gap after the tie (4); DENSE_RANK does not (3). "Nth highest" = WHERE dense_rnk = N.' },
      { lines: '22-26', text: 'Q3: top 2 salaries per department. PARTITION BY restarts the ranking for each department. The ranking is computed in a derived table (ranked) because WHERE cannot see window results in the same SELECT. DENSE_RANK keeps both tied IT employees.' },
      { lines: '28-30', text: 'Q4: self join employee e → manager m and compare their salaries. Only Farhan (85000) earns more than Elena (80000).' },
      { lines: '32', text: 'Q5: duplicate emails = GROUP BY email HAVING COUNT(*) > 1.' },
      { lines: '34-35', text: 'Q6: departments without employees with NOT EXISTS (NULL-safe, unlike NOT IN).' },
      { lines: '37-40', text: 'Q7: the inner query counts hires per month; the outer SUM(hires) OVER (ORDER BY hire_month) adds them up month by month. All data is from 2024; with several years you would group by YEAR and MONTH (or DATE_FORMAT in MySQL).' },
      { lines: '42-43', text: 'Q8: delete every row whose emp_id is not the smallest id of its email group. The inner GROUP BY is wrapped in a derived table (k) so MySQL materialises it first and does not raise ERROR 1093. Gauri (id 7) is deleted.' },
      { lines: '44', text: 'Check: 7 employees remain.' },
    ],
  },
  execution: [
    'The tables are created and seeded with 4 departments and 8 employees.',
    'Q1: inner MAX = 120000. Salaries below it: 95000, 95000, 85000, ... The MAX of those is 95000.00.',
    'Q2: IT rows sorted by salary DESC: Anil 120000, Bhavna 95000, Chetan 95000, Deepa 70000. ROW_NUMBER 1-2-3-4 (emp_id breaks the tie), RANK 1-2-2-4, DENSE_RANK 1-2-2-3.',
    'Q3: per department ranks: IT Anil 1, Bhavna 2, Chetan 2, Deepa 3; Sales Farhan 1, Elena 2, Gauri 3; HR Harish 1. Keeping rnk <= 2 gives 6 rows.',
    'Q4: each employee is paired with their manager; only Farhan (85000 > 80000) passes.',
    'Q5: emails are grouped; elena@co.in has 2 rows.',
    'Q6: Legal has no employee row pointing to it, so NOT EXISTS is TRUE only for Legal.',
    'Q7: month counts are January 2, March 3, May 3. Running totals: 2, 2 + 3 = 5, 5 + 3 = 8.',
    'Q8: MIN(emp_id) per email keeps ids 1, 2, 3, 4, 5, 6, 8. Only id 7 is not in that list, so 1 row is deleted and 7 remain.',
  ],
  diagram: {
    title: 'ROW_NUMBER vs RANK vs DENSE_RANK, and window vs GROUP BY',
    ascii: `   salary      ROW_NUMBER   RANK   DENSE_RANK
  ┌──────────┬────────────┬──────┬────────────┐
  │ 120000   │     1      │  1   │     1      │
  │  95000   │     2      │  2   │     2      │  ◀─ tie
  │  95000   │     3      │  2   │     2      │  ◀─ tie
  │  70000   │     4      │  4   │     3      │  RANK skips 3, DENSE_RANK does not
  └──────────┴────────────┴──────┴────────────┘
   2nd highest DISTINCT salary = DENSE_RANK 2 = 95000
   LIMIT 1 OFFSET 2 (no DISTINCT) = 95000 again  → wrong "3rd highest"

  GROUP BY dept_id                     window: ... OVER (PARTITION BY dept_id)
  ┌─────────┬──────────┐               ┌────────┬─────────┬────────┬─────┐
  │ dept_id │ MAX(sal) │               │ name   │ dept_id │ salary │ rnk │
  │    1    │ 120000   │  rows are     │ Anil   │    1    │ 120000 │  1  │  every row
  │    2    │  85000   │  collapsed    │ Bhavna │    1    │  95000 │  2  │  is kept,
  │    3    │  50000   │               │ Farhan │    2    │  85000 │  1  │  numbering
  └─────────┴──────────┘               │ Elena  │    2    │  80000 │  2  │  restarts per
                                       └────────┴─────────┴────────┴─────┘  partition
  Order: FROM → WHERE → GROUP BY → HAVING → window functions → SELECT → ORDER BY → LIMIT`,
  },
  mistakes: [
    {
      mistake: 'Answering "Nth highest salary" with ORDER BY salary DESC LIMIT 1 OFFSET N-1 and no DISTINCT.',
      fix: 'Ties break it: with 120000, 95000, 95000, 85000 the "3rd highest" comes out as 95000. Use SELECT DISTINCT salary ... LIMIT 1 OFFSET N-1, or DENSE_RANK() = N.',
    },
    {
      mistake: 'Using ROW_NUMBER for "top N per department" when ties should be included.',
      fix: 'ROW_NUMBER cuts ties arbitrarily (only one of Bhavna/Chetan). Use DENSE_RANK (or RANK) when tied rows must all appear, and ROW_NUMBER only when exactly N rows are required, with a tie-breaker in ORDER BY.',
    },
    {
      mistake: 'Filtering on a window function in the same query: SELECT ..., DENSE_RANK() OVER (...) AS rnk FROM employee WHERE rnk <= 2.',
      fix: 'Window functions are computed after WHERE, so rnk does not exist yet (and you cannot put the window function itself in WHERE either). Wrap the query in a derived table or CTE and filter outside.',
    },
    {
      mistake: 'Finding odd/even rows with WHERE emp_id % 2 = 1.',
      fix: 'ids have gaps after deletes, so that returns odd ids, not odd positions. Number the rows first with ROW_NUMBER() OVER (ORDER BY emp_id) and test MOD(rn, 2).',
    },
    {
      mistake: 'Deleting duplicates with DELETE FROM employee WHERE emp_id NOT IN (SELECT MIN(emp_id) FROM employee GROUP BY email).',
      fix: 'MySQL rejects it: ERROR 1093 (HY000): You can\'t specify target table \'employee\' for update in FROM clause. Wrap the subquery in a derived table (as in Q8) or use the multi-table DELETE e1 FROM employee e1 JOIN employee e2 ... form. Take a backup or run it inside a transaction first.',
    },
    {
      mistake: 'Writing a running total with SUM(x) OVER (ORDER BY non_unique_col) and being surprised that tied rows share one value.',
      fix: 'The default frame is RANGE, which treats peers (equal ORDER BY values) together. Add a unique tie-breaker or write ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.',
    },
  ],
  realTimeUsage: [
    'Window functions are not part of standard JPQL (recent Hibernate 6 versions added them to HQL), so such queries are written as native queries: @Query(value = "SELECT * FROM (SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) rnk FROM employee e) t WHERE rnk <= :n", nativeQuery = true).',
    'Spring Data paging (Pageable, PageRequest.of(page, size)) generates LIMIT ? OFFSET ? in MySQL, the same mechanism as the LIMIT/OFFSET "second highest" answer. Deep offsets get slow, so large feeds use keyset pagination (WHERE id > :lastId ORDER BY id LIMIT 20).',
    'Duplicate clean-up runs as a Flyway migration (V12__dedupe_emails.sql) just before V13__unique_email.sql adds ALTER TABLE ... ADD CONSTRAINT uk_email UNIQUE (email); the JPA entity then declares @Column(unique = true) or @Table(uniqueConstraints = ...).',
    'Self joins appear in HR and approval systems ("who approves this leave request?"), usually mapped as a @ManyToOne Employee manager field on the same entity.',
    'Related lessons: WHERE vs HAVING (m10-having), GROUP BY rules (m10-group-by), joins and the N+1 problem (m10-joins), NOT IN vs NOT EXISTS and CTEs (m10-subqueries). DELETE vs TRUNCATE, UNION vs UNION ALL and index questions are covered in their own Module 10 lessons; the short answers are below.',
  ],
  interview: [
    {
      q: 'Find the second-highest salary. Give more than one solution and discuss the edge cases.',
      a: '(1) Subquery: SELECT MAX(salary) FROM employee WHERE salary < (SELECT MAX(salary) FROM employee); works in every MySQL version and returns one row with NULL when there is no second salary. (2) LIMIT/OFFSET: SELECT DISTINCT salary FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 1; DISTINCT is essential because of ties, and it returns an empty set when there is no second value (wrap it as a scalar subquery, SELECT (SELECT ...) AS second_highest, to get NULL instead). (3) DENSE_RANK (MySQL 8+): rank in a CTE and pick rnk = 2; this generalises to the Nth highest and to "per department" with PARTITION BY. With an index on salary, (1) and (2) read only a few index entries; the window version ranks all rows.',
      followUps: ['How do you return the whole employee row(s) with the second-highest salary?', 'How would you parameterise N in a Spring Data native query?', 'What changes for "second highest per department"?'],
    },
    {
      q: 'What is the difference between ROW_NUMBER, RANK and DENSE_RANK? Which one do you use for "top 3 per department"?',
      a: 'All three number rows inside a window ordered by ORDER BY (restarting per PARTITION BY). For 120000, 95000, 95000, 70000: ROW_NUMBER gives 1, 2, 3, 4 (unique, ties broken arbitrarily unless you add a tie-breaker); RANK gives 1, 2, 2, 4 (ties share a rank, then a gap); DENSE_RANK gives 1, 2, 2, 3 (no gap). For "top 3 per department": if the business wants exactly 3 people per department, use ROW_NUMBER with a deterministic tie-breaker; if it wants the top 3 salary levels including everyone tied, use DENSE_RANK; RANK is for "competition ranking" (two people tied 2nd, nobody 3rd). Always clarify ties with the interviewer. Filter in an outer query: SELECT * FROM (SELECT ..., DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) rnk FROM employee) t WHERE rnk <= 3.',
      followUps: ['How would you do top-N per group in MySQL 5.7 without window functions?', 'What are LAG and LEAD used for?'],
    },
    {
      q: 'How do you find and delete duplicate rows, keeping the one with the lowest id?',
      a: 'Find: SELECT email, COUNT(*) FROM employee GROUP BY email HAVING COUNT(*) > 1. Delete (MySQL): DELETE e1 FROM employee e1 JOIN employee e2 ON e1.email = e2.email AND e1.emp_id > e2.emp_id; or the portable form DELETE FROM employee WHERE emp_id NOT IN (SELECT keep_id FROM (SELECT MIN(emp_id) AS keep_id FROM employee GROUP BY email) k); The extra derived table avoids ERROR 1093 (cannot select from the table being modified). With MySQL 8 you can also number duplicates with ROW_NUMBER() OVER (PARTITION BY email ORDER BY emp_id) and delete the rows where rn > 1 (joining to that derived table). Afterwards add a UNIQUE constraint so duplicates cannot come back, and run the delete inside a transaction so you can check the affected count before COMMIT.',
      followUps: ['Why does MySQL raise ERROR 1093 here?', 'How is "duplicate" defined when several columns must match?'],
    },
    {
      q: 'Quick round: WHERE vs HAVING, DELETE vs TRUNCATE, UNION vs UNION ALL, and when should you add an index?',
      a: 'WHERE filters rows before grouping and cannot use aggregates; HAVING filters groups after GROUP BY (details in the HAVING lesson). DELETE is DML: removes chosen rows (WHERE), fires triggers, is logged row by row, can be rolled back inside a transaction and does not reset AUTO_INCREMENT. TRUNCATE is DDL: removes all rows by recreating the table, is much faster, causes an implicit commit (cannot be rolled back), resets AUTO_INCREMENT and fails if another table has a foreign key referencing it. UNION removes duplicate rows (extra de-duplication work); UNION ALL keeps all rows and is faster; use UNION ALL unless you need distinct rows. Indexes: add them on columns used in WHERE, JOIN ON (foreign keys), ORDER BY and GROUP BY that are selective; they speed up reads but slow down INSERT/UPDATE/DELETE and use space; check with EXPLAIN. Each topic has its own lesson in this module.',
      followUps: ['Can TRUNCATE be rolled back in MySQL?', 'What is a composite index and the leftmost prefix rule?', 'Does UNION sort the result?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Salaries are 120000, 95000, 95000, 85000, 80000, 70000, 60000, 50000. A candidate wants the third-highest salary. What does this return?',
      code: `SELECT salary FROM employee
ORDER BY salary DESC
LIMIT 1 OFFSET 2;`,
      options: ['85000.00', '95000.00', '120000.00', '70000.00'], answer: 1,
      explanation: 'OFFSET 2 skips 120000 and the first 95000 and returns the second 95000. The third-highest distinct salary is 85000; use SELECT DISTINCT salary ... or DENSE_RANK() = 3.',
      whyWrong: ['That is the correct third-highest distinct salary, but this query does not remove the tie.', '', '120000 is skipped by OFFSET.', '70000 is much further down.'],
    },
    {
      difficulty: 'BASIC', question: 'Three employees earn more than 90000, all in department 1 (IT). How many rows does this return?',
      code: `SELECT dept_id FROM employee WHERE salary > 90000
UNION ALL
SELECT dept_id FROM department WHERE dept_name = 'IT';`,
      options: ['1', '2', '4', '5'], answer: 2,
      explanation: 'UNION ALL keeps duplicates: 3 rows from the first SELECT + 1 from the second = 4 rows, all with dept_id 1. With UNION (which removes duplicates) you would get 1 row.',
      whyWrong: ['That is the UNION result.', 'Neither UNION nor UNION ALL gives 2 here.', '', 'Only one department is named IT.'],
    },
    {
      difficulty: 'BASIC', question: 'Which statement about DELETE and TRUNCATE in MySQL (InnoDB) is correct?',
      options: ['TRUNCATE can have a WHERE clause', 'DELETE resets AUTO_INCREMENT', 'TRUNCATE can be rolled back like DELETE', 'TRUNCATE removes all rows, causes an implicit commit and resets AUTO_INCREMENT'], answer: 3,
      explanation: 'TRUNCATE TABLE is DDL: it empties the whole table quickly, commits implicitly and resets the AUTO_INCREMENT counter. DELETE is DML, can use WHERE and can be rolled back in a transaction.',
      whyWrong: ['TRUNCATE always removes every row.', 'DELETE keeps the AUTO_INCREMENT counter.', 'TRUNCATE commits implicitly, so ROLLBACK cannot undo it.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'If every employee earned exactly 50000, what would this return?',
      code: `SELECT MAX(salary) AS second_highest
FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);`,
      options: ['One row containing NULL', '50000', 'Empty set', 'An error'], answer: 0,
      explanation: 'No salary is below 50000, so MAX runs over zero rows. An aggregate without GROUP BY always returns one row, here NULL. (The LIMIT 1 OFFSET 1 version would return an empty set.)',
      whyWrong: ['', '50000 is the highest, not the second highest.', 'That is what DISTINCT ... LIMIT 1 OFFSET 1 returns.', 'The query is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In the example\'s Q2 (IT salaries 120000, 95000, 95000, 70000), what RANK() and DENSE_RANK() does Deepa (70000) get?',
      options: ['4 and 4', '3 and 3', '4 and 3', '3 and 4'], answer: 2,
      explanation: 'RANK skips a number after the tie at rank 2 (1, 2, 2, 4); DENSE_RANK does not (1, 2, 2, 3).',
      whyWrong: ['DENSE_RANK has no gaps, so it is 3.', 'RANK leaves a gap after a tie, so it is 4.', '', 'The two values are swapped.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Sales has Elena (id 5), Farhan (id 6) and Gauri (id 7). What does this return?',
      code: `SELECT name FROM (
  SELECT name, ROW_NUMBER() OVER (ORDER BY emp_id) AS rn
  FROM employee WHERE dept_id = 2
) t
WHERE MOD(rn, 2) = 1
ORDER BY rn;`,
      options: ['Elena, Gauri', 'Farhan', 'Elena, Farhan, Gauri', 'Gauri'], answer: 0,
      explanation: 'The row numbers are 1 (Elena), 2 (Farhan), 3 (Gauri). Odd positions are 1 and 3. Note that WHERE emp_id % 2 = 1 would return Elena and Gauri here too, but only by luck: it tests odd ids, not odd positions.',
      whyWrong: ['', 'Farhan is at position 2, an even row.', 'MOD(rn, 2) = 1 removes the even row.', 'Elena at position 1 is also odd.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Ranks per department: IT 120000, 95000, 95000, 70000; Sales 85000, 80000, 60000; HR 50000. How many rows does this return?',
      code: `SELECT COUNT(*) FROM (
  SELECT ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn
  FROM employee WHERE dept_id IS NOT NULL
) t
WHERE rn <= 2;`,
      options: ['6', '5', '8', '3'], answer: 1,
      explanation: 'ROW_NUMBER gives unique numbers, so IT keeps only 2 rows (one of the tied 95000 employees is dropped), Sales 2 and HR 1: 5. The DENSE_RANK version in the example keeps both ties and returns 6.',
      whyWrong: ['6 is the DENSE_RANK result, which keeps both tied IT employees.', '', '8 is every employee.', 'That would be one row per department.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What running totals does this return for IT (Anil 120000, Bhavna 95000, Chetan 95000, Deepa 70000)?',
      code: `SELECT name, SUM(salary) OVER (ORDER BY salary DESC) AS running
FROM employee WHERE dept_id = 1
ORDER BY salary DESC, emp_id;`,
      options: ['120000, 215000, 310000, 380000', '120000, 95000, 95000, 70000', '380000 on every row', '120000, 310000, 310000, 380000'], answer: 3,
      explanation: 'The default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, so Bhavna and Chetan (equal salary, "peers") are added together and both show 310000. Use ROWS BETWEEN ... or a unique tie-breaker for 215000 then 310000.',
      whyWrong: ['That is the ROWS-frame result; the default RANGE frame groups the tied rows.', 'That is just the salary column.', 'That would be SUM(salary) OVER () with no ORDER BY.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'For the values 100, 90, 90, 80 (ordered descending), what do ROW_NUMBER, RANK and DENSE_RANK return?',
      options: ['1,2,2,3 / 1,2,2,4 / 1,2,3,4', '1,2,3,4 / 1,2,2,4 / 1,2,2,3', '1,2,3,4 / 1,2,2,3 / 1,2,2,4', '1,1,2,3 / 1,2,2,3 / 1,2,2,4'], answer: 1,
      explanation: 'ROW_NUMBER is always unique; RANK repeats and then skips; DENSE_RANK repeats without skipping.',
      whyWrong: ['The order of the three functions is reversed.', '', 'RANK and DENSE_RANK are swapped.', 'ROW_NUMBER never repeats a number.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does MySQL reject this statement, and what is a fix?',
      code: `DELETE FROM employee
WHERE emp_id NOT IN (SELECT MIN(emp_id) FROM employee GROUP BY email);`,
      options: ['MIN cannot be used with GROUP BY', 'NOT IN is not allowed in DELETE', 'DELETE needs a LIMIT', 'ERROR 1093: you cannot select from the table being deleted from in a subquery; wrap the subquery in a derived table or use a multi-table DELETE with a self join'], answer: 3,
      explanation: 'MySQL forbids reading the target table in a subquery of the same UPDATE/DELETE. SELECT keep_id FROM (SELECT MIN(emp_id) AS keep_id ...) k forces a materialised temporary table, as in the example\'s Q8.',
      whyWrong: ['MIN with GROUP BY is fine.', 'NOT IN is allowed in DELETE when the subquery reads another table.', 'LIMIT is optional.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Window function', meaning: 'Computes a value per row from a window of related rows (OVER (PARTITION BY ... ORDER BY ...)) without collapsing rows. MySQL 8.0+.' },
    { term: 'ROW_NUMBER()', meaning: 'Unique sequential number per row in the window: 1, 2, 3, 4.' },
    { term: 'RANK()', meaning: 'Ties share a rank, then a gap: 1, 2, 2, 4.' },
    { term: 'DENSE_RANK()', meaning: 'Ties share a rank, no gap: 1, 2, 2, 3. Used for Nth highest.' },
    { term: 'PARTITION BY', meaning: 'Splits rows into groups for a window function; numbering/totals restart per group.' },
    { term: 'Running total', meaning: 'SUM(x) OVER (ORDER BY y): the cumulative sum up to the current row.' },
    { term: 'Anti-join', meaning: 'Rows with no match in another table: NOT EXISTS or LEFT JOIN ... IS NULL.' },
  ],
  importantNotes: [
    'Always ask about ties and NULLs before writing an interview query; they change the correct answer.',
    'Window functions and CTEs need MySQL 8.0+. For 5.7, use subqueries, self joins or user variables.',
    'You cannot filter on a window function in the same SELECT; wrap it in a derived table or CTE.',
    'Second highest: MAX(...) WHERE salary < MAX returns NULL when missing; DISTINCT ... LIMIT 1 OFFSET 1 returns an empty set.',
    'All eight queries in the example were run on the course checker (H2 in MySQL mode). DATE_FORMAT and the multi-table DELETE are MySQL syntax shown only in the syntax section.',
  ],
  quickRevision: [
    'Second highest: MAX < MAX, DISTINCT LIMIT 1 OFFSET 1, or DENSE_RANK = 2.',
    'Top N per group: DENSE_RANK/ROW_NUMBER OVER (PARTITION BY g ORDER BY x DESC) in a derived table, then WHERE rnk <= N.',
    'More than manager: employee e JOIN employee m ON e.manager_id = m.emp_id WHERE e.salary > m.salary.',
    'Duplicates: GROUP BY col HAVING COUNT(*) > 1. Delete keeping lowest id: self-join DELETE or NOT IN derived table.',
    'No employees: NOT EXISTS / LEFT JOIN ... IS NULL (avoid NOT IN with NULLs).',
    'Running total: SUM(x) OVER (ORDER BY y). Odd rows: MOD(ROW_NUMBER(), 2) = 1.',
  ],
}
