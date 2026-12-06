import type { Lesson } from '../types'

export const parallelStreams: Lesson = {
  slug: 'm6-parallel-streams',
  javaVersion: 'Java 8 (example uses List.of, Java 9+)',
  readMinutes: 22,
  kidExplanation:
    'Your teacher gives you a jar with 1,000 marbles to count. Alone, it takes a long time. So you pour the marbles into four bowls, and four friends count one bowl each at the same time. At the end you add the four numbers together. That is a parallel stream: the work is split into pieces, many helpers work at once, and the answers are joined. But if the jar has only 5 marbles, sharing them out takes longer than just counting them yourself!',
  simplerExplanation:
    'Think of washing dishes after a big party. One person washing 200 plates is slow. Four people at four sinks finish much faster, as long as each has their own sink. If all four try to use one sink at once, they bump into each other and plates get broken. In a parallel stream, each helper (thread) should work on its own part and never share one bowl or list. Another example: cutting a big pizza. Many friends can eat slices at the same time, but if you only have one slice, cutting it into tiny parts just wastes time.',
  definition:
    'A parallel stream is a stream whose operations are run by several threads at the same time. You create one with collection.parallelStream() or by calling parallel() on any stream. Behind the scenes, the stream uses a Spliterator to split the source into chunks, runs each chunk on threads of the shared ForkJoinPool.commonPool(), and combines the partial results. The pipeline code looks the same as a sequential one, but it is only faster and correct when the data is large, the work is CPU-bound, the source splits well, and the operations are stateless, non-interfering and associative.',
  why: [
    'Modern CPUs have many cores. A sequential stream uses one; a parallel stream can use all of them for big CPU-heavy work like summing, filtering or transforming millions of items.',
    'It is a one-word change (parallel() or parallelStream()) instead of writing threads, executors and locks by hand.',
    'The Fork/Join framework splits work recursively and uses work-stealing, so idle threads take tasks from busy threads automatically.',
    'Interviews love it because it tests whether you understand when NOT to use it: small data, I/O, LinkedList, shared mutable state and ordering pitfalls.',
  ],
  realWorld: {
    title: 'Exam paper correction',
    text: 'A board office has 100,000 answer sheets. The chief examiner splits the pile in half, then in half again, until each examiner has a small bundle (Spliterator splitting). Examiners correct their bundles at the same time (ForkJoinPool threads). An examiner who finishes early takes a bundle from someone still busy (work-stealing). Finally the marks are totalled (combine). If the office had only 10 sheets, organising the examiners would take longer than one person correcting them.',
  },
  internal: [
    'parallel() just sets a flag on the whole pipeline. Calling sequential() later clears it. The last call wins and the entire pipeline runs in that one mode; you cannot make only part of a pipeline parallel.',
    'When the terminal operation runs, the stream asks the source\'s Spliterator to trySplit() into two halves, again and again, until the pieces are small enough. ArrayList, arrays and IntStream.range split instantly by index; LinkedList and Stream.iterate must be walked to split, so they parallelise badly.',
    'Each piece becomes a ForkJoinTask executed on ForkJoinPool.commonPool(). The calling thread (for example main) also helps run tasks. The common pool size is by default (number of CPU cores - 1) and can be changed with the system property java.util.concurrent.ForkJoinPool.common.parallelism.',
    'Work-stealing: each worker thread has its own deque of tasks. Idle workers steal tasks from the other end of a busy worker\'s deque, which balances uneven work.',
    'Partial results are combined in a tree: sums are added, and collect() uses the Collector\'s combiner to merge per-thread containers. Because each thread has its own container, collect() is safe without locks.',
    'Ordered sources (List, arrays, ranges) keep their encounter order in the final result of collect(), toList() and findFirst(), even in parallel. Keeping order costs extra buffering, so unordered() can speed up operations like distinct() or limit() when order does not matter.',
    'forEach() on a parallel stream runs actions in whatever order threads finish; forEachOrdered() runs them in encounter order, which removes most of the parallel benefit for that step.',
    'reduce(identity, op) is applied separately on each chunk, so the identity is used once per chunk. That is why the identity must be a true identity (0 for sum, 1 for product) and op must be associative.',
    'There is one common pool per JVM. Every parallel stream in the application (and CompletableFuture async methods without an executor) shares it, so a blocking task can starve all of them.',
  ],
  syntax: {
    code: `// Two ways to get a parallel stream
List<Integer> data = ...;
data.parallelStream().map(x -> x * 2).toList();
IntStream.range(0, 1_000_000).parallel().sum();

// Check and switch the mode (last call wins)
stream.isParallel();
stream.parallel().filter(...).sequential().forEach(...);   // runs fully sequential

// Order-sensitive terminal operations
stream.forEachOrdered(System.out::println);   // keeps encounter order
stream.findFirst();                           // first in encounter order
stream.findAny();                             // any element, fastest in parallel

// Run in your own pool instead of the common pool (common workaround)
ForkJoinPool pool = new ForkJoinPool(4);
long r = pool.submit(() -> data.parallelStream().mapToLong(x -> x).sum()).get();
pool.shutdown();`,
    note: 'The custom ForkJoinPool trick works because a parallel stream started from a ForkJoinPool thread runs its tasks in that pool. It is widely used, but it is an implementation behaviour rather than a documented guarantee.',
  },
  example: {
    title: 'Safe parallel stream patterns: sum, collect, ordering, findFirst and a custom pool',
    code: `import java.util.*;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.*;

public class ParallelDemo {
    public static void main(String[] args) throws Exception {
        List<String> words = List.of("java", "stream", "fork", "join");
        System.out.println("isParallel: " + words.parallelStream().isParallel());

        long seqSum = LongStream.rangeClosed(1, 1_000_000).sum();
        long parSum = LongStream.rangeClosed(1, 1_000_000).parallel().sum();
        System.out.println("Sequential sum: " + seqSum);
        System.out.println("Parallel sum:   " + parSum);

        List<Integer> evens = IntStream.range(0, 10_000).parallel()
                .filter(n -> n % 2 == 0)
                .boxed()
                .collect(Collectors.toList());
        System.out.println("collect() size: " + evens.size() + ", first: " + evens.get(0));

        System.out.print("forEachOrdered: ");
        IntStream.rangeClosed(1, 8).parallel()
                .forEachOrdered(n -> System.out.print(n + " "));
        System.out.println();

        int first = IntStream.rangeClosed(1, 100).parallel()
                .filter(n -> n % 7 == 0)
                .findFirst()
                .getAsInt();
        System.out.println("findFirst: " + first);

        int good = IntStream.rangeClosed(1, 100).parallel().reduce(0, Integer::sum);
        System.out.println("reduce(0, sum): " + good);

        ForkJoinPool pool = new ForkJoinPool(4);
        long squares = pool.submit(() ->
                LongStream.rangeClosed(1, 100).parallel().map(x -> x * x).sum()).get();
        pool.shutdown();
        System.out.println("Custom pool sum of squares: " + squares);
    }
}`,
    output: `isParallel: true
Sequential sum: 500000500000
Parallel sum:   500000500000
collect() size: 5000, first: 0
forEachOrdered: 1 2 3 4 5 6 7 8 
findFirst: 7
reduce(0, sum): 5050
Custom pool sum of squares: 338350`,
    lineByLine: [
      { lines: '7-8', text: 'parallelStream() on a collection returns a parallel stream. isParallel() confirms the mode.' },
      { lines: '10-11', text: 'The same sum computed sequentially and in parallel. LongStream.rangeClosed splits perfectly by index and sum() is associative, so this is the ideal case for parallel.' },
      { lines: '12-13', text: 'Both print 500000500000. Sum is order-independent, so the parallel answer is always the same.' },
      { lines: '15-18', text: 'The correct way to build a list in parallel: let collect() give each thread its own list and merge them. No shared ArrayList, no locks.' },
      { lines: '19', text: 'Always 5000 even numbers, and the first one is 0, because collect() keeps encounter order for an ordered source.' },
      { lines: '21-24', text: 'forEachOrdered prints 1 to 8 in order even though the stream is parallel. With plain forEach the order would change from run to run, so it is not printed here.' },
      { lines: '26-30', text: 'findFirst() on a parallel stream still returns the first match in encounter order: 7. findAny() could return 14, 21 or any other multiple of 7.' },
      { lines: '32-33', text: 'reduce with identity 0 and the associative Integer::sum is safe in parallel: always 5050.' },
      { lines: '35-38', text: 'Submitting the pipeline to our own ForkJoinPool of 4 threads keeps the work out of the shared common pool. Always shut the pool down afterwards.' },
      { lines: '39', text: 'Sum of squares 1² + 2² + ... + 100² = 338350.' },
    ],
  },
  execution: [
    'main() creates a list of 4 words; parallelStream().isParallel() prints true.',
    'LongStream.rangeClosed(1, 1_000_000).sum() runs on main. The parallel version splits the range into chunks, runs them on main plus common-pool workers, and adds the partial sums.',
    'The evens pipeline filters on many threads. Each thread fills its own list; the combiner joins the lists in encounter order, so evens = [0, 2, 4, ...] with 5000 elements.',
    'forEachOrdered: worker threads may finish 5 before 2, but the stream buffers results and calls the action in order 1 2 3 4 5 6 7 8.',
    'findFirst: several threads may find multiples of 7, but the stream reports the one earliest in the range, which is 7.',
    'reduce(0, Integer::sum): each chunk starts from 0, chunk sums are added, giving 5050.',
    'pool.submit(...) runs the pipeline inside the custom 4-thread pool; get() waits for 338350; shutdown() releases the threads.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Fork/Join: split, process in parallel, combine',
    ascii: `   source (ArrayList / range)          Spliterator.trySplit()
           [1 ............ 8]
                 /      \\                    fork
          [1 .. 4]      [5 .. 8]
           /    \\        /    \\
        [1,2] [3,4]   [5,6] [7,8]         each chunk on a thread
          │     │       │     │           of ForkJoinPool.commonPool
     filter/map filter/map filter/map filter/map   (intermediate ops)
          │     │       │     │
          └──┬──┘       └──┬──┘           join / combine
             └──────┬──────┘
               terminal op: sum / collect / reduce

  forEach        → order depends on thread timing
  forEachOrdered → 1 2 3 4 5 6 7 8 (encounter order)`,
  },
  mistakes: [
    {
      mistake: 'Adding to a shared ArrayList from a parallel stream: IntStream.range(0, 100_000).parallel().forEach(list::add).',
      fix: 'ArrayList is not thread-safe. Two threads write to the same slot or resize at the same time, so you may lose elements, see nulls or even get ArrayIndexOutOfBoundsException, and the size changes from run to run. Use collect(Collectors.toList()) or toList() instead.',
    },
    {
      mistake: 'Using parallel() for a small list (say 100 items) or cheap work and expecting a speed-up.',
      fix: 'Splitting, scheduling tasks and merging results has a fixed cost. For small data or trivial operations the sequential stream is usually faster. Measure with a proper benchmark (JMH) before switching.',
    },
    {
      mistake: 'Calling a REST API or the database inside a parallel stream to "speed up" I/O.',
      fix: 'Blocking I/O ties up the few common-pool threads (cores - 1) and slows every other parallel stream in the JVM. Use an ExecutorService or CompletableFuture with a dedicated pool sized for I/O (or virtual threads in Java 21).',
    },
    {
      mistake: 'Using reduce with a non-associative operation or a wrong identity, e.g. reduce(0, (a, b) -> a - b) or reduce(10, Integer::sum).',
      fix: 'In parallel the operation is applied per chunk and the identity once per chunk, so the result changes with the split. Sequentially reduce(10, Integer::sum) over 1..4 gives 20, but in parallel it can give 50 or more. Use only associative operations with a true identity, and add constants after the reduction.',
    },
    {
      mistake: 'Expecting forEach on a parallel stream to print in order.',
      fix: 'forEach makes no ordering promise in parallel. Use forEachOrdered when order matters, or better, collect the results and print them afterwards.',
    },
    {
      mistake: 'Parallelising a LinkedList, Stream.iterate or a stream with boxed Integer objects and heavy sorted()/distinct().',
      fix: 'These split poorly or add boxing and buffering costs. Prefer arrays, ArrayList, IntStream.range and primitive streams (IntStream, LongStream) for parallel work.',
    },
  ],
  realTimeUsage: [
    'In Spring Boot web applications, parallel streams are usually avoided inside request handlers: Tomcat already runs many requests at once on its own threads, and all of them would share the one small common pool. Teams use a dedicated ExecutorService or @Async with a configured ThreadPoolTaskExecutor instead.',
    'Batch and data-processing jobs (for example Spring Batch steps or a nightly report) sometimes use parallel streams for CPU-heavy, in-memory work such as computing totals, scoring or transforming large lists that are already loaded.',
    'JPA entities and Hibernate sessions are not thread-safe, and lazy loading needs the transaction bound to the current thread, so mapping entities to DTOs in a parallel stream can fail with LazyInitializationException. Keep entity access sequential.',
    'Spring\'s transaction and security context are stored in ThreadLocals, so code running on common-pool threads does not see the current @Transactional transaction or SecurityContext.',
    'Image resizing, encryption/hash computation and large in-memory analytics are typical places where parallel streams on arrays or ArrayLists give real speed-ups.',
  ],
  interview: [
    {
      q: 'When should you use a parallel stream, and when should you avoid it?',
      a: 'Use it when the data set is large, the per-element work is CPU-bound, the source splits cheaply (arrays, ArrayList, IntStream.range), and the operations are stateless and associative with no shared mutable state, for example summing or transforming millions of numbers. Avoid it for small collections, I/O or blocking calls, LinkedList or iterate-based sources, order-dependent work (forEachOrdered, limit on ordered streams), heavy boxing, and inside web request handling where the shared common pool can be starved. Always measure; parallel is not automatically faster.',
      followUps: ['What is the NQ model?', 'Why does LinkedList parallelise badly?', 'How would you benchmark it correctly?'],
    },
    {
      q: 'Which thread pool do parallel streams use? How can you control it?',
      a: 'They use ForkJoinPool.commonPool(), a JVM-wide pool with (cores - 1) worker threads by default, plus the calling thread. You can change its size globally with -Djava.util.concurrent.ForkJoinPool.common.parallelism=N. To isolate a task, a common workaround is to submit the pipeline to a custom ForkJoinPool: pool.submit(() -> list.parallelStream()...).get(); the stream then runs in that pool. This behaviour is widely used but not formally documented.',
      followUps: ['What is work-stealing?', 'What else uses the common pool?', 'What happens if one task blocks?'],
    },
    {
      q: 'Why can a parallel stream give a wrong result?',
      a: 'Three common reasons. First, shared mutable state: adding to an ArrayList or updating a plain counter from forEach is a data race, so elements are lost or exceptions are thrown. Second, non-associative operations in reduce, such as subtraction, give different answers depending on how the data is split. Third, a wrong identity, like reduce(10, Integer::sum), is applied once per chunk. The fixes are to use collect() or built-in terminal operations, keep lambdas stateless, and only reduce with associative functions and true identities.',
      followUps: ['Is using AtomicInteger inside forEach a good fix?', 'What does "non-interfering" mean?', 'Is Collections.synchronizedList a good fix?'],
    },
    {
      q: 'What is the difference between forEach and forEachOrdered, and findAny and findFirst, on a parallel stream?',
      a: 'forEach runs the action as soon as each thread has an element, so the order is unpredictable; forEachOrdered runs actions in encounter order, which forces waiting and buffering. findFirst returns the first element in encounter order, so threads must coordinate; findAny returns whichever match is found first by any thread, so it is faster but can differ between runs. On a sequential stream both pairs behave the same in practice. Choose forEach and findAny when order does not matter.',
      followUps: ['Does collect(toList()) keep order in parallel?', 'What does unordered() do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'How do you get a parallel stream from a List called list?',
      options: ['list.stream(true)', 'list.parallelStream()', 'list.threads().stream()', 'Stream.parallel(list)'],
      answer: 1,
      explanation: 'Collection.parallelStream() returns a possibly parallel stream. Any stream can also be switched with .parallel().',
      whyWrong: ['stream() takes no arguments.', '', 'There is no threads() method on List.', 'There is no static Stream.parallel(list) method.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which thread pool runs parallel stream tasks by default?',
      options: ['A new thread for each element', 'The Tomcat request thread pool', 'ForkJoinPool.commonPool()', 'Executors.newCachedThreadPool()'],
      answer: 2,
      explanation: 'Parallel streams run on the JVM-wide ForkJoinPool.commonPool(), plus the calling thread.',
      whyWrong: ['Creating a thread per element would be far too expensive.', 'Streams know nothing about Tomcat.', '', 'No cached thread pool is created.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which terminal operation processes elements of a parallel stream in encounter order?',
      options: ['forEachOrdered()', 'forEach()', 'peek()', 'findAny()'],
      answer: 0,
      explanation: 'forEachOrdered guarantees encounter order for ordered streams, even in parallel.',
      whyWrong: ['', 'forEach gives no order guarantee in parallel.', 'peek is an intermediate operation for debugging, with no ordering promise.', 'findAny may return any matching element.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `List<Integer> r = List.of(1, 2, 3, 4, 5).parallelStream()
        .map(n -> n * n)
        .collect(Collectors.toList());
System.out.println(r);`,
      options: ['Squares in a random order', '[25, 16, 9, 4, 1]', 'ConcurrentModificationException', '[1, 4, 9, 16, 25]'],
      answer: 3,
      explanation: 'The work happens on several threads, but collect() on an ordered source keeps encounter order in the result.',
      whyWrong: [
        'collect() preserves encounter order; only side-effects like forEach are unordered.',
        'The order is not reversed.',
        'Nothing modifies the source list.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Which source is the WORST choice for a parallel stream?',
      options: ['int[] array', 'LinkedList', 'ArrayList', 'IntStream.range(0, n)'],
      answer: 1,
      explanation: 'A LinkedList must be walked node by node to split, so splitting is slow and uneven. Arrays, ArrayList and ranges split in O(1) by index.',
      whyWrong: ['Arrays split perfectly by index.', '', 'ArrayList is backed by an array and splits well.', 'Ranges split perfectly and avoid boxing.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Sequentially, IntStream.rangeClosed(1, 4).reduce(10, Integer::sum) is 20. What about the parallel version?',
      code: `int r = IntStream.rangeClosed(1, 4).parallel()
        .reduce(10, Integer::sum);`,
      options: ['Always 20', 'Always 10', 'Can be more than 20, because 10 is added once per chunk', 'Compilation error'],
      answer: 2,
      explanation: 'The identity is used to start every chunk. 10 is not an identity for addition, so with 4 chunks you get 10*4 + 10 = 50. Use reduce(0, Integer::sum) + 10.',
      whyWrong: ['Only true if the stream happened not to split.', '10 is just the starting value per chunk.', '', 'The code compiles; it is a logic bug.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'On a parallel stream, what is true about findAny() compared to findFirst()?',
      options: [
        'findAny() always returns the same element as findFirst()',
        'findAny() throws an exception on parallel streams',
        'findFirst() is faster because it stops earlier',
        'findAny() may return a different matching element on each run, but is cheaper',
      ],
      answer: 3,
      explanation: 'findAny() can return whichever match any thread finds first, so it avoids coordination. findFirst() must respect encounter order.',
      whyWrong: [
        'That is typical for sequential streams but not guaranteed in parallel.',
        'findAny works fine on parallel streams.',
        'findFirst needs more coordination in parallel, so it is usually slower.',
        '',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What can happen with this code?',
      code: `List<Integer> list = new ArrayList<>();
IntStream.range(0, 100_000).parallel().forEach(list::add);
System.out.println(list.size());`,
      options: [
        'It may print a number less than 100000, or throw ArrayIndexOutOfBoundsException',
        'It always prints 100000',
        'Compilation error: forEach is not allowed on parallel streams',
        'It always throws ConcurrentModificationException',
      ],
      answer: 0,
      explanation: 'ArrayList is not thread-safe. Concurrent add() calls race on the size and on resizing, so elements are lost or an exception occurs, and the result changes from run to run.',
      whyWrong: [
        '',
        'Lost updates make 100000 unreliable.',
        'forEach is allowed; the bug is the shared mutable list.',
        'ArrayList does not reliably detect concurrent adds; there is no guaranteed exception.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Why is a parallel stream that calls a slow REST API risky inside a Spring Boot request handler?',
      options: [
        'Spring Boot disables parallel streams',
        'The REST call will run in sequence anyway',
        'Parallel streams cannot call methods that throw exceptions',
        'All parallel streams in the JVM share the small common pool, so blocking calls starve other requests',
      ],
      answer: 3,
      explanation: 'The common pool has only cores - 1 threads and is shared by the whole JVM. Blocking I/O occupies those threads and slows every other parallel stream and CompletableFuture default task.',
      whyWrong: [
        'Spring does not disable them.',
        'The calls do run in parallel, which is part of why the shared pool gets blocked.',
        'Unchecked exceptions propagate fine; this is not the issue.',
        '',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'How does this pipeline run?',
      code: `list.stream()
    .parallel()
    .map(this::enrich)
    .sequential()
    .forEach(System.out::println);`,
      options: [
        'map runs in parallel, forEach runs sequentially',
        'The whole pipeline runs sequentially, because the last mode call wins',
        'The whole pipeline runs in parallel',
        'It throws IllegalStateException',
      ],
      answer: 1,
      explanation: 'parallel() and sequential() just set a flag for the entire pipeline. The last call before the terminal operation decides the mode.',
      whyWrong: [
        'You cannot mix modes inside one pipeline.',
        '',
        'sequential() was called last.',
        'Switching modes is allowed before the terminal operation.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'Parallel stream', meaning: 'A stream whose operations are executed by multiple threads, created by parallelStream() or parallel().' },
    { term: 'ForkJoinPool.commonPool()', meaning: 'JVM-wide shared thread pool (cores - 1 threads by default) used by parallel streams.' },
    { term: 'Spliterator', meaning: 'Splittable iterator; trySplit() divides the source into chunks for parallel processing.' },
    { term: 'Work-stealing', meaning: 'Idle Fork/Join threads take queued tasks from busy threads to balance load.' },
    { term: 'Associative', meaning: '(a op b) op c == a op (b op c); required for correct parallel reduce.' },
    { term: 'Encounter order', meaning: 'The order elements have in the source; kept by collect/findFirst/forEachOrdered.' },
  ],
  importantNotes: [
    'parallel() is not a free speed-up: measure first (JMH), especially with small data.',
    'Good sources: arrays, ArrayList, IntStream.range. Bad: LinkedList, Stream.iterate, I/O-based sources.',
    'Never mutate shared state (ArrayList, HashMap, counters) from a parallel stream; use collect() and reductions.',
    'reduce needs an associative operation and a true identity.',
    'forEach and findAny are unordered in parallel; forEachOrdered and findFirst respect encounter order.',
    'The common pool is shared JVM-wide; avoid blocking I/O in parallel streams, especially in web servers.',
    'ThreadLocal-based context (Spring transactions, SecurityContext, MDC) is not visible on common-pool threads.',
  ],
  quickRevision: [
    'parallelStream() / parallel() → ForkJoinPool.commonPool() + calling thread.',
    'Split (Spliterator) → process chunks → combine.',
    'Helps: big, CPU-bound, array-like sources, primitive streams.',
    'Hurts: small data, I/O, LinkedList, boxing, ordering, shared mutable state.',
    'Safe: sum(), collect(), reduce(0, Integer::sum). Unsafe: forEach(list::add), reduce(0, (a, b) -> a - b).',
    'Last of parallel()/sequential() wins for the whole pipeline.',
  ],
}
