export type InterviewCategory =
  | 'Java Fundamentals' | 'OOP' | 'Collections' | 'HashMap Internals' | 'Exception Handling' | 'Java 8'
  | 'Multithreading' | 'JVM' | 'SQL' | 'JDBC' | 'Spring' | 'Spring Boot' | 'Hibernate' | 'Microservices' | 'REST API'

export interface InterviewQuestion {
  id: string
  category: InterviewCategory
  experience: 1 | 2 | 3 | 4 | 5
  question: string
  answer: string
  simple: string
  example: string
  code?: string
  followUps: string[]
  /** keywords a good answer should mention — used by mock-interview evaluation */
  keywords: string[]
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q-jdk-jre-jvm', category: 'Java Fundamentals', experience: 1,
    question: 'What is the difference between JDK, JRE and JVM?',
    answer: 'JVM executes bytecode and is platform dependent. JRE = JVM + core libraries needed to run Java applications. JDK = JRE + development tools such as javac, jar, javadoc and jdb. JDK ⊃ JRE ⊃ JVM.',
    simple: 'JVM is the engine, JRE is the car, JDK is the car factory.',
    example: 'On a developer laptop we install JDK 21; the Docker image for a Spring Boot service uses a JRE-style base image to stay small.',
    followUps: ['Is JVM platform independent?', 'What is JIT?', 'What changed about the JRE in Java 11?'],
    keywords: ['bytecode', 'javac', 'libraries', 'tools', 'platform'],
  },
  {
    id: 'q-equals-hashcode', category: 'Collections', experience: 2,
    question: 'What is the contract between equals() and hashCode()?',
    answer: 'If two objects are equal according to equals(), they must return the same hashCode(). Unequal objects may share a hash code (collision). If you override equals you must override hashCode, otherwise hash-based collections (HashMap, HashSet) break — equal keys land in different buckets.',
    simple: 'Same object "identity card" (equals) → must have the same "locker number" (hashCode).',
    example: 'An Employee used as a HashMap key with equals on id but no hashCode → map.get(new Employee(1)) returns null.',
    code: `@Override public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Employee e)) return false;
    return id == e.id;
}
@Override public int hashCode() { return Objects.hash(id); }`,
    followUps: ['What happens if hashCode always returns 1?', 'Why should keys be immutable?'],
    keywords: ['equal', 'same hashcode', 'override', 'hashmap', 'bucket', 'collision'],
  },
  {
    id: 'q-hashmap-internal', category: 'HashMap Internals', experience: 3,
    question: 'Explain the internal working of HashMap.',
    answer: 'HashMap stores entries in an array of buckets (default capacity 16, load factor 0.75). put(k,v): compute k.hashCode(), spread it (h ^ h>>>16), index = hash & (n-1). If the bucket is empty, store a Node; otherwise walk the chain using equals() — replace the value if key matches, else append. Since Java 8, when a bucket has more than 8 nodes (and capacity ≥ 64) the list becomes a red-black tree, making worst case O(log n). When size > capacity × load factor, the table doubles (resize/rehash). get(k) repeats the hash → index → equals lookup.',
    simple: 'Like a post office with numbered boxes: the hash decides the box; inside the box you check names one by one.',
    example: 'Caching product details by productId in an e-commerce service.',
    followUps: ['Why is capacity a power of two?', 'What is treeification threshold?', 'Is HashMap thread-safe? What do you use instead?', 'Can HashMap have a null key?'],
    keywords: ['bucket', 'hashcode', 'equals', 'index', 'collision', 'load factor', 'resize', 'tree'],
  },
  {
    id: 'q-checked-unchecked', category: 'Exception Handling', experience: 1,
    question: 'What is the difference between checked and unchecked exceptions?',
    answer: 'Checked exceptions (subclasses of Exception but not RuntimeException, e.g. IOException, SQLException) are checked at compile time — you must catch them or declare them with throws. Unchecked exceptions (RuntimeException and subclasses, e.g. NullPointerException, IllegalArgumentException) are not checked by the compiler and usually indicate programming bugs.',
    simple: 'Checked = the compiler forces you to plan for it (like carrying an umbrella when rain is forecast). Unchecked = mistakes you should fix in code.',
    example: 'In Spring Boot we usually throw custom unchecked exceptions like ResourceNotFoundException and convert them to HTTP 404 in a @RestControllerAdvice.',
    followUps: ['Is Error checked or unchecked?', 'Why does Spring prefer unchecked exceptions?', 'Does @Transactional roll back on checked exceptions?'],
    keywords: ['compile', 'runtimeexception', 'throws', 'catch', 'ioexception', 'nullpointer'],
  },
  {
    id: 'q-stream-map-flatmap', category: 'Java 8', experience: 2,
    question: 'What is the difference between map() and flatMap()?',
    answer: 'map() transforms each element into exactly one element (one-to-one). flatMap() transforms each element into a stream and then flattens all those streams into a single stream (one-to-many). Use flatMap when each element contains a collection.',
    simple: 'map: each box gets a new label. flatMap: open every box and pour everything onto one table.',
    example: 'Getting all skills of all employees: employees.stream().flatMap(e -> e.getSkills().stream()).distinct().toList().',
    code: `List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3));
List<Integer> flat = nested.stream().flatMap(List::stream).toList(); // [1, 2, 3]`,
    followUps: ['Difference between intermediate and terminal operations?', 'What is lazy evaluation in streams?'],
    keywords: ['one-to-one', 'flatten', 'stream', 'one-to-many', 'transform'],
  },
  {
    id: 'q-synchronized-volatile', category: 'Multithreading', experience: 3,
    question: 'What is the difference between synchronized and volatile?',
    answer: 'volatile guarantees visibility: writes to the variable are immediately visible to other threads and prevent certain reorderings, but it does not make compound actions (count++) atomic. synchronized provides both mutual exclusion (only one thread runs the block at a time per lock) and visibility (happens-before on lock release/acquire).',
    simple: 'volatile = everyone reads the same notice board. synchronized = only one person can write on the board at a time.',
    example: 'A volatile boolean running flag to stop a worker thread; synchronized or AtomicInteger for a shared counter.',
    followUps: ['What is happens-before?', 'When would you use AtomicInteger?', 'What is a ReentrantLock?'],
    keywords: ['visibility', 'atomic', 'lock', 'mutual exclusion', 'thread', 'happens-before'],
  },
  {
    id: 'q-ioc-di', category: 'Spring', experience: 1,
    question: 'What is IoC and Dependency Injection in Spring?',
    answer: 'Inversion of Control means the framework, not your code, creates and manages objects (beans) and their lifecycle. Dependency Injection is how IoC is implemented: Spring supplies a bean\'s dependencies via constructor, setter or field injection. This gives loose coupling and easy testing.',
    simple: 'Instead of cooking yourself, you order food: the restaurant (Spring) prepares and delivers what you need.',
    example: 'EmployeeService receives EmployeeRepository through its constructor; in tests we pass a mock.',
    code: `@Service
public class EmployeeService {
    private final EmployeeRepository repo;
    public EmployeeService(EmployeeRepository repo) { this.repo = repo; }
}`,
    followUps: ['Constructor vs field injection?', 'BeanFactory vs ApplicationContext?', 'What are bean scopes?'],
    keywords: ['container', 'bean', 'inject', 'constructor', 'loose coupling', 'framework'],
  },
  {
    id: 'q-springboot-flow', category: 'Spring Boot', experience: 2,
    question: 'Explain the flow of a REST request in a Spring Boot application.',
    answer: 'The request hits the embedded Tomcat, passes through servlet filters (e.g. Spring Security), reaches DispatcherServlet, which uses HandlerMapping to find the @RestController method. Arguments are bound (@PathVariable, @RequestBody with Jackson, @Valid validation). The controller calls the @Service (business logic, @Transactional), which calls the @Repository (Spring Data JPA → Hibernate → JDBC → DB). The result returns up the chain; Jackson converts the DTO to JSON; exceptions are handled by @RestControllerAdvice.',
    simple: 'Reception (controller) → manager (service) → store room (repository) → shelf (database), and the answer comes back the same way.',
    example: 'GET /api/employees/5 → EmployeeController.get(5) → EmployeeService.findById → EmployeeRepository.findById → SELECT ... WHERE id=5.',
    followUps: ['What is DispatcherServlet?', 'Where do you put @Transactional and why?', 'Why use DTOs instead of entities in responses?'],
    keywords: ['dispatcherservlet', 'controller', 'service', 'repository', 'json', 'tomcat', 'filter'],
  },
  {
    id: 'q-circuit-breaker', category: 'Microservices', experience: 4,
    question: 'What is a circuit breaker and how does Resilience4j implement it?',
    answer: 'A circuit breaker stops calling a failing downstream service to prevent cascading failures. States: CLOSED (calls pass; failures counted over a sliding window), OPEN (calls fail fast / fallback after the failure-rate threshold is crossed, for waitDurationInOpenState), HALF_OPEN (a few trial calls; success → CLOSED, failure → OPEN). In Resilience4j you configure it in application.yml and annotate with @CircuitBreaker(name, fallbackMethod).',
    simple: 'Like the electrical fuse at home: if something goes wrong, it cuts power to protect the rest of the house, then tries again later.',
    example: 'Order service calls Payment service; when Payment is down, Order returns "payment pending" from a fallback instead of hanging threads.',
    followUps: ['Difference between Retry and Circuit Breaker?', 'What is Bulkhead?', 'How do you monitor circuit breaker state?'],
    keywords: ['closed', 'open', 'half', 'fallback', 'threshold', 'cascading'],
  },
  {
    id: 'q-put-patch', category: 'REST API', experience: 2,
    question: 'What is the difference between PUT and PATCH? Which HTTP methods are idempotent?',
    answer: 'PUT replaces the whole resource with the request body; PATCH applies a partial update. GET, PUT, DELETE, HEAD and OPTIONS are idempotent (repeating them gives the same server state). POST is not idempotent; PATCH is not guaranteed idempotent.',
    simple: 'PUT = rewrite the whole form. PATCH = fix only one field on the form.',
    example: 'PUT /employees/5 with full JSON; PATCH /employees/5 with {"salary": 90000}.',
    followUps: ['Which status code for successful creation?', 'How do you make POST idempotent (idempotency key)?'],
    keywords: ['replace', 'partial', 'idempotent', 'post', 'get', 'delete'],
  },
  {
    id: 'q-sql-joins', category: 'SQL', experience: 1,
    question: 'Explain INNER JOIN vs LEFT JOIN with an example.',
    answer: 'INNER JOIN returns only rows that match in both tables. LEFT JOIN returns all rows from the left table plus matching rows from the right table; unmatched right-side columns are NULL.',
    simple: 'INNER = only students who have a class. LEFT = all students, and their class if they have one.',
    example: 'List all departments including those with no employees → departments LEFT JOIN employees.',
    code: `SELECT d.name, COUNT(e.id) AS employees
FROM department d
LEFT JOIN employee e ON e.dept_id = d.id
GROUP BY d.name;`,
    followUps: ['Find the 2nd highest salary.', 'WHERE vs HAVING?', 'What is a self join?'],
    keywords: ['match', 'both', 'all rows', 'left', 'null'],
  },
  {
    id: 'q-n-plus-one', category: 'Hibernate', experience: 3,
    question: 'What is the N+1 select problem and how do you fix it?',
    answer: 'Loading N parent entities with one query and then lazily loading each parent\'s association triggers N extra queries. Fixes: JOIN FETCH in JPQL, @EntityGraph, batch fetching (@BatchSize / hibernate.default_batch_fetch_size), or DTO projections.',
    simple: 'Asking the shopkeeper for 10 items one trip at a time instead of giving the full list once.',
    example: 'Listing 100 orders with their customers produced 101 queries; @EntityGraph(attributePaths="customer") reduced it to 1.',
    followUps: ['Lazy vs Eager fetching?', 'What is LazyInitializationException?'],
    keywords: ['lazy', 'join fetch', 'entitygraph', 'queries', 'batch'],
  },
]

export const INTERVIEW_CATEGORIES = Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.category)))
