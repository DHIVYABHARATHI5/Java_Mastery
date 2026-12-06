import type { Lesson } from '../types'

export const sortedOperation: Lesson = {
  slug: 'm6-sorted',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'At sports day, the teacher wants children to stand in a line from shortest to tallest. She cannot place the first child until she has seen ALL the children, because the shortest one might be at the very back. So she first gathers everyone, compares heights, and only then sends them out one by one in the right order. sorted() in a Java stream works the same way: it waits until every element has arrived, puts them in order, and then lets them continue.',
  simplerExplanation:
    'Think of sorting a deck of playing cards. You pick up every card first, arrange them in your hand, and only then lay them on the table in order. Another example: a school photo. The photographer arranges students by height (rule 1) and, if two are the same height, by name (rule 2). Without a rule you get the "natural" order, like alphabetical names; with a rule (a Comparator) you decide the order yourself.',
  definition:
    'sorted() is a stateful intermediate stream operation that returns a stream whose elements are in order. sorted() with no argument uses natural ordering (the elements must implement Comparable, otherwise a ClassCastException is thrown when the pipeline runs). sorted(Comparator<? super T> comparator) uses the given Comparator. For ordered streams the sort is stable: elements that compare as equal keep their original relative order. Because it must see every element before it can output the first one, sorted() buffers the whole stream.',
  why: [
    'Reports, API responses and UIs need ordered data: employees by name, products by price, top earners first.',
    'Comparator helpers (comparing, thenComparing, reversed) make multi-level sorting a readable one-liner.',
    'Unlike Collections.sort or List.sort, sorted() does not modify the original list; it produces a sorted stream.',
    'Combined with limit(n) it gives "top N" results in one pipeline.',
    'It can sort anything that streams: map entries by value, words by length, DTOs by any field.',
  ],
  realWorld: {
    title: 'An exam results notice board',
    text: 'After an exam the office collects all answer sheets (it cannot publish rank 1 until every paper is marked), sorts students by marks from high to low, and breaks ties by roll number. The board shows the top 10. The original register of students is unchanged; the board is a new, sorted view. That is sorted(comparator) + limit(10) on a stream of results.',
  },
  internal: [
    'sorted() adds a stateful stage. When the terminal operation runs, elements arriving at this stage are NOT passed on immediately; they are collected into an internal buffer (an array or ArrayList).',
    'When the upstream has sent the last element, the buffer is sorted. For object streams Java uses a merge-sort based algorithm (TimSort via Arrays.sort / List.sort), which is stable and runs in O(n log n) time with O(n) extra memory. Primitive streams (IntStream.sorted) use a dual-pivot quicksort, where stability does not matter.',
    'Only then are the sorted elements pushed, one by one, to the next stage. This is why a peek before sorted() prints all elements before anything after sorted() runs.',
    'Short-circuit operations after sorted (limit, findFirst) cannot avoid the full sort, because the sort must finish before the first element is known.',
    'If the stream is already known to be sorted in natural order (for example, a stream from a TreeSet) and you call sorted() with no comparator, Java can skip the sorting work.',
    'In a parallel stream, sorted() still produces the correct order (each part is sorted and then merged), but forEach may print in any order; use forEachOrdered or collect to see the sorted order.',
    'Comparators are covered in detail in the Comparator lesson (Module 4); this lesson focuses on how they are used inside streams.',
  ],
  syntax: {
    code: `// natural order (elements must be Comparable)
stream.sorted()
stream.sorted(Comparator.reverseOrder())          // natural, reversed

// by a key
stream.sorted(Comparator.comparing(Employee::getName))
stream.sorted(Comparator.comparingInt(Employee::getSalary))   // no boxing
stream.sorted(Comparator.comparing(Employee::getSalary).reversed())

// several keys
stream.sorted(Comparator.comparing(Employee::getDept)
        .thenComparing(Employee::getSalary, Comparator.reverseOrder())
        .thenComparing(Employee::getName))

// nulls
stream.sorted(Comparator.comparing(Employee::getManager,
        Comparator.nullsLast(Comparator.naturalOrder())))

// map entries by value, top N
map.entrySet().stream()
   .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
   .limit(3)`,
    note: 'sorted is intermediate and lazy like other intermediate ops, but stateful: it buffers every element before passing any on.',
  },
  example: {
    title: 'Sorting employees and map entries',
    code: `import java.util.*;
import java.util.stream.*;

public class SortedDemo {
    record Employee(String name, String dept, int salary) {}

    public static void main(String[] args) {
        List<Employee> employees = List.of(
            new Employee("Ravi", "HR", 45000),
            new Employee("Asha", "IT", 72000),
            new Employee("John", "Sales", 45000),
            new Employee("Meena", "IT", 91000),
            new Employee("Kiran", "HR", 52000));

        System.out.println("Numbers: " + Stream.of(5, 3, 9, 1).sorted().toList());
        System.out.println("Names:   " + employees.stream().map(Employee::name).sorted().toList());

        System.out.println("-- by salary (stable) --");
        employees.stream()
            .sorted(Comparator.comparingInt(Employee::salary))
            .forEach(e -> System.out.println(e.salary() + " " + e.name()));

        System.out.println("-- by dept, then salary high to low --");
        employees.stream()
            .sorted(Comparator.comparing(Employee::dept)
                .thenComparing(Employee::salary, Comparator.reverseOrder()))
            .forEach(e -> System.out.println(e.dept() + " " + e.salary() + " " + e.name()));

        List<String> top3 = employees.stream()
            .sorted(Comparator.comparingInt(Employee::salary).reversed())
            .limit(3)
            .map(Employee::name)
            .toList();
        System.out.println("Top 3 earners: " + top3);

        Map<String, Integer> stock = Map.of("Pen", 120, "Book", 35, "Bag", 8);
        stock.entrySet().stream()
            .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
            .forEach(en -> System.out.println(en.getKey() + "=" + en.getValue()));

        Stream.of("c", "a", "b")
            .peek(s -> System.out.println("  in:  " + s))
            .sorted()
            .forEach(s -> System.out.println("  out: " + s));
    }
}`,
    output: `Numbers: [1, 3, 5, 9]
Names:   [Asha, John, Kiran, Meena, Ravi]
-- by salary (stable) --
45000 Ravi
45000 John
52000 Kiran
72000 Asha
91000 Meena
-- by dept, then salary high to low --
HR 52000 Kiran
HR 45000 Ravi
IT 91000 Meena
IT 72000 Asha
Sales 45000 John
Top 3 earners: [Meena, Asha, Kiran]
Pen=120
Book=35
Bag=8
  in:  c
  in:  a
  in:  b
  out: a
  out: b
  out: c`,
    lineByLine: [
      { lines: '5', text: 'A record (Java 16+) with name, dept and an int salary. Records do not implement Comparable, so they need a Comparator to be sorted.' },
      { lines: '8-13', text: 'Five employees in no particular order. Ravi and John share the same salary (45000) to show stability.' },
      { lines: '15', text: 'sorted() with no argument: Integers use natural (ascending) order.' },
      { lines: '16', text: 'map to names first, then sorted(): Strings sort alphabetically by their natural order.' },
      { lines: '19-21', text: 'comparingInt(Employee::salary) sorts by salary without boxing. Ravi and John tie; Ravi came first in the list, so he stays first (stable sort).' },
      { lines: '24-27', text: 'Multi-level sort: first by dept (A to Z), then within each dept by salary with Comparator.reverseOrder() (high to low) for that key only.' },
      { lines: '29-33', text: 'Top-N pattern: sort by salary descending with reversed(), keep the first three with limit(3), then map to names.' },
      { lines: '36', text: 'Map.of has no guaranteed iteration order, which is exactly why we sort the entries before printing.' },
      { lines: '37-39', text: 'entrySet().stream() gives Stream<Map.Entry<String, Integer>>. Map.Entry.comparingByValue(Comparator.reverseOrder()) sorts by value, highest first.' },
      { lines: '41-44', text: 'Proof that sorted() is stateful: peek prints every element ("in") before the first element leaves sorted() ("out").' },
    ],
  },
  execution: [
    'Stream.of(5, 3, 9, 1).sorted() buffers four numbers, sorts them, emits 1, 3, 5, 9 → "Numbers: [1, 3, 5, 9]".',
    'Names are mapped and sorted alphabetically → [Asha, John, Kiran, Meena, Ravi].',
    'Sort by salary: the buffer is [Ravi 45000, Asha 72000, John 45000, Meena 91000, Kiran 52000]. Stable sort gives Ravi before John (their original order), then Kiran, Asha, Meena.',
    'Sort by dept then salary descending: HR group (Kiran 52000, Ravi 45000), IT group (Meena 91000, Asha 72000), Sales (John 45000).',
    'Top 3: sorted descending by salary → Meena, Asha, Kiran, Ravi, John; limit(3) keeps the first three; map gives their names.',
    'The map entries Pen=120, Book=35, Bag=8 are sorted by value descending and printed in that order, regardless of the Map.of iteration order.',
    'Last pipeline: peek prints "in: c", "in: a", "in: b" while sorted() collects them. When the source is exhausted, sorted() sorts and pushes a, b, c to forEach, which prints the "out" lines.',
  ],
  diagram: {
    title: 'sorted() is a stateful barrier in the pipeline',
    ascii: `  SOURCE          INTERMEDIATE                                  TERMINAL
 ┌─────────┐   ┌──────┐   ┌──────────────────────┐   ┌────────┐   ┌─────────┐
 │employees│──▶│ peek │──▶│ sorted(by salary ↓)  │──▶│limit(3)│──▶│ toList  │
 └─────────┘   └──────┘   │  ┌────────────────┐  │   └────────┘   └─────────┘
                          │  │ BUFFER: waits  │  │
   Ravi  ───────────────▶ │  │ for ALL items  │  │
   Asha  ───────────────▶ │  │ then sorts     │  │
   John  ───────────────▶ │  │ (stable,       │  │
   Meena ───────────────▶ │  │  O(n log n))   │  │
   Kiran ───────────────▶ │  └────────────────┘  │
                          └──────────┬───────────┘
                                     ▼
                Meena ▶ Asha ▶ Kiran ▶ (Ravi, John cut by limit)

  filter/map:  element flows straight through (stateless)
  sorted:      collect everything first, then emit in order (stateful)`,
  },
  mistakes: [
    { mistake: 'Calling sorted() with no comparator on objects that do not implement Comparable (e.g. an Employee record).', fix: 'It compiles but throws ClassCastException when the pipeline runs. Pass a Comparator: sorted(Comparator.comparing(Employee::name)), or implement Comparable.' },
    { mistake: 'Writing Comparator.comparing(e -> e.getName()).reversed() and getting a compile error ("cannot find symbol").', fix: 'With .reversed() chained, Java cannot infer the lambda type and treats e as Object. Use a method reference (Employee::getName) or give the type: comparing((Employee e) -> e.getName()).reversed().' },
    { mistake: 'Putting .reversed() at the end of a thenComparing chain when you only wanted one key reversed.', fix: 'reversed() reverses the WHOLE comparator built so far. To reverse just one key use thenComparing(key, Comparator.reverseOrder()).' },
    { mistake: 'Expecting the original list to become sorted after list.stream().sorted().', fix: 'Streams never modify the source. Collect the result, or use list.sort(comparator) to sort a mutable list in place.' },
    { mistake: 'Collecting a sorted Map with Collectors.toMap(...) and losing the order.', fix: 'toMap returns a HashMap by default. Use the 4-argument toMap with LinkedHashMap::new to keep the sorted order.' },
    { mistake: 'Using sorted() on huge or infinite streams.', fix: 'sorted() must buffer everything (memory) and never finishes on an infinite stream. Limit first if that is what you mean, or sort in the database.' },
  ],
  realTimeUsage: [
    'Spring Boot APIs: in-memory sorting of DTO lists built from several sources, e.g. dtos.stream().sorted(Comparator.comparing(EmployeeDto::lastName)).toList().',
    'For data in a database, sorting belongs in the query: Spring Data derived queries (findByDeptOrderBySalaryDesc), Sort.by("salary").descending(), or a Pageable passed to the repository. That is far cheaper than findAll() + sorted().',
    'Dashboards and reports: top-N lists (best-selling products, highest-paid employees) with sorted(comparator.reversed()).limit(n) on already-loaded data.',
    'Word or event counting: count with groupingBy, then entrySet().stream().sorted(Map.Entry.comparingByValue(Comparator.reverseOrder())).limit(10) for a top-10 list.',
    'Deterministic output in tests and logs: sorting HashMap/HashSet contents before asserting or printing, because their iteration order is not guaranteed.',
  ],
  interview: [
    {
      q: 'Why is sorted() called a stateful intermediate operation?',
      a: 'Stateless operations such as filter and map decide about each element on its own and pass it on immediately. sorted() cannot output the first element until it has seen every element, because the smallest one might be last. So it buffers all elements, sorts them when the upstream is finished, and then emits them in order. That means O(n) extra memory, no benefit from short-circuiting before the sort, and it never completes on an infinite stream. distinct() is another stateful operation.',
      followUps: ['Name other stateful operations.', 'What happens if you call sorted() on Stream.iterate without limit?', 'Does limit before sorted behave differently from limit after sorted?'],
    },
    {
      q: 'How do you sort a list of employees by department, then by salary descending, then by name?',
      a: 'employees.stream().sorted(Comparator.comparing(Employee::getDept).thenComparing(Employee::getSalary, Comparator.reverseOrder()).thenComparing(Employee::getName)).toList(). comparing builds the first key, each thenComparing is used only when the previous keys are equal, and the two-argument thenComparing lets you reverse a single key. Calling .reversed() at the end would reverse the whole chain instead.',
      followUps: ['How do you handle null departments?', 'Why use comparingInt instead of comparing for int fields?'],
    },
    {
      q: 'Is Stream.sorted() stable? Why does it matter?',
      a: 'Yes, for ordered streams the Javadoc guarantees a stable sort: elements that compare equal keep their encounter order (for unordered streams there is no stability guarantee). It matters for multi-step sorting and for predictable output: if two employees have the same salary, they stay in the order they had before, for example the order returned by the database. Object streams use a merge-sort based algorithm (TimSort), which is naturally stable.',
      followUps: ['Is Arrays.sort on int[] stable? Does it matter?', 'How does reversed() treat equal elements?'],
    },
    {
      q: 'How do you sort a Map by its values and keep the result as a Map?',
      a: 'map.entrySet().stream().sorted(Map.Entry.comparingByValue(Comparator.reverseOrder())).collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new)). The entries are sorted by value, and collecting into a LinkedHashMap preserves that order; a plain HashMap (the default for toMap) would lose it. A TreeMap is not suitable here because it sorts by key, not value.',
      followUps: ['What is the third argument (merge function) for?', 'How would you get the top 3 entries only?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What order does sorted() with no arguments use?',
      options: ['Insertion order', 'Natural order (the elements must be Comparable)', 'Random order', 'Hash code order'], answer: 1,
      explanation: 'sorted() uses natural ordering, defined by the compareTo method of Comparable (numbers ascending, Strings alphabetically).',
      whyWrong: ['The stream is already in insertion order; sorted changes it.', '', 'Sorting is deterministic.', 'Hash codes are not used for ordering.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println(
    Stream.of("banana", "apple", "cherry").sorted().toList());`,
      options: ['[apple, banana, cherry]', '[banana, apple, cherry]', '[cherry, banana, apple]', 'Compilation error'], answer: 0,
      explanation: 'Strings are Comparable and sort alphabetically.',
      whyWrong: ['', 'That is the original order.', 'That would need Comparator.reverseOrder().', 'The code is valid Java 16+.'],
    },
    {
      difficulty: 'BASIC', question: 'What kind of operation is sorted()?',
      options: ['Terminal', 'Stateless intermediate', 'Short-circuiting terminal', 'Stateful intermediate'], answer: 3,
      explanation: 'sorted returns a Stream (intermediate) and must remember all elements before passing any on (stateful).',
      whyWrong: ['It returns a Stream, so it is not terminal.', 'It needs to see every element first, so it is stateful.', 'It is neither terminal nor short-circuiting.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Box is a plain class that does NOT implement Comparable. What happens?',
      code: `List<Box> sorted = Stream.of(new Box(2), new Box(1))
                         .sorted()
                         .toList();`,
      options: ['Compilation error', 'Sorted by memory address', 'ClassCastException at runtime when the terminal operation runs', 'The elements are returned unsorted'], answer: 2,
      explanation: 'sorted() compiles for any type, but at runtime it casts elements to Comparable and fails with ClassCastException.',
      whyWrong: ['The compiler does not check Comparable for sorted().', 'Java never sorts objects by address.', '', 'It throws instead of silently returning unsorted elements.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(
    Stream.of(3, 1, 2).sorted(Comparator.reverseOrder()).toList());`,
      options: ['[1, 2, 3]', '[3, 1, 2]', 'Compilation error', '[3, 2, 1]'], answer: 3,
      explanation: 'Comparator.reverseOrder() is the reverse of natural order: largest first.',
      whyWrong: ['That is natural order.', 'That is the unsorted input.', 'reverseOrder() is a valid Comparator for Integers.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `record Emp(String name, int salary) {}
System.out.println(
    Stream.of(new Emp("Zoe", 50), new Emp("Amy", 40), new Emp("Bob", 50))
          .sorted(Comparator.comparingInt(Emp::salary))
          .map(Emp::name)
          .toList());`,
      options: ['[Amy, Bob, Zoe]', '[Amy, Zoe, Bob]', '[Zoe, Bob, Amy]', 'The order of Zoe and Bob is random'], answer: 1,
      explanation: 'Sorting is by salary only. Zoe and Bob tie at 50, and the stable sort keeps their original order (Zoe first).',
      whyWrong: ['Names are not part of the comparator, so Bob does not move before Zoe.', '', 'That is descending order.', 'Stream.sorted is stable for ordered streams, so the order is guaranteed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println(
    Stream.of("bb", "a", "ab", "c")
          .sorted(Comparator.comparing(String::length)
                            .thenComparing(Comparator.naturalOrder()))
          .toList());`,
      options: ['[a, c, ab, bb]', '[a, ab, bb, c]', '[c, a, bb, ab]', '[ab, bb, a, c]'], answer: 0,
      explanation: 'First by length (1-letter words before 2-letter words), then alphabetically within the same length.',
      whyWrong: ['', 'That is plain alphabetical order, ignoring length.', 'Within each length the order must be alphabetical, not reversed.', 'Shorter strings come first.'],
    },
    {
      difficulty: 'ADVANCED', question: 'record Emp(String name) {} and List<Emp> list. What happens with this line?',
      code: `list.stream()
    .sorted(Comparator.comparing(e -> e.name()).reversed())
    .toList();`,
      options: ['Sorts by name descending', 'Sorts by name ascending', 'Compilation error: e is inferred as Object, so name() is not found', 'ClassCastException at runtime'], answer: 2,
      explanation: 'When .reversed() is chained, the target type does not reach comparing, so the lambda parameter becomes Object. Use Emp::name or (Emp e) -> e.name().',
      whyWrong: ['That is what the author intended, but it does not compile.', 'It does not compile at all.', '', 'The problem is found at compile time.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need the 5 highest-paid employees from a table with a million rows in a Spring Boot app. What is the best approach?',
      options: ['findAll().parallelStream().sorted().limit(5)', 'findAll().stream().distinct().limit(5)', 'Load all rows and use a for loop, because sorted() is O(n)', 'Let the database do it, e.g. findTop5ByOrderBySalaryDesc(); in memory you would use sorted(comparator.reversed()).limit(5)'], answer: 3,
      explanation: 'The database can use ORDER BY with a limit (and an index) and send only 5 rows. Sorting in memory requires loading all rows first.',
      whyWrong: ['Parallel sorting does not avoid loading a million rows, and sorted() without a comparator fails on entities that are not Comparable.', 'distinct does not sort.', 'Sorting is O(n log n), and a loop still loads everything.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'When sorting map entries by value and collecting with Collectors.toMap, why pass LinkedHashMap::new as the fourth argument?',
      options: ['HashMap is not allowed in toMap', 'LinkedHashMap keeps the insertion order, i.e. the sorted order; the default HashMap would lose it', 'LinkedHashMap sorts entries automatically', 'It makes the stream run faster'], answer: 1,
      explanation: 'toMap returns a HashMap by default, which has no guaranteed order. LinkedHashMap remembers the order in which the sorted entries were inserted.',
      whyWrong: ['HashMap is the default for toMap.', '', 'LinkedHashMap keeps insertion order but does not sort; TreeMap sorts by key.', 'The goal is order, not speed.'],
    },
  ],
  keyDefinitions: [
    { term: 'sorted()', meaning: 'Stateful intermediate operation that orders elements by natural order (Comparable).' },
    { term: 'sorted(Comparator)', meaning: 'Orders elements using the given Comparator.' },
    { term: 'Stateful operation', meaning: 'An intermediate operation that needs to remember previously seen elements (sorted, distinct).' },
    { term: 'Stable sort', meaning: 'Equal elements keep their original relative order.' },
    { term: 'Comparator.comparing / thenComparing / reversed', meaning: 'Factory and combinator methods to build comparators by key, with tie-breakers and reversal.' },
    { term: 'Map.Entry.comparingByValue / comparingByKey', meaning: 'Ready-made comparators for sorting map entries.' },
  ],
  importantNotes: [
    'sorted() without a Comparator needs Comparable elements, otherwise ClassCastException at runtime.',
    'sorted is stateful: buffers all elements, O(n log n) time, O(n) memory.',
    'Stable for ordered streams: ties keep their encounter order.',
    'reversed() reverses the whole comparator chain; use thenComparing(key, Comparator.reverseOrder()) for one key.',
    'Prefer comparingInt/comparingLong/comparingDouble for primitive keys (no boxing).',
    'sorted + limit(n) = top-N, but the full sort still happens.',
    'Sort in the database (ORDER BY, Sort, Pageable) when data comes from a database.',
  ],
  quickRevision: [
    'sorted() → natural order; sorted(cmp) → custom order.',
    'Comparator.comparing(Employee::getSalary).reversed() → highest first.',
    'thenComparing for tie-breakers.',
    'Top N: sorted(cmp.reversed()).limit(n).',
    'Map by value: entrySet().stream().sorted(Map.Entry.comparingByValue()).',
    'Stateful, stable, never modifies the source.',
  ],
}
