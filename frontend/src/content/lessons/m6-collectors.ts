import type { Lesson } from '../types'

export const collectors: Lesson = {
  slug: 'm6-collectors',
  javaVersion: 'Java 8 (teeing needs Java 12; the example uses a record, Java 16+)',
  readMinutes: 25,
  kidExplanation:
    'After a school sports day, the teacher has a big pile of medal cards. She can sort them into boxes by house colour (grouping), count how many cards each house has (counting), split them into "won a medal" and "did not win" (partitioning), or read out all the names in one long sentence (joining). Collectors is the teacher\'s box of sorting tools. You pick the tool, and the stream items get sorted, counted or joined for you.',
  simplerExplanation:
    'Think of a fruit seller at the end of the day. He can put fruits into baskets by type: all apples in one basket, all mangoes in another. That is groupingBy. He can count each basket: apples 5, mangoes 3. That is groupingBy with counting(). He can split fruits into two baskets only: "ripe" and "not ripe". That is partitioningBy. Another example: a class register. Writing every name on one line with commas is joining(", "), and making a "roll number → name" table is toMap().',
  definition:
    'java.util.stream.Collectors is a utility class full of static factory methods that return ready-made Collector objects for stream.collect(). The main families are: collecting into collections (toList, toSet, toMap, toCollection), building strings (joining), summarising numbers (counting, summingInt, averagingDouble, summarizingInt, maxBy, minBy), grouping (groupingBy, partitioningBy) and adapting other collectors (mapping, filtering, collectingAndThen, teeing). Many of them take a "downstream" collector, so you can nest them to answer questions like "highest salary per department" in one pipeline.',
  why: [
    'Grouping and counting are what reports do: employees per department, orders per status, sales per month. Collectors turn 15-line loops with map.get/put into one readable expression.',
    'Downstream collectors are composable: groupingBy(dept, counting()), groupingBy(dept, mapping(name, toList())), groupingBy(dept, averagingInt(salary)). One idea, many answers.',
    'They work correctly in parallel without you writing any thread-safe code.',
    'Classic interview coding rounds are mostly Collectors questions: character frequency, duplicates in a list, top salary per department, second-highest salary, group anagrams.',
    'Results can be built straight into the map type you need (TreeMap for sorted keys, LinkedHashMap for insertion order, EnumMap) by passing a map supplier.',
  ],
  realWorld: {
    title: 'An HR dashboard',
    text: 'An HR manager asks: "How many people are in each department? What is the average salary per department? Who is the top earner in each? Who earns more than 80k?" Each question is one Collectors call over the same List<Employee>: groupingBy + counting, groupingBy + averagingInt, groupingBy + maxBy, and partitioningBy. A Spring Boot reporting endpoint does exactly this with the list it loads from the database.',
  },
  internal: [
    'Every method in Collectors simply returns a Collector (supplier, accumulator, combiner, finisher). collect() then drives it, as explained in the collect() lesson.',
    'groupingBy(classifier) uses a HashMap by default, and each value is a List built with toList(). groupingBy(classifier, downstream) replaces the List with whatever the downstream collector produces. groupingBy(classifier, mapFactory, downstream) also lets you choose the Map, such as TreeMap::new.',
    'For each element, groupingBy computes the key with the classifier, finds (or creates) the downstream container for that key, and passes the element to the downstream accumulator. At the end it runs every downstream finisher.',
    'partitioningBy(predicate) always returns a Map<Boolean, ...> with exactly two keys, false and true, even if one side is empty. The key set is fixed, which is why both keys print.',
    'toMap(keyMapper, valueMapper) throws IllegalStateException ("Duplicate key ...") as soon as two elements produce the same key. The 3-arg toMap adds a merge function (BinaryOperator) that decides the value on collision; the 4-arg toMap also adds a map supplier.',
    'counting() returns Long, not Integer. averagingInt/averagingDouble return Double. summingInt returns Integer. maxBy/minBy return Optional<T> because the group could be empty.',
    'collectingAndThen(downstream, finisher) runs an extra function on the result, for example unwrapping Optional from maxBy or wrapping a list with Collections.unmodifiableList.',
    'teeing(c1, c2, merger) (Java 12) sends every element to two collectors at the same time and combines both results, so you get min and max (or sum and count) in a single pass.',
    'groupingByConcurrent and toConcurrentMap return CONCURRENT, UNORDERED collectors that fill one ConcurrentHashMap from many threads; useful only for parallel streams where order does not matter.',
  ],
  syntax: {
    code: `import static java.util.stream.Collectors.*;

list.stream().collect(toList());                     // List
list.stream().collect(toSet());                      // Set (no order guarantee)
list.stream().collect(toMap(k -> key, v -> value));  // Map, fails on duplicate keys
list.stream().collect(toMap(k, v, (a, b) -> a + b, TreeMap::new));  // merge + map type
list.stream().collect(joining(", ", "[", "]"));      // String

list.stream().collect(groupingBy(Employee::dept));                         // Map<K, List<T>>
list.stream().collect(groupingBy(Employee::dept, counting()));             // Map<K, Long>
list.stream().collect(groupingBy(Employee::dept, TreeMap::new, toSet()));  // sorted keys
list.stream().collect(partitioningBy(e -> e.salary() > 50000));            // Map<Boolean, List<T>>

list.stream().collect(collectingAndThen(toList(), Collections::unmodifiableList));
list.stream().collect(teeing(minBy(cmp), maxBy(cmp), (min, max) -> ...));  // Java 12`,
    note: 'Most code static-imports Collectors.*. Pass TreeMap::new or LinkedHashMap::new when key order matters; the default HashMap has no defined order.',
  },
  example: {
    title: 'Employee analytics: the classic Collectors interview questions in one program',
    code: `import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

public class CollectorsDemo {
    record Employee(String name, String dept, int salary) {}

    public static void main(String[] args) {
        List<Employee> emps = List.of(
                new Employee("Asha", "IT", 90000),
                new Employee("Ravi", "HR", 50000),
                new Employee("Kiran", "IT", 120000),
                new Employee("Meena", "Sales", 60000),
                new Employee("John", "HR", 55000),
                new Employee("Priya", "IT", 90000));

        Map<String, Long> countByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new, Collectors.counting()));
        System.out.println("Count by dept:   " + countByDept);

        Map<String, List<String>> namesByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.mapping(Employee::name, Collectors.toList())));
        System.out.println("Names by dept:   " + namesByDept);

        Map<String, Double> avgByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.averagingInt(Employee::salary)));
        System.out.println("Avg by dept:     " + avgByDept);

        Map<String, String> topByDept = emps.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.collectingAndThen(
                                Collectors.maxBy(Comparator.comparingInt(Employee::salary)),
                                opt -> opt.get().name())));
        System.out.println("Top by dept:     " + topByDept);

        Map<Boolean, List<String>> highEarners = emps.stream()
                .collect(Collectors.partitioningBy(e -> e.salary() >= 80000,
                        Collectors.mapping(Employee::name, Collectors.toList())));
        System.out.println("Salary >= 80k:   " + highEarners);

        Map<String, Integer> payroll = emps.stream()
                .collect(Collectors.toMap(Employee::dept, Employee::salary, Integer::sum, TreeMap::new));
        System.out.println("Payroll by dept: " + payroll);

        Optional<Integer> secondHighest = emps.stream()
                .map(Employee::salary)
                .distinct()
                .sorted(Comparator.reverseOrder())
                .skip(1)
                .findFirst();
        System.out.println("2nd highest:     " + secondHighest.orElse(-1));

        Map<Character, Long> freq = "banana".chars()
                .mapToObj(c -> (char) c)
                .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
        System.out.println("Char frequency:  " + freq);

        IntSummaryStatistics stats = emps.stream()
                .collect(Collectors.summarizingInt(Employee::salary));
        System.out.println("Stats:           min=" + stats.getMin() + " max=" + stats.getMax()
                + " avg=" + stats.getAverage());

        String range = emps.stream()
                .collect(Collectors.teeing(
                        Collectors.minBy(Comparator.comparingInt(Employee::salary)),
                        Collectors.maxBy(Comparator.comparingInt(Employee::salary)),
                        (min, max) -> min.get().name() + " to " + max.get().name()));
        System.out.println("Lowest to top:   " + range);

        String all = emps.stream().map(Employee::name).sorted()
                .collect(Collectors.joining(", ", "[", "]"));
        System.out.println("Joined:          " + all);
    }
}`,
    output: `Count by dept:   {HR=2, IT=3, Sales=1}
Names by dept:   {HR=[Ravi, John], IT=[Asha, Kiran, Priya], Sales=[Meena]}
Avg by dept:     {HR=52500.0, IT=100000.0, Sales=60000.0}
Top by dept:     {HR=John, IT=Kiran, Sales=Meena}
Salary >= 80k:   {false=[Ravi, Meena, John], true=[Asha, Kiran, Priya]}
Payroll by dept: {HR=105000, IT=300000, Sales=60000}
2nd highest:     90000
Char frequency:  {a=3, b=1, n=2}
Stats:           min=50000 max=120000 avg=77500.0
Lowest to top:   Ravi to Kiran
Joined:          [Asha, John, Kiran, Meena, Priya, Ravi]`,
    lineByLine: [
      { lines: '6', text: 'A record (Java 16) gives us name(), dept() and salary() accessors plus toString for free. A normal class with getters works the same way in Java 8.' },
      { lines: '9-15', text: 'Six employees in three departments. Asha and Priya both earn 90000, which matters for the "second highest" question.' },
      { lines: '17-19', text: 'groupingBy(dept, TreeMap::new, counting()): one entry per department, the value is a Long count. TreeMap keeps keys sorted so the output is predictable.' },
      { lines: '21-24', text: 'mapping(Employee::name, toList()) as the downstream: instead of a List<Employee>, each department maps to a List<String> of names, in encounter order.' },
      { lines: '26-29', text: 'averagingInt(Employee::salary) returns a Double average per department, so HR shows 52500.0.' },
      { lines: '31-36', text: 'Highest salary per department: maxBy returns Optional<Employee>, and collectingAndThen unwraps it to the name. Each group has at least one employee, so get() is safe here.' },
      { lines: '38-41', text: 'partitioningBy splits into exactly two groups: false (below 80k) and true (80k or more). The mapping downstream keeps only names.' },
      { lines: '43-45', text: 'toMap with a merge function: dept is the key, salary the value, and Integer::sum adds salaries when the same department appears again. Without Integer::sum this would throw IllegalStateException. TreeMap::new sorts the keys.' },
      { lines: '47-53', text: 'Second-highest salary: take salaries, remove duplicates with distinct() (so 90000 is counted once), sort descending, skip the highest and take the next. orElse(-1) handles a list with fewer than two distinct salaries.' },
      { lines: '55-58', text: 'Character frequency: chars() gives an IntStream, mapToObj boxes each int to a Character, and groupingBy(identity, TreeMap::new, counting()) counts each letter.' },
      { lines: '60-63', text: 'summarizingInt computes count, sum, min, max and average in one pass and returns IntSummaryStatistics.' },
      { lines: '65-70', text: 'teeing (Java 12) feeds every employee into both minBy and maxBy at once, then the merger builds one String from the two results.' },
      { lines: '72-74', text: 'joining(", ", "[", "]") joins sorted names with a separator, prefix and suffix.' },
    ],
  },
  execution: [
    'emps is created with 6 employees. Every following pipeline creates a new stream from this list, because a stream can be used only once.',
    'countByDept: for Asha the key "IT" is created with count 1, Ravi creates "HR", Kiran makes IT 2, and so on. The TreeMap prints {HR=2, IT=3, Sales=1}.',
    'namesByDept and avgByDept use the same grouping with different downstream collectors: a list of names, and an average of salaries.',
    'topByDept: maxBy keeps the higher-paid employee per key while scanning. For IT, Kiran (120000) beats Asha and Priya. collectingAndThen turns Optional[Kiran...] into "Kiran".',
    'highEarners: the predicate salary >= 80000 sends Asha, Kiran and Priya to true, the rest to false.',
    'payroll: HR first maps to 50000, then John\'s 55000 collides with the same key, so the merge function adds them to 105000.',
    'secondHighest: salaries 90000, 50000, 120000, 60000, 55000, 90000 → distinct removes the second 90000 → sorted descending 120000, 90000, ... → skip(1) → 90000.',
    'freq: "banana" → b, a, n, a, n, a → {a=3, b=1, n=2}.',
    'stats, range and all each make one more pass over the list and print their results.',
  ],
  animation: 'stream',
  diagram: {
    title: 'groupingBy with a downstream collector',
    ascii: `  source              classifier (dept)          downstream per key
 ┌──────────┐      ┌──────────────────┐      ┌──────────────────────────┐
 │  emps    │ ───▶ │ groupingBy(dept, │ ───▶ │ "HR"    → counting() = 2 │
 │ (6 items)│      │   TreeMap::new,  │      │ "IT"    → counting() = 3 │
 └──────────┘      │   counting())    │      │ "Sales" → counting() = 1 │
                   └──────────────────┘      └──────────────────────────┘

 Same grouping, different downstream:
   counting()                    → Map<String, Long>
   mapping(name, toList())       → Map<String, List<String>>
   averagingInt(salary)          → Map<String, Double>
   collectingAndThen(maxBy(..))  → Map<String, String>

 partitioningBy(pred) → { false=[...], true=[...] }   (always 2 keys)`,
  },
  mistakes: [
    {
      mistake: 'Using toMap(k, v) when keys can repeat and getting "IllegalStateException: Duplicate key".',
      fix: 'Pass a merge function: toMap(k, v, (oldV, newV) -> oldV) to keep the first, Integer::sum to add, or use groupingBy if you want all values.',
    },
    {
      mistake: 'Printing a groupingBy/toMap/toSet result and expecting a fixed order.',
      fix: 'The default HashMap/HashSet order is not defined. Use groupingBy(f, TreeMap::new, downstream) for sorted keys or LinkedHashMap::new for insertion order.',
    },
    {
      mistake: 'Declaring Map<String, Integer> for groupingBy(dept, counting()).',
      fix: 'counting() produces Long. Use Map<String, Long>, or collectingAndThen(counting(), Long::intValue) / summingInt(e -> 1) if you really need Integer.',
    },
    {
      mistake: 'Calling .get() on maxBy results without thinking, or leaving Optional values in the map.',
      fix: 'Inside groupingBy each group has at least one element, so collectingAndThen(maxBy(cmp), Optional::get) is safe. On a whole stream, use orElse/orElseThrow.',
    },
    {
      mistake: 'Finding the second-highest salary with sorted(reverseOrder()).skip(1) but forgetting distinct().',
      fix: 'If two people share the top salary, you would return the top salary again. Add distinct() before sorting (unless "second person" is what is asked).',
    },
    {
      mistake: 'Using toMap with a null value (for example a missing email).',
      fix: 'toMap rejects null values with NullPointerException (the 3-arg and 4-arg versions use Map.merge, which forbids nulls). Filter nulls first or use groupingBy / a manual collect.',
    },
  ],
  realTimeUsage: [
    'Spring Boot reporting endpoints group JPA entities in memory: orders.stream().collect(groupingBy(Order::getStatus, counting())) to show counts per status on a dashboard (for very large tables a GROUP BY query in the database is better).',
    'Building lookup maps to avoid N+1 queries: load all customers once with findAllById(ids), then customers.stream().collect(toMap(Customer::getId, Function.identity())) and look them up while mapping orders to DTOs.',
    'Global exception handlers in Spring collect validation errors into a field → message map: ex.getBindingResult().getFieldErrors().stream().collect(toMap(FieldError::getField, FieldError::getDefaultMessage, (a, b) -> a)).',
    'joining() builds CSV lines, SQL IN-clause placeholders and log messages, for example ids.stream().map(String::valueOf).collect(joining(",")).',
    'partitioningBy is used in batch jobs to split records into valid and invalid lists, then save the valid ones and write the invalid ones to an error report.',
  ],
  interview: [
    {
      q: 'Find the highest-paid employee in each department using streams.',
      a: 'employees.stream().collect(groupingBy(Employee::getDept, collectingAndThen(maxBy(Comparator.comparingInt(Employee::getSalary)), Optional::get))). groupingBy splits by department, maxBy keeps the top employee per group (it returns Optional), and collectingAndThen unwraps the Optional. Another option is toMap(Employee::getDept, Function.identity(), BinaryOperator.maxBy(comparator)), which keeps the larger employee whenever two share a key.',
      followUps: ['How would you return only the names?', 'What if two employees have the same top salary and you want both?', 'How do you get the output sorted by department?'],
    },
    {
      q: 'What happens when toMap() sees a duplicate key, and how do you fix it?',
      a: 'The two-argument toMap throws IllegalStateException with the message "Duplicate key ..." (including the values since Java 9). Fix it with the three-argument version that takes a merge function: (a, b) -> a keeps the first value, (a, b) -> b keeps the last, Integer::sum adds them. The four-argument version also accepts a map supplier such as TreeMap::new or LinkedHashMap::new. If you need every value for a key, use groupingBy instead.',
      followUps: ['What map type does toMap return by default?', 'Does toMap allow null values?', 'How is toMap different from groupingBy?'],
    },
    {
      q: 'Count the frequency of each character in a string.',
      a: 'str.chars().mapToObj(c -> (char) c).collect(groupingBy(Function.identity(), counting())). chars() returns an IntStream of character codes, mapToObj converts each to a Character, groupingBy groups identical characters and counting() counts each group (as Long). Pass LinkedHashMap::new as the map factory to keep the first-seen order, or TreeMap::new to sort. To find the first non-repeated character, use LinkedHashMap and then filter entries with value 1 and findFirst().',
      followUps: ['Find the first non-repeating character.', 'Ignore spaces and case.', 'Find duplicate elements in a List<Integer>.'],
    },
    {
      q: 'What is the difference between groupingBy and partitioningBy?',
      a: 'groupingBy takes a Function and can create any number of keys, whatever the function returns. partitioningBy takes a Predicate and always creates a Map<Boolean, ...> with exactly two keys, true and false, even when one group is empty. Both accept a downstream collector. Use partitioningBy for yes/no splits (passed/failed, valid/invalid); it is clearer and always has both keys present.',
      followUps: ['What does groupingBy return for a key that has no elements?', 'Can you nest groupingBy inside groupingBy?', 'What does teeing do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `String s = Stream.of("a", "b", "c").collect(Collectors.joining("-"));
System.out.println(s);`,
      options: ['abc', 'a-b-c', '[a-b-c]', '-a-b-c-'],
      answer: 1,
      explanation: 'joining(delimiter) puts the delimiter only between elements. The three-arg joining adds a prefix and suffix.',
      whyWrong: ['That is joining() with no delimiter.', '', 'No prefix/suffix was given.', 'The delimiter is not added at the ends.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What type does partitioningBy(predicate) return?',
      options: ['List<List<T>>', 'Map<String, List<T>>', 'Map<T, Boolean>', 'Map<Boolean, List<T>>'],
      answer: 3,
      explanation: 'partitioningBy groups elements under the keys true and false.',
      whyWrong: ['It returns a Map, not a list of lists.', 'The keys are Booleans, not Strings.', 'The keys and values are the other way round.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'What is the value type of groupingBy(Employee::dept, Collectors.counting())?',
      options: ['Long', 'Integer', 'int', 'Double'],
      answer: 0,
      explanation: 'counting() always produces a Long, so the result is Map<K, Long>.',
      whyWrong: ['', 'counting() is Long; Map<String, Integer> will not compile.', 'Map values must be objects, not primitives.', 'Double comes from averagingXxx collectors.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `Map<Character, String> m = Stream.of("apple", "avocado")
        .collect(Collectors.toMap(s -> s.charAt(0), s -> s));
System.out.println(m);`,
      options: ['{a=avocado}', '{a=apple}', 'IllegalStateException: Duplicate key', '{a=[apple, avocado]}'],
      answer: 2,
      explanation: 'Both strings produce the key \'a\'. The two-arg toMap has no merge function, so it throws IllegalStateException.',
      whyWrong: [
        'It does not silently keep the last value; that needs (a, b) -> b.',
        'It does not keep the first value; that needs (a, b) -> a.',
        '',
        'That is what groupingBy would give.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Map<Boolean, List<Integer>> m = Stream.of(1, 3)
        .collect(Collectors.partitioningBy(n -> n % 2 == 0));
System.out.println(m);`,
      options: ['{false=[1, 3]}', '{false=[1, 3], true=[]}', '{true=[]}', '{}'],
      answer: 1,
      explanation: 'partitioningBy always has both keys, even when no element matches the predicate.',
      whyWrong: ['The true key is still present with an empty list.', '', 'The false key holds 1 and 3.', 'The map always has two entries.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Map<Integer, List<String>> m = Stream.of("hi", "to", "java", "go")
        .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
System.out.println(m);`,
      options: ['{4=[java], 2=[hi, to, go]}', '{2=[go, hi, to], 4=[java]}', '{2=3, 4=1}', '{2=[hi, to, go], 4=[java]}'],
      answer: 3,
      explanation: 'TreeMap sorts the keys (2 before 4). Inside each group, toList() keeps encounter order: hi, to, go.',
      whyWrong: ['TreeMap sorts keys in ascending order.', 'Values are not sorted, they keep encounter order.', 'That would need counting() as the downstream.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `Map<String, Integer> m = Stream.of("b", "a", "b")
        .collect(Collectors.toMap(s -> s, s -> 1, Integer::sum, TreeMap::new));
System.out.println(m);`,
      options: ['{a=1, b=2}', '{b=2, a=1}', 'IllegalStateException', '{a=1, b=1}'],
      answer: 0,
      explanation: 'The merge function Integer::sum adds 1 + 1 for the repeated key "b"; TreeMap::new sorts the keys.',
      whyWrong: ['', 'TreeMap sorts keys, so "a" comes first.', 'A merge function is given, so duplicates are allowed.', 'The merge adds the values for "b".'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed (Java 12+)?',
      code: `long avg = Stream.of(10, 20, 30).collect(Collectors.teeing(
        Collectors.summingInt(i -> i),
        Collectors.counting(),
        (sum, n) -> sum / n));
System.out.println(avg);`,
      options: ['60', '3', '20', '20.0'],
      answer: 2,
      explanation: 'teeing sends every element to both collectors: sum = 60 (Integer), count = 3 (Long). The merger computes 60 / 3 as a long: 20.',
      whyWrong: ['60 is only the sum.', '3 is only the count.', '', 'Integer / Long is integer division giving a long, not a double.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which collector gives "department → name of the highest-paid employee"?',
      options: [
        'groupingBy(Employee::dept, collectingAndThen(maxBy(comparingInt(Employee::salary)), o -> o.get().name()))',
        'groupingBy(Employee::dept, maxBy(comparingInt(Employee::salary)))',
        'toMap(Employee::dept, Employee::name)',
        'partitioningBy(Employee::dept, maxBy(comparingInt(Employee::salary)))',
      ],
      answer: 0,
      explanation: 'groupingBy splits by department, maxBy finds the top earner as an Optional, and collectingAndThen turns it into the name.',
      whyWrong: [
        '',
        'This works but gives Optional<Employee> values, not names.',
        'Duplicate departments make it throw IllegalStateException, and it ignores salary.',
        'partitioningBy needs a Predicate, not a Function returning a String.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'An interviewer runs groupingBy(Employee::dept) and the department order changes after adding data. Why?',
      options: [
        'groupingBy sorts keys by hash code on purpose',
        'groupingBy uses a HashMap by default, whose iteration order is not defined',
        'Streams randomise order for performance',
        'groupingBy only keeps order in parallel streams',
      ],
      answer: 1,
      explanation: 'The default map is a HashMap. Pass TreeMap::new (sorted) or LinkedHashMap::new (first-seen order) as the map factory.',
      whyWrong: [
        'No sorting is promised; the order is just undefined.',
        '',
        'Sequential streams keep encounter order; the map is what has no order.',
        'Parallel does not add ordering.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'Collectors', meaning: 'Utility class of static factory methods that return ready-made Collector objects.' },
    { term: 'Downstream collector', meaning: 'A collector passed into another (groupingBy, partitioningBy, mapping) to process each group.' },
    { term: 'groupingBy', meaning: 'Groups elements by a classifier function into Map<K, List<T>> (or Map<K, D> with a downstream).' },
    { term: 'partitioningBy', meaning: 'Splits elements by a predicate into Map<Boolean, ...> with exactly two keys.' },
    { term: 'Merge function', meaning: 'BinaryOperator used by toMap to resolve two values for the same key.' },
    { term: 'collectingAndThen', meaning: 'Wraps a collector and applies a final function to its result.' },
    { term: 'teeing (Java 12)', meaning: 'Sends each element to two collectors and merges their results.' },
  ],
  importantNotes: [
    'toMap(k, v) throws IllegalStateException on a duplicate key; add a merge function.',
    'toMap does not allow null values (NullPointerException).',
    'counting() → Long; averagingXxx → Double; summingInt → Integer; maxBy/minBy → Optional.',
    'Default groupingBy/toMap map is HashMap: no order. Use TreeMap::new or LinkedHashMap::new for predictable output.',
    'partitioningBy always contains both true and false keys.',
    'filtering() and flatMapping() downstream collectors were added in Java 9; teeing in Java 12; toUnmodifiableList/Set/Map in Java 10.',
    'For sorting employees with Comparator.comparing, see the Comparator lesson in Module 4.',
  ],
  quickRevision: [
    'Count per group: groupingBy(f, counting()).',
    'Names per group: groupingBy(f, mapping(Employee::name, toList())).',
    'Top per group: groupingBy(f, collectingAndThen(maxBy(cmp), Optional::get)).',
    'Char frequency: chars().mapToObj(c -> (char) c).collect(groupingBy(identity(), counting())).',
    '2nd highest: map(salary).distinct().sorted(reverseOrder()).skip(1).findFirst().',
    'Duplicate keys in toMap: add (a, b) -> a or Integer::sum.',
  ],
}
