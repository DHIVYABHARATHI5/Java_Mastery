import type { Lesson } from '../types'

export const tablesAndRelationships: Lesson = {
  slug: 'm10-tables-and-relationships',
  readMinutes: 22,
  kidExplanation:
    'In school, the class teacher has one list of classes and one list of students. Instead of writing "Class 5B, Room 12, teacher Mrs. Rao" next to every student, each student just writes "5B". That small label connects the student to the class. One class has many students. Clubs are different: one student can join many clubs and one club has many students, so the teacher keeps a third sheet that only says "Asha → Chess, Asha → Dance, Ravi → Chess". Linking lists with small labels like this is what relationships between tables are.',
  simplerExplanation:
    'Tables are separate lists that point to each other. One mother can have many children, but each child has one mother: that is one-to-many, and each child row stores the mother\'s id. Every person has one passport and every passport belongs to one person: that is one-to-one. Students and subjects: a student takes many subjects and a subject has many students, so you need a middle "enrollment" list: that is many-to-many. Another example: a WhatsApp group list. The group table and the user table are linked by a membership table, because a user is in many groups and a group has many users.',
  definition:
    'A relationship describes how rows in one table are connected to rows in another, using a foreign key column that stores the primary key of the related row. One-to-many (1:N): the foreign key lives on the "many" side. One-to-one (1:1): a foreign key that is also UNIQUE (or is the primary key). Many-to-many (M:N): a separate junction (bridge/link) table holding two foreign keys. Tables themselves are created and changed with DDL: CREATE TABLE, ALTER TABLE, DROP TABLE and TRUNCATE TABLE.',
  why: [
    'Real data is connected: customers place orders, orders contain products, employees belong to departments. Relationships model that without copying data.',
    'Storing the department name once and referring to it by id means a rename touches one row, not thousands.',
    'Foreign keys let the database refuse broken links, such as an employee in department 99 that does not exist.',
    'JPA annotations @OneToOne, @OneToMany/@ManyToOne and @ManyToMany are a direct mirror of these table designs, so you must understand the tables to use them well.',
    'Interviewers often ask "how would you design tables for students and courses?"; the expected answer is a junction table.',
    'Schema changes in real projects are done with ALTER TABLE inside Flyway or Liquibase migrations, so you will write DDL regularly.',
  ],
  realWorld: {
    title: 'A company HR system',
    text: 'The department table lists IT, HR and Finance. Each employee row carries a dept_id (one department, many employees). Each employee has exactly one confidential profile with a PAN number, kept in a separate employee_profile table (one-to-one). Employees work on several projects and every project has several employees, so an employee_project table records each assignment (many-to-many).',
  },
  internal: [
    'CREATE TABLE defines columns, types and constraints. ALTER TABLE changes an existing table: ADD COLUMN, DROP COLUMN, MODIFY COLUMN (MySQL), RENAME COLUMN, ADD CONSTRAINT. DROP TABLE removes the table and its data completely. TRUNCATE TABLE removes all rows but keeps the structure.',
    'One-to-many: the child table (employee) has a column dept_id that references department(id). Many employees may share the same dept_id. The parent table has no extra column.',
    'One-to-one: either the child\'s primary key is also the foreign key (shared primary key, as in employee_profile.employee_id), or the child has a separate FK column marked UNIQUE so no value can appear twice.',
    'Many-to-many: relational tables cannot store a list in one cell, so a junction table (employee_project) holds pairs (employee_id, project_id). Its primary key is usually the composite of both columns, which also prevents duplicate assignments. Extra facts about the link (role, hours, assigned_on) belong in the junction table.',
    'Reading across tables uses JOIN: start from one table and follow the foreign key to the other (ON e.dept_id = d.id). An M:N query joins three tables. The Joins lesson covers INNER, LEFT, RIGHT and self joins in depth.',
    'DELETE FROM t (DML) removes rows one by one, can have a WHERE, fires triggers, can be rolled back and does not reset AUTO_INCREMENT. TRUNCATE TABLE t (DDL) drops and recreates the table storage, so it is fast, has no WHERE, commits implicitly, resets AUTO_INCREMENT and fails in MySQL if another table\'s foreign key references it. DROP TABLE t removes structure and data.',
    'In JPA the side that owns the foreign key column is the owning side: @ManyToOne with @JoinColumn(name = "dept_id") on Employee, and @OneToMany(mappedBy = "department") on Department. @ManyToMany uses @JoinTable(name = "employee_project", joinColumns = ..., inverseJoinColumns = ...).',
  ],
  syntax: {
    language: 'sql',
    code: `-- create
CREATE TABLE employee (
  id      INT PRIMARY KEY AUTO_INCREMENT,
  name    VARCHAR(40) NOT NULL,
  dept_id INT,
  CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES department(id)
);

-- alter (MySQL)
ALTER TABLE employee ADD COLUMN email VARCHAR(80);
ALTER TABLE employee MODIFY COLUMN name VARCHAR(60) NOT NULL;
ALTER TABLE employee RENAME COLUMN email TO work_email;
ALTER TABLE employee DROP COLUMN work_email;
ALTER TABLE employee ADD CONSTRAINT uq_emp_name UNIQUE (name);

-- one-to-one with a separate UNIQUE foreign key
CREATE TABLE passport (
  id        INT PRIMARY KEY AUTO_INCREMENT,
  person_id INT NOT NULL UNIQUE,
  FOREIGN KEY (person_id) REFERENCES person(id)
);

-- remove data / structure
DELETE FROM employee WHERE dept_id = 3;  -- some rows, can roll back
TRUNCATE TABLE audit_log;                 -- all rows, resets AUTO_INCREMENT
DROP TABLE IF EXISTS temp_import;         -- table gone`,
    note: 'MySQL 8 syntax. MODIFY COLUMN is MySQL-specific (PostgreSQL uses ALTER COLUMN ... TYPE). Naming constraints (fk_emp_dept) makes error messages and later ALTERs easier.',
  },
  example: {
    title: 'All three relationship types in an HR schema',
    language: 'sql',
    code: `-- One-to-many: one department has many employees
CREATE TABLE department (id INT PRIMARY KEY, name VARCHAR(30) NOT NULL);
CREATE TABLE employee (
  id      INT PRIMARY KEY,
  name    VARCHAR(40) NOT NULL,
  dept_id INT,
  FOREIGN KEY (dept_id) REFERENCES department(id)
);
-- One-to-one: the FK is also the PK, so one profile per employee
CREATE TABLE employee_profile (
  employee_id INT PRIMARY KEY,
  pan_number  CHAR(10) UNIQUE,
  FOREIGN KEY (employee_id) REFERENCES employee(id)
);
-- Many-to-many: a junction table with two FKs
CREATE TABLE project (id INT PRIMARY KEY, title VARCHAR(40) NOT NULL);
CREATE TABLE employee_project (
  employee_id INT,
  project_id  INT,
  PRIMARY KEY (employee_id, project_id),
  FOREIGN KEY (employee_id) REFERENCES employee(id),
  FOREIGN KEY (project_id)  REFERENCES project(id)
);
ALTER TABLE employee ADD COLUMN email VARCHAR(80);

-- @quiet
INSERT INTO department VALUES (1, 'IT'), (2, 'HR'), (3, 'Finance');
-- @quiet
INSERT INTO employee VALUES (1, 'Asha', 1, 'asha@corp.in'), (2, 'Ravi', 1, NULL), (3, 'Meera', 2, NULL);
-- @quiet
INSERT INTO employee_profile VALUES (1, 'ABCDE1234F'), (3, 'PQRST6789K');
-- @quiet
INSERT INTO project VALUES (10, 'Payroll'), (20, 'Mobile App');
INSERT INTO employee_project VALUES (1, 10), (1, 20), (2, 20), (3, 10);

-- @echo -- 1:N  employees per department
SELECT d.name AS dept, COUNT(e.id) AS employees
FROM department d LEFT JOIN employee e ON e.dept_id = d.id
GROUP BY d.id, d.name ORDER BY d.id;

-- @echo -- M:N  who works on which project
SELECT e.name, p.title
FROM employee e
JOIN employee_project ep ON ep.employee_id = e.id
JOIN project p ON p.id = ep.project_id
ORDER BY e.id, p.id;`,
    output: `Query OK, 4 rows affected

-- 1:N  employees per department
+---------+-----------+
| dept    | employees |
+---------+-----------+
| IT      |         2 |
| HR      |         1 |
| Finance |         0 |
+---------+-----------+
3 rows in set

-- M:N  who works on which project
+-------+------------+
| name  | title      |
+-------+------------+
| Asha  | Payroll    |
| Asha  | Mobile App |
| Ravi  | Mobile App |
| Meera | Payroll    |
+-------+------------+
4 rows in set`,
    lineByLine: [
      { lines: '2', text: 'The parent table of the 1:N relationship. It knows nothing about employees.' },
      { lines: '3-8', text: 'The child table. dept_id is the foreign key: it must hold an id that exists in department (or NULL). Many employees can share one dept_id, which is what makes it one-to-many.' },
      { lines: '10-14', text: 'employee_profile uses the shared primary key pattern: employee_id is both the PK (so it cannot repeat) and the FK (so it must be a real employee). Result: at most one profile per employee. pan_number is UNIQUE so no two people share a PAN.' },
      { lines: '16', text: 'project is an independent parent table.' },
      { lines: '17-23', text: 'The junction table for M:N. Each row is one assignment. The composite primary key (employee_id, project_id) stops the same employee being added to the same project twice. Each column is also a foreign key.' },
      { lines: '24', text: 'ALTER TABLE adds a new nullable column to an existing table. Existing rows (none yet) would get NULL.' },
      { lines: '26-33', text: '"-- @quiet" lines tell this course\'s runner not to print the "Query OK" line for the next statement, keeping the output short. They are ordinary comments to MySQL. The employee INSERT now needs four values because of the new email column.' },
      { lines: '34', text: 'Four assignments: Asha is on two projects, Payroll has two people. This is the only INSERT whose "Query OK, 4 rows affected" is printed.' },
      { lines: '37-39', text: 'Follow the 1:N link from parent to children. LEFT JOIN keeps Finance even though it has no employees, and COUNT(e.id) counts 0 for it (COUNT ignores the NULL from the missing match).' },
      { lines: '42-46', text: 'An M:N query always goes through the junction table: employee → employee_project → project. ORDER BY makes the result order predictable.' },
    ],
  },
  execution: [
    'The five CREATE TABLE statements run in parent-first order: a table can only reference a table that already exists.',
    'ALTER TABLE adds the email column to employee; DDL prints nothing.',
    'Parent rows are inserted before child rows. Each child INSERT is checked: dept_id 1 and 2 exist, employee 1 and 3 exist, projects 10 and 20 exist, so every foreign key check passes.',
    'Q1: the database reads department, finds matching employees through dept_id, groups by department and counts: IT 2, HR 1, Finance 0.',
    'Q2: for each employee it looks up their rows in employee_project, then looks up each project title, producing one output row per assignment (4 rows).',
  ],
  diagram: {
    title: 'ER-style view of the HR schema',
    ascii: `                     1 : N
 ┌──────────────┐            ┌──────────────────┐   1 : 1   ┌────────────────────┐
 │ department   │            │ employee         │           │ employee_profile   │
 │──────────────│            │──────────────────│           │────────────────────│
 │ PK id        │◀───────────│ FK dept_id       │◀──────────│ PK,FK employee_id  │
 │    name      │  many emps │ PK id            │  exactly  │       pan_number   │
 └──────────────┘  → 1 dept  │    name, email   │  one      └────────────────────┘
                             └──────────────────┘
                                      ▲
                                      │ 1 : N
                         ┌────────────┴─────────────┐      N : 1   ┌──────────────┐
                         │ employee_project (join)  │─────────────▶│ project      │
                         │ PK,FK employee_id        │              │ PK id        │
                         │ PK,FK project_id         │              │    title     │
                         └──────────────────────────┘              └──────────────┘
          M : N between employee and project = two 1 : N links through the junction table

 Remove data:  DELETE (rows, WHERE ok, rollback ok) < TRUNCATE (all rows, reset ids) < DROP (table gone)`,
  },
  mistakes: [
    { mistake: 'Storing a comma-separated list of project ids in an employee column.', fix: 'Use a junction table with one row per (employee, project) pair. Lists in a cell cannot be joined, indexed or constrained.' },
    { mistake: 'Putting the foreign key on the "one" side (a department.employee_id column).', fix: 'In 1:N the foreign key always goes on the "many" side: employee.dept_id.' },
    { mistake: 'Making a 1:1 table with a plain foreign key and no UNIQUE.', fix: 'Without UNIQUE (or making it the PK) the database allows two profiles for one employee, which is 1:N.' },
    { mistake: 'Running TRUNCATE when you meant to delete a few rows, expecting to roll back.', fix: 'TRUNCATE has no WHERE and commits implicitly in MySQL. Use DELETE ... WHERE inside a transaction.' },
    { mistake: 'Creating the child table before the parent, or dropping the parent first.', fix: 'Create parents first and drop children first, or the foreign key definition / drop fails.' },
    { mistake: 'Using @ManyToMany for a link that needs extra columns (role, hours).', fix: 'Model the junction as its own entity (EmployeeProject) with two @ManyToOne fields.' },
  ],
  realTimeUsage: [
    'JPA: @ManyToOne @JoinColumn(name = "dept_id") private Department department; on Employee, and @OneToMany(mappedBy = "department") private List<Employee> employees; on Department. The table design is exactly the 1:N one above (see the Module 2 association lesson for the Java side).',
    '@OneToOne @MapsId on EmployeeProfile produces the shared primary key pattern; @OneToOne @JoinColumn(unique = true) produces the separate UNIQUE FK pattern.',
    '@ManyToMany @JoinTable(name = "employee_project", joinColumns = @JoinColumn(name = "employee_id"), inverseJoinColumns = @JoinColumn(name = "project_id")) maps the junction table without a Java class for it.',
    'Lazy @OneToMany collections cause the N+1 query problem when you loop over departments and touch each department.getEmployees(); fixes are JOIN FETCH in @Query or @EntityGraph.',
    'Production schema changes (ALTER TABLE employee ADD COLUMN email ...) go into versioned Flyway or Liquibase migration files so every environment gets the same structure.',
    'Spring Boot tests often TRUNCATE or delete tables between tests; with foreign keys present, MySQL refuses TRUNCATE on a referenced parent table, so teams delete children first or use @Transactional test rollback.',
  ],
  interview: [
    {
      q: 'How do you design tables for students and courses where a student can take many courses?',
      a: 'It is many-to-many, so I create student(id, name), course(id, title) and a junction table enrollment(student_id, course_id, enrolled_on, grade). student_id and course_id are foreign keys, and together they form the composite primary key so a student cannot enrol in the same course twice. Extra facts about the enrolment (date, grade) live in the junction table.',
      followUps: ['How would you list all courses of one student?', 'How would you map this in JPA if you need the grade column?'],
    },
    {
      q: 'What are the differences between DELETE, TRUNCATE and DROP?',
      a: 'DELETE is DML: removes chosen rows with WHERE, fires triggers, can be rolled back, keeps the AUTO_INCREMENT counter. TRUNCATE is DDL: removes all rows quickly by recreating the table, no WHERE, commits implicitly in MySQL, resets AUTO_INCREMENT and is refused if the table is referenced by a foreign key. DROP is DDL: removes the table definition and all its data, indexes and triggers.',
      followUps: ['Which is fastest for a 10-million-row table?', 'Can TRUNCATE be rolled back in MySQL?'],
    },
    {
      q: 'Where does the foreign key go in a one-to-one relationship?',
      a: 'In the dependent table. Either the dependent table\'s primary key is also the foreign key (shared primary key, e.g. employee_profile.employee_id), or it has its own id plus a foreign key column with a UNIQUE constraint. Without uniqueness the design is really one-to-many.',
      followUps: ['When would you merge a 1:1 table into its parent instead?', 'What does @MapsId do?'],
    },
    {
      q: 'In JPA, what is the owning side of a relationship and why does it matter?',
      a: 'The owning side is the entity whose table holds the foreign key column; for @ManyToOne/@OneToMany it is the @ManyToOne side (Employee). Hibernate writes the FK column only from the owning side. The other side uses mappedBy and is ignored for updates, so adding an employee only to department.getEmployees() without setting employee.setDepartment(...) does not save the link.',
      followUps: ['What is the owning side of a @ManyToMany?', 'Why is a unidirectional @OneToMany without @JoinColumn inefficient?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In a one-to-many relationship between department and employee, where does the foreign key column go?',
      options: ['In department', 'In employee', 'In a separate junction table', 'In both tables'], answer: 1,
      explanation: 'The foreign key goes on the "many" side: each employee row stores its dept_id.',
      whyWrong: ['A department row cannot hold many employee ids in one column.', '', 'Junction tables are for many-to-many.', 'One foreign key is enough.'],
    },
    {
      difficulty: 'BASIC', question: 'How is a many-to-many relationship stored in a relational database?',
      options: ['A column holding a comma-separated list of ids', 'A foreign key in each table pointing to the other', 'One big table with all columns of both', 'A junction table holding two foreign keys'], answer: 3,
      explanation: 'A junction (bridge) table stores one row for every pair, e.g. employee_project(employee_id, project_id).',
      whyWrong: ['Lists in a cell break 1NF and cannot be joined or constrained.', 'Each FK column can hold only one id, so that is still one-to-many in each direction.', 'That duplicates data massively.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which command removes a table\'s structure and all its data?',
      options: ['DROP TABLE', 'TRUNCATE TABLE', 'DELETE FROM', 'ALTER TABLE ... DROP COLUMN'], answer: 0,
      explanation: 'DROP TABLE removes the table definition, rows, indexes and triggers.',
      whyWrong: ['', 'TRUNCATE removes all rows but keeps the empty table.', 'DELETE removes rows and keeps the table.', 'That removes only one column.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return? (MySQL InnoDB behaves the same way.)',
      code: `CREATE TABLE log_a (id INT PRIMARY KEY AUTO_INCREMENT, msg VARCHAR(20));
CREATE TABLE log_b (id INT PRIMARY KEY AUTO_INCREMENT, msg VARCHAR(20));
INSERT INTO log_a (msg) VALUES ('x'), ('y'), ('z');
INSERT INTO log_b (msg) VALUES ('x'), ('y'), ('z');
DELETE FROM log_a;
TRUNCATE TABLE log_b;
INSERT INTO log_a (msg) VALUES ('new');
INSERT INTO log_b (msg) VALUES ('new');
SELECT (SELECT id FROM log_a) AS after_delete, (SELECT id FROM log_b) AS after_truncate;`,
      options: ['1 and 1', '4 and 4', '4 and 1', '1 and 4'], answer: 2,
      explanation: 'DELETE removes rows but keeps the AUTO_INCREMENT counter, so the next id is 4. TRUNCATE resets the counter, so the next id is 1.',
      whyWrong: ['DELETE does not reset the counter.', 'TRUNCATE does reset it.', '', 'The behaviours are swapped.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this query return?',
      code: `CREATE TABLE student (id INT PRIMARY KEY, name VARCHAR(30));
CREATE TABLE course (id INT PRIMARY KEY, title VARCHAR(30));
CREATE TABLE enrollment (
  student_id INT, course_id INT,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO student VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO course VALUES (10, 'Java'), (20, 'SQL');
INSERT INTO enrollment VALUES (1, 10), (1, 20), (3, 20);
SELECT s.name, COUNT(en.course_id) AS courses
FROM student s LEFT JOIN enrollment en ON en.student_id = s.id
GROUP BY s.id, s.name ORDER BY s.id;`,
      options: ['Asha 2, Ravi 0, Meera 1', 'Asha 2, Meera 1', 'Asha 2, Ravi 1, Meera 1', 'Asha 1, Ravi 0, Meera 1'], answer: 0,
      explanation: 'LEFT JOIN keeps Ravi even with no enrollment rows; COUNT(en.course_id) ignores the NULL and gives 0. Asha has two rows, Meera one.',
      whyWrong: ['', 'An INNER JOIN would drop Ravi, but this is a LEFT JOIN.', 'COUNT(column) does not count the NULL produced for Ravi.', 'Asha is enrolled in two courses.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which design correctly enforces "each employee has at most one profile"?',
      options: ['profile(id PK, employee_id INT)', 'employee(profile_ids VARCHAR(100))', 'profile(id PK, employee_id INT, FOREIGN KEY (employee_id) REFERENCES employee(id))', 'profile(employee_id PK, FOREIGN KEY (employee_id) REFERENCES employee(id))'], answer: 3,
      explanation: 'Making employee_id the primary key (shared PK) means it cannot repeat, and the foreign key means it must be a real employee. A separate id with employee_id UNIQUE would also work.',
      whyWrong: ['No foreign key and no uniqueness: duplicates and orphans are allowed.', 'A list in a column breaks 1NF.', 'Without UNIQUE, two profiles can point to the same employee (1:N).', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which employees does this query return?',
      code: `CREATE TABLE employee (id INT PRIMARY KEY, name VARCHAR(30));
CREATE TABLE employee_profile (employee_id INT PRIMARY KEY, pan CHAR(10),
  FOREIGN KEY (employee_id) REFERENCES employee(id));
INSERT INTO employee VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO employee_profile VALUES (1, 'ABCDE1234F'), (3, 'PQRST6789K');
SELECT e.name FROM employee e
LEFT JOIN employee_profile p ON p.employee_id = e.id
WHERE p.employee_id IS NULL;`,
      options: ['Asha and Meera', 'Ravi', 'Empty set', 'Asha, Ravi and Meera'], answer: 1,
      explanation: 'LEFT JOIN + IS NULL finds parent rows with no matching child. Only Ravi has no profile.',
      whyWrong: ['Those two have profiles, so p.employee_id is not NULL for them.', '', 'Ravi has no profile, so he is returned.', 'The WHERE filter removes employees who have a profile.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In MySQL, employee.dept_id references department(id). What happens with TRUNCATE TABLE department?',
      options: ['All departments are deleted and employees get dept_id = NULL', 'All departments and all employees are deleted', 'MySQL refuses the TRUNCATE because the table is referenced by a foreign key', 'It works and can be rolled back'], answer: 2,
      explanation: 'InnoDB does not allow TRUNCATE on a table that another table\'s foreign key references (MySQL error 1701, "Cannot truncate a table referenced in a foreign key constraint"). You must delete child rows or drop the constraint first.',
      whyWrong: ['TRUNCATE does not apply ON DELETE actions.', 'TRUNCATE never cascades to other tables.', '', 'Even when allowed, TRUNCATE commits implicitly in MySQL.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which JPA mapping matches the employee.dept_id foreign key column?',
      options: ['@ManyToOne @JoinColumn(name = "dept_id") on Employee.department', '@OneToOne on Department.employees', '@ManyToMany on Employee.department', '@OneToMany @JoinColumn on Employee.department'], answer: 0,
      explanation: 'Many employees point to one department, and the FK column is in the employee table, so Employee owns a @ManyToOne with @JoinColumn(name = "dept_id"). Department can have @OneToMany(mappedBy = "department").',
      whyWrong: ['', 'A department has many employees, not one.', 'There is no junction table here.', '@OneToMany is for the collection side, not a single department field.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Employees and projects need an extra column "role" on each assignment. What is the best JPA design?',
      options: ['@ManyToMany with @JoinTable and a role field on Employee', 'Store role as a comma-separated list on Project', 'A single @OneToMany from Employee to Project', 'An EmployeeProject entity for the junction table with two @ManyToOne fields and a role field'], answer: 3,
      explanation: '@ManyToMany cannot hold extra columns on the link. Promote the junction table to an entity (often with an @EmbeddedId composite key).',
      whyWrong: ['A role on Employee would be one value per employee, not per assignment.', 'That breaks 1NF and cannot be queried properly.', 'That changes the relationship to 1:N, which is wrong.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Foreign key', meaning: 'A column whose value must match a primary (or unique) key in another table, linking the rows.' },
    { term: 'One-to-many (1:N)', meaning: 'One parent row, many child rows; FK on the child (many) side.' },
    { term: 'One-to-one (1:1)', meaning: 'At most one row on each side; FK that is UNIQUE or is also the PK.' },
    { term: 'Many-to-many (M:N)', meaning: 'Many rows on both sides; stored through a junction table with two FKs.' },
    { term: 'Junction table', meaning: 'Bridge table (employee_project) holding pairs of foreign keys, usually with a composite PK.' },
    { term: 'ALTER TABLE', meaning: 'DDL that adds, changes or removes columns and constraints of an existing table.' },
  ],
  importantNotes: [
    'FK goes on the many side. M:N always needs a junction table.',
    'Create parent tables before children; drop children before parents.',
    'TRUNCATE in MySQL: DDL, implicit commit, resets AUTO_INCREMENT, refused on tables referenced by a foreign key.',
    'DELETE without WHERE removes every row; always double-check the WHERE clause.',
    'In JPA the side with the FK column (@ManyToOne / @JoinColumn) is the owning side; mappedBy marks the inverse side.',
  ],
  quickRevision: [
    'CREATE / ALTER / DROP / TRUNCATE = DDL; DELETE = DML.',
    '1:N → employee.dept_id → department.id.',
    '1:1 → FK + UNIQUE, or FK as PK.',
    'M:N → employee_project(employee_id, project_id) with composite PK.',
    'Query across tables with JOIN on the FK; see the Joins lesson.',
    'JPA: @ManyToOne/@OneToMany, @OneToOne (@MapsId), @ManyToMany (@JoinTable).',
  ],
}
