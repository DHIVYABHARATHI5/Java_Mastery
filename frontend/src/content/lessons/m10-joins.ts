import type { Lesson } from '../types'

export const joins: Lesson = {
  slug: 'm10-joins',
  readMinutes: 25,
  kidExplanation:
    'Imagine two lists in your classroom. List one has every child\'s name and the number of the bus they take. List two has each bus number and the driver\'s name. If you want to know "who drives Asha home?", you look up Asha\'s bus number in list one, then find that bus number in list two. A JOIN does exactly this matching for you: it lines up rows from two tables wherever a number (like the bus number) is the same.',
  simplerExplanation:
    'Think of matching socks. You have a pile of left socks and a pile of right socks, each with a colour. An INNER JOIN keeps only the pairs where both colours match. A LEFT JOIN keeps every left sock, even if it has no partner (its partner spot stays empty, which SQL calls NULL). Another example: a wedding seating plan. Guests have a table number, and the hall has tables. Joining the guest list with the table list tells you who sits where; a guest with no table number, or a table with no guests, is exactly what outer joins help you find.',
  definition:
    'A JOIN combines rows from two or more tables into one result, based on a join condition that relates their columns (usually a foreign key = primary key). INNER JOIN returns only matching rows; LEFT/RIGHT OUTER JOIN also return the unmatched rows of one side, filling the other side with NULL; FULL OUTER JOIN returns unmatched rows from both sides (MySQL does not support it, so it is emulated with LEFT JOIN UNION RIGHT JOIN); CROSS JOIN returns every combination (Cartesian product); a SELF JOIN joins a table to itself using two aliases.',
  why: [
    'A normalised database splits data into many tables (employee, department, orders, product) to avoid duplication. JOINs put it back together when you read it.',
    'Almost every real report needs data from more than one table: "orders with customer names", "employees with their department and manager".',
    'Outer joins answer "what is missing?" questions: customers who never ordered, departments without employees, products never sold.',
    'Joins are the single most asked SQL topic in Java developer interviews, and they are the SQL behind JPA relationships (@ManyToOne, @OneToMany) and the famous N+1 problem.',
  ],
  realWorld: {
    title: 'An online shop\'s order screen',
    text: 'When you open "My Orders" on a shopping site, the orders table only stores customer_id and product_id numbers. To show "Priya ordered a Bluetooth speaker for Rs 1,499" the back end joins orders → customer (to get the name) and orders → product (to get the product name and price). A LEFT JOIN from customer to orders, keeping only rows where the order is NULL, gives the marketing team the list of customers who signed up but never bought anything.',
  },
  internal: [
    'Logically, a join starts from the Cartesian product of the two tables (every row paired with every row) and keeps only the pairs where the ON condition is TRUE. The database never really builds the full product unless you ask for a CROSS JOIN; it uses smarter algorithms.',
    'MySQL (InnoDB) mainly uses a Nested-Loop Join: for each row of the outer (driving) table, it looks up matching rows in the inner table. With an index on the inner table\'s join column, each lookup is a fast B-tree search instead of a full scan. Since MySQL 8.0.18 it can also use a Hash Join when no usable index exists.',
    'This is why you index foreign key columns. InnoDB automatically creates an index on a column when you declare a FOREIGN KEY on it, but if you join on a column without a key, you must add the index yourself.',
    'For a LEFT JOIN, every row of the left table is kept. If no right row satisfies ON, the database emits the left row once with all right-side columns set to NULL. These NULLs are produced by the join; they are not stored in the table.',
    'Conditions in ON are applied while matching; conditions in WHERE are applied after the join has produced its rows. For INNER JOIN this makes no difference to the result, but for LEFT JOIN a WHERE condition on a right-table column throws away the NULL rows and silently turns it into an INNER JOIN.',
    'The optimizer is free to reorder INNER JOINs (A JOIN B gives the same rows as B JOIN A). Outer joins cannot be freely reordered, because LEFT and RIGHT matter.',
  ],
  syntax: {
    language: 'sql',
    code: `-- INNER JOIN (the word INNER is optional: JOIN = INNER JOIN)
SELECT e.name, d.dept_name
FROM employee e
JOIN department d ON e.dept_id = d.dept_id;

-- LEFT / RIGHT OUTER JOIN (OUTER is optional)
SELECT ... FROM a LEFT JOIN b ON a.id = b.a_id;
SELECT ... FROM a RIGHT JOIN b ON a.id = b.a_id;   -- same as b LEFT JOIN a

-- USING: shorthand when both columns have the SAME name
SELECT e.name, d.dept_name
FROM employee e JOIN department d USING (dept_id);

-- Joining 3 tables: customer -> orders -> product
SELECT c.name, p.product_name, o.quantity
FROM orders o
JOIN customer c ON o.customer_id = c.customer_id
JOIN product  p ON o.product_id  = p.product_id;

-- Unmatched rows: customers who never ordered
SELECT c.name
FROM customer c LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;

-- FULL OUTER JOIN (PostgreSQL, Oracle, SQL Server; NOT MySQL)
SELECT ... FROM a FULL OUTER JOIN b ON a.id = b.a_id;

-- CROSS JOIN: every row of a with every row of b
SELECT s.size, c.colour FROM sizes s CROSS JOIN colours c;`,
    note: 'Always give tables short aliases (e, d) and prefix every column with its alias. USING (col) needs the same column name on both sides and outputs that column once. The 3-table query uses customer/orders/product tables that are not part of the runnable example.',
  },
  example: {
    title: 'INNER, LEFT, unmatched rows, FULL OUTER emulation, SELF and CROSS joins',
    language: 'sql',
    code: `CREATE TABLE department (
  dept_id   INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL
);
CREATE TABLE employee (
  emp_id     INT PRIMARY KEY,
  name       VARCHAR(30) NOT NULL,
  dept_id    INT,
  manager_id INT,
  FOREIGN KEY (dept_id) REFERENCES department(dept_id)
);
INSERT INTO department VALUES (10,'IT'),(20,'HR'),(30,'Finance'),(40,'Marketing');
INSERT INTO employee VALUES
  (1,'Asha',10,NULL),(2,'Ravi',10,1),(3,'Meena',20,1),(4,'John',NULL,2),(5,'Sara',30,3);
-- @echo -- 1. INNER JOIN: only employees that have a matching department
SELECT e.name, d.dept_name
FROM employee e INNER JOIN department d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;
-- @echo -- 2. LEFT JOIN: every employee, NULL when no department matches
SELECT e.name, d.dept_name
FROM employee e LEFT JOIN department d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;
-- @echo -- 3. Departments with no employees (LEFT JOIN + IS NULL)
SELECT d.dept_name
FROM department d LEFT JOIN employee e ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;
-- @echo -- 4. FULL OUTER JOIN emulated: LEFT JOIN UNION RIGHT JOIN
SELECT e.name, d.dept_name
FROM employee e LEFT JOIN department d ON e.dept_id = d.dept_id
UNION
SELECT e.name, d.dept_name
FROM employee e RIGHT JOIN department d ON e.dept_id = d.dept_id
ORDER BY name, dept_name;
-- @echo -- 5. SELF JOIN: each employee with their manager
SELECT e.name AS employee, m.name AS manager
FROM employee e LEFT JOIN employee m ON e.manager_id = m.emp_id
ORDER BY e.emp_id;
-- @echo -- 6. CROSS JOIN: every employee paired with every department
SELECT COUNT(*) AS pairs FROM employee CROSS JOIN department;`,
    output: `Query OK, 4 rows affected

Query OK, 5 rows affected

-- 1. INNER JOIN: only employees that have a matching department
+-------+-----------+
| name  | dept_name |
+-------+-----------+
| Asha  | IT        |
| Ravi  | IT        |
| Meena | HR        |
| Sara  | Finance   |
+-------+-----------+
4 rows in set

-- 2. LEFT JOIN: every employee, NULL when no department matches
+-------+-----------+
| name  | dept_name |
+-------+-----------+
| Asha  | IT        |
| Ravi  | IT        |
| Meena | HR        |
| John  | NULL      |
| Sara  | Finance   |
+-------+-----------+
5 rows in set

-- 3. Departments with no employees (LEFT JOIN + IS NULL)
+-----------+
| dept_name |
+-----------+
| Marketing |
+-----------+
1 row in set

-- 4. FULL OUTER JOIN emulated: LEFT JOIN UNION RIGHT JOIN
+-------+-----------+
| name  | dept_name |
+-------+-----------+
| NULL  | Marketing |
| Asha  | IT        |
| John  | NULL      |
| Meena | HR        |
| Ravi  | IT        |
| Sara  | Finance   |
+-------+-----------+
6 rows in set

-- 5. SELF JOIN: each employee with their manager
+----------+---------+
| employee | manager |
+----------+---------+
| Asha     | NULL    |
| Ravi     | Asha    |
| Meena    | Asha    |
| John     | Ravi    |
| Sara     | Meena   |
+----------+---------+
5 rows in set

-- 6. CROSS JOIN: every employee paired with every department
+-------+
| pairs |
+-------+
|    20 |
+-------+
1 row in set`,
    lineByLine: [
      { lines: '1-4', text: 'department is the "parent" table. dept_id is its primary key.' },
      { lines: '5-11', text: 'employee is the "child" table. dept_id is a foreign key to department (line 10), and it is nullable, so an employee can exist without a department. manager_id points to another row of the same table (used by the self join).' },
      { lines: '12', text: 'Four departments. Marketing (40) will get no employees on purpose.' },
      { lines: '13-14', text: 'Five employees in one multi-row INSERT. John has dept_id NULL, Asha has manager_id NULL (she is the top boss).' },
      { lines: '16-18', text: 'INNER JOIN keeps only pairs where e.dept_id = d.dept_id is TRUE. John (NULL dept) and Marketing (no employees) both disappear. ORDER BY makes the order predictable.' },
      { lines: '20-22', text: 'LEFT JOIN keeps every employee. John has no matching department, so dept_name comes back as NULL. That NULL was produced by the join; it is not stored anywhere.' },
      { lines: '24-26', text: 'The classic "find what is missing" pattern: LEFT JOIN from department to employee, then keep rows where the employee side is NULL. Test the right table\'s primary key (e.emp_id), which can only be NULL when there was no match.' },
      { lines: '28-29', text: 'First half of the FULL OUTER emulation: all employees, matched or not.' },
      { lines: '30', text: 'UNION (not UNION ALL) removes the duplicate rows that both halves produce for matched pairs.' },
      { lines: '31-32', text: 'Second half: RIGHT JOIN keeps all departments, so Marketing appears with name = NULL.' },
      { lines: '33', text: 'ORDER BY at the end of a UNION sorts the combined result. MySQL sorts NULL first in ascending order, so the Marketing row comes first.' },
      { lines: '35-37', text: 'SELF JOIN: the same table appears twice with different aliases. e is the employee, m is the manager. LEFT JOIN keeps Asha, whose manager is NULL.' },
      { lines: '39', text: 'CROSS JOIN pairs every employee with every department: 5 × 4 = 20 rows. We only count them to keep the output short.' },
    ],
  },
  execution: [
    'CREATE TABLE statements run silently; the two INSERTs report "Query OK, 4 rows affected" and "Query OK, 5 rows affected".',
    'Query 1 (INNER): for each employee, MySQL looks up department by primary key dept_id. Asha→IT, Ravi→IT, Meena→HR, Sara→Finance match. John\'s dept_id is NULL and NULL = anything is never TRUE, so he is dropped. Marketing is never looked up. 4 rows.',
    'Query 2 (LEFT): same matching, but John is kept with dept_name NULL. 5 rows, one per employee.',
    'Query 3: department LEFT JOIN employee gives IT twice (Asha, Ravi), HR, Finance and Marketing with a NULL employee. WHERE e.emp_id IS NULL keeps only Marketing.',
    'Query 4: the LEFT half gives 5 rows, the RIGHT half gives 5 rows (4 matched + NULL/Marketing). UNION removes the 4 duplicates, leaving 6 rows: every employee and every department appear at least once.',
    'Query 5: for each employee e, find the row m whose emp_id equals e.manager_id. Ravi and Meena report to Asha, John to Ravi, Sara to Meena. Asha has no manager, so LEFT JOIN gives NULL.',
    'Query 6: CROSS JOIN has no condition, so 5 employees × 4 departments = 20 combinations.',
  ],
  diagram: {
    title: 'Join types as Venn diagrams (E = employee, D = department)',
    ascii: `  INNER JOIN               LEFT JOIN                RIGHT JOIN
   .---. .---.             .---. .---.              .---. .---.
  /  E  X  D  \\           / ### X  D  \\            /  E  X ### \\
  \\    /#\\    /           \\ ###/#\\    /            \\    /#\\### /
   '--'   '--'             '--'   '--'              '--'   '--'
  only the overlap        all of E + overlap       all of D + overlap
  (Asha,Ravi,Meena,Sara)  (+ John, dept NULL)      (+ Marketing, emp NULL)

  FULL OUTER (MySQL: LEFT JOIN ... UNION ... RIGHT JOIN)
   .---. .---.            LEFT ... WHERE d.dept_id IS NULL
  / ### X ### \\            -> "employees without a department" (John)
  \\ ###/#\\### /           RIGHT/LEFT ... WHERE e.emp_id IS NULL
   '--'   '--'             -> "departments without employees" (Marketing)

  SELF JOIN on employee:                CROSS JOIN:
  employee e            employee m      E(5 rows) x D(4 rows) = 20 rows
  +----+-------+-----+  +----+------+   no ON condition
  | id | name  | mgr |  | id | name |
  |  2 | Ravi  |  1 -+->|  1 | Asha |
  |  4 | John  |  2 -+->|  2 | Ravi |
  +----+-------+-----+  +----+------+
        e.manager_id = m.emp_id`,
  },
  mistakes: [
    {
      mistake: 'Putting a right-table filter in WHERE after a LEFT JOIN: ... LEFT JOIN department d ON ... WHERE d.dept_name <> \'IT\'. Employees without a department vanish.',
      fix: 'NULL <> \'IT\' is UNKNOWN, so WHERE removes the NULL rows and the LEFT JOIN behaves like an INNER JOIN. Move the condition into ON (ON e.dept_id = d.dept_id AND d.dept_name <> \'IT\') or write WHERE (d.dept_name <> \'IT\' OR d.dept_id IS NULL).',
    },
    {
      mistake: 'Writing WHERE d.dept_id = NULL to find unmatched rows.',
      fix: 'Comparing with = NULL is never TRUE, so you get an empty result. Use IS NULL, and test a NOT NULL column of the right table (ideally its primary key).',
    },
    {
      mistake: 'Forgetting the join condition (FROM employee, department with no WHERE, or JOIN without ON) and getting thousands of rows.',
      fix: 'That is an accidental Cartesian product. Every JOIN except CROSS JOIN needs ON or USING. Prefer explicit JOIN ... ON over comma joins so a missing condition is obvious.',
    },
    {
      mistake: 'Using UNION ALL to emulate FULL OUTER JOIN.',
      fix: 'Matched pairs appear in both the LEFT and the RIGHT half, so UNION ALL duplicates them. Use UNION, or use UNION ALL with the second half restricted to unmatched rows (RIGHT JOIN ... WHERE e.emp_id IS NULL), which avoids the de-duplication sort.',
    },
    {
      mistake: 'Selecting an unqualified column that exists in both tables (SELECT dept_id FROM employee e JOIN department d ON ...).',
      fix: 'MySQL reports ERROR 1052 (23000): Column \'dept_id\' in field list is ambiguous. Prefix it: e.dept_id or d.dept_id (or use USING, which merges the column).',
    },
    {
      mistake: 'Joining a one-to-many relationship and then summing a column of the "one" side, e.g. SUM(o.total) after joining orders to order_items.',
      fix: 'Each order row is repeated once per item, so the sum is inflated. Aggregate the child table first in a subquery, or sum only columns of the "many" side.',
    },
  ],
  realTimeUsage: [
    'JPA/Hibernate generates joins for you: a @ManyToOne Department department field becomes "employee e left join department d on d.dept_id = e.dept_id" when it is fetched eagerly. Turn on spring.jpa.show-sql=true (or logging.level.org.hibernate.SQL=debug) to see the real SQL.',
    'The N+1 problem: List<Department> depts = repo.findAll(); then calling dept.getEmployees() inside a loop fires 1 query for departments plus 1 query per department. The fix is a join: @Query("SELECT d FROM Department d LEFT JOIN FETCH d.employees") or @EntityGraph(attributePaths = "employees").',
    'JPQL JOIN vs JOIN FETCH: "SELECT e FROM Employee e JOIN e.department d WHERE d.name = :n" joins only to filter; the department is still lazy. JOIN FETCH also loads the association into the persistence context in the same query.',
    'Spring Data derived queries join automatically through properties: findByDepartmentName(String name) produces an inner join from employee to department.',
    'Reports and dashboards (sales by region, orders with customer and product names) are almost always multi-table joins written as native queries or views, often mapped to DTO projections.',
    'Flyway/Liquibase migrations add FOREIGN KEY constraints and indexes on join columns (orders.customer_id), because an unindexed join column turns every join into a full table scan.',
  ],
  interview: [
    {
      q: 'Explain INNER, LEFT, RIGHT and FULL OUTER JOIN. Does MySQL support FULL OUTER JOIN?',
      a: 'INNER JOIN returns only rows that have a match in both tables. LEFT JOIN returns all rows of the left table plus matches from the right, with NULLs where there is no match. RIGHT JOIN is the mirror image (and can always be rewritten as a LEFT JOIN by swapping the tables). FULL OUTER JOIN returns all rows of both tables, matched where possible. MySQL does not support FULL OUTER JOIN; emulate it with a LEFT JOIN UNION a RIGHT JOIN. UNION removes the duplicated matched rows. A faster variant is LEFT JOIN UNION ALL (RIGHT JOIN ... WHERE left.id IS NULL), which avoids the duplicate-removal step.',
      followUps: ['Why must it be UNION and not UNION ALL in the simple version?', 'How do you find the rows that exist in only one of the two tables?', 'Is RIGHT JOIN ever necessary?'],
    },
    {
      q: 'How do you find customers who have never placed an order?',
      a: 'Three common ways. (1) LEFT JOIN customer to orders and keep WHERE o.order_id IS NULL. (2) WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id). (3) WHERE c.customer_id NOT IN (SELECT customer_id FROM orders), which is dangerous if orders.customer_id can be NULL, because NOT IN then returns no rows at all. LEFT JOIN/IS NULL and NOT EXISTS are both anti-joins and MySQL 8 usually optimises them the same way; NOT EXISTS states the intent most clearly and is NULL-safe.',
      followUps: ['Which column should you test with IS NULL and why?', 'What happens to NOT IN when the subquery contains a NULL?'],
    },
    {
      q: 'What is the difference between putting a condition in ON and in WHERE?',
      a: 'ON decides which rows match during the join; WHERE filters the result after the join. For INNER JOIN the result is identical either way. For LEFT JOIN it is different: a condition on the right table in ON keeps all left rows (unmatched ones get NULLs), while the same condition in WHERE removes those NULL rows and turns the query into an inner join. Example: LEFT JOIN department d ON e.dept_id = d.dept_id AND d.dept_name = \'IT\' returns all 5 employees (non-IT ones with NULL), but moving d.dept_name = \'IT\' to WHERE returns only the 2 IT employees.',
      followUps: ['Where would you put a condition on the left table?', 'What is the difference between ON and USING?'],
    },
    {
      q: 'What is the N+1 select problem in Hibernate and how do you fix it?',
      a: 'You run 1 query to load N parent entities (e.g. 50 departments), then accessing a lazy collection or lazy @ManyToOne on each parent fires one more query per parent, so 1 + N queries hit the database. It shows up as hundreds of almost identical SELECTs in the log. Fixes: a JPQL JOIN FETCH (SELECT DISTINCT d FROM Department d LEFT JOIN FETCH d.employees), @EntityGraph on the repository method, Hibernate @BatchSize / hibernate.default_batch_fetch_size (loads children in batches with IN (...)), or a DTO projection query that joins and selects only the needed columns. Note that JOIN FETCH of a collection does not combine well with pagination: Hibernate cannot put LIMIT in the SQL, so it loads everything, applies the limit in memory and logs a warning.',
      followUps: ['Is FetchType.EAGER a good fix?', 'What is the difference between JOIN and JOIN FETCH in JPQL?', 'How would you detect N+1 in a running application?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which join returns only the rows that have a match in both tables?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'FULL OUTER JOIN'], answer: 0,
      explanation: 'INNER JOIN keeps a pair of rows only when the ON condition is TRUE for both.',
      whyWrong: ['', 'LEFT JOIN also keeps unmatched rows of the left table.', 'CROSS JOIN returns every combination, with no matching at all.', 'FULL OUTER JOIN also keeps unmatched rows from both sides.'],
    },
    {
      difficulty: 'BASIC', question: 'In "employee e LEFT JOIN department d ON e.dept_id = d.dept_id", what do you get for an employee whose dept_id has no matching department?',
      options: ['The employee is skipped', 'An error is raised', 'The employee row, with all department columns NULL', 'The employee row, paired with the first department'], answer: 2,
      explanation: 'LEFT JOIN keeps every left row. With no match, the right-side columns are filled with NULL.',
      whyWrong: ['That is what INNER JOIN does.', 'A missing match is not an error.', '', 'Unmatched rows are never paired with arbitrary rows.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you get a FULL OUTER JOIN result in MySQL 8?',
      options: ['Write FULL OUTER JOIN; MySQL supports it since 8.0', 'Write OUTER JOIN without LEFT or RIGHT', 'Use CROSS JOIN with a WHERE clause', 'Combine a LEFT JOIN and a RIGHT JOIN with UNION'], answer: 3,
      explanation: 'MySQL has no FULL OUTER JOIN. The standard emulation is SELECT ... LEFT JOIN ... UNION SELECT ... RIGHT JOIN ....',
      whyWrong: ['MySQL 8 still does not support FULL OUTER JOIN.', 'A bare OUTER JOIN is a syntax error.', 'CROSS JOIN + WHERE behaves like an inner join; unmatched rows are lost.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Using the lesson\'s data (John has no department), what does this query return?',
      code: `SELECT e.name, d.dept_name
FROM employee e
LEFT JOIN department d ON e.dept_id = d.dept_id
WHERE d.dept_name <> 'IT'
ORDER BY e.emp_id;`,
      options: ['Meena, John and Sara', 'Meena and Sara only', 'All 5 employees', 'Empty set'], answer: 1,
      explanation: 'John\'s dept_name is NULL, and NULL <> \'IT\' is UNKNOWN, so WHERE removes him. The WHERE filter on the right table turned the LEFT JOIN into an inner join. Result: Meena (HR), Sara (Finance).',
      whyWrong: ['John is removed because NULL <> \'IT\' is not TRUE.', '', 'Asha and Ravi are in IT and are filtered out.', 'Meena and Sara satisfy the condition.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Using the lesson\'s data (5 employees, 2 of them in IT), how many rows does this return?',
      code: `SELECT e.name, d.dept_name
FROM employee e
LEFT JOIN department d
  ON e.dept_id = d.dept_id AND d.dept_name = 'IT';`,
      options: ['2', '4', '0', '5'], answer: 3,
      explanation: 'The extra condition is inside ON, so it only affects matching. All 5 employees are kept; Asha and Ravi show IT and the other three show NULL.',
      whyWrong: ['Only 2 rows would come back if the condition were in WHERE.', '4 is the INNER JOIN without the IT condition.', 'A LEFT JOIN always returns at least every left row.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which WHERE clause correctly finds employees that have no department after "employee e LEFT JOIN department d ON e.dept_id = d.dept_id"?',
      options: ['WHERE d.dept_id IS NULL', 'WHERE d.dept_id = NULL', 'WHERE d.dept_id = 0', 'WHERE d.dept_id <> e.dept_id'], answer: 0,
      explanation: 'Unmatched rows have NULL in every right-side column, and only IS NULL can test for NULL.',
      whyWrong: ['', 'Anything = NULL is UNKNOWN, never TRUE: the query returns an empty set (verified).', 'The join produces NULL, not 0.', 'For matched rows the ids are equal; for unmatched rows the comparison is with NULL, so it is never TRUE.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In the lesson\'s data the LEFT JOIN returns 5 rows and the RIGHT JOIN returns 5 rows, 4 of which are identical matched pairs. How many rows does this return?',
      code: `SELECT e.name, d.dept_name
FROM employee e LEFT JOIN department d ON e.dept_id = d.dept_id
UNION ALL
SELECT e.name, d.dept_name
FROM employee e RIGHT JOIN department d ON e.dept_id = d.dept_id;`,
      options: ['6', '5', '10', '20'], answer: 2,
      explanation: 'UNION ALL keeps duplicates, so 5 + 5 = 10 rows: Asha, Ravi, Meena and Sara appear twice. With UNION it would be the correct 6-row FULL OUTER result.',
      whyWrong: ['6 is the result with UNION, which removes duplicates.', 'That is only one half.', '', '20 is the CROSS JOIN size.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this self join return for the lesson\'s data (Ravi and Meena report to Asha, John to Ravi, Sara to Meena)?',
      code: `SELECT m.name AS manager, COUNT(*) AS reports
FROM employee e
JOIN employee m ON e.manager_id = m.emp_id
GROUP BY m.name
ORDER BY m.name;`,
      options: ['Asha 4', 'Asha 2, Meena 1, Ravi 1', 'Asha 2, John 0, Meena 1, Ravi 1, Sara 0', 'An error: a table cannot be joined to itself'], answer: 1,
      explanation: 'e is the employee and m is the manager. Grouping by the manager counts direct reports: Asha 2, Meena 1, Ravi 1. People with no reports do not appear because this is an INNER JOIN.',
      whyWrong: ['Only direct reports are counted; John reports to Ravi, not Asha.', '', 'Managers with zero reports would need a LEFT JOIN from m to e.', 'Self joins are legal as long as each copy has its own alias.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A page loads 100 departments with departmentRepository.findAll() and then calls department.getEmployees().size() for each. The employees collection is LAZY. How many SQL queries run?',
      options: ['1', '2', '101', '100'], answer: 2,
      explanation: 'This is the N+1 problem: 1 query for the departments + 1 query per department for its employees = 101. Fix it with LEFT JOIN FETCH, @EntityGraph or batch fetching.',
      whyWrong: ['A lazy collection is loaded with its own query when first accessed.', 'Two queries would be batch-style loading, which is not the default.', '', 'You forgot the first query that loads the departments.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the difference between these two JPQL queries?',
      code: `SELECT e FROM Employee e JOIN e.department d WHERE d.name = 'IT'
SELECT e FROM Employee e JOIN FETCH e.department d WHERE d.name = 'IT'`,
      options: ['Both filter by department; only the second also loads the department into each Employee in the same query', 'They are identical', 'The first one is invalid JPQL', 'JOIN FETCH makes it a LEFT JOIN'], answer: 0,
      explanation: 'A plain JOIN is used for filtering only; if department is lazy it is still a proxy and touching it may fire another query. JOIN FETCH initialises the association from the same SQL result.',
      whyWrong: ['', 'The generated SQL differs: JOIN FETCH also selects the department columns.', 'Joining a path to filter is valid JPQL.', 'JOIN FETCH is an inner join; write LEFT JOIN FETCH for an outer one.'],
    },
  ],
  keyDefinitions: [
    { term: 'Join condition', meaning: 'The rule that decides which rows match, written in ON (any expression) or USING (same-named columns).' },
    { term: 'INNER JOIN', meaning: 'Returns only matching pairs. JOIN alone means INNER JOIN.' },
    { term: 'LEFT / RIGHT OUTER JOIN', meaning: 'Returns all rows of one side plus matches; missing side is filled with NULL.' },
    { term: 'FULL OUTER JOIN', meaning: 'All rows of both sides. Not in MySQL; emulate with LEFT JOIN UNION RIGHT JOIN.' },
    { term: 'CROSS JOIN', meaning: 'Cartesian product: every row of A with every row of B (rows = |A| × |B|).' },
    { term: 'SELF JOIN', meaning: 'A table joined to itself through two aliases, e.g. employee → manager.' },
    { term: 'Anti-join', meaning: 'Finding rows with no match: LEFT JOIN ... WHERE right.id IS NULL, or NOT EXISTS.' },
    { term: 'N+1 problem', meaning: 'An ORM issue where 1 query loads N parents and N more queries load their children one by one.' },
  ],
  importantNotes: [
    'JOIN = INNER JOIN, LEFT JOIN = LEFT OUTER JOIN. The keywords INNER and OUTER are optional.',
    'NULL never equals anything (not even NULL), so rows with a NULL join column never match in an inner join.',
    'A WHERE condition on the right table of a LEFT JOIN silently turns it into an INNER JOIN. Put such conditions in ON.',
    'MySQL has no FULL OUTER JOIN. The UNION-based emulation was verified in the example above: 6 rows including John (no department) and Marketing (no employees).',
    'Index the foreign key / join columns. InnoDB creates an index for a declared FOREIGN KEY automatically.',
    'The example runs on this course\'s checker (H2 in MySQL mode) and uses only standard syntax that MySQL 8 runs the same way.',
  ],
  quickRevision: [
    'INNER = overlap. LEFT = all left + overlap. RIGHT = all right + overlap. FULL = everything. CROSS = every combination.',
    'Unmatched rows: LEFT JOIN b ... WHERE b.pk IS NULL.',
    'FULL OUTER in MySQL: LEFT JOIN UNION RIGHT JOIN (UNION, not UNION ALL).',
    'Self join: same table, two aliases: employee e JOIN employee m ON e.manager_id = m.emp_id.',
    'ON vs USING: USING(col) for same-named columns; ON for anything else.',
    'Hibernate: JOIN filters, JOIN FETCH also loads. N+1 → JOIN FETCH / @EntityGraph / batch size.',
  ],
}
