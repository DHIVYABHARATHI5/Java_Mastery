import type { Lesson } from '../types'

export const databaseFundamentals: Lesson = {
  slug: 'm10-database-fundamentals',
  readMinutes: 22,
  kidExplanation:
    'Think of your class attendance register. Every page has the same columns: roll number, name, present or absent. Every line is one student. A database is a cupboard full of such registers, kept neatly by a very strict clerk. You never open the cupboard yourself; you ask the clerk in a special language ("give me all students who were absent on Monday") and the clerk finds the answer for you. That clerk is the DBMS, and the special language is SQL.',
  simplerExplanation:
    'A database is like a set of Excel sheets that a computer looks after. Each sheet is a table, each line is a row, each heading is a column. You talk to it with sentences like "SELECT name FROM student". Another example: a railway reservation chart. Every coach has a chart with the same columns (seat, name, age, from, to). The railway system (DBMS) makes sure no two people get the same seat (a rule called a constraint) and can instantly answer "who is in seat 23 of coach S4?".',
  definition:
    'A database is an organised collection of data stored so that it can be searched and changed efficiently. A DBMS (Database Management System) is the software that stores the data and controls access to it. An RDBMS (Relational DBMS) such as MySQL, PostgreSQL, Oracle or SQL Server stores data in tables (relations) made of rows and columns, links tables using keys, and is queried with SQL (Structured Query Language).',
  why: [
    'Every Java backend you will work on (banking, e-commerce, HR) stores its data in a database, most often a relational one like MySQL or PostgreSQL.',
    'Files and Java collections lose data when the program stops; a database keeps it safely on disk and lets many users read and write at the same time.',
    'An RDBMS enforces rules for you (NOT NULL, UNIQUE, CHECK, foreign keys), so bad data is rejected before it is stored.',
    'Transactions (COMMIT/ROLLBACK) make sure either all of a money transfer happens or none of it does.',
    'Even when you use Spring Data JPA, Hibernate sends SQL to the database. You must understand tables, types and NULL to debug it.',
    'SQL questions (data types, NULL, normalization, DDL vs DML) are asked in almost every Java developer interview.',
  ],
  realWorld: {
    title: 'An online shopping app',
    text: 'Flipkart-style apps keep a customer table (id, name, email, city), a product table and an orders table. When you sign up, the Java backend runs an INSERT into customer. When you open "My Orders", it runs a SELECT that joins orders with product. The database makes sure two customers cannot register with the same email (UNIQUE) and that a price is never negative (CHECK).',
  },
  internal: [
    'Database: a named container (in MySQL, CREATE DATABASE shop; then USE shop;). It holds tables, views, indexes and stored procedures.',
    'Table: a set of rows that all have the same columns. Column: one attribute with a fixed data type (name VARCHAR(50)). Row (record/tuple): one entity, such as one customer.',
    'SQL sub-languages: DDL (Data Definition: CREATE, ALTER, DROP, TRUNCATE, RENAME), DML (Data Manipulation: INSERT, UPDATE, DELETE), DQL (Data Query: SELECT), DCL (Data Control: GRANT, REVOKE), TCL (Transaction Control: COMMIT, ROLLBACK, SAVEPOINT, START TRANSACTION). Some books put SELECT inside DML.',
    'Numbers in MySQL: TINYINT (1 byte), INT (4 bytes, about ±2.1 billion), BIGINT (8 bytes, maps to Java long; used for ids in large systems). DECIMAL(10,2) stores exact decimal values (10 digits, 2 after the point) and maps to Java BigDecimal; FLOAT and DOUBLE are approximate binary numbers, so never use them for money.',
    'Text in MySQL: CHAR(n) is fixed length (padded, good for codes like country "IN" or a 10-digit PIN), VARCHAR(n) is variable length up to n characters (names, emails), TEXT is for long content (descriptions, comments) and cannot have a normal DEFAULT value.',
    'Dates in MySQL: DATE (2024-01-15), DATETIME (date + time, stored as written), TIMESTAMP (date + time stored in UTC and converted to the session time zone, range 1970 to 2038). BOOLEAN is just an alias for TINYINT(1): TRUE is stored as 1 and FALSE as 0.',
    'NULL means "unknown" or "missing", not zero and not an empty string. Any comparison with NULL (= NULL, <> NULL) gives UNKNOWN, which WHERE treats as false. Use IS NULL / IS NOT NULL.',
    'Constraints are rules on columns: NOT NULL (value required), UNIQUE (no duplicates; multiple NULLs are allowed in MySQL), DEFAULT (value used when the column is left out), CHECK (condition must be true; enforced from MySQL 8.0.16), plus PRIMARY KEY and FOREIGN KEY (covered in the keys lesson).',
    'MySQL 8 uses the InnoDB storage engine by default (transactions, row-level locking, foreign keys) and utf8mb4 as the default character set, so emojis and every language fit in VARCHAR columns.',
  ],
  syntax: {
    language: 'sql',
    code: `-- DDL: create the database and a table
CREATE DATABASE shop;
USE shop;

CREATE TABLE product (
  id       INT           PRIMARY KEY AUTO_INCREMENT,
  name     VARCHAR(100)  NOT NULL,
  price    DECIMAL(10,2) NOT NULL CHECK (price > 0),
  in_stock BOOLEAN       DEFAULT TRUE
);

-- DML: change data
INSERT INTO product (name, price) VALUES ('Pen', 20.00);
UPDATE product SET price = 25.00 WHERE id = 1;
DELETE FROM product WHERE id = 1;

-- DQL: read data
SELECT id, name, price FROM product WHERE price < 100;

-- DCL: permissions
GRANT SELECT, INSERT ON shop.* TO 'app_user'@'%';
REVOKE INSERT ON shop.* FROM 'app_user'@'%';

-- TCL: transactions
START TRANSACTION;
UPDATE product SET price = price * 1.10;
ROLLBACK;   -- or COMMIT;

/* Sub-language summary
   | Sub-language | Purpose                | Commands                          |
   |--------------|------------------------|-----------------------------------|
   | DDL          | define structure       | CREATE, ALTER, DROP, TRUNCATE     |
   | DML          | change rows            | INSERT, UPDATE, DELETE            |
   | DQL          | read rows              | SELECT                            |
   | DCL          | control access         | GRANT, REVOKE                     |
   | TCL          | control transactions   | COMMIT, ROLLBACK, SAVEPOINT       | */`,
    note: 'MySQL 8 syntax. In MySQL, DDL statements cause an implicit COMMIT, so they cannot be rolled back. GRANT/REVOKE need a user that exists (CREATE USER) and admin rights.',
  },
  example: {
    title: 'Data types, constraints and NULL in one customer table',
    language: 'sql',
    code: `-- DDL: define the structure of the table
CREATE TABLE customer (
  id         INT           PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(50)   NOT NULL,
  email      VARCHAR(100)  UNIQUE,
  city       VARCHAR(30)   DEFAULT 'Chennai',
  phone      CHAR(10),
  balance    DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0),
  is_active  BOOLEAN       DEFAULT TRUE,
  joined_on  DATE          NOT NULL
);

-- DML: add rows (id is generated by AUTO_INCREMENT)
INSERT INTO customer (name, email, city, phone, balance, joined_on) VALUES
  ('Asha Rao',     'asha@mail.com',  'Bengaluru', '9876500001', 1500.50, '2024-01-15'),
  ('Rahul Verma',  'rahul@mail.com', 'Pune',      NULL,          250.25, '2024-03-02'),
  ('Sara Thomas',  NULL,             'Kochi',     '9876500003',    0.00, '2024-04-20');
INSERT INTO customer (name, joined_on) VALUES ('Meera Iyer', '2024-06-01');

-- @echo -- Q1: every row, with defaults filled in
SELECT id, name, email, city, phone, balance, joined_on
FROM customer ORDER BY id;

-- @echo -- Q2: = NULL never matches, IS NULL does
SELECT COUNT(*) AS eq_null FROM customer WHERE phone = NULL;
SELECT name FROM customer WHERE phone IS NULL ORDER BY id;

-- @echo -- Q3: COUNT(*) counts rows, COUNT(col) skips NULLs
SELECT COUNT(*) AS all_rows, COUNT(phone) AS with_phone, COUNT(email) AS with_email
FROM customer;

-- @echo -- Q4: DECIMAL keeps money exact
SELECT SUM(balance) AS total_balance FROM customer;`,
    output: `Query OK, 3 rows affected

Query OK, 1 row affected

-- Q1: every row, with defaults filled in
+----+-------------+----------------+-----------+------------+---------+------------+
| id | name        | email          | city      | phone      | balance | joined_on  |
+----+-------------+----------------+-----------+------------+---------+------------+
|  1 | Asha Rao    | asha@mail.com  | Bengaluru | 9876500001 | 1500.50 | 2024-01-15 |
|  2 | Rahul Verma | rahul@mail.com | Pune      | NULL       |  250.25 | 2024-03-02 |
|  3 | Sara Thomas | NULL           | Kochi     | 9876500003 |    0.00 | 2024-04-20 |
|  4 | Meera Iyer  | NULL           | Chennai   | NULL       |    0.00 | 2024-06-01 |
+----+-------------+----------------+-----------+------------+---------+------------+
4 rows in set

-- Q2: = NULL never matches, IS NULL does
+---------+
| eq_null |
+---------+
|       0 |
+---------+
1 row in set

+-------------+
| name        |
+-------------+
| Rahul Verma |
| Meera Iyer  |
+-------------+
2 rows in set

-- Q3: COUNT(*) counts rows, COUNT(col) skips NULLs
+----------+------------+------------+
| all_rows | with_phone | with_email |
+----------+------------+------------+
|        4 |          2 |          2 |
+----------+------------+------------+
1 row in set

-- Q4: DECIMAL keeps money exact
+---------------+
| total_balance |
+---------------+
|       1750.75 |
+---------------+
1 row in set`,
    lineByLine: [
      { lines: '1-2', text: 'CREATE TABLE is DDL: it defines the shape of the data, not the data itself. It prints nothing.' },
      { lines: '3', text: 'id is an INT primary key. AUTO_INCREMENT makes the database generate 1, 2, 3... so we never pass id in the INSERT.' },
      { lines: '4', text: 'VARCHAR(50) stores up to 50 characters but only uses the space it needs. NOT NULL means every customer must have a name.' },
      { lines: '5', text: 'UNIQUE stops two customers from sharing an email. Several rows may still have NULL email, because NULL is "unknown", not a value.' },
      { lines: '6', text: "DEFAULT 'Chennai' is used whenever an INSERT leaves the city column out." },
      { lines: '7', text: 'CHAR(10) is fixed length, a good fit for a 10-digit mobile number. It is text, not a number, because phone numbers can start with 0 and are never added up.' },
      { lines: '8', text: 'DECIMAL(10,2) stores money exactly (10 digits, 2 after the point). CHECK (balance >= 0) rejects negative balances (enforced by MySQL 8.0.16 and later).' },
      { lines: '9', text: 'BOOLEAN is an alias for TINYINT(1) in MySQL: TRUE is stored as 1. We do not select it later because MySQL prints 1 while some other databases print TRUE.' },
      { lines: '10', text: "DATE stores only a calendar date written as 'YYYY-MM-DD'." },
      { lines: '14-17', text: 'One multi-row INSERT (DML) adds three customers. Rahul has no phone and Sara has no email, so those values are NULL. Output: Query OK, 3 rows affected.' },
      { lines: '18', text: 'Meera gives only name and joined_on. city gets the DEFAULT Chennai, balance gets 0.00, phone and email become NULL.' },
      { lines: '21-22', text: 'DQL: read all columns we care about. ORDER BY id makes the row order predictable; without it the database may return rows in any order.' },
      { lines: '25', text: 'phone = NULL is never true (it is UNKNOWN), so the count is 0. This is the classic NULL trap.' },
      { lines: '26', text: 'IS NULL is the correct test and finds Rahul and Meera.' },
      { lines: '29-30', text: 'COUNT(*) counts rows (4). COUNT(phone) and COUNT(email) count only non-NULL values (2 each).' },
      { lines: '33', text: 'SUM over a DECIMAL column gives an exact 1750.75. With FLOAT you can get values like 1750.7499 because binary floating point cannot store most decimals exactly.' },
    ],
  },
  execution: [
    'CREATE TABLE registers the customer table and its column rules in the data dictionary. Nothing is printed for DDL.',
    'The first INSERT checks every row against the rules: name not null, email unique, balance >= 0. All pass, so 3 rows are stored with ids 1, 2 and 3.',
    'The second INSERT fills missing columns: city from DEFAULT, balance from DEFAULT 0.00, phone and email as NULL. Meera gets id 4.',
    'Q1 reads all four rows sorted by id and shows NULL where a value is missing.',
    'Q2: for every row, phone = NULL evaluates to UNKNOWN, which WHERE treats like false, so no row matches. IS NULL returns true for rows 2 and 4.',
    'Q3: COUNT(*) counts 4 rows; the column counts ignore NULLs and give 2 and 2.',
    'Q4: SUM adds 1500.50 + 250.25 + 0.00 + 0.00 exactly, giving 1750.75.',
  ],
  diagram: {
    title: 'From Java to MySQL, and the parts of a table',
    ascii: `  Java app (Spring Boot)        JDBC driver            MySQL server (RDBMS)
 ┌───────────────────────┐   ┌──────────────┐   ┌──────────────────────────────┐
 │ CustomerRepository    │──▶│ mysql-       │──▶│ database: shop               │
 │  .findByCity("Pune")  │   │ connector-j  │   │  ┌────────────────────────┐  │
 │ Hibernate builds SQL  │◀──│ (TCP 3306)   │◀──│  │ table: customer        │  │
 └───────────────────────┘   └──────────────┘   │  └────────────────────────┘  │
                                                └──────────────────────────────┘
   table: customer
          columns (fixed type each)
   ┌────┬─────────────┬───────────┬────────────┐
   │ id │ name        │ city      │ phone      │  ◀── header = schema
   ├────┼─────────────┼───────────┼────────────┤
   │  1 │ Asha Rao    │ Bengaluru │ 9876500001 │  ◀── row (record)
   │  2 │ Rahul Verma │ Pune      │ NULL       │  ◀── NULL = unknown
   └────┴─────────────┴───────────┴────────────┘

 Normalization of an orders sheet
   BEFORE (one wide table, repeated data)
   order_id | customer | cust_city | products
   101      | Asha     | Bengaluru | Pen, Book        ✗ not atomic (1NF)
   102      | Asha     | Bengalru  | Bag              ✗ city repeated + typo
   AFTER (3NF)
   customer(id, name, city) ◀── orders(id, customer_id) ◀── order_item(order_id, product_id, qty) ──▶ product(id, name, price)`,
  },
  mistakes: [
    { mistake: 'Writing WHERE phone = NULL or WHERE phone != NULL.', fix: 'Comparisons with NULL are UNKNOWN and never match. Use IS NULL / IS NOT NULL.' },
    { mistake: 'Storing money in FLOAT or DOUBLE columns (and double fields in Java).', fix: 'Use DECIMAL(p,s) in MySQL and BigDecimal in Java. Floating point cannot store 0.1 exactly.' },
    { mistake: 'Storing phone numbers, PIN codes or Aadhaar numbers as INT.', fix: 'Use CHAR/VARCHAR. Leading zeros are lost in INT, and you never do arithmetic on them.' },
    { mistake: "Treating NULL, 0 and '' (empty string) as the same thing.", fix: 'NULL means unknown. 0 is a known number and an empty string is a known (empty) text. COUNT(col) skips only NULL.' },
    { mistake: 'Putting a comma-separated list in one column (products = "Pen, Book").', fix: 'That breaks 1NF. Create a separate table with one row per item and link it with a foreign key.' },
    { mistake: 'Using VARCHAR(255) for everything "just in case".', fix: 'Pick realistic lengths. They document intent, keep index keys small and catch bad data early.' },
  ],
  realTimeUsage: [
    'Spring Boot connects to MySQL with spring.datasource.url=jdbc:mysql://localhost:3306/shop plus a username and password; the MySQL Connector/J JDBC driver (Module 9) does the actual talking.',
    'JPA maps Java types to column types: Long → BIGINT, String → VARCHAR(255) by default, BigDecimal → DECIMAL, LocalDate → DATE, LocalDateTime → DATETIME, boolean → BIT/TINYINT depending on the Hibernate dialect.',
    'With spring.jpa.show-sql=true you can see the CREATE TABLE and INSERT statements Hibernate generates. In production, teams turn off ddl-auto and manage DDL with Flyway or Liquibase migration scripts (V1__create_customer.sql).',
    '@Column(nullable = false, unique = true, length = 100) on an entity field becomes NOT NULL, a UNIQUE constraint and VARCHAR(100) when Hibernate generates the schema.',
    'Bean Validation (@NotNull, @Size) checks data in Java, but the database constraints are the final safety net when several services or scripts write to the same table.',
  ],
  interview: [
    {
      q: 'What is the difference between DBMS and RDBMS?',
      a: 'A DBMS is any software that stores and manages data (it could store files, key-value pairs or documents). An RDBMS stores data in related tables of rows and columns, links them with primary and foreign keys, enforces constraints, supports transactions with ACID guarantees and is queried with SQL. MySQL, PostgreSQL, Oracle and SQL Server are RDBMSs.',
      followUps: ['What does ACID stand for?', 'Is MongoDB an RDBMS?', 'What storage engine does MySQL 8 use by default?'],
    },
    {
      q: 'Explain DDL, DML, DQL, DCL and TCL with examples.',
      a: 'DDL defines structure: CREATE, ALTER, DROP, TRUNCATE. DML changes rows: INSERT, UPDATE, DELETE. DQL reads rows: SELECT. DCL controls permissions: GRANT, REVOKE. TCL controls transactions: START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT. In MySQL, DDL commits implicitly, so a DROP TABLE cannot be rolled back.',
      followUps: ['Is TRUNCATE DDL or DML?', 'Can you roll back a DELETE?'],
    },
    {
      q: 'Why should you use DECIMAL and not FLOAT for money?',
      a: 'FLOAT and DOUBLE store binary approximations, so values like 0.1 cannot be represented exactly and sums drift (0.1 + 0.2 is not exactly 0.3). DECIMAL(p,s) stores exact decimal digits, so 1500.50 + 250.25 is exactly 1750.75. In Java the matching type is BigDecimal; JPA maps a BigDecimal field to DECIMAL.',
      followUps: ['What do the two numbers in DECIMAL(10,2) mean?', 'How do you compare two BigDecimal values correctly?'],
    },
    {
      q: 'What is normalization? Explain 1NF, 2NF and 3NF.',
      a: '1NF: every column holds one atomic value and there are no repeating groups (no "Pen, Book" lists). 2NF: 1NF plus every non-key column depends on the whole primary key, not on part of a composite key (product_name depends only on product_id, so it moves to a product table). 3NF: 2NF plus no non-key column depends on another non-key column (customer_city depends on customer_id, not on order_id, so it moves to the customer table). The goal is to store each fact once to avoid update anomalies.',
      followUps: ['What is denormalization and when would you use it?', 'What is an update anomaly?', 'What is BCNF?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'CREATE TABLE belongs to which SQL sub-language?',
      options: ['DML', 'DQL', 'DDL', 'TCL'], answer: 2,
      explanation: 'CREATE, ALTER, DROP and TRUNCATE define structure, so they are DDL (Data Definition Language).',
      whyWrong: ['DML changes rows: INSERT, UPDATE, DELETE.', 'DQL is SELECT.', '', 'TCL is COMMIT, ROLLBACK, SAVEPOINT.'],
    },
    {
      difficulty: 'BASIC', question: 'Which MySQL data type is the right choice for a product price like 1499.99?',
      options: ['DECIMAL(10,2)', 'FLOAT', 'VARCHAR(10)', 'INT'], answer: 0,
      explanation: 'DECIMAL stores exact decimal values, which is required for money. It maps to BigDecimal in Java.',
      whyWrong: ['', 'FLOAT is approximate and causes rounding errors in sums.', 'Text cannot be summed or compared numerically.', 'INT drops the paise/cents part.'],
    },
    {
      difficulty: 'BASIC', question: 'What does NULL mean in a SQL column?',
      options: ['The number zero', 'The value is unknown or missing', 'An empty string', 'The row has been deleted'], answer: 1,
      explanation: 'NULL is a marker for "no known value". It is different from 0 and from an empty string.',
      whyWrong: ['0 is a known number.', '', "'' is a known, empty text value.", 'Deleted rows are gone; they are not NULL.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return?',
      code: `CREATE TABLE emp (id INT PRIMARY KEY, name VARCHAR(30), bonus INT);
INSERT INTO emp VALUES (1, 'Asha', 500), (2, 'Ravi', NULL), (3, 'John', 0), (4, 'Li', NULL);
SELECT COUNT(*), COUNT(bonus), SUM(bonus) FROM emp;`,
      options: ['4, 4, 500', '4, 3, 500', '2, 2, 500', '4, 2, 500'], answer: 3,
      explanation: 'COUNT(*) counts all 4 rows. COUNT(bonus) skips the two NULLs, giving 2 (the 0 is a real value and is counted). SUM ignores NULLs: 500 + 0 = 500.',
      whyWrong: ['COUNT(bonus) does not count NULLs.', 'Only NULLs are skipped; there are two of them, not one.', 'COUNT(*) counts every row, including ones with NULLs.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return?',
      code: `CREATE TABLE customer (id INT PRIMARY KEY, name VARCHAR(30), city VARCHAR(30));
INSERT INTO customer VALUES (1, 'Asha', 'Pune'), (2, 'Ravi', 'Delhi'), (3, 'Meera', NULL);
SELECT name FROM customer WHERE city <> 'Pune' ORDER BY id;`,
      options: ['Ravi and Meera', 'Ravi', 'Asha', 'Empty set'], answer: 1,
      explanation: "For Meera, NULL <> 'Pune' is UNKNOWN, not true, so the row is filtered out. Only Ravi matches. To include unknown cities write WHERE city <> 'Pune' OR city IS NULL.",
      whyWrong: ['A NULL city does not satisfy <>; the comparison is UNKNOWN.', '', "Asha's city is Pune, which is excluded.", 'Ravi (Delhi) does match.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about CHAR and VARCHAR in MySQL is correct?',
      options: ['CHAR(n) is fixed length and pads shorter values; VARCHAR(n) stores only the characters used plus a small length prefix', 'VARCHAR is faster for every column, so CHAR should never be used', 'CHAR can store up to 65,535 characters', 'VARCHAR cannot be indexed'], answer: 0,
      explanation: 'CHAR suits fixed-size codes (country code, 10-digit phone). VARCHAR suits values of varying length such as names and emails.',
      whyWrong: ['', 'CHAR is fine (even preferred) for truly fixed-length values.', 'CHAR is limited to 255 characters.', 'VARCHAR columns are indexed all the time (e.g. email).'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is stored in city for each row?',
      code: `CREATE TABLE customer (
  id   INT PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  city VARCHAR(30) DEFAULT 'Chennai'
);
INSERT INTO customer (id, name) VALUES (1, 'Asha');
INSERT INTO customer (id, name, city) VALUES (2, 'Ravi', NULL);
SELECT id, name, city FROM customer ORDER BY id;`,
      options: ['Chennai, Chennai', 'NULL, NULL', 'Chennai, NULL', 'NULL, Chennai'], answer: 2,
      explanation: 'A DEFAULT is used only when the column is left out of the INSERT. Row 2 explicitly supplies NULL, and the column allows NULL, so NULL is stored.',
      whyWrong: ['An explicit NULL does not trigger the DEFAULT.', 'Row 1 left city out, so it gets the DEFAULT.', '', 'The order is reversed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A table order_item(order_id, product_id, product_name, qty) has the composite primary key (order_id, product_id). Which normal form does it break, and why?',
      options: ['1NF, because qty is a number', '3NF only, because qty depends on order_id', 'It is already in 3NF', '2NF, because product_name depends on only part of the key (product_id)'], answer: 3,
      explanation: 'A partial dependency on part of a composite key violates 2NF. Move product_name to a product(id, name) table and keep only product_id in order_item.',
      whyWrong: ['Atomic numeric values are fine for 1NF.', 'qty depends on the whole key, which is correct.', 'The partial dependency means it is not even in 2NF.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does a Spring Boot application actually send SQL to MySQL?',
      options: ['Hibernate writes directly to the MySQL data files', 'Through JDBC: Hibernate/JdbcTemplate use a DataSource (HikariCP) whose connections come from the MySQL Connector/J driver over TCP', 'Spring Boot embeds MySQL inside the JVM', 'Through REST calls to MySQL'], answer: 1,
      explanation: 'Every Java persistence layer (JPA, JdbcTemplate, MyBatis) ends up calling JDBC. The driver speaks the MySQL protocol to the server, normally on port 3306.',
      whyWrong: ['Only the MySQL server touches its data files.', '', 'MySQL runs as a separate server process.', 'MySQL uses its own wire protocol, not REST.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which pair of commands belongs to DCL?',
      options: ['GRANT and REVOKE', 'COMMIT and ROLLBACK', 'INSERT and UPDATE', 'ALTER and DROP'], answer: 0,
      explanation: 'DCL (Data Control Language) manages permissions: GRANT gives a privilege, REVOKE takes it away.',
      whyWrong: ['', 'Those are TCL.', 'Those are DML.', 'Those are DDL.'],
    },
  ],
  keyDefinitions: [
    { term: 'Database', meaning: 'An organised collection of data, managed by a DBMS.' },
    { term: 'RDBMS', meaning: 'A DBMS that stores data in related tables and is queried with SQL (MySQL, PostgreSQL, Oracle).' },
    { term: 'Table / Row / Column', meaning: 'Table = set of rows with the same columns; row = one record; column = one typed attribute.' },
    { term: 'NULL', meaning: 'Marker for an unknown or missing value; tested with IS NULL.' },
    { term: 'Constraint', meaning: 'A rule the database enforces on data: NOT NULL, UNIQUE, DEFAULT, CHECK, PRIMARY KEY, FOREIGN KEY.' },
    { term: 'Normalization', meaning: 'Splitting data into tables so each fact is stored once (1NF, 2NF, 3NF).' },
    { term: 'SQL vs NoSQL', meaning: 'SQL databases use fixed table schemas and joins; NoSQL databases (MongoDB, Redis, Cassandra) use documents, key-value or wide-column models with flexible schemas and easy horizontal scaling.' },
  ],
  importantNotes: [
    'MySQL 8 defaults: InnoDB engine, utf8mb4 character set, autocommit ON, isolation level REPEATABLE READ.',
    'BOOLEAN in MySQL is TINYINT(1): TRUE = 1, FALSE = 0.',
    'CHECK constraints are parsed but ignored before MySQL 8.0.16; from 8.0.16 they are enforced.',
    'A UNIQUE column in MySQL can hold many NULLs.',
    'TIMESTAMP is stored in UTC and limited to the year 2038; DATETIME is not converted and goes up to 9999.',
    'Choose a NoSQL store for flexible documents, huge write volumes or caching (Redis); choose an RDBMS when you need joins, constraints and transactions. Most Java business apps start with MySQL or PostgreSQL.',
  ],
  quickRevision: [
    'Database → tables → rows and columns. DBMS manages it; RDBMS = tables + keys + SQL.',
    'DDL (CREATE/ALTER/DROP/TRUNCATE), DML (INSERT/UPDATE/DELETE), DQL (SELECT), DCL (GRANT/REVOKE), TCL (COMMIT/ROLLBACK/SAVEPOINT).',
    'Money → DECIMAL / BigDecimal. Ids → INT or BIGINT. Names → VARCHAR. Codes → CHAR. Long text → TEXT.',
    'NULL = unknown. Use IS NULL. COUNT(col) skips NULLs; COUNT(*) does not.',
    '1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency.',
    'Java talks to MySQL through JDBC (Module 9); JPA/Hibernate generates the SQL for you.',
  ],
}
