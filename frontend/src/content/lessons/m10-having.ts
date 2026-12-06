import type { Lesson } from '../types'

export const having: Lesson = {
  slug: 'm10-having',
  readMinutes: 20,
  kidExplanation:
    'Your class collects coins for a school trip, and every child puts coins into a box with their name on it. A teacher can make two kinds of rules. Rule one, before counting: "Do not accept torn notes." That checks each coin or note as it goes into a box (that is WHERE). Rule two, after counting: "Only children who collected more than 100 rupees get a gold star." That checks the whole box after it is full (that is HAVING). WHERE looks at single items; HAVING looks at full boxes (groups).',
  simplerExplanation:
    'Imagine a cricket tournament. WHERE is the umpire who removes no-balls before the score is added up. HAVING is the selector who looks at each player\'s total runs after the season and says "only players with more than 300 runs make the team". Another example: in a fruit shop, WHERE throws away rotten apples one by one; GROUP BY puts the good fruit into baskets by type; HAVING keeps only the baskets that weigh more than 5 kg.',
  definition:
    'HAVING is the clause that filters groups produced by GROUP BY. Its condition is evaluated once per group and can use aggregate functions such as COUNT(*), SUM(col) and AVG(col). WHERE filters individual rows before grouping and cannot contain aggregates. In a query, the clauses are written in the order SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT.',
  why: [
    'Business questions are often about totals: "customers who spent more than Rs 10,000", "products sold fewer than 5 times", "departments with more than 2 employees". Those conditions only exist after grouping.',
    'WHERE cannot see aggregates because it runs before the groups exist, so HAVING is the only place to put COUNT(*) > 2.',
    'Finding duplicates (same email registered twice) is GROUP BY + HAVING COUNT(*) > 1, a classic interview and data-cleaning task.',
    '"What is the difference between WHERE and HAVING?" is one of the most frequently asked SQL interview questions.',
  ],
  realWorld: {
    title: 'A loyalty programme at a supermarket',
    text: 'The supermarket wants to send a "Gold member" coupon to customers who made at least 2 delivered orders this month. The query first ignores cancelled orders (WHERE status = \'DELIVERED\'), then groups the remaining orders per customer (GROUP BY customer_id), then keeps only the groups with COUNT(*) >= 2 (HAVING), and finally sorts by total spend (ORDER BY). The same shape appears in fraud checks: "cards used more than 5 times in 10 minutes".',
  },
  internal: [
    'Logical processing order: FROM/JOIN → WHERE → GROUP BY → aggregates → HAVING → SELECT → ORDER BY → LIMIT. HAVING runs after the aggregates are computed, so it can test them; WHERE runs before, so it cannot.',
    'Every row removed by WHERE never reaches the grouping step, so it cannot affect any COUNT or SUM. That is why moving a condition between WHERE and HAVING can change the numbers, not just the rows.',
    'WHERE can use indexes to avoid reading rows at all. HAVING works on groups that have already been built, so it saves no reading work. Put plain row conditions (status = \'DELIVERED\', customer_id > 3) in WHERE.',
    'HAVING without GROUP BY treats the whole (filtered) table as one group: SELECT COUNT(*) FROM orders HAVING COUNT(*) > 100 returns one row or an empty set.',
    'MySQL extension: HAVING may refer to aliases from the SELECT list (HAVING order_count >= 2). Standard SQL and some databases (PostgreSQL, SQL Server) do not allow that, so repeating the expression (HAVING COUNT(*) >= 2) is the portable form.',
    'An aggregate inside WHERE is rejected by MySQL with ERROR 1111 (HY000): Invalid use of group function.',
  ],
  syntax: {
    language: 'sql',
    code: `SELECT   group_col, AGG(col) AS alias
FROM     table_name
WHERE    row_condition          -- rows, before grouping (no aggregates here)
GROUP BY group_col
HAVING   AGG(col) > value       -- groups, after grouping
ORDER BY alias DESC
LIMIT    n;

-- Classic 1: departments with more than 2 employees
SELECT dept_id, COUNT(*) AS headcount
FROM employee
GROUP BY dept_id
HAVING COUNT(*) > 2;

-- Classic 2: duplicate emails
SELECT email, COUNT(*) FROM customer GROUP BY email HAVING COUNT(*) > 1;

-- Wrong: aggregate in WHERE
SELECT customer_id FROM orders WHERE SUM(amount) > 2000 GROUP BY customer_id;
-- MySQL: ERROR 1111 (HY000): Invalid use of group function`,
    note: 'Clause order is fixed: WHERE before GROUP BY, HAVING after GROUP BY, ORDER BY after HAVING. The employee table in "Classic 1" is not part of the runnable example.',
  },
  example: {
    title: 'WHERE vs HAVING side by side, the full pipeline, AVG and duplicate emails',
    language: 'sql',
    code: `CREATE TABLE customer (
  customer_id INT PRIMARY KEY,
  name        VARCHAR(30) NOT NULL,
  email       VARCHAR(50) NOT NULL
);
CREATE TABLE orders (
  order_id    INT PRIMARY KEY,
  customer_id INT NOT NULL,
  amount      DECIMAL(10,2) NOT NULL,
  status      VARCHAR(10) NOT NULL
);
INSERT INTO customer VALUES (1,'Priya','priya@mail.com'),(2,'Arjun','arjun@mail.com'),
  (3,'Neha','neha@mail.com'),(4,'Priya S','priya@mail.com'),(5,'Omar','omar@mail.com');
INSERT INTO orders VALUES (101,1,1200,'DELIVERED'),(102,1,800,'DELIVERED'),
  (103,1,2500,'CANCELLED'),(104,2,3000,'DELIVERED'),(105,2,450,'DELIVERED'),
  (106,2,700,'DELIVERED'),(107,3,5200,'DELIVERED'),(108,5,300,'DELIVERED'),(109,5,1500,'CANCELLED');
-- @echo -- 1a. WHERE filters ROWS before grouping (only orders above 2000 are counted)
SELECT customer_id, COUNT(*) AS order_count, SUM(amount) AS total
FROM orders WHERE amount > 2000
GROUP BY customer_id ORDER BY customer_id;
-- @echo -- 1b. HAVING filters GROUPS after grouping (customers whose total is above 2000)
SELECT customer_id, COUNT(*) AS order_count, SUM(amount) AS total
FROM orders
GROUP BY customer_id HAVING SUM(amount) > 2000 ORDER BY customer_id;
-- @echo -- 2. WHERE + GROUP BY + HAVING + ORDER BY: repeat buyers of delivered orders
SELECT c.name, COUNT(*) AS order_count, SUM(o.amount) AS total
FROM customer c JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'DELIVERED'
GROUP BY c.customer_id, c.name
HAVING order_count >= 2
ORDER BY total DESC;
-- @echo -- 3. HAVING with AVG: customers whose average order is above 1000
SELECT customer_id, ROUND(AVG(amount), 2) AS avg_amount
FROM orders
GROUP BY customer_id HAVING AVG(amount) > 1000 ORDER BY customer_id;
-- @echo -- 4. Duplicate emails
SELECT email, COUNT(*) AS accounts
FROM customer
GROUP BY email HAVING COUNT(*) > 1;`,
    output: `Query OK, 5 rows affected

Query OK, 9 rows affected

-- 1a. WHERE filters ROWS before grouping (only orders above 2000 are counted)
+-------------+-------------+---------+
| customer_id | order_count | total   |
+-------------+-------------+---------+
|           1 |           1 | 2500.00 |
|           2 |           1 | 3000.00 |
|           3 |           1 | 5200.00 |
+-------------+-------------+---------+
3 rows in set

-- 1b. HAVING filters GROUPS after grouping (customers whose total is above 2000)
+-------------+-------------+---------+
| customer_id | order_count | total   |
+-------------+-------------+---------+
|           1 |           3 | 4500.00 |
|           2 |           3 | 4150.00 |
|           3 |           1 | 5200.00 |
+-------------+-------------+---------+
3 rows in set

-- 2. WHERE + GROUP BY + HAVING + ORDER BY: repeat buyers of delivered orders
+-------+-------------+---------+
| name  | order_count | total   |
+-------+-------------+---------+
| Arjun |           3 | 4150.00 |
| Priya |           2 | 2000.00 |
+-------+-------------+---------+
2 rows in set

-- 3. HAVING with AVG: customers whose average order is above 1000
+-------------+------------+
| customer_id | avg_amount |
+-------------+------------+
|           1 |    1500.00 |
|           2 |    1383.33 |
|           3 |    5200.00 |
+-------------+------------+
3 rows in set

-- 4. Duplicate emails
+----------------+----------+
| email          | accounts |
+----------------+----------+
| priya@mail.com |        2 |
+----------------+----------+
1 row in set`,
    lineByLine: [
      { lines: '1-5', text: 'customer table. Priya registered twice with the same email (ids 1 and 4), which query 4 will catch.' },
      { lines: '6-11', text: 'orders table: each order belongs to a customer, has an amount (DECIMAL for money) and a status.' },
      { lines: '12-13', text: 'Five customers in one INSERT.' },
      { lines: '14-16', text: 'Nine orders. Two are CANCELLED (103 and 109). Customer 4 has no orders.' },
      { lines: '18-20', text: 'WHERE amount > 2000 keeps only 3 rows (orders 103, 104, 107) and then groups them. Each customer has 1 big order, and the totals only include those rows.' },
      { lines: '22-24', text: 'No WHERE: all 9 orders are grouped first, then HAVING SUM(amount) > 2000 removes whole groups. Customer 5 (total 1800) is removed; customers 1 and 2 keep all 3 orders in their counts.' },
      { lines: '26-27', text: 'Join to customer to show names. COUNT(*) and SUM(o.amount) are computed per group.' },
      { lines: '28', text: 'Row filter first: cancelled orders never reach the groups.' },
      { lines: '29', text: 'Group by the customer\'s primary key (and name, so name can be selected).' },
      { lines: '30', text: 'HAVING with a SELECT alias: a MySQL extension. Portable SQL would repeat COUNT(*) >= 2. Neha and Omar have only one delivered order each, so they are removed.' },
      { lines: '31', text: 'ORDER BY runs last and may use the alias total.' },
      { lines: '33-35', text: 'HAVING can test any aggregate. Customer 5\'s average is (300 + 1500) / 2 = 900, so it is removed. ROUND only formats the output; the HAVING test uses the exact AVG.' },
      { lines: '37-39', text: 'Duplicate detection: group by email and keep groups with more than one row. Only priya@mail.com appears twice. A single group, so no ORDER BY is needed.' },
    ],
  },
  execution: [
    'Tables are created; the INSERTs report 5 and 9 rows.',
    'Query 1a: WHERE checks each of the 9 rows; only 2500, 3000 and 5200 pass. GROUP BY makes three one-row groups. The counts and totals describe only the big orders.',
    'Query 1b: GROUP BY makes four groups from all 9 rows: customer 1 (1200 + 800 + 2500 = 4500), customer 2 (3000 + 450 + 700 = 4150), customer 3 (5200), customer 5 (300 + 1500 = 1800). HAVING drops customer 5.',
    'Query 2: JOIN produces 9 rows; WHERE removes the 2 cancelled ones (7 left); GROUP BY forms 4 groups (Priya 2, Arjun 3, Neha 1, Omar 1); HAVING keeps Priya and Arjun; ORDER BY total DESC puts Arjun (4150.00) before Priya (2000.00).',
    'Query 3: averages are 1500.00, 1383.33, 5200.00 and 900.00. HAVING AVG(amount) > 1000 keeps the first three.',
    'Query 4: customer rows are grouped by email into four groups; only priya@mail.com has COUNT(*) = 2.',
  ],
  diagram: {
    title: 'Where WHERE and HAVING sit in the logical execution order',
    ascii: `   FROM / JOIN      build the rows                     9 orders
        │
        ▼
   WHERE            filter ROWS   (no aggregates)      status = 'DELIVERED'  → 7 rows
        │
        ▼
   GROUP BY         make groups                        Priya | Arjun | Neha | Omar
        │
        ▼
   aggregates       COUNT / SUM / AVG per group        2     | 3     | 1    | 1
        │
        ▼
   HAVING           filter GROUPS (aggregates OK)      COUNT(*) >= 2 → Priya, Arjun
        │
        ▼
   SELECT           pick columns, compute aliases
        │
        ▼
   ORDER BY         sort (aliases OK)                  total DESC → Arjun, Priya
        │
        ▼
   LIMIT            cut the result

   WHERE  = sieve for single rows (can use indexes, runs early)
   HAVING = sieve for whole groups (runs late, after counting)`,
  },
  mistakes: [
    {
      mistake: 'Putting an aggregate in WHERE: WHERE COUNT(*) > 2 or WHERE SUM(amount) > 2000.',
      fix: 'MySQL replies ERROR 1111 (HY000): Invalid use of group function. Move the condition to HAVING, after GROUP BY.',
    },
    {
      mistake: 'Putting row conditions in HAVING: GROUP BY customer_id HAVING customer_id > 3 or HAVING status = \'DELIVERED\'.',
      fix: 'A grouped-column test in HAVING gives the right answer but filters late and cannot use an index; put it in WHERE. A non-grouped column such as status is not even allowed in HAVING under ONLY_FULL_GROUP_BY.',
    },
    {
      mistake: 'Writing HAVING before GROUP BY, or WHERE after GROUP BY.',
      fix: 'The written order is fixed: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Any other order is a syntax error.',
    },
    {
      mistake: 'Assuming WHERE and HAVING versions of a condition are interchangeable when the condition is on a value that gets aggregated (WHERE amount > 2000 vs HAVING SUM(amount) > 2000).',
      fix: 'They answer different questions: "count only big orders" vs "keep customers whose total is big". Example 1a and 1b show different counts and totals.',
    },
    {
      mistake: 'Relying on SELECT aliases in HAVING in code that must also run on PostgreSQL or SQL Server.',
      fix: 'MySQL allows HAVING total > 5000, but it is not portable. Repeat the expression: HAVING SUM(amount) > 5000.',
    },
  ],
  realTimeUsage: [
    'Spring Data derived query methods (findBy..., countBy...) cannot express GROUP BY or HAVING. Use @Query, e.g. @Query("SELECT o.customer.id FROM Order o WHERE o.status = :s GROUP BY o.customer.id HAVING COUNT(o) >= :min") List<Long> repeatBuyers(@Param("s") Status s, @Param("min") long min).',
    'JPA Criteria API has CriteriaQuery.groupBy(...) and .having(cb.gt(cb.count(root), 2L)) for dynamic report filters.',
    'Data-quality jobs (Spring Batch, scheduled @Scheduled tasks) run GROUP BY email HAVING COUNT(*) > 1 before adding a UNIQUE constraint in a Flyway migration; the migration fails if duplicates still exist.',
    'Fraud and rate-limit checks: SELECT card_id FROM payment WHERE created_at > ? GROUP BY card_id HAVING COUNT(*) > 5, with an index on (created_at, card_id) so WHERE does the heavy lifting.',
    'Admin dashboards: "products with fewer than 10 units sold this month" or "cities with average delivery time above 45 minutes".',
  ],
  interview: [
    {
      q: 'What is the difference between WHERE and HAVING?',
      a: 'WHERE filters individual rows before GROUP BY and cannot use aggregate functions; HAVING filters groups after GROUP BY and normally uses aggregates. WHERE can use indexes and reduces the rows that get grouped, so row conditions belong there. HAVING is for conditions on the group result such as COUNT(*) > 2. HAVING without GROUP BY treats the whole result as one group. Example: WHERE amount > 2000 counts only big orders per customer, while HAVING SUM(amount) > 2000 keeps customers whose total is big; the counts differ (1 vs 3 orders for customer 1 in this lesson\'s data).',
      followUps: ['Can you use HAVING without GROUP BY?', 'Can WHERE and HAVING appear in the same query?', 'Can HAVING use a column alias?'],
    },
    {
      q: 'Write a query to find departments with more than 2 employees, and then also show the department name.',
      a: 'SELECT dept_id, COUNT(*) AS headcount FROM employee GROUP BY dept_id HAVING COUNT(*) > 2; To show names, join and group by the department key: SELECT d.dept_name, COUNT(*) AS headcount FROM department d JOIN employee e ON e.dept_id = d.dept_id GROUP BY d.dept_id, d.dept_name HAVING COUNT(*) > 2 ORDER BY headcount DESC; An inner join is fine here because a department with more than 2 employees always has matches. If the question were "fewer than 2", use a LEFT JOIN and COUNT(e.emp_id) so empty departments (count 0) are included.',
      followUps: ['Why COUNT(e.emp_id) instead of COUNT(*) with a LEFT JOIN?', 'What if employees with NULL dept_id should be excluded?'],
    },
    {
      q: 'How do you find duplicate emails in a table, and how would you delete the duplicates?',
      a: 'Find: SELECT email, COUNT(*) FROM customer GROUP BY email HAVING COUNT(*) > 1. To see the full rows, join back: SELECT c.* FROM customer c JOIN (SELECT email FROM customer GROUP BY email HAVING COUNT(*) > 1) d ON d.email = c.email ORDER BY c.email, c.customer_id. Delete keeping the lowest id (MySQL): DELETE c1 FROM customer c1 JOIN customer c2 ON c1.email = c2.email AND c1.customer_id > c2.customer_id; Then add a UNIQUE constraint on email so it cannot happen again. The capstone lesson (SQL interview questions) runs this end to end.',
      followUps: ['Why can\'t you write DELETE FROM customer WHERE id IN (SELECT ... FROM customer ...) directly in MySQL?', 'How would you do it with ROW_NUMBER()?'],
    },
    {
      q: 'Is "HAVING customer_id > 3" wrong? Why might an interviewer object to it?',
      a: 'It works when customer_id is in GROUP BY, and it returns the same rows as WHERE customer_id > 3. But it is inefficient: all rows are read and grouped first, and only then are groups thrown away. With WHERE, the database can use an index on customer_id and skip those rows entirely. Rule of thumb: if a condition does not need an aggregate, put it in WHERE. A HAVING condition on a column that is not grouped (e.g. HAVING status = \'DELIVERED\') is rejected under ONLY_FULL_GROUP_BY.',
      followUps: ['Does the MySQL optimizer move such conditions into WHERE automatically?', 'What does EXPLAIN show for each version?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which clause filters groups after GROUP BY?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], answer: 1,
      explanation: 'HAVING is evaluated once per group, after the aggregates are computed.',
      whyWrong: ['WHERE filters rows before grouping.', '', 'ORDER BY sorts; it does not filter.', 'LIMIT cuts the number of rows, not by a condition.'],
    },
    {
      difficulty: 'BASIC', question: 'Which query lists departments with more than 2 employees?',
      options: ['SELECT dept_id FROM employee WHERE COUNT(*) > 2 GROUP BY dept_id', 'SELECT dept_id FROM employee GROUP BY dept_id WHERE COUNT(*) > 2', 'SELECT dept_id FROM employee GROUP BY dept_id HAVING COUNT(*) > 2', 'SELECT dept_id FROM employee HAVING COUNT(*) > 2'], answer: 2,
      explanation: 'Group per department, then keep groups whose COUNT(*) is greater than 2.',
      whyWrong: ['Aggregates are not allowed in WHERE (MySQL ERROR 1111).', 'WHERE cannot come after GROUP BY; syntax error.', '', 'Without GROUP BY the whole table is one group, and dept_id is not aggregated.'],
    },
    {
      difficulty: 'BASIC', question: 'In which logical order are these clauses processed?',
      options: ['WHERE → GROUP BY → HAVING → ORDER BY', 'GROUP BY → WHERE → HAVING → ORDER BY', 'HAVING → WHERE → GROUP BY → ORDER BY', 'WHERE → HAVING → GROUP BY → ORDER BY'], answer: 0,
      explanation: 'Rows are filtered, then grouped, then groups are filtered, then the result is sorted.',
      whyWrong: ['', 'WHERE runs before grouping.', 'HAVING needs groups, so it cannot run first.', 'HAVING runs after GROUP BY.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does MySQL do with this query?',
      code: `SELECT customer_id
FROM orders
WHERE SUM(amount) > 2000
GROUP BY customer_id;`,
      options: ['Returns customers whose total is above 2000', 'Returns every customer', 'Returns an empty set', 'ERROR 1111 (HY000): Invalid use of group function'], answer: 3,
      explanation: 'WHERE is evaluated per row, before groups exist, so aggregates are not allowed there. Use HAVING SUM(amount) > 2000.',
      whyWrong: ['That is what the HAVING version would return.', 'The statement does not run at all.', 'It is an error, not an empty result.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Using the lesson\'s orders (delivered orders per customer: 1 → 2, 2 → 3, 3 → 1, 5 → 1), what does this return?',
      code: `SELECT customer_id, COUNT(*)
FROM orders
WHERE status = 'DELIVERED'
GROUP BY customer_id
HAVING COUNT(*) = 1
ORDER BY customer_id;`,
      options: ['3 and 5', '3 only', '1, 3 and 5', '5 only'], answer: 0,
      explanation: 'After removing cancelled orders, customers 3 and 5 have exactly one delivered order each.',
      whyWrong: ['', 'Customer 5\'s cancelled order is removed by WHERE, leaving 1 delivered order.', 'Customer 1 has 2 delivered orders.', 'Customer 3 also has exactly one.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The orders table has 9 rows. What does this return?',
      code: `SELECT COUNT(*) FROM orders HAVING COUNT(*) > 100;`,
      options: ['9', 'An error: HAVING needs GROUP BY', 'Empty set', '0'], answer: 2,
      explanation: 'Without GROUP BY the whole table is one group with COUNT(*) = 9. The group fails HAVING, so no row is returned. With HAVING COUNT(*) > 5 you would get one row: 9.',
      whyWrong: ['The single group is filtered out by HAVING.', 'HAVING without GROUP BY is legal; the table is one group.', '', 'No row is returned at all, so there is no 0 either.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Customer 5 has orders of 300 and 1500. What happens?',
      code: `SELECT customer_id, SUM(amount) AS total
FROM orders
GROUP BY customer_id
HAVING customer_id > 3;`,
      options: ['Error: HAVING must contain an aggregate', 'Returns 5 | 1800.00; it works, but WHERE customer_id > 3 would be better', 'Returns all customers', 'Returns 5 | 1500.00'], answer: 1,
      explanation: 'A grouped column may be tested in HAVING, so the query works. But the condition does not need aggregates; in WHERE it would filter rows before grouping and could use an index.',
      whyWrong: ['HAVING may test grouped columns.', '', 'Customers 1, 2 and 3 fail customer_id > 3.', 'SUM adds both orders: 1800.00.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Customer 1 has DELIVERED and CANCELLED orders, customer 2 and 3 only DELIVERED, customer 5 both. What does this return?',
      code: `SELECT customer_id, COUNT(DISTINCT status) AS statuses
FROM orders
GROUP BY customer_id
HAVING COUNT(DISTINCT status) > 1
ORDER BY customer_id;`,
      options: ['1 | 3 and 5 | 2', '2 and 3', 'All four customers', '1 | 2 and 5 | 2'], answer: 3,
      explanation: 'COUNT(DISTINCT status) is 2 for customers 1 and 5 and 1 for customers 2 and 3. Only groups with more than one distinct status pass.',
      whyWrong: ['Customer 1 has 3 orders but only 2 distinct statuses.', 'Those have a single distinct status.', 'HAVING removes customers 2 and 3.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A report needs "customers with at least 3 orders in 2026". Where should the year condition go and why?',
      options: ['In WHERE, because it is a row condition: it can use an index on order_date and it must be applied before counting', 'In HAVING, because the query has GROUP BY', 'It does not matter; WHERE and HAVING are always equivalent', 'In ORDER BY'], answer: 0,
      explanation: 'The year is a property of each row, so filter it with WHERE (ideally as a range: order_date >= \'2026-01-01\' AND order_date < \'2027-01-01\'), then GROUP BY customer and HAVING COUNT(*) >= 3.',
      whyWrong: ['', 'Having a GROUP BY does not move row conditions into HAVING; order_date is not even grouped.', 'They differ: WHERE changes what gets counted.', 'ORDER BY sorts and never filters.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring Data JPA, how do you implement "customers with more than N orders"?',
      options: ['A derived method findByOrdersCountGreaterThan(long n)', 'Spring Data adds HAVING automatically for methods named ...Having...', 'A @Query with GROUP BY ... HAVING COUNT(o) > :n (JPQL or native)', 'It cannot be done with JPA'], answer: 2,
      explanation: 'Derived query methods do not support GROUP BY/HAVING. Write @Query("SELECT o.customer.id FROM Order o GROUP BY o.customer.id HAVING COUNT(o) > :n") or use the Criteria API.',
      whyWrong: ['Derived queries cannot aggregate per group like this.', 'There is no such naming keyword.', '', 'JPQL and the Criteria API both support GROUP BY and HAVING.'],
    },
  ],
  keyDefinitions: [
    { term: 'HAVING', meaning: 'Filters groups after GROUP BY; may use aggregate functions.' },
    { term: 'WHERE', meaning: 'Filters rows before grouping; cannot use aggregate functions.' },
    { term: 'Logical execution order', meaning: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.' },
    { term: 'ERROR 1111', meaning: 'MySQL\'s "Invalid use of group function": an aggregate used where it is not allowed, typically in WHERE.' },
    { term: 'Duplicate check', meaning: 'GROUP BY the column(s) that should be unique, HAVING COUNT(*) > 1.' },
  ],
  importantNotes: [
    'WHERE = rows, before grouping. HAVING = groups, after grouping.',
    'Aggregates in WHERE are an error (MySQL ERROR 1111 (HY000): Invalid use of group function).',
    'Put non-aggregate conditions in WHERE: they filter earlier and can use indexes.',
    'HAVING may use SELECT aliases in MySQL (verified in the example), but that is not portable SQL.',
    'HAVING without GROUP BY treats the whole result as one group.',
  ],
  quickRevision: [
    'SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT (written order).',
    'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT (logical order).',
    'More than 2 employees: GROUP BY dept_id HAVING COUNT(*) > 2.',
    'Duplicates: GROUP BY email HAVING COUNT(*) > 1.',
    'WHERE amount > X ≠ HAVING SUM(amount) > X.',
  ],
}
