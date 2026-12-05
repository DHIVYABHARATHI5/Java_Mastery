import type { Lesson } from '../types'

export const realTimeExceptionHandling: Lesson = {
  slug: 'm5-real-time-exception-handling',
  javaVersion: '21 (Spring Boot 3 / Spring 6 for the illustrations)',
  readMinutes: 25,
  kidExplanation:
    'Think of a big restaurant. The cook in the kitchen finds the fridge is broken. He does not run out and shout at the customers. He tells the head waiter. The head waiter has one rule book: "Dish not available? Say sorry and offer the menu. Customer ordered something not on the menu? Politely explain. Kitchen on fire? Say we are closed for now, and call the manager privately." Customers always get a calm, polite answer in the same format, and the scary details stay in the kitchen. In real Java projects, the kitchen is the repository and service code, the head waiter is the global exception handler, and the polite answer is a clean error message with a status code.',
  simplerExplanation:
    'Real projects handle errors in one central place instead of everywhere. Example 1: a school office. Teachers do not each write their own complaint letters to parents. They send problems to the office, and the office sends one standard letter: date, problem, what to do next. Example 2: a parcel delivery app. If the address is wrong you see "Address not found" (that is a 404). If you typed letters in the phone field you see "Invalid phone number" (400). If the warehouse computer crashes, you just see "Something went wrong, try again later" (500), never the computer\'s internal error.',
  definition:
    'Real-time (production) exception handling is the set of practices used in real applications to turn exceptions into consistent, safe responses. Each layer (repository → service → controller) throws or wraps meaningful exceptions; a single global handler (in Spring Boot, a @RestControllerAdvice class with @ExceptionHandler methods) maps each exception type to an HTTP status code and a standard error body (for example timestamp, status, error, message, path, or an RFC 9457 ProblemDetail). Errors are logged once at the right level, and internal details such as stack traces are never sent to clients.',
  why: [
    'Consistency: every API error has the same JSON shape, so front-end and mobile teams can handle errors with one piece of code.',
    'Correct status codes let clients react properly: 404 → show "not found", 400 → highlight the form field, 409 → "already exists", 500 → retry or show an apology.',
    'Security: stack traces, SQL and host names in responses help attackers. The OWASP guidance is to show generic messages and log details server-side.',
    'Less duplicated code: controllers do not need try/catch in every method; one handler covers the whole application.',
    'Better operations: logging each error once, at the right level, keeps logs readable and alerts meaningful.',
  ],
  realWorld: {
    title: 'Bank customer service',
    text: 'At a bank branch, the back office (repository) may find that the core banking server is down. The branch officer (service) knows the business rules: "account not found", "amount above limit". The front desk (controller + global handler) speaks to customers using fixed, polite templates with a reference number, and never reads out the server error logs. The internal incident report (log) is written once, by the person who sees the problem, with the full technical detail.',
  },
  internal: [
    'Repository layer: talks to the database. Low-level checked exceptions (SQLException) are wrapped into unchecked ones. Spring Data / JdbcTemplate already does this, translating SQLExceptions into Spring\'s DataAccessException hierarchy (for example DataIntegrityViolationException for a unique-key violation).',
    'Service layer: applies business rules and throws domain exceptions such as ResourceNotFoundException, DuplicateResourceException or InsufficientFundsException. It usually does not catch exceptions it cannot handle; it lets them propagate.',
    'Controller layer: stays thin, with no try/catch for business errors. An exception thrown from a controller (or anything it calls) propagates up to Spring\'s DispatcherServlet.',
    'DispatcherServlet asks its HandlerExceptionResolvers to handle the exception. ExceptionHandlerExceptionResolver looks for a matching @ExceptionHandler, first in the controller itself, then in @ControllerAdvice / @RestControllerAdvice beans. Among matching handlers, the one for the closest exception type in the hierarchy wins.',
    'The handler returns a ResponseEntity (status + body) or a ProblemDetail. Spring serializes the body to JSON with Jackson. ProblemDetail responses use the media type application/problem+json.',
    'If no handler matches, Spring Boot\'s default error handling (BasicErrorController) returns its own JSON with timestamp, status, error and path. Since Boot 2.3 it does not include the exception message or stack trace by default (server.error.include-message and include-stacktrace default to never).',
    'Transactions: @Transactional rolls back by default on RuntimeException and Error only. A checked exception leaves the transaction to COMMIT unless you configure rollbackFor (e.g. @Transactional(rollbackFor = Exception.class)). The rollback happens in the proxy, so the exception must actually leave the @Transactional method (if you catch it inside, nothing rolls back).',
  ],
  syntax: {
    code: `// ILLUSTRATIVE Spring Boot 3 code (needs Spring on the classpath; not runnable here)

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) { super(message); }
}

public record ErrorResponse(Instant timestamp, int status, String error,
                            String message, String path) { }

@RestControllerAdvice                       // = @ControllerAdvice + @ResponseBody
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex,
                                                        HttpServletRequest req) {
        log.warn("Not found: {}", ex.getMessage());            // 4xx → WARN, no stack trace
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), req);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)   // @Valid failures
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex,
                                                          HttpServletRequest req) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getField() + " " + f.getDefaultMessage())
                .collect(Collectors.joining(", "));
        return build(HttpStatus.BAD_REQUEST, msg, req);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)   // unique key, FK...
    public ResponseEntity<ErrorResponse> handleConflict(DataIntegrityViolationException ex,
                                                        HttpServletRequest req) {
        return build(HttpStatus.CONFLICT, "Resource already exists", req);
    }

    @ExceptionHandler(Exception.class)                         // safety net
    public ResponseEntity<ErrorResponse> handleAll(Exception ex, HttpServletRequest req) {
        log.error("Unexpected error on {}", req.getRequestURI(), ex);  // 5xx → ERROR + stack trace
        return build(HttpStatus.INTERNAL_SERVER_ERROR,
                     "Something went wrong. Please try again later.", req);
    }

    private ResponseEntity<ErrorResponse> build(HttpStatus s, String msg, HttpServletRequest req) {
        return ResponseEntity.status(s).body(new ErrorResponse(
                Instant.now(), s.value(), s.getReasonPhrase(), msg, req.getRequestURI()));
    }
}

// Spring 6 alternative: return an RFC 9457 (formerly 7807) ProblemDetail
@ExceptionHandler(ResourceNotFoundException.class)
public ProblemDetail handleNotFound(ResourceNotFoundException ex) {
    ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    pd.setTitle("Resource Not Found");
    pd.setProperty("timestamp", Instant.now());
    return pd;      // {"type":"about:blank","title":...,"status":404,"detail":...,"instance":...}
}

// Transactions: checked exceptions do NOT roll back unless you say so
@Transactional(rollbackFor = Exception.class)
public void transfer(Long from, Long to, BigDecimal amount) throws InsufficientFundsException { ... }`,
    note: 'This Spring code is an illustration of how real projects write it; it is not run on this page because Spring is not available here. The runnable example below simulates the same flow in plain Java.',
  },
  example: {
    title: 'Plain Java simulation: repository → service → controller → global handler',
    code: `import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class ResourceNotFoundException extends RuntimeException {
    ResourceNotFoundException(String msg) { super(msg); }
}
class BadRequestException extends RuntimeException {
    BadRequestException(String msg) { super(msg); }
}
class DuplicateResourceException extends RuntimeException {
    DuplicateResourceException(String msg) { super(msg); }
}
class DataAccessFailedException extends RuntimeException {
    DataAccessFailedException(String msg, Throwable cause) { super(msg, cause); }
}

record ErrorResponse(String timestamp, int status, String error, String message, String path) { }

class EmployeeRepository {
    private final Map<Integer, String> table = new HashMap<>(Map.of(1, "Asha"));

    Optional<String> findById(int id) { return Optional.ofNullable(table.get(id)); }
    boolean existsByName(String name) { return table.containsValue(name); }

    void save(int id, String name) {
        try {
            if (id == 99) throw new SQLException("Connection refused: db-host:5432");
            table.put(id, name);
        } catch (SQLException e) {
            throw new DataAccessFailedException("Could not save employee " + id, e);
        }
    }
}

class EmployeeService {
    private final EmployeeRepository repo = new EmployeeRepository();

    String getEmployee(int id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found"));
    }

    void createEmployee(int id, String name) {
        if (name == null || name.isBlank()) throw new BadRequestException("name must not be blank");
        if (repo.existsByName(name)) throw new DuplicateResourceException(name + " already exists");
        repo.save(id, name);
    }
}

class GlobalExceptionHandler {
    private final Clock clock = Clock.fixed(Instant.parse("2026-01-15T10:00:00Z"), ZoneOffset.UTC);

    ErrorResponse handle(Exception ex, String path) {
        int status = switch (ex) {
            case ResourceNotFoundException e -> 404;
            case BadRequestException e -> 400;
            case DuplicateResourceException e -> 409;
            default -> 500;
        };
        String message;
        if (status == 500) {
            System.out.println("LOG ERROR " + path + " -> " + ex + " | cause: " + ex.getCause());
            message = "Something went wrong. Please try again later.";
        } else {
            System.out.println("LOG WARN  " + path + " -> " + ex.getMessage());
            message = ex.getMessage();
        }
        String error = switch (status) {
            case 404 -> "Not Found";
            case 400 -> "Bad Request";
            case 409 -> "Conflict";
            default -> "Internal Server Error";
        };
        return new ErrorResponse(Instant.now(clock).toString(), status, error, message, path);
    }
}

public class EmployeeApp {
    static EmployeeService service = new EmployeeService();
    static GlobalExceptionHandler handler = new GlobalExceptionHandler();

    static void call(String path, Runnable controllerMethod) {
        try {
            controllerMethod.run();
            System.out.println("200 OK " + path);
        } catch (Exception ex) {
            System.out.println(handler.handle(ex, path));
        }
    }

    public static void main(String[] args) {
        call("GET /employees/1", () -> System.out.println("Body: " + service.getEmployee(1)));
        call("GET /employees/7", () -> service.getEmployee(7));
        call("POST /employees", () -> service.createEmployee(2, " "));
        call("POST /employees", () -> service.createEmployee(3, "Asha"));
        call("POST /employees", () -> service.createEmployee(99, "Ravi"));
    }
}`,
    output: `Body: Asha
200 OK GET /employees/1
LOG WARN  GET /employees/7 -> Employee 7 not found
ErrorResponse[timestamp=2026-01-15T10:00:00Z, status=404, error=Not Found, message=Employee 7 not found, path=GET /employees/7]
LOG WARN  POST /employees -> name must not be blank
ErrorResponse[timestamp=2026-01-15T10:00:00Z, status=400, error=Bad Request, message=name must not be blank, path=POST /employees]
LOG WARN  POST /employees -> Asha already exists
ErrorResponse[timestamp=2026-01-15T10:00:00Z, status=409, error=Conflict, message=Asha already exists, path=POST /employees]
LOG ERROR POST /employees -> DataAccessFailedException: Could not save employee 99 | cause: java.sql.SQLException: Connection refused: db-host:5432
ErrorResponse[timestamp=2026-01-15T10:00:00Z, status=500, error=Internal Server Error, message=Something went wrong. Please try again later., path=POST /employees]`,
    lineByLine: [
      { lines: '9-20', text: 'Four unchecked custom exceptions, one per kind of problem. Only DataAccessFailedException takes a cause, because it wraps a technical error.' },
      { lines: '22', text: 'A record for the standard error body: timestamp, status, error, message, path. In Spring, Jackson would turn this into JSON.' },
      { lines: '24-25', text: 'The repository layer. A HashMap stands in for a database table, starting with employee 1 = "Asha".' },
      { lines: '27', text: 'findById returns Optional, just like Spring Data JPA\'s findById. No exception here; "not found" is decided by the service.' },
      { lines: '30-37', text: 'save simulates a database failure for id 99 with a checked SQLException and wraps it in an unchecked DataAccessFailedException, keeping the cause. This is what Spring\'s exception translation does for you.' },
      { lines: '43-46', text: 'Service: the standard orElseThrow pattern turns an empty Optional into ResourceNotFoundException.' },
      { lines: '48-52', text: 'Business validation: blank name → BadRequestException, duplicate name → DuplicateResourceException. The service throws; it does not build responses.' },
      { lines: '56', text: 'A fixed Clock makes the timestamp the same on every run. Real code would use the system clock (Instant.now()).' },
      { lines: '58-64', text: 'The heart of the global handler: a Java 21 pattern-matching switch maps exception types to HTTP status codes. Anything unknown becomes 500.' },
      { lines: '66-68', text: '5xx: log at ERROR with the full technical detail (exception and cause), but give the client only a generic message.' },
      { lines: '69-72', text: '4xx: the client caused it, so log a short WARN line and return the exception\'s message, which was written to be user-safe.' },
      { lines: '73-78', text: 'Turns the status code into the standard reason phrase, like HttpStatus.getReasonPhrase() in Spring.' },
      { lines: '79', text: 'Builds the consistent error body.' },
      { lines: '87-94', text: 'call() plays the role of DispatcherServlet: it runs the "controller method" and, if anything escapes, hands the exception to the single global handler. Controllers contain no try/catch.' },
      { lines: '97', text: 'Happy path: employee 1 exists, so the body is printed and then 200 OK.' },
      { lines: '98-100', text: 'Three client errors: unknown id (404), blank name (400), duplicate name (409).' },
      { lines: '101', text: 'id 99 triggers the simulated database failure → 500.' },
    ],
  },
  execution: [
    'GET /employees/1: service.getEmployee(1) → repo.findById(1) returns Optional["Asha"]. No exception. Prints "Body: Asha" and "200 OK GET /employees/1".',
    'GET /employees/7: findById(7) returns an empty Optional. orElseThrow throws ResourceNotFoundException. It passes through the service and the lambda (controller) unhandled and is caught in call().',
    'The handler\'s switch matches ResourceNotFoundException → 404. It logs one WARN line and returns ErrorResponse with the exception message.',
    'POST with name " ": isBlank() is true → BadRequestException → 400 Bad Request.',
    'POST with name "Asha": existsByName finds it → DuplicateResourceException → 409 Conflict.',
    'POST with id 99: validation passes, repo.save throws SQLException, which is caught in the repository and wrapped into DataAccessFailedException (cause = the SQLException).',
    'That exception reaches the handler. No specific case matches, so default → 500. The handler logs at ERROR, including the cause (host name and SQL error), but the response message is the generic "Something went wrong" text. The client never sees db-host:5432.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'Layered exception flow in a Spring Boot REST API',
    ascii: ` Client ──HTTP──▶ DispatcherServlet ──▶ @RestController ──▶ @Service ──▶ Repository ──▶ DB
                                                                │              │
                                       throws ResourceNotFound ─┘   SQLException wrapped
                                       BadRequest, Duplicate...      into DataAccessException
                                                  │                         │
                     exception propagates UP (no try/catch in controller)   │
                                                  ▼                         ▼
                        ┌──────────────────────────────────────────────────────────┐
                        │  @RestControllerAdvice  GlobalExceptionHandler           │
                        │   ResourceNotFoundException       → 404 Not Found         │
                        │   MethodArgumentNotValid / BadReq → 400 Bad Request       │
                        │   Duplicate / DataIntegrityViol.  → 409 Conflict          │
                        │   Exception (anything else)       → 500 + generic message │
                        │   log once: 4xx WARN (short), 5xx ERROR (with stack)      │
                        └──────────────────────────────────────────────────────────┘
                                                  │
                                                  ▼
 Client ◀── { "timestamp":"2026-01-15T10:00:00Z", "status":404, "error":"Not Found",
              "message":"Employee 7 not found", "path":"/employees/7" }      (no stack trace)`,
  },
  mistakes: [
    { mistake: 'try/catch in every controller method, each building its own error map.', fix: 'Remove them. Throw meaningful exceptions and handle them once in a @RestControllerAdvice class.' },
    { mistake: 'Returning e.printStackTrace() output or ex.getMessage() of an unexpected exception to the client.', fix: 'For 500s return a generic message (optionally with a correlation/trace id) and log the details server-side.' },
    { mistake: 'Log-and-rethrow at every layer: log.error(...) in the repository, again in the service, again in the handler.', fix: 'Log once, where the exception is finally handled (usually the global handler). Intermediate layers either handle it or let it propagate (wrapping with a cause if needed).' },
    { mistake: 'Returning HTTP 200 with {"success": false} for errors.', fix: 'Use the proper status code (400, 404, 409, 500). Clients, gateways and monitoring tools rely on it.' },
    { mistake: 'Throwing a checked exception from a @Transactional method and expecting a rollback.', fix: 'By default only RuntimeException and Error roll back. Use @Transactional(rollbackFor = Exception.class) or make the exception unchecked.' },
    { mistake: 'Catching the exception inside the @Transactional method and just logging it.', fix: 'The proxy never sees the exception, so the transaction commits. Rethrow it, or call TransactionAspectSupport.currentTransactionStatus().setRollbackOnly().' },
    { mistake: 'Logging expected client errors (404, validation) at ERROR level with full stack traces.', fix: 'Use WARN or INFO without stack traces for 4xx. Keep ERROR for real failures that someone should look at.' },
  ],
  realTimeUsage: [
    'Spring Boot REST APIs almost always have one GlobalExceptionHandler annotated with @RestControllerAdvice, with @ExceptionHandler methods for custom exceptions, MethodArgumentNotValidException (@Valid), ConstraintViolationException, DataIntegrityViolationException and a final Exception.class safety net.',
    'Spring Framework 6 / Spring Boot 3 support ProblemDetail (RFC 7807, updated by RFC 9457). Setting spring.mvc.problemdetails.enabled=true makes Spring MVC\'s own exceptions use it, and handlers can extend ResponseEntityExceptionHandler.',
    'Spring Data JPA: repository.findById(id).orElseThrow(() -> new ResourceNotFoundException(...)) is the standard way to produce a 404 from the service layer.',
    'Microservices propagate a correlation/trace id (for example with Micrometer Tracing) in logs and error responses, so support can find the server-side stack trace for a user\'s error.',
    'Banking and payments code uses @Transactional(rollbackFor = Exception.class) on money-moving methods so that checked business exceptions also undo partial updates.',
    'API gateways and front ends (Angular/React interceptors) read the status code and the standard error JSON to show messages or redirect to login.',
  ],
  interview: [
    {
      q: 'How do you handle exceptions in a Spring Boot REST application?',
      a: 'I create meaningful custom unchecked exceptions (ResourceNotFoundException, DuplicateResourceException...) and throw them from the service layer. Controllers have no try/catch. A single @RestControllerAdvice class contains @ExceptionHandler methods that map each exception to an HTTP status and return a consistent body with ResponseEntity (timestamp, status, error, message, path) or a ProblemDetail in Spring 6. It also handles validation errors (MethodArgumentNotValidException → 400), data conflicts (DataIntegrityViolationException → 409), and has an Exception.class fallback that logs the stack trace at ERROR and returns a generic 500 message.',
      followUps: ['What is the difference between @ControllerAdvice and @RestControllerAdvice?', 'What happens if two @ExceptionHandler methods match the same exception?', 'How would you return field-level validation errors?'],
    },
    {
      q: 'Does @Transactional roll back on every exception?',
      a: 'No. By default Spring rolls back on unchecked exceptions (RuntimeException and its subclasses) and Error. A checked exception causes the transaction to commit. To change this, use @Transactional(rollbackFor = Exception.class) or noRollbackFor for the opposite. Also, rollback only happens if the exception actually leaves the transactional proxy: catching it inside the method, or calling the method from the same class (self-invocation, which bypasses the proxy), prevents the rollback.',
      followUps: ['Why did Spring choose this default?', 'What is setRollbackOnly()?'],
    },
    {
      q: 'Why should you never send stack traces to API clients, and how do you still debug production errors?',
      a: 'Stack traces leak internal details: class and package names, library versions, SQL, file paths and host names, which help attackers and confuse users. Instead, the client gets a generic message plus the status code (and often a correlation/trace id). The full exception, including its cause chain, is logged once on the server at ERROR level, and the trace id links the user\'s report to that log entry. Spring Boot\'s defaults support this: server.error.include-stacktrace is never by default.',
      followUps: ['What is a correlation id and how is it propagated?', 'What log levels would you use for 4xx vs 5xx?'],
    },
    {
      q: 'What is ProblemDetail in Spring 6?',
      a: 'ProblemDetail is Spring\'s implementation of the "Problem Details for HTTP APIs" standard (RFC 7807, updated by RFC 9457). It is a standard JSON error body with the fields type, title, status, detail and instance, plus custom properties via setProperty(). Returning a ProblemDetail from an @ExceptionHandler sets the response status and the media type application/problem+json. ErrorResponse and ResponseEntityExceptionHandler use it for Spring MVC\'s built-in exceptions.',
      followUps: ['How do you add a custom field like errorCode to a ProblemDetail?', 'How is it different from a custom ErrorResponse record?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which annotation marks a class as a global exception handler for REST controllers in Spring Boot?',
      options: ['@RestController', '@RestControllerAdvice', '@ExceptionHandler', '@Service'], answer: 1,
      explanation: '@RestControllerAdvice (= @ControllerAdvice + @ResponseBody) applies its @ExceptionHandler methods to all controllers and writes return values as JSON.',
      whyWrong: ['@RestController defines endpoints, not global handlers.', '', '@ExceptionHandler goes on methods inside the advice class; alone, inside a controller, it is local to that controller.', '@Service marks business logic beans.'],
    },
    {
      difficulty: 'BASIC', question: 'A client requests /employees/500 and employee 500 does not exist. Which status code should the API return?',
      options: ['200 OK', '400 Bad Request', '500 Internal Server Error', '404 Not Found'], answer: 3,
      explanation: 'The request is valid but the resource does not exist: 404 Not Found (typically from ResourceNotFoundException).',
      whyWrong: ['200 means success; errors should not hide behind 200.', '400 is for invalid input, like a malformed body.', '500 means the server failed, not that data is missing.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What should the response body of a 500 error contain?',
      options: ['A generic message (and maybe a trace id), with the details logged on the server', 'The full stack trace so the client can debug', 'The SQL query that failed', 'Nothing; always return an empty 200'], answer: 0,
      explanation: 'Clients get a safe, generic message. Developers get the stack trace from the server logs.',
      whyWrong: ['', 'Stack traces leak internals and are a security risk.', 'SQL reveals your schema to attackers.', 'Errors must use proper status codes.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A @Transactional method saves an order and then throws a CHECKED exception (no rollbackFor configured). What happens to the saved order?',
      options: ['It is rolled back', 'It is committed', 'Spring throws IllegalStateException', 'The application shuts down'], answer: 1,
      explanation: 'Default rule: roll back on RuntimeException and Error only. A checked exception lets the transaction commit, unless rollbackFor is set.',
      whyWrong: ['That would happen for an unchecked exception or with rollbackFor.', '', 'Spring does not convert it; it just commits and rethrows the checked exception.', 'An exception in one request does not stop the application.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A user tries to register with an email that is already taken. Which status code fits best?',
      options: ['401 Unauthorized', '404 Not Found', '409 Conflict', '500 Internal Server Error'], answer: 2,
      explanation: '409 Conflict means the request conflicts with the current state of the resource, such as a duplicate unique value.',
      whyWrong: ['401 is about missing or invalid authentication.', 'Nothing is missing; the problem is a duplicate.', '', 'The server did not fail; the client sent conflicting data.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed? (Java 21)',
      code: `static int status(RuntimeException ex) {
    return switch (ex) {
        case IllegalArgumentException e -> 400;
        case IllegalStateException e -> 409;
        default -> 500;
    };
}
// main:
System.out.println(status(new NumberFormatException("x"))
        + " " + status(new NullPointerException()));`,
      options: ['500 500', '400 500', '400 409', 'Compilation error'], answer: 1,
      explanation: 'NumberFormatException is a subclass of IllegalArgumentException, so it matches the first case (400). NullPointerException matches neither specific case, so default gives 500.',
      whyWrong: ['Pattern cases match subclasses too, so NumberFormatException → 400.', '', 'NullPointerException is not an IllegalStateException.', 'The switch is valid Java 21.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you compile this mapping method? (Java 21)',
      code: `static int status(RuntimeException ex) {
    return switch (ex) {
        case RuntimeException e -> 500;
        case IllegalArgumentException e -> 400;
    };
}`,
      options: ['Compiles; IllegalArgumentException gives 400', 'Compiles; everything gives 500', 'Compilation error: this case label is dominated by a preceding case label', 'Compilation error: missing default'], answer: 2,
      explanation: 'Like catch blocks, pattern cases must go from specific to general. RuntimeException already covers IllegalArgumentException, so the second case is unreachable. (No default is needed because RuntimeException e covers every possible value.)',
      whyWrong: ['The second case can never be reached, so it does not compile.', 'javac rejects dominated cases instead of silently ignoring them.', '', 'case RuntimeException e already makes the switch exhaustive.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In one @RestControllerAdvice there are handlers for RuntimeException and for ResourceNotFoundException (which extends RuntimeException). A ResourceNotFoundException is thrown. Which handler runs?',
      options: ['The RuntimeException handler, because it is more general', 'Both, in order', 'Spring fails at startup with an ambiguity error', 'The ResourceNotFoundException handler, because it is the closest match'], answer: 3,
      explanation: 'Spring\'s ExceptionHandlerMethodResolver sorts matching handlers by how close the declared exception type is to the thrown one (ExceptionDepthComparator) and picks the closest.',
      whyWrong: ['Spring prefers the most specific type, like the catch rule but chosen automatically.', 'Only one handler handles an exception.', 'Ambiguity errors happen only when two methods declare the same exact type in one advice.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Your repository, service and controller each catch an exception, log it with log.error(...), and rethrow. What is the main problem?',
      options: ['The same error is logged three times, making logs noisy and alerts misleading', 'Rethrowing is not allowed in Spring', 'The exception becomes checked', 'It improves debugging, so there is no problem'], answer: 0,
      explanation: 'Log-and-rethrow duplicates entries. Log once, where the exception is handled (usually the global handler), with the full cause chain.',
      whyWrong: ['', 'Rethrowing is normal Java and works in Spring.', 'Rethrowing does not change checked/unchecked status.', 'Three copies of the same stack trace make debugging harder, not easier.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about ProblemDetail in Spring 6 is correct?',
      options: ['It is a Spring Boot 2 annotation for logging', 'It replaces the need for HTTP status codes', 'It implements the RFC 9457 (formerly RFC 7807) standard error body with type, title, status, detail and instance, served as application/problem+json', 'It only works with WebFlux'], answer: 2,
      explanation: 'ProblemDetail is a class (Spring Framework 6 / Boot 3) representing the standard "Problem Details for HTTP APIs" format. You can add custom fields with setProperty().',
      whyWrong: ['It is a class in Spring 6, not a Boot 2 annotation, and has nothing to do with logging.', 'The status code is still sent; ProblemDetail also repeats it in the body.', '', 'It works with both Spring MVC and WebFlux.'],
    },
  ],
  keyDefinitions: [
    { term: 'Layered exception handling', meaning: 'Repository wraps technical errors, service throws domain exceptions, controller stays clean, global handler builds responses.' },
    { term: '@RestControllerAdvice', meaning: 'A Spring bean whose @ExceptionHandler methods apply to all controllers and return JSON.' },
    { term: '@ExceptionHandler', meaning: 'Marks a method that handles a given exception type and returns the error response.' },
    { term: 'ResponseEntity', meaning: 'Spring type holding the HTTP status, headers and body of a response.' },
    { term: 'ProblemDetail', meaning: 'Spring 6 class for the RFC 9457/7807 standard error JSON (type, title, status, detail, instance).' },
    { term: 'rollbackFor', meaning: '@Transactional attribute that adds exception types (e.g. checked ones) that should trigger rollback.' },
  ],
  importantNotes: [
    'Throw in services, handle once in @RestControllerAdvice; no try/catch in controllers for business errors.',
    'Map exceptions to codes: not found 404, invalid input 400, duplicate/conflict 409, unexpected 500.',
    'Same error JSON shape everywhere: timestamp, status, error, message, path (or ProblemDetail).',
    'Never send stack traces or internal messages to clients; log them on the server.',
    'Log once: 4xx at WARN/INFO without stack, 5xx at ERROR with stack.',
    '@Transactional rolls back on unchecked exceptions by default, not on checked ones (use rollbackFor).',
    'The Spring code in this lesson is illustrative; the runnable example simulates it in plain Java.',
  ],
  quickRevision: [
    'Repository → wrap SQLException; Service → throw ResourceNotFoundException; Controller → nothing; Advice → ResponseEntity + status.',
    '@RestControllerAdvice + @ExceptionHandler(X.class) → ResponseEntity.status(404).body(error).',
    'Most specific handler wins; keep an Exception.class fallback.',
    'Best practices: meaningful custom exceptions, keep the cause, consistent body, correct codes, log once, no stack traces to clients, mind rollback rules.',
  ],
}
