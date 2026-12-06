import type { Lesson } from '../types'

export const selectStatement: Lesson = {
  slug: 'm10-select',
  readMinutes: 22,
  kidExplanation:
    'Imagine a big box of picture cards, one card for every child in your school. Each card says the child\'s name, class and favourite sport. If the teacher says "give me the cards of class 3 children who like football, sorted by name, and only show me their names", you look at every card, keep only the matching ones, put them in order and read out just the names. SELECT is exactly that request, written for a database.',
  simplerExplanation:
    'SELECT is asking a question and getting a list back. "Which fruits in the basket are red?" You look at each fruit, keep the red ones, and say their names. Another example: a library shelf. "Show me all books by R. K. Narayan, newest first, but just the first 5." You filter (by author), sort (newest first) and stop after 5. In SQL that is WHERE, ORDER BY and LIMIT.',
  definition:
    'SELECT reads rows from one or more tables and returns them as a result set. You choose the columns (or expressions) to return, filter rows with WHERE, remove duplicates with DISTINCT, sort with ORDER BY and cut the result with LIMIT/OFFSET. SELECT never changes the data in the table.',
  why: [
    'Almost every screen in an application is a SELECT: a product list, an order history, a user profile, a dashboard count.',
    'Filtering in the database (WHERE) is far faster than loading every row into Java and filtering with streams, because the database can use indexes and sends less data over the network.',
    'Sorting and pagination (ORDER BY + LIMIT/OFFSET) are exactly what Spring Data\'s Pageable and Sort turn into, so you must understand them to read the SQL Hibernate logs.',
    'Interviewers test SELECT details on purpose: NULL handling, AND/OR precedence, LIKE wildcards and the logical execution order catch many candidates.',
  ],
  realWorld: {
    title: 'Searching on a shopping site',
    text: 'When you open "Mobiles under 20,000, brand Samsung or Redmi, sort by price low to high, page 2", the backend runs something like SELECT id, name, price FROM product WHERE category = \'MOBILE\' AND brand IN (\'Samsung\', \'Redmi\') AND price < 20000 ORDER BY price ASC LIMIT 20 OFFSET 20. Every filter checkbox becomes part of the WHERE clause and the page number becomes the OFFSET.',
  },
  internal: [
    'The query text is parsed and checked: do the tables and columns exist, does the user have SELECT privilege?',
    'The optimizer chooses an access path: read the whole table (full scan) or use an index on a column in the WHERE or ORDER BY. EXPLAIN shows this choice (covered in the indexes lesson).',
    'Logically, the clauses run in this order: FROM (pick the table) → WHERE (filter rows) → GROUP BY → HAVING → SELECT (compute columns and aliases) → DISTINCT → ORDER BY → LIMIT/OFFSET. The written order is different from the logical order.',
    'Because SELECT runs after WHERE, a column alias defined in SELECT cannot be used in WHERE. MySQL does allow it in ORDER BY, which runs later.',
    'Comparisons with NULL give UNKNOWN (shown as NULL), not TRUE or FALSE. WHERE keeps only rows where the condition is TRUE, so bonus = NULL keeps nothing. IS NULL / IS NOT NULL are the only correct tests.',
    'AND is evaluated before OR (like * before + in maths). NOT binds tighter than both. Use parentheses whenever you mix AND and OR.',
    'With LIMIT n OFFSET m the server still has to find and skip the first m rows, so very deep pages (OFFSET 100000) get slow. Keyset pagination (WHERE id > last_seen_id ORDER BY id LIMIT n) avoids that.',
    'MySQL 8\'s default collation (utf8mb4_0900_ai_ci) is case-insensitive, so name = \'asha rao\' and LIKE \'a%\' also match \'Asha Rao\'. Some other databases compare case-sensitively.',
  ],
  syntax: {
    language: 'sql',
    code: `SELECT [DISTINCT] col1, col2 AS alias, expression AS alias2
FROM table_name
WHERE condition            -- =, <>, <, >, <=, >=, AND, OR, NOT,
                           -- IN (...), BETWEEN a AND b, LIKE 'p%', IS [NOT] NULL
ORDER BY col1 ASC, col2 DESC
LIMIT row_count OFFSET skip_count;   -- MySQL also accepts LIMIT skip, count

-- CASE expression (works in SELECT, WHERE, ORDER BY, UPDATE ...)
CASE WHEN condition1 THEN result1
     WHEN condition2 THEN result2
     ELSE default_result
END

-- LIKE wildcards:  %  = any number of characters (even zero)
--                  _  = exactly one character`,
    note: 'Keywords are not case-sensitive (select = SELECT), but writing them in capitals is the common convention. ASC is the default sort direction. LIMIT/OFFSET is MySQL/PostgreSQL syntax; the SQL standard (and Oracle 12c+, SQL Server 2012+) uses OFFSET ... ROWS FETCH NEXT ... ROWS ONLY.',
  },
  example: {
    title: 'Filtering, NULLs, LIKE, CASE and pagination on an employee table',
    language: 'sql',
    code: `CREATE TABLE employee (
  id     INT PRIMARY KEY,
  name   VARCHAR(30) NOT NULL,
  dept   VARCHAR(20) NOT NULL,
  city   VARCHAR(20),
  salary DECIMAL(10,2) NOT NULL,
  bonus  DECIMAL(10,2)
);
INSERT INTO employee VALUES
  (1, 'Asha Rao',    'IT',    'Bengaluru', 85000, 5000),
  (2, 'Rahul Mehta', 'HR',    'Mumbai',    52000, NULL),
  (3, 'Priya Nair',  'IT',    'Chennai',   97000, 8000),
  (4, 'John Mathew', 'Sales', 'Mumbai',    61000, 3000),
  (5, 'Sara Khan',   'IT',    'Pune',      72000, NULL),
  (6, 'Arjun Das',   'Sales', 'Kolkata',   45000, 2000);
-- @echo -- Q1: IN + BETWEEN, highest salary first
SELECT name AS employee, dept, salary
FROM employee
WHERE dept IN ('IT', 'Sales') AND salary BETWEEN 60000 AND 90000
ORDER BY salary DESC;
-- @echo -- Q2: = NULL never matches, IS NULL does
SELECT COUNT(*) AS matched FROM employee WHERE bonus = NULL;
SELECT name FROM employee WHERE bonus IS NULL ORDER BY name;
-- @echo -- Q3: LIKE pattern + DISTINCT
SELECT DISTINCT city FROM employee WHERE city LIKE '%ai' ORDER BY city;
-- @echo -- Q4: calculated column, CASE, page 2 with 2 rows per page
SELECT name,
       salary * 12 + COALESCE(bonus, 0) AS yearly_pay,
       CASE WHEN salary >= 80000 THEN 'Senior'
            WHEN salary >= 60000 THEN 'Mid'
            ELSE 'Junior' END AS band
FROM employee
ORDER BY dept ASC, salary DESC
LIMIT 2 OFFSET 2;`,
    output: `Query OK, 6 rows affected

-- Q1: IN + BETWEEN, highest salary first
+-------------+-------+----------+
| employee    | dept  | salary   |
+-------------+-------+----------+
| Asha Rao    | IT    | 85000.00 |
| Sara Khan   | IT    | 72000.00 |
| John Mathew | Sales | 61000.00 |
+-------------+-------+----------+
3 rows in set

-- Q2: = NULL never matches, IS NULL does
+---------+
| matched |
+---------+
|       0 |
+---------+
1 row in set

+-------------+
| name        |
+-------------+
| Rahul Mehta |
| Sara Khan   |
+-------------+
2 rows in set

-- Q3: LIKE pattern + DISTINCT
+---------+
| city    |
+---------+
| Chennai |
| Mumbai  |
+---------+
2 rows in set

-- Q4: calculated column, CASE, page 2 with 2 rows per page
+-----------+------------+--------+
| name      | yearly_pay | band   |
+-----------+------------+--------+
| Asha Rao  | 1025000.00 | Senior |
| Sara Khan |  864000.00 | Mid    |
+-----------+------------+--------+
2 rows in set`,
    lineByLine: [
      { lines: '1-8', text: 'Creates the employee table. bonus allows NULL (no bonus decided yet); every other column except city is NOT NULL.' },
      { lines: '9-15', text: 'One multi-row INSERT seeds six employees. Two of them (Rahul and Sara) have a NULL bonus.' },
      { lines: '16', text: '"-- @echo" lines are only labels printed by this course\'s runner so you can tell the results apart. MySQL treats them as ordinary comments.' },
      { lines: '17', text: 'Picks three columns instead of *. "name AS employee" renames the column in the result only; the table is unchanged.' },
      { lines: '19', text: 'IN (\'IT\', \'Sales\') is a short form of dept = \'IT\' OR dept = \'Sales\'. BETWEEN 60000 AND 90000 includes both ends. Both conditions must be TRUE because they are joined with AND.' },
      { lines: '20', text: 'ORDER BY salary DESC sorts highest first. Without ORDER BY the row order is not guaranteed at all.' },
      { lines: '22', text: 'bonus = NULL is UNKNOWN for every row, even the rows whose bonus really is NULL, so COUNT(*) is 0. This is the classic NULL trap.' },
      { lines: '23', text: 'IS NULL is the correct test and finds the two employees without a bonus.' },
      { lines: '25', text: 'LIKE \'%ai\' means "anything, then ends with ai": Chennai and Mumbai. Mumbai appears twice in the table, but DISTINCT returns it once.' },
      { lines: '27-28', text: 'A calculated column: monthly salary × 12 plus the bonus. COALESCE(bonus, 0) turns NULL into 0; without it, salary * 12 + NULL would be NULL.' },
      { lines: '29-31', text: 'CASE WHEN checks the conditions top to bottom and returns the first match, like an if / else-if chain in Java.' },
      { lines: '33', text: 'Sorts by dept A→Z first; inside the same dept, by salary high→low.' },
      { lines: '34', text: 'LIMIT 2 OFFSET 2 skips 2 rows and returns the next 2: page 2 when the page size is 2. The skipped rows are Rahul (HR) and Priya (IT, 97000).' },
    ],
  },
  execution: [
    'CREATE TABLE and INSERT build the table with 6 rows (DDL prints nothing; the INSERT reports 6 rows affected).',
    'Q1: FROM employee → WHERE keeps IT/Sales rows with salary between 60000 and 90000 (Asha 85000, Sara 72000, John 61000; Priya 97000 is too high, Arjun 45000 too low) → SELECT keeps 3 columns and applies the alias → ORDER BY salary DESC.',
    'Q2a: for every row, bonus = NULL evaluates to UNKNOWN, so WHERE drops all of them and COUNT(*) returns 0.',
    'Q2b: bonus IS NULL is TRUE for Rahul and Sara, so they are returned, sorted by name.',
    'Q3: WHERE city LIKE \'%ai\' keeps Mumbai, Chennai, Mumbai → DISTINCT removes the duplicate → ORDER BY city.',
    'Q4: FROM → (no WHERE) → SELECT computes yearly_pay and band for all 6 rows → ORDER BY dept, salary DESC gives Rahul, Priya, Asha, Sara, John, Arjun → OFFSET 2 skips Rahul and Priya → LIMIT 2 returns Asha and Sara.',
  ],
  diagram: {
    title: 'Written order vs logical execution order of a SELECT',
    ascii: `  WRITTEN ORDER                      LOGICAL (EXECUTION) ORDER
  ─────────────                      ─────────────────────────
  SELECT   name, salary*12 AS y      1. FROM      employee       (all 6 rows)
  FROM     employee                  2. WHERE     dept IN (...)  (filter rows)
  WHERE    dept IN ('IT','Sales')    3. GROUP BY  ...            (make groups)
  GROUP BY ...                       4. HAVING    ...            (filter groups)
  HAVING   ...                       5. SELECT    name, y        (columns, aliases)
  ORDER BY y DESC                    6. DISTINCT                 (drop duplicates)
  LIMIT    2 OFFSET 2                7. ORDER BY  y DESC         (sort)
                                     8. LIMIT     2 OFFSET 2     (cut)

  FROM ──▶ WHERE ──▶ GROUP BY ──▶ HAVING ──▶ SELECT ──▶ ORDER BY ──▶ LIMIT
                                              │
                         alias "y" is born here: not visible in WHERE,
                         visible in ORDER BY (MySQL)

  NULL logic in WHERE:  TRUE → row kept   FALSE → dropped   UNKNOWN (NULL) → dropped`,
  },
  mistakes: [
    { mistake: 'Writing WHERE bonus = NULL or WHERE bonus != NULL.', fix: 'Any comparison with NULL is UNKNOWN, so no rows match. Use IS NULL / IS NOT NULL (or COALESCE when you want a default).' },
    { mistake: 'Mixing AND and OR without brackets: WHERE dept = \'IT\' OR dept = \'Sales\' AND salary > 60000.', fix: 'AND runs first, so this means IT OR (Sales AND salary > 60000). Write (dept = \'IT\' OR dept = \'Sales\') AND salary > 60000, or use IN.' },
    { mistake: 'Using a SELECT alias in WHERE: WHERE yearly_pay > 1000000.', fix: 'WHERE runs before SELECT, so MySQL replies ERROR 1054 (42S22): Unknown column \'yearly_pay\' in \'where clause\'. Repeat the expression in WHERE, or wrap the query in a subquery/CTE.' },
    { mistake: 'Relying on the "natural" row order and skipping ORDER BY.', fix: 'Without ORDER BY the database may return rows in any order, and the order can change after an index is added. Always sort when order matters, especially with LIMIT.' },
    { mistake: 'Paginating with LIMIT/OFFSET while ordering by a non-unique column (e.g. ORDER BY salary).', fix: 'Rows with equal salaries can move between pages. Add a unique tie-breaker: ORDER BY salary DESC, id.' },
    { mistake: 'Using SELECT * in application queries.', fix: 'List the columns you need. * sends unneeded data (large TEXT/BLOB columns), prevents covering indexes, and breaks code that reads columns by position when someone adds or reorders a column.' },
    { mistake: 'Writing LIKE \'%phone%\' on a big table and expecting an index to help.', fix: 'A leading % cannot use a normal B-tree index, so it scans every row. A prefix pattern like \'phone%\' can use the index; for real text search use a FULLTEXT index or a search engine.' },
  ],
  realTimeUsage: [
    'Spring Data JPA derived queries are SELECTs generated from method names: findByDeptAndSalaryGreaterThanOrderBySalaryDesc(String dept, BigDecimal min) becomes SELECT ... FROM employee e WHERE e.dept = ? AND e.salary > ? ORDER BY e.salary DESC.',
    'Pagination: repository.findAll(PageRequest.of(2, 20, Sort.by("salary").descending())) makes Hibernate (MySQL dialect) append ORDER BY salary DESC LIMIT ?, ? (or LIMIT ? OFFSET ?), with offset 40 = page 2 × size 20 (pages start at 0). A Page<T> result also runs a second SELECT count(*) query to know the total.',
    'Custom queries use @Query with JPQL (@Query("select e from Employee e where e.bonus is null")) or native SQL (@Query(value = "SELECT * FROM employee WHERE city LIKE %:city%", nativeQuery = true)). Setting spring.jpa.show-sql=true or logging org.hibernate.SQL shows the exact SELECT text.',
    'DTO projections (interface or record projections, or select new com.app.EmpDto(e.name, e.salary) in JPQL) generate a SELECT with only the needed columns: the JPA way of avoiding SELECT *.',
    'Columns used in frequent WHERE and ORDER BY clauses (status, created_at, foreign keys like customer_id) get indexes, usually added through a Flyway or Liquibase migration script.',
    'Search screens with many optional filters are built with the Criteria API or Spring Data Specifications, which add AND conditions to the WHERE clause only for the filters the user filled in.',
  ],
  interview: [
    {
      q: 'What is the logical order in which a SELECT statement is processed?',
      a: 'FROM (and JOINs) → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT/OFFSET. This explains several rules: WHERE cannot see SELECT aliases or aggregate results (use HAVING for aggregates), ORDER BY can use aliases because it runs after SELECT, and LIMIT applies only after sorting. The optimizer may physically do things in another order (for example read rows already sorted from an index), but the result must be as if this logical order was followed.',
      followUps: ['Why can you use an alias in ORDER BY but not in WHERE?', 'What is the difference between WHERE and HAVING?'],
    },
    {
      q: 'Why does WHERE column = NULL return no rows, and how should you handle NULL?',
      a: 'NULL means "unknown". Comparing anything to unknown gives UNKNOWN, and WHERE only keeps rows where the condition is TRUE. So = NULL, <> NULL and even NULL = NULL are never TRUE. Use IS NULL / IS NOT NULL, COALESCE(col, default) or IFNULL in MySQL to substitute values, and remember that NOT IN with a NULL in the list returns no rows at all. MySQL also has the NULL-safe operator <=> where NULL <=> NULL is 1.',
      followUps: ['What does COUNT(column) do with NULLs compared with COUNT(*)?', 'Why is NOT IN (subquery) dangerous when the subquery can return NULL?'],
    },
    {
      q: 'Why is SELECT * discouraged in production code?',
      a: 'It fetches columns you do not need (wasting I/O, memory and network, especially with TEXT/BLOB columns), it prevents covering indexes (where the index alone can answer the query), it makes code fragile when columns are added, removed or reordered (code reading by position or mapping into fixed DTOs breaks), and it hides which columns a feature really depends on. It is fine for ad-hoc exploration in a SQL client. In JPA, loading a full entity is effectively SELECT of all mapped columns, which is why read-only screens often use DTO projections.',
      followUps: ['What is a covering index?', 'How do you select only some columns with Spring Data JPA?'],
    },
    {
      q: 'How does pagination work in MySQL, and what problem does deep OFFSET pagination have?',
      a: 'LIMIT size OFFSET (page × size) with a stable ORDER BY, for example ORDER BY id LIMIT 20 OFFSET 40 for the third page. Spring Data Pageable generates exactly this. The problem: the server must still read and throw away the first OFFSET rows, so page 5000 is much slower than page 1, and rows inserted between requests shift items between pages. Keyset (seek) pagination fixes it: remember the last id seen and ask WHERE id > :lastId ORDER BY id LIMIT 20, which uses the index to jump straight to the next page. Spring Data supports this with Window/ScrollPosition (Spring Data 3.1+).',
      followUps: ['Why must the ORDER BY be deterministic for pagination?', 'How many queries does a Spring Data Page<T> run?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which clause filters rows before they are returned?',
      options: ['ORDER BY', 'WHERE', 'LIMIT', 'DISTINCT'], answer: 1,
      explanation: 'WHERE keeps only rows for which the condition is TRUE.',
      whyWrong: ['ORDER BY only sorts the rows.', '', 'LIMIT cuts the number of rows by position, not by a condition.', 'DISTINCT removes duplicate rows; it does not filter by a condition.'],
    },
    {
      difficulty: 'BASIC', question: 'Which LIKE pattern matches names whose SECOND letter is "a"?',
      code: `SELECT name FROM employee WHERE name LIKE ____ ORDER BY name;
-- data: Asha Rao, Rahul Mehta, Priya Nair, John Mathew, Sara Khan, Arjun Das`,
      options: [`'%a%'`, `'a%'`, `'_a%'`, `'__a%'`], answer: 2,
      explanation: '_ matches exactly one character and % matches the rest, so \'_a%\' means "one character, then a, then anything". It returns Rahul Mehta and Sara Khan.',
      whyWrong: ['\'%a%\' matches an "a" anywhere in the name, which is every name here.', '\'a%\' matches names starting with a (and in MySQL\'s case-insensitive collation also A): Asha Rao and Arjun Das.', '', '\'__a%\' checks the third letter.'],
    },
    {
      difficulty: 'BASIC', question: 'What does this query return?',
      code: `-- bonus values: 5000, NULL, 8000, 3000, NULL, 2000
SELECT COUNT(*) FROM employee WHERE bonus = NULL;`,
      options: ['0', '2', '4', '6'], answer: 0,
      explanation: 'bonus = NULL is UNKNOWN for every row, so WHERE keeps none. Use bonus IS NULL to get 2.',
      whyWrong: ['', '2 is what bonus IS NULL would return.', '4 is the number of non-NULL bonuses.', '6 is the total number of rows; WHERE removes all of them.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Using the lesson\'s employee table, what does this query return?',
      code: `SELECT name FROM employee
WHERE dept = 'IT' OR dept = 'Sales' AND salary > 60000
ORDER BY id;
-- IT: Asha 85000, Priya 97000, Sara 72000
-- Sales: John 61000, Arjun 45000   HR: Rahul 52000`,
      options: ['Asha Rao, Priya Nair, Sara Khan', 'Asha Rao, Priya Nair, John Mathew, Sara Khan', 'John Mathew only', 'All six employees'], answer: 1,
      explanation: 'AND is evaluated before OR, so this is dept = \'IT\' OR (dept = \'Sales\' AND salary > 60000): all three IT employees plus John. In id order: Asha (1), Priya (3), John (4), Sara (5).',
      whyWrong: ['That would need the OR conditions to be ignored for Sales; John (Sales, 61000) matches the AND part.', '', 'IT employees match the first OR branch without any salary check.', 'Rahul (HR) and Arjun (Sales, 45000) match neither branch.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return? (salaries: 97000 Priya, 85000 Asha, 72000 Sara, 61000 John, 52000 Rahul, 45000 Arjun)',
      code: `SELECT name FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 1;`,
      options: ['Priya Nair', 'Sara Khan', 'Arjun Das', 'Asha Rao'], answer: 3,
      explanation: 'Sorted high to low, OFFSET 1 skips Priya and LIMIT 1 returns the next row: Asha Rao, the second-highest salary. This is a common "Nth highest salary" pattern.',
      whyWrong: ['Priya is skipped by OFFSET 1.', 'Sara is the third row.', 'Arjun is the last row when sorting DESC.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return? (bonus values: 5000, NULL, 8000, 3000, NULL, 2000)',
      code: `SELECT COUNT(DISTINCT dept) AS d, COUNT(bonus) AS b, COUNT(*) AS c
FROM employee;   -- depts: IT, HR, IT, Sales, IT, Sales`,
      options: ['d=6, b=6, c=6', 'd=3, b=6, c=6', 'd=3, b=4, c=6', 'd=3, b=4, c=4'], answer: 2,
      explanation: 'COUNT(DISTINCT dept) counts different values (IT, HR, Sales = 3). COUNT(bonus) skips NULLs (4). COUNT(*) counts rows (6).',
      whyWrong: ['DISTINCT removes repeated departments.', 'COUNT(column) ignores NULL values.', '', 'COUNT(*) counts every row, NULLs included.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this query return?',
      code: `SELECT name FROM employee
WHERE bonus NOT IN (5000, NULL);`,
      options: ['Every employee whose bonus is not 5000', 'Only the employees with a NULL bonus', 'Empty set', 'An error: NULL is not allowed in an IN list'], answer: 2,
      explanation: 'NOT IN (5000, NULL) means bonus <> 5000 AND bonus <> NULL. The second part is always UNKNOWN, so the whole condition is never TRUE and no row is returned. This is why NOT IN with a subquery that can return NULL is dangerous; NOT EXISTS is safer.',
      whyWrong: ['That would be true without the NULL in the list.', 'NULL bonuses make the comparison UNKNOWN too.', '', 'The syntax is valid; it just never matches.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In MySQL, what happens with this query?',
      code: `SELECT name, salary * 12 AS annual
FROM employee
WHERE annual > 1000000
ORDER BY annual DESC;`,
      options: ['Works: returns Priya Nair and Asha Rao', 'ERROR 1054: Unknown column \'annual\' in \'where clause\'', 'Returns all rows because the alias is ignored', 'Works only without ORDER BY'], answer: 1,
      explanation: 'WHERE is processed before SELECT, so the alias annual does not exist yet. Write WHERE salary * 12 > 1000000 (the alias is fine in ORDER BY). ERROR 1054 (42S22) is MySQL\'s error.',
      whyWrong: ['It would work only after repeating the expression in WHERE.', '', 'MySQL raises an error rather than ignoring it.', 'ORDER BY annual is allowed; the problem is WHERE.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Data call repo.findAll(PageRequest.of(3, 10, Sort.by("id"))) on MySQL produces which SQL clause?',
      options: ['ORDER BY id LIMIT 10 OFFSET 30', 'ORDER BY id LIMIT 30 OFFSET 10', 'ORDER BY id LIMIT 3, 10', 'WHERE page = 3 LIMIT 10'], answer: 0,
      explanation: 'Pages are 0-based, so page 3 with size 10 skips 3 × 10 = 30 rows and takes 10. Hibernate\'s MySQL dialect writes it as LIMIT ?, ? or LIMIT ? OFFSET ? with the same values; Page<T> also runs a count query.',
      whyWrong: ['', 'That swaps the size and the offset.', 'LIMIT 3, 10 means skip 3, take 10: wrong offset.', 'Page numbers are not stored in the table.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the strongest reason to avoid SELECT * in production queries?',
      options: ['SELECT * is not valid in MySQL 8', 'It always forces a full table scan', 'It returns unneeded columns, prevents covering indexes and breaks when the table structure changes', 'It cannot be used with WHERE'], answer: 2,
      explanation: 'SELECT * is valid, but it transfers extra data, stops the optimizer from answering from an index alone, and couples your code to the exact column list.',
      whyWrong: ['It is valid SQL in every version.', 'The WHERE clause, not the column list, decides whether an index can find the rows.', '', 'SELECT * works with WHERE.'],
    },
  ],
  keyDefinitions: [
    { term: 'Result set', meaning: 'The table of rows and columns a SELECT returns (a ResultSet in JDBC).' },
    { term: 'Alias (AS)', meaning: 'A temporary name for a column or table, valid only in that query.' },
    { term: 'Predicate', meaning: 'A condition in WHERE that is TRUE, FALSE or UNKNOWN for each row.' },
    { term: 'NULL', meaning: 'A marker for a missing/unknown value. Not equal to 0 or \'\'. Tested only with IS NULL / IS NOT NULL.' },
    { term: 'DISTINCT', meaning: 'Removes duplicate rows from the result (duplicates across all selected columns).' },
    { term: 'CASE expression', meaning: 'SQL\'s if / else-if: returns the result of the first WHEN condition that is TRUE, otherwise ELSE (or NULL).' },
    { term: 'LIMIT / OFFSET', meaning: 'Return at most N rows after skipping M rows; the basis of page-by-page results.' },
    { term: 'Keyset pagination', meaning: 'Paging with WHERE key > last_seen_key ORDER BY key LIMIT n instead of a growing OFFSET.' },
  ],
  importantNotes: [
    'The logical order is FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT. Memorise it.',
    'AND binds tighter than OR. Use brackets or IN when mixing them.',
    'BETWEEN a AND b includes both a and b. With DATETIME columns, prefer created_at >= \'2025-01-01\' AND created_at < \'2025-02-01\' to avoid missing times on the last day.',
    'Comparisons with NULL are UNKNOWN; WHERE drops UNKNOWN rows. NOT IN with a NULL in the list never matches.',
    'Without ORDER BY there is no guaranteed order, and LIMIT returns arbitrary rows.',
    'MySQL\'s default collation is case-insensitive (\'asha\' = \'Asha\'), unlike some other databases.',
    'The "-- @echo" lines in the examples are labels for this course\'s SQL checker; MySQL ignores them as comments.',
  ],
  quickRevision: [
    'SELECT cols FROM t WHERE cond ORDER BY col [ASC|DESC] LIMIT n OFFSET m.',
    'IN = list of ORs; BETWEEN = inclusive range; LIKE: % any length, _ one char.',
    'NULL: use IS NULL / IS NOT NULL / COALESCE, never = NULL.',
    'CASE WHEN ... THEN ... ELSE ... END for computed labels.',
    'Aliases: usable in ORDER BY, not in WHERE.',
    'Pageable(page, size) → LIMIT size OFFSET page*size; deep pages → keyset pagination.',
    'Avoid SELECT * in production; list columns or use DTO projections.',
  ],
}
