import type { Lesson } from '../types'

export const subqueries: Lesson = {
  slug: 'm10-subqueries',
  readMinutes: 25,
  kidExplanation:
    'Your teacher says: "Stand up if you are taller than the average height of the class." To follow that rule, someone first has to measure everyone and work out the average. Only then can each child compare. That first job, "find the average", is a small question inside the big question. In SQL, a small query written inside a bigger query is called a subquery. The inner question is answered first, and its answer is used by the outer question.',
  simplerExplanation:
    'Think of asking your mother: "Can I buy the same shoes that my best friend bought?" Before she can answer, she must find out which shoes your friend bought. That is the inner question. Another example: a quiz master asks "Name the players who scored more runs than the captain." First you look up the captain\'s runs (inner query), then you check each player against that number (outer query). If the rule changes to "more than the average of their own team", you have to re-check the team for every player; that is a correlated subquery.',
  definition:
    'A subquery (inner query) is a SELECT written inside another SQL statement, in parentheses. A scalar subquery returns one value and can be used wherever a value is allowed (WHERE, SELECT, HAVING). A multi-row subquery is used with IN, NOT IN, ANY, ALL or EXISTS. A correlated subquery refers to columns of the outer query, so logically it is evaluated once per outer row. A derived table is a subquery in the FROM clause and must have an alias. A CTE (Common Table Expression, WITH name AS (...)) is a named subquery defined before the main query, available in MySQL 8.0+, and can be recursive.',
  why: [
    'Some questions need an intermediate answer first: "employees above the average salary", "products never ordered", "the second-highest salary".',
    'Subqueries let you build a complex query in readable steps, especially with CTEs.',
    'EXISTS / NOT EXISTS are the clearest way to ask "is there any related row?" without duplicating rows the way a JOIN can.',
    'Interviewers love the NOT IN + NULL trap, correlated subqueries ("above their department\'s average") and "subquery or JOIN, which is faster?".',
    'Recursive CTEs are the standard SQL way to walk hierarchies such as org charts, category trees and folder structures.',
  ],
  realWorld: {
    title: 'An HR salary review',
    text: 'HR wants to flag "people paid above their own department\'s average" for a budget review, and "departments that have nobody in them yet" to close unused cost centres. The first is a correlated subquery (compare each person with an average computed for their department). The second is NOT EXISTS (keep a department if no employee row points to it). The org-chart page on the intranet, showing who reports to whom at each level, is a recursive CTE.',
  },
  internal: [
    'A non-correlated subquery does not depend on the outer row, so MySQL can evaluate it once and reuse the result (for example the company average in query 1).',
    'A correlated subquery depends on the outer row (x.dept_id = e.dept_id). Logically it runs once per outer row; The optimizer can sometimes avoid repeated work (for example by turning IN/EXISTS into semijoins, see below). Still, on large tables a correlated subquery without a good index can be slow.',
    'For IN (subquery) and EXISTS (subquery), the MySQL 8 optimizer usually applies semijoin strategies (it turns them into a join that stops at the first match). NOT IN / NOT EXISTS become antijoins (since 8.0.17). So the old advice "always rewrite IN as a JOIN" is mostly outdated; check with EXPLAIN.',
    'NOT IN and NULL: x NOT IN (1, 2, NULL) means x <> 1 AND x <> 2 AND x <> NULL. The last part is UNKNOWN, so the whole condition is never TRUE and the query returns no rows. NOT EXISTS only checks whether a matching row exists, so NULLs do not break it.',
    'Derived tables are materialised (computed into a temporary table) or merged into the outer query by the optimizer. MySQL requires every derived table to have an alias.',
    'A recursive CTE has an anchor member (the starting rows) and a recursive member that refers to the CTE itself, joined with UNION ALL. MySQL repeats the recursive member until it produces no new rows; cte_max_recursion_depth (default 1000) stops runaway recursion.',
    'ANY / ALL compare a value with every row of a subquery. x > ANY (...) is TRUE if x beats at least one value; x > ALL (...) is TRUE if x beats every value, and it is TRUE when the subquery returns no rows at all.',
  ],
  syntax: {
    language: 'sql',
    code: `-- Scalar subquery (must return exactly one row, one column)
SELECT name FROM employee WHERE salary = (SELECT MAX(salary) FROM employee);

-- Multi-row: IN / NOT IN / ANY / ALL
SELECT name FROM employee WHERE dept_id IN (SELECT dept_id FROM department WHERE dept_name = 'Support');
SELECT name FROM employee WHERE salary > ALL (SELECT salary FROM employee WHERE dept_id = 2);
SELECT name FROM employee WHERE salary > ANY (SELECT salary FROM employee WHERE dept_id = 2);

-- EXISTS / NOT EXISTS (correlated)
SELECT d.dept_name FROM department d
WHERE EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);

-- Derived table: alias required
SELECT t.dept_id, t.avg_sal
FROM (SELECT dept_id, AVG(salary) AS avg_sal FROM employee GROUP BY dept_id) AS t;
-- without "AS t" MySQL says:
-- ERROR 1248 (42000): Every derived table must have its own alias

-- CTE (MySQL 8.0+): name the step, then use it (even several times)
WITH dept_avg AS (
  SELECT dept_id, AVG(salary) AS avg_sal FROM employee GROUP BY dept_id
)
SELECT e.name, e.salary, a.avg_sal
FROM employee e JOIN dept_avg a ON a.dept_id = e.dept_id
WHERE e.salary > a.avg_sal;`,
    note: 'Use = only with a subquery that returns one row; otherwise MySQL fails with ERROR 1242 (21000): Subquery returns more than 1 row. Use IN for lists. In EXISTS the SELECT list does not matter (SELECT 1 is a convention). The last CTE is the JOIN-based rewrite of the correlated subquery in the example.',
  },
  example: {
    title: 'Scalar, correlated, NOT IN vs NOT EXISTS, derived table and recursive CTE',
    language: 'sql',
    code: `CREATE TABLE department (dept_id INT PRIMARY KEY, dept_name VARCHAR(20) NOT NULL);
CREATE TABLE employee (
  emp_id     INT PRIMARY KEY,
  name       VARCHAR(20) NOT NULL,
  dept_id    INT,
  salary     DECIMAL(10,2) NOT NULL,
  manager_id INT
);
INSERT INTO department VALUES (1,'Engineering'),(2,'Support'),(3,'Research');
INSERT INTO employee VALUES (1,'Vikram',1,150000,NULL),(2,'Sneha',1,90000,1),
  (3,'Rahul',1,70000,2),(4,'Isha',2,60000,1),(5,'Karan',2,40000,4),(6,'Maria',NULL,55000,1);
-- @echo -- 1. Scalar subquery in WHERE and SELECT: above the company average
SELECT name, salary, (SELECT ROUND(AVG(salary), 2) FROM employee) AS company_avg
FROM employee
WHERE salary > (SELECT AVG(salary) FROM employee)
ORDER BY salary DESC;
-- @echo -- 2. Correlated subquery: above THEIR OWN department's average
SELECT e.name, e.dept_id, e.salary
FROM employee e
WHERE e.salary > (SELECT AVG(x.salary) FROM employee x WHERE x.dept_id = e.dept_id)
ORDER BY e.emp_id;
-- @echo -- 3a. NOT IN trap: Maria's NULL dept_id makes NOT IN return nothing
SELECT dept_name FROM department
WHERE dept_id NOT IN (SELECT dept_id FROM employee);
-- @echo -- 3b. NOT EXISTS is NULL-safe
SELECT d.dept_name FROM department d
WHERE NOT EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);
-- @echo -- 4. Derived table in FROM (the alias t is required)
SELECT d.dept_name, t.headcount, t.avg_sal
FROM (SELECT dept_id, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_sal
      FROM employee GROUP BY dept_id) t
JOIN department d ON d.dept_id = t.dept_id
ORDER BY t.avg_sal DESC;
-- @echo -- 5. Recursive CTE: the org chart, level by level
WITH RECURSIVE org (emp_id, name, lvl) AS (
  SELECT emp_id, name, 1 FROM employee WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.name, o.lvl + 1 FROM employee e JOIN org o ON e.manager_id = o.emp_id
)
SELECT lvl, name FROM org ORDER BY lvl, emp_id;`,
    output: `Query OK, 3 rows affected

Query OK, 6 rows affected

-- 1. Scalar subquery in WHERE and SELECT: above the company average
+--------+-----------+-------------+
| name   | salary    | company_avg |
+--------+-----------+-------------+
| Vikram | 150000.00 |    77500.00 |
| Sneha  |  90000.00 |    77500.00 |
+--------+-----------+-------------+
2 rows in set

-- 2. Correlated subquery: above THEIR OWN department's average
+--------+---------+-----------+
| name   | dept_id | salary    |
+--------+---------+-----------+
| Vikram |       1 | 150000.00 |
| Isha   |       2 |  60000.00 |
+--------+---------+-----------+
2 rows in set

-- 3a. NOT IN trap: Maria's NULL dept_id makes NOT IN return nothing
Empty set

-- 3b. NOT EXISTS is NULL-safe
+-----------+
| dept_name |
+-----------+
| Research  |
+-----------+
1 row in set

-- 4. Derived table in FROM (the alias t is required)
+-------------+-----------+-----------+
| dept_name   | headcount | avg_sal   |
+-------------+-----------+-----------+
| Engineering |         3 | 103333.33 |
| Support     |         2 |  50000.00 |
+-------------+-----------+-----------+
2 rows in set

-- 5. Recursive CTE: the org chart, level by level
+-----+--------+
| lvl | name   |
+-----+--------+
|   1 | Vikram |
|   2 | Sneha  |
|   2 | Isha   |
|   2 | Maria  |
|   3 | Rahul  |
|   3 | Karan  |
+-----+--------+
6 rows in set`,
    lineByLine: [
      { lines: '1', text: 'Three departments. Research will have no employees.' },
      { lines: '2-8', text: 'employee: dept_id is nullable and manager_id points to another employee (the org chart).' },
      { lines: '9-11', text: 'Seed data. Vikram is the top boss (manager_id NULL). Maria has no department (dept_id NULL), which sets up the NOT IN trap.' },
      { lines: '13', text: 'A scalar subquery in the SELECT list: it returns one value, shown on every row.' },
      { lines: '15', text: 'A scalar subquery in WHERE. It does not depend on the outer row, so it is computed once: 465000 / 6 = 77500. Only Vikram and Sneha earn more.' },
      { lines: '16', text: 'ORDER BY makes the output order fixed.' },
      { lines: '18-19', text: 'The outer query reads every employee, aliased e.' },
      { lines: '20', text: 'Correlated subquery: x.dept_id = e.dept_id refers to the outer row e, so the average is recalculated for each employee\'s own department. For Maria, x.dept_id = NULL matches nothing, the average is NULL, and salary > NULL is UNKNOWN, so she is left out.' },
      { lines: '23-24', text: 'NOT IN against a list that contains NULL (Maria\'s dept_id). Research\'s 3 NOT IN (1, 1, 1, 2, 2, NULL) is UNKNOWN, not TRUE, so even Research is not returned: Empty set.' },
      { lines: '26-27', text: 'NOT EXISTS asks "is there no employee row with this dept_id?". NULLs cannot match, so they do no harm. Research is returned correctly.' },
      { lines: '29-33', text: 'A derived table: the inner GROUP BY builds a small per-department table, named t, which is then joined like a real table. MySQL rejects a derived table without an alias. Maria\'s NULL group has no department, so the inner join drops it.' },
      { lines: '35', text: 'WITH RECURSIVE declares a CTE named org with three columns. The column list is optional in MySQL; it is written here for clarity.' },
      { lines: '36', text: 'Anchor member: the starting row(s), the employee with no manager, at level 1.' },
      { lines: '37', text: 'UNION ALL glues each new level to the previous ones.' },
      { lines: '38', text: 'Recursive member: employees whose manager is already in org, one level deeper. It repeats until no new rows are found.' },
      { lines: '40', text: 'The main query reads the finished CTE like a table.' },
    ],
  },
  execution: [
    'The tables are created and seeded (3 departments, 6 employees).',
    'Query 1: the inner AVG is computed once (77500). Each employee\'s salary is compared with it; 150000 and 90000 pass. The SELECT-list subquery prints 77500.00 on each row.',
    'Query 2: for Vikram, the inner query averages department 1 (150000, 90000, 70000 → 103333.33): 150000 is higher, keep. Sneha 90000 and Rahul 70000 are lower. For Isha, department 2 averages 50000: 60000 is higher, keep. Karan 40000 is lower. Maria\'s average is NULL, so she is not kept.',
    'Query 3a: the subquery returns 1, 1, 1, 2, 2, NULL. For Engineering and Support, dept_id is in the list → FALSE. For Research, 3 NOT IN (..., NULL) → UNKNOWN. Nothing is TRUE: Empty set.',
    'Query 3b: Engineering and Support have matching employees, so NOT EXISTS is FALSE. Research has none, so NOT EXISTS is TRUE: Research.',
    'Query 4: the derived table t has rows (NULL, 1, 55000.00), (1, 3, 103333.33), (2, 2, 50000.00). Joining to department drops the NULL row. Sorted by avg_sal descending.',
    'Query 5: anchor = Vikram (level 1). Round 1 finds Sneha, Isha, Maria (manager 1) at level 2. Round 2 finds Rahul (manager Sneha) and Karan (manager Isha) at level 3. Round 3 finds nobody, so the recursion stops.',
  ],
  diagram: {
    title: 'Non-correlated vs correlated subquery, and the NOT IN + NULL trap',
    ascii: `  NON-CORRELATED (runs once)              CORRELATED (re-evaluated per outer row)
  ┌──────────────────────────────┐        ┌──────────────────────────────────────────┐
  │ SELECT AVG(salary)           │        │ outer row e = Vikram (dept 1)             │
  │ FROM employee   → 77500      │        │   inner: AVG where dept_id = 1 → 103333   │
  └──────────────┬───────────────┘        │ outer row e = Isha (dept 2)               │
                 ▼                        │   inner: AVG where dept_id = 2 → 50000    │
  WHERE salary > 77500                    │ outer row e = Maria (dept NULL)           │
  (same number for every row)             │   inner: AVG where dept_id = NULL → NULL  │
                                          └──────────────────────────────────────────┘

  NOT IN with a NULL in the list:
     3 NOT IN (1, 2, NULL)
   = 3 <> 1  AND  3 <> 2  AND  3 <> NULL
   =  TRUE   AND   TRUE   AND  UNKNOWN   =  UNKNOWN  → row NOT returned

  Recursive CTE (org chart):
     level 1:  Vikram
                 ├── level 2: Sneha ── level 3: Rahul
                 ├── level 2: Isha  ── level 3: Karan
                 └── level 2: Maria`,
  },
  mistakes: [
    {
      mistake: 'Using NOT IN (SELECT col ...) when col can be NULL.',
      fix: 'One NULL makes NOT IN return no rows. Use NOT EXISTS, or add WHERE col IS NOT NULL inside the subquery.',
    },
    {
      mistake: 'Using = with a subquery that can return several rows: WHERE dept_id = (SELECT dept_id FROM department).',
      fix: 'MySQL fails with ERROR 1242 (21000): Subquery returns more than 1 row. Use IN, or make the subquery return one row (an aggregate or LIMIT 1 with ORDER BY).',
    },
    {
      mistake: 'Forgetting the alias of a derived table: SELECT * FROM (SELECT ...).',
      fix: 'MySQL requires it: ERROR 1248 (42000): Every derived table must have its own alias. Write FROM (SELECT ...) AS t.',
    },
    {
      mistake: 'Writing a correlated subquery in the SELECT list of a big report (one subquery per row per column).',
      fix: 'It may run once per row. Rewrite as a JOIN to a grouped derived table/CTE, or use a window function such as AVG(salary) OVER (PARTITION BY dept_id).',
    },
    {
      mistake: 'Writing a recursive CTE without a stopping condition, or with a cycle in the data (A manages B, B manages A).',
      fix: 'MySQL stops at cte_max_recursion_depth (1000) with an error. Make sure the recursive member eventually returns no rows, e.g. add WHERE o.lvl < 10 or track the visited path.',
    },
    {
      mistake: 'Trying to modify a table while selecting from the same table in a subquery: DELETE FROM employee WHERE emp_id IN (SELECT ... FROM employee ...).',
      fix: 'MySQL rejects it with ERROR 1093 (HY000): You can\'t specify target table \'employee\' for update in FROM clause. Use a multi-table DELETE with a JOIN, or wrap the subquery in a derived table.',
    },
  ],
  realTimeUsage: [
    'JPQL supports subqueries in WHERE and HAVING: @Query("SELECT e FROM Employee e WHERE e.salary > (SELECT AVG(x.salary) FROM Employee x WHERE x.department = e.department)").',
    'Spring Data JPA has no derived-method keyword for subqueries; use @Query, the Criteria API (CriteriaQuery.subquery(...)) or Specifications. Hibernate 6 also supports subqueries in the FROM clause in HQL.',
    'CTEs and recursive CTEs are usually written as native queries (@Query(nativeQuery = true)) because JPQL has no WITH clause; Hibernate 6.2+ added CTE support to HQL.',
    'Category trees in e-commerce (Electronics → Mobiles → Android) and org charts in HR systems are loaded with a recursive CTE instead of one query per level from Java (which would be an N+1 problem).',
    'NOT EXISTS is the safe way to write "orders without payment" or "users without a role" reconciliation queries in batch jobs, because foreign key columns are often nullable.',
    'When a subquery is slow, developers check EXPLAIN in MySQL 8 for DEPENDENT SUBQUERY (correlated, re-executed) vs semijoin/antijoin strategies, and add an index on the correlated column (here employee.dept_id).',
  ],
  interview: [
    {
      q: 'What is a correlated subquery? Write one that finds employees earning more than their department\'s average.',
      a: 'A correlated subquery refers to a column of the outer query, so it is logically evaluated once per outer row. SELECT e.name, e.salary FROM employee e WHERE e.salary > (SELECT AVG(x.salary) FROM employee x WHERE x.dept_id = e.dept_id); A non-correlated subquery (SELECT AVG(salary) FROM employee) is independent and runs once. For large tables the same result can be computed with a JOIN to a grouped derived table/CTE (one pass to compute all averages) or with a window function: SELECT * FROM (SELECT e.*, AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg FROM employee e) t WHERE salary > dept_avg; Make sure employee.dept_id is indexed.',
      followUps: ['What happens to an employee with a NULL dept_id?', 'How would you rewrite it with a window function?'],
    },
    {
      q: 'Explain the difference between IN, EXISTS, NOT IN and NOT EXISTS. Why is NOT IN dangerous?',
      a: 'IN compares a value with the list of values returned by the subquery. EXISTS returns TRUE as soon as the subquery returns any row, usually correlated with the outer row. For positive checks they generally give the same result and MySQL 8 optimises both as semijoins. NOT IN breaks with NULLs: if the subquery returns even one NULL, x NOT IN (...) is never TRUE, so the query returns no rows (the example shows Research disappearing because Maria has a NULL dept_id). NOT EXISTS is not affected by NULLs. So prefer NOT EXISTS (or LEFT JOIN ... IS NULL) for "has no related rows" questions.',
      followUps: ['What does 3 IN (1, 2, NULL) return?', 'Which is faster, EXISTS or IN?'],
    },
    {
      q: 'Subquery or JOIN: which is faster?',
      a: 'There is no single answer; it depends on the optimizer and indexes. In old MySQL (5.5 and earlier) IN subqueries were often executed as dependent subqueries per row, which created the rule "rewrite as JOIN". MySQL 5.6+ and 8.0 convert IN/EXISTS into semijoins and NOT IN/NOT EXISTS into antijoins, so they often run the same as the join. A JOIN can also produce duplicates (one-to-many) that then need DISTINCT, which a semijoin avoids. Correlated scalar subqueries in SELECT can still be slow on big tables. The professional answer: write the clearest query, check EXPLAIN (look for DEPENDENT SUBQUERY or full scans), index the join/correlation columns, and rewrite only if the plan is bad.',
      followUps: ['What does DEPENDENT SUBQUERY mean in EXPLAIN?', 'When would a JOIN return more rows than an IN subquery?'],
    },
    {
      q: 'What is a CTE? How is it different from a derived table, and what is a recursive CTE?',
      a: 'A CTE (WITH name AS (SELECT ...)) is a named temporary result that exists only for one statement. MySQL supports CTEs since 8.0. Compared with a derived table, a CTE is defined once at the top, reads top-down, and can be referenced several times in the same query (a derived table must be repeated). A recursive CTE (WITH RECURSIVE) has an anchor query and a recursive query joined by UNION ALL; the recursive part refers to the CTE itself and repeats until it returns no rows. It is used for hierarchies (org chart, category tree) and for generating series (dates 1..31). Recursion depth is limited by cte_max_recursion_depth (default 1000).',
      followUps: ['Is a CTE materialised or merged in MySQL?', 'How would you print the full path "Vikram > Sneha > Rahul" with a recursive CTE?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which kind of subquery can be used with = or > in a WHERE clause?',
      options: ['Any subquery', 'A subquery that returns several columns', 'A scalar subquery (one row, one column)', 'Only a subquery in the FROM clause'], answer: 2,
      explanation: 'Comparison operators need a single value, so the subquery must return exactly one row and one column.',
      whyWrong: ['A multi-row result causes MySQL ERROR 1242.', 'A single value is needed, not several columns.', '', 'FROM-clause subqueries are derived tables, a different thing.'],
    },
    {
      difficulty: 'BASIC', question: 'When is EXISTS (subquery) TRUE?',
      options: ['When the subquery returns at least one row', 'When the subquery returns exactly one row', 'When the subquery returns no NULL values', 'When the subquery returns the value TRUE'], answer: 0,
      explanation: 'EXISTS only checks whether any row comes back; the values (even NULLs) do not matter.',
      whyWrong: ['', 'Two or more rows also make EXISTS TRUE.', 'NULL values inside the rows do not affect EXISTS.', 'The selected values are ignored; SELECT 1 is just a convention.'],
    },
    {
      difficulty: 'BASIC', question: 'What does MySQL do with this query?',
      code: `SELECT * FROM (SELECT dept_id, COUNT(*) FROM employee GROUP BY dept_id);`,
      options: ['Returns the counts per department', 'Returns an empty set', 'Ignores the inner query', 'ERROR 1248 (42000): Every derived table must have its own alias'], answer: 3,
      explanation: 'A subquery in FROM is a derived table and MySQL requires a name for it: ... GROUP BY dept_id) AS t.',
      whyWrong: ['It would, after adding an alias.', 'It is an error, not an empty result.', 'The statement fails before running.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The department table has 3 rows. What does this return?',
      code: `SELECT 'found' AS result
FROM department
WHERE 3 NOT IN (1, 2, NULL);`,
      options: ['3 rows with found', '1 row with found', 'Empty set', 'An error'], answer: 2,
      explanation: '3 NOT IN (1, 2, NULL) means 3<>1 AND 3<>2 AND 3<>NULL. The last part is UNKNOWN, so the condition is never TRUE.',
      whyWrong: ['The condition is UNKNOWN for every row, not TRUE.', 'The condition does not depend on the row, and it is never TRUE.', '', 'NULL in an IN list is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Sneha and Isha report to Vikram, Rahul reports to Sneha, Karan to Isha, Maria to Vikram. What does this return?',
      code: `SELECT name FROM employee e
WHERE EXISTS (SELECT 1 FROM employee r WHERE r.manager_id = e.emp_id)
ORDER BY emp_id;`,
      options: ['Vikram only', 'Vikram, Sneha, Isha', 'Rahul, Karan, Maria', 'All six employees'], answer: 1,
      explanation: 'The correlated EXISTS keeps an employee when at least one other row has them as manager, i.e. everyone who manages someone.',
      whyWrong: ['Sneha and Isha also have reports.', '', 'Those are people with no reports (NOT EXISTS would return them).', 'Rahul, Karan and Maria manage nobody.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Department 2 salaries are 60000 and 40000. Salaries: Vikram 150000, Sneha 90000, Rahul 70000, Isha 60000, Karan 40000, Maria 55000. What does this return?',
      code: `SELECT name FROM employee
WHERE salary > ALL (SELECT salary FROM employee WHERE dept_id = 2)
ORDER BY emp_id;`,
      options: ['Vikram, Sneha, Rahul', 'Vikram, Sneha, Rahul, Isha, Maria', 'Vikram only', 'Empty set'], answer: 0,
      explanation: '> ALL means greater than every value, i.e. greater than the maximum (60000).',
      whyWrong: ['', 'That is > ANY (greater than the minimum, 40000).', 'Sneha and Rahul also beat 60000.', 'Three salaries are above 60000.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The department table has 3 rows. What does MySQL do?',
      code: `SELECT name FROM employee
WHERE dept_id = (SELECT dept_id FROM department);`,
      options: ['Returns employees of the first department', 'Returns employees of all departments', 'Returns an empty set', 'ERROR 1242 (21000): Subquery returns more than 1 row'], answer: 3,
      explanation: '= needs a single value but the subquery returns 3 rows. Use IN for a list.',
      whyWrong: ['MySQL does not pick a row for you.', 'That would be the IN version.', 'It is a runtime error, not an empty set.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Research (dept_id 3) has no employees. The employee table has 6 rows. What does this return?',
      code: `SELECT COUNT(*) FROM employee
WHERE salary > ALL (SELECT salary FROM employee WHERE dept_id = 3);`,
      options: ['0', '6', 'NULL', 'An error because the subquery is empty'], answer: 1,
      explanation: '> ALL over an empty set is TRUE (there is no value to beat), so every row qualifies. > ANY over an empty set is FALSE and would give 0.',
      whyWrong: ['That is the result of > ANY with an empty subquery.', '', 'COUNT(*) never returns NULL.', 'An empty subquery is legal.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Is IN (subquery) always slower than a JOIN in MySQL 8?" Best answer?',
      options: ['Yes, always rewrite subqueries as joins', 'No, subqueries are always faster', 'Not necessarily: MySQL 8 turns IN/EXISTS into semijoins, so check EXPLAIN and index the correlated columns', 'Only EXISTS is optimised; IN never is'], answer: 2,
      explanation: 'Modern MySQL rewrites IN/EXISTS subqueries into semijoins and NOT IN/NOT EXISTS into antijoins. Performance depends on the plan and indexes, not on the syntax.',
      whyWrong: ['That rule comes from MySQL 5.5 and older.', 'Neither form is always faster.', '', 'Both IN and EXISTS can use semijoin strategies.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about CTEs in MySQL is correct?',
      options: ['CTEs (WITH ...) need MySQL 8.0+, can be referenced more than once in a statement, and WITH RECURSIVE can walk hierarchies', 'CTEs are stored permanently like views', 'CTEs are available since MySQL 5.5', 'A recursive CTE has no depth limit'], answer: 0,
      explanation: 'A CTE lives for one statement only. MySQL added CTEs (including recursive ones) in 8.0; recursion is limited by cte_max_recursion_depth (default 1000).',
      whyWrong: ['', 'That is a view; a CTE disappears after the statement.', 'MySQL 5.x has no WITH clause.', 'cte_max_recursion_depth (default 1000) limits it.'],
    },
  ],
  keyDefinitions: [
    { term: 'Subquery', meaning: 'A SELECT inside another statement, written in parentheses.' },
    { term: 'Scalar subquery', meaning: 'Returns exactly one row and one column; usable like a single value.' },
    { term: 'Correlated subquery', meaning: 'Refers to the outer query\'s columns; logically re-evaluated for each outer row.' },
    { term: 'Derived table', meaning: 'A subquery in FROM, used like a table; MySQL requires an alias.' },
    { term: 'EXISTS', meaning: 'TRUE if the subquery returns at least one row; NULL-safe.' },
    { term: 'ANY / ALL', meaning: 'Compare a value with some / every value of a subquery. > ALL (empty) is TRUE.' },
    { term: 'CTE', meaning: 'WITH name AS (...): a named, statement-scoped result (MySQL 8.0+); WITH RECURSIVE for hierarchies.' },
  ],
  importantNotes: [
    'A single NULL in a NOT IN list makes the condition UNKNOWN for every row: demonstrated in query 3a. Prefer NOT EXISTS.',
    'Use = only with scalar subqueries; use IN for lists.',
    'Every derived table needs an alias in MySQL.',
    'CTEs and window functions need MySQL 8.0 or later.',
    'The recursive CTE in the example was run on the course checker (H2 in MySQL mode). The column list after the CTE name is optional in MySQL but required by H2, so it is included; the query is valid MySQL 8 as written.',
  ],
  quickRevision: [
    'Scalar: = (SELECT MAX(...)). List: IN (...). Existence: EXISTS (...).',
    'Correlated = refers to the outer row (x.dept_id = e.dept_id).',
    'NOT IN + NULL → no rows. NOT EXISTS → safe.',
    'Derived table: FROM (SELECT ...) AS t. CTE: WITH t AS (SELECT ...) SELECT ... FROM t.',
    'Recursive CTE = anchor UNION ALL recursive part.',
    '> ANY = above the minimum; > ALL = above the maximum; > ALL (empty) = TRUE.',
  ],
}
