import type { Lesson } from '../types'

export const crudOperations: Lesson = {
  slug: 'm9-crud-operations',
  readMinutes: 22,
  kidExplanation:
    'Imagine the school library keeps a big register of books. The librarian only ever does four jobs with it: write a new book in (Create), look a book up (Read), fix a wrong entry (Update), and strike out a lost book (Delete). That is CRUD. In Java we put all four jobs inside one helper, the "librarian" class, so nobody else has to touch the register directly. That helper is called a DAO.',
  simplerExplanation:
    'Think of the contacts app on a phone. You add a contact, open a contact, edit a contact, and delete a contact. Those four buttons are CRUD. Another example: a restaurant order pad. The waiter writes a new order, reads it back, changes "no onions", or cancels it. The waiter is the DAO: the kitchen (your business code) never scribbles on the pad itself, it just asks the waiter.',
  definition:
    'CRUD stands for Create, Read, Update and Delete, the four basic operations on stored data. In SQL they map to INSERT, SELECT, UPDATE and DELETE. A DAO (Data Access Object) is a class that hides all the JDBC code for one table or entity behind simple Java methods such as create(), findById(), findAll(), update() and delete().',
  why: [
    'Almost every business application (HR, banking, e-commerce) is mostly CRUD on tables like employee, account and order.',
    'A DAO keeps SQL in one place, so the rest of the code works with Java objects (records) instead of ResultSets.',
    'Using PreparedStatement for every operation prevents SQL injection and lets the database reuse the query plan.',
    'try-with-resources guarantees Connection, PreparedStatement and ResultSet are closed, even when an exception is thrown.',
    'The row count from executeUpdate() tells you whether a row was really changed, which is how you detect "employee not found" without an extra SELECT.',
    'Interviewers expect you to write a small DAO by hand and then explain how Spring JdbcTemplate and Spring Data JPA remove the boilerplate.',
  ],
  realWorld: {
    title: 'An HR portal',
    text: 'When HR adds a new joiner, the portal calls employeeDao.create(...) and shows the new employee id. The profile page calls findById(id). The salary revision screen calls update(...). When someone leaves, delete(id) (or, more often, a "soft delete" that sets status = \'INACTIVE\'). The screens never see SQL; they only see Employee objects.',
  },
  internal: [
    'Create: the DAO prepares "INSERT INTO employee (name, salary) VALUES (?, ?)" with Statement.RETURN_GENERATED_KEYS. After executeUpdate(), getGeneratedKeys() returns a tiny ResultSet holding the AUTO_INCREMENT id the database assigned.',
    'Read one: "SELECT ... WHERE id = ?" with executeQuery(). If rs.next() is true, the row is mapped to a record and wrapped in Optional.of(...); otherwise Optional.empty() is returned. The caller decides what "not found" means (404, exception, default).',
    'Read many: the DAO loops while (rs.next()) and adds each mapped row to a List. An empty table gives an empty list, never null.',
    'Update and Delete: executeUpdate() returns the number of rows affected. 1 means the row existed and changed; 0 means no row matched the WHERE clause, i.e. the id does not exist.',
    'Mapping: one private map(ResultSet) method turns the current row into an Employee record. Keeping it in one place means a new column is added in one spot only.',
    'Layering: Controller (HTTP, validation) → Service (business rules, transactions) → DAO (SQL only) → Database. Each layer only talks to the one below it.',
    'Since JDBC 4.0, DriverManager finds the driver automatically using ServiceLoader (the driver jar lists its Driver class in META-INF/services/java.sql.Driver), so Class.forName("com.mysql.cj.jdbc.Driver") is no longer needed.',
  ],
  syntax: {
    code: `// ---- Plain JDBC against MySQL (Connector/J on the classpath) ----
String url = "jdbc:mysql://localhost:3306/shop";
try (Connection con = DriverManager.getConnection(url, "app_user", "secret");
     PreparedStatement ps = con.prepareStatement(
         "INSERT INTO employee (name, salary) VALUES (?, ?)",
         Statement.RETURN_GENERATED_KEYS)) {
    ps.setString(1, "Asha");
    ps.setBigDecimal(2, new BigDecimal("50000.00"));
    int rows = ps.executeUpdate();            // 1
    try (ResultSet keys = ps.getGeneratedKeys()) {
        keys.next();
        long id = keys.getLong(1);            // AUTO_INCREMENT value
    }
}

// MySQL table
// CREATE TABLE employee (
//   id     BIGINT AUTO_INCREMENT PRIMARY KEY,
//   name   VARCHAR(50) NOT NULL,
//   salary DECIMAL(10,2)
// );

// ---- Same DAO with Spring JdbcTemplate (illustrative) ----
@Repository
public class EmployeeJdbcDao {
    private final JdbcTemplate jdbc;
    private static final RowMapper<Employee> MAPPER = (rs, n) ->
        new Employee(rs.getLong("id"), rs.getString("name"), rs.getDouble("salary"));

    public EmployeeJdbcDao(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public Optional<Employee> findById(long id) {
        return jdbc.query("SELECT id, name, salary FROM employee WHERE id = ?", MAPPER, id)
                   .stream().findFirst();
    }
    public List<Employee> findAll() {
        return jdbc.query("SELECT id, name, salary FROM employee ORDER BY id", MAPPER);
    }
    public boolean delete(long id) {
        return jdbc.update("DELETE FROM employee WHERE id = ?", id) == 1;
    }
}

// ---- Same thing with Spring Data JPA (illustrative) ----
@Entity
public class EmployeeEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private BigDecimal salary;
    // getters, setters, no-arg constructor
}

public interface EmployeeRepository extends JpaRepository<EmployeeEntity, Long> { }
// save(e), findById(id) -> Optional, findAll(), deleteById(id): all generated for you`,
    note: 'Use executeUpdate() for INSERT/UPDATE/DELETE (returns a row count) and executeQuery() for SELECT (returns a ResultSet). For money prefer BigDecimal with DECIMAL columns; the runnable example uses double only to keep the output short.',
  },
  example: {
    title: 'A complete Employee DAO (runs on in-memory H2 in MySQL mode)',
    code: `import java.sql.*;
import java.util.*;

public class Main {
    record Employee(long id, String name, double salary) { }

    static class EmployeeDao {
        private final String url;
        EmployeeDao(String url) { this.url = url; }

        long create(String name, double salary) throws SQLException {
            String sql = "INSERT INTO employee (name, salary) VALUES (?, ?)";
            try (Connection con = DriverManager.getConnection(url);
                 PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, name);
                ps.setDouble(2, salary);
                ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    keys.next();
                    return keys.getLong(1);
                }
            }
        }

        Optional<Employee> findById(long id) throws SQLException {
            String sql = "SELECT id, name, salary FROM employee WHERE id = ?";
            try (Connection con = DriverManager.getConnection(url);
                 PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setLong(1, id);
                try (ResultSet rs = ps.executeQuery()) {
                    return rs.next() ? Optional.of(map(rs)) : Optional.empty();
                }
            }
        }

        List<Employee> findAll() throws SQLException {
            List<Employee> list = new ArrayList<>();
            try (Connection con = DriverManager.getConnection(url);
                 PreparedStatement ps = con.prepareStatement("SELECT id, name, salary FROM employee ORDER BY id");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
            return list;
        }

        boolean update(Employee e) throws SQLException {
            String sql = "UPDATE employee SET name = ?, salary = ? WHERE id = ?";
            try (Connection con = DriverManager.getConnection(url);
                 PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setString(1, e.name());
                ps.setDouble(2, e.salary());
                ps.setLong(3, e.id());
                return ps.executeUpdate() == 1;
            }
        }

        boolean delete(long id) throws SQLException {
            try (Connection con = DriverManager.getConnection(url);
                 PreparedStatement ps = con.prepareStatement("DELETE FROM employee WHERE id = ?")) {
                ps.setLong(1, id);
                return ps.executeUpdate() > 0;
            }
        }

        private Employee map(ResultSet rs) throws SQLException {
            return new Employee(rs.getLong("id"), rs.getString("name"), rs.getDouble("salary"));
        }
    }

    public static void main(String[] args) throws SQLException {
        String url = "jdbc:h2:mem:shop;MODE=MySQL;DB_CLOSE_DELAY=-1";
        try (Connection con = DriverManager.getConnection(url); Statement st = con.createStatement()) {
            st.execute("CREATE TABLE employee (id BIGINT AUTO_INCREMENT PRIMARY KEY, "
                     + "name VARCHAR(50) NOT NULL, salary DECIMAL(10,2))");
        }
        EmployeeDao dao = new EmployeeDao(url);

        long asha = dao.create("Asha", 50000);
        long ravi = dao.create("Ravi", 42000);
        System.out.println("Created ids: " + asha + ", " + ravi);

        System.out.println("findById(1): " + dao.findById(1));
        System.out.println("findById(99): " + dao.findById(99));

        System.out.println("Updated 2? " + dao.update(new Employee(ravi, "Ravi K", 45000)));
        System.out.println("Updated 99? " + dao.update(new Employee(99, "Ghost", 1)));

        System.out.println("Deleted 1? " + dao.delete(asha));
        System.out.println("Deleted 1 again? " + dao.delete(asha));

        dao.findAll().forEach(System.out::println);
    }
}`,
    output: `Created ids: 1, 2
findById(1): Optional[Employee[id=1, name=Asha, salary=50000.0]]
findById(99): Optional.empty
Updated 2? true
Updated 99? false
Deleted 1? true
Deleted 1 again? false
Employee[id=2, name=Ravi K, salary=45000.0]`,
    lineByLine: [
      { lines: '1-2', text: 'java.sql has Connection, PreparedStatement, ResultSet; java.util has Optional, List, ArrayList.' },
      { lines: '5', text: 'An immutable record to carry one row. The rest of the program works with Employee objects, never with ResultSet.' },
      { lines: '7-9', text: 'The DAO. It only knows the JDBC URL. In a Spring app it would receive a DataSource (connection pool) instead.' },
      { lines: '11-14', text: 'create(): the SQL has ? placeholders. RETURN_GENERATED_KEYS asks the driver to give back the AUTO_INCREMENT id. Both Connection and PreparedStatement are opened in try-with-resources so they are closed automatically.' },
      { lines: '15-17', text: 'Bind values by position (1-based) and run the INSERT with executeUpdate().' },
      { lines: '18-20', text: 'getGeneratedKeys() returns a one-row ResultSet holding the new id. It is also closed by its own try-with-resources.' },
      { lines: '25-31', text: 'findById(): executeQuery() returns a ResultSet. rs.next() moves to the first row; if there is one we map it, otherwise we return Optional.empty() instead of null.' },
      { lines: '36-43', text: 'findAll(): three resources in one try. ORDER BY id makes the order predictable. An empty table returns an empty list.' },
      { lines: '46-53', text: 'update(): binds the new values and the id. executeUpdate() returns how many rows matched; == 1 means the employee existed.' },
      { lines: '57-61', text: 'delete(): same idea. 0 rows affected means there was nothing to delete.' },
      { lines: '65-67', text: 'One mapping method, reading columns by name. Every read method reuses it.' },
      { lines: '71', text: 'In a real project you\'d use jdbc:mysql://localhost:3306/shop with the MySQL Connector/J driver; H2 is used here so the program runs without installing MySQL. MODE=MySQL makes H2 accept MySQL syntax; DB_CLOSE_DELAY=-1 keeps the in-memory DB alive between connections.' },
      { lines: '72-75', text: 'Creates the table once. AUTO_INCREMENT makes the database generate ids 1, 2, 3, ...' },
      { lines: '78-80', text: 'Two inserts. A fresh database hands out ids 1 and 2.' },
      { lines: '82-83', text: 'Optional prints as Optional[...] when found and Optional.empty when not.' },
      { lines: '85-86', text: 'Updating id 2 affects one row (true); id 99 does not exist, so 0 rows change (false).' },
      { lines: '88-89', text: 'The first delete removes Asha; the second finds nothing to remove.' },
      { lines: '91', text: 'Only Ravi K is left. A record\'s toString() prints its components.' },
    ],
  },
  execution: [
    'main() builds the URL and opens a short-lived connection to create the employee table.',
    'dao.create("Asha", 50000) opens a connection, binds the two values, executes the INSERT, reads generated key 1 and closes everything. Same for Ravi → id 2.',
    'findById(1) runs the SELECT, rs.next() is true, the row is mapped → Optional[Employee[id=1, ...]].',
    'findById(99) runs the SELECT, rs.next() is false → Optional.empty.',
    'update(id 2) → executeUpdate() returns 1 → true. update(id 99) → returns 0 → false (the caller would treat this as "not found").',
    'delete(1) returns 1 row → true. A second delete(1) returns 0 → false.',
    'findAll() loops over the one remaining row and prints Employee[id=2, name=Ravi K, salary=45000.0].',
  ],
  diagram: {
    title: 'Layering and one CRUD call',
    ascii: `  HTTP  GET /employees/1
    │
    ▼
 ┌──────────────────┐   validates input, maps to HTTP status
 │ EmployeeController│
 └────────┬─────────┘
          ▼
 ┌──────────────────┐   business rules, @Transactional
 │ EmployeeService  │   orElseThrow(NotFound) on empty Optional
 └────────┬─────────┘
          ▼
 ┌──────────────────┐   SQL + mapping only
 │ EmployeeDao      │── findById(1)
 └────────┬─────────┘
          ▼  PreparedStatement "SELECT ... WHERE id = ?"
 ┌──────────────────┐
 │ JDBC driver      │──▶  MySQL  ──▶ ResultSet ──▶ map(rs) ──▶ Optional<Employee>
 └──────────────────┘

 executeUpdate() result:   1 → row changed      0 → id not found`,
  },
  mistakes: [
    { mistake: 'Building SQL with string concatenation: "WHERE id = " + id or "VALUES (\'" + name + "\')".', fix: 'Always use PreparedStatement with ? placeholders. Concatenation allows SQL injection and breaks on names like O\'Brien.' },
    { mistake: 'Returning null from findById when no row exists.', fix: 'Return Optional<Employee>. The caller is forced to handle the empty case (orElseThrow, orElse, map).' },
    { mistake: 'Ignoring the int returned by executeUpdate(), so updating a non-existent id silently "succeeds".', fix: 'Check the row count. 0 means not found; throw or return false so the API can answer 404.' },
    { mistake: 'Calling rs.getLong("id") without calling rs.next() first.', fix: 'The cursor starts before the first row. Call rs.next() (and check it returned true) before reading columns.' },
    { mistake: 'Closing only the Connection in a finally block and forgetting ResultSet/PreparedStatement, or forgetting finally altogether.', fix: 'Declare every JDBC resource in try-with-resources. They are closed in reverse order automatically.' },
    { mistake: 'Putting business rules (salary limits, emails) inside the DAO.', fix: 'Keep the DAO to SQL and mapping. Rules belong in the service layer, which may call several DAOs in one transaction.' },
    { mistake: 'SELECT * in DAO queries.', fix: 'List the columns you map. Adding a column to the table then cannot break or slow down the DAO.' },
  ],
  realTimeUsage: [
    'Spring Data JPA repositories (JpaRepository<Employee, Long>) generate save, findById (returning Optional), findAll and deleteById for you; this lesson\'s hand-written DAO is what they replace.',
    'Spring\'s JdbcTemplate is widely used where teams want plain SQL without JPA: it manages connections, statements and exceptions, and you supply the SQL and a RowMapper.',
    'Spring\'s @Repository annotation marks DAO classes and enables translation of SQLException into Spring\'s DataAccessException hierarchy.',
    'REST APIs typically map an empty Optional to HTTP 404 in the service or controller layer (e.g. orElseThrow(() -> new ResourceNotFoundException(...))).',
    'Batch and reporting jobs in banks and insurance often still use plain JDBC DAOs for speed and full control over SQL.',
  ],
  interview: [
    {
      q: 'What is the DAO pattern and why use it?',
      a: 'A DAO (Data Access Object) is a class that encapsulates all database access for one entity behind methods like create, findById, findAll, update and delete. It separates persistence from business logic, keeps SQL in one place, makes the service layer testable with a mock DAO, and lets you change the persistence technology (plain JDBC → JdbcTemplate → JPA) without touching the services.',
      followUps: ['How is a DAO different from a Spring Data repository?', 'Where would you put @Transactional: DAO or service?'],
    },
    {
      q: 'How do you get the auto-generated id after an INSERT in JDBC?',
      a: 'Prepare the statement with con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS) (or pass the key column names), call executeUpdate(), then read ps.getGeneratedKeys(), which is a ResultSet: call next() and getLong(1). In MySQL this returns the AUTO_INCREMENT value.',
      followUps: ['What does JPA do with GenerationType.IDENTITY?', 'Why can IDENTITY generation prevent Hibernate from batching inserts?'],
    },
    {
      q: 'How do you know if an UPDATE or DELETE actually found the row?',
      a: 'executeUpdate() returns the number of affected rows. If it returns 0, no row matched the WHERE clause, so the id does not exist. The DAO can return false or throw a not-found exception, and the API can return 404. One caveat for MySQL: by default Connector/J reports "matched" rows, but if useAffectedRows=true is set, an UPDATE that writes identical values reports 0 changed rows.',
      followUps: ['How would you implement a soft delete?', 'How would you detect a concurrent update (optimistic locking)?'],
    },
    {
      q: 'Explain controller → service → DAO layering. What goes where?',
      a: 'The controller handles HTTP: request mapping, input validation, converting results to status codes and JSON. The service holds business rules and transaction boundaries and can combine several DAOs. The DAO/repository only runs SQL and maps rows to objects. Each layer depends only on the one below, which makes code easier to test and change.',
      followUps: ['Should controllers call repositories directly?', 'Should entities be returned from controllers or should you use DTOs?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method should you call to run an INSERT, UPDATE or DELETE with a PreparedStatement?',
      options: ['executeQuery()', 'executeSelect()', 'executeUpdate()', 'getResultSet()'], answer: 2,
      explanation: 'executeUpdate() runs DML statements and returns the number of affected rows.',
      whyWrong: ['executeQuery() is for SELECT and expects a ResultSet back.', 'There is no executeSelect() method in JDBC.', '', 'getResultSet() reads the result of execute(); it does not run anything.'],
    },
    {
      difficulty: 'BASIC', question: 'What does executeUpdate() return?',
      options: ['The number of rows affected', 'A ResultSet', 'true if the SQL was valid', 'The generated primary key'], answer: 0,
      explanation: 'It returns an int: how many rows were inserted, updated or deleted (0 for DDL).',
      whyWrong: ['', 'ResultSets come from executeQuery().', 'execute() returns a boolean, and it means "is there a ResultSet", not "valid".', 'Generated keys are read separately with getGeneratedKeys().'],
    },
    {
      difficulty: 'BASIC', question: 'What is the main job of a DAO class?',
      options: ['Rendering web pages', 'Hiding database access behind simple Java methods', 'Validating HTTP requests', 'Starting the Spring application'], answer: 1,
      explanation: 'A Data Access Object encapsulates SQL/JDBC for one entity so the rest of the code works with objects.',
      whyWrong: ['That is the view layer.', '', 'That is the controller\'s job.', 'That is the main class with @SpringBootApplication.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The employee table has only ids 1, 2 and 3. What is printed?',
      code: `try (PreparedStatement ps = con.prepareStatement(
        "UPDATE employee SET salary = ? WHERE id = ?")) {
    ps.setInt(1, 9000);
    ps.setLong(2, 99);
    int rows = ps.executeUpdate();
    System.out.println(rows);
}`,
      options: ['1', 'An SQLException is thrown', '-1', '0'], answer: 3,
      explanation: 'No row matches id = 99, so nothing is updated and executeUpdate() returns 0. This is how a DAO detects "not found".',
      whyWrong: ['No row matched, so none was updated.', 'Matching zero rows is not an error in SQL.', 'JDBC does not use -1 for "no rows matched".', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is required to read the AUTO_INCREMENT id after an INSERT?',
      options: ['prepareStatement(sql, Statement.RETURN_GENERATED_KEYS) and then ps.getGeneratedKeys()', 'Run SELECT MAX(id) FROM employee', 'Read the return value of executeUpdate()', 'Call con.getLastId()'], answer: 0,
      explanation: 'Ask the driver to return generated keys when preparing, then read them from the getGeneratedKeys() ResultSet.',
      whyWrong: ['', 'MAX(id) is wrong under concurrency: another insert may happen in between.', 'executeUpdate() returns the row count, not the key.', 'There is no getLastId() in JDBC.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'findById returns Optional<Employee> and there is no employee 5. What is printed?',
      code: `System.out.println(
    dao.findById(5).map(Employee::name).orElse("none"));`,
      options: ['null', 'Optional.empty', 'none', 'NoSuchElementException'], answer: 2,
      explanation: 'map on an empty Optional stays empty, so orElse supplies "none".',
      whyWrong: ['orElse returns the given default, not null.', 'orElse unwraps the Optional, so Optional.empty is not printed.', '', 'Only get() on an empty Optional throws that; orElse does not.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens here?',
      code: `try (PreparedStatement ps = con.prepareStatement(
        "SELECT id FROM employee WHERE id = 1");
     ResultSet rs = ps.executeQuery()) {
    System.out.println(rs.getLong("id"));
}`,
      options: ['Prints 1', 'An SQLException is thrown because the cursor is before the first row', 'Prints 0', 'Compilation error'], answer: 1,
      explanation: 'A ResultSet cursor starts before the first row. You must call rs.next() before reading columns; otherwise the driver throws SQLException.',
      whyWrong: ['The cursor has not reached any row yet.', '', 'JDBC does not return a default; it throws.', 'It compiles fine; the problem appears at runtime.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The employee table has 3 rows. What does this print?',
      code: `try (PreparedStatement ps = con.prepareStatement("DELETE FROM employee")) {
    System.out.println(ps.executeUpdate());
}`,
      options: ['0', '1', 'true', '3'], answer: 3,
      explanation: 'With no WHERE clause, DELETE removes every row, and executeUpdate() reports all 3. A classic production accident.',
      whyWrong: ['Rows were deleted, so the count is not 0.', 'It deletes all matching rows, not only one.', 'executeUpdate() returns an int, not a boolean.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is it better for findById to return Optional<Employee> rather than null?',
      options: ['Optional is faster than null', 'It makes "may be absent" explicit, so callers must handle the empty case', 'JDBC cannot return null', 'Optional is serialised better to JSON'], answer: 1,
      explanation: 'Optional documents in the type that the result may be missing and pushes callers to use orElseThrow/orElse instead of risking a NullPointerException. Spring Data\'s findById uses the same design.',
      whyWrong: ['Optional is slightly more expensive, not faster.', '', 'JDBC getters can return null for SQL NULL values.', 'Optional is not meant to be a field or JSON type.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a controller → service → DAO design, where do business rules and transaction boundaries usually belong?',
      options: ['In the controller', 'In the DAO, next to the SQL', 'In the service layer', 'In the database driver'], answer: 2,
      explanation: 'The service layer coordinates one business operation, possibly using several DAOs, so it is where rules and @Transactional usually go.',
      whyWrong: ['Controllers should stay thin: HTTP in, HTTP out.', 'A DAO handles one entity; a business operation may span several.', '', 'The driver only talks to the database.'],
    },
  ],
  keyDefinitions: [
    { term: 'CRUD', meaning: 'Create, Read, Update, Delete: INSERT, SELECT, UPDATE, DELETE in SQL.' },
    { term: 'DAO', meaning: 'Data Access Object: a class that hides the SQL/JDBC for one entity behind Java methods.' },
    { term: 'Generated keys', meaning: 'Values the database creates during INSERT (e.g. AUTO_INCREMENT id), read via getGeneratedKeys().' },
    { term: 'Row count', meaning: 'The int returned by executeUpdate(): how many rows the statement changed.' },
    { term: 'Row mapping', meaning: 'Turning the current ResultSet row into a Java object, e.g. a record.' },
    { term: 'Repository', meaning: 'Spring/DDD name for a DAO-like interface; Spring Data generates its implementation.' },
  ],
  importantNotes: [
    'executeQuery() for SELECT, executeUpdate() for INSERT/UPDATE/DELETE.',
    'Always PreparedStatement + try-with-resources for Connection, PreparedStatement and ResultSet.',
    'Return Optional for "find one", an empty List (never null) for "find many".',
    'Row count 0 from UPDATE/DELETE = not found.',
    'No Class.forName needed since JDBC 4.0: drivers are discovered via ServiceLoader.',
    'The example uses H2 in MySQL mode so it runs anywhere; in a real project the URL is jdbc:mysql://localhost:3306/shop with MySQL Connector/J.',
  ],
  quickRevision: [
    'create → INSERT + RETURN_GENERATED_KEYS → getGeneratedKeys() → id.',
    'findById → SELECT ... WHERE id = ? → rs.next() ? Optional.of(map(rs)) : Optional.empty().',
    'findAll → while (rs.next()) list.add(map(rs)).',
    'update/delete → executeUpdate() == 1 means found.',
    'Controller (HTTP) → Service (rules, transactions) → DAO (SQL) → DB.',
    'JdbcTemplate removes JDBC boilerplate; Spring Data JPA removes the DAO class itself.',
  ],
}
