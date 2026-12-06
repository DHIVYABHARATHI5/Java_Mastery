import type { Lesson } from '../types'

export const collectOperation: Lesson = {
  slug: 'm6-collect',
  javaVersion: 'Java 8 (Stream.toList() needs Java 16)',
  readMinutes: 20,
  kidExplanation:
    'Imagine your class goes on a beach trip and everybody picks up shells. At the end the teacher says: "Put all your shells into this one bucket." The shells are the stream items, and the bucket is the collection you get back. collect() is the moment the teacher holds out the bucket. Before that moment the shells are just moving along the beach. After it, you have a real bucket full of shells you can carry home.',
  simplerExplanation:
    'A stream is like a conveyor belt at a sweet factory. Sweets go past, get checked (filter) and wrapped (map), but nothing is kept until someone puts a box at the end of the belt. collect() is that box. You choose the box: a list box, a set box that throws away copies, or a fancy box you design yourself. Another example: a piggy bank. Coins go in one by one, and the piggy bank (the container) keeps changing as each coin drops in. collect() works the same way: it keeps adding each item into one container that grows.',
  definition:
    'collect() is a terminal operation on a Stream that performs a mutable reduction: it puts every element into a mutable result container (such as an ArrayList, a StringBuilder or a Map) and returns the result. It comes in two forms: collect(Collector) and collect(supplier, accumulator, combiner). A Collector is the recipe that describes how to create the container, add one element to it, merge two containers, and optionally turn the container into the final result.',
  why: [
    'A stream does not store data. Once your pipeline is ready, you need a terminal operation to get a real List, Set, Map or String back to return from a method.',
    'It is efficient. reduce() is meant for immutable values, so building a list with reduce() would create a new list for every element. collect() adds into one container instead.',
    'It is reusable. A Collector packages "how to build the result" into an object, so the same recipe (Collectors.toList(), joining(), groupingBy()) can be passed to any stream.',
    'It is parallel-friendly. The combiner lets each thread fill its own container and merge them at the end, so you never share one ArrayList between threads.',
    'It is the most asked streams topic in interviews. Nearly every "convert this loop to a stream" question ends with collect(...).',
  ],
  realWorld: {
    title: 'An election vote count',
    text: 'Each polling booth (a thread) gets an empty tally sheet (supplier). Every vote is written onto that booth\'s sheet (accumulator). At the end, the head office adds the booth sheets together (combiner) and prints the final result announcement (finisher). collect() works the same way: create the container, add each element, merge partial containers, finish.',
  },
  internal: [
    'collect() is terminal, so calling it is what makes the lazy pipeline actually run. Before that, filter() and map() only described the work.',
    'A Collector<T, A, R> has three type parameters: T is the element type, A is the mutable accumulation type (often hidden as "?"), and R is the final result type.',
    'A Collector has four functions: supplier() creates a new empty container A; accumulator() adds one element T into A; combiner() merges two A containers (used in parallel); finisher() converts A into R.',
    'Sequential run: the stream calls supplier once, then calls accumulator for every element in encounter order, then calls finisher. The combiner is not needed.',
    'Parallel run: the data is split into chunks; each chunk gets its own container from the supplier and is filled by the accumulator; the combiner merges the containers pair by pair; finally the finisher runs once.',
    'Collectors also declare characteristics: IDENTITY_FINISH (the finisher does nothing, A is already R), UNORDERED (order does not matter) and CONCURRENT (one shared container can be filled by many threads at once).',
    'The three-argument collect(supplier, accumulator, combiner) is the same idea without a finisher: the container you build is the result. Its combiner is a BiConsumer that merges the second container into the first.',
    'Stream.toList() (Java 16) is a separate terminal method, not a Collector. It returns an unmodifiable list and allows null elements. Collectors.toList() makes no promises about the list type or mutability; today it returns an ArrayList, but you should not depend on that.',
  ],
  syntax: {
    code: `// 1. With a ready-made Collector
List<String> list = stream.collect(Collectors.toList());
Set<String> set   = stream.collect(Collectors.toSet());
TreeSet<String> ts = stream.collect(Collectors.toCollection(TreeSet::new));

// 2. Java 16+: shortcut, returns an unmodifiable List
List<String> fixed = stream.toList();

// 3. Three-argument form: supplier, accumulator, combiner
ArrayList<String> out = stream.collect(
        ArrayList::new,      // create an empty container
        ArrayList::add,      // add one element
        ArrayList::addAll);  // merge two containers (parallel)

// 4. Your own Collector
Collector<T, A, R> c = Collector.of(supplier, accumulator, combiner, finisher);`,
    note: 'collect() is terminal: it runs the pipeline and closes the stream. Use toList() (16+) when you only read the result; use Collectors.toList() or toCollection(ArrayList::new) when you need to modify it.',
  },
  example: {
    title: 'Every way to collect: toList, Stream.toList, toCollection, 3-arg collect and Collector.of',
    code: `import java.util.*;
import java.util.stream.*;

public class CollectDemo {
    public static void main(String[] args) {
        List<String> names = List.of("Ravi", "Asha", "Kiran", "Asha", "Meena");

        List<String> upper = names.stream()
                .map(String::toUpperCase)
                .collect(Collectors.toList());
        upper.add("ZOYA");
        System.out.println("Collectors.toList(): " + upper);

        List<String> longNames = names.stream()
                .filter(n -> n.length() > 4)
                .toList();
        System.out.println("Stream.toList():     " + longNames);

        TreeSet<String> unique = names.stream()
                .collect(Collectors.toCollection(TreeSet::new));
        System.out.println("TreeSet:             " + unique);

        StringBuilder initials = names.stream()
                .collect(StringBuilder::new,
                         (sb, name) -> sb.append(name.charAt(0)),
                         StringBuilder::append);
        System.out.println("3-arg collect:       " + initials);

        Collector<String, StringJoiner, String> pipeJoin = Collector.of(
                () -> new StringJoiner(" | ", "[", "]"),
                StringJoiner::add,
                StringJoiner::merge,
                StringJoiner::toString);
        System.out.println("Collector.of:        " + names.stream().collect(pipeJoin));

        try {
            longNames.add("Zoya");
        } catch (UnsupportedOperationException e) {
            System.out.println("Stream.toList() is unmodifiable");
        }
    }
}`,
    output: `Collectors.toList(): [RAVI, ASHA, KIRAN, ASHA, MEENA, ZOYA]
Stream.toList():     [Kiran, Meena]
TreeSet:             [Asha, Kiran, Meena, Ravi]
3-arg collect:       RAKAM
Collector.of:        [Ravi | Asha | Kiran | Asha | Meena]
Stream.toList() is unmodifiable`,
    lineByLine: [
      { lines: '1-2', text: 'Imports java.util (List, TreeSet, StringJoiner) and java.util.stream (Collectors, Collector).' },
      { lines: '6', text: 'Source data: List.of(...) creates an immutable list. "Asha" appears twice on purpose.' },
      { lines: '8-10', text: 'map() makes each name upper case, then collect(Collectors.toList()) gathers the results into a new List. Nothing runs until collect() is called.' },
      { lines: '11-12', text: 'The list from Collectors.toList() can be modified in practice (it is an ArrayList today), so add("ZOYA") works. The Javadoc does not promise this, so use toCollection(ArrayList::new) when mutability matters.' },
      { lines: '14-17', text: 'Java 16 Stream.toList(): a shorter terminal method. Only names longer than 4 letters pass the filter: Kiran and Meena.' },
      { lines: '19-21', text: 'Collectors.toCollection(TreeSet::new) lets you choose the exact collection. TreeSet removes the duplicate "Asha" and keeps names sorted.' },
      { lines: '23-26', text: 'The three-argument collect: StringBuilder::new is the supplier, the lambda appends the first letter (accumulator), and StringBuilder::append merges two builders (combiner, only used in parallel).' },
      { lines: '27', text: 'Prints the initials R, A, K, A, M joined together: RAKAM.' },
      { lines: '29-33', text: 'A custom Collector built with Collector.of: the supplier makes a StringJoiner with separator " | " and brackets, add is the accumulator, merge is the combiner and toString is the finisher that turns the container into a String.' },
      { lines: '34', text: 'Uses the custom collector exactly like a built-in one: names.stream().collect(pipeJoin).' },
      { lines: '36-40', text: 'Tries to add to the list from Stream.toList(). It is unmodifiable, so UnsupportedOperationException is thrown and caught.' },
    ],
  },
  execution: [
    'main() starts and names is created as an immutable list of 5 strings.',
    'Pipeline 1: stream() → map(toUpperCase) is only described. collect(Collectors.toList()) runs it: the supplier creates an empty list, each upper-cased name is added, and the list is returned.',
    'upper.add("ZOYA") succeeds and the list is printed with 6 names.',
    'Pipeline 2: filter keeps names with more than 4 characters. toList() returns an unmodifiable [Kiran, Meena].',
    'Pipeline 3: toCollection(TreeSet::new) creates a TreeSet; each add() keeps it sorted and ignores the second "Asha".',
    'Pipeline 4: the three-arg collect creates one StringBuilder, appends R, A, K, A, M in encounter order and returns "RAKAM". The combiner is never called because the stream is sequential.',
    'Pipeline 5: Collector.of builds a StringJoiner, adds every name, then the finisher calls toString() to give "[Ravi | Asha | Kiran | Asha | Meena]".',
    'Finally longNames.add("Zoya") throws UnsupportedOperationException; the catch block prints the message.',
  ],
  diagram: {
    title: 'How collect() drives a Collector',
    ascii: `  source            intermediate ops            terminal op
 ┌────────┐      ┌────────┐   ┌──────────┐     ┌─────────────────────┐
 │ names  │ ───▶ │ filter │──▶│   map    │ ──▶ │ collect(Collector)  │
 └────────┘      └────────┘   └──────────┘     └─────────┬───────────┘
                                                         │
     Sequential:                                         ▼
       supplier()  ──▶  [ ]                 (create empty container)
       accumulator ──▶  [a] → [a,b] → [a,b,c]  (add each element)
       finisher()  ──▶  result R            (convert, often a no-op)

     Parallel:
       chunk 1: supplier → [a,b]   ┐
                                   ├─ combiner → [a,b,c,d] → finisher → R
       chunk 2: supplier → [c,d]   ┘`,
  },
  mistakes: [
    {
      mistake: 'Calling add() on the list from stream.toList() (Java 16) and getting UnsupportedOperationException.',
      fix: 'toList() returns an unmodifiable list. If you need to modify the result, use collect(Collectors.toCollection(ArrayList::new)).',
    },
    {
      mistake: 'Thinking stream.toList() and collect(Collectors.toList()) are exactly the same.',
      fix: 'toList() is unmodifiable and allows nulls. Collectors.toList() gives no mutability guarantee (an ArrayList today). Collectors.toUnmodifiableList() (Java 10) is unmodifiable but throws NullPointerException on null elements.',
    },
    {
      mistake: 'Building a list with forEach and a shared list: stream.forEach(x -> result.add(x)).',
      fix: 'This uses side effects and breaks in parallel streams. Let collect() create and fill the container for you.',
    },
    {
      mistake: 'Using reduce() to build a collection, e.g. reduce(new ArrayList<>(), (list, x) -> { list.add(x); return list; }, ...).',
      fix: 'reduce() expects immutable values and an identity that is never changed. Mutating the identity is a bug in parallel. Use collect(), which is designed for mutable containers.',
    },
    {
      mistake: 'Calling collect() twice on the same stream variable.',
      fix: 'Streams are single-use. The second terminal operation throws IllegalStateException. Create a new stream from the source each time.',
    },
    {
      mistake: 'Writing a three-arg collect with a combiner that does nothing, like (a, b) -> {}.',
      fix: 'It seems to work sequentially but loses data in parallel. Always write a real combiner, such as ArrayList::addAll or StringBuilder::append.',
    },
  ],
  realTimeUsage: [
    'Spring Boot service layers convert JPA entities to DTOs with repository.findAll().stream().map(mapper::toDto).toList() (or collect(Collectors.toList()) on Java 8/11 code bases) before returning them from a @RestController.',
    'Spring Data JPA repositories can return Stream<T> for large result sets; the stream is processed inside a @Transactional method (and closed with try-with-resources), and collect() builds the final result.',
    'Validation code collects error messages: bindingResult.getFieldErrors().stream().map(FieldError::getDefaultMessage).collect(Collectors.toList()) is a common pattern in global exception handlers.',
    'Collectors.toCollection(LinkedHashSet::new) is used when you need unique values but must keep the original order, for example unique role names for a user in a security layer.',
    'Custom Collectors appear in shared utility libraries, for example a collector that builds a Guava ImmutableList (Guava provides ImmutableList.toImmutableList()) or one that sums BigDecimal amounts in billing code.',
  ],
  interview: [
    {
      q: 'What is the difference between collect() and reduce()?',
      a: 'Both are terminal reductions. reduce() is an immutable reduction: it combines values into a new value each time (sum, max, string concatenation of immutable values) and needs an identity and an associative function. collect() is a mutable reduction: it creates a container once and adds each element into it, which is much cheaper for building lists, sets, maps or StringBuilders. In parallel, collect() gives each thread its own container and merges them with the combiner, so no shared mutable state is needed.',
      followUps: ['Why is using reduce() to build an ArrayList a bug in parallel?', 'What does "associative" mean and why does it matter?', 'Can you sum numbers with collect()?'],
    },
    {
      q: 'What is the difference between stream.toList() and collect(Collectors.toList())?',
      a: 'Stream.toList() was added in Java 16 and returns an unmodifiable List; adding or removing throws UnsupportedOperationException. It allows null elements. Collectors.toList() (Java 8) returns a List with no guarantees about type, mutability or thread-safety; in current JDKs it is an ArrayList, so it can be modified, but the contract does not promise it. Collectors.toUnmodifiableList() (Java 10) is unmodifiable and rejects nulls. Use toList() for read-only results and toCollection(ArrayList::new) when you need a modifiable list.',
      followUps: ['Which of these allow null elements?', 'How would you collect into a LinkedList?', 'Why might changing collect(Collectors.toList()) to toList() break existing code?'],
    },
    {
      q: 'Explain the four parts of a Collector.',
      a: 'supplier() creates a new empty mutable container. accumulator() folds one element into a container. combiner() merges two partial containers, which is needed when the stream runs in parallel. finisher() converts the container into the final result; for toList() it is the identity function, while for joining() it turns a StringBuilder into a String. Collectors also have characteristics such as IDENTITY_FINISH, UNORDERED and CONCURRENT that let the stream optimise.',
      followUps: ['Write a custom Collector with Collector.of.', 'When is the combiner called?', 'What does the CONCURRENT characteristic change?'],
    },
    {
      q: 'Show the three-argument collect and explain each argument.',
      a: 'stream.collect(ArrayList::new, ArrayList::add, ArrayList::addAll). The first argument is a Supplier that creates the container. The second is a BiConsumer accumulator that adds one element to the container. The third is a BiConsumer combiner that merges the second container into the first, used only for parallel streams. There is no finisher, so the container itself is the result. It is handy for quick one-off containers like StringBuilder, and primitive streams (IntStream etc.) only have this form, not collect(Collector).',
      followUps: ['Why does IntStream not have collect(Collector)?', 'What happens if the combiner is wrong but the stream is sequential?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What kind of operation is collect()?',
      options: ['Intermediate operation', 'Short-circuiting intermediate operation', 'Terminal operation', 'Source operation'],
      answer: 2,
      explanation: 'collect() is terminal: it triggers the lazy pipeline, consumes the stream and returns a result.',
      whyWrong: [
        'Intermediate operations (map, filter) return a Stream; collect() returns the result.',
        'collect() processes every element and returns a result, so it is not an intermediate operation.',
        '',
        'Sources are things like list.stream() or Stream.of(...).',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What does Stream.toList() (Java 16) return?',
      options: ['An unmodifiable List', 'Always an ArrayList you can modify', 'A LinkedList', 'A Set without duplicates'],
      answer: 0,
      explanation: 'Stream.toList() returns an unmodifiable List. add/remove throw UnsupportedOperationException.',
      whyWrong: [
        '',
        'That describes what Collectors.toList() happens to return today, not Stream.toList().',
        'The concrete type is not a LinkedList, and the type is not part of the contract anyway.',
        'It is a List, so duplicates are kept.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'Which expression collects a stream of strings into a TreeSet?',
      options: [
        'stream.collect(Collectors.toSet(TreeSet::new))',
        'stream.toList(TreeSet::new)',
        'stream.collect(TreeSet::new)',
        'stream.collect(Collectors.toCollection(TreeSet::new))',
      ],
      answer: 3,
      explanation: 'Collectors.toCollection(Supplier) lets you pick the exact collection type.',
      whyWrong: [
        'toSet() takes no arguments and gives no type guarantee.',
        'toList() takes no arguments.',
        'A single-argument collect expects a Collector, not a Supplier.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens when this code runs (Java 17)?',
      code: `List<Integer> l = Stream.of(3, 1, 2).toList();
l.add(4);
System.out.println(l);`,
      options: ['[3, 1, 2, 4]', 'UnsupportedOperationException is thrown', '[1, 2, 3, 4]', 'Compilation error'],
      answer: 1,
      explanation: 'Stream.toList() returns an unmodifiable list, so add(4) throws UnsupportedOperationException at runtime.',
      whyWrong: [
        'The list cannot be modified.',
        '',
        'toList() does not sort, and the add fails anyway.',
        'It compiles: List has an add method; the failure happens at runtime.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `ArrayList<String> r = Stream.of("a", "b")
        .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
System.out.println(r);`,
      options: ['[]', '[[a], [b]]', '[a, b]', 'Compilation error'],
      answer: 2,
      explanation: 'The three-arg collect creates one ArrayList (supplier), adds each element (accumulator) and would merge with addAll in parallel (combiner).',
      whyWrong: [
        'The accumulator adds every element, so the list is not empty.',
        'add puts each String directly; nothing is nested.',
        '',
        'ArrayList::new, ArrayList::add and ArrayList::addAll fit Supplier, BiConsumer and BiConsumer.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `Stream<String> s = Stream.of("x");
s.collect(Collectors.toList());
s.collect(Collectors.toList());`,
      options: [
        'IllegalStateException on the second collect',
        'The second collect returns an empty list',
        'Both calls return [x]',
        'Compilation error',
      ],
      answer: 0,
      explanation: 'A stream can be consumed only once. The second terminal operation throws IllegalStateException: stream has already been operated upon or closed.',
      whyWrong: [
        '',
        'It does not return empty; it throws.',
        'Streams are single-use, they do not replay.',
        'The compiler cannot detect stream reuse.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Which part of a Collector is only needed when the stream runs in parallel?',
      options: ['supplier', 'accumulator', 'finisher', 'combiner'],
      answer: 3,
      explanation: 'The combiner merges partial containers built by different threads. A sequential stream builds only one container, so it never needs the combiner.',
      whyWrong: [
        'The supplier is always called to create at least one container.',
        'The accumulator adds every element in both modes.',
        'The finisher runs once at the end in both modes (unless IDENTITY_FINISH skips it).',
        '',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed (Java 17)?',
      code: `List<String> l = Stream.of("a", null, "b").toList();
System.out.println(l);`,
      options: ['NullPointerException', '[a, null, b]', '[a, b]', 'Compilation error'],
      answer: 1,
      explanation: 'Stream.toList() allows null elements. Collectors.toUnmodifiableList() and List.copyOf() would throw NullPointerException instead.',
      whyWrong: [
        'That is what toUnmodifiableList() does, not Stream.toList().',
        '',
        'Nulls are not silently removed.',
        'Stream.of accepts null as an element value.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'A team switches every collect(Collectors.toList()) to .toList() during a Java 17 upgrade. What can break?',
      options: [
        'Nothing, they are identical',
        'Code becomes slower because toList() copies twice',
        'Code that later modifies the returned list now throws UnsupportedOperationException',
        'Null elements now cause NullPointerException',
      ],
      answer: 2,
      explanation: 'toList() is unmodifiable. Any caller that adds to, removes from or sorts the returned list in place will fail at runtime.',
      whyWrong: [
        'They differ in mutability.',
        'toList() is not slower in this way; the risk is behaviour, not speed.',
        '',
        'toList() allows nulls; that is toUnmodifiableList().',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Why is collect() preferred over reduce() for building a List?',
      options: [
        'collect() mutates one container per thread and merges them; reduce() is meant for immutable values and would create or wrongly share lists',
        'reduce() cannot return a List type',
        'collect() always runs in parallel',
        'reduce() is not a terminal operation',
      ],
      answer: 0,
      explanation: 'collect() is mutable reduction, built for containers. reduce() with a mutable identity is shared across threads in parallel and gives wrong results; without mutation it copies the list for every element.',
      whyWrong: [
        '',
        'reduce() can return a List with the three-arg form, it is just the wrong tool.',
        'collect() runs in parallel only if the stream is parallel.',
        'reduce() is terminal too.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'collect()', meaning: 'Terminal operation that performs a mutable reduction into a container and returns it.' },
    { term: 'Mutable reduction', meaning: 'Reducing a stream by adding elements into one changeable container (list, map, StringBuilder) instead of creating new values.' },
    { term: 'Collector<T, A, R>', meaning: 'Recipe for collect(): supplier, accumulator, combiner, finisher. T = element, A = container, R = result.' },
    { term: 'Collectors', meaning: 'Utility class with ready-made collectors such as toList(), toSet(), toMap(), joining() and groupingBy().' },
    { term: 'Stream.toList()', meaning: 'Java 16 terminal method returning an unmodifiable List that allows nulls.' },
    { term: 'Collector.of(...)', meaning: 'Factory method to build your own Collector from lambdas.' },
  ],
  importantNotes: [
    'collect() is terminal: it runs the pipeline and the stream cannot be used again.',
    'stream.toList() (16) is unmodifiable; Collectors.toList() has no mutability guarantee; toUnmodifiableList() (10) rejects nulls.',
    'Use Collectors.toCollection(TreeSet::new / LinkedList::new / ArrayDeque::new) to choose the exact collection.',
    'The combiner is only used for parallel streams, but it must still be correct.',
    'Primitive streams (IntStream, LongStream, DoubleStream) only have the three-argument collect; call boxed() first to use Collectors.',
    'The full Collectors toolbox (groupingBy, partitioningBy, toMap, joining) is covered in the next lesson.',
  ],
  quickRevision: [
    'collect = mutable reduction; reduce = immutable reduction.',
    'Collector = supplier + accumulator + combiner + finisher.',
    'collect(ArrayList::new, ArrayList::add, ArrayList::addAll) is the three-arg form.',
    'toList() (16) → read-only; toCollection(ArrayList::new) → definitely modifiable.',
    'Collector.of(supplier, accumulator, combiner, finisher) builds a custom collector.',
  ],
}
