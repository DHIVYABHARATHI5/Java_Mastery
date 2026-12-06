import type { Lesson } from '../types'

export const forEachOperation: Lesson = {
  slug: 'm6-foreach',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'A teacher has a stack of report cards and says: "For each student in the class, give them their card." She walks to every child, one by one, and hands over a card. She is not making anything new; she is just DOING something with each child. forEach() is that teacher: it visits every item and does an action with it, like printing it or sending it somewhere.',
  simplerExplanation:
    'Think of a postman with a bag of letters. For each letter, he drops it into the right letterbox. When the bag is empty, his job is done, and he does not bring anything back. forEach() is the same: it takes each item and performs an action, and returns nothing. Another example: watering plants. For each plant in the garden, pour some water. You do not get a new list of plants back; you just did the job for each one.',
  definition:
    'forEach(Consumer<? super T> action) performs an action for every element. There are two different methods with this name: Iterable.forEach (Java 8 default method on List, Set and other collections) iterates the collection directly in its iteration order; Stream.forEach is a terminal operation that ends a pipeline, returns void, and on parallel streams makes no ordering guarantee. Stream.forEachOrdered processes elements in encounter order, even in parallel. Map.forEach(BiConsumer) gives you each key and value.',
  why: [
    'To perform side effects at the end of a pipeline: print, log, send an email, call another service, write to a file.',
    'Shorter and more readable than a for loop for simple "do this with every element" tasks: list.forEach(System.out::println).',
    'It is how a stream pipeline gets executed when you do not need a result: as a terminal operation it triggers all the lazy stages before it.',
    'Interviewers ask about it a lot: forEach vs for loop, forEach vs forEachOrdered, breaking out, checked exceptions, and side-effect anti-patterns.',
  ],
  realWorld: {
    title: 'Sending reminder emails',
    text: 'A library system finds all members with overdue books and sends each one a reminder: members.stream().filter(Member::hasOverdueBooks).forEach(emailService::sendReminder). Nothing is collected; the goal is the action (an email) for each matching member.',
  },
  internal: [
    'Iterable.forEach is a default method added to the Iterable interface in Java 8 (see the Interfaces lesson in Module 2 for default methods). Its default implementation is a plain enhanced for loop: for (T t : this) action.accept(t). Collections like ArrayList override it for speed.',
    'Stream.forEach is a terminal operation. Calling it starts the pipeline: the source is read, elements flow one at a time through filter/map/etc., and each surviving element is passed to your Consumer.',
    'After forEach (or any terminal operation) the stream is consumed. Calling another operation on the same stream object throws IllegalStateException.',
    'On a parallel stream, forEach runs the action on several ForkJoinPool threads at the same time, in no guaranteed order. forEachOrdered waits so that actions happen in encounter order, which reduces the benefit of parallelism.',
    'A lambda is a separate method. return inside it only ends that one call (like continue in a loop). break and continue are not allowed because there is no loop inside the lambda body. To stop early, use a short-circuiting operation (anyMatch, findFirst, takeWhile in Java 9) or a normal for loop.',
    'Consumer.accept() does not declare any checked exception, so code like Thread.sleep() or Files.readString() inside the lambda must be wrapped in try/catch (often rethrowing as an unchecked exception).',
  ],
  syntax: {
    code: `// Iterable.forEach (List, Set, Queue ...)
list.forEach(item -> System.out.println(item));
list.forEach(System.out::println);

// Stream.forEach: terminal operation
list.stream().filter(...).map(...).forEach(action);

// keep encounter order in parallel
list.parallelStream().forEachOrdered(action);

// Map.forEach with key and value
map.forEach((key, value) -> System.out.println(key + "=" + value));`,
    note: 'forEach returns void, so nothing can be chained after it. If you need a result, use collect(), reduce() or count().',
  },
  example: {
    title: 'Iterable.forEach, Stream.forEach, Map.forEach, return inside a lambda, forEachOrdered and the collect alternative',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

public class ForEachDemo {
    public static void main(String[] args) {
        List<String> names = List.of("Asha", "Ravi", "Meena", "John");

        names.forEach(n -> System.out.println("Hi " + n));      // Iterable.forEach

        names.stream()
                .filter(n -> n.length() > 4)
                .forEach(n -> System.out.println("Long: " + n)); // Stream.forEach

        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 40, "ink", 5));
        stock.forEach((item, qty) -> System.out.println(item + " = " + qty));

        System.out.print("Skip R:");
        names.forEach(n -> {
            if (n.startsWith("R")) return;   // skips only THIS element (like continue)
            System.out.print(" " + n);
        });
        System.out.println();

        System.out.print("Ordered:");
        IntStream.rangeClosed(1, 5).parallel()
                .forEachOrdered(i -> System.out.print(" " + i));
        System.out.println();

        List<String> bad = new ArrayList<>();
        names.stream().map(String::toUpperCase).forEach(bad::add);   // works, but avoid
        List<String> good = names.stream().map(String::toUpperCase)
                .collect(Collectors.toList());                       // preferred
        System.out.println(bad.equals(good) + " " + good);
    }
}`,
    output: `Hi Asha
Hi Ravi
Hi Meena
Hi John
Long: Meena
ink = 5
pen = 40
Skip R: Asha Meena John
Ordered: 1 2 3 4 5
true [ASHA, RAVI, MEENA, JOHN]`,
    lineByLine: [
      { lines: '10', text: 'An immutable list of four names (List.of is Java 9+).' },
      { lines: '12', text: 'Iterable.forEach: called directly on the List, no stream needed. It visits elements in list order.' },
      { lines: '14-16', text: 'Stream.forEach as the terminal operation of a pipeline. Only "Meena" has more than 4 letters.' },
      { lines: '18-19', text: 'Map.forEach gives a BiConsumer both key and value. A TreeMap is used so the keys print in sorted order (ink, pen); a HashMap would have no guaranteed order.' },
      { lines: '21-25', text: 'The label is printed first. return inside the lambda ends only the current call, so "Ravi" is skipped and the loop continues. You cannot use break here; it would not compile.' },
      { lines: '26', text: 'Ends the "Skip R:" line.' },
      { lines: '28-31', text: 'A parallel stream with forEachOrdered: the work may run on several threads, but the actions happen in encounter order, so the output is always 1 2 3 4 5. With plain forEach the order could change from run to run.' },
      { lines: '33-34', text: 'Anti-pattern: adding to an external list from forEach. It works here because the stream is sequential, but with parallel() an ArrayList is not thread-safe and elements can be lost or an exception thrown.' },
      { lines: '35-36', text: 'The correct way to build a list from a stream: collect(Collectors.toList()) (or Stream.toList() in Java 16+, which returns an unmodifiable list).' },
      { lines: '37', text: 'Both lists have the same content here, so equals() is true.' },
    ],
  },
  execution: [
    'names.forEach(...) loops over the list directly and prints "Hi Asha", "Hi Ravi", "Hi Meena", "Hi John".',
    'names.stream().filter(...).forEach(...): forEach is terminal, so the pipeline runs now. Asha (4) fails, Ravi (4) fails, Meena (5) passes and is printed, John (4) fails.',
    'stock is a TreeMap, so forEach visits keys in sorted order: "ink = 5" then "pen = 40".',
    '"Skip R:" is printed, then the lambda with return: Asha printed, Ravi → return (nothing printed for it), Meena printed, John printed.',
    'The parallel IntStream may split 1..5 across threads, but forEachOrdered delivers the actions in order 1, 2, 3, 4, 5.',
    'bad is filled by side effects from forEach; good is built by collect(). Both contain [ASHA, RAVI, MEENA, JOHN], so "true [ASHA, RAVI, MEENA, JOHN]" is printed.',
  ],
  animation: 'stream',
  diagram: {
    title: 'forEach is the end of the line: it consumes elements and returns nothing',
    ascii: `  SOURCE                 INTERMEDIATE                 TERMINAL
  [Asha, Ravi,  ──▶  filter(len > 4)  ──▶  forEach(print)  ──▶  void
   Meena, John]          │                       │
                    Meena only            "Long: Meena"   (side effect)

  forEach vs forEachOrdered on a PARALLEL stream:
   thread-1: 1 2 ┐                   forEach        → order not guaranteed
   thread-2: 3   ├─▶ actions  ──▶                     (may vary per run)
   thread-3: 4 5 ┘                   forEachOrdered → 1 2 3 4 5 (encounter order)

  Need a result?  use collect() / reduce() / count(), not forEach + external list`,
  },
  mistakes: [
    {
      mistake: 'Filling an external collection inside forEach: List<X> out = new ArrayList<>(); stream.forEach(out::add).',
      fix: 'Use collect(Collectors.toList()) or toList() (Java 16+). The side-effect version breaks with parallel streams (ArrayList is not thread-safe) and hides intent.',
    },
    {
      mistake: 'Trying to break out of forEach, or expecting return to stop the whole loop.',
      fix: 'break does not compile, and return only skips the current element. Use a for loop, or short-circuiting stream operations: anyMatch, findFirst, takeWhile (Java 9).',
    },
    {
      mistake: 'Calling a method that throws a checked exception inside the lambda, e.g. list.forEach(f -> Files.readString(f)).',
      fix: 'Compile error: unreported exception. Wrap it in try/catch inside the lambda (often rethrowing as UncheckedIOException), or use a normal for loop where checked exceptions can propagate.',
    },
    {
      mistake: 'Using parallelStream().forEach(...) and expecting output in list order.',
      fix: 'forEach on a parallel stream has no order guarantee. Use forEachOrdered when order matters, or just use a sequential stream.',
    },
    {
      mistake: 'Using peek() to perform the real work, or writing a pipeline with no terminal operation and wondering why forEach-style code never ran.',
      fix: 'peek() is an intermediate operation meant for debugging; it runs only when a terminal operation pulls elements, and may be skipped in some cases (for example, count() on a sized stream since Java 9). Put real actions in forEach.',
    },
    {
      mistake: 'Modifying the source collection inside forEach, e.g. list.forEach(x -> list.remove(x)).',
      fix: 'This throws ConcurrentModificationException for ArrayList. Use removeIf(predicate) or build a new list with filter + collect.',
    },
  ],
  realTimeUsage: [
    'Spring Boot event or notification services: users.stream().filter(User::isSubscribed).forEach(notificationService::send) to perform an action per user.',
    'Logging request details or validation errors: bindingResult.getFieldErrors().forEach(err -> log.warn("{}: {}", err.getField(), err.getDefaultMessage())).',
    'Spring Boot startup code (CommandLineRunner/ApplicationRunner) that seeds data: List.of(...).forEach(repository::save). For many rows, repository.saveAll(list) is better because it can batch.',
    'Map.forEach to copy headers or config properties: headers.forEach((name, value) -> response.setHeader(name, value)).',
    'Code reviews commonly reject forEach that adds to a list or map outside the stream and ask for collect(), groupingBy or toMap instead.',
  ],
  interview: [
    {
      q: 'What is the difference between Iterable.forEach and stream().forEach?',
      a: 'Iterable.forEach is a default method on collections that iterates the collection directly in its iteration order (for a List, index order), with no stream created. stream().forEach is a terminal operation at the end of a stream pipeline; it is used after filter/map and so on. For a sequential stream the order is effectively the source order, but the specification only guarantees order with forEachOrdered, and on parallel streams forEach is explicitly unordered. For simply looping a collection, list.forEach is simpler; use a stream when you need a pipeline.',
      followUps: [
        'Does list.forEach on a synchronized collection hold the lock?',
        'Can you call forEach twice on the same stream?',
      ],
    },
    {
      q: 'What is the difference between forEach and forEachOrdered?',
      a: 'forEach on a parallel stream performs the action on elements in whatever order the threads finish, and the order may change between runs. forEachOrdered guarantees the actions happen in the stream\'s encounter order (if the stream has one), one at a time, even when the stream is parallel. The price is reduced parallelism for that final step. For sequential streams both behave the same in practice.',
      followUps: ['When would you use a parallel stream with forEachOrdered at all?', 'What does unordered() do?'],
    },
    {
      q: 'Can you break out of a forEach loop? How do you handle checked exceptions inside it?',
      a: 'No. The body is a lambda, not a loop body, so break and continue do not compile, and return only exits the current call (it behaves like continue). To stop early, use a classic for loop or short-circuiting operations: anyMatch, noneMatch, findFirst, or takeWhile (Java 9). For checked exceptions: Consumer.accept() declares none, so the lambda must catch them, for example try { Files.delete(p); } catch (IOException e) { throw new UncheckedIOException(e); }. If the exception should propagate as checked, a plain for loop is cleaner.',
      followUps: ['Could you throw an exception to stop forEach? Why is that a bad idea?', 'What is a "sneaky throw"?'],
    },
    {
      q: 'Why is adding to an external list inside forEach considered an anti-pattern? How is it different from peek()?',
      a: 'Streams are designed for side-effect-free functions. Adding to an external ArrayList from forEach hides the intent, and with a parallel stream it is a data race: ArrayList is not thread-safe, so elements can be lost or an ArrayIndexOutOfBoundsException can occur. collect(Collectors.toList()) or toList() (Java 16+) does the same job safely. peek() is different: it is an intermediate operation meant for debugging (e.g. logging elements as they pass); it only runs if a terminal operation pulls elements. forEach is terminal and is the right place for real side effects like sending an email or printing.',
      followUps: ['Is Collections.synchronizedList a good fix?', 'What does Stream.toList() return?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What does Stream.forEach return?',
      options: ['A new Stream', 'void', 'A List', 'Optional<T>'],
      answer: 1,
      explanation: 'forEach is a terminal operation that performs an action and returns nothing.',
      whyWrong: [
        'Intermediate operations return Streams; forEach is terminal.',
        '',
        'Use collect() to get a List.',
        'Optional comes from findFirst(), max(), reduce(accumulator) and similar.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `List.of(1, 2, 3).forEach(n -> System.out.print(n * 2));`,
      options: ['123', '6', '246', '2 4 6'],
      answer: 2,
      explanation: 'The action prints n * 2 for each element, with no separator: 2, 4, 6.',
      whyWrong: [
        'Each value is doubled before printing.',
        'forEach does not sum anything.',
        '',
        'print adds no spaces.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What happens if you write break inside a forEach lambda?',
      code: `List.of(1, 2, 3).forEach(n -> {
    if (n == 2) break;
    System.out.print(n);
});`,
      options: ['Prints 1', 'Prints 13', 'Throws an exception at runtime', 'Compilation error'],
      answer: 3,
      explanation: 'The lambda body is not a loop, so break is not allowed: "break outside switch or loop".',
      whyWrong: [
        'It never runs because it does not compile.',
        'That would be return (skip one element), but break does not compile.',
        'The problem is found at compile time.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `List.of(1, 2, 3, 4).forEach(n -> {
    if (n == 2) return;
    System.out.print(n);
});`,
      options: ['134', '1', '1234', 'Compilation error'],
      answer: 0,
      explanation: 'return ends only the current lambda call, so 2 is skipped and the rest are printed.',
      whyWrong: [
        '',
        'return does not stop the whole forEach.',
        'Element 2 returns before printing.',
        'return is allowed in a lambda block.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `IntStream.range(0, 5)
         .parallel()
         .forEachOrdered(System.out::print);`,
      options: ['Any order, e.g. 20314', '01234 every time', '43210', 'Nothing, parallel streams are lazy'],
      answer: 1,
      explanation: 'forEachOrdered respects encounter order even on a parallel stream.',
      whyWrong: [
        'That can happen with forEach, not forEachOrdered.',
        '',
        'Encounter order of range(0, 5) is ascending.',
        'forEachOrdered is terminal, so the pipeline runs.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Why does this not compile?',
      code: `List.of(1, 2, 3).forEach(n -> {
    Thread.sleep(100);
    System.out.print(n);
});`,
      options: [
        'Thread.sleep cannot be called from main',
        'forEach needs a method reference, not a lambda',
        'Consumer.accept does not declare InterruptedException, so the checked exception must be caught inside the lambda',
        'List.of returns an array',
      ],
      answer: 2,
      explanation: 'The compiler reports "unreported exception InterruptedException; must be caught or declared to be thrown". Wrap the call in try/catch inside the lambda.',
      whyWrong: [
        'Thread.sleep can be called anywhere; the issue is the checked exception.',
        'Lambdas and method references both work with forEach.',
        '',
        'List.of returns a List.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `Stream.of(1, 2, 3).peek(System.out::print);
System.out.println("|");`,
      options: ['123|', '|', '1|2|3|', '123'],
      answer: 1,
      explanation: 'peek is an intermediate operation. Without a terminal operation (like forEach) the pipeline never runs, so nothing is printed by peek.',
      whyWrong: [
        'That would need a terminal operation after peek.',
        '',
        'println("|") runs only once and peek prints nothing.',
        'The "|" is always printed, and peek prints nothing.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens?',
      code: `Stream<String> s = Stream.of("a");
s.forEach(System.out::print);
s.forEach(System.out::print);`,
      options: [
        'Prints aa',
        'Prints a once, then the second line does nothing',
        'Compilation error',
        'Prints a, then throws IllegalStateException',
      ],
      answer: 3,
      explanation: 'A stream can be consumed only once. The second terminal operation throws IllegalStateException: stream has already been operated upon or closed.',
      whyWrong: [
        'A stream cannot be reused.',
        'The second call throws; it does not silently do nothing.',
        'It compiles; the error is at runtime.',
        '',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A developer writes list.parallelStream().map(this::convert).forEach(results::add) with results being an ArrayList. What is the problem?',
      options: [
        'ArrayList is not thread-safe: elements can be lost or exceptions thrown; use collect(Collectors.toList()) instead',
        'map cannot be used with parallel streams',
        'forEach cannot take a method reference',
        'There is no problem; forEach is synchronized',
      ],
      answer: 0,
      explanation: 'Several threads call results.add at the same time, which is a data race. collect() gives each thread its own container and merges them safely.',
      whyWrong: [
        '',
        'map works fine in parallel.',
        'Method references are valid Consumers.',
        'forEach does not synchronize anything.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about peek() vs forEach() is correct?',
      options: [
        'Both are terminal operations',
        'peek is terminal and forEach is intermediate',
        'peek is an intermediate operation mainly for debugging; forEach is a terminal operation for real side effects',
        'peek always runs even without a terminal operation',
      ],
      answer: 2,
      explanation: 'peek returns a Stream and only runs when a terminal operation pulls elements. forEach ends the pipeline.',
      whyWrong: [
        'peek returns a Stream, so it is intermediate.',
        'It is the other way around.',
        '',
        'Without a terminal operation, nothing in the pipeline runs.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'Iterable.forEach', meaning: 'Java 8 default method on collections; loops over the collection in its iteration order.' },
    { term: 'Stream.forEach', meaning: 'Terminal operation that runs an action for each element; no order guarantee in parallel.' },
    { term: 'forEachOrdered', meaning: 'Terminal operation that runs actions in encounter order, even on parallel streams.' },
    { term: 'Consumer<T>', meaning: 'Functional interface with void accept(T t); the action passed to forEach.' },
    { term: 'Side effect', meaning: 'A change outside the function, like printing or modifying an external list.' },
  ],
  importantNotes: [
    'forEach returns void; nothing can be chained after it, and the stream is consumed.',
    'No break/continue in a lambda; return skips only the current element.',
    'Checked exceptions must be caught inside the lambda.',
    'Parallel + order needed → forEachOrdered.',
    'Do not build collections with forEach; use collect() or toList() (16+).',
  ],
  quickRevision: [
    'list.forEach(System.out::println) → simple loop, no stream needed.',
    'stream()...forEach(action) → terminal, triggers the lazy pipeline.',
    'map.forEach((k, v) -> ...) → key and value together.',
    'peek = intermediate (debug); forEach = terminal (action).',
    'Stop early? anyMatch / findFirst / takeWhile (9) or a for loop.',
  ],
}
