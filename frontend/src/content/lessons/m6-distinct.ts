import type { Lesson } from '../types'

export const distinctOperation: Lesson = {
  slug: 'm6-distinct',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'Imagine your class is collecting stickers for a wall chart, and the teacher says: "Only one of each sticker goes on the wall." Children walk up one by one. If your sticker is already on the wall, you go back to your seat. If it is new, it goes up. At the end the wall has one of every sticker, in the order they first arrived. distinct() is that teacher at the wall: it lets only the first copy of each item through.',
  simplerExplanation:
    'Think of a guest book at a wedding. Each person should sign only once. The person at the door checks: "Have you signed already?" If yes, you skip the book. If no, you sign. The book ends up with every guest once, in the order they arrived. Another example: your music app\'s "recently played" list. If you play the same song three times, a "no repeats" view shows it once, at the spot where you first played it. distinct() works the same way on a stream.',
  definition:
    'distinct() is a stateful intermediate operation on Stream (and on IntStream, LongStream and DoubleStream) that returns a stream with duplicate elements removed. Two elements count as duplicates when equals() says so (hashCode() is used to find them quickly). For an ordered stream the first occurrence of each element is kept and the encounter order is preserved. It is lazy: nothing happens until a terminal operation runs.',
  why: [
    'To remove repeated values from data in one readable step, for example unique cities from a list of customers.',
    'To keep the original order while removing duplicates. A HashSet loses the order; distinct() on a list stream keeps it.',
    'To combine with other operations in one pipeline: map to a field, then distinct(), then sort or collect.',
    'It is a classic interview topic because it shows whether you know how equals() and hashCode() really work.',
  ],
  realWorld: {
    title: 'Unique email recipients for a newsletter',
    text: 'A marketing team exports subscribers from three campaigns, so many people appear two or three times. Before sending, the system runs subscribers.stream().map(Subscriber::getEmail).map(String::toLowerCase).distinct() so each person gets exactly one email, in the order they first subscribed.',
  },
  internal: [
    'distinct() adds a stage to the pipeline but does no work until a terminal operation (collect, forEach, count ...) starts pulling elements.',
    'For a sequential stream it keeps a HashSet of the elements it has already seen. Each new element is checked with hashCode() to find the bucket, then equals() to confirm. If the set already has it, the element is dropped; otherwise it is added to the set and passed downstream.',
    'Because it remembers past elements, distinct() is a stateful operation. Memory grows with the number of unique elements, so it is fine for normal lists but needs care on huge or infinite streams.',
    'If the stream is already known to be DISTINCT (for example a stream from a Set), the JDK can skip the extra work, because duplicates are impossible.',
    'For an ordered parallel stream, keeping "first occurrence in encounter order" is expensive: the JDK has to collect results in order (it uses a LinkedHashSet-style approach). If you do not need order, calling unordered() first lets it use a cheaper concurrent set.',
    'Primitive streams (IntStream etc.) also have distinct(); internally they box values to compare them.',
  ],
  syntax: {
    code: `// remove duplicates by equals()/hashCode()
List<T> unique = list.stream()
                     .distinct()
                     .collect(Collectors.toList());

// distinct by a property: map first, then distinct
List<String> depts = emps.stream()
                         .map(Emp::getDept)
                         .distinct()
                         .collect(Collectors.toList());

// keep whole objects, one per key (seen-set filter)
Set<Object> seen = new HashSet<>();
emps.stream().filter(e -> seen.add(e.getDept()))...`,
    note: 'distinct() takes no arguments. To make it compare by a property, map to that property first, or use a seen-set filter or a TreeSet with a Comparator.',
  },
  example: {
    title: 'distinct() with numbers, strings, custom objects and "distinct by property"',
    code: `import java.util.*;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class DistinctDemo {
    static class Emp {                      // no equals()/hashCode()
        final String name, dept;
        Emp(String name, String dept) { this.name = name; this.dept = dept; }
        public String toString() { return name + "(" + dept + ")"; }
    }

    record Tag(String label) { }            // Java 16+: equals/hashCode generated

    static <T> Predicate<T> distinctBy(Function<T, ?> key) {
        Set<Object> seen = new HashSet<>();
        return t -> seen.add(key.apply(t)); // add() is false for a repeat key
    }

    public static void main(String[] args) {
        List<Integer> nums = List.of(5, 3, 5, 1, 3, 5);
        System.out.println(nums.stream().distinct().collect(Collectors.toList()));

        List<String> names = List.of("Asha", "Ravi", "asha", "Ravi");
        System.out.println(names.stream().distinct().collect(Collectors.toList()));
        System.out.println(names.stream().map(String::toLowerCase)
                .distinct().collect(Collectors.toList()));

        Emp e1 = new Emp("Asha", "IT"), e2 = new Emp("Asha", "IT");
        System.out.println("Emp copies kept: " + Stream.of(e1, e2).distinct().count());
        System.out.println("Tag copies kept: "
                + Stream.of(new Tag("java"), new Tag("java")).distinct().count());

        List<Emp> emps = List.of(new Emp("Asha", "IT"), new Emp("Ravi", "HR"),
                new Emp("Meena", "IT"), new Emp("John", "HR"), new Emp("Kiran", "Ops"));

        List<Emp> firstPerDept = emps.stream()
                .filter(distinctBy(e -> e.dept))
                .collect(Collectors.toList());
        System.out.println("Seen-set : " + firstPerDept);

        List<Emp> viaTreeSet = emps.stream().collect(Collectors.collectingAndThen(
                Collectors.toCollection(() -> new TreeSet<>(Comparator.comparing((Emp e) -> e.dept))),
                ArrayList::new));
        System.out.println("TreeSet  : " + viaTreeSet);
    }
}`,
    output: `[5, 3, 1]
[Asha, Ravi, asha]
[asha, ravi]
Emp copies kept: 2
Tag copies kept: 1
Seen-set : [Asha(IT), Ravi(HR), Kiran(Ops)]
TreeSet  : [Ravi(HR), Asha(IT), Kiran(Ops)]`,
    lineByLine: [
      { lines: '1-5', text: 'Imports: collections, the Function and Predicate interfaces, Collectors and Stream. List.of (used below) is Java 9+.' },
      { lines: '8-12', text: 'Emp is a plain class that does NOT override equals() or hashCode(). Two Emp objects are equal only if they are the very same object.' },
      { lines: '14', text: 'A record (Java 16+) gets equals(), hashCode() and toString() generated from its fields, so two Tag("java") values are equal.' },
      { lines: '16-19', text: 'A reusable "distinct by key" helper. It returns a Predicate that remembers keys in a HashSet. Set.add() returns true the first time a key is seen and false for repeats, so filter() keeps only the first element per key.' },
      { lines: '22-23', text: 'Integers have proper equals(). The repeated 5s and 3s are dropped; the first occurrences stay in their original order: [5, 3, 1].' },
      { lines: '25-26', text: 'String equality is case-sensitive, so "Asha" and "asha" are different. Only the second "Ravi" is removed.' },
      { lines: '27-28', text: 'Mapping to lower case first makes "Asha" and "asha" equal, so distinct() now removes it. Normalise first, then distinct.' },
      { lines: '30-31', text: 'Same field values, but Emp has no equals(), so distinct() sees two different objects and keeps both: 2.' },
      { lines: '32-33', text: 'Records compare by value, so only one Tag is kept: 1.' },
      { lines: '35-36', text: 'Five employees in three departments.' },
      { lines: '38-41', text: 'filter(distinctBy(...)) keeps the FIRST employee of each department and keeps the original list order.' },
      { lines: '43-46', text: 'TreeSet technique: a TreeSet whose Comparator compares only dept treats same-dept employees as duplicates (the first one stays). collectingAndThen converts the set to an ArrayList. The result is sorted by dept (HR, IT, Ops), not in the original order.' },
    ],
  },
  execution: [
    'main() starts. nums.stream() creates a stream; distinct() only registers a stage. collect() is the terminal operation, so elements start flowing.',
    '5 → not seen → kept. 3 → kept. 5 → already in the internal set → dropped. 1 → kept. 3, 5 → dropped. Result [5, 3, 1].',
    'The names stream keeps "Asha", "Ravi", "asha" and drops the second "Ravi" because "Ravi".equals("Ravi") is true.',
    'With map(String::toLowerCase) the elements reaching distinct() are "asha", "ravi", "asha", "ravi", so the result is [asha, ravi].',
    'Stream.of(e1, e2).distinct(): Emp uses Object.equals (same reference only). e1 != e2, so count() is 2.',
    'Two Tag records with the same label are equal and have the same hashCode, so count() is 1.',
    'The seen-set filter checks dept for each employee: IT (new, keep Asha), HR (new, keep Ravi), IT (seen, drop Meena), HR (seen, drop John), Ops (new, keep Kiran).',
    'The TreeSet collector inserts by dept. Meena and John are rejected because the comparator returns 0 for their dept. The TreeSet iterates in dept order, so the list is [Ravi(HR), Asha(IT), Kiran(Ops)].',
  ],
  animation: 'stream',
  diagram: {
    title: 'distinct() remembers what it has already let through',
    ascii: `  SOURCE              INTERMEDIATE                 TERMINAL
  [5,3,5,1,3,5] ──▶ distinct() ──────────────────▶ collect(toList())
                     │  seen = { }
          5 ────────▶│  5 new  → seen={5}      ──▶ 5
          3 ────────▶│  3 new  → seen={5,3}    ──▶ 3
          5 ────────▶│  5 seen → DROP
          1 ────────▶│  1 new  → seen={5,3,1}  ──▶ 1
          3 ────────▶│  3 seen → DROP
          5 ────────▶│  5 seen → DROP
                                                   result: [5, 3, 1]

  check = hashCode() to find the bucket, then equals() to confirm`,
  },
  mistakes: [
    {
      mistake: 'Calling distinct() on a list of your own objects (DTOs, entities) that do not override equals() and hashCode(), and expecting duplicates to disappear.',
      fix: 'Override both equals() and hashCode() using the identifying fields (or use a record, or Lombok @EqualsAndHashCode). Without them, only the very same object counts as a duplicate.',
    },
    {
      mistake: 'Overriding equals() but not hashCode().',
      fix: 'distinct() uses a hash-based set, so equal objects with different hash codes land in different buckets and are not detected as duplicates. Always override both together.',
    },
    {
      mistake: 'Expecting distinct() to compare by one field, e.g. "distinct employees by department".',
      fix: 'distinct() has no parameter. Map to the field first (map(Emp::getDept).distinct()), or keep whole objects with a seen-set filter, a TreeSet with a Comparator, or Collectors.toMap(key, e -> e, (a, b) -> a, LinkedHashMap::new).',
    },
    {
      mistake: 'Running distinct() on an infinite stream, e.g. Stream.generate(...).distinct() with no limit, or with a limit larger than the number of possible unique values.',
      fix: 'distinct() keeps asking for more elements until downstream is satisfied. Put a limit() after it that can actually be reached, or make sure the source is finite.',
    },
    {
      mistake: 'Using the seen-set filter (a stateful lambda with a plain HashSet) on a parallel stream.',
      fix: 'A plain HashSet is not thread-safe. Use it only on sequential streams, or use ConcurrentHashMap.newKeySet() (and accept that "first" is no longer well defined in parallel).',
    },
  ],
  realTimeUsage: [
    'Spring Boot services often collect unique IDs before a batch query: orders.stream().map(Order::getCustomerId).distinct().collect(toList()) and then customerRepository.findAllById(ids), which avoids asking the database for the same row twice.',
    'JPA fetch joins can return the same parent entity several times (one per child row). Developers sometimes call .distinct() on the result list; it works there because the duplicates are the same managed instance from the persistence context. Using DISTINCT in the JPQL query is the usual fix.',
    'Building dropdown values for a UI: products.stream().map(Product::getCategory).distinct().sorted().collect(toList()).',
    'Cleaning imported CSV or Excel data: normalise (trim, lower-case) the email column, then distinct() before saving to the database.',
    'Collecting unique error codes or validation messages from a list of results before returning them in a REST error response.',
  ],
  interview: [
    {
      q: 'How does Stream.distinct() decide that two elements are duplicates?',
      a: 'It uses equals(), with hashCode() used to find candidates quickly (internally it relies on a hash-based set). So for custom classes you must override both equals() and hashCode() consistently. If you override neither, Object\'s versions are used and only the same reference counts as a duplicate. For ordered streams the first occurrence is kept and encounter order is preserved.',
      followUps: [
        'What happens if equals() is overridden but hashCode() is not?',
        'Does distinct() keep the first or the last duplicate?',
        'Why does distinct() on a List keep order but a HashSet does not?',
      ],
    },
    {
      q: 'How do you get distinct objects by a property, for example one employee per department?',
      a: 'There is no distinctBy in the JDK. Common techniques: (1) a seen-set filter: Set<Object> seen = new HashSet<>(); stream.filter(e -> seen.add(e.getDept())), which keeps the first per key in order but is only safe on sequential streams; (2) collect into a TreeSet with Comparator.comparing(Emp::getDept), optionally wrapped in collectingAndThen(..., ArrayList::new), which keeps the first per key but sorts by the key; (3) Collectors.toMap(Emp::getDept, e -> e, (first, second) -> first, LinkedHashMap::new).values(), which keeps first per key in encounter order. If you only need the property values, map(Emp::getDept).distinct() is enough.',
      followUps: [
        'Which of these approaches is safe for parallel streams?',
        'How would you keep the LAST employee per department instead?',
        'Comparator-based uniqueness ignores equals(). Why can that be surprising?',
      ],
    },
    {
      q: 'Why is distinct() called a stateful intermediate operation, and what does that mean for performance?',
      a: 'Stateless operations like map() and filter() look at one element at a time and forget it. distinct() must remember every unique element seen so far to recognise later duplicates, so it holds state. That means memory grows with the number of unique elements, and in ordered parallel streams it needs extra buffering to keep encounter order. Calling unordered() when order does not matter can make parallel distinct() cheaper.',
      followUps: ['Name other stateful intermediate operations.', 'Is distinct() short-circuiting?'],
    },
    {
      q: 'You call distinct() on a List of DTOs mapped from the database, but duplicates remain. How do you debug it?',
      a: 'First check whether the DTO class overrides equals() and hashCode(). A plain class without them compares by reference, and every mapped row is a new object, so nothing is removed. Fix it by generating equals/hashCode on the identifying fields, using a record, or Lombok @EqualsAndHashCode/@Value. Also check for hidden differences such as trailing spaces or different letter case, and normalise the data before distinct() if needed.',
      followUps: ['Should a JPA entity\'s equals() use all fields or only the ID?', 'What does Lombok @Data generate?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which methods does distinct() rely on to detect duplicates?',
      options: ['The == operator only', 'equals() and hashCode()', 'compareTo()', 'toString()'],
      answer: 1,
      explanation: 'distinct() uses a hash-based approach: hashCode() to find the bucket and equals() to confirm the duplicate.',
      whyWrong: [
        '== is only what you get when equals() is not overridden (Object.equals compares references).',
        '',
        'compareTo() is used by sorted() and TreeSet, not by distinct().',
        'toString() has nothing to do with equality.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `Stream.of(3, 1, 3, 2, 1)
      .distinct()
      .forEach(System.out::print);`,
      options: ['123', '31321', '312', '321'],
      answer: 2,
      explanation: 'distinct() keeps the first occurrence of each value and preserves encounter order: 3, 1, 2.',
      whyWrong: [
        'distinct() does not sort.',
        'That is the original stream; the repeated 3 and 1 are removed.',
        '',
        'It keeps the first occurrence, so 1 comes before 2.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What kind of operation is distinct()?',
      options: ['A terminal operation', 'A stateless intermediate operation', 'A short-circuiting terminal operation', 'A stateful intermediate operation'],
      answer: 3,
      explanation: 'It returns a new Stream (intermediate) and must remember previously seen elements (stateful).',
      whyWrong: [
        'It returns a Stream, so you can keep chaining. Terminal operations end the pipeline.',
        'It must remember earlier elements, so it is stateful.',
        'It is not terminal and does not short-circuit.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Point does not override equals() or hashCode(). What is printed?',
      code: `class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}
System.out.println(
    Stream.of(new Point(1, 2), new Point(1, 2))
          .distinct()
          .count());`,
      options: ['2', '1', '0', 'Compilation error'],
      answer: 0,
      explanation: 'Without overridden equals()/hashCode(), Object\'s versions compare references. The two Points are different objects, so both stay.',
      whyWrong: [
        '',
        'That would need equals() and hashCode() based on x and y.',
        'distinct() never removes the first occurrence.',
        'Any object can be used with distinct(); it compiles fine.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    List.of("a", "B", "A", "b").stream()
        .map(String::toUpperCase)
        .distinct()
        .collect(Collectors.toList()));`,
      options: ['[a, B, A, b]', '[A, B, A, B]', '[A, B]', '[B, A]'],
      answer: 2,
      explanation: 'map runs first, so distinct() sees "A", "B", "A", "B" and keeps the first "A" and first "B".',
      whyWrong: [
        'map(String::toUpperCase) changes the values before distinct().',
        'distinct() removes the repeated "A" and "B".',
        '',
        'Encounter order is kept: "A" came first.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'You need the first Employee of each department, keeping the original list order, on a sequential stream. Which works?',
      options: [
        'emps.stream().distinct()',
        'Set<String> seen = new HashSet<>(); emps.stream().filter(e -> seen.add(e.getDept()))',
        'emps.stream().distinct(Emp::getDept)',
        'emps.stream().map(Emp::getDept).distinct()',
      ],
      answer: 1,
      explanation: 'Set.add() returns false for a department already seen, so filter keeps only the first employee per department, in order.',
      whyWrong: [
        'This compares whole Employee objects, not departments.',
        '',
        'distinct() takes no arguments; this does not compile.',
        'This gives department names, not Employee objects.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.of("kiwi", "fig", "pear", "plum", "date")
          .collect(Collectors.toCollection(
              () -> new TreeSet<>(Comparator.comparing(String::length)))));`,
      options: ['[kiwi, fig, pear, plum, date]', '[fig, kiwi]', '[fig, date]', '[kiwi, fig]'],
      answer: 1,
      explanation: 'The TreeSet treats strings of equal length as duplicates (comparator returns 0). It keeps the first 4-letter word "kiwi" and the 3-letter "fig", and iterates in length order: [fig, kiwi].',
      whyWrong: [
        'The comparator makes all 4-letter words equal, so only one is kept.',
        '',
        'The first 4-letter word, "kiwi", is kept; later ones are rejected.',
        'A TreeSet iterates in comparator order, so the shorter "fig" comes first.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Which statement about distinct() on an ordered PARALLEL stream is true?',
      options: [
        'It may keep any occurrence, because parallel streams ignore order',
        'It throws an exception unless you call sequential() first',
        'It is cheaper than on a sequential stream',
        'It still keeps the first occurrence in encounter order, but that needs extra buffering; unordered() can make it cheaper if order does not matter',
      ],
      answer: 3,
      explanation: 'The specification guarantees stability for ordered streams even in parallel, which costs extra work. If order is not needed, unordered() relaxes the rule.',
      whyWrong: [
        'Ordered parallel streams keep encounter order for distinct().',
        'distinct() works on parallel streams.',
        'Preserving order in parallel makes it more expensive, not cheaper.',
        '',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'You map database rows to OrderDto objects and call distinct(), but duplicates remain. What is the most likely cause?',
      options: [
        'distinct() only works on Strings and numbers',
        'distinct() must be called before map()',
        'OrderDto does not override equals() and hashCode(), so each mapped object is unique by reference',
        'The list must be sorted before distinct()',
      ],
      answer: 2,
      explanation: 'Each row becomes a new object. Without value-based equals()/hashCode(), none of them are equal. Use a record, Lombok, or write the methods.',
      whyWrong: [
        'distinct() works on any type; it uses that type\'s equals()/hashCode().',
        'The position of map() is not the problem; the DTO equality is.',
        '',
        'distinct() does not need sorted input.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which collector keeps the first User per email AND preserves the original order?',
      options: [
        'Collectors.toMap(User::getEmail, u -> u, (a, b) -> a, LinkedHashMap::new)',
        'Collectors.toMap(User::getEmail, u -> u)',
        'Collectors.toSet()',
        'Collectors.groupingBy(User::getEmail)',
      ],
      answer: 0,
      explanation: 'The merge function (a, b) -> a keeps the first value for a repeated key, and LinkedHashMap keeps insertion order. Then call .values().',
      whyWrong: [
        '',
        'Without a merge function, toMap throws IllegalStateException on a duplicate key, and the default HashMap has no order guarantee.',
        'toSet() uses User.equals(), not the email, and has no order guarantee.',
        'groupingBy keeps ALL users per email in lists, not just the first.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'distinct()', meaning: 'Stateful intermediate operation that removes duplicates using equals()/hashCode().' },
    { term: 'Encounter order', meaning: 'The order in which a stream presents its elements, e.g. list index order. Kept by distinct() for ordered streams.' },
    { term: 'Stateful operation', meaning: 'An intermediate operation that keeps state across elements: seen values (distinct), a buffer (sorted) or a counter (limit, skip).' },
    { term: 'Seen-set filter', meaning: 'filter(x -> seen.add(key(x))): keeps the first element per key; sequential streams only.' },
    { term: 'collectingAndThen', meaning: 'Collector that runs a finishing function on the result of another collector, e.g. TreeSet → ArrayList.' },
  ],
  importantNotes: [
    'distinct() uses equals() + hashCode(). Override both in custom classes (records do it for you).',
    'First occurrence wins, and encounter order is preserved for ordered streams.',
    'There is no distinctBy(); map first, or use a seen-set filter, a TreeSet with a Comparator, or toMap with LinkedHashMap.',
    'TreeSet/Comparator uniqueness uses compareTo/compare, not equals(), and sorts the result.',
    'Stateful: memory grows with unique elements; avoid on infinite streams without a reachable limit.',
  ],
  quickRevision: [
    'stream.distinct() → removes duplicates, keeps first, keeps order.',
    'Custom class without equals/hashCode → nothing removed (reference comparison).',
    'Normalise (toLowerCase, trim) before distinct() for case-insensitive uniqueness.',
    'Distinct by property: filter(e -> seen.add(e.getKey())) or toMap(key, e -> e, (a, b) -> a, LinkedHashMap::new).',
    'Parallel + order not needed → unordered().distinct().',
  ],
}
