import type { Lesson } from '../types'

export const storedProcedures: Lesson = {
  slug: 'm10-stored-procedures',
  readMinutes: 22,
  kidExplanation:
    'At home, instead of telling your little brother every single step ("take the bread, put butter, put jam, close it, cut it in half"), you teach him once and give the whole thing a name: "make a jam sandwich". Next time you just say "make a jam sandwich" and he does all the steps. A stored procedure is a named list of SQL steps that is saved inside the database. Your Java program just says "CALL raise_salary" and the database does all the steps itself.',
  simplerExplanation:
    'A stored procedure is a small program that lives inside the database and has a name. You can give it inputs and get answers back. Think of a speed-dial button on a phone: you save the full number once, then press one button. Another example: a coffee machine button labelled "Cappuccino". Behind it are several steps (grind, heat milk, froth, pour), but you only press one button and choose the size (an input).',
  definition:
    'A stored procedure is a named block of SQL and procedural statements (variables, IF, loops, error handling) that is compiled and stored in the database and run with CALL. It can take IN parameters (inputs), OUT parameters (outputs) and INOUT parameters (both), and it can return result sets. A stored function is similar but returns a single value with RETURN and can be used inside a SQL expression (SELECT fn(x)). A trigger is a block that runs automatically BEFORE or AFTER an INSERT, UPDATE or DELETE on a table.',
  why: [
    'Many existing enterprise systems (banks, insurance, telecom) keep important logic in stored procedures, and Java developers are expected to call them.',
    'Several statements run inside the database in one round trip, which helps for heavy batch jobs that touch many rows (month-end interest, data clean-up).',
    'A DBA can grant EXECUTE on a procedure without granting direct UPDATE on the table, which some organisations use for security.',
    'Knowing the MySQL syntax (DELIMITER, IN/OUT/INOUT, CALL with @variables) is a common interview topic, along with "procedure vs function".',
    'Understanding the downsides (hard to test, version and debug; ties you to one database) helps you argue for keeping business logic in Java services, which most Spring Boot teams do.',
  ],
  realWorld: {
    title: 'Annual appraisal in an HR system',
    text: 'Every April, HR gives a percentage raise to a whole department. A legacy system has a procedure raise_dept_salary(dept, percent, OUT updated) that validates the percentage, updates all salaries in one statement and reports how many employees were changed. The Java admin screen simply calls it with a CallableStatement (or Spring Data JPA @Procedure) and shows "2 employees updated".',
  },
  internal: [
    'DELIMITER: the mysql command-line client normally sends a statement when it sees ";". A procedure body contains many ";" so you temporarily change the client delimiter (DELIMITER $$), write the whole CREATE PROCEDURE ... END $$, then switch back (DELIMITER ;). DELIMITER is a client command, not SQL: JDBC, Flyway and most GUI tools do not need it (Flyway sends each statement as a whole).',
    'Parameters: IN (default) is read-only input; OUT starts as NULL inside the procedure and its final value is copied back to the caller\'s variable; INOUT passes a value in and copies the changed value back. The caller must pass a variable (such as @updated) for OUT and INOUT parameters.',
    'Variables: @name are user-defined session variables (live until the connection closes, no declaration needed). DECLARE v_name TYPE [DEFAULT x] creates a local variable that exists only inside BEGIN ... END; DECLARE statements must come first in the block.',
    'Control flow: IF ... THEN ... ELSEIF ... ELSE ... END IF; CASE ... END CASE; loops WHILE cond DO ... END WHILE, REPEAT ... UNTIL cond END REPEAT, and label: LOOP ... LEAVE label; ... END LOOP. Error handling: DECLARE ... HANDLER FOR SQLEXCEPTION, and SIGNAL SQLSTATE \'45000\' to raise your own error.',
    'A SELECT inside a procedure that is not assigned to variables becomes a result set returned to the caller. A procedure can return several result sets.',
    'Functions vs procedures: a function must RETURN exactly one value, is called inside SQL (SELECT tax(salary) FROM employee), has only IN parameters and cannot return result sets. A procedure is called with CALL, may have IN/OUT/INOUT parameters, can return zero or more result sets and may commit or roll back transactions. With binary logging on (the default in MySQL 8), CREATE FUNCTION needs a characteristic such as DETERMINISTIC, NO SQL or READS SQL DATA (or the server setting log_bin_trust_function_creators).',
    'MySQL stores routines in the data dictionary (see information_schema.ROUTINES, SHOW CREATE PROCEDURE name). There is no ALTER to change a MySQL procedure\'s body: you DROP PROCEDURE IF EXISTS and CREATE it again. Running a procedure needs the EXECUTE privilege.',
    'Triggers (CREATE TRIGGER ... BEFORE|AFTER INSERT|UPDATE|DELETE ON table FOR EACH ROW) can read OLD.col and NEW.col. They are common for audit tables but are invisible to someone reading the Java code, so use them sparingly.',
  ],
  syntax: {
    language: 'sql',
    code: `-- MySQL 8 syntax (reference only)
DELIMITER $$
CREATE PROCEDURE get_dept_summary(IN p_dept VARCHAR(20),
                                  OUT p_count INT, OUT p_total DECIMAL(12,2))
BEGIN
  SELECT COUNT(*), SUM(salary) INTO p_count, p_total
  FROM employee WHERE dept = p_dept;
END $$

-- stored function: returns one value, usable inside SELECT
CREATE FUNCTION annual_ctc(p_monthly DECIMAL(10,2))
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
  RETURN p_monthly * 12;
END $$

-- trigger: runs automatically after every salary update
CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON employee
FOR EACH ROW
BEGIN
  IF NEW.salary <> OLD.salary THEN
    INSERT INTO salary_audit (employee_id, old_salary, new_salary, changed_at)
    VALUES (OLD.id, OLD.salary, NEW.salary, NOW());
  END IF;
END $$
DELIMITER ;

CALL get_dept_summary('IT', @cnt, @total);
SELECT @cnt, @total;
SELECT name, annual_ctc(salary) FROM employee;

SHOW CREATE PROCEDURE get_dept_summary;
DROP PROCEDURE IF EXISTS get_dept_summary;

-- other loop forms
-- REPEAT SET i = i + 1; UNTIL i >= 10 END REPEAT;
-- my_loop: LOOP  IF i >= 10 THEN LEAVE my_loop; END IF;  SET i = i + 1;  END LOOP my_loop;`,
    note: 'MySQL-specific syntax shown for reference; this course\'s H2-based checker cannot run MySQL procedures. DELIMITER is only needed in the mysql command-line client and scripts run through it.',
  },
  example: {
    title: 'IN, OUT and INOUT parameters, IF, a WHILE loop and CALL with session variables (MySQL)',
    language: 'sql',
    code: `CREATE TABLE employee (
  id     INT PRIMARY KEY AUTO_INCREMENT,
  name   VARCHAR(40)   NOT NULL,
  dept   VARCHAR(20)   NOT NULL,
  salary DECIMAL(10,2) NOT NULL
);
INSERT INTO employee (name, dept, salary) VALUES
  ('Asha', 'IT', 60000.00), ('Ravi', 'IT', 52000.00), ('Meera', 'HR', 45000.00);

DELIMITER $$
CREATE PROCEDURE raise_dept_salary(
  IN  p_dept    VARCHAR(20),
  IN  p_percent DECIMAL(5,2),
  OUT p_updated INT
)
BEGIN
  IF p_percent <= 0 OR p_percent > 20 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Raise must be between 0 and 20 percent';
  END IF;
  UPDATE employee
     SET salary = ROUND(salary * (1 + p_percent / 100), 2)
   WHERE dept = p_dept;
  SET p_updated = ROW_COUNT();
END $$

CREATE PROCEDURE double_until(INOUT p_value INT, IN p_limit INT)
BEGIN
  DECLARE v_steps INT DEFAULT 0;
  WHILE p_value * 2 <= p_limit DO
    SET p_value = p_value * 2;
    SET v_steps = v_steps + 1;
  END WHILE;
  SELECT v_steps AS steps;
END $$
DELIMITER ;

CALL raise_dept_salary('IT', 10, @updated);
SELECT @updated AS rows_updated;
SELECT name, dept, salary FROM employee ORDER BY id;

SET @n = 3;
CALL double_until(@n, 50);
SELECT @n AS result;`,
    output: `+--------------+
| rows_updated |
+--------------+
|            2 |
+--------------+
1 row in set

+-------+------+----------+
| name  | dept | salary   |
+-------+------+----------+
| Asha  | IT   | 66000.00 |
| Ravi  | IT   | 57200.00 |
| Meera | HR   | 45000.00 |
+-------+------+----------+
3 rows in set

+-------+
| steps |
+-------+
|     4 |
+-------+
1 row in set

+--------+
| result |
+--------+
|     48 |
+--------+
1 row in set`,
    lineByLine: [
      { lines: '1-8', text: 'This example is MySQL-specific and was not executed by this course\'s checker (it runs on H2, which cannot run MySQL procedures). The output shows only the result sets, as MySQL would print them; the "Query OK ..." lines MySQL also prints for the other statements, and the timings, are left out. Lines 1-8 set up a small employee table.' },
      { lines: '10', text: 'Switch the mysql client\'s statement delimiter to $$ so the semicolons inside the body do not end the CREATE PROCEDURE early.' },
      { lines: '11-15', text: 'Procedure header with three parameters: two IN (department and percentage) and one OUT (how many rows were updated). IN is the default, but writing it makes the intent clear. The p_ prefix avoids clashing with column names.' },
      { lines: '16-19', text: 'BEGIN starts the body. IF validates the input; SIGNAL SQLSTATE \'45000\' raises a user-defined error that reaches Java as a SQLException, and the procedure stops.' },
      { lines: '20-22', text: 'One set-based UPDATE changes every employee of the department. ROUND(..., 2) keeps two decimals for money.' },
      { lines: '23', text: 'ROW_COUNT() returns the number of rows the previous statement changed (2). Assigning it to the OUT parameter sends it back to the caller.' },
      { lines: '24', text: 'END $$ ends the procedure; $$ is the temporary delimiter, so the client now sends the whole CREATE PROCEDURE to the server.' },
      { lines: '26', text: 'A second procedure with an INOUT parameter (value in, changed value out) and an IN limit.' },
      { lines: '28', text: 'DECLARE creates a local variable that exists only inside this BEGIN ... END. DECLAREs must come before other statements.' },
      { lines: '29-32', text: 'A WHILE loop: 3 → 6 → 12 → 24 → 48. The next step (96) would pass 50, so the loop stops after 4 steps.' },
      { lines: '33', text: 'A bare SELECT inside a procedure becomes a result set returned by CALL. That is the "steps" table in the output.' },
      { lines: '35', text: 'Restore the normal ; delimiter. Note the space: DELIMITER ; (the client reads everything after the keyword).' },
      { lines: '37', text: 'CALL runs the procedure. @updated is a session variable that receives the OUT value. It prints no result set.' },
      { lines: '38-39', text: 'Read the OUT value (2) and check the data: Asha 60000 → 66000.00, Ravi 52000 → 57200.00; Meera in HR is unchanged.' },
      { lines: '41-43', text: 'For INOUT, put the starting value into a session variable first, pass it to CALL, then read it back: 48. CALL also returns the steps result set (4).' },
    ],
  },
  execution: [
    'The table is created and three employees are inserted.',
    'DELIMITER $$ changes only the client. The two CREATE PROCEDURE statements are sent to the server, which checks the syntax and stores them in the data dictionary. Nothing in the body runs yet.',
    'CALL raise_dept_salary(\'IT\', 10, @updated): p_dept = \'IT\', p_percent = 10.00, p_updated starts as NULL. The IF check passes (10 is between 0 and 20).',
    'The UPDATE raises both IT salaries by 10%. ROW_COUNT() returns 2, stored in p_updated. When the procedure ends, MySQL copies p_updated into @updated.',
    'SELECT @updated prints 2; the next SELECT shows the new salaries.',
    'SET @n = 3, then CALL double_until(@n, 50): p_value starts at 3. The loop doubles it four times to 48 and counts v_steps = 4. SELECT v_steps returns the "steps" result set. On exit, p_value (48) is copied back into @n.',
    'SELECT @n prints 48.',
  ],
  diagram: {
    title: 'How CALL passes parameters',
    ascii: `   Java / mysql client (session)                      MySQL server
 ┌──────────────────────────────┐   CALL raise_dept_salary('IT', 10, @updated)
 │ @updated = NULL              │ ─────────────────────────────▶ ┌──────────────────────────────┐
 │                              │                                │ p_dept    IN    = 'IT'       │
 │                              │                                │ p_percent IN    = 10.00      │
 │                              │                                │ p_updated OUT   = NULL       │
 │                              │                                │  IF check → UPDATE (2 rows)  │
 │ @updated = 2   ◀─────────────┼──── OUT value copied back ─────│  p_updated = ROW_COUNT() = 2 │
 └──────────────────────────────┘                                └──────────────────────────────┘

   IN     caller ──▶ procedure            (read-only input)
   OUT    caller ◀── procedure            (starts as NULL inside)
   INOUT  caller ◀─▶ procedure            (@n = 3 in, 48 out)

   PROCEDURE: CALL p(...)   IN/OUT/INOUT, 0..n result sets, may COMMIT
   FUNCTION : SELECT f(x)   IN only, RETURN exactly one value, used in expressions
   TRIGGER  : fires automatically BEFORE/AFTER INSERT/UPDATE/DELETE, sees OLD/NEW`,
  },
  mistakes: [
    { mistake: 'Writing a multi-statement procedure in the mysql client without DELIMITER.', fix: 'The client sends the text at the first ";" and you get a syntax error. Use DELIMITER $$ ... END $$ DELIMITER ; (not needed from JDBC or Flyway).' },
    { mistake: 'Passing a literal for an OUT parameter: CALL raise_dept_salary(\'IT\', 10, 5).', fix: 'OUT and INOUT parameters need a variable (@updated) or, in JDBC, a registered out parameter.' },
    { mistake: 'Naming a parameter the same as a column (dept) and writing WHERE dept = dept.', fix: 'Inside the procedure the parameter wins, so the condition compares the parameter with itself and matches every row. Use a prefix like p_dept.' },
    { mistake: 'Looping row by row with a cursor to update thousands of rows.', fix: 'A single set-based UPDATE ... WHERE is far faster. Use cursors only when each row truly needs separate logic.' },
    { mistake: 'Putting core business rules in procedures and triggers that nobody can see from the Java code.', fix: 'Keep business logic in the Java service layer where it is versioned, unit-tested and reviewed; use procedures for specific data-heavy jobs or legacy integration.' },
    { mistake: 'Trying ALTER PROCEDURE to change the body.', fix: 'In MySQL ALTER PROCEDURE only changes characteristics (comment, security). Use DROP PROCEDURE IF EXISTS and CREATE again, ideally in a Flyway migration.' },
  ],
  realTimeUsage: [
    'Plain JDBC: CallableStatement cs = con.prepareCall("{call raise_dept_salary(?, ?, ?)}"); setString(1, "IT"); setBigDecimal(2, new BigDecimal("10")); registerOutParameter(3, Types.INTEGER); execute(); getInt(3). See the CallableStatement lesson in Module 9 for the full program.',
    'Spring Data JPA: @Procedure(procedureName = "raise_dept_salary") Integer raiseDeptSalary(@Param("p_dept") String dept, @Param("p_percent") BigDecimal percent); in a repository interface. A single OUT parameter is returned as the method result. Entities can also declare @NamedStoredProcedureQuery.',
    'Spring JDBC: SimpleJdbcCall(dataSource).withProcedureName("raise_dept_salary").execute(params) returns OUT parameters in a Map, a common choice when integrating with a legacy schema.',
    'Many Spring Boot microservice teams avoid new stored procedures: business rules stay in @Service classes (unit-testable with JUnit and Mockito, portable across MySQL/PostgreSQL, deployed with the app), while the database stores data and enforces constraints.',
    'Where procedures and triggers do exist, they are created and changed through Flyway or Liquibase migration scripts (Flyway handles the statement splitting, so no DELIMITER is needed) so every environment gets the same version.',
    'Audit triggers (AFTER UPDATE writing OLD and NEW values to an audit table) are still common in banking schemas; in JPA projects the same need is often met with Hibernate Envers or Spring Data @CreatedDate / @LastModifiedDate auditing.',
  ],
  interview: [
    {
      q: 'What is the difference between a stored procedure and a stored function in MySQL?',
      a: 'A function returns exactly one value with RETURN, has only IN parameters, cannot return result sets and is used inside SQL expressions (SELECT annual_ctc(salary) FROM employee). A procedure is invoked with CALL, can have IN, OUT and INOUT parameters, can return zero or more result sets and can control transactions. Functions also need a characteristic such as DETERMINISTIC or READS SQL DATA when binary logging is on.',
      followUps: ['Can you call a procedure inside a SELECT?', 'What does DETERMINISTIC mean?'],
    },
    {
      q: 'Explain IN, OUT and INOUT parameters with an example of calling them.',
      a: 'IN passes a value into the procedure and is read-only from the caller\'s view. OUT starts as NULL inside the procedure, and its final value is copied back to the caller\'s variable: CALL raise_dept_salary(\'IT\', 10, @updated); SELECT @updated;. INOUT does both: SET @n = 3; CALL double_until(@n, 50); SELECT @n; gives 48. In JDBC, OUT parameters are registered with registerOutParameter and read with getInt after execute().',
      followUps: ['What is the difference between @n and a DECLAREd variable?', 'How do you read multiple result sets from a CallableStatement?'],
    },
    {
      q: 'What are the advantages and disadvantages of stored procedures?',
      a: 'Advantages: fewer network round trips for multi-step data work, the logic runs close to the data (good for big batch updates), EXECUTE can be granted without giving table access, and one implementation can be shared by several applications. Disadvantages: harder to unit test, debug and version-control; the code is tied to one database vendor; it scales with the database server, which is the hardest part to scale; business logic gets split between Java and SQL; and few team members can maintain procedural SQL well.',
      followUps: ['Do stored procedures prevent SQL injection?', 'When would you still choose a stored procedure today?'],
    },
    {
      q: 'Why do many Spring Boot teams keep business logic in Java instead of stored procedures?',
      a: 'Java service code is unit-tested with JUnit/Mockito, reviewed and versioned with the application, deployed together with it, and is portable across MySQL, PostgreSQL or H2 for tests. Application servers scale horizontally by adding instances, while the database is a shared bottleneck. Logic in procedures and triggers is also invisible to developers reading the Java code. So teams use the database for storage, constraints and transactions, and use procedures only for specific heavy data jobs or when integrating with a legacy schema.',
      followUps: ['How would you call an existing procedure from Spring Data JPA?', 'Where would you keep a database-level audit if not in a trigger?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How do you run a stored procedure named monthly_report in MySQL?',
      options: ['EXECUTE monthly_report;', 'SELECT monthly_report();', 'RUN PROCEDURE monthly_report;', 'CALL monthly_report();'], answer: 3,
      explanation: 'Procedures are invoked with CALL. EXEC/EXECUTE is the SQL Server style; SELECT f() is for functions.',
      whyWrong: ['EXECUTE in MySQL runs a prepared statement, not a procedure.', 'SELECT can call functions, not procedures.', 'There is no RUN PROCEDURE command.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Why is DELIMITER $$ used before CREATE PROCEDURE in the mysql client?',
      options: ['It makes the procedure run faster', 'So the semicolons inside the procedure body do not end the CREATE statement early', 'It is required by JDBC', 'It marks the procedure as DETERMINISTIC'], answer: 1,
      explanation: 'The client normally sends each statement at ";". Changing the delimiter lets the whole body, with its inner semicolons, be sent as one statement.',
      whyWrong: ['It has no effect on speed.', '', 'DELIMITER is a client command; JDBC does not use it.', 'DETERMINISTIC is a separate characteristic of functions.'],
    },
    {
      difficulty: 'BASIC', question: 'Which parameter mode sends a value back to the caller but does not receive one?',
      options: ['OUT', 'IN', 'INOUT', 'RETURN'], answer: 0,
      explanation: 'OUT starts as NULL inside the procedure and its final value is copied back to the caller.',
      whyWrong: ['', 'IN only passes a value in.', 'INOUT both receives and returns a value.', 'RETURN is used in functions, not as a parameter mode.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Given this MySQL procedure, what does SELECT @n print?',
      code: `DELIMITER $$
CREATE PROCEDURE add_bonus(INOUT p_amount INT)
BEGIN
  SET p_amount = p_amount + 500;
END $$
DELIMITER ;

SET @n = 1000;
CALL add_bonus(@n);
SELECT @n;`,
      options: ['1000', 'NULL', '1500', '500'], answer: 2,
      explanation: 'INOUT receives 1000, the procedure adds 500, and the new value 1500 is copied back to @n.',
      whyWrong: ['That would be the result for an IN parameter (value not copied back).', 'That would be the case for OUT, which starts as NULL (NULL + 500 = NULL).', '', 'The starting value 1000 is passed in because it is INOUT.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about stored functions vs procedures in MySQL is correct?',
      options: ['A function returns one value and can be used inside a SELECT; a procedure is called with CALL', 'A function can have OUT parameters', 'A procedure must always return a value', 'Functions are called with CALL'], answer: 0,
      explanation: 'Functions RETURN a single value and are used in expressions; procedures use CALL and may return OUT values and result sets.',
      whyWrong: ['', 'MySQL functions accept only IN parameters.', 'A procedure may return nothing.', 'Functions are used in expressions, not with CALL.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In a MySQL procedure, where must DECLARE statements for local variables appear?',
      options: ['Anywhere in the body', 'Only after the first SELECT', 'Outside BEGIN ... END', 'At the start of the BEGIN ... END block, before other statements'], answer: 3,
      explanation: 'MySQL requires DECLAREs (variables, then cursors, then handlers) at the beginning of a compound statement.',
      whyWrong: ['MySQL raises a syntax error for a DECLARE after other statements.', 'There is no such rule.', 'DECLARE is only valid inside BEGIN ... END.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'A procedure has parameter dept VARCHAR(20) and runs UPDATE employee SET salary = salary * 1.1 WHERE dept = dept; What happens?',
      options: ['Only employees of the given department are updated', 'Every employee is updated, because both sides refer to the parameter', 'Syntax error: ambiguous name', 'No employees are updated'], answer: 1,
      explanation: 'Inside a routine a parameter or local variable takes precedence over a column with the same name, so the condition compares the parameter with itself and is true for every row. Use a prefix such as p_dept.',
      whyWrong: ['The column is never compared, because the name resolves to the parameter.', '', 'MySQL does not raise an error; it silently resolves to the parameter.', 'The condition is true for every row (unless the parameter is NULL).'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which MySQL statement inside a procedure raises a custom error that Java receives as a SQLException?',
      options: ['THROW 50000, \'Invalid\', 1;', 'RAISE EXCEPTION \'Invalid\';', 'SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'Invalid\';', 'RETURN ERROR \'Invalid\';'], answer: 2,
      explanation: 'SIGNAL with SQLSTATE \'45000\' (unhandled user-defined exception) stops the routine and sends the error to the client.',
      whyWrong: ['THROW is SQL Server syntax.', 'RAISE EXCEPTION is PostgreSQL syntax.', '', 'There is no RETURN ERROR statement.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How can a Spring Data JPA repository call the MySQL procedure raise_dept_salary(IN p_dept, IN p_percent, OUT p_updated)?',
      options: ['@Procedure(procedureName = "raise_dept_salary") Integer raiseDeptSalary(@Param("p_dept") String dept, @Param("p_percent") BigDecimal percent);', '@Query("CALL raise_dept_salary") void raise();', 'It is not possible from JPA; only plain JDBC can call procedures', '@Transactional(procedure = "raise_dept_salary")'], answer: 0,
      explanation: '@Procedure maps a repository method to a stored procedure; the single OUT parameter becomes the return value. Alternatives are @NamedStoredProcedureQuery, SimpleJdbcCall or a CallableStatement.',
      whyWrong: ['', 'That passes no parameters and cannot read the OUT value.', 'JPA 2.1 added stored procedure support (StoredProcedureQuery), and Spring Data wraps it with @Procedure.', '@Transactional has no procedure attribute.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the strongest reason many Spring Boot teams avoid putting core business logic in stored procedures?',
      options: ['Stored procedures cannot update tables', 'Logic in Java is easier to unit test, review, version and deploy with the application, and stays portable across databases', 'MySQL does not support stored procedures', 'JDBC cannot read OUT parameters'], answer: 1,
      explanation: 'Testability, maintainability, portability and horizontal scaling of app servers are the usual arguments. Procedures are still used for heavy data jobs and legacy systems.',
      whyWrong: ['They can run any DML.', '', 'MySQL has supported procedures since 5.0.', 'CallableStatement.registerOutParameter reads OUT parameters.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stored procedure', meaning: 'Named, stored block of SQL and procedural code, run with CALL; supports IN/OUT/INOUT parameters and result sets.' },
    { term: 'Stored function', meaning: 'Stored routine that RETURNs one value and is used inside SQL expressions.' },
    { term: 'DELIMITER', meaning: 'mysql client command that changes the statement terminator so a routine body can contain semicolons.' },
    { term: 'IN / OUT / INOUT', meaning: 'Input only / output only (starts NULL) / input and output.' },
    { term: 'Session variable (@x)', meaning: 'User-defined variable that lives for the connection; used to pass and read OUT values in CALL.' },
    { term: 'SIGNAL', meaning: 'Statement that raises an error from inside a routine, e.g. SQLSTATE \'45000\'.' },
    { term: 'Trigger', meaning: 'Routine that runs automatically BEFORE or AFTER INSERT, UPDATE or DELETE on a table, with OLD and NEW row values.' },
  ],
  importantNotes: [
    'This example is MySQL-specific and was not executed by this course\'s checker.',
    'DELIMITER is a mysql-client command; it is not needed from JDBC, Spring or Flyway.',
    'OUT parameters start as NULL inside the procedure; INOUT receives the caller\'s value.',
    'DECLARE local variables at the very start of BEGIN ... END; @variables need no declaration and live for the session.',
    'To change a MySQL procedure body: DROP PROCEDURE IF EXISTS, then CREATE again.',
    'Prefer set-based SQL inside procedures; avoid row-by-row cursors for bulk updates.',
    'Most Spring Boot projects keep business logic in Java; call existing procedures with CallableStatement (Module 9), SimpleJdbcCall or @Procedure.',
  ],
  quickRevision: [
    'DELIMITER $$ → CREATE PROCEDURE name(IN a, OUT b, INOUT c) BEGIN ... END $$ → DELIMITER ;',
    'CALL name(\'x\', @out, @inout); SELECT @out, @inout;',
    'DECLARE v INT DEFAULT 0; IF ... END IF; WHILE ... DO ... END WHILE; SIGNAL SQLSTATE \'45000\'.',
    'Function: RETURNS type, RETURN value, used in SELECT. Procedure: CALL, OUT params, result sets.',
    'Trigger: BEFORE/AFTER INSERT/UPDATE/DELETE ... FOR EACH ROW, OLD and NEW.',
    'Java: {call proc(?, ?, ?)} + registerOutParameter; Spring Data JPA @Procedure.',
  ],
}
