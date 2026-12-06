import type { Lesson } from '../types'

export const indexes: Lesson = {
  slug: 'm10-indexes',
  readMinutes: 24,
  kidExplanation:
    'Your science textbook has 300 pages. If the teacher says "find the page about magnets", you could turn every page from 1 to 300. Or you could go to the index at the back, where words are listed A to Z: "Magnets ... page 142". You jump straight there. A database index is exactly that list at the back of the book. It is sorted, so the database can find a value very quickly instead of reading every row. But every time a new chapter is added, someone must also update the index at the back, which takes a little extra work.',
  simplerExplanation:
    'An index is a sorted shortcut list that tells the database where rows are. Think of a phone\'s contacts list sorted by name: you jump to "R" and find Ravi in a second, but if you want "everyone whose name ends in -an", the sorting does not help and you must look at every contact. Another example: a library catalogue sorted by author. Searching by author is instant; searching by "books with a blue cover" means walking every shelf.',
  definition:
    'An index is a separate data structure (in MySQL InnoDB, a B+tree) that keeps the values of one or more columns in sorted order with a pointer to the matching rows. It lets the database find rows for WHERE, JOIN, ORDER BY and GROUP BY without scanning the whole table. Indexes speed up reads but take disk space and slow down INSERT, UPDATE and DELETE, because every index must be kept up to date.',
  why: [
    'A query on a table with millions of rows can go from seconds (full table scan) to milliseconds with the right index.',
    'Slow APIs in Spring Boot apps are very often caused by a missing index on a column used in a WHERE clause or a join.',
    'Unique indexes enforce rules like "one account per email" at the database level.',
    'Understanding when an index is NOT used (functions on the column, LIKE \'%x\', type conversion) helps you write queries that stay fast.',
    'Too many indexes hurt write-heavy tables (orders, logs, events), so knowing the trade-off matters in design reviews.',
    'Index questions (clustered vs non-clustered, composite index order, EXPLAIN) are standard in Java backend interviews.',
  ],
  realWorld: {
    title: '"My Orders" page in a shopping app',
    text: 'The orders table has 50 million rows. When a customer opens "My Orders", the backend runs SELECT ... FROM orders WHERE customer_id = ? ORDER BY order_date DESC LIMIT 20. With an index on (customer_id, order_date) MySQL jumps to that customer\'s entries, already in date order, and reads 20 of them. Without it, MySQL reads all 50 million rows, sorts them and throws most away, and the page times out.',
  },
  internal: [
    'B+tree: a balanced tree. The root and inner nodes hold sorted key ranges that point to child pages; the leaf pages hold the keys in order and are linked to each other, which makes range scans (BETWEEN, >, ORDER BY) cheap. Each InnoDB page is 16 KB and holds hundreds of keys, so even a billion-row table is only 3 to 4 levels deep: a lookup reads 3 to 4 pages.',
    'Clustered index: in InnoDB the primary key index IS the table. Its leaf pages contain the full rows, stored in primary-key order. There is exactly one clustered index per table.',
    'Secondary (non-clustered) index: every other index. Its leaf entries hold the indexed column values plus the primary key value. A lookup through a secondary index finds the PK, then looks up the row in the clustered index (a second B-tree search). This is why a short primary key keeps all secondary indexes small.',
    'Composite index (status, order_date): sorted by status first, then by order_date inside each status. Leftmost-prefix rule: it can be used for WHERE status = ?, for WHERE status = ? AND order_date ..., but not for WHERE order_date = ? alone. Put equality columns first and the range column last.',
    'Covering index: if every column a query needs is inside the index (secondary index leaves also carry the PK), MySQL answers from the index alone without touching the table rows. EXPLAIN shows "Using index" in the Extra column.',
    'When an index is NOT used: a function or expression on the column (WHERE YEAR(order_date) = 2024, WHERE amount * 2 > 100); a leading wildcard (LIKE \'%an\'), although LIKE \'Ra%\' can use it; implicit type conversion (comparing a VARCHAR phone column to a number 9876500001 converts every row); OR across different columns without separate indexes; and low selectivity (status with two values matching half the table), where the optimizer prefers a full scan because it is cheaper than many random lookups.',
    'Write cost: every INSERT adds an entry to every index on the table; an UPDATE of an indexed column moves its entry; DELETE removes entries. Each index also uses disk and buffer pool memory. Index columns you actually filter, join or sort on, not everything.',
    'EXPLAIN (MySQL) shows the plan. Key columns: type (access method, from best to worst roughly const, eq_ref, ref, range, index, ALL), possible_keys (indexes the optimizer considered), key (index actually chosen, NULL = none), rows (estimated rows to examine) and Extra (Using index = covering, Using where, Using filesort, Using temporary). EXPLAIN ANALYZE (MySQL 8.0.18+) actually runs the query and shows real timings.',
    'MySQL 8.0.13+ supports functional indexes, e.g. CREATE INDEX idx_year ON orders ((YEAR(order_date))), when you really must filter on an expression. InnoDB also automatically creates an index on a foreign key column if none exists.',
  ],
  syntax: {
    language: 'sql',
    code: `-- create / drop (MySQL 8)
CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE UNIQUE INDEX uq_customer_email ON customer (email);
CREATE INDEX idx_orders_status_date ON orders (status, order_date);
ALTER TABLE orders ADD INDEX idx_orders_date (order_date);
DROP INDEX idx_orders_date ON orders;
SHOW INDEX FROM orders;                         -- MySQL only

-- EXPLAIN in MySQL (MySQL-only output, illustrative; rows are estimates)
EXPLAIN SELECT id, status, amount FROM orders WHERE customer_id = 1;
+----+-------------+--------+------+---------------------+---------------------+---------+-------+------+-------+
| id | select_type | table  | type | possible_keys       | key                 | key_len | ref   | rows | Extra |
+----+-------------+--------+------+---------------------+---------------------+---------+-------+------+-------+
|  1 | SIMPLE      | orders | ref  | idx_orders_customer | idx_orders_customer | 4       | const |    3 | NULL  |
+----+-------------+--------+------+---------------------+---------------------+---------+-------+------+-------+

EXPLAIN SELECT id FROM orders WHERE YEAR(order_date) = 2024;   -- function on column
+----+-------------+--------+-------+---------------+-----------------+---------+------+------+--------------------------+
| id | select_type | table  | type  | possible_keys | key             | key_len | ref  | rows | Extra                    |
+----+-------------+--------+-------+---------------+-----------------+---------+------+------+--------------------------+
|  1 | SIMPLE      | orders | index | NULL          | idx_orders_date | 3       | NULL |    6 | Using where; Using index |
+----+-------------+--------+-------+---------------+-----------------+---------+------+------+--------------------------+
-- type=index: reads the WHOLE index (every entry), it cannot seek. possible_keys is NULL.
-- Rewrite as: WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'  → type=range

-- JPA: declare indexes on the entity
-- @Table(name = "orders", indexes = {
--     @Index(name = "idx_orders_customer", columnList = "customer_id"),
--     @Index(name = "idx_orders_status_date", columnList = "status, order_date") })`,
    note: 'MySQL 8 syntax. SHOW INDEX and the EXPLAIN tables above are MySQL-specific and are shown for reference only; they were not produced by this course\'s H2-based checker. The partitions and filtered columns of EXPLAIN are left out to fit the page. Read type, key, rows and Extra first.',
  },
  example: {
    title: 'Creating indexes and writing queries that can use them',
    language: 'sql',
    code: `CREATE TABLE customer (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE orders (
  id          INT PRIMARY KEY,          -- clustered index in InnoDB
  customer_id INT NOT NULL,
  status      VARCHAR(10) NOT NULL,
  order_date  DATE NOT NULL,
  amount      DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customer(id)
);
-- Secondary indexes
CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE INDEX idx_orders_status_date ON orders (status, order_date);
CREATE INDEX idx_orders_date ON orders (order_date);
CREATE UNIQUE INDEX uq_customer_name ON customer (name);

-- @quiet
INSERT INTO customer VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO orders VALUES
  (101, 1, 'PAID',    '2024-05-02', 1200.00), (102, 2, 'PENDING', '2024-05-03',  300.00),
  (103, 1, 'PAID',    '2024-05-10',  450.00), (104, 3, 'PAID',    '2024-06-01',  999.00),
  (105, 2, 'PAID',    '2024-06-15',  150.00), (106, 1, 'PENDING', '2024-06-20',  780.00);

-- @echo -- Q1: can use idx_orders_customer (FK lookup)
SELECT id, status, amount FROM orders WHERE customer_id = 1 ORDER BY id;

-- @echo -- Q2: can use idx_orders_status_date (leftmost prefix + range)
SELECT id, order_date FROM orders
WHERE status = 'PAID' AND order_date >= '2024-06-01' ORDER BY order_date;

-- @echo -- Q3: sargable range on idx_orders_date (not YEAR()/MONTH())
SELECT COUNT(*) AS may_orders FROM orders
WHERE order_date >= '2024-05-01' AND order_date < '2024-06-01';

-- @echo -- Q4: covered by idx_orders_status_date (no row lookups)
SELECT status, COUNT(*) AS orders FROM orders GROUP BY status ORDER BY status;`,
    output: `Query OK, 6 rows affected

-- Q1: can use idx_orders_customer (FK lookup)
+-----+---------+---------+
| id  | status  | amount  |
+-----+---------+---------+
| 101 | PAID    | 1200.00 |
| 103 | PAID    |  450.00 |
| 106 | PENDING |  780.00 |
+-----+---------+---------+
3 rows in set

-- Q2: can use idx_orders_status_date (leftmost prefix + range)
+-----+------------+
| id  | order_date |
+-----+------------+
| 104 | 2024-06-01 |
| 105 | 2024-06-15 |
+-----+------------+
2 rows in set

-- Q3: sargable range on idx_orders_date (not YEAR()/MONTH())
+------------+
| may_orders |
+------------+
|          3 |
+------------+
1 row in set

-- Q4: covered by idx_orders_status_date (no row lookups)
+---------+--------+
| status  | orders |
+---------+--------+
| PAID    |      4 |
| PENDING |      2 |
+---------+--------+
2 rows in set`,
    lineByLine: [
      { lines: '1', text: 'customer.id is the primary key, so InnoDB stores customer rows in a clustered B+tree ordered by id.' },
      { lines: '2-9', text: 'orders has its own clustered index on id. The FOREIGN KEY on customer_id needs an index; InnoDB would create one automatically if we did not.' },
      { lines: '11', text: 'A secondary index on the FK column. Because it can enforce the foreign key, MySQL may drop the index it created automatically for the FK, so you do not end up with two.' },
      { lines: '12', text: 'A composite index: entries are sorted by status, then by order_date within each status. Equality column first, range column second.' },
      { lines: '13', text: 'A single-column index on order_date for date-range reports. The composite index cannot serve "order_date only" queries (leftmost-prefix rule).' },
      { lines: '14', text: 'A UNIQUE index both speeds up lookups by name and rejects duplicate names. (Real systems would put UNIQUE on email, not name.)' },
      { lines: '17-21', text: 'Inserting rows also writes an entry into every index on the table: four index entries per order row here (clustered + three secondary). That is the write cost of indexes.' },
      { lines: '24', text: 'Equality on customer_id: MySQL can seek in idx_orders_customer and then fetch each row from the clustered index (EXPLAIN type would be ref).' },
      { lines: '27-28', text: 'status = \'PAID\' uses the first column of the composite index, then order_date >= ... is a range on the second column. Only id and order_date are selected, and a secondary index leaf already carries the PK id, so this index alone can answer the query.' },
      { lines: '31-32', text: 'The date range is written directly on the column ("sargable"). Writing YEAR(order_date) = 2024 AND MONTH(order_date) = 5 gives the same answer but wraps the column in functions, so MySQL cannot seek in the index.' },
      { lines: '35', text: 'GROUP BY status needs only the status column, which is the leftmost column of idx_orders_status_date, so MySQL can scan that smaller index instead of the table (EXPLAIN Extra would show Using index).' },
      { lines: '23', text: 'This and the other "-- @echo" lines (26, 30, 34) are headings for this course\'s runner. It runs on H2, which cannot show a MySQL EXPLAIN plan, so the labels describe what MySQL\'s optimizer can do; on a table this tiny MySQL may still decide a full scan is cheaper. Use EXPLAIN on real data to confirm.' },
    ],
  },
  execution: [
    'CREATE TABLE builds the clustered index for each table. Each CREATE INDEX reads the existing rows (none yet), sorts the key values and builds a B+tree.',
    'Each INSERT writes the row into the clustered index and adds an entry to idx_orders_customer, idx_orders_status_date and idx_orders_date (and uq_customer_name for customers, where it also checks for duplicates).',
    'Q1: the optimizer can descend idx_orders_customer to the first entry for customer_id = 1, read the three adjacent entries (PKs 101, 103, 106), then fetch each full row by PK.',
    'Q2: it can descend idx_orders_status_date to (PAID, 2024-06-01) and walk the linked leaf pages until status changes, returning 104 and 105 already sorted by order_date.',
    'Q3: it can range-scan idx_orders_date from 2024-05-01 up to (not including) 2024-06-01 and count 3 entries without reading any rows.',
    'Q4: it can scan the composite index, whose entries are already grouped by status, and count PAID = 4 and PENDING = 2.',
  ],
  diagram: {
    title: 'B+tree index on orders(order_date) and the clustered index',
    ascii: `                         ┌──────────────────────────┐
     root page           │   2024-05-10 | 2024-06-15 │
                         └──────┬────────┬────────┬──┘
                    < 05-10     │        │        │    >= 06-15
              ┌─────────────────┘        │        └──────────────────┐
              ▼                          ▼                           ▼
   ┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
   │ 05-02→101 05-03→102 │──▶│ 05-10→103 06-01→104 │──▶│ 06-15→105 06-20→106 │  leaf pages
   └─────────────────────┘   └─────────────────────┘   └─────────────────────┘  (sorted, linked)
         secondary index leaf = (indexed value → primary key)
                                         │ PK 104
                                         ▼
   Clustered index (PRIMARY, InnoDB) leaf = full row
   │ 101 Asha PAID 1200 │ 102 ... │ 103 ... │ 104 Meera PAID 2024-06-01 999.00 │ ...

 Composite (status, order_date):  PAID|05-02  PAID|05-10  PAID|06-01  PAID|06-15  PENDING|05-03 ...
   WHERE status = ?                       ✓ uses index
   WHERE status = ? AND order_date > ?    ✓ uses both columns
   WHERE order_date > ?                   ✗ skips the leftmost column
   WHERE YEAR(order_date) = 2024          ✗ function on column    LIKE '%an'  ✗    LIKE 'Ra%'  ✓`,
  },
  mistakes: [
    { mistake: 'Wrapping indexed columns in functions: WHERE DATE(created_at) = \'2024-06-01\' or WHERE LOWER(email) = ?.', fix: 'Rewrite as a range (created_at >= \'2024-06-01\' AND created_at < \'2024-06-02\'), rely on a case-insensitive collation, or create a functional index (MySQL 8.0.13+).' },
    { mistake: 'Creating a composite index in the wrong order, e.g. (order_date, status) for WHERE status = ? AND order_date > ?.', fix: 'Equality columns first, range column last: (status, order_date).' },
    { mistake: 'Adding an index on every column "to be safe".', fix: 'Each index slows writes and uses memory. Index columns used in WHERE, JOIN, ORDER BY; remove unused or duplicate indexes (an index on (a) is redundant if (a, b) exists).' },
    { mistake: 'Comparing a VARCHAR column to a number: WHERE phone = 9876500001.', fix: 'MySQL converts every phone value to a number, so the index is not used. Pass a string: WHERE phone = \'9876500001\' (setString in JDBC).' },
    { mistake: 'Expecting an index on a low-selectivity column (gender, is_active) to help.', fix: 'When a value matches a large share of rows the optimizer prefers a full scan. Combine it with a selective column in a composite index if needed.' },
    { mistake: 'Guessing instead of measuring.', fix: 'Run EXPLAIN (or EXPLAIN ANALYZE) in MySQL on realistic data and check type, key and rows before and after adding an index.' },
  ],
  realTimeUsage: [
    'Spring Data derived queries like findByCustomerIdAndStatus(Long customerId, String status) become WHERE customer_id = ? AND status = ?; a composite index (customer_id, status) is what makes them fast at scale.',
    'JPA can declare indexes: @Table(name = "orders", indexes = @Index(name = "idx_orders_customer", columnList = "customer_id")). They are only created when Hibernate generates the schema; in production the same CREATE INDEX goes into a Flyway or Liquibase migration.',
    'Foreign key columns used by @ManyToOne / @JoinColumn are the most common index targets because every join and every "children of parent X" lookup filters on them. InnoDB indexes them automatically; PostgreSQL does not.',
    'The MySQL slow query log (long_query_time) plus EXPLAIN is the standard way teams find missing indexes behind slow REST endpoints.',
    'Pagination with Pageable (ORDER BY order_date DESC LIMIT 20 OFFSET 100000) gets slow on big offsets even with an index; keyset pagination (WHERE order_date < :lastSeen ORDER BY order_date DESC LIMIT 20) stays fast.',
    'unique = true on @Column or a UNIQUE index guarantees uniqueness even when two requests register the same email at the same moment; checking existsByEmail() in Java alone is a race condition.',
  ],
  interview: [
    {
      q: 'What is the difference between a clustered and a non-clustered (secondary) index in MySQL InnoDB?',
      a: 'The clustered index is the primary key B+tree, and its leaf pages hold the complete rows, so the table is physically ordered by PK. There is only one. A secondary index is a separate B+tree whose leaves hold the indexed column values plus the primary key; finding a full row through it needs a second lookup in the clustered index. That is why a short PK (INT/BIGINT) keeps secondary indexes small, and why covering indexes, which avoid the second lookup, are fast.',
      followUps: ['What does InnoDB do if a table has no primary key?', 'Why are random UUID primary keys bad for insert performance?'],
    },
    {
      q: 'Explain the leftmost-prefix rule for composite indexes.',
      a: 'An index on (a, b, c) is sorted by a, then b, then c. It can be used for conditions on a; a and b; or a, b and c. It cannot seek on b or c alone, because those values are scattered across the index. A range condition on one column stops the following columns from being used for seeking, so put equality columns first and the range column last: for WHERE status = ? AND order_date > ?, use (status, order_date).',
      followUps: ['Can (a, b) be used for ORDER BY a, b?', 'Is an index on (a) redundant if (a, b) exists?'],
    },
    {
      q: 'When will MySQL not use an index even though one exists on the column?',
      a: 'When the column is inside a function or expression (YEAR(col), col + 1), with a leading wildcard LIKE \'%x\', when an implicit type conversion is needed (VARCHAR column compared with a number), with some OR conditions across different columns, when the condition matches a large fraction of the table (low selectivity) so a full scan is cheaper, or when statistics are stale. EXPLAIN shows key = NULL or type = ALL in those cases.',
      followUps: ['What is a sargable predicate?', 'How do functional indexes in MySQL 8 help?'],
    },
    {
      q: 'Why not index every column?',
      a: 'Every index has to be updated on INSERT, on DELETE and on UPDATE of its columns, so writes get slower and locks are held longer. Indexes use disk and buffer pool memory, which pushes useful data out of cache. The optimizer also spends more time choosing between many indexes. Index what queries actually filter, join and sort on, and drop unused ones.',
      followUps: ['How would you find unused indexes in MySQL?', 'What is a covering index?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the main purpose of a database index?',
      options: ['To make INSERTs faster', 'To find rows quickly without scanning the whole table', 'To compress table data', 'To enforce foreign keys only'], answer: 1,
      explanation: 'An index is a sorted structure that lets the database jump to matching rows, like the index at the back of a book.',
      whyWrong: ['Indexes make INSERTs slightly slower.', '', 'Compression is a separate feature.', 'FK enforcement is only one use; indexes serve all lookups.'],
    },
    {
      difficulty: 'BASIC', question: 'What data structure does MySQL InnoDB use for normal indexes?',
      options: ['B+tree', 'Hash table', 'Linked list', 'Binary heap'], answer: 0,
      explanation: 'InnoDB indexes are B+trees: balanced, shallow, with sorted linked leaf pages that support both equality and range searches.',
      whyWrong: ['', 'InnoDB has an internal adaptive hash index, but the indexes you create are B+trees.', 'A list would need a full scan.', 'Heaps are used for priority queues, not indexes.'],
    },
    {
      difficulty: 'BASIC', question: 'In InnoDB, which index stores the full table rows in its leaf pages?',
      options: ['Every UNIQUE index', 'The most recently created index', 'Any composite index', 'The primary key (clustered) index'], answer: 3,
      explanation: 'The clustered index is the primary key index; the table data lives in it. Secondary indexes store only the indexed values and the PK.',
      whyWrong: ['UNIQUE indexes are secondary indexes.', 'Creation order does not matter.', 'Composite secondary indexes hold only their columns + PK.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return, and can it seek using idx_customer_name?',
      code: `CREATE TABLE customer (id INT PRIMARY KEY, name VARCHAR(40));
CREATE INDEX idx_customer_name ON customer (name);
INSERT INTO customer VALUES (1, 'Rahul'), (2, 'Ravi'), (3, 'Karan'), (4, 'Meera'), (5, 'Raj');
SELECT name FROM customer WHERE name LIKE 'Ra%' ORDER BY name;`,
      options: ['Rahul, Ravi, Raj; no, LIKE never uses an index', 'Rahul, Raj, Ravi, Karan; yes', 'Rahul, Raj, Ravi; yes, a fixed prefix becomes a range scan', 'Empty set'], answer: 2,
      explanation: 'LIKE \'Ra%\' matches names starting with Ra, sorted: Rahul, Raj, Ravi. A fixed prefix can be turned into a range (from "Ra" up to just before "Rb"), so the index can be used.',
      whyWrong: ['Prefix LIKE can use an index, and the sort order is wrong.', 'Karan contains "ra" but does not start with "Ra".', '', 'Three names start with Ra.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return, and can it seek using idx_customer_name?',
      code: `CREATE TABLE customer (id INT PRIMARY KEY, name VARCHAR(40));
CREATE INDEX idx_customer_name ON customer (name);
INSERT INTO customer VALUES (1, 'Rahul'), (2, 'Ravi'), (3, 'Karan'), (4, 'Meera'), (5, 'Raj');
SELECT name FROM customer WHERE name LIKE '%an%' ORDER BY name;`,
      options: ['Karan; no, a leading wildcard prevents an index seek', 'Karan; yes', 'Karan and Rahul; no', 'Empty set; yes'], answer: 0,
      explanation: 'Only Karan contains "an". With a leading %, the start of the value is unknown, so MySQL cannot descend the B+tree; at best it scans the whole index.',
      whyWrong: ['', 'The result is right but a leading wildcard cannot seek.', 'Rahul does not contain "an".', 'Karan matches.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'There is an index on orders(status, order_date). Which WHERE clause can NOT seek using it?',
      options: ["WHERE status = 'PAID'", "WHERE status = 'PAID' AND order_date >= '2024-06-01'", "WHERE order_date >= '2024-06-01'", "WHERE status IN ('PAID', 'PENDING') AND order_date = '2024-06-01'"], answer: 2,
      explanation: 'The leftmost-prefix rule: without a condition on status (the first column), the index cannot be used to seek on order_date.',
      whyWrong: ['Uses the leftmost column.', 'Uses both columns in the right order.', '', 'IN on the first column plus the second column can still use the index.'],
    },
    {
      difficulty: 'ADVANCED', question: 'phone is VARCHAR(15) with an index. Why is WHERE phone = 9876500001 slow in MySQL?',
      options: ['Numbers longer than 9 digits are not allowed', 'MySQL rejects the query', 'The index is rebuilt for each query', 'The string column must be converted to a number for every row, so the index cannot be used for a seek'], answer: 3,
      explanation: 'Comparing a string column with a number makes MySQL compare as numbers, converting each stored value. Pass the value as a string (\'9876500001\', or setString in JDBC).',
      whyWrong: ['Large numeric literals are fine.', 'MySQL accepts it (and returns matching rows), it is just slow.', 'Indexes are not rebuilt by queries.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'In MySQL EXPLAIN output, which combination indicates a full table scan with no index chosen?',
      options: ['type = ref, key = idx_orders_customer', 'type = ALL, key = NULL', 'type = const, key = PRIMARY', 'Extra = Using index'], answer: 1,
      explanation: 'type ALL means every row is read; key NULL means no index was used. Large rows values usually come with it.',
      whyWrong: ['ref is an index lookup on a non-unique key.', '', 'const is a single-row lookup by PK or unique key, the best case.', 'Using index means a covering index, which is good.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Data method findByCustomerIdAndStatus(...) is slow on a 20-million-row orders table. What is the best first step?',
      options: ['Run EXPLAIN on the generated SQL and add a composite index such as (customer_id, status) if it is missing', 'Switch from JPA to plain JDBC', 'Increase the HikariCP pool size', 'Add @Transactional(readOnly = true)'], answer: 0,
      explanation: 'The derived query becomes WHERE customer_id = ? AND status = ?. Checking the plan and adding the right index fixes the root cause; the others do not change how many rows MySQL reads.',
      whyWrong: ['', 'The same SQL would still scan the table.', 'More connections do not make one query read fewer rows.', 'readOnly gives small optimisations but no index.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about a covering index is correct?',
      options: ['It must be the primary key', 'It is an index that covers every column of the table', 'It is created automatically by MySQL for each query', 'It contains every column the query needs, so MySQL can answer from the index without reading table rows'], answer: 3,
      explanation: 'If the selected, filtered and sorted columns are all in the index (remember secondary index leaves also carry the PK), MySQL skips the row lookup. EXPLAIN shows "Using index".',
      whyWrong: ['Any secondary index can be covering for a given query.', 'It only needs the columns of that particular query.', 'MySQL does not create indexes per query.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Index', meaning: 'A sorted data structure (B+tree in InnoDB) that points to rows, used to avoid full table scans.' },
    { term: 'Clustered index', meaning: 'The InnoDB primary key index; its leaves hold the full rows.' },
    { term: 'Secondary index', meaning: 'Any other index; leaves hold indexed values + the primary key.' },
    { term: 'Composite index', meaning: 'An index on several columns, sorted by the first, then the next, and so on.' },
    { term: 'Leftmost-prefix rule', meaning: 'A composite index can be used only for conditions that include its leading column(s).' },
    { term: 'Covering index', meaning: 'An index containing all columns a query needs, so table rows are not read.' },
    { term: 'Selectivity', meaning: 'How few rows a value matches; high selectivity (email) suits indexes, low (gender) does not.' },
    { term: 'EXPLAIN', meaning: 'MySQL command that shows the execution plan: type, key, rows, Extra.' },
  ],
  importantNotes: [
    'Indexes speed up reads and slow down writes; index what you filter, join and sort on.',
    'In InnoDB the PK is the clustered index; keep it short (INT/BIGINT).',
    'Composite index order matters: equality columns first, range column last.',
    'Functions on columns, LIKE \'%x\' and implicit type conversion prevent index seeks.',
    'InnoDB automatically indexes foreign key columns; still design indexes for the queries JPA generates.',
    'This course\'s checker runs on H2, so no MySQL EXPLAIN output was executed here; run EXPLAIN on your own MySQL with realistic data.',
  ],
  quickRevision: [
    'Index = sorted shortcut (book index). B+tree, 3 to 4 levels deep.',
    'Clustered (PK, holds rows) vs secondary (value + PK, then lookup).',
    'CREATE INDEX / CREATE UNIQUE INDEX / composite (a, b) with leftmost-prefix rule.',
    'Not used: YEAR(col), LIKE \'%x\', string vs number, low selectivity.',
    'Covering index → EXPLAIN Extra "Using index".',
    'EXPLAIN: look at type (ALL is bad), key (NULL is bad), rows.',
    'JPA: @Table(indexes = @Index(columnList = "customer_id")); production: Flyway migration.',
  ],
}
