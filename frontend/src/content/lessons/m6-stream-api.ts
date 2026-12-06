import type { Lesson } from '../types'

export const streamApi: Lesson = {
  slug: 'm6-stream-api',
  javaVersion: 'Java 8+',
  readMinutes: 22,
  kidExplanation:
    'Imagine a water-park slide with stations along the way. At the top is a big tank of balls (the source). As each ball slides down, one station throws away the dirty balls (filter), the next station paints the clean ones red (map), and at the bottom a kid collects them in a bucket (terminal operation). Nobody turns the water on until the kid at the bottom is ready with the bucket. A Java Stream is that slide: data flows through stations one item at a time, and nothing moves until someone at the end asks for the result.',
  simplerExplanation:
    'A stream is a conveyor belt in a factory. You do not store things on a conveyor belt; it only carries things from a box to the packing table, and machines along the belt change or remove items. When the belt has finished, it is done; you cannot run the same items again on it. Another example: a sieve over a bowl. You pour rice (source) through the sieve (filter), the clean rice falls into the bowl (result). The sieve does not keep the rice; it only processes it while you pour.',
  definition:
    'A Stream (java.util.stream.Stream, added in Java 8) is a sequence of elements that supports functional-style operations such as filter, map, sorted and collect. A stream is NOT a data structure: it stores nothing and does not change its source. A stream pipeline has three parts: a source (a collection, array, generator), zero or more intermediate operations (lazy, each returns a new Stream) and exactly one terminal operation (eager, produces a result or side effect and closes the stream).',
  why: [
    'Declarative code: you say WHAT you want ("employees earning more than 50000, names in upper case"), not HOW to loop, index and add to a temporary list.',
    'Less boilerplate and fewer bugs: no index variables, no forgotten list.add, no off-by-one errors.',
    'Easy to read as a pipeline: filter → map → collect reads like a sentence.',
    'Laziness lets Java skip unnecessary work: findFirst, anyMatch and limit stop as soon as the answer is known, and infinite streams become usable.',
    'Easy switch to parallel processing with parallelStream() when the data and the work make it worth it (covered in its own lesson).',
    'Streams combine naturally with lambdas and method references (Employee::name), which also arrived in Java 8.',
  ],
  realWorld: {
    title: 'An airport security line',
    text: 'Passengers (elements) come from the check-in hall (source). They pass through ID check (filter: no ticket, no entry), bag scanning (map: bag becomes "scanned bag"), and finally board the plane (terminal operation: collect into the plane). Each passenger goes through all checks one by one, the line itself stores no passengers permanently, and once the flight has boarded you cannot board the same line again; you need a new flight (a new stream).',
  },
  internal: [
    'Calling employees.stream() does not copy the list. It creates a pipeline head object that holds a Spliterator: an object that knows how to walk (and split) the source.',
    'Every intermediate operation (filter, map, peek, sorted…) just adds a new stage object to a linked chain and returns immediately. No element is touched yet. This is what "lazy" means.',
    'When the terminal operation (collect, forEach, count, findFirst…) is called, Java wraps all the stages into a chain of Sinks and pushes the source elements through it one at a time: element 1 goes through filter → map → collect, then element 2, and so on. This is called vertical (or loop-fusion) processing, not "all filters first, then all maps".',
    'Short-circuiting terminals (findFirst, anyMatch, allMatch, noneMatch) and limit() tell the pipeline to stop pulling elements as soon as the result is known.',
    'Stateful operations such as sorted() and distinct() are the exception: sorted() must see every element before passing any of them on, so it buffers them.',
    'After the terminal operation the stream is marked as consumed. Calling any operation on it again throws IllegalStateException: "stream has already been operated upon or closed".',
    'Primitive streams (IntStream, LongStream, DoubleStream) work on int/long/double directly, avoiding the boxing cost of Stream<Integer>, and add numeric terminals such as sum(), average(), max() and summaryStatistics().',
  ],
  syntax: {
    code: `// source             intermediate (lazy)            terminal (eager)
collection.stream()  .filter(predicate)            .collect(Collectors.toList())
Stream.of(a, b, c)   .map(function)                .forEach(consumer)
Arrays.stream(array) .sorted() / .sorted(cmp)      .count()
IntStream.range(0,n) .distinct()                   .findFirst() / .anyMatch(p)
Stream.iterate(seed, next).limit(n)                .reduce(identity, op)
Stream.generate(supplier).limit(n)                 .toList()   // Java 16+

// Main operations
// | Operation        | Type                  | Returns      |
// |------------------|-----------------------|--------------|
// | filter(p)        | intermediate          | Stream<T>    |
// | map(f)           | intermediate          | Stream<R>    |
// | flatMap(f)       | intermediate          | Stream<R>    |
// | distinct()       | intermediate, stateful| Stream<T>    |
// | sorted()         | intermediate, stateful| Stream<T>    |
// | peek(c)          | intermediate          | Stream<T>    |
// | limit(n)/skip(n) | intermediate          | Stream<T>    |
// | forEach(c)       | terminal              | void         |
// | collect(c)       | terminal              | R (List,Map) |
// | reduce(...)      | terminal              | T / Optional |
// | count()          | terminal              | long         |
// | min/max(cmp)     | terminal              | Optional<T>  |
// | findFirst/Any()  | terminal, short-circ. | Optional<T>  |
// | any/all/noneMatch| terminal, short-circ. | boolean      |`,
    note: 'One source, any number of intermediate operations, exactly one terminal operation. Without a terminal operation nothing runs.',
  },
  example: {
    title: 'Loop vs stream, laziness, single use and ways to create streams',
    code: `import java.util.*;
import java.util.stream.*;

public class StreamApiDemo {
    record Employee(String name, String dept, double salary) {}

    public static void main(String[] args) {
        List<Employee> employees = List.of(
            new Employee("Asha", "IT", 72000),
            new Employee("Ravi", "HR", 45000),
            new Employee("Meena", "IT", 91000),
            new Employee("John", "Sales", 38000));

        List<String> loopNames = new ArrayList<>();
        for (Employee e : employees) {
            if (e.salary() > 50000) {
                loopNames.add(e.name().toUpperCase());
            }
        }
        System.out.println("Loop:   " + loopNames);

        List<String> streamNames = employees.stream()
            .filter(e -> e.salary() > 50000)
            .map(e -> e.name().toUpperCase())
            .collect(Collectors.toList());
        System.out.println("Stream: " + streamNames);

        Stream<Employee> pipeline = employees.stream()
            .peek(e -> System.out.println("  checking " + e.name()))
            .filter(e -> e.salary() > 80000);
        System.out.println("Pipeline built, nothing checked yet");
        Optional<Employee> rich = pipeline.findFirst();
        System.out.println("Found: " + rich.get().name());

        try {
            pipeline.count();
        } catch (IllegalStateException ex) {
            System.out.println("Reuse error: " + ex.getMessage());
        }

        int[] scores = {4, 8, 15};
        System.out.println("Stream.of count: " + Stream.of("a", "b", "c").count());
        System.out.println("Arrays.stream sum: " + Arrays.stream(scores).sum());
        System.out.println("IntStream.range: " + IntStream.range(1, 5).boxed().toList());
        System.out.println("iterate: " + Stream.iterate(1, n -> n * 2).limit(5).toList());
        System.out.println("generate: " + Stream.generate(() -> "hi").limit(3).toList());
        System.out.println("Average salary: "
            + employees.stream().mapToDouble(Employee::salary).average().orElse(0));
    }
}`,
    output: `Loop:   [ASHA, MEENA]
Stream: [ASHA, MEENA]
Pipeline built, nothing checked yet
  checking Asha
  checking Ravi
  checking Meena
Found: Meena
Reuse error: stream has already been operated upon or closed
Stream.of count: 3
Arrays.stream sum: 27
IntStream.range: [1, 2, 3, 4]
iterate: [1, 2, 4, 8, 16]
generate: [hi, hi, hi]
Average salary: 61500.0`,
    lineByLine: [
      { lines: '1-2', text: 'java.util gives List, ArrayList, Arrays, Optional; java.util.stream gives Stream, IntStream and Collectors.' },
      { lines: '5', text: 'A record (Java 16+) is a short way to write an immutable data class. It automatically gets a constructor and accessor methods name(), dept(), salary(). In Java 8 code you would write a normal class with getters.' },
      { lines: '8-12', text: 'The source data: an immutable list of four employees.' },
      { lines: '14-20', text: 'The classic loop way: create an empty list, loop, check with if, add, then print. Four separate steps you must get right.' },
      { lines: '22', text: 'employees.stream() creates a stream from the list. The list itself is not changed or copied.' },
      { lines: '23', text: 'filter is an intermediate operation. It keeps only employees whose salary is above 50000.' },
      { lines: '24', text: 'map is an intermediate operation. It changes each Employee into a String (the name in upper case).' },
      { lines: '25', text: 'collect is the terminal operation. Only now does the pipeline run and gather the results into a List.' },
      { lines: '28-30', text: 'We build a pipeline with peek (which prints each element it sees) and filter, and store it in a variable. No terminal operation yet, so nothing runs.' },
      { lines: '31', text: 'This line prints BEFORE any "checking" line, proving that intermediate operations are lazy.' },
      { lines: '32', text: 'findFirst is a short-circuiting terminal operation. Elements flow one by one: Asha (fails filter), Ravi (fails), Meena (passes) → stop. John is never checked.' },
      { lines: '33', text: 'findFirst returns Optional<Employee>. get() is safe here because we know a match exists; in real code prefer orElse/orElseThrow.' },
      { lines: '35-39', text: 'The same stream object is used a second time. A stream can be consumed only once, so Java throws IllegalStateException.' },
      { lines: '41-43', text: 'Stream.of creates a stream from values. Arrays.stream on an int[] gives an IntStream, which has sum().' },
      { lines: '44', text: 'IntStream.range(1, 5) gives 1, 2, 3, 4 (end is exclusive). boxed() turns int into Integer so we can collect a List. toList() is Java 16+.' },
      { lines: '45', text: 'Stream.iterate(1, n -> n * 2) is infinite: 1, 2, 4, 8… limit(5) cuts it to five elements.' },
      { lines: '46', text: 'Stream.generate calls the supplier again and again (infinite); limit(3) keeps three.' },
      { lines: '47-48', text: 'mapToDouble converts to a DoubleStream; average() returns OptionalDouble because an empty stream has no average; orElse(0) gives a fallback.' },
    ],
  },
  execution: [
    'main() starts and creates the immutable list of four employees.',
    'The for loop checks each employee and adds ASHA and MEENA to loopNames. "Loop:   [ASHA, MEENA]" is printed.',
    'employees.stream().filter(...).map(...) only builds stages. collect(...) triggers processing: Asha passes filter → mapped to "ASHA" → added; Ravi fails; Meena passes → "MEENA"; John fails. "Stream: [ASHA, MEENA]" is printed.',
    'The peek + filter pipeline is built and stored in pipeline. Still nothing runs, so "Pipeline built, nothing checked yet" is printed first.',
    'findFirst() starts the pipeline: peek prints "checking Asha", filter rejects her; "checking Ravi", rejected; "checking Meena", accepted. findFirst has its answer and stops; John is never pulled.',
    '"Found: Meena" is printed.',
    'pipeline.count() is called on an already consumed stream → IllegalStateException is caught and its message is printed.',
    'The remaining lines create fresh streams in different ways: Stream.of (count 3), Arrays.stream (sum 27), IntStream.range ([1, 2, 3, 4]), Stream.iterate + limit ([1, 2, 4, 8, 16]), Stream.generate + limit ([hi, hi, hi]).',
    'Finally the average of 72000, 45000, 91000 and 38000 is 246000 / 4 = 61500.0.',
  ],
  animation: 'stream',
  diagram: {
    title: 'Stream pipeline: source → intermediate → terminal',
    ascii: `  SOURCE                 INTERMEDIATE (lazy)                 TERMINAL (eager)
 ┌──────────┐   ┌──────────────────┐   ┌──────────────────┐   ┌──────────────┐
 │employees │──▶│ filter(sal>50000)│──▶│ map(name upper)  │──▶│ collect(List)│──▶ [ASHA, MEENA]
 │ .stream()│   └──────────────────┘   └──────────────────┘   └──────────────┘
 └──────────┘
 Elements travel ONE AT A TIME through every stage (vertical processing):

   Asha  ──▶ filter ✔ ──▶ map "ASHA"  ──▶ added
   Ravi  ──▶ filter ✘   (dropped)
   Meena ──▶ filter ✔ ──▶ map "MEENA" ──▶ added
   John  ──▶ filter ✘   (dropped)

 No terminal operation  ⇒  nothing runs.
 After the terminal op  ⇒  stream is CLOSED (reuse → IllegalStateException).`,
  },
  mistakes: [
    { mistake: 'Building a pipeline without a terminal operation and expecting it to do something, e.g. list.stream().map(x -> { System.out.println(x); return x; });', fix: 'Intermediate operations are lazy. Add a terminal operation such as forEach, collect or count, or use a plain loop when you only want side effects.' },
    { mistake: 'Storing a Stream in a variable or field and using it twice.', fix: 'A stream is single use. Store the source (the List) or a Supplier<Stream<T>> and call stream() again each time.' },
    { mistake: 'Thinking stream() modifies the original list (for example, expecting filter to remove items from the list).', fix: 'Streams never change their source. Collect the result into a new list, or use list.removeIf(...) if you really want to modify the list.' },
    { mistake: 'Using Stream.iterate or Stream.generate without limit (or takeWhile, Java 9+).', fix: 'They are infinite. Always add a short-circuiting step such as limit(n), or use the three-argument Stream.iterate(seed, hasNext, next) from Java 9.' },
    { mistake: 'Using Stream<Integer> with map(...).reduce(0, Integer::sum) for big numeric work.', fix: 'Use primitive streams (mapToInt, IntStream) to avoid boxing every number, and use their sum()/average().' },
    { mistake: 'Replacing every loop with a stream, including loops that need break, checked exceptions or index-based logic.', fix: 'Streams are a tool, not a rule. Use them when the code reads as a data pipeline; keep a for loop when it is clearer.' },
  ],
  realTimeUsage: [
    'Spring Boot service layers commonly convert repository results: repository.findAll().stream().map(mapper::toDto).toList() to return DTOs from a REST controller.',
    'Spring Data JPA repositories can return Stream<T> (e.g. Stream<Order> streamAllByStatus(...)) for large result sets; such streams must be used inside a transaction and closed (try-with-resources) because they hold a database cursor.',
    'Validation and reporting code filters and aggregates in memory: orders.stream().filter(Order::isPaid).mapToDouble(Order::getAmount).sum().',
    'Configuration and startup code uses streams to process lists of beans, properties or files, e.g. Files.lines(path) returns a Stream<String> for reading log or CSV files line by line.',
    'Important real-world rule: if the data lives in a database, filter and sort in the query (WHERE / ORDER BY / Pageable) instead of loading everything and streaming it in memory.',
  ],
  interview: [
    {
      q: 'What is a Stream in Java 8, and how is it different from a Collection?',
      a: 'A Collection is a data structure that stores elements in memory; you can add, remove and iterate it many times. A Stream stores nothing: it is a pipeline that computes elements on demand from a source. Streams are lazy (work happens only at the terminal operation), can be infinite, are single use, never modify the source, and support internal iteration (the library loops for you) instead of external iteration (your for loop).',
      followUps: ['Can a stream be infinite? How do you stop it?', 'What is internal vs external iteration?', 'Does stream() copy the list?'],
    },
    {
      q: 'What is the difference between intermediate and terminal operations?',
      a: 'Intermediate operations (filter, map, flatMap, sorted, distinct, peek, limit, skip) return a new Stream and are lazy: they only describe the work. Terminal operations (forEach, collect, reduce, count, min, max, findFirst, anyMatch, toList) produce a result or side effect, trigger the actual processing, and close the stream. A pipeline can have many intermediate operations but only one terminal operation.',
      followUps: ['Which operations are short-circuiting?', 'Which intermediate operations are stateful?', 'What happens if there is no terminal operation?'],
    },
    {
      q: 'Explain laziness in streams with an example.',
      a: 'If you build list.stream().peek(print).filter(...) and do not call a terminal operation, nothing is printed. When you call findFirst(), elements flow one at a time through all stages and processing stops at the first match, so later elements are never touched. Laziness enables short-circuiting, avoids unnecessary work and makes infinite streams such as Stream.iterate(1, n -> n + 1).limit(10) possible.',
      followUps: ['In what order are peek and map executed for two elements?', 'Why might peek not print anything before count() in Java 9+?'],
    },
    {
      q: 'Why can a stream not be reused, and how do you work around it?',
      a: 'A stream is a one-shot view over its source; after the terminal operation its internal state is consumed and it is marked closed, so any further operation throws IllegalStateException ("stream has already been operated upon or closed"). The workaround is to create a new stream from the source each time (list.stream() again) or keep a Supplier<Stream<T>> and call get() for every use.',
      followUps: ['Is calling list.stream() expensive?', 'How do you close a stream from Files.lines()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about a Java Stream is correct?',
      options: ['It is a new kind of List that stores elements', 'It always modifies the original collection', 'It is a pipeline that processes elements from a source but stores nothing itself', 'It can only be created from an ArrayList'], answer: 2,
      explanation: 'A stream is not a data structure. It carries elements from a source through operations and never changes the source.',
      whyWrong: ['Streams do not store elements; collections do.', 'Streams never modify their source.', '', 'Streams can come from any Collection, arrays, Stream.of, IntStream.range, files, generators and more.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is a terminal operation?',
      options: ['filter', 'collect', 'map', 'sorted'], answer: 1,
      explanation: 'collect produces a result (such as a List) and triggers the pipeline. The others return a new Stream and are intermediate.',
      whyWrong: ['filter returns a Stream: intermediate.', '', 'map returns a Stream: intermediate.', 'sorted returns a Stream: intermediate (and stateful).'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Stream.of(1, 2, 3)
      .map(x -> x * 2)
      .peek(System.out::print);
System.out.println("|end");`,
      options: ['246|end', '123|end', '|end', 'Compilation error'], answer: 2,
      explanation: 'There is no terminal operation, so the lazy map and peek never run. Only "|end" is printed.',
      whyWrong: ['peek would print 246 only if a terminal operation pulled the elements.', 'Even with a terminal operation, peek is after map, so it would see 2, 4, 6.', '', 'The code compiles fine; it just does nothing.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `Stream<String> s = Stream.of("a", "b");
s.forEach(System.out::print);
s.forEach(System.out::print);`,
      options: ['Prints abab', 'Prints ab only, second call is ignored silently', 'Compilation error', 'Prints ab, then throws IllegalStateException'], answer: 3,
      explanation: 'The first forEach consumes the stream. The second call throws IllegalStateException: stream has already been operated upon or closed.',
      whyWrong: ['A stream cannot be replayed.', 'Java does not ignore it silently; it throws.', 'The compiler cannot know a stream was used; this is a runtime failure.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Stream.of("a", "b")
      .peek(s -> System.out.print("P" + s))
      .map(String::toUpperCase)
      .forEach(s -> System.out.print("F" + s));`,
      options: ['PaFAPbFB', 'PaPbFAFB', 'FAFBPaPb', 'PaPb'], answer: 0,
      explanation: 'Streams process elements vertically: "a" goes through peek, map and forEach before "b" starts.',
      whyWrong: ['', 'That would be horizontal (stage by stage) processing, which streams do not do for stateless operations.', 'peek runs before forEach for each element.', 'forEach is a terminal op and definitely runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does IntStream.range(1, 4).sum() return?',
      options: ['10', '6', '4', '3'], answer: 1,
      explanation: 'range(1, 4) gives 1, 2, 3 (end exclusive). 1 + 2 + 3 = 6. rangeClosed(1, 4) would give 10.',
      whyWrong: ['That is rangeClosed(1, 4).', '', '4 is the exclusive end, not the sum.', '3 is the count of elements, not their sum.'],
    },
    {
      difficulty: 'ADVANCED', question: 'On Java 17, what is printed?',
      code: `long c = List.of(1, 2, 3).stream()
                .peek(System.out::print)
                .count();
System.out.println(c);`,
      options: ['1233', '3', '123', '0'], answer: 1,
      explanation: 'Since Java 9, count() may skip running the pipeline when the size can be computed directly from the source (a SIZED list and no filter/flatMap). peek is never called. Never rely on peek for important side effects.',
      whyWrong: ['This was the Java 8 behaviour; Java 9+ can skip the traversal.', '', 'The count itself is still printed.', 'The list has three elements, so count is 3.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println(
    Stream.iterate(1, n -> n + 1)
          .filter(n -> n % 2 == 0)
          .limit(3)
          .toList());`,
      options: ['It runs forever', '[1, 2, 3]', '[2, 4, 6, 8]', '[2, 4, 6]'], answer: 3,
      explanation: 'The source is infinite, but laziness plus limit(3) stops pulling elements after three even numbers pass the filter.',
      whyWrong: ['limit short-circuits the infinite stream.', 'filter removes odd numbers before limit counts.', 'limit(3) keeps exactly three elements.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot service, a developer writes repository.findAll().stream().filter(o -> o.getStatus() == PAID).toList() on a table with millions of rows. What is the best advice?',
      options: ['Filter in the database with a derived query or @Query (and paginate) instead of loading everything into memory', 'Switch to parallelStream() to make it fast', 'Replace the stream with a for loop', 'It is fine; streams are always efficient'], answer: 0,
      explanation: 'The cost is loading every row from the database. Use findByStatus(PAID, pageable) so the database filters and limits the rows.',
      whyWrong: ['', 'Parallelism does not fix loading millions of rows over the network and into memory.', 'A loop has the same problem: all rows are still loaded.', 'Streams do not change how much data the query fetches.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which pair correctly describes a stream compared with a collection?',
      options: ['Stream: eager and reusable; Collection: lazy', 'Stream: stores data; Collection: computes data on demand', 'Stream: lazy, single use, internal iteration; Collection: stores data, reusable, external iteration', 'There is no real difference, stream is just a faster list'], answer: 2,
      explanation: 'Collections are about storing data; streams are about computing over data. Streams are lazy and single use and do the looping for you.',
      whyWrong: ['It is the other way round: streams are lazy and single use.', 'Reversed: collections store, streams compute.', '', 'They have different purposes, and streams are not automatically faster.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stream', meaning: 'A sequence of elements supporting functional operations; stores nothing, does not modify its source, can be used once.' },
    { term: 'Source', meaning: 'Where elements come from: collection.stream(), Arrays.stream, Stream.of, IntStream.range, Stream.iterate/generate, Files.lines.' },
    { term: 'Intermediate operation', meaning: 'Lazy operation that returns a new Stream (filter, map, sorted, distinct, peek, limit).' },
    { term: 'Terminal operation', meaning: 'Eager operation that produces a result or side effect and closes the stream (collect, forEach, count, reduce, findFirst).' },
    { term: 'Lazy evaluation', meaning: 'Work is delayed until a terminal operation asks for results, and only as much work as needed is done.' },
    { term: 'Short-circuiting', meaning: 'An operation that can finish without looking at every element (findFirst, anyMatch, limit).' },
    { term: 'Primitive stream', meaning: 'IntStream, LongStream, DoubleStream: work on primitives without boxing and offer sum(), average(), range().' },
  ],
  importantNotes: [
    'No terminal operation → nothing executes.',
    'A stream can be consumed only once; reuse throws IllegalStateException.',
    'Streams never modify the source collection.',
    'Elements are processed one at a time through all stages (except stateful operations like sorted).',
    'Stream.iterate and Stream.generate are infinite: always limit them.',
    'stream.toList() (Java 16+) returns an unmodifiable list; Collectors.toList() (Java 8) makes no promise about mutability (it is an ArrayList today).',
    'Java 9 added takeWhile, dropWhile, Stream.ofNullable and a 3-argument Stream.iterate.',
    'peek is meant for debugging; Java may skip it (for example before count() on a sized source).',
  ],
  quickRevision: [
    'Pipeline = source → intermediate ops (lazy) → one terminal op (eager).',
    'Create: list.stream(), Stream.of(...), Arrays.stream(arr), IntStream.range(a, b), Stream.iterate(seed, f).limit(n), Stream.generate(s).limit(n).',
    'Primitive streams avoid boxing: mapToInt / mapToDouble then sum(), average().',
    'Lazy + vertical processing + short-circuit = less work.',
    'Single use. Never modifies the source.',
    'Loop vs stream: stream says WHAT, loop says HOW.',
  ],
}
