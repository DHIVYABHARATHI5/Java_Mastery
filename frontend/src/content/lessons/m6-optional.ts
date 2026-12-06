import type { Lesson } from '../types'

export const optional: Lesson = {
  slug: 'm6-optional',
  javaVersion: 'Java 8+ (or/stream/ifPresentOrElse in 9, orElseThrow() in 10, isEmpty in 11)',
  readMinutes: 22,
  kidExplanation:
    'Imagine your mother gives you a lunch box every morning. Some days there is food inside, some days it is empty because there was no time to cook. The box is always there, so you never grab at thin air. You just open it and check. Optional is that lunch box: a method gives you a box that either has a value inside or is empty, so you remember to check instead of crashing.',
  simplerExplanation:
    'Optional is a wrapper that says "there may or may not be a value here". Instead of getting null (nothing at all, which crashes your program when you touch it), you get a box and the box tells you if it is empty. Another example: a parcel locker at a mall. You get a locker number. The locker might contain your parcel or might be empty if it has not arrived yet. You open the locker and check; you never trip over a missing parcel.',
  definition:
    'java.util.Optional<T> is a final, immutable container that holds either one non-null value or nothing (empty). It is meant mainly as a method RETURN type, to make "no result" explicit and force callers to handle it. You create it with Optional.of(value), Optional.ofNullable(maybeNull) or Optional.empty(), and use it with methods such as isPresent, ifPresent, orElse, orElseGet, orElseThrow, map, flatMap and filter. Primitive versions OptionalInt, OptionalLong and OptionalDouble exist for number results (e.g. IntStream.max()).',
  why: [
    'NullPointerException is the most common runtime error in Java. Returning Optional instead of null reminds callers that a value may be missing.',
    'The method signature documents the contract: Optional<User> findByEmail(String email) clearly says "you might get no user".',
    'map / flatMap / filter let you chain steps safely without nested if (x != null) checks.',
    'orElse, orElseGet and orElseThrow give one clean place to decide what happens when the value is absent (default value or a meaningful exception).',
    'Spring Data JPA\'s CrudRepository.findById returns Optional<T>, and stream terminal operations like findFirst, max and min return Optional, so every Java developer meets it daily.',
  ],
  realWorld: {
    title: 'Searching for a booking by PNR',
    text: 'You enter a PNR number on a railway site. Either the booking exists, or "No booking found" is shown. The site never shows a blank page or crashes. In code: bookingRepository.findByPnr(pnr) returns Optional<Booking>. The controller does .map(BookingDto::from).orElseThrow(() -> new ResourceNotFoundException("PNR " + pnr + " not found")), and the user sees a clean 404 message instead of a server error.',
  },
  internal: [
    'Optional is a final class with one field (value). Optional.empty() returns a single shared EMPTY instance whose value is null. Optional.of(v) throws NullPointerException immediately if v is null; Optional.ofNullable(v) returns EMPTY for null.',
    'Optional is immutable: map, filter, flatMap and or never change the original, they return a new Optional (or the same EMPTY).',
    'map(f): if empty → empty; otherwise apply f and wrap the result with ofNullable. So if f returns null, you get an empty Optional, not Optional(null). This is why map chains are null-safe.',
    'flatMap(f): f must itself return an Optional; flatMap returns that Optional directly instead of wrapping it again (map would give Optional<Optional<T>>).',
    'filter(p): if a value is present and p.test(value) is true → same Optional; otherwise empty.',
    'orElse(other) takes an already computed value (eager). orElseGet(supplier) and orElseThrow(supplier) call the supplier only when empty (lazy). See the Supplier lesson for the eager vs lazy demonstration.',
    'Later additions: ifPresentOrElse, or(Supplier<Optional>) and stream() in Java 9; no-arg orElseThrow() in Java 10 (same as get(), but with a clearer name); isEmpty() in Java 11.',
    'Optional is a value-based class and does not implement Serializable. It is not designed for fields, parameters or collections; using it there adds an extra object and makes JPA/Jackson mapping awkward.',
  ],
  syntax: {
    code: `Optional<T> a = Optional.of(value);          // value must not be null
Optional<T> b = Optional.ofNullable(maybe);  // null → empty
Optional<T> c = Optional.empty();

opt.isPresent();  opt.isEmpty();             // isEmpty: Java 11
opt.ifPresent(v -> ...);
opt.ifPresentOrElse(v -> ..., () -> ...);    // Java 9

opt.orElse(defaultValue);                    // eager
opt.orElseGet(() -> computeDefault());       // lazy
opt.orElseThrow(() -> new NotFoundException("..."));
opt.orElseThrow();                           // Java 10, NoSuchElementException

opt.map(T::getX)          // Optional<X>
   .flatMap(X::findY)     // findY returns Optional<Y>
   .filter(y -> ...)      // keep only if condition true
   .or(() -> other)       // Java 9: fallback Optional
   .stream();             // Java 9: Stream of 0 or 1 element`,
    note: 'Use Optional as a return type. Prefer map/orElse... chains over isPresent() + get().',
  },
  example: {
    title: 'A repository-style findById with map, flatMap, filter, or, stream and orElseThrow',
    code: `import java.util.List;
import java.util.Map;
import java.util.Optional;

public class OptionalDemo {
    static class ResourceNotFoundException extends RuntimeException {
        ResourceNotFoundException(String message) { super(message); }
    }

    record Address(String city) {}

    record Employee(long id, String name, Address address, String email) {
        Optional<String> findEmail() { return Optional.ofNullable(email); }
    }

    static final Map<Long, Employee> DB = Map.of(
            1L, new Employee(1, "Asha", new Address("Chennai"), "asha@corp.com"),
            2L, new Employee(2, "Ravi", null, null));

    // Like Spring Data's repository.findById(id)
    static Optional<Employee> findById(long id) {
        return Optional.ofNullable(DB.get(id));
    }

    // Like a service method: absent -> 404 exception
    static Employee getEmployee(long id) {
        return findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found"));
    }

    public static void main(String[] args) {
        Optional<Employee> found = findById(1);
        Optional<Employee> notFound = findById(9);
        System.out.println("isPresent: " + found.isPresent() + ", isEmpty: " + notFound.isEmpty());

        found.ifPresent(e -> System.out.println("Found " + e.name()));
        notFound.ifPresentOrElse(
                e -> System.out.println("Found " + e.name()),
                () -> System.out.println("No employee with id 9"));

        // map: safely walk a chain where any link may be null
        String city1 = findById(1).map(Employee::address).map(Address::city).orElse("Unknown");
        String city2 = findById(2).map(Employee::address).map(Address::city).orElse("Unknown");
        System.out.println("Cities: " + city1 + ", " + city2);

        // flatMap: the mapper already returns an Optional
        String email = findById(2).flatMap(Employee::findEmail).orElse("no-email");
        System.out.println("Ravi's email: " + email);

        // filter: keep the value only if it matches
        boolean isChennai = findById(1)
                .map(Employee::address)
                .filter(a -> a.city().equals("Chennai"))
                .isPresent();
        System.out.println("Asha in Chennai? " + isChennai);

        // or (Java 9): fall back to ANOTHER Optional
        String name = findById(9).or(() -> findById(1)).map(Employee::name).orElse("nobody");
        System.out.println("Fallback: " + name);

        // stream (Java 9): 0 or 1 element, perfect with flatMap
        List<String> names = List.of(1L, 9L, 2L).stream()
                .map(OptionalDemo::findById)
                .flatMap(Optional::stream)
                .map(Employee::name)
                .toList();
        System.out.println("Existing: " + names);

        try {
            getEmployee(9);
        } catch (ResourceNotFoundException ex) {
            System.out.println("404 -> " + ex.getMessage());
        }
    }
}`,
    output: `isPresent: true, isEmpty: true
Found Asha
No employee with id 9
Cities: Chennai, Unknown
Ravi's email: no-email
Asha in Chennai? true
Fallback: Asha
Existing: [Asha, Ravi]
404 -> Employee 9 not found`,
    lineByLine: [
      { lines: '6-8', text: 'A custom unchecked exception, like the ResourceNotFoundException used in Spring Boot projects to return 404.' },
      { lines: '10-14', text: 'Records (Java 16) for Address and Employee. Ravi will have a null address and a null email. findEmail() returns Optional instead of null.' },
      { lines: '16-18', text: 'A fake "database": an immutable Map with two employees.' },
      { lines: '21-23', text: 'findById returns Optional. DB.get(id) may be null, so ofNullable turns null into Optional.empty().' },
      { lines: '26-29', text: 'A service-style method: return the employee or throw ResourceNotFoundException. The exception object is created only if the Optional is empty.' },
      { lines: '34', text: 'isPresent() is true for id 1; isEmpty() (Java 11) is true for id 9.' },
      { lines: '36', text: 'ifPresent runs the Consumer only when a value exists.' },
      { lines: '37-39', text: 'ifPresentOrElse (Java 9) has one action for "present" and one Runnable for "empty".' },
      { lines: '42', text: 'map(Employee::address) → Optional<Address>, map(Address::city) → Optional<String>. Asha has a city: "Chennai".' },
      { lines: '43', text: 'Ravi\'s address is null, so the first map gives an empty Optional and the second map is skipped. orElse supplies "Unknown". No NullPointerException.' },
      { lines: '47', text: 'findEmail already returns Optional<String>, so flatMap is used. With map you would get Optional<Optional<String>>.' },
      { lines: '51-54', text: 'filter keeps the address only if the city is Chennai. isPresent() turns the result into a boolean.' },
      { lines: '58', text: 'or (Java 9) takes a Supplier<Optional>: id 9 is empty, so it falls back to findById(1).' },
      { lines: '62-66', text: 'Each id becomes an Optional<Employee>. flatMap(Optional::stream) (Java 9) turns each Optional into a stream of 0 or 1 elements, so empty ones disappear. toList() is Java 16.' },
      { lines: '69-73', text: 'getEmployee(9) throws ResourceNotFoundException; in Spring Boot a @ControllerAdvice would turn it into an HTTP 404.' },
    ],
  },
  execution: [
    'findById(1) → DB.get(1) is Asha → Optional[Asha]. findById(9) → DB.get(9) is null → Optional.empty.',
    'isPresent / isEmpty print true, true. ifPresent prints "Found Asha". ifPresentOrElse on the empty Optional runs the Runnable: "No employee with id 9".',
    'City for id 1: Optional[Asha] → map(address) → Optional[Address[Chennai]] → map(city) → Optional[Chennai] → "Chennai".',
    'City for id 2: Optional[Ravi] → map(address) returns null → becomes empty → map(city) skipped → orElse gives "Unknown".',
    'Email for id 2: flatMap(findEmail) returns Optional.empty (email is null) → "no-email".',
    'filter on Asha\'s address: city equals "Chennai" → the Optional stays non-empty → true.',
    'findById(9).or(...) → empty, so the supplier runs and returns Optional[Asha] → map(name) → "Asha".',
    'Stream of ids 1, 9, 2 → Optional[Asha], empty, Optional[Ravi] → flatMap(Optional::stream) → Asha, Ravi → [Asha, Ravi].',
    'getEmployee(9): orElseThrow calls the supplier, which builds the exception with the message "Employee 9 not found"; it is caught and printed.',
  ],
  diagram: {
    title: 'Optional as a box, and a null-safe map chain',
    ascii: `   Optional.of("Asha")      Optional.empty()     Optional.ofNullable(x)
   ┌──────────┐             ┌──────────┐         x != null → [ x ]
   │  "Asha"  │             │          │         x == null → [   ]
   └──────────┘             └──────────┘

  findById(2)        map(address)       map(city)        orElse("Unknown")
  [ Ravi ] ───────▶ [   ] (null→empty) ───▶ [   ] (skipped) ───▶ "Unknown"

  findById(1)        map(address)       map(city)        orElse("Unknown")
  [ Asha ] ───────▶ [ Address ] ──────▶ [ "Chennai" ] ───▶ "Chennai"

  map vs flatMap:
  map(e -> e.findEmail())     → Optional<Optional<String>>   (box in a box)
  flatMap(e -> e.findEmail()) → Optional<String>             (one box)

  Spring Boot:  repo.findById(id) ──▶ map(toDto) ──▶ orElseThrow(404)`,
  },
  mistakes: [
    { mistake: 'Calling get() without checking: repo.findById(id).get().', fix: 'On an empty Optional this throws NoSuchElementException, which is just a different crash. Use orElseThrow(() -> new ResourceNotFoundException(...)), orElse, or map chains.' },
    { mistake: 'Writing if (opt.isPresent()) { return opt.get(); } else { return null; }.', fix: 'That is the old null check with extra steps. Use return opt.orElse(null) only at boundaries that require null; otherwise keep the Optional or use map/orElse.' },
    { mistake: 'Using Optional.of(value) when the value can be null.', fix: 'Optional.of(null) throws NullPointerException. Use Optional.ofNullable for values that may be null.' },
    { mistake: 'Using Optional as a field in an entity/DTO or as a method parameter: void update(Optional<String> name).', fix: 'Optional is designed for return types. It is not Serializable and JPA does not map Optional fields. For parameters use overloading or a nullable parameter; for fields use a nullable field with a getter that returns Optional if helpful.' },
    { mistake: 'Returning Optional<List<Order>> or Optional<Map<...>>.', fix: 'Return an empty collection (List.of(), Collections.emptyList()) instead. An empty list already means "nothing found".' },
    { mistake: 'Returning null from a method declared to return Optional.', fix: 'That defeats the purpose and causes NPEs in callers. Always return Optional.empty().' },
    { mistake: 'Using orElse with an expensive call, e.g. orElse(createDefaultUser()).', fix: 'orElse evaluates its argument every time. Use orElseGet(() -> createDefaultUser()).' },
  ],
  realTimeUsage: [
    'Spring Data JPA: CrudRepository.findById(ID) returns Optional<T>. Typical service code: return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found")); with @ResponseStatus(HttpStatus.NOT_FOUND) on the exception or a @ControllerAdvice handler producing 404.',
    'Derived query methods can return Optional too: Optional<User> findByEmail(String email); used for login and duplicate checks.',
    'Entity → DTO in one line: repo.findById(id).map(EmployeeMapper::toDto).orElseThrow(...).',
    'Spring MVC controllers can accept Optional for optional request parameters (@RequestParam Optional<String> sort); this is a framework convenience, but in your own service methods prefer plain parameters.',
    'Streams return Optional from findFirst, findAny, min, max and reduce(BinaryOperator): employees.stream().max(Comparator.comparing(Employee::getSalary)).',
    'Spring Security: a common pattern is Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication()).map(Authentication::getName) to read the current username without null checks.',
  ],
  interview: [
    {
      q: 'What is Optional and why was it introduced in Java 8?',
      a: 'Optional<T> is a container that holds either one non-null value or nothing. It was introduced to give methods a clear way to say "there may be no result" instead of returning null, so callers are forced to handle the empty case and NullPointerExceptions are reduced. It is intended mainly as a return type, and it supports functional-style handling with map, flatMap, filter, orElse, orElseGet and orElseThrow.',
      followUps: ['Does Optional remove all NullPointerExceptions?', 'Where should you NOT use Optional?'],
    },
    {
      q: 'What is the difference between Optional.of, ofNullable and empty?',
      a: 'Optional.of(value) wraps a value that must not be null and throws NullPointerException immediately if it is null (so bugs show up early). Optional.ofNullable(value) returns an empty Optional when the value is null, otherwise wraps it; use it when converting legacy nullable results. Optional.empty() returns the empty instance directly.',
      followUps: ['What does map do if the mapper returns null?', 'Is Optional.empty() a new object every time?'],
    },
    {
      q: 'What is the difference between map and flatMap on Optional?',
      a: 'map applies a function that returns a plain value and wraps the result in an Optional (empty if the result is null). flatMap applies a function that already returns an Optional and does not wrap it again. If you use map with a function returning Optional<String>, you get Optional<Optional<String>>; flatMap flattens it to Optional<String>.',
      followUps: ['What does Optional.stream() (Java 9) do?', 'How is this similar to Stream.flatMap?'],
    },
    {
      q: 'How do you handle findById in a Spring Boot service, and what are common Optional anti-patterns?',
      a: 'Call repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("... " + id)), and map the exception to 404 with @ResponseStatus or a @ControllerAdvice. Optionally map to a DTO first with .map(Mapper::toDto). Anti-patterns: calling get() without checking, isPresent() + get() instead of orElse/map, Optional fields in entities or DTOs, Optional method parameters, Optional<List<T>> instead of an empty list, returning null from an Optional method, and orElse with expensive arguments instead of orElseGet.',
      followUps: ['Why is Optional not Serializable?', 'What is the difference between getById/getReferenceById and findById in Spring Data JPA?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the main purpose of Optional?',
      options: ['To make code run faster', 'To replace all collections', 'To make a possibly missing value explicit and help avoid NullPointerException', 'To store multiple values'], answer: 2,
      explanation: 'Optional signals "a value may be absent" in the method signature and gives safe ways to handle it.',
      whyWrong: ['It actually adds a small object; speed is not the goal.', 'Collections hold many values; Optional holds zero or one.', '', 'Optional holds at most one value.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens with Optional.of(null)?',
      options: ['Returns Optional.empty()', 'Throws NullPointerException', 'Returns Optional containing null', 'Compilation error'], answer: 1,
      explanation: 'Optional.of requires a non-null value and throws NullPointerException immediately. Use ofNullable for values that may be null.',
      whyWrong: ['That is what ofNullable(null) does.', '', 'An Optional can never contain null.', 'It compiles; the error is at runtime.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method creates an Optional from a value that might be null?',
      options: ['Optional.ofNullable(value)', 'Optional.of(value)', 'Optional.empty(value)', 'new Optional<>(value)'], answer: 0,
      explanation: 'ofNullable returns empty for null and a filled Optional otherwise.',
      whyWrong: ['', 'of(null) throws NullPointerException.', 'empty() takes no arguments.', 'Optional\'s constructor is private.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Optional<String> name = Optional.of("   ");
System.out.println(name.map(String::trim).filter(s -> !s.isEmpty()).orElse("N/A"));`,
      options: ['"   "', 'An empty line', 'NoSuchElementException', 'N/A'], answer: 3,
      explanation: 'trim turns "   " into "", filter rejects the empty string, so the Optional becomes empty and orElse returns "N/A".',
      whyWrong: ['map(String::trim) removes the spaces.', 'filter removes the empty string, so it is never printed.', 'orElse never throws.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'findEmail(int id) returns Optional<String>. What is the type of x?',
      code: `Optional<Integer> id = Optional.of(1);
var x = id.map(this::findEmail);`,
      options: ['Optional<String>', 'Optional<Optional<String>>', 'String', 'Optional<Integer>'], answer: 1,
      explanation: 'map wraps whatever the function returns. The function returns Optional<String>, so the result is Optional<Optional<String>>. Use flatMap to get Optional<String>.',
      whyWrong: ['That is what flatMap would give.', '', 'map always returns an Optional.', 'The mapper changes the type from Integer.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does Optional.empty().get() do?',
      options: ['Returns null', 'Returns an empty string', 'Throws NoSuchElementException', 'Throws NullPointerException'], answer: 2,
      explanation: 'get() on an empty Optional throws NoSuchElementException ("No value present"). That is why calling get() without a check is an anti-pattern.',
      whyWrong: ['Optional never returns null from get().', 'There is no default value.', '', 'The exception type is NoSuchElementException.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Optional<String> o = Optional.of("a").map(s -> null);
System.out.println(o.isPresent());`,
      options: ['false', 'true', 'NullPointerException', 'Compilation error'], answer: 0,
      explanation: 'map wraps the mapper result with ofNullable, so a null result becomes an empty Optional.',
      whyWrong: ['', 'The result is empty, not Optional(null).', 'map handles a null result safely.', 'It compiles; the lambda can return null for any reference type.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Optional<String> a = Optional.empty();
Optional<String> b = Optional.of("backup");
System.out.println(a.or(() -> b).map(String::length).orElse(0));`,
      options: ['0', 'backup', 'Compilation error', '6'], answer: 3,
      explanation: 'or (Java 9) returns the fallback Optional b because a is empty. map gives Optional[6], so 6 is printed.',
      whyWrong: ['orElse(0) is used only if the chain is empty, but or() supplied a value.', 'map(String::length) turns "backup" into its length.', 'Optional.or exists since Java 9.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which use of Optional is considered an anti-pattern?',
      options: ['Optional<User> findByEmail(String email) in a repository', '@Entity class Employee { private Optional<String> middleName; }', 'stream.max(comparator) returning Optional', 'repo.findById(id).orElseThrow(...)'], answer: 1,
      explanation: 'Optional is meant for return types. As an entity field it is not Serializable, JPA does not map it, and it adds overhead. Use a nullable field instead.',
      whyWrong: ['Returning Optional from a finder is the intended use.', '', 'This is standard JDK design.', 'This is the recommended way to handle a missing entity.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot service, what is the recommended way to load an employee and return 404 if it does not exist?',
      options: ['repo.findById(id).get()', 'repo.findById(id).orElse(null) and let the controller check for null', 'repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found")) with the exception mapped to 404', 'Catch NoSuchElementException in every controller'], answer: 2,
      explanation: 'orElseThrow creates a meaningful exception only when needed, and @ResponseStatus or a @ControllerAdvice maps it to HTTP 404 in one place.',
      whyWrong: ['get() throws a generic NoSuchElementException, usually ending up as a 500.', 'This brings null back and spreads null checks everywhere.', '', 'Duplicated handling; use one specific exception and a global handler.'],
    },
  ],
  keyDefinitions: [
    { term: 'Optional<T>', meaning: 'Immutable container holding one non-null value or nothing.' },
    { term: 'of / ofNullable / empty', meaning: 'Factories: non-null value / maybe-null value / no value.' },
    { term: 'orElse / orElseGet / orElseThrow', meaning: 'Get the value or a default (eager / lazy) or throw an exception.' },
    { term: 'map / flatMap / filter', meaning: 'Transform, transform with an Optional-returning function, or keep only if a condition holds.' },
    { term: 'or / stream / ifPresentOrElse', meaning: 'Java 9 additions: fallback Optional, 0-or-1 element stream, action for both cases.' },
    { term: 'OptionalInt / OptionalLong / OptionalDouble', meaning: 'Primitive versions returned by IntStream.max(), average() etc.; use getAsInt(), orElse(...).' },
  ],
  importantNotes: [
    'Optional is for RETURN types. Avoid it for fields, method parameters and collections.',
    'Never return null from a method that returns Optional.',
    'get() / orElseThrow() on empty → NoSuchElementException. Prefer orElseThrow with a meaningful exception.',
    'map turns a null result into empty; flatMap avoids Optional<Optional<T>>.',
    'Return an empty list instead of Optional<List<T>>.',
    'Version labels: ifPresentOrElse, or, stream → 9; orElseThrow() → 10; isEmpty → 11.',
  ],
  quickRevision: [
    'Create: of(v) (non-null), ofNullable(v), empty().',
    'Check / act: isPresent, isEmpty (11), ifPresent, ifPresentOrElse (9).',
    'Extract: orElse (eager), orElseGet (lazy), orElseThrow(supplier), orElseThrow() (10).',
    'Chain: map, flatMap, filter, or (9), stream (9).',
    'Spring Data: findById(id).orElseThrow(() -> new ResourceNotFoundException(...)) → 404.',
  ],
}
