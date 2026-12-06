import type { Lesson } from '../types'

export const primaryAndForeignKeys: Lesson = {
  slug: 'm10-primary-and-foreign-keys',
  readMinutes: 22,
  kidExplanation:
    'In your school, two children can both be called "Rahul", but they never have the same roll number. The roll number is how the teacher knows exactly which Rahul she means. That is a primary key. Now look at the library card: it has a box that says "Roll No: 23". The library does not copy your name, class and address; it just writes your roll number, and that number must belong to a real student. That borrowed number is a foreign key. If a child leaves the school, the school decides what happens to their library cards: throw them away too, or keep them with the box left blank.',
  simplerExplanation:
    'A primary key is a unique ticket number for every row, like the number on a cinema ticket: no two tickets share it and every ticket has one. A foreign key is that same number written somewhere else to point back, like a parking slip that says "for ticket 104". Another example: a food delivery app. Every order has its own order id (primary key) and also stores the customer id (foreign key), so the app knows whose order it is. The app will not accept an order for customer 999 if no such customer exists.',
  definition:
    'A primary key (PK) is a column, or set of columns, that uniquely identifies each row. It must be UNIQUE and NOT NULL, and a table can have only one primary key. A foreign key (FK) is a column in a child table whose values must match a primary key (or unique key) in a parent table, or be NULL. This rule is called referential integrity. ON DELETE / ON UPDATE actions (CASCADE, SET NULL, RESTRICT, NO ACTION) decide what happens to child rows when the parent row is deleted or its key changes.',
  why: [
    'Without a primary key you cannot reliably update or delete one specific row: "UPDATE customer SET ... WHERE name = \'Rahul\'" might hit several people.',
    'Foreign keys stop orphan rows such as an order pointing to a customer that does not exist, which would break reports and joins.',
    'ON DELETE CASCADE / SET NULL let the database clean up related rows consistently, even when data is changed by scripts or other services, not only your Java code.',
    'In InnoDB the primary key is also the clustered index: rows are physically stored in primary-key order, so the choice of PK affects performance.',
    'Every JPA entity needs an @Id; choosing between IDENTITY, SEQUENCE and natural keys is a common interview and design question.',
    'Interviewers love "PRIMARY KEY vs UNIQUE", "natural vs surrogate key" and "what happens when you delete a parent row?".',
  ],
  realWorld: {
    title: 'An e-commerce order system',
    text: 'Every customer gets an auto-generated id (surrogate key) even though email is also unique. Every order stores customer_id. If a customer deletes their account and the business rules say their orders go too, the FK is ON DELETE CASCADE. Orders also store the sales agent who handled them; when an agent leaves the company, the orders must stay for accounting, so that FK is ON DELETE SET NULL. Invoices, on the other hand, use RESTRICT: you cannot delete a customer who still has unpaid invoices.',
  },
  internal: [
    'PRIMARY KEY = UNIQUE + NOT NULL, one per table. MySQL names it PRIMARY and builds a unique index for it. In InnoDB that index is the clustered index: the table data itself is stored in a B-tree ordered by the PK. If you define no PK, InnoDB uses the first NOT NULL UNIQUE index, or else creates a hidden 6-byte row id.',
    'Candidate keys are all columns that could be the PK (id, email, PAN). One is chosen as the primary key; the others are usually declared UNIQUE (alternate keys).',
    'Natural key: a real-world value (email, PAN, ISBN). Surrogate key: a meaningless generated number (AUTO_INCREMENT id) or UUID. Surrogate keys are preferred in most apps because natural values can change (people change email) and are long, which makes every FK and secondary index bigger.',
    'AUTO_INCREMENT gives the next integer (max + 1 at first, then a counter). Values are never reused after DELETE, gaps after rollbacks or failed inserts are normal, and since MySQL 8.0 the counter survives a server restart. If you insert an explicit id larger than the counter, the counter jumps past it.',
    'Composite key: a PK made of two or more columns, e.g. (order_id, product_id) in order_item or (employee_id, project_id) in a junction table. Uniqueness applies to the combination, not each column.',
    'UNIQUE vs PRIMARY KEY: a table can have many UNIQUE constraints but only one PK; a UNIQUE column can contain NULL (and in MySQL several NULLs), a PK column cannot.',
    'Foreign key check: on every INSERT or UPDATE of the child, InnoDB looks up the parent key. If it is missing, MySQL rejects the statement with ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (...). Deleting a referenced parent under RESTRICT gives ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (...). These are MySQL\'s messages.',
    'ON DELETE options: CASCADE deletes matching child rows, SET NULL sets the FK column to NULL (the column must be nullable), RESTRICT and NO ACTION reject the parent delete (identical in InnoDB; this is the default when you write nothing). ON UPDATE works the same way for a changed parent key.',
    'InnoDB needs an index on the FK column to make these checks fast. If you do not create one, MySQL creates it automatically when the foreign key is added. The referenced parent column must be a PK or have a unique (or at least an) index, and both columns must have the same type and sign (INT vs BIGINT or signed vs unsigned mismatches fail).',
  ],
  syntax: {
    language: 'sql',
    code: `-- primary key: inline or as a table constraint
CREATE TABLE customer (
  id    BIGINT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(80) NOT NULL UNIQUE
);

-- composite primary key
CREATE TABLE order_item (
  order_id   BIGINT,
  product_id BIGINT,
  qty        INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

-- named foreign key with actions
CREATE TABLE orders (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT NOT NULL,
  CONSTRAINT fk_order_customer FOREIGN KEY (customer_id)
    REFERENCES customer(id)
    ON DELETE RESTRICT        -- CASCADE | SET NULL | RESTRICT | NO ACTION
    ON UPDATE CASCADE
);

-- add / drop later
ALTER TABLE orders ADD CONSTRAINT fk_order_agent
  FOREIGN KEY (agent_id) REFERENCES sales_agent(id) ON DELETE SET NULL;
ALTER TABLE orders DROP FOREIGN KEY fk_order_agent;

-- MySQL's messages (shown for reference)
-- INSERT INTO orders (customer_id) VALUES (999);
-- ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails
--   (\`shop\`.\`orders\`, CONSTRAINT \`fk_order_customer\` FOREIGN KEY (\`customer_id\`) REFERENCES \`customer\` (\`id\`) ...)
-- INSERT INTO customer (id, email) VALUES (1, 'x@mail.com');   -- id 1 already exists
-- ERROR 1062 (23000): Duplicate entry '1' for key 'customer.PRIMARY'`,
    note: "MySQL 8 syntax. Since MySQL 8.0.19 the duplicate-key message names the key as 'table.PRIMARY'; older versions print just 'PRIMARY'. DROP FOREIGN KEY is MySQL's spelling (standard SQL uses DROP CONSTRAINT).",
  },
  example: {
    title: 'AUTO_INCREMENT keys and ON DELETE CASCADE vs SET NULL',
    language: 'sql',
    code: `CREATE TABLE customer (
  id    INT PRIMARY KEY AUTO_INCREMENT,       -- surrogate key
  email VARCHAR(80) NOT NULL UNIQUE,          -- natural candidate key
  name  VARCHAR(40) NOT NULL
);
CREATE TABLE sales_agent (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE orders (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT NOT NULL,
  agent_id    INT,
  amount      DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_customer FOREIGN KEY (customer_id)
    REFERENCES customer(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_agent FOREIGN KEY (agent_id)
    REFERENCES sales_agent(id) ON DELETE SET NULL
);
-- @quiet
INSERT INTO customer (email, name) VALUES ('asha@mail.com', 'Asha'), ('ravi@mail.com', 'Ravi');
-- @quiet
INSERT INTO sales_agent VALUES (7, 'Kiran'), (8, 'Fatima');
-- @quiet
INSERT INTO orders (customer_id, agent_id, amount) VALUES
  (1, 7, 1200.00), (1, 8, 450.00), (2, 7, 999.00), (2, NULL, 150.00);

-- @echo -- Before: ids came from AUTO_INCREMENT
SELECT id, customer_id, agent_id, amount FROM orders ORDER BY id;

-- @echo -- Delete customer 1: ON DELETE CASCADE removes the orders too
DELETE FROM customer WHERE id = 1;
SELECT id, customer_id, agent_id, amount FROM orders ORDER BY id;

-- @echo -- Delete agent 7: ON DELETE SET NULL keeps the order, clears agent_id
DELETE FROM sales_agent WHERE id = 7;
SELECT id, customer_id, agent_id, amount FROM orders ORDER BY id;`,
    output: `-- Before: ids came from AUTO_INCREMENT
+----+-------------+----------+---------+
| id | customer_id | agent_id | amount  |
+----+-------------+----------+---------+
|  1 |           1 |        7 | 1200.00 |
|  2 |           1 |        8 |  450.00 |
|  3 |           2 |        7 |  999.00 |
|  4 |           2 | NULL     |  150.00 |
+----+-------------+----------+---------+
4 rows in set

-- Delete customer 1: ON DELETE CASCADE removes the orders too
Query OK, 1 row affected

+----+-------------+----------+--------+
| id | customer_id | agent_id | amount |
+----+-------------+----------+--------+
|  3 |           2 |        7 | 999.00 |
|  4 |           2 | NULL     | 150.00 |
+----+-------------+----------+--------+
2 rows in set

-- Delete agent 7: ON DELETE SET NULL keeps the order, clears agent_id
Query OK, 1 row affected

+----+-------------+----------+--------+
| id | customer_id | agent_id | amount |
+----+-------------+----------+--------+
|  3 |           2 | NULL     | 999.00 |
|  4 |           2 | NULL     | 150.00 |
+----+-------------+----------+--------+
2 rows in set`,
    lineByLine: [
      { lines: '1-5', text: 'customer has a surrogate primary key id (generated by AUTO_INCREMENT). email is also unique, so it is a candidate key, but we keep it as a UNIQUE alternate key instead of the PK because people change their email.' },
      { lines: '6', text: 'sales_agent uses ids we choose ourselves (7, 8), with no AUTO_INCREMENT.' },
      { lines: '7-11', text: 'orders has its own PK. customer_id is NOT NULL (every order needs a customer); agent_id is nullable (some orders come in online with no agent), which SET NULL needs.' },
      { lines: '12-13', text: 'A named foreign key: every customer_id must exist in customer(id). ON DELETE CASCADE: deleting a customer deletes their orders.' },
      { lines: '14-15', text: 'Second foreign key: agent_id must exist in sales_agent(id) or be NULL. ON DELETE SET NULL: deleting an agent keeps the orders but clears agent_id.' },
      { lines: '17-23', text: 'Parents first, then children. The id column is left out, so AUTO_INCREMENT assigns 1, 2 for customers and 1 to 4 for orders. Every FK value (1, 2, 7, 8, NULL) is valid. "-- @quiet" only hides the runner\'s "Query OK" line; MySQL sees a comment.' },
      { lines: '26', text: 'Shows the four orders with their generated ids.' },
      { lines: '29', text: 'Deletes one customer row. The output says 1 row affected: the count covers only the customer row, even though two orders were cascaded away (MySQL also reports only the parent rows).' },
      { lines: '30', text: 'Orders 1 and 2 (customer 1) are gone because of CASCADE.' },
      { lines: '33', text: 'Deletes agent 7. Without an ON DELETE rule (RESTRICT by default) this would fail with ERROR 1451 in MySQL, because order 3 still references the agent.' },
      { lines: '34', text: 'Order 3 survives with agent_id = NULL because of SET NULL. Order 4 already had NULL.' },
    ],
  },
  execution: [
    'Tables are created parent-first; the foreign key definitions are checked against the existing parent tables and an index on each FK column is prepared.',
    'INSERT into customer: AUTO_INCREMENT hands out ids 1 and 2. INSERT into orders: for each row the database looks up customer_id in customer and agent_id in sales_agent (NULL skips the check).',
    'The first SELECT shows four orders.',
    'DELETE customer 1: before removing the row, InnoDB finds child rows in orders with customer_id = 1 (using the FK index) and, because of CASCADE, deletes orders 1 and 2. Then the customer row is deleted.',
    'DELETE agent 7: the database finds child rows with agent_id = 7 (order 3) and, because of SET NULL, updates agent_id to NULL. Then the agent row is deleted.',
    'The final SELECT shows both remaining orders with no agent.',
  ],
  diagram: {
    title: 'Keys and ON DELETE actions',
    ascii: `   customer (parent)                    orders (child)                     sales_agent (parent)
 ┌────────────────────┐            ┌──────────────────────────┐            ┌──────────────┐
 │ PK id     (AI)     │◀───────────│ FK customer_id NOT NULL  │            │ PK id        │
 │ UQ email           │  CASCADE   │ PK id     (AI)           │  SET NULL  │    name      │
 │    name            │            │ FK agent_id    NULL ok   │───────────▶│              │
 └────────────────────┘            │    amount                │            └──────────────┘
                                   └──────────────────────────┘

 DELETE parent row ...
   CASCADE   → child rows deleted too             (customer gone → orders gone)
   SET NULL  → child FK set to NULL               (agent gone → order kept, agent_id NULL)
   RESTRICT  → parent delete refused (ERROR 1451) (default in MySQL, same as NO ACTION)

 INSERT child with missing parent → refused (MySQL ERROR 1452)

 PRIMARY KEY  = UNIQUE + NOT NULL, only one per table, clustered index in InnoDB
 UNIQUE       = no duplicates, NULLs allowed, many per table`,
  },
  mistakes: [
    { mistake: 'Using a natural key like email or phone as the primary key.', fix: 'Natural values change and are long. Use a surrogate id as PK and put a UNIQUE constraint on the natural key.' },
    { mistake: 'Declaring ON DELETE SET NULL on a NOT NULL column.', fix: 'MySQL rejects the foreign key definition. Make the FK column nullable or choose another action.' },
    { mistake: 'Using ON DELETE CASCADE everywhere "to make deletes easy".', fix: 'One delete can silently remove thousands of rows (orders, invoices, payments). Use CASCADE only for true parts of the parent (order_item of an order); use RESTRICT or soft deletes for business records.' },
    { mistake: 'FK column type differs from the parent (INT vs BIGINT, or UNSIGNED vs signed).', fix: 'Both columns must have the same type and sign or MySQL refuses the foreign key (ERROR 3780 in MySQL 8).' },
    { mistake: 'Expecting AUTO_INCREMENT ids to have no gaps.', fix: 'Gaps after deletes, rollbacks and failed inserts are normal. Never use the id as an invoice serial number that must be continuous.' },
    { mistake: 'Inserting child rows before the parent rows in a data script.', fix: 'Insert parents first (or load in a transaction with the right order); otherwise MySQL raises ERROR 1452.' },
  ],
  realTimeUsage: [
    'JPA entity ids: @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id; uses MySQL AUTO_INCREMENT. Hibernate must run the INSERT immediately to learn the id, so JDBC batch inserts are disabled for IDENTITY entities.',
    'The FK side of a relationship: @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id", nullable = false) private Customer customer; tells Hibernate the column name and that it is NOT NULL.',
    'JPA cascade (CascadeType.REMOVE, orphanRemoval = true) is done by Hibernate in Java with extra DELETE statements; ON DELETE CASCADE is done by the database. Hibernate\'s @OnDelete(action = OnDeleteAction.CASCADE) generates the database version.',
    'Spring catches MySQL errors 1452/1451/1062 and throws DataIntegrityViolationException; controllers usually turn it into HTTP 409 Conflict or 400 Bad Request.',
    'Composite keys in JPA use @EmbeddedId or @IdClass, commonly for junction entities like EmployeeProject(employeeId, projectId).',
    'Flyway migrations add constraints explicitly with names (fk_order_customer), so production error messages and later ALTER TABLE ... DROP FOREIGN KEY are readable.',
  ],
  interview: [
    {
      q: 'What is the difference between a PRIMARY KEY and a UNIQUE key?',
      a: 'Both prevent duplicates. A table has only one primary key, and its columns are NOT NULL; it identifies the row and in InnoDB it is the clustered index. A table can have many UNIQUE keys, and their columns may contain NULL (MySQL allows multiple NULLs in a unique index). UNIQUE keys are used for alternate identifiers such as email or PAN.',
      followUps: ['Can a foreign key reference a UNIQUE column instead of the PK?', 'What does InnoDB use as the clustered index if no PK is defined?'],
    },
    {
      q: 'Natural key or surrogate key: which would you choose and why?',
      a: 'Usually a surrogate key (AUTO_INCREMENT BIGINT or a UUID) as the primary key, plus a UNIQUE constraint on the natural key. Surrogates never change, are short (so foreign keys and secondary indexes stay small) and do not leak business data. Natural keys are fine when they are truly stable and short, such as ISO country codes. Random UUIDs as the InnoDB PK cause scattered inserts in the clustered index, so if UUIDs are needed, many teams store them as BINARY(16) or use time-ordered UUIDs.',
      followUps: ['What problems do random UUID primary keys cause in InnoDB?', 'How does @GeneratedValue(strategy = IDENTITY) differ from SEQUENCE?'],
    },
    {
      q: 'What happens when you delete a parent row that has child rows?',
      a: 'It depends on the foreign key\'s ON DELETE action. RESTRICT or NO ACTION (the default in MySQL) rejects the delete with ERROR 1451. CASCADE deletes the child rows too. SET NULL keeps the child rows and sets the FK column to NULL. MySQL also parses SET DEFAULT, but InnoDB rejects it.',
      followUps: ['When is CASCADE dangerous?', 'How is JPA CascadeType.REMOVE different from ON DELETE CASCADE?'],
    },
    {
      q: 'Why should foreign key columns be indexed?',
      a: 'Joins on the FK, lookups like "orders of customer 5", and the parent-delete checks (CASCADE, SET NULL, RESTRICT) all search the child table by the FK column. Without an index each of these scans the whole child table. InnoDB requires an index on the FK and creates one automatically if none exists, but other databases such as PostgreSQL do not, so the habit matters.',
      followUps: ['Which index does InnoDB create for a composite FK?', 'Does Hibernate create FK indexes for you?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about a primary key is correct?',
      options: ['It must be unique and not null, and a table can have only one', 'It can contain NULL if the value is unknown', 'A table can have several primary keys', 'It must always be a single INT column'], answer: 0,
      explanation: 'PRIMARY KEY = UNIQUE + NOT NULL, one per table. It may span several columns (composite) and can be any suitable type.',
      whyWrong: ['', 'PK columns are always NOT NULL.', 'Only one PK per table; use UNIQUE for others.', 'Composite and non-integer keys are allowed.'],
    },
    {
      difficulty: 'BASIC', question: 'What does a foreign key guarantee?',
      options: ['That the column is unique', 'That the column is indexed for full-text search', 'That every non-NULL value exists as a key in the referenced table', 'That rows are sorted'], answer: 2,
      explanation: 'This is referential integrity: no orphan child rows.',
      whyWrong: ['Many child rows can share the same FK value.', 'Full-text search is unrelated.', '', 'Foreign keys do not sort anything.'],
    },
    {
      difficulty: 'BASIC', question: 'What is a surrogate key?',
      options: ['A key made of several columns', 'A generated value with no business meaning, such as an AUTO_INCREMENT id', 'A key copied from another table', 'An email used as the primary key'], answer: 1,
      explanation: 'Surrogate keys are artificial ids. Natural keys are real-world values like email or PAN.',
      whyWrong: ['That is a composite key.', '', 'That describes a foreign key.', 'Email is a natural key.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return?',
      code: `CREATE TABLE ticket (id INT PRIMARY KEY AUTO_INCREMENT, title VARCHAR(30));
INSERT INTO ticket (title) VALUES ('Login bug'), ('Slow page');
INSERT INTO ticket (id, title) VALUES (10, 'Crash');
INSERT INTO ticket (title) VALUES ('Typo');
SELECT id, title FROM ticket ORDER BY id;`,
      options: ['ids 1, 2, 10, 3', 'ids 1, 2, 3, 4', 'ids 1, 2, 10, 10', 'ids 1, 2, 10, 11'], answer: 3,
      explanation: 'Inserting an explicit id larger than the counter moves the AUTO_INCREMENT counter past it, so the next generated id is 11.',
      whyWrong: ['The counter does not go back to fill gaps.', 'The explicit id 10 is kept as given.', 'Duplicate PK values are not allowed.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How many books are left?',
      code: `CREATE TABLE author (id INT PRIMARY KEY, name VARCHAR(30));
CREATE TABLE book (
  id INT PRIMARY KEY, title VARCHAR(40), author_id INT,
  FOREIGN KEY (author_id) REFERENCES author(id) ON DELETE CASCADE
);
INSERT INTO author VALUES (1, 'R.K. Narayan'), (2, 'Ruskin Bond');
INSERT INTO book VALUES (1, 'Malgudi Days', 1), (2, 'The Guide', 1), (3, 'The Blue Umbrella', 2);
DELETE FROM author WHERE id = 1;
SELECT COUNT(*) AS books_left FROM book;`,
      options: ['3', '0', '1', 'The DELETE fails'], answer: 2,
      explanation: 'CASCADE deletes both books of author 1. Only "The Blue Umbrella" remains.',
      whyWrong: ['CASCADE removes the child rows.', 'Only author 1\'s books are deleted.', '', 'It would fail only with RESTRICT / NO ACTION.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In MySQL, which error do you get when inserting an order whose customer_id does not exist in customer?',
      options: ['ERROR 1062 (23000): Duplicate entry', 'ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails', 'ERROR 1451 (23000): Cannot delete or update a parent row', 'No error; customer_id is set to NULL'], answer: 1,
      explanation: 'MySQL raises 1452 for an orphan child row. 1451 is for deleting/updating a referenced parent; 1062 is a duplicate key.',
      whyWrong: ['1062 is a duplicate PK/UNIQUE value.', '', '1451 happens on the parent side.', 'MySQL never silently changes the value.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this query return?',
      code: `CREATE TABLE app_user (
  id    INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(80) UNIQUE
);
INSERT INTO app_user (email) VALUES ('a@x.com'), (NULL), (NULL);
SELECT COUNT(*) AS total, COUNT(email) AS with_email FROM app_user;`,
      options: ['The INSERT fails: duplicate NULL', '1 and 1', '2 and 1', '3 and 1'], answer: 3,
      explanation: 'A UNIQUE index in MySQL allows multiple NULLs, because NULL is not equal to NULL. All 3 rows are stored; only one has an email.',
      whyWrong: ['NULLs are not considered duplicates by a UNIQUE index.', 'All three rows are inserted.', 'Both NULL rows are inserted.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'orders.agent_id is declared INT NOT NULL with FOREIGN KEY ... ON DELETE SET NULL. What happens in MySQL?',
      options: ['The foreign key cannot be created, because SET NULL needs a nullable column', 'Deleting an agent sets agent_id to 0', 'Deleting an agent deletes the orders instead', 'It works; NOT NULL is ignored for foreign keys'], answer: 0,
      explanation: 'MySQL rejects the definition: a SET NULL action is impossible on a NOT NULL column.',
      whyWrong: ['', 'MySQL never substitutes 0.', 'That would be CASCADE.', 'NOT NULL is always enforced.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is a known side effect of @GeneratedValue(strategy = GenerationType.IDENTITY) with Hibernate on MySQL?',
      options: ['Ids are reused after delete', 'Hibernate cannot batch the INSERTs, because it must execute each one immediately to read the generated id', 'It requires a database sequence object', 'The id is generated in Java with UUID.randomUUID()'], answer: 1,
      explanation: 'With IDENTITY the database generates the id at insert time, so Hibernate inserts on persist() and JDBC insert batching is turned off for that entity.',
      whyWrong: ['AUTO_INCREMENT values are not reused.', '', 'That is GenerationType.SEQUENCE (MySQL has no sequences).', 'That is GenerationType.UUID.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A customer has orders and invoices. Business rule: closing an account must never silently delete invoices. Which design fits best?',
      options: ['ON DELETE CASCADE on invoice.customer_id', 'No foreign key on invoice, so deletes always work', 'ON DELETE RESTRICT on invoice.customer_id, and a soft delete (status = \'CLOSED\') for the customer', 'ON DELETE SET NULL on invoice.customer_id'], answer: 2,
      explanation: 'RESTRICT protects financial records, and soft-deleting the customer keeps history. CASCADE would wipe invoices; SET NULL would lose who was billed.',
      whyWrong: ['CASCADE deletes invoices silently.', 'Removing the FK allows orphan invoices.', '', 'The invoice would no longer show the customer.'],
    },
  ],
  keyDefinitions: [
    { term: 'Primary key', meaning: 'Column(s) that uniquely identify a row; UNIQUE + NOT NULL; one per table.' },
    { term: 'Candidate / alternate key', meaning: 'Any column set that could be the PK; the ones not chosen are alternate keys, usually declared UNIQUE.' },
    { term: 'Surrogate vs natural key', meaning: 'Generated meaningless id vs real-world value (email, PAN).' },
    { term: 'Composite key', meaning: 'A primary key made of two or more columns.' },
    { term: 'Foreign key', meaning: 'Child column whose values must exist in the parent key (or be NULL).' },
    { term: 'Referential integrity', meaning: 'The guarantee that every foreign key points to an existing row.' },
    { term: 'ON DELETE CASCADE / SET NULL / RESTRICT', meaning: 'Delete children / clear their FK / refuse the parent delete.' },
  ],
  importantNotes: [
    'PK = UNIQUE + NOT NULL, one per table; in InnoDB it is the clustered index.',
    'UNIQUE allows NULLs (several in MySQL); a table can have many UNIQUE keys.',
    'Default ON DELETE in MySQL is RESTRICT (NO ACTION behaves the same in InnoDB).',
    'InnoDB creates an index on a FK column automatically if you have not created one.',
    'AUTO_INCREMENT never reuses ids and gaps are normal; the counter persists across restarts since MySQL 8.0.',
    'Error numbers to remember (MySQL): 1062 duplicate key, 1452 orphan child insert, 1451 parent still referenced.',
  ],
  quickRevision: [
    'PK identifies a row; FK points to a row in another table.',
    'Prefer surrogate BIGINT AUTO_INCREMENT ids + UNIQUE on natural keys.',
    'Composite PK for junction tables: PRIMARY KEY (a_id, b_id).',
    'CASCADE deletes children, SET NULL clears the link, RESTRICT blocks the delete.',
    'Index FK columns (InnoDB does it automatically).',
    'JPA: @Id @GeneratedValue(strategy = IDENTITY), @ManyToOne @JoinColumn(name = "customer_id").',
  ],
}
