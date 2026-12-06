import type { Lesson } from '../types'

export const consumer: Lesson = {
  slug: 'm6-consumer',
  javaVersion: 'Java 8+',
  readMinutes: 16,
  kidExplanation:
    'Think of a letterbox. The postman drops letters in, and the letterbox never gives anything back to the postman. It just takes the letter. A Consumer in Java is like that: you hand it a value, it does something with it (prints it, saves it, sends it), and it returns nothing.',
  simplerExplanation:
    'A Consumer is a "do something with this" instruction. "Print this name." "Save this order." "Email this customer." You give it a thing, it does the job, and you get nothing back. Another example: a dustbin with a "crush" button. You throw in a can and it crushes it. You do not get anything back, but something happened. When you use andThen, it is like a car wash line: first soap, then rinse, on the same car.',
  definition:
    'java.util.function.Consumer<T> is a functional interface whose abstract method void accept(T t) takes one value and returns nothing. It represents an action done for its side effect. The default method andThen(Consumer) runs one consumer and then another on the same input. Variants: BiConsumer<T, U> (two inputs, used by Map.forEach) and IntConsumer, LongConsumer, DoubleConsumer for primitives.',
  why: [
    'To pass an action (print, log, save, send) into a method as a value, for example list.forEach(...).',
    'Iterable.forEach, Map.forEach, Optional.ifPresent and Stream.forEach / peek all take a Consumer or BiConsumer.',
    'To build a sequence of actions with andThen (save, then audit, then notify) from small reusable pieces.',
    'To let callers customise an object you create: many APIs accept a Consumer<Builder> or Consumer<Config> so the caller can set options.',
    'IntConsumer and friends avoid boxing when consuming primitive streams.',
  ],
  realWorld: {
    title: 'Courier delivery steps',
    text: 'When a parcel arrives at the hub, three things happen to the SAME parcel: scan it, stamp it, put it on the truck. None of these steps give back a new parcel; they just do work. In Java: scan.andThen(stamp).andThen(load) is a Consumer<Parcel>, and parcels.forEach(that) runs all three steps for every parcel, in order.',
  },
  internal: [
    'Consumer<T> is a @FunctionalInterface with the single abstract method void accept(T t). Any lambda with one parameter and no useful return value fits it (see the Lambda and Functional Interface lessons).',
    'c1.andThen(c2) returns a new Consumer: t -> { c1.accept(t); c2.accept(t); }. Both get the SAME input; c2 does not receive anything from c1, because c1 returns nothing.',
    'If c1 throws an exception, c2 is not run and the exception goes to the caller.',
    'Iterable.forEach(Consumer) is a default method added to Iterable in Java 8; for an ArrayList it simply loops and calls accept for each element.',
    'Map.forEach(BiConsumer<? super K, ? super V>) passes each key and value to accept(k, v). The visit order is the map\'s own order (insertion for LinkedHashMap, sorted for TreeMap, no fixed order for HashMap).',
    'A lambda can only use local variables that are effectively final, so a Consumer cannot do total += x on a local int. It can, however, change the state of an object it receives or captures (adding to a list, setting a field).',
    'IntConsumer.accept(int) takes a primitive; IntStream.forEach uses it so numbers are not boxed. ObjIntConsumer<T> takes an object and an int (used inside some collectors).',
  ],
  syntax: {
    code: `Consumer<T> c = t -> { /* do something with t */ };
c.accept(value);

Consumer<T> both = c1.andThen(c2);    // c1 then c2, same input

BiConsumer<K, V> bc = (k, v) -> ...;  // bc.accept(k, v)
IntConsumer ic = n -> ...;            // ic.accept(5)

list.forEach(c);                      // Iterable.forEach
map.forEach((k, v) -> ...);           // Map.forEach takes a BiConsumer
optional.ifPresent(c);                // only if a value exists
stream.forEach(c);                    // terminal operation`,
    note: 'accept() returns void. andThen passes the same input to both consumers.',
  },
  example: {
    title: 'Consumers for printing, auditing, updating and Map.forEach',
    code: `import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.BiConsumer;
import java.util.function.Consumer;
import java.util.function.IntConsumer;
import java.util.stream.IntStream;

public class ConsumerDemo {
    static class Employee {
        String name;
        double salary;
        Employee(String name, double salary) { this.name = name; this.salary = salary; }
    }

    public static void main(String[] args) {
        // 1. Consumer<T>: takes a value, returns nothing
        Consumer<String> greet = name -> System.out.println("Hello, " + name);
        greet.accept("Asha");

        // 2. andThen: run one consumer, then another, on the SAME input
        List<String> auditLog = new ArrayList<>();
        Consumer<String> save = name -> System.out.println("Saving " + name);
        Consumer<String> audit = name -> auditLog.add("saved:" + name);
        Consumer<String> saveAndAudit = save.andThen(audit);
        List.of("Ravi", "Meena").forEach(saveAndAudit);
        System.out.println("Audit log: " + auditLog);

        // 3. A consumer that changes (mutates) the object it receives
        List<Employee> team = List.of(new Employee("Kiran", 40000), new Employee("Divya", 55000));
        Consumer<Employee> giveRaise = e -> e.salary = e.salary * 1.10;
        Consumer<Employee> print = e -> System.out.println(e.name + " now earns " + Math.round(e.salary));
        team.forEach(giveRaise.andThen(print));

        // 4. BiConsumer<K, V> is what Map.forEach expects
        Map<String, Integer> stock = new LinkedHashMap<>();
        stock.put("Pen", 120);
        stock.put("Notebook", 0);
        stock.put("Bag", 7);
        BiConsumer<String, Integer> report = (item, qty) ->
                System.out.println(item + " : " + (qty == 0 ? "OUT OF STOCK" : qty));
        stock.forEach(report);

        // 5. Optional.ifPresent runs the consumer only when a value exists
        Optional.of("Arun").ifPresent(greet);
        Optional.<String>empty().ifPresent(greet);

        // 6. IntConsumer works on primitive int (no boxing)
        IntConsumer square = n -> System.out.println(n + " squared = " + n * n);
        IntStream.rangeClosed(1, 3).forEach(square);
    }
}`,
    output: `Hello, Asha
Saving Ravi
Saving Meena
Audit log: [saved:Ravi, saved:Meena]
Kiran now earns 44000
Divya now earns 60500
Pen : 120
Notebook : OUT OF STOCK
Bag : 7
Hello, Arun
1 squared = 1
2 squared = 4
3 squared = 9`,
    lineByLine: [
      { lines: '1-9', text: 'Imports. LinkedHashMap is used so Map.forEach prints in insertion order.' },
      { lines: '12-16', text: 'A small mutable Employee class (fields can change), used to show a Consumer that updates objects.' },
      { lines: '20', text: 'A Consumer<String>: one input, the body prints, nothing is returned.' },
      { lines: '21', text: 'accept("Asha") runs the action.' },
      { lines: '24', text: 'An external list. The reference is effectively final, but the list itself can be changed.' },
      { lines: '25-26', text: 'Two separate actions: one prints, one records an audit entry.' },
      { lines: '27', text: 'andThen joins them: save runs first, then audit, both with the same name.' },
      { lines: '28', text: 'Iterable.forEach calls saveAndAudit.accept(...) for each name.' },
      { lines: '32', text: 'List.of makes the list immutable, but the Employee objects inside can still be changed.' },
      { lines: '33', text: 'giveRaise changes the salary field of the object it receives (a side effect).' },
      { lines: '35', text: 'Each employee gets the raise first, then is printed. Math.round hides floating-point noise (55000 * 1.10 is actually 60500.00000000001) and prints a whole number.' },
      { lines: '38-41', text: 'A LinkedHashMap keeps insertion order: Pen, Notebook, Bag.' },
      { lines: '42-43', text: 'BiConsumer<String, Integer> takes key and value.' },
      { lines: '44', text: 'Map.forEach passes each key/value pair to report.accept(item, qty).' },
      { lines: '47', text: 'ifPresent calls greet because the Optional holds "Arun".' },
      { lines: '48', text: 'Empty Optional: ifPresent does nothing, so nothing is printed.' },
      { lines: '51-52', text: 'IntConsumer receives primitive ints from IntStream.forEach, so no Integer objects are made.' },
    ],
  },
  execution: [
    'greet.accept("Asha") prints "Hello, Asha".',
    'save.andThen(audit) creates a combined consumer. forEach calls it for "Ravi": save prints "Saving Ravi", then audit adds "saved:Ravi" to auditLog. The same happens for "Meena".',
    'auditLog now holds two entries and is printed.',
    'For Kiran: giveRaise sets salary to 40000 * 1.10, then print shows 44000. For Divya: 55000 → 60500.',
    'stock.forEach(report) visits Pen (120), Notebook (0 → "OUT OF STOCK"), Bag (7) in insertion order.',
    'Optional.of("Arun").ifPresent(greet) prints "Hello, Arun"; the empty Optional skips the consumer.',
    'IntStream 1..3 calls square.accept(1), accept(2), accept(3).',
  ],
  diagram: {
    title: 'Consumer andThen and where Consumers plug in',
    ascii: `  save.andThen(audit).accept("Ravi")

        "Ravi"
          │
     ┌────┴─────┐
     ▼          │ (same input, after save finishes)
  ┌──────┐      ▼
  │ save │   ┌───────┐
  └──────┘   │ audit │
  prints     └───────┘
             adds to log          → returns nothing (void)

  Consumers at the END of a pipeline (terminal step):
  list ──▶ forEach(consumer)
  stream ──▶ filter(...) ──▶ map(...) ──▶ forEach(consumer)
  source      intermediate ops           terminal op
  map  ──▶ forEach((k, v) -> ...)        BiConsumer
  optional ──▶ ifPresent(consumer)       runs 0 or 1 time`,
  },
  mistakes: [
    { mistake: 'Trying to update a local variable inside forEach: int total = 0; list.forEach(n -> total += n);', fix: 'Does not compile: lambdas can only use effectively final locals. Use a stream: list.stream().mapToInt(Integer::intValue).sum(), or a plain for loop.' },
    { mistake: 'Collecting results with stream().forEach(x -> result.add(x)) into an ArrayList.', fix: 'Use collect(...) or toList(). Adding to a shared ArrayList from a parallel stream is not thread-safe and can lose elements.' },
    { mistake: 'Expecting the second consumer in andThen to receive the first one\'s result.', fix: 'Consumers return nothing. Both receive the same original input. To pass results along, use Function.andThen.' },
    { mistake: 'Writing if (opt.isPresent()) { use(opt.get()); }.', fix: 'Use opt.ifPresent(this::use), or ifPresentOrElse (Java 9) if you also need the empty case.' },
    { mistake: 'Relying on HashMap.forEach printing in insertion or sorted order.', fix: 'HashMap has no guaranteed order. Use LinkedHashMap for insertion order or TreeMap for sorted keys.' },
    { mistake: 'Using peek(...) for real work (saving, sending) in a stream.', fix: 'peek is meant for debugging; it may not run for every element if the stream can skip work (for example count() on a sized stream in Java 9+). Do real actions in forEach or a normal loop.' },
  ],
  realTimeUsage: [
    'Spring Security 6 lambda DSL: http.csrf(csrf -> csrf.disable()) and http.authorizeHttpRequests(auth -> auth.anyRequest().authenticated()). These take a Customizer<T>, a Spring functional interface with void customize(T), which is Consumer-shaped.',
    'Spring WebClient: webClient.get().uri(url).headers(h -> h.setBearerAuth(token)) takes a Consumer<HttpHeaders>.',
    'Logging and auditing results: repository.findAll().forEach(e -> log.info("Loaded {}", e.getId())).',
    'Map.forEach to build reports or response headers: config.forEach((key, value) -> response.setHeader(key, value)).',
    'Optional.ifPresent in services: userRepository.findByEmail(email).ifPresent(u -> { throw new DuplicateEmailException(email); }).',
    'Kafka / messaging callbacks and CompletableFuture.thenAccept(Consumer) run an action when a result arrives.',
  ],
  interview: [
    {
      q: 'What is Consumer<T> and how is it different from Function<T, R>?',
      a: 'Consumer<T> has void accept(T t): it takes a value and performs an action, returning nothing. Function<T, R> has R apply(T t) and returns a result. Use Consumer for side effects (print, save, send) and Function for transformations. Consumer.andThen gives both consumers the same input; Function.andThen passes the first result to the second function.',
      followUps: ['Which methods in the Collections API accept a Consumer?', 'What does Consumer.andThen do if the first consumer throws?'],
    },
    {
      q: 'What is BiConsumer and where is it used?',
      a: 'BiConsumer<T, U> has void accept(T t, U u). The most common use is Map.forEach((key, value) -> ...). It is also used as the accumulator in a custom Collector (Collector.of(supplier, accumulator, combiner)) and in Stream.collect(supplier, accumulator, combiner), where the accumulator adds an element to a container.',
      followUps: ['What is ObjIntConsumer?', 'Write Map.forEach to print only entries whose value is above 100.'],
    },
    {
      q: 'Why can a lambda passed to forEach not modify a local variable?',
      a: 'Lambdas capture local variables by value, and Java requires those variables to be effectively final so the lambda and the method always see the same value, even if the lambda runs later or on another thread. You can change the state of an object the lambda refers to (for example add to a list or use an AtomicInteger), but for totals a stream reduction like sum() or a plain loop is cleaner and thread-safe.',
      followUps: ['Is using an int[] or AtomicInteger as a counter a good idea?', 'What is "effectively final"?'],
    },
    {
      q: 'What is the difference between Iterable.forEach and Stream.forEach?',
      a: 'Iterable.forEach (for example list.forEach) is a default method that loops through the collection in its iteration order. Stream.forEach is a terminal operation; on a parallel stream it does NOT guarantee order, so use forEachOrdered when order matters. Both take a Consumer. For simple loops over a collection, list.forEach or a for-each loop is enough; you do not need a stream.',
      followUps: ['When would you use forEachOrdered?', 'Can you break out of forEach early?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does Consumer<T>.accept(T t) return?',
      options: ['T', 'boolean', 'void (nothing)', 'Optional<T>'], answer: 2,
      explanation: 'accept has return type void: a Consumer performs an action and returns nothing.',
      whyWrong: ['Returning a value is what Function or UnaryOperator does.', 'That is Predicate.test.', '', 'Consumers do not return Optionals.'],
    },
    {
      difficulty: 'BASIC', question: 'Which functional interface does Map.forEach take?',
      options: ['Consumer<Map.Entry<K, V>>', 'BiConsumer<K, V>', 'BiFunction<K, V, R>', 'Function<K, V>'], answer: 1,
      explanation: 'Map.forEach(BiConsumer<? super K, ? super V>) passes key and value separately.',
      whyWrong: ['You can do map.entrySet().forEach(...) with that, but Map.forEach itself takes a BiConsumer.', '', 'A BiFunction returns a value; forEach does not need one.', 'Function is used by computeIfAbsent, not forEach.'],
    },
    {
      difficulty: 'BASIC', question: 'Which interface best fits "take an Order and email the customer, return nothing"?',
      options: ['Consumer<Order>', 'Supplier<Order>', 'Predicate<Order>', 'Function<Order, Order>'], answer: 0,
      explanation: 'One input, no result, done for its side effect: that is a Consumer.',
      whyWrong: ['', 'A Supplier takes no input and returns a value.', 'A Predicate returns a boolean.', 'A Function must return a value.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Consumer<StringBuilder> a = sb -> sb.append("A");
Consumer<StringBuilder> b = sb -> sb.append("B");
StringBuilder sb = new StringBuilder("x");
b.andThen(a).andThen(b).accept(sb);
System.out.println(sb);`,
      options: ['xABA', 'xAB', 'x', 'xBAB'], answer: 3,
      explanation: 'The chain runs b, then a, then b on the same StringBuilder: x → xB → xBA → xBAB.',
      whyWrong: ['The chain starts with b, not a.', 'All three consumers run.', 'StringBuilder is mutable, so the appends change it.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Optional<String> o = Optional.ofNullable(null);
o.ifPresent(s -> System.out.println("Got " + s));
System.out.println("done");`,
      options: ['done', 'Got null then done', 'NullPointerException', 'Got  then done'], answer: 0,
      explanation: 'ofNullable(null) is an empty Optional, so ifPresent skips the consumer.',
      whyWrong: ['', 'An empty Optional never passes null to the consumer.', 'ofNullable accepts null safely.', 'The consumer is not called at all.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> names = new ArrayList<>(List.of("a", "b"));
Consumer<String> c = s -> s = s.toUpperCase();
names.forEach(c);
System.out.println(names);`,
      options: ['[A, B]', '[a, b]', 'Compilation error', '[]'], answer: 1,
      explanation: 'Assigning to the lambda parameter s only changes the local copy of the reference. Strings are immutable and the list still holds the original "a" and "b". Use names.replaceAll(String::toUpperCase) to change the list.',
      whyWrong: ['The list elements are never replaced.', '', 'Reassigning a lambda parameter is allowed (it is not a captured local).', 'Nothing is removed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `List<Integer> list = List.of(1, 2, 3);
int total = 0;
list.forEach(n -> total += n);
System.out.println(total);`,
      options: ['Prints 6', 'Prints 0', 'Compilation error', 'UnsupportedOperationException'], answer: 2,
      explanation: 'total is a local variable that the lambda tries to modify. Captured locals must be effectively final, so this does not compile.',
      whyWrong: ['It never gets to run.', 'It never gets to run.', '', 'forEach only reads the list, so immutability is not the problem.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Consumer<String> first = s -> { System.out.print("1 "); throw new RuntimeException("boom"); };
Consumer<String> second = s -> System.out.print("2 ");
try {
    first.andThen(second).accept("x");
} catch (RuntimeException e) {
    System.out.println(e.getMessage());
}`,
      options: ['1 2 boom', '1 boom', '2 1 boom', 'boom'], answer: 1,
      explanation: 'andThen runs first, which prints "1 " and throws. The exception stops the chain, so second never runs.',
      whyWrong: ['second is skipped because first threw.', '', 'first always runs before second.', 'first prints "1 " before throwing.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is this risky? List<Order> result = new ArrayList<>(); orders.parallelStream().filter(Order::isPaid).forEach(result::add);',
      options: ['forEach cannot take a method reference', 'filter does not work with parallel streams', 'It is fine; ArrayList is thread-safe', 'Several threads add to a non-thread-safe ArrayList at once, which can lose elements or throw; use collect/toList instead'], answer: 3,
      explanation: 'Side effects on shared mutable state inside a parallel forEach are a data race. Let the stream build the result with collect(Collectors.toList()) or toList().',
      whyWrong: ['result::add is a valid Consumer.', 'filter works fine in parallel.', 'ArrayList is not thread-safe.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring Security 6, http.csrf(csrf -> csrf.disable()) passes a lambda. What shape does it have?',
      options: ['A Supplier: it returns a new CsrfConfigurer', 'A Predicate deciding whether CSRF is on', 'A Consumer-like Customizer<T>: it receives the configurer and changes it, returning nothing', 'A Function that maps HttpSecurity to a filter'], answer: 2,
      explanation: 'Customizer<T> has void customize(T t). Spring passes in the configurer object, and your lambda configures it as a side effect, exactly like a Consumer.',
      whyWrong: ['The lambda receives an object; it does not create one.', 'It does not return a boolean.', '', 'It returns nothing; HttpSecurity builds the filters itself.'],
    },
  ],
  keyDefinitions: [
    { term: 'Consumer<T>', meaning: 'Functional interface: void accept(T t). An action with no result.' },
    { term: 'andThen', meaning: 'c1.andThen(c2): run c1 then c2 with the same input.' },
    { term: 'BiConsumer<T, U>', meaning: 'Two-input action: void accept(T t, U u). Used by Map.forEach.' },
    { term: 'IntConsumer', meaning: 'Primitive action: void accept(int value). Also LongConsumer, DoubleConsumer, ObjIntConsumer.' },
    { term: 'Side effect', meaning: 'A change outside the lambda: printing, writing to a DB, changing an object or collection.' },
  ],
  importantNotes: [
    'Consumer returns nothing; its whole purpose is a side effect.',
    'andThen passes the SAME input to both consumers; an exception in the first stops the second.',
    'Lambdas cannot modify captured local variables (effectively final rule).',
    'Map.forEach takes a BiConsumer; iteration order depends on the Map type.',
    'Avoid side effects on shared collections in streams, especially parallel ones; use collect instead.',
  ],
  quickRevision: [
    'Consumer<T>: T in, nothing out → accept().',
    'Chain actions: c1.andThen(c2).',
    'Used by: Iterable.forEach, Stream.forEach / peek, Optional.ifPresent, CompletableFuture.thenAccept.',
    'Two inputs → BiConsumer (Map.forEach). Primitives → IntConsumer / LongConsumer / DoubleConsumer.',
    'Need a result? Use Function. Need a yes/no? Use Predicate.',
  ],
}
