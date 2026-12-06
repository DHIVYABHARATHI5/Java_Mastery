import type { Lesson } from '../types'

export const modernJavaCodingPractices: Lesson = {
  slug: 'm8-modern-java-coding-practices',
  javaVersion: 'Java 21 for the example (records 16, sealed 17, pattern switch 21); each practice notes its release',
  readMinutes: 24,
  kidExplanation:
    'Think of your school bag. An old, messy bag has loose papers everywhere, pens without caps that leak on your books, and empty lunch boxes nobody remembered to take out. A tidy bag has a folder for each subject, pens that click shut by themselves, and a lunch box that tells you when it is empty. You still carry the same books, but you lose fewer things and never find a surprise mess. Modern Java is the tidy bag: the same programs, but written with tools that close themselves, values that cannot be scribbled on by accident, and boxes that say "nothing here" instead of leaving you holding empty air.',
  simplerExplanation:
    'Writing modern Java means using the newer, safer tools Java has added since Java 8, instead of the long, risky ways from Java 7. Another example: cooking. An old recipe says "stir until done, and remember to turn off the stove". A modern kitchen has a timer that switches the stove off by itself (try-with-resources), labelled containers that cannot be mixed up (records and sealed types), and a fridge light that shows clearly when a shelf is empty (Optional). The food is the same, but there are fewer accidents.',
  definition:
    'Modern Java coding practices are habits that use features from Java 8 to 21 to make code shorter, safer and easier to read: immutable data (records, List.of, final), clear absence handling (Optional as a return type), expressive data processing (streams where they read better than loops), local type inference (var), closed domain models (sealed types with pattern-matching switch), text blocks, try-with-resources, java.time, fail-fast validation (Objects.requireNonNull), meaningful exceptions, and virtual threads for blocking I/O. They are judgement calls, not rules to apply blindly.',
  why: [
    'Most production bugs are not clever algorithm mistakes; they are NullPointerExceptions, shared mutable state, leaked connections, wrong dates and copy-paste errors in equals/hashCode. Modern features remove whole classes of these bugs.',
    'Less boilerplate means reviewers read the business logic instead of 60 lines of getters, setters and hand-written equals().',
    'Immutable objects are automatically thread-safe and safe to share, cache and use as map keys.',
    'The compiler becomes your reviewer: exhaustive switches over sealed types and records with validated constructors catch mistakes at compile time or object-creation time.',
    'Interviewers for Java 17/21 roles expect you to recognise old-style code and explain how you would modernise it, and Spring Boot 3 itself requires Java 17+.',
  ],
  realWorld: {
    title: 'Renovating an old house',
    text: 'An old house still stands, but the wiring has no fuses, the doors have no locks and the water pipes leak behind the walls. Renovation does not change what a house is for. You add fuses (validation in constructors), locks (immutability), a meter that shows "no water" instead of silently failing (Optional), and taps that close on their own (try-with-resources). In software this is refactoring: the program does the same job, but it is safer to live in and cheaper to maintain.',
  },
  internal: [
    'Records (Java 16) generate a canonical constructor, private final fields, accessors, equals(), hashCode() and toString() from the components, so equality is by value and cannot drift out of sync when a field is added. A compact constructor (Order { ... }) runs validation before the fields are assigned.',
    'List.of / Map.of / Set.of (Java 9) and List.copyOf (Java 10) return unmodifiable collections: add/put throw UnsupportedOperationException, null elements are rejected, and Map.of rejects duplicate keys. Collections.unmodifiableList, by contrast, is only a read-only view of a list that can still change underneath.',
    'Optional is a small wrapper object. It was designed as a method return type that forces the caller to think about "no result". It is not Serializable, adds an allocation, and is discouraged for fields, parameters and collections.',
    'try-with-resources (Java 7, effectively final resources since Java 9) compiles into a finally block that calls close() in reverse order and keeps the original exception, adding any close() failure as a suppressed exception.',
    'String concatenation with + inside a loop creates a new String on every iteration (O(n squared) copying for long strings). StringBuilder appends into one growing buffer. Outside loops, + is fine: since Java 9 it compiles to an efficient invokedynamic call.',
    'java.time types (LocalDate, Instant, Duration; Java 8) are immutable and thread-safe. java.util.Date is mutable, and SimpleDateFormat is not thread-safe, a classic source of bugs in shared static formatters.',
    'var (Java 10) is compile-time inference only: the variable still has one fixed static type. It is allowed only for local variables with an initializer (and lambda parameters since Java 11), never for fields, parameters or return types.',
  ],
  syntax: {
    code: `// BEFORE: Java 7 style (compiles, but full of traps)
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.*;

public class OrderReportOld {
    public static final int PENDING = 0, SHIPPED = 1, CANCELLED = 2;

    static class Order {
        private String id;
        private String customer;
        private double amount;
        private int status;          // 0, 1 or 2 ... hopefully
        private Date shippedOn;      // only meaningful when SHIPPED
        private String reason;       // only meaningful when CANCELLED

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getCustomer() { return customer; }
        public void setCustomer(String c) { this.customer = c; }
        public double getAmount() { return amount; }
        public void setAmount(double a) { this.amount = a; }
        public int getStatus() { return status; }
        public void setStatus(int s) { this.status = s; }
        public Date getShippedOn() { return shippedOn; }
        public void setShippedOn(Date d) { this.shippedOn = d; }
        public String getReason() { return reason; }
        public void setReason(String r) { this.reason = r; }

        @Override public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof Order)) return false;
            Order other = (Order) o;
            return id != null ? id.equals(other.id) : other.id == null;
        }   // forgot customer, amount, status...
        @Override public int hashCode() { return id != null ? id.hashCode() : 0; }
    }

    static String label(Order o) {
        String label;
        switch (o.getStatus()) {
            case PENDING:
                label = "waiting to ship";
                break;
            case SHIPPED:
                label = "shipped on " + new SimpleDateFormat("yyyy-MM-dd").format(o.getShippedOn());
                break;
            case CANCELLED:
                label = "cancelled: " + o.getReason();
                break;
            default:
                label = null;   // caller will get a surprise
        }
        return label;
    }

    static Order findById(List<Order> orders, String id) {
        for (Order o : orders) {
            if (o.getId().equals(id)) return o;
        }
        return null;   // every caller must remember to check
    }

    static String report(List<Order> orders) {
        String out = "";
        for (Order o : orders) {
            out += o.getId() + " " + o.getCustomer() + " -> " + label(o) + "\\n";  // new String each time
        }
        return out;
    }
}

// AFTER: see the runnable Java 21 example below.
//   int constants + nullable fields  -> sealed interface + records
//   getters/setters/equals/hashCode  -> record (value equality for free)
//   Date + SimpleDateFormat          -> LocalDate
//   switch with break / null default -> exhaustive pattern switch
//   return null                      -> Optional<Order>
//   String += in a loop              -> StringBuilder
//   close() in finally (old habit)   -> try-with-resources`,
    note: 'The old class compiles and even runs, which is exactly the danger: invalid states (status 7, a SHIPPED order without a date, a negative amount) are all representable, and equals() silently ignores most fields.',
  },
  example: {
    title: 'The same order report rewritten in modern Java 21',
    code: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class OrderReport {

    sealed interface Status permits Pending, Shipped, Cancelled {}
    record Pending() implements Status {}
    record Shipped(LocalDate on) implements Status {}
    record Cancelled(String reason) implements Status {}

    record Order(String id, String customer, double amount, Status status) {
        Order {
            Objects.requireNonNull(id, "id must not be null");
            Objects.requireNonNull(status, "status must not be null");
            if (amount < 0) {
                throw new IllegalArgumentException("amount must be >= 0 but was " + amount);
            }
        }
    }

    static final String CSV = """
            A1,Asha,250.0,SHIPPED,2026-03-01
            A2,Ravi,120.5,PENDING,
            A3,Asha,99.5,CANCELLED,out of stock
            A4,Meena,400.0,SHIPPED,2026-03-04
            """;

    static List<Order> load(String csv) throws IOException {
        List<Order> orders = new ArrayList<>();
        try (var reader = new BufferedReader(new StringReader(csv))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) continue;
                var p = line.split(",", -1);
                Status status = switch (p[3]) {
                    case "PENDING" -> new Pending();
                    case "SHIPPED" -> new Shipped(LocalDate.parse(p[4]));
                    case "CANCELLED" -> new Cancelled(p[4]);
                    default -> throw new IllegalArgumentException("Unknown status: " + p[3]);
                };
                orders.add(new Order(p[0], p[1], Double.parseDouble(p[2]), status));
            }
        }
        return List.copyOf(orders);
    }

    static String label(Status s) {
        return switch (s) {
            case Pending p -> "waiting to ship";
            case Shipped(LocalDate on) -> "shipped on " + on;
            case Cancelled(String reason) -> "cancelled: " + reason;
        };
    }

    static Optional<Order> findById(List<Order> orders, String id) {
        return orders.stream().filter(o -> o.id().equals(id)).findFirst();
    }

    public static void main(String[] args) throws IOException {
        var orders = load(CSV);

        var report = new StringBuilder();
        for (var o : orders) {
            report.append(o.id()).append(' ').append(o.customer())
                  .append(" -> ").append(label(o.status())).append('\\n');
        }
        System.out.print(report);

        String summary = orders.stream()
                .filter(o -> !(o.status() instanceof Cancelled))
                .collect(Collectors.teeing(
                        Collectors.counting(),
                        Collectors.summingDouble(Order::amount),
                        (count, sum) -> count + " active orders worth " + sum));
        System.out.println(summary);

        var perCustomer = orders.stream().collect(
                Collectors.groupingBy(Order::customer, TreeMap::new, Collectors.counting()));
        System.out.println("Orders per customer: " + perCustomer);

        System.out.println("A2 belongs to " + findById(orders, "A2").map(Order::customer).orElse("nobody"));
        System.out.println("Z9 belongs to " + findById(orders, "Z9").map(Order::customer).orElse("nobody"));

        var copy = new Order("A1", "Asha", 250.0, new Shipped(LocalDate.of(2026, 3, 1)));
        System.out.println("Equal by value? " + orders.get(0).equals(copy));

        try {
            new Order("A5", "Kiran", -10, new Pending());
        } catch (IllegalArgumentException ex) {
            System.out.println("Rejected: " + ex.getMessage());
        }
    }
}`,
    output: `A1 Asha -> shipped on 2026-03-01
A2 Ravi -> waiting to ship
A3 Asha -> cancelled: out of stock
A4 Meena -> shipped on 2026-03-04
3 active orders worth 770.5
Orders per customer: {Asha=2, Meena=1, Ravi=1}
A2 belongs to Ravi
Z9 belongs to nobody
Equal by value? true
Rejected: amount must be >= 0 but was -10.0`,
    lineByLine: [
      { lines: '14-17', text: 'Sealed interface + records replace the int constants and the nullable shippedOn/reason fields. A Shipped status always has a date, a Cancelled status always has a reason, and no fourth status can exist. Invalid states are no longer representable.' },
      { lines: '19', text: 'A record replaces about 40 lines of fields, getters, setters, equals() and hashCode(). Fields are private and final, so an Order is immutable.' },
      { lines: '20-26', text: 'Compact constructor: validates every new Order. Objects.requireNonNull fails fast with a clear message; a negative amount gets a meaningful IllegalArgumentException that says what was wrong and what the value was.' },
      { lines: '29-34', text: 'A text block (Java 15) holds multi-line data without \\n and + concatenation. The same feature is ideal for SQL queries and JSON in tests.' },
      { lines: '38', text: 'try-with-resources with var: the reader is closed automatically, even if parsing throws. No finally block to forget.' },
      { lines: '41', text: 'String.isBlank() (Java 11) is true for empty or whitespace-only lines.' },
      { lines: '42', text: 'var for a local whose type is obvious from the right-hand side (String[]). split with limit -1 keeps the empty last column of the PENDING row.' },
      { lines: '43-48', text: 'A switch expression turns the text status into the right record. Unknown input throws immediately instead of becoming a silent null.' },
      { lines: '52', text: 'List.copyOf returns an unmodifiable list, so callers cannot add or remove orders behind our back.' },
      { lines: '55-61', text: 'Pattern-matching switch with record patterns over the sealed Status. No default: if a new status record is added, this method stops compiling until it is handled.' },
      { lines: '58', text: 'LocalDate (java.time) prints in ISO format, yyyy-MM-dd, with no thread-unsafe SimpleDateFormat.' },
      { lines: '63-65', text: 'Optional as a return type: the signature itself says "there may be no such order". A stream reads well here because it is a simple filter-and-find.' },
      { lines: '70-75', text: 'StringBuilder in a loop instead of String +=. A plain for loop is kept here because it is clearer than a stream for appending side by side.' },
      { lines: '77-82', text: 'Collectors.teeing (Java 12) runs two collectors over one stream (count and sum) and merges their results, in a single pass.' },
      { lines: '85-86', text: 'groupingBy with a TreeMap gives a count per customer with keys in sorted order, so the output is always the same.' },
      { lines: '89-90', text: 'map + orElse handle the present and absent cases without any null check or NullPointerException risk.' },
      { lines: '92-93', text: 'Record equality compares all components, including the nested Shipped record, so two separately created identical orders are equal.' },
      { lines: '95-99', text: 'The compact constructor rejects invalid data at creation time. -10 is printed as -10.0 because amount is a double.' },
    ],
  },
  execution: [
    'main calls load(CSV). A BufferedReader is opened over the text block inside try-with-resources.',
    'Each non-blank line is split into 5 columns. The switch builds Shipped(2026-03-01), Pending(), Cancelled("out of stock") and Shipped(2026-03-04). Each Order passes the compact-constructor validation.',
    'The reader is closed automatically when the try block ends, and List.copyOf returns an unmodifiable list of 4 orders.',
    'The loop builds the report in one StringBuilder using label(), whose pattern switch picks the matching record pattern. The four lines are printed at once.',
    'The stream drops the cancelled A3 and teeing computes count = 3 and sum = 250.0 + 120.5 + 400.0 = 770.5, merged into "3 active orders worth 770.5".',
    'groupingBy into a TreeMap counts Asha=2, Meena=1, Ravi=1 in alphabetical order.',
    'findById("A2") returns Optional[Order A2], mapped to "Ravi". findById("Z9") returns Optional.empty(), so orElse gives "nobody".',
    'A new Order equal in every component to A1 is created; record equals() returns true.',
    'new Order(..., -10, ...) fails validation and throws IllegalArgumentException, which is caught and printed with its descriptive message.',
  ],
  diagram: {
    title: 'Modern Java code review checklist',
    ascii: `  ┌──────────────────────── CODE REVIEW CHECKLIST ────────────────────────┐
  │ DATA                                                                   │
  │  [ ] Value/DTO classes are records (equals/hashCode/toString free)     │
  │  [ ] Fields final; collections returned via List.of / List.copyOf      │
  │  [ ] Fixed set of states = sealed interface + records, not int codes   │
  │ NULLS & ERRORS                                                         │
  │  [ ] Method that may find nothing returns Optional, never null         │
  │  [ ] No Optional fields / parameters; constructor uses requireNonNull  │
  │  [ ] Exceptions are specific with useful messages; none swallowed      │
  │ CONTROL FLOW                                                           │
  │  [ ] switch expressions; sealed switches without default               │
  │  [ ] instanceof patterns instead of cast-after-check                   │
  │  [ ] Small methods, one job each, intention-revealing names            │
  │ APIS                                                                   │
  │  [ ] java.time (LocalDate/Instant/Duration), never Date/Calendar       │
  │  [ ] try-with-resources for streams, readers, connections              │
  │  [ ] StringBuilder for string building in loops; text blocks for SQL   │
  │  [ ] Streams where they read better; plain loops where they do not     │
  │  [ ] var only when the type is obvious from the right-hand side        │
  │ CONCURRENCY                                                            │
  │  [ ] Blocking I/O fan-out on virtual threads (Java 21); no pooling     │
  │  [ ] Shared state immutable or properly synchronized                   │
  └────────────────────────────────────────────────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Using Optional everywhere: Optional fields in JPA entities, Optional method parameters, Optional<List<X>>.', fix: 'Use Optional only as a return type for "maybe no result". For collections return an empty list. For optional parameters use overloads or a nullable parameter documented as such.' },
    { mistake: 'Calling optional.get() without checking, which just moves the NullPointerException to NoSuchElementException.', fix: 'Use map, filter, orElse, orElseGet, orElseThrow(() -> new OrderNotFoundException(id)) or ifPresentOrElse.' },
    { mistake: 'Turning every loop into a long stream with side effects (forEach that adds to an outside list, nested streams with indexes).', fix: 'Streams are best for filter / map / collect pipelines. If the logic needs indexes, early exits, checked exceptions or mutation, a plain loop is clearer.' },
    { mistake: 'Using var where the type is not obvious: var result = service.process(data);', fix: 'Use var when the right-hand side shows the type (var list = new ArrayList<Order>();). Otherwise write the type; readability is the whole point.' },
    { mistake: 'Making a JPA @Entity a record.', fix: 'JPA entities need a no-arg constructor, mutable state and proxies, which records cannot provide. Use records for DTOs, projections and value objects, and normal classes for entities.' },
    { mistake: 'Catching Exception and doing nothing, or throwing new RuntimeException("error").', fix: 'Catch specific exceptions, add context ("Order A7 not found"), keep the cause (new X(msg, e)), and let unexpected errors reach a central handler such as @RestControllerAdvice.' },
    { mistake: 'Believing Collections.unmodifiableList(list) makes data immutable.', fix: 'It is a view; changes to the original list are still visible. Use List.copyOf for a true unmodifiable snapshot.' },
  ],
  realTimeUsage: [
    'Spring Boot 3 (Java 17+): request and response DTOs are records, often with Bean Validation annotations on the components (record CreateOrderRequest(@NotBlank String customer, @Positive BigDecimal amount)). Jackson supports records out of the box.',
    'Spring Data JPA repositories return Optional<T> from findById, and service code uses orElseThrow(() -> new ResourceNotFoundException(...)), mapped to HTTP 404 by @RestControllerAdvice. Spring Data also supports records as interface-free DTO projections.',
    'Text blocks are widely used for native @Query SQL strings, JSON request bodies in MockMvc / WebTestClient tests and expected payloads in contract tests.',
    'Constructor injection with private final fields is the recommended Spring style; with a single constructor no @Autowired is needed, and the class is easy to test with new Service(mockRepo).',
    'java.time types map directly to SQL columns in JPA (LocalDate -> DATE, Instant / OffsetDateTime -> TIMESTAMP) and are serialised by Jackson\'s JavaTimeModule, which Spring Boot registers automatically.',
    'Spring Boot 3.2+ on Java 21: spring.threads.virtual.enabled=true lets blocking MVC + JDBC code handle many more concurrent requests without rewriting to reactive.',
  ],
  interview: [
    {
      q: 'You are given an old Java 7 style POJO with getters, setters, equals and hashCode. How would you modernise it?',
      a: 'If it is a value or DTO, convert it to a record so fields are final and equals/hashCode/toString are generated from all components; add validation in a compact constructor with Objects.requireNonNull and meaningful exceptions. Replace int or String status codes with an enum or, if states carry different data, a sealed interface of records handled by exhaustive switches. Replace Date with java.time, null returns with Optional return types, manual close with try-with-resources, and string concatenation in loops with StringBuilder. If it is a JPA entity, keep it a class but still use java.time, validation and immutable collections where possible.',
      followUps: ['Why can a JPA entity not be a record?', 'What is a compact constructor?', 'How do records help with HashMap keys?'],
    },
    {
      q: 'Where should Optional be used and where should it not?',
      a: 'Optional was designed as a return type for methods that may legitimately have no result, such as repository.findById. It makes absence explicit and offers map/filter/orElseThrow. It should not be used for fields (not Serializable, extra object per field, awkward with JPA and Jackson), method parameters (callers can still pass null, and overloads are clearer), or collections (return an empty collection instead). Never call get() without a check; prefer orElseThrow with a specific exception.',
      followUps: ['What is the difference between orElse and orElseGet?', 'What does Optional.of(null) do?'],
    },
    {
      q: 'When would you choose a stream and when a plain loop?',
      a: 'Streams are best for declarative pipelines: filter, map, group, collect, especially with collectors such as groupingBy and teeing. A plain loop is better when you need early break/continue with complex conditions, indexes, checked exceptions, multiple mutable accumulators, or when debugging step by step matters. Performance is usually similar for typical sizes; readability should decide. Parallel streams are only worth it for large CPU-bound workloads without shared state.',
      followUps: ['Why are side effects inside forEach discouraged?', 'What does Collectors.teeing do?'],
    },
    {
      q: 'What modern Java features most reduce NullPointerExceptions?',
      a: 'Optional for "maybe" return values; Objects.requireNonNull in constructors to fail fast with a clear message; records with validating compact constructors; List.of/Map.of, which reject null elements; empty collections instead of null; switch expressions and sealed types that cannot silently leave a variable unassigned; and helpful NullPointerException messages (Java 14, JEP 358, on by default since Java 15) that name the null variable when one still slips through. Annotations like @NonNull with static analysis add another layer.',
      followUps: ['What are helpful NullPointerExceptions?', 'Is returning an empty list always better than returning null?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What happens?',
      code: `List<String> names = List.of("Asha", "Ravi");
names.add("Meena");
System.out.println(names);`,
      options: ['[Asha, Ravi, Meena]', 'Throws UnsupportedOperationException', 'Compilation error', '[Asha, Ravi]'],
      answer: 1,
      explanation: 'List.of (Java 9) returns an unmodifiable list. add compiles, because it is part of the List interface, but throws at runtime.',
      whyWrong: ['The list cannot be changed.', '', 'add() exists on List, so it compiles.', 'The exception stops the program before println.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `String s = "   ";
System.out.println(s.isEmpty() + " " + s.isBlank() + " " + s.strip().length());`,
      options: ['true true 0', 'false false 3', 'false true 0', 'true false 3'],
      answer: 2,
      explanation: 'The string has 3 spaces, so it is not empty. isBlank() (Java 11) is true for whitespace-only strings, and strip() removes the spaces, leaving length 0.',
      whyWrong: ['isEmpty() is false because the length is 3.', 'isBlank() is true for spaces only, and strip() removes them.', '', 'Both the first and the second values are reversed.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Where is Optional intended to be used?',
      options: ['As the return type of a method that may have no result', 'As the type of every entity field', 'As a method parameter type for optional arguments', 'As a replacement for every collection'],
      answer: 0,
      explanation: 'Optional was designed for return types, to make "no result" explicit (e.g. findById).',
      whyWrong: ['', 'Optional fields are discouraged: not Serializable, extra objects, poor JPA support.', 'Overloads or a documented nullable parameter are clearer.', 'Return an empty collection instead of Optional<List>.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `record Money(String currency, long cents) {}

var a = new Money("INR", 500);
var b = new Money("INR", 500);
System.out.println((a == b) + " " + a.equals(b) + " " + (a.hashCode() == b.hashCode()));`,
      options: ['true true true', 'false false false', 'false false true', 'false true true'],
      answer: 3,
      explanation: 'a and b are different objects, so == is false. Records generate equals() and hashCode() from all components, so they are equal by value and have the same hash code.',
      whyWrong: ['== compares references, and these are two objects.', 'Records do override equals and hashCode.', 'equals is value-based for records.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `var x = null;
System.out.println(x);`,
      options: ['Prints null', 'Throws NullPointerException', 'Prints Object', 'Compilation error: cannot infer type for local variable x'],
      answer: 3,
      explanation: 'var needs an initializer with a type. null has no usable type, so the compiler cannot infer one.',
      whyWrong: ['It does not compile.', 'It does not compile.', 'var does not fall back to Object.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `var r = Stream.of(4, 8, 6).collect(Collectors.teeing(
        Collectors.counting(),
        Collectors.summingInt(x -> x),
        (c, s) -> s / c));
System.out.println(r);`,
      options: ['18', '3', '6', '6.0'],
      answer: 2,
      explanation: 'teeing (Java 12) runs both collectors: count = 3L, sum = 18. The merger computes 18 / 3 = 6 (Integer / Long gives a long, not a double).',
      whyWrong: ['18 is the sum before the division.', '3 is the count.', '', 'Integer / Long is long division, so there is no decimal point.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens?',
      code: `Map<String, Integer> m = Map.of("a", 1, "a", 2);
System.out.println(m);`,
      options: ['{a=2}', '{a=1}', 'Throws IllegalArgumentException: duplicate key: a', 'Compilation error'],
      answer: 2,
      explanation: 'Map.of rejects duplicate keys at runtime (unlike HashMap.put, which would overwrite). It also rejects null keys and values.',
      whyWrong: ['Map.of does not overwrite.', 'Map.of does not keep the first value either.', '', 'Duplicate keys can only be detected at runtime.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens?',
      code: `Optional<String> o = Optional.of(null);
System.out.println(o.isPresent());`,
      options: ['Prints false', 'Throws NullPointerException', 'Prints true', 'Compilation error'],
      answer: 1,
      explanation: 'Optional.of requires a non-null value. For a value that may be null, use Optional.ofNullable, which returns Optional.empty().',
      whyWrong: ['That would be Optional.ofNullable(null).isPresent().', '', 'An Optional can never contain null.', 'It compiles; the check happens at runtime.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A method builds a 10,000-line CSV with result += line + "\\n" inside a loop. What is the best review comment?',
      options: ['Use a StringBuilder: += creates a new String and copies all previous text every iteration', 'Use String.concat instead of +=; it is much faster', 'Make the String final', 'Nothing; the JIT always optimises it into one buffer'],
      answer: 0,
      explanation: 'Strings are immutable, so each += in a loop copies the whole growing string (roughly quadratic work). StringBuilder appends into one buffer. Simple + outside loops is fine.',
      whyWrong: ['', 'concat also creates a new String each time.', 'A final variable cannot be reassigned at all, and immutability is the cause of the problem.', 'The compiler optimises single expressions, not accumulation across loop iterations.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'In a code review you see a JPA entity field private Optional<String> nickname; and a method void setNickname(Optional<String> n). What is the best feedback?',
      options: ['Fine; Optional should be used wherever a value might be missing', 'Replace Optional with java.util.Date', 'Make the entity a record so Optional works', 'Use a plain nullable String field and parameter, and return Optional<String> only from a getter-style query method if useful'],
      answer: 3,
      explanation: 'Optional is meant for return types. As a field it is not Serializable and JPA cannot map it; as a parameter, callers can still pass null. Keep the field nullable and expose Optional only on the way out.',
      whyWrong: ['Optional for fields and parameters is a known anti-pattern.', 'Date is unrelated, and outdated.', 'JPA entities cannot be records.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Immutability', meaning: 'An object whose state cannot change after construction; records, final fields and List.of help.' },
    { term: 'Compact constructor', meaning: 'A record constructor without a parameter list, used to validate or normalise components.' },
    { term: 'Optional', meaning: 'A container that may or may not hold a value; intended as a method return type (Java 8).' },
    { term: 'Text block', meaning: 'A multi-line string literal between triple quotes; final in Java 15 (JEP 378).' },
    { term: 'try-with-resources', meaning: 'try (...) that closes AutoCloseable resources automatically (Java 7).' },
    { term: 'Collectors.teeing', meaning: 'Combines two collectors over one stream and merges their results (Java 12).' },
    { term: 'Fail fast', meaning: 'Detect invalid input as early as possible (e.g. Objects.requireNonNull in constructors).' },
  ],
  importantNotes: [
    'Feature timeline: lambdas/streams/Optional/java.time 8, List.of/Map.of 9, var 10, isBlank/strip 11, teeing 12, text blocks 15, records 16, sealed 17, pattern switch/record patterns/virtual threads 21.',
    'Records for DTOs and value objects, not for JPA entities.',
    'Optional for return types only; never call get() blindly.',
    'Streams vs loops is a readability decision, not a rule.',
    'var only when the type is obvious; it is still statically typed.',
    'Prefer specific exceptions with context; keep the original cause.',
    'StringBuilder for loops; + is fine for single expressions.',
  ],
  quickRevision: [
    'Old -> new: POJO -> record, int codes -> sealed + records, Date -> LocalDate, null -> Optional, finally close -> try-with-resources.',
    'List.of / Map.of: unmodifiable, no nulls, no duplicate keys.',
    'Objects.requireNonNull(x, "x must not be null") in constructors.',
    'Text blocks for SQL/JSON; String.isBlank(), strip(), repeat() from Java 11.',
    'Virtual threads for blocking I/O concurrency (Java 21); no gain for CPU work.',
  ],
}
