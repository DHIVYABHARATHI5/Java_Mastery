import type { Lesson } from '../types'

export const limitOperation: Lesson = {
  slug: 'm6-limit',
  javaVersion: 'Java 8+',
  readMinutes: 17,
  kidExplanation:
    'At a birthday party, the host says: "The first 3 children in the line get a balloon." The host hands out balloons to child 1, child 2 and child 3, then stops. It does not matter if 50 more children are waiting; the host does not even look at them. limit(3) works exactly like that: it lets the first 3 items through and then tells everyone else, "We are done."',
  simplerExplanation:
    'Think of a tap filling a glass. The tap could run forever, but you turn it off when the glass is full. limit(n) is your hand turning off the tap after n items. Another example: a TV show playlist set to "play 5 episodes". Even if the series has 200 episodes, it plays 5 and stops. That is why limit() lets you use an endless stream safely: it stops asking for more.',
  definition:
    'limit(long maxSize) is a short-circuiting, stateful intermediate operation that returns a stream of at most maxSize elements, taken from the start of the stream in encounter order. If the stream has fewer elements, all of them pass. A negative maxSize throws IllegalArgumentException. Because it short-circuits, it can turn an infinite stream into a finite one.',
  why: [
    'To take the "top N" items after sorting, for example the 5 highest-paid employees.',
    'To make infinite streams (Stream.iterate, Stream.generate) finite and usable.',
    'To save work: elements after the limit are never pulled, so expensive map() or filter() calls do not run for them.',
    'Together with skip() it gives a simple in-memory pagination idea: skip(page * size).limit(size).',
  ],
  realWorld: {
    title: 'Showing the top 5 search results',
    text: 'An online shop finds 2,000 matching products, sorts them by rating and shows only the first 5 on the home page widget. In Java that is products.stream().sorted(byRatingDesc).limit(5).collect(toList()). The rest of the list is never shown in that widget.',
  },
  internal: [
    'limit() adds a stage that keeps a counter. Each element that reaches it decrements the counter and is passed downstream.',
    'When the counter reaches 0, the stage signals that it wants no more elements (cancellationRequested). The terminal operation checks this flag and stops pulling from the source. That is short-circuiting.',
    'Because elements are processed one at a time (vertical, element-by-element processing), stages before limit() only run for the elements that are actually pulled. In the example, peek() sees only A and B.',
    'If a stateful operation such as sorted() comes BEFORE limit(), sorted() must still consume the whole source first, because it cannot know the smallest element until it has seen all of them. limit() saves work only for stages after that barrier.',
    'On an ordered parallel stream, limit() must return the first n in encounter order, which needs buffering and coordination, so it can be slow. If any n elements are fine, unordered().limit(n) is cheaper.',
    'limit(n) on IntStream, LongStream and DoubleStream works the same way.',
  ],
  syntax: {
    code: `Stream<T> limit(long maxSize)

// first n elements
list.stream().limit(3)

// make an infinite stream finite
Stream.iterate(1, n -> n * 2).limit(10)

// top N after sorting
emps.stream()
    .sorted(Comparator.comparing(Emp::getSalary).reversed())
    .limit(5)`,
    note: 'maxSize must be >= 0 (limit(0) gives an empty stream). Put limit() as early as possible when it does not change the meaning.',
  },
  example: {
    title: 'limit() on lists and infinite streams, short-circuiting, and position in the pipeline',
    code: `import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public class LimitDemo {
    public static void main(String[] args) {
        List<String> products = List.of("Laptop", "Mouse", "Keyboard", "Monitor", "Webcam");
        System.out.println("Top 3   : " + products.stream().limit(3).collect(Collectors.toList()));

        List<Integer> powers = Stream.iterate(1, n -> n * 2)   // infinite: 1, 2, 4, 8 ...
                .limit(6)
                .collect(Collectors.toList());
        System.out.println("Powers  : " + powers);

        System.out.print("Pulled  :");
        Stream.of("A", "B", "C", "D", "E")
                .peek(s -> System.out.print(" saw " + s))
                .limit(2)
                .forEach(s -> System.out.print(" -> " + s));
        System.out.println();

        System.out.println("filter->limit: " + IntStream.rangeClosed(1, 10)
                .filter(n -> n % 2 == 0).limit(3).boxed().collect(Collectors.toList()));
        System.out.println("limit->filter: " + IntStream.rangeClosed(1, 10)
                .limit(3).filter(n -> n % 2 == 0).boxed().collect(Collectors.toList()));

        List<Integer> temps = List.of(21, 24, 29, 35, 22, 19);
        System.out.println("limit(3)     : " + temps.stream().limit(3).collect(Collectors.toList()));
        System.out.println("takeWhile<25 : " + temps.stream()
                .takeWhile(t -> t < 25).collect(Collectors.toList()));
    }
}`,
    output: `Top 3   : [Laptop, Mouse, Keyboard]
Powers  : [1, 2, 4, 8, 16, 32]
Pulled  : saw A -> A saw B -> B
filter->limit: [2, 4, 6]
limit->filter: [2]
limit(3)     : [21, 24, 29]
takeWhile<25 : [21, 24]`,
    lineByLine: [
      { lines: '1-4', text: 'Imports. List.of is Java 9+; takeWhile (line 31) is Java 9+.' },
      { lines: '8-9', text: 'limit(3) passes only the first three products in list order.' },
      { lines: '11-13', text: 'Stream.iterate(1, n -> n * 2) is infinite. Without limit(6), collect() would never finish (and would run out of memory). limit(6) stops it after 6 values.' },
      { lines: '16-20', text: 'peek() prints every element it sees. Because limit(2) short-circuits, peek() only sees A and B; C, D and E are never pulled from the source.' },
      { lines: '21', text: 'Ends the "Pulled" line.' },
      { lines: '23-24', text: 'filter THEN limit: keep even numbers, then take the first 3 of them: [2, 4, 6].' },
      { lines: '25-26', text: 'limit THEN filter: take 1, 2, 3 first, then keep the even ones: [2]. Same operations, different order, different answer.' },
      { lines: '28-29', text: 'limit(3) is count-based: always the first 3 elements, whatever their values.' },
      { lines: '30-31', text: 'takeWhile (Java 9) is condition-based: it takes elements while t < 25 and stops at the first failure (29). It does not look at 22 or 19 later on.' },
    ],
  },
  execution: [
    'products.stream().limit(3): collect() pulls Laptop, Mouse, Keyboard. After the third, limit signals "done" and Monitor and Webcam are never read.',
    'Stream.iterate produces 1, then 2, 4, 8, 16, 32. After 6 elements limit stops the pipeline, so the infinite source is safe.',
    'forEach starts pulling. A goes through peek ("saw A") then limit (count 1) then forEach ("-> A").',
    'B goes through the same path ("saw B", "-> B"). limit\'s counter is now 0, so it requests cancellation. The source is not asked for C.',
    'filter→limit: 1 fails, 2 passes (count 1), 3 fails, 4 passes (2), 5 fails, 6 passes (3) → stop. Result [2, 4, 6]. Elements 7 to 10 are never generated.',
    'limit→filter: limit passes 1, 2, 3 and stops. filter keeps only 2. Result [2].',
    'limit(3) on temps gives [21, 24, 29]. takeWhile(t < 25) takes 21, 24, sees 29, and stops: [21, 24].',
  ],
  animation: 'stream',
  diagram: {
    title: 'limit(2) short-circuits the whole pipeline',
    ascii: `  SOURCE            INTERMEDIATE               TERMINAL
  A B C D E ──▶ peek(print) ──▶ limit(2) ──▶ forEach(print)

  A ─▶ peek "saw A" ─▶ limit count=1 ─▶ "-> A"
  B ─▶ peek "saw B" ─▶ limit count=2 ─▶ "-> B"
                        │
                        └── full! cancellationRequested = true
  C, D, E  ✗ never pulled from the source

  Infinite source:  iterate(1, n*2) ──▶ limit(6) ──▶ collect
                    1 2 4 8 16 32 ✂ stop`,
  },
  mistakes: [
    {
      mistake: 'Collecting an infinite stream without limit(): Stream.iterate(1, n -> n + 1).collect(toList()).',
      fix: 'The program never finishes and eventually throws OutOfMemoryError. Always add limit(n), or use takeWhile (Java 9) or the 3-argument Stream.iterate(seed, hasNext, next) (Java 9).',
    },
    {
      mistake: 'Putting limit() in the wrong place, e.g. limit(10) before filter() when you wanted "10 matching items".',
      fix: 'Think about the meaning: filter→limit gives the first n matches; limit→filter filters only the first n elements. Read the pipeline top to bottom like a sentence.',
    },
    {
      mistake: 'Taking "top N" without sorting: emps.stream().limit(5) and assuming you get the 5 highest salaries.',
      fix: 'limit takes the first n in encounter order. Sort first: sorted(comparing(Emp::getSalary).reversed()).limit(5).',
    },
    {
      mistake: 'Loading a whole table and then calling limit() in Java: repository.findAll().stream().limit(10).',
      fix: 'All rows are still fetched from the database. Push the limit to SQL: Spring Data findTop10By..., a Pageable, or setMaxResults() in JPA.',
    },
    {
      mistake: 'Expecting a filter that never matches to finish because limit() is there: Stream.generate(() -> 1).filter(n -> n > 1).limit(1).',
      fix: 'limit() stops only after it has received n elements. If nothing ever reaches it, an infinite source runs forever.',
    },
  ],
  realTimeUsage: [
    'Spring Data JPA derived queries push the limit into SQL: List<Employee> findTop5ByOrderBySalaryDesc() generates a query with a row limit, so only 5 rows are read. Prefer this over findAll().stream().limit(5).',
    'Dashboards in Spring Boot services often show "latest 10 events" from an in-memory list or cache: events.stream().sorted(byTimeDesc).limit(10).collect(toList()).',
    'Generating test data or IDs with Stream.generate(UUID::randomUUID).limit(100) in unit and integration tests.',
    'Retry or polling logic: Stream.iterate(1, attempt -> attempt + 1).limit(maxRetries) to model a fixed number of attempts.',
    'Logging or debugging only a sample: records.stream().limit(20).forEach(log::debug) to avoid flooding log files.',
  ],
  interview: [
    {
      q: 'What does "short-circuiting" mean for limit(), and why does it matter?',
      a: 'A short-circuiting operation can finish without processing the whole input. Once limit(n) has passed n elements, it tells the pipeline to stop, and the terminal operation stops pulling from the source. That is what makes infinite streams usable (Stream.iterate(...).limit(10)) and it saves work, because elements after the limit never go through map() or filter(). Stateful operations placed before it, like sorted(), still have to read everything.',
      followUps: [
        'Which terminal operations are short-circuiting? (findFirst, findAny, anyMatch, allMatch, noneMatch)',
        'Does Stream.iterate(...).sorted().limit(5) ever finish?',
      ],
    },
    {
      q: 'What is the difference between limit() and takeWhile()?',
      a: 'limit(n) is count-based: it takes the first n elements regardless of their values. takeWhile(predicate), added in Java 9, is condition-based: it takes elements from the start while the predicate is true and stops at the first element that fails, even if later elements would pass. filter() is different again: it checks every element and never stops early. On an unordered stream takeWhile\'s result is not well defined, while limit still returns n elements (any n).',
      followUps: ['What is the counterpart of takeWhile for skipping?', 'How would you do takeWhile in Java 8?'],
    },
    {
      q: 'Why can limit() be slow on parallel streams?',
      a: 'For an ordered stream, limit(n) must return the FIRST n elements in encounter order. In parallel, different threads process different chunks, so the framework has to buffer and coordinate chunks to know which elements really come first. If you do not care which n elements you get, call unordered() first, or use a sequential stream, which is often faster for this case anyway.',
      followUps: ['What does unordered() actually change?', 'When are parallel streams worth it at all?'],
    },
    {
      q: 'In a Spring Boot app, how would you fetch the top 5 highest-paid employees?',
      a: 'Let the database do it: a derived query List<Employee> findTop5ByOrderBySalaryDesc(), a JPQL query with a Pageable (PageRequest.of(0, 5, Sort.by("salary").descending())), or setMaxResults(5) on a TypedQuery. Using findAll().stream().sorted(...).limit(5) works but loads every row into memory, which is wasteful for large tables. limit() is great for data that is already in memory.',
      followUps: ['What SQL does findTop5 generate?', 'What is the difference between findFirst and findTop in Spring Data?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What does limit(3) return?',
      options: [
        'A stream with exactly 3 elements, padded with null if needed',
        'The 3rd element',
        'A stream with at most the first 3 elements',
        'A List of 3 elements',
      ],
      answer: 2,
      explanation: 'limit(n) is an intermediate operation returning a stream of at most n elements from the start.',
      whyWrong: [
        'If there are fewer elements, you simply get fewer; nothing is padded.',
        'It returns a Stream, not a single element.',
        '',
        'It returns a Stream; you need a terminal operation like collect() to get a List.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `System.out.println(Stream.of(1, 2, 3).limit(5).count());`,
      options: ['5', '3', '0', 'IllegalArgumentException'],
      answer: 1,
      explanation: 'limit(5) means "at most 5". The stream only has 3 elements, so count() is 3.',
      whyWrong: [
        'limit never creates elements.',
        '',
        'All 3 elements pass because 3 < 5.',
        'A limit larger than the stream size is allowed; only a negative value throws.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'Which operation makes Stream.iterate(1, n -> n + 1) safe to collect into a list?',
      options: ['sorted()', 'distinct()', 'map()', 'limit(n)'],
      answer: 3,
      explanation: 'limit(n) short-circuits after n elements, turning the infinite stream into a finite one.',
      whyWrong: [
        'sorted() needs ALL elements first, so it never finishes on an infinite stream.',
        'distinct() keeps asking for more elements; it does not stop the stream.',
        'map() transforms elements one by one but never stops the stream.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.iterate(1, n -> n + 3)
          .limit(4)
          .collect(Collectors.toList()));`,
      options: ['[1, 4, 7, 10]', '[1, 2, 3, 4]', '[3, 6, 9, 12]', '[1, 4, 7, 10, 13]'],
      answer: 0,
      explanation: 'iterate starts at the seed 1 and adds 3 each time; limit(4) keeps 4 values.',
      whyWrong: [
        '',
        'The function adds 3, not 1.',
        'The seed 1 is the first element.',
        'limit(4) keeps only four elements.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Stream.of("x", "y", "z")
      .peek(System.out::print)
      .limit(1)
      .forEach(System.out::print);`,
      options: ['xyzx', 'x', 'xx', 'xyz'],
      answer: 2,
      explanation: 'Only "x" is pulled: peek prints it, limit passes it, forEach prints it again. Then limit short-circuits and "y" is never pulled.',
      whyWrong: [
        'Streams process element by element, and limit(1) stops after the first one, so peek never sees y and z.',
        'forEach also prints the element.',
        '',
        'peek does not see y or z, and forEach prints x too.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    IntStream.range(0, 10)
             .limit(5)
             .filter(n -> n > 2)
             .count());`,
      options: ['7', '5', '3', '2'],
      answer: 3,
      explanation: 'limit(5) keeps 0, 1, 2, 3, 4. filter(n > 2) keeps 3 and 4. count() is 2.',
      whyWrong: [
        'That would be filter before limit with no limit at all (3..9).',
        'filter removes 0, 1 and 2.',
        'Only 3 and 4 are greater than 2 in 0..4.',
        '',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens when this runs?',
      code: `Stream.generate(() -> 1)
      .filter(n -> n > 1)
      .limit(1)
      .forEach(System.out::println);`,
      options: [
        'Prints nothing and ends immediately',
        'Prints 1',
        'Runs forever',
        'Throws IllegalStateException',
      ],
      answer: 2,
      explanation: 'No element ever passes the filter, so limit(1) never receives anything and never short-circuits. The infinite source keeps producing 1s forever.',
      whyWrong: [
        'limit only stops after it has received 1 element; it never gets one.',
        '1 > 1 is false, so nothing passes the filter.',
        '',
        'No exception is thrown; it just loops.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What does Stream.of(1, 2, 3).limit(-1) do?',
      options: [
        'Returns all elements',
        'Throws IllegalArgumentException',
        'Returns an empty stream',
        'Returns the last element',
      ],
      answer: 1,
      explanation: 'maxSize must not be negative. The check happens immediately when limit() is called, even before a terminal operation.',
      whyWrong: [
        'Negative values are rejected, not treated as "no limit".',
        '',
        'limit(0) returns an empty stream; -1 throws.',
        'limit never counts from the end.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'For temps [21, 24, 29, 22], what do limit(2) and takeWhile(t -> t < 25) return?',
      options: [
        'Both [21, 24], but only by coincidence: limit counts elements, takeWhile stops at the first element that fails the condition',
        'limit(2) gives [21, 24]; takeWhile gives [21, 24, 22]',
        'Both return [21, 24, 22]',
        'takeWhile is Java 8, limit is Java 9',
      ],
      answer: 0,
      explanation: 'limit(2) takes 2 elements by count. takeWhile takes 21, 24, then stops at 29 and never looks at 22. Same result here, but for different reasons.',
      whyWrong: [
        '',
        'takeWhile stops at 29; it does not continue to 22 (that would be filter).',
        'limit(2) returns only 2 elements, and takeWhile stops at 29.',
        'limit is Java 8; takeWhile was added in Java 9.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Best way to get the 5 newest orders from a table with millions of rows in Spring Data JPA?',
      options: [
        'orderRepository.findAll().stream().limit(5)',
        'orderRepository.findAll().stream().sorted(byDateDesc).limit(5)',
        'Stream.iterate over the IDs and call findById 5 times',
        'A derived query like findTop5ByOrderByCreatedAtDesc() so the database returns only 5 rows',
      ],
      answer: 3,
      explanation: 'The database sorts and limits, so only 5 rows travel over the network and into memory.',
      whyWrong: [
        'Loads all rows and returns 5 arbitrary ones (no sorting).',
        'Correct result, but loads millions of rows into memory first.',
        'IDs do not tell you which orders are newest, and this makes many queries.',
        '',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'limit(n)', meaning: 'Short-circuiting stateful intermediate operation: at most the first n elements.' },
    { term: 'Short-circuiting', meaning: 'Can finish without processing all elements, which is what makes infinite streams usable.' },
    { term: 'Infinite stream', meaning: 'A stream with no natural end, e.g. Stream.iterate(seed, f) or Stream.generate(supplier).' },
    { term: 'takeWhile (Java 9)', meaning: 'Takes elements while a predicate is true; stops at the first failure.' },
    { term: 'Encounter order', meaning: 'The order the source presents elements; limit takes the first n in this order.' },
  ],
  importantNotes: [
    'limit(n) = at most n elements; fewer if the stream is shorter. limit(0) = empty; negative = IllegalArgumentException.',
    'It short-circuits: later elements are never pulled, so earlier stages run only for the pulled elements.',
    'Position matters: filter→limit ≠ limit→filter.',
    'sorted() before limit() still reads everything; it never finishes on an infinite stream.',
    'For database data, push the limit to SQL (findTopN, Pageable) instead of limiting in Java.',
  ],
  quickRevision: [
    'stream.limit(n) → first n elements in encounter order.',
    'Stream.iterate(1, n -> n * 2).limit(6) → [1, 2, 4, 8, 16, 32].',
    'peek before limit shows only the pulled elements.',
    'limit = count-based; takeWhile (9) = condition-based; filter = checks all.',
    'Parallel + order not needed → unordered().limit(n).',
  ],
}
