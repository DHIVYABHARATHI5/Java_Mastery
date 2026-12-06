import type { Lesson } from '../types'

export const groupBy: Lesson = {
  slug: 'm10-group-by',
  readMinutes: 22,
  kidExplanation:
    'After a birthday party, all the gifts are in one big heap. Your mother says: "Put the gifts into boxes, one box per person who brought them." Now you can count how many gifts are in each box, or find the biggest gift in each box. GROUP BY makes the boxes (one box per department, per city, per customer), and aggregate functions like COUNT, SUM and MAX do the counting and measuring for each box.',
  simplerExplanation:
    'Think of sorting laundry: all white clothes in one pile, all coloured in another, all black in a third. Then you count each pile. Sorting into piles = GROUP BY; counting each pile = COUNT(*). Another example: a teacher has a list of exam marks for the whole school. GROUP BY class turns that long list into one line per class, and AVG(marks) gives each class\'s average.',
  definition:
    'An aggregate function (COUNT, SUM, AVG, MIN, MAX) computes one value from many rows. GROUP BY splits the rows into groups that share the same values in the listed columns and returns exactly one result row per group, so the aggregates are calculated per group. Without GROUP BY, an aggregate treats the whole table (after WHERE) as one group. Every selected column must either be in GROUP BY, be inside an aggregate, or be functionally dependent on the GROUP BY columns (MySQL\'s ONLY_FULL_GROUP_BY mode, on by default since 5.7).',
  why: [
    'Reports are summaries, not raw rows: total sales per month, headcount per department, average rating per product, orders per customer.',
    'It is far faster to let the database aggregate millions of rows and send back 12 summary rows than to load every row into Java and count there.',
    'Many interview questions start with GROUP BY: highest salary per department, duplicate emails, departments with more than N employees (that last one adds HAVING, the next lesson).',
    'Understanding how COUNT treats NULLs and how NULLs form their own group prevents subtle wrong-number bugs in production reports.',
  ],
  realWorld: {
    title: 'A food delivery app\'s restaurant dashboard',
    text: 'A restaurant owner opens the partner app and sees "Orders today: 142, Revenue: Rs 48,300, Average order: Rs 340, Busiest hour: 8 PM". Each of those numbers is an aggregate over the orders table. "Orders per hour" is GROUP BY HOUR(order_time), and "top dishes" is GROUP BY dish_id ORDER BY COUNT(*) DESC LIMIT 5. The app never downloads every order to the phone; MySQL sends only the summary rows.',
  },
  internal: [
    'Logical order: FROM/JOIN builds the rows → WHERE removes rows → GROUP BY forms groups → aggregates are computed per group → HAVING filters groups → SELECT picks the output columns → ORDER BY → LIMIT. So WHERE cannot see aggregates, but ORDER BY can.',
    'To build groups, MySQL either reads rows in index order (if an index starts with the GROUP BY columns, rows with equal values are already adjacent, so no extra work is needed) or uses an internal temporary table keyed by the group values. EXPLAIN shows "Using temporary" in the second case.',
    'Since MySQL 8.0, GROUP BY no longer sorts the result implicitly (MySQL 5.7 and older did). If you need a particular order, write ORDER BY.',
    'NULL handling: all aggregate functions except COUNT(*) skip NULL values. COUNT(*) counts rows; COUNT(col) counts non-NULL values; COUNT(DISTINCT col) counts distinct non-NULL values. AVG(col) = SUM(col) / COUNT(col), so NULLs are not treated as 0.',
    'For grouping, all NULLs are considered equal, so every row with NULL in the GROUP BY column lands in one single NULL group, even though NULL = NULL is not TRUE in a WHERE clause.',
    'SUM, AVG, MIN and MAX over zero non-NULL values return NULL, not 0. COUNT over zero rows returns 0. Wrap with COALESCE(SUM(x), 0) when the application expects a number.',
    'ONLY_FULL_GROUP_BY: since MySQL 5.7.5 it is part of the default sql_mode. A selected column that is not grouped, not aggregated and not functionally dependent on the grouped columns is rejected, because MySQL would otherwise have to pick an arbitrary value from the group. Grouping by a primary key makes the other columns of that table functionally dependent, so they are allowed.',
  ],
  syntax: {
    language: 'sql',
    code: `SELECT col1, col2, AGG(col3) AS alias
FROM table_name
WHERE row_condition            -- optional: filters rows BEFORE grouping
GROUP BY col1, col2            -- one result row per (col1, col2) pair
ORDER BY alias DESC;           -- optional: GROUP BY does not sort in MySQL 8

-- COUNT variants
COUNT(*)              -- number of rows (NULLs included)
COUNT(bonus)          -- number of non-NULL bonus values
COUNT(DISTINCT city)  -- number of different non-NULL cities

-- Rejected under ONLY_FULL_GROUP_BY (MySQL default since 5.7):
SELECT dept_id, name, COUNT(*) FROM employee GROUP BY dept_id;
-- ERROR 1055 (42000): Expression #2 of SELECT list is not in GROUP BY clause
-- and contains nonaggregated column 'company.employee.name' which is not
-- functionally dependent on columns in GROUP BY clause; this is
-- incompatible with sql_mode=only_full_group_by

-- WITH ROLLUP (MySQL syntax, shown for reference; the checker cannot run it)
SELECT IF(GROUPING(d.dept_name), 'ALL', d.dept_name) AS dept,
       SUM(e.salary) AS total
FROM department d JOIN employee e ON e.dept_id = d.dept_id
GROUP BY d.dept_name WITH ROLLUP;
-- one row per department (HR 50000.00, IT 215000.00, Sales 100000.00)
-- plus a super-aggregate row: ALL 365000.00`,
    note: 'WITH ROLLUP adds subtotal rows (a grand total for one column; subtotals per first column plus a grand total for two). In the extra row the grouped column is NULL, and GROUPING(col) (MySQL 8.0.1+) returns 1 there so you can label it. The course\'s checker runs H2, which does not accept MySQL\'s WITH ROLLUP, so this part was not executed; the totals are computed from the example data. The database name "company" in the error is illustrative.',
  },
  example: {
    title: 'Aggregates, NULL groups, GROUP BY with JOIN and with two columns',
    language: 'sql',
    code: `CREATE TABLE department (
  dept_id   INT PRIMARY KEY,
  dept_name VARCHAR(20) NOT NULL
);
CREATE TABLE employee (
  emp_id  INT PRIMARY KEY,
  name    VARCHAR(20) NOT NULL,
  dept_id INT,
  city    VARCHAR(20),
  salary  DECIMAL(10,2) NOT NULL,
  bonus   INT
);
INSERT INTO department VALUES (1,'IT'),(2,'HR'),(3,'Sales'),(4,'Legal');
INSERT INTO employee VALUES
  (1,'Aarav',1,'Chennai',70000,5000),(2,'Diya',1,'Bengaluru',85000,NULL),
  (3,'Kabir',1,'Chennai',60000,3000),(4,'Ananya',2,'Pune',50000,NULL),
  (5,'Rohan',3,'Chennai',45000,2000),(6,'Fatima',3,'Pune',55000,4000),
  (7,'Liam',NULL,'Bengaluru',40000,NULL),(8,'Zoya',NULL,'Pune',42000,1000);
-- @echo -- 1. Aggregates over the whole table (one result row)
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS with_bonus,
       COUNT(DISTINCT city) AS cities, SUM(salary) AS total,
       ROUND(AVG(salary), 2) AS avg_sal, MIN(salary) AS min_sal, MAX(salary) AS max_sal
FROM employee;
-- @echo -- 2. One row per dept_id (both NULL dept_ids form ONE group)
SELECT dept_id, COUNT(*) AS headcount, SUM(salary) AS total
FROM employee
GROUP BY dept_id
ORDER BY dept_id;
-- @echo -- 3. GROUP BY with JOIN: COUNT(*) vs COUNT(e.emp_id) for an empty department
SELECT d.dept_name, COUNT(*) AS count_star, COUNT(e.emp_id) AS employees,
       ROUND(AVG(e.salary), 2) AS avg_sal
FROM department d LEFT JOIN employee e ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY d.dept_id;
-- @echo -- 4. GROUP BY two columns: one group per (dept_id, city) pair
SELECT dept_id, city, COUNT(*) AS headcount
FROM employee
WHERE dept_id IS NOT NULL
GROUP BY dept_id, city
ORDER BY dept_id, city;`,
    output: `Query OK, 4 rows affected

Query OK, 8 rows affected

-- 1. Aggregates over the whole table (one result row)
+----------+------------+--------+-----------+----------+----------+----------+
| all_rows | with_bonus | cities | total     | avg_sal  | min_sal  | max_sal  |
+----------+------------+--------+-----------+----------+----------+----------+
|        8 |          5 |      3 | 447000.00 | 55875.00 | 40000.00 | 85000.00 |
+----------+------------+--------+-----------+----------+----------+----------+
1 row in set

-- 2. One row per dept_id (both NULL dept_ids form ONE group)
+---------+-----------+-----------+
| dept_id | headcount | total     |
+---------+-----------+-----------+
| NULL    |         2 |  82000.00 |
|       1 |         3 | 215000.00 |
|       2 |         1 |  50000.00 |
|       3 |         2 | 100000.00 |
+---------+-----------+-----------+
4 rows in set

-- 3. GROUP BY with JOIN: COUNT(*) vs COUNT(e.emp_id) for an empty department
+-----------+------------+-----------+----------+
| dept_name | count_star | employees | avg_sal  |
+-----------+------------+-----------+----------+
| IT        |          3 |         3 | 71666.67 |
| HR        |          1 |         1 | 50000.00 |
| Sales     |          2 |         2 | 50000.00 |
| Legal     |          1 |         0 | NULL     |
+-----------+------------+-----------+----------+
4 rows in set

-- 4. GROUP BY two columns: one group per (dept_id, city) pair
+---------+-----------+-----------+
| dept_id | city      | headcount |
+---------+-----------+-----------+
|       1 | Bengaluru |         1 |
|       1 | Chennai   |         2 |
|       2 | Pune      |         1 |
|       3 | Chennai   |         1 |
|       3 | Pune      |         1 |
+---------+-----------+-----------+
5 rows in set`,
    lineByLine: [
      { lines: '1-4', text: 'department: 4 departments. Legal will have no employees.' },
      { lines: '5-12', text: 'employee: dept_id and bonus are nullable. salary is DECIMAL(10,2), the usual type for money (never FLOAT/DOUBLE for currency).' },
      { lines: '13', text: 'Seed the departments in one statement.' },
      { lines: '14-18', text: 'Eight employees. Diya, Ananya and Liam have no bonus (NULL). Liam and Zoya have no department (NULL dept_id).' },
      { lines: '20-23', text: 'No GROUP BY, so the whole table is one group and we get exactly one row. COUNT(*) = 8 rows, COUNT(bonus) = 5 non-NULL bonuses, COUNT(DISTINCT city) = 3 (Chennai, Bengaluru, Pune). ROUND(AVG(...), 2) keeps two decimals.' },
      { lines: '25-28', text: 'GROUP BY dept_id makes one row per distinct dept_id. Liam and Zoya both have NULL, and GROUP BY puts all NULLs into one group (headcount 2). ORDER BY puts NULL first, as MySQL does in ascending order.' },
      { lines: '30-31', text: 'COUNT(*) counts rows in the group; COUNT(e.emp_id) counts only rows where the employee side is not NULL. AVG of only NULLs is NULL.' },
      { lines: '32', text: 'LEFT JOIN from department keeps Legal even though it has no employees. Its single row has NULL in every employee column.' },
      { lines: '33', text: 'Group by the primary key d.dept_id (and the name). Because dept_name depends on dept_id, MySQL would also accept GROUP BY d.dept_id alone.' },
      { lines: '34', text: 'Order by the key so the output order is guaranteed.' },
      { lines: '36-40', text: 'WHERE removes the two NULL-department rows first; then each distinct (dept_id, city) pair becomes a group. IT has employees in Bengaluru and Chennai, so it appears twice.' },
    ],
  },
  execution: [
    'Tables are created silently; the INSERTs add 4 departments and 8 employees.',
    'Query 1: all 8 rows are one group. SUM(salary) = 447000.00, AVG = 447000 / 8 = 55875.00, MIN 40000.00 (Liam), MAX 85000.00 (Diya). COUNT(bonus) skips the 3 NULL bonuses → 5.',
    'Query 2: rows are bucketed by dept_id: {NULL: Liam, Zoya}, {1: Aarav, Diya, Kabir}, {2: Ananya}, {3: Rohan, Fatima}. Each bucket gives one row with its count and salary sum.',
    'Query 3: the LEFT JOIN produces 7 rows: 3 for IT, 1 for HR, 2 for Sales and 1 NULL-filled row for Legal (Liam and Zoya are not joined because their dept_id matches no department). Grouping gives Legal COUNT(*) = 1 but COUNT(e.emp_id) = 0. IT\'s average is 215000 / 3 = 71666.67.',
    'Query 4: WHERE leaves 6 rows. Grouping by (dept_id, city) gives 5 groups because Aarav and Kabir share (1, Chennai).',
  ],
  diagram: {
    title: 'How GROUP BY collapses rows into groups',
    ascii: `  employee rows (after WHERE)             groups by dept_id        one row per group
  +--------+---------+-----------+                                  +---------+-------+-----------+
  | name   | dept_id | salary    |        +-------------------+     | dept_id | COUNT | SUM       |
  | Aarav  |    1    |  70000.00 | ──┐    | 1: Aarav, Diya,   |     +---------+-------+-----------+
  | Diya   |    1    |  85000.00 | ──┼──▶ |    Kabir          | ──▶ |    1    |   3   | 215000.00 |
  | Kabir  |    1    |  60000.00 | ──┘    +-------------------+     |    2    |   1   |  50000.00 |
  | Ananya |    2    |  50000.00 | ─────▶ | 2: Ananya         | ──▶ |    3    |   2   | 100000.00 |
  | Rohan  |    3    |  45000.00 | ──┬──▶ | 3: Rohan, Fatima  | ──▶ |  NULL   |   2   |  82000.00 |
  | Fatima |    3    |  55000.00 | ──┘    +-------------------+     +---------+-------+-----------+
  | Liam   |  NULL   |  40000.00 | ──┬──▶ | NULL: Liam, Zoya  | ──▶   all NULLs share ONE group
  | Zoya   |  NULL   |  42000.00 | ──┘    +-------------------+

  Logical order:  FROM → WHERE → GROUP BY → aggregates → HAVING → SELECT → ORDER BY → LIMIT
  COUNT(*) = rows   COUNT(col) = non-NULL values   COUNT(DISTINCT col) = distinct non-NULL values`,
  },
  mistakes: [
    {
      mistake: 'Selecting a column that is neither grouped nor aggregated: SELECT dept_id, name, COUNT(*) FROM employee GROUP BY dept_id.',
      fix: 'MySQL 8 rejects it with ERROR 1055 (only_full_group_by). Decide what you want: add name to GROUP BY, aggregate it (MAX(name), GROUP_CONCAT(name)), or use a window function / join if you need the row that holds the max.',
    },
    {
      mistake: 'Turning off ONLY_FULL_GROUP_BY (or using ANY_VALUE everywhere) to "fix" the error.',
      fix: 'The old behaviour returns a value from an arbitrary row of the group, which can change between runs. Fix the query instead. ANY_VALUE(col) is only acceptable when every row of the group really has the same value.',
    },
    {
      mistake: 'Using COUNT(*) after a LEFT JOIN to count children (employees per department).',
      fix: 'An empty parent still produces one NULL-filled row, so COUNT(*) gives 1. Count a column of the child table, e.g. COUNT(e.emp_id), which gives 0.',
    },
    {
      mistake: 'Expecting AVG(bonus) to treat missing bonuses as 0.',
      fix: 'AVG ignores NULLs: it divides by the number of non-NULL values. If NULL should mean 0, write AVG(COALESCE(bonus, 0)).',
    },
    {
      mistake: 'Relying on GROUP BY to sort the result (it did in MySQL 5.7).',
      fix: 'MySQL 8.0 removed implicit GROUP BY sorting. Always add ORDER BY when order matters.',
    },
    {
      mistake: 'Writing WHERE COUNT(*) > 2 to filter groups.',
      fix: 'WHERE runs before grouping and cannot use aggregates (MySQL: ERROR 1111, Invalid use of group function). Filter groups with HAVING, covered in the next lesson.',
    },
  ],
  realTimeUsage: [
    'Spring Data JPA: @Query("SELECT e.department.name, COUNT(e) FROM Employee e GROUP BY e.department.name") returns List<Object[]>; a cleaner version maps each group to a DTO: SELECT new com.acme.dto.DeptCount(d.name, COUNT(e)) FROM Department d LEFT JOIN d.employees e GROUP BY d.id, d.name.',
    'Interface projections work with native group queries too: @Query(value = "SELECT dept_id AS deptId, COUNT(*) AS headcount FROM employee GROUP BY dept_id", nativeQuery = true) List<DeptHeadcount> headcounts().',
    'Spring Data derived count queries (countByStatus(Status s)) generate SELECT COUNT(...) WHERE ..., a single-group aggregate.',
    'Dashboards and scheduled reports (daily revenue, orders per city) are GROUP BY queries, often backed by an index on the grouped columns, e.g. INDEX(order_date, city), added through a Flyway migration.',
    'Java comparison: employees.stream().collect(Collectors.groupingBy(Employee::getDeptId, Collectors.counting())) builds a Map<Integer, Long> like GROUP BY dept_id + COUNT(*). It runs in the JVM after loading every row, so use it for small in-memory lists, and let MySQL aggregate large tables.',
  ],
  interview: [
    {
      q: 'What is the difference between COUNT(*), COUNT(1), COUNT(column) and COUNT(DISTINCT column)?',
      a: 'COUNT(*) counts rows, including rows full of NULLs. COUNT(1) is the same thing (the constant 1 is never NULL), and in MySQL there is no performance difference: InnoDB handles COUNT(*) and COUNT(1) identically. COUNT(column) counts only rows where that column is not NULL. COUNT(DISTINCT column) counts different non-NULL values. In the lesson data COUNT(*) = 8, COUNT(bonus) = 5, COUNT(DISTINCT city) = 3. After a LEFT JOIN, count a column of the right table to get 0 for parents without children.',
      followUps: ['Why is SELECT COUNT(*) FROM big_table slow in InnoDB but fast in MyISAM?', 'What does COUNT(DISTINCT a, b) count?'],
    },
    {
      q: 'Why does MySQL reject "SELECT dept_id, name, COUNT(*) FROM employee GROUP BY dept_id"?',
      a: 'Because of ONLY_FULL_GROUP_BY, which is in the default sql_mode since MySQL 5.7. Each group (dept_id = 1) contains several names, so "name" has no single value per group; older MySQL versions silently returned one from an arbitrary row. The standard rule is: every selected expression must be in GROUP BY, inside an aggregate, or functionally dependent on the GROUP BY columns. Grouping by a primary key (d.dept_id) lets you select other columns of that row (d.dept_name). Fixes: group by name too, aggregate it, or use a window function if you want, say, the top earner per department.',
      followUps: ['What is functional dependency?', 'What does ANY_VALUE() do and when is it acceptable?'],
    },
    {
      q: 'How are NULLs handled by aggregate functions and by GROUP BY?',
      a: 'Aggregates skip NULLs, except COUNT(*). So AVG(bonus) divides by the number of non-NULL bonuses, and SUM of a group whose values are all NULL is NULL, not 0 (use COALESCE). GROUP BY treats all NULLs as one group, so employees without a department show up as a single row with dept_id NULL. MySQL sorts that NULL row first in ascending ORDER BY.',
      followUps: ['What does MAX return on an empty table?', 'How would you show "No department" instead of NULL?'],
    },
    {
      q: 'How would you implement GROUP BY dept with COUNT and AVG in Java streams, and when would you do it in Java instead of SQL?',
      a: 'Map<Integer, Long> counts = emps.stream().collect(Collectors.groupingBy(Employee::getDeptId, Collectors.counting())); and for the average Collectors.averagingDouble(Employee::getSalary) as the downstream collector, or Collectors.summarizingDouble for count/sum/min/avg/max together. Two gotchas: groupingBy throws NullPointerException ("element cannot be mapped to a null key") when the key is null, whereas SQL makes a NULL group; and the default map is a HashMap with no order (pass TreeMap::new for sorted keys). Aggregate in SQL when the data lives in the database and is large, because only the summary rows travel over the network. Use streams when the data is already in memory (a small API response, a cached list) or the logic is hard to express in SQL.',
      followUps: ['What is the downstream collector in groupingBy?', 'What is the difference between groupingBy and partitioningBy?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'With the lesson\'s employee table (8 rows, 3 of which have bonus = NULL), what does this return?',
      code: `SELECT COUNT(*), COUNT(bonus) FROM employee;`,
      options: ['8 and 8', '8 and 5', '5 and 5', '5 and 8'], answer: 1,
      explanation: 'COUNT(*) counts all 8 rows; COUNT(bonus) counts only the 5 non-NULL bonuses.',
      whyWrong: ['COUNT(bonus) skips NULLs.', '', 'COUNT(*) counts rows, NULLs included.', 'The two values are swapped.'],
    },
    {
      difficulty: 'BASIC', question: 'Which statement about aggregate functions is true?',
      options: ['SUM treats NULL as 0 and AVG treats NULL as 0', 'COUNT(col) counts NULL values too', 'MIN and MAX cannot be used on text columns', 'SUM, AVG, MIN, MAX and COUNT(col) ignore NULL values'], answer: 3,
      explanation: 'All aggregates skip NULLs except COUNT(*), which counts rows.',
      whyWrong: ['They skip NULLs; AVG divides by the number of non-NULL values.', 'COUNT(col) counts only non-NULL values.', 'MIN/MAX work on strings and dates too (alphabetical / chronological).', ''],
    },
    {
      difficulty: 'BASIC', question: 'What does GROUP BY dept_id do?',
      options: ['Returns one row per distinct dept_id, so aggregates are calculated per department', 'Sorts the rows by dept_id and returns all of them', 'Removes rows where dept_id is NULL', 'Creates an index on dept_id'], answer: 0,
      explanation: 'GROUP BY collapses rows with equal dept_id into one group and outputs one row per group.',
      whyWrong: ['', 'That is ORDER BY; GROUP BY reduces the number of rows (and in MySQL 8 does not even sort).', 'NULLs form their own group; they are not removed.', 'GROUP BY never creates indexes.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Bonuses are 5000, NULL, 3000, NULL, 2000, 4000, NULL, 1000 (8 employees). What value does this return?',
      code: `SELECT ROUND(AVG(bonus), 2) AS avg_bonus FROM employee;`,
      options: ['1875 (15000 / 8)', '15000', '3000 (15000 / 5)', 'NULL'], answer: 2,
      explanation: 'AVG skips the NULLs: 15000 / 5 = 3000. To treat missing bonus as 0 you would write AVG(COALESCE(bonus, 0)), which gives 1875.',
      whyWrong: ['That would require NULLs to count as 0.', '15000 is the SUM.', '', 'AVG is NULL only when every value is NULL.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'dept_id values are 1, 1, 1, 2, 3, 3, NULL, NULL. What does this return?',
      code: `SELECT COUNT(DISTINCT dept_id) FROM employee;`,
      options: ['4', '5', '8', '3'], answer: 3,
      explanation: 'Distinct non-NULL values are 1, 2 and 3. COUNT(DISTINCT ...) ignores NULL, even though GROUP BY dept_id would show a NULL group (4 groups).',
      whyWrong: ['That is the number of groups in GROUP BY dept_id, which includes the NULL group.', 'There is no fifth value.', '8 is COUNT(*).', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens in MySQL 8 with the default sql_mode?',
      code: `SELECT dept_id, name, COUNT(*)
FROM employee
GROUP BY dept_id;`,
      options: ['It returns one random name per department', 'It fails with ERROR 1055 because name is not in GROUP BY and not aggregated', 'It returns every employee with its department count', 'It returns all names joined with commas'], answer: 1,
      explanation: 'ONLY_FULL_GROUP_BY is on by default since MySQL 5.7, so a non-aggregated, non-grouped, non-dependent column is rejected.',
      whyWrong: ['That was the behaviour of old MySQL versions without ONLY_FULL_GROUP_BY.', '', 'GROUP BY returns one row per group, not per employee.', 'That needs GROUP_CONCAT(name).'],
    },
    {
      difficulty: 'ADVANCED', question: 'Legal has no employees. What does this return?',
      code: `SELECT d.dept_name, COUNT(*)
FROM department d
LEFT JOIN employee e ON e.dept_id = d.dept_id
WHERE d.dept_name = 'Legal'
GROUP BY d.dept_name;`,
      options: ['Legal | 1', 'Legal | 0', 'Legal | NULL', 'Empty set'], answer: 0,
      explanation: 'The LEFT JOIN keeps Legal as one row with NULL employee columns, and COUNT(*) counts that row. COUNT(e.emp_id) would give 0.',
      whyWrong: ['', 'You get 0 only by counting a column of the employee table.', 'COUNT never returns NULL.', 'The LEFT JOIN keeps the Legal row.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Bengaluru: Diya (bonus NULL), Liam (bonus NULL). Chennai: 5000, 3000, 2000. Pune: NULL, 4000, 1000. What does this return?',
      code: `SELECT city, COUNT(*) AS cnt, SUM(bonus) AS bonuses
FROM employee
GROUP BY city
ORDER BY city;`,
      options: ['Bengaluru 0 0 | Chennai 3 10000 | Pune 2 5000', 'Bengaluru 2 0 | Chennai 3 10000 | Pune 3 5000', 'Bengaluru 2 NULL | Chennai 3 10000 | Pune 3 5000', 'Chennai 3 10000 | Pune 3 5000 (Bengaluru is skipped)'], answer: 2,
      explanation: 'COUNT(*) counts rows (2, 3, 3). SUM skips NULLs, and a group with only NULLs sums to NULL, not 0. Use COALESCE(SUM(bonus), 0) to show 0.',
      whyWrong: ['COUNT(*) counts rows regardless of NULL bonuses.', 'SUM of only NULLs is NULL, not 0.', '', 'The group exists; only its SUM is NULL.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which SQL matches employees.stream().collect(Collectors.groupingBy(Employee::getCity, Collectors.counting()))?',
      options: ['SELECT DISTINCT city FROM employee', 'SELECT city, COUNT(*) FROM employee ORDER BY city', 'SELECT COUNT(DISTINCT city) FROM employee', 'SELECT city, COUNT(*) FROM employee GROUP BY city'], answer: 3,
      explanation: 'groupingBy(key, counting()) builds Map<city, count>, the same as GROUP BY city with COUNT(*).',
      whyWrong: ['DISTINCT gives the keys without counts.', 'Without GROUP BY, mixing city and COUNT(*) is an error under ONLY_FULL_GROUP_BY.', 'That returns one number: how many cities exist.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In SQL, rows with NULL dept_id form a NULL group. What does Collectors.groupingBy(Employee::getDeptId) do when getDeptId() returns null for some employee?',
      options: ['Throws NullPointerException ("element cannot be mapped to a null key")', 'Puts those employees under the key null', 'Silently skips those employees', 'Puts them under the key 0'], answer: 0,
      explanation: 'groupingBy does not allow null keys. Map null to a placeholder first, e.g. groupingBy(e -> Optional.ofNullable(e.getDeptId()).orElse(-1)), or filter them out.',
      whyWrong: ['', 'That is the SQL behaviour, not the Collector\'s.', 'Nothing is skipped; the stream fails.', 'Java does not convert null Integer keys to 0.'],
    },
  ],
  keyDefinitions: [
    { term: 'Aggregate function', meaning: 'Computes one value from many rows: COUNT, SUM, AVG, MIN, MAX (also GROUP_CONCAT in MySQL).' },
    { term: 'GROUP BY', meaning: 'Splits rows into groups of equal values and returns one row per group.' },
    { term: 'COUNT(*) vs COUNT(col)', meaning: 'Rows vs non-NULL values of col.' },
    { term: 'ONLY_FULL_GROUP_BY', meaning: 'MySQL sql_mode (default since 5.7) that rejects non-grouped, non-aggregated, non-dependent selected columns.' },
    { term: 'Functional dependency', meaning: 'Column B is determined by column A (e.g. dept_name by the primary key dept_id), so B may be selected when grouping by A.' },
    { term: 'WITH ROLLUP', meaning: 'MySQL modifier that adds subtotal and grand-total rows, where the rolled-up column is NULL.' },
  ],
  importantNotes: [
    'Every selected column must be grouped, aggregated or functionally dependent on the grouped columns.',
    'Aggregates ignore NULLs (except COUNT(*)). SUM/AVG/MIN/MAX of no values return NULL; COUNT returns 0.',
    'All NULLs fall into one group.',
    'MySQL 8 does not sort GROUP BY output implicitly. Add ORDER BY.',
    'Use DECIMAL for money and ROUND(AVG(x), 2) for display.',
    'WITH ROLLUP is shown in the syntax section only, because the course checker (H2) does not support MySQL\'s WITH ROLLUP. The runnable example uses only syntax both run identically.',
  ],
  quickRevision: [
    'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
    'COUNT(*) = rows, COUNT(col) = non-NULL, COUNT(DISTINCT col) = distinct non-NULL.',
    'After LEFT JOIN count the child column: COUNT(e.emp_id).',
    'NULLs → one group. AVG skips NULLs.',
    'ERROR 1055 = non-aggregated column not in GROUP BY (ONLY_FULL_GROUP_BY).',
    'Java: Collectors.groupingBy(key, counting()) ≈ GROUP BY key + COUNT(*); null keys throw NPE.',
  ],
}
