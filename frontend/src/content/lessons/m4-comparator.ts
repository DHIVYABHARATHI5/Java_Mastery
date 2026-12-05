import type { Lesson } from '../types'

export const comparator: Lesson = {
  slug: 'm4-comparator',
  javaVersion: '17',
  readMinutes: 22,
  kidExplanation:
    'On sports day the PE teacher lines the class up by height. In the music class the teacher lines the same children up by voice. In the library they line up by roll number. The children did not change, only the rule changed, and each teacher brings their own rule. A Comparator is a rule you bring from outside to line up objects in whatever way you need today.',
  simplerExplanation:
    'Think of a pack of cards. You can sort them by number, by suit, or by colour. The cards do not decide; you hold a "sorting rule card" in your hand and use it. Swap the rule card and you get a different order. Another example: an online shop lets you sort the same phones by "Price: low to high", "Price: high to low", "Newest first" or "Rating". Each button is a different Comparator applied to the same list of products.',
  definition:
    'Comparator<T> is a functional interface in java.util with the abstract method int compare(T a, T b). It defines an ordering outside the class being sorted, so one class can have many orderings. It returns a negative number if a comes before b, zero if they are equal in ordering, and a positive number if a comes after b. Since Java 8 it has factory and combinator methods such as comparing, comparingInt, thenComparing, reversed, naturalOrder, reverseOrder, nullsFirst and nullsLast.',
  why: [
    'A class can have only one natural ordering (Comparable), but real screens need many: by name, by salary, by joining date, descending, and so on.',
    'You can sort classes you cannot change, for example a class from a library, or String in a non-default way (by length, case-insensitive).',
    'Multi-level sorting ("department, then salary high to low, then name") is easy with thenComparing.',
    'Nulls can be handled cleanly with Comparator.nullsFirst/nullsLast instead of NullPointerException.',
    'Comparators are passed to List.sort, Collections.sort, Arrays.sort, stream.sorted, TreeSet/TreeMap constructors, PriorityQueue, max/min and many more.',
  ],
  realWorld: {
    title: 'Sort buttons on a shopping site',
    text: 'The product list is the same; only the chosen sort changes. "Price: low to high" is Comparator.comparing(Product::price). "Price: high to low" is the same comparator .reversed(). "Rating, then most reviews" is comparing(Product::rating).reversed().thenComparing(Product::reviews, Comparator.reverseOrder()). The Product class itself does not need to know about any of these.',
  },
  internal: [
    'Comparator<T> is a @FunctionalInterface: it has one abstract method, compare(T o1, T o2). (equals is also declared but comes from Object, so it does not count.) That is why a lambda or method reference can be used.',
    'Before Java 8 you wrote an anonymous inner class: new Comparator<Employee>() { public int compare(Employee a, Employee b) { ... } }. A lambda (a, b) -> ... compiles to the same idea with much less code.',
    'Comparator.comparing(keyExtractor) builds a comparator that extracts a Comparable key from each object and compares the keys. comparing(keyExtractor, keyComparator) uses a custom comparator for the key.',
    'comparingInt, comparingLong and comparingDouble take primitive key extractors (ToIntFunction etc.) and avoid boxing the keys.',
    'thenComparing(...) returns a new comparator that is used only when the previous one returns 0 (a tie).',
    'reversed() returns a comparator with the opposite order. It reverses the whole chain built so far, so where you put it matters.',
    'Comparator.nullsFirst(cmp) / nullsLast(cmp) wrap another comparator: null elements are placed first/last, and the wrapped comparator compares the rest.',
    'naturalOrder() uses compareTo; reverseOrder() is the reverse of natural order (Collections.reverseOrder() is the older equivalent).',
    'List.sort, Collections.sort and Arrays.sort for objects use TimSort, which is stable: elements that compare as equal keep their previous relative order. This is why sorting in several passes works, and why ties in the example keep their earlier order.',
    'Comparators should follow the same contract as compareTo (anti-symmetric, transitive). A broken comparator can make TimSort throw IllegalArgumentException: "Comparison method violates its general contract!".',
  ],
  syntax: {
    code: `// 1. anonymous class (pre-Java 8)
Comparator<Employee> byName = new Comparator<Employee>() {
    public int compare(Employee a, Employee b) { return a.name().compareTo(b.name()); }
};

// 2. lambda
Comparator<Employee> bySalary = (a, b) -> Integer.compare(a.salary(), b.salary());

// 3. factory methods (preferred)
Comparator.comparing(Employee::name);
Comparator.comparingInt(Employee::salary).reversed();
Comparator.comparing(Employee::dept).thenComparing(Employee::name);
Comparator.nullsFirst(Comparator.naturalOrder());

list.sort(byName);                       // or Collections.sort(list, byName)
new TreeSet<>(Comparator.comparing(Employee::name));`,
    note: 'Prefer comparing/comparingInt + thenComparing + reversed. They are readable and avoid overflow mistakes.',
  },
  example: {
    title: 'One Employee list, many orderings',
    code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

public class ComparatorDemo {

    record Employee(String name, String dept, int salary) { }

    public static void main(String[] args) {
        List<Employee> staff = new ArrayList<>(List.of(
                new Employee("Ravi", "IT", 52000),
                new Employee("Asha", "HR", 61000),
                new Employee("Kiran", "IT", 61000),
                new Employee("Meena", "HR", 45000)));

        Comparator<Employee> byNameOld = new Comparator<Employee>() {
            @Override
            public int compare(Employee a, Employee b) {
                return a.name().compareTo(b.name());
            }
        };
        staff.sort(byNameOld);
        System.out.println("By name (anonymous): " + names(staff));

        staff.sort((a, b) -> Integer.compare(a.salary(), b.salary()));
        System.out.println("By salary (lambda): " + names(staff));

        staff.sort(Comparator.comparingInt(Employee::salary).reversed());
        System.out.println("Salary high to low: " + names(staff));

        staff.sort(Comparator.comparing(Employee::dept)
                .thenComparing(Employee::salary, Comparator.reverseOrder()));
        System.out.println("Dept, then salary desc: " + names(staff));

        List<String> cities = Arrays.asList("Pune", null, "Chennai", null, "Agra");
        cities.sort(Comparator.nullsFirst(Comparator.naturalOrder()));
        System.out.println("nullsFirst: " + cities);
    }

    static List<String> names(List<Employee> list) {
        List<String> out = new ArrayList<>();
        for (Employee e : list) {
            out.add(e.name());
        }
        return out;
    }
}`,
    output: `By name (anonymous): [Asha, Kiran, Meena, Ravi]
By salary (lambda): [Meena, Ravi, Asha, Kiran]
Salary high to low: [Asha, Kiran, Ravi, Meena]
Dept, then salary desc: [Asha, Meena, Kiran, Ravi]
nullsFirst: [null, null, Agra, Chennai, Pune]`,
    lineByLine: [
      { lines: '1-4', text: 'Imports. Comparator lives in java.util.' },
      { lines: '8', text: 'A record (Java 16+) gives name(), dept() and salary() accessor methods. Employee is NOT Comparable; all ordering comes from outside.' },
      { lines: '11-15', text: 'A mutable ArrayList copy of four employees (List.of alone is immutable and cannot be sorted in place).' },
      { lines: '17-22', text: 'The old style: an anonymous class implementing compare. It compares names using String\'s compareTo.' },
      { lines: '23-24', text: 'List.sort(comparator) sorts in place. Prints names alphabetically.' },
      { lines: '26', text: 'The same idea as a lambda. Integer.compare avoids the subtraction overflow trap.' },
      { lines: '27', text: 'Asha and Kiran both earn 61000. The sort is stable, so they keep their previous (alphabetical) order.' },
      { lines: '29', text: 'comparingInt extracts the int salary with no boxing; reversed() flips the order to high-to-low.' },
      { lines: '30', text: 'Asha and Kiran still tie and keep their previous relative order: Asha, Kiran, Ravi, Meena.' },
      { lines: '32-33', text: 'Multi-level: first by dept (HR before IT), then, only for ties, by salary in reverse order.' },
      { lines: '34', text: 'HR: Asha (61000), Meena (45000); IT: Kiran (61000), Ravi (52000).' },
      { lines: '36', text: 'Arrays.asList allows null elements and supports sort (fixed size, but elements can be rearranged).' },
      { lines: '37', text: 'nullsFirst wraps naturalOrder(): nulls go first, the other strings are compared alphabetically. Plain naturalOrder() would throw NullPointerException.' },
      { lines: '41-47', text: 'Helper that turns the employee list into a list of names for short output.' },
    ],
  },
  execution: [
    'staff starts as Ravi, Asha, Kiran, Meena.',
    'byNameOld: TimSort calls compare(a, b) repeatedly; each call compares names. Result: Asha, Kiran, Meena, Ravi.',
    'Lambda by salary: 45000 < 52000 < 61000 = 61000. Asha and Kiran compare as 0, and stability keeps Asha before Kiran. Result: Meena, Ravi, Asha, Kiran.',
    'comparingInt(salary).reversed(): 61000, 61000, 52000, 45000. The tie keeps the previous order (Asha, Kiran). Result: Asha, Kiran, Ravi, Meena.',
    'comparing(dept): "HR" < "IT". Within HR, thenComparing(salary, reverseOrder()) puts 61000 before 45000; within IT, 61000 before 52000. Result: Asha, Meena, Kiran, Ravi.',
    'nullsFirst: whenever a null is compared, it is treated as smaller than any string; two nulls are equal. Non-null strings use compareTo. Result: null, null, Agra, Chennai, Pune.',
  ],
  diagram: {
    title: 'Comparable vs Comparator, and how a comparator chain decides',
    ascii: `  ┌──────────────────────┬─────────────────────────┬──────────────────────────┐
  │                      │ Comparable<T>           │ Comparator<T>            │
  ├──────────────────────┼─────────────────────────┼──────────────────────────┤
  │ Package              │ java.lang               │ java.util                │
  │ Method               │ int compareTo(T o)      │ int compare(T a, T b)    │
  │ Where is the logic?  │ inside the class        │ outside, separate object │
  │ How many orderings?  │ one (natural order)     │ as many as you like      │
  │ Change the class?    │ yes                     │ no                       │
  │ Used by              │ Collections.sort(list)  │ list.sort(cmp)           │
  │                      │ new TreeSet<>()         │ new TreeSet<>(cmp)       │
  │ Java 8 helpers       │ none                    │ comparing, thenComparing,│
  │                      │                         │ reversed, nullsFirst ... │
  └──────────────────────┴─────────────────────────┴──────────────────────────┘

  comparing(dept).thenComparing(salary, reverseOrder())

   compare(Asha/HR/61000, Kiran/IT/61000)
     dept:  "HR" vs "IT"  → negative → DONE, Asha first

   compare(Asha/HR/61000, Meena/HR/45000)
     dept:  "HR" vs "HR"  → 0 (tie) → next comparator
     salary (reversed): 61000 vs 45000 → negative → Asha first`,
  },
  mistakes: [
    { mistake: 'Writing (a, b) -> a.getSalary() - b.getSalary().', fix: 'Subtraction can overflow for large or negative values. Use Integer.compare or Comparator.comparingInt.' },
    { mistake: 'Comparator.comparing(e -> e.name()).reversed() does not compile ("cannot find symbol").', fix: 'When you chain .reversed(), Java cannot infer the lambda\'s type, so e is treated as Object. Use a method reference Employee::name or write (Employee e) -> e.name().' },
    { mistake: 'Putting reversed() at the end of a chain and expecting only the last key to be reversed.', fix: 'reversed() reverses the whole chain built so far. To reverse just one key, use thenComparing(key, Comparator.reverseOrder()).' },
    { mistake: 'Sorting a list containing null with naturalOrder().', fix: 'It throws NullPointerException. Wrap with Comparator.nullsFirst(...) or nullsLast(...).' },
    { mistake: 'Calling sort on List.of(...) or a stream-returned unmodifiable list.', fix: 'Those lists are immutable and throw UnsupportedOperationException. Copy into new ArrayList<>(...) first, or use stream().sorted(cmp).toList().' },
    { mistake: 'Using a comparator in a TreeSet that returns 0 for different objects (e.g. compare only by salary).', fix: 'TreeSet treats 0 as duplicate and drops the second employee. Add thenComparing on a unique field such as id.' },
  ],
  realTimeUsage: [
    'Spring Data JPA: Sort.by("dept").ascending().and(Sort.by("salary").descending()) is the database version of a comparator chain. It becomes ORDER BY dept ASC, salary DESC, so large tables are sorted in SQL instead of in Java memory.',
    'Spring uses comparators itself: AnnotationAwareOrderComparator sorts beans, filters and interceptors by @Order or the Ordered interface.',
    'Service-layer code often sorts DTOs already in memory: list.stream().sorted(Comparator.comparing(OrderDto::createdAt).reversed()).toList() for "latest first" responses.',
    'PriorityQueue with a comparator drives schedulers and job queues: new PriorityQueue<>(Comparator.comparing(Task::priority).thenComparing(Task::createdAt)).',
    'stream.max(Comparator.comparing(Employee::salary)) finds the highest-paid employee; Collectors.groupingBy combined with maxBy does it per department.',
  ],
  interview: [
    {
      q: 'What is the difference between Comparable and Comparator?',
      a: 'Comparable (java.lang) is implemented by the class itself and defines one natural ordering via compareTo(T o). Comparator (java.util) is a separate object with compare(T a, T b), so you can define any number of orderings without touching the class, including for classes you do not own. Collections.sort(list) and new TreeSet<>() use Comparable; list.sort(cmp) and new TreeSet<>(cmp) use a Comparator. Comparator also has Java 8 helpers like comparing, thenComparing, reversed and nullsFirst.',
      followUps: ['When would you use both together?', 'Is Comparator a functional interface even though it declares equals?'],
    },
    {
      q: 'Sort employees by department ascending, then salary descending, then name.',
      a: 'list.sort(Comparator.comparing(Employee::getDept).thenComparing(Employee::getSalary, Comparator.reverseOrder()).thenComparing(Employee::getName)). Each thenComparing is only used when the earlier keys tie. thenComparingInt(Employee::getSalary) would avoid boxing, but it has no "reverse" parameter; you would have to write thenComparing(Comparator.comparingInt(Employee::getSalary).reversed()). The reverseOrder overload is the clearest.',
      followUps: ['How would you do the same with streams?', 'How would you do it in Spring Data JPA?'],
    },
    {
      q: 'Why does Comparator.comparing(e -> e.getName()).reversed() fail to compile?',
      a: 'Java infers lambda parameter types from the target type. In a chained call, comparing(...) is evaluated first without knowing the final target, so T is inferred as Object and e.getName() does not exist. Fixes: use a method reference (Employee::getName), give the lambda an explicit type ((Employee e) -> e.getName()), or use a type witness Comparator.<Employee, String>comparing(...).',
      followUps: ['Why does it compile without .reversed()?'],
    },
    {
      q: 'Is Java\'s List.sort stable? Why does it matter?',
      a: 'Yes. Object sorting in List.sort, Collections.sort and Arrays.sort(Object[]) uses TimSort, which is guaranteed stable: equal elements keep their relative order. This lets you sort by a secondary key first and the primary key second, and it makes results predictable when keys tie. Arrays.sort for primitives uses dual-pivot quicksort, but stability does not matter for primitives.',
      followUps: ['What is the time complexity of TimSort?', 'What happens if a comparator breaks the contract?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method does a Comparator implement?',
      options: ['compareTo(T o)', 'equals(T a, T b)', 'sort(List<T> list)', 'compare(T a, T b)'], answer: 3,
      explanation: 'Comparator\'s single abstract method is int compare(T o1, T o2).',
      whyWrong: ['compareTo belongs to Comparable.', 'equals takes one Object and comes from Object.', 'Comparator does not sort; it is passed to sort methods.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Why can a lambda be used where a Comparator is expected?',
      options: ['Comparator is an abstract class', 'Comparator is a functional interface with one abstract method', 'Lambdas can implement any interface', 'Comparator extends Runnable'], answer: 1,
      explanation: 'Comparator is annotated @FunctionalInterface; compare is its only abstract method, so a lambda can provide it.',
      whyWrong: ['It is an interface, not an abstract class.', '', 'Lambdas only work for interfaces with exactly one abstract method.', 'It has no relation to Runnable.'],
    },
    {
      difficulty: 'BASIC', question: 'What does reversed() on a Comparator do?',
      options: ['Returns a comparator with the opposite ordering', 'Reverses the list in place', 'Sorts in natural order', 'Removes duplicates'], answer: 0,
      explanation: 'reversed() returns a new Comparator that imposes the reverse of the original ordering.',
      whyWrong: ['', 'It does not touch any list; Collections.reverse does that.', 'It is the opposite of the given order, not natural order.', 'Comparators never remove elements.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> w = new ArrayList<>(List.of("ccc", "a", "bb"));
w.sort(Comparator.comparingInt(String::length));
System.out.println(w);`,
      options: ['[ccc, a, bb]', '[ccc, bb, a]', '[a, bb, ccc]', '[a, ccc, bb]'], answer: 2,
      explanation: 'comparingInt(String::length) sorts by length ascending: 1, 2, 3.',
      whyWrong: ['That is the original order; the list was sorted.', 'That is descending length.', '', 'That is not ordered by length.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> w = new ArrayList<>(
        List.of("pear", "fig", "kiwi", "apple", "date"));
w.sort(Comparator.comparing(String::length)
        .thenComparing(Comparator.naturalOrder()));
System.out.println(w);`,
      options: ['[fig, date, kiwi, pear, apple]', '[fig, pear, kiwi, date, apple]', '[apple, date, fig, kiwi, pear]', '[apple, pear, kiwi, date, fig]'], answer: 0,
      explanation: 'First by length (3, 4, 4, 4, 5); the three 4-letter words tie and are ordered alphabetically: date, kiwi, pear.',
      whyWrong: ['', 'The 4-letter ties must be alphabetical, not in original order.', 'That is plain alphabetical order, ignoring length.', 'That is descending length.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `List<String> w = new ArrayList<>(Arrays.asList("b", null, "a"));
w.sort(Comparator.naturalOrder());`,
      options: ['[null, a, b]', '[a, b, null]', 'Compilation error', 'NullPointerException'], answer: 3,
      explanation: 'naturalOrder() calls compareTo, which fails on null. Use Comparator.nullsFirst(...) or nullsLast(...).',
      whyWrong: ['That would need nullsFirst.', 'That would need nullsLast.', 'It compiles; the failure is at runtime.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens? (record Emp(String name) {})',
      code: `List<Emp> list = new ArrayList<>();
list.sort(Comparator.comparing(e -> e.name()).reversed());`,
      options: ['Sorts by name descending', 'Compilation error: cannot find symbol name()', 'ClassCastException at runtime', 'Sorts by name ascending'], answer: 1,
      explanation: 'With .reversed() chained, the lambda\'s parameter type is inferred as Object, so e.name() does not compile. Emp::name or (Emp e) -> e.name() fixes it.',
      whyWrong: ['It would, if it compiled.', '', 'The problem is found at compile time.', 'reversed() would make it descending, and anyway it does not compile.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<String> w = new ArrayList<>(List.of("bob", "al", "cat", "jo"));
w.sort(Comparator.comparingInt(String::length));
System.out.println(w);`,
      options: ['[al, jo, cat, bob]', '[jo, al, bob, cat]', '[al, jo, bob, cat]', 'The order of ties is unpredictable'], answer: 2,
      explanation: 'List.sort is stable. Among 2-letter words "al" came before "jo"; among 3-letter words "bob" came before "cat". That order is kept.',
      whyWrong: ['bob was before cat originally, and the stable sort keeps that.', 'al was before jo originally.', '', 'Stability is guaranteed for object sorting, so ties are predictable.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Boot API must return a page of 20 employees from a 2-million-row table, sorted by salary descending. What is best?',
      options: ['Use Spring Data Pageable with Sort.by("salary").descending() so the database sorts', 'findAll(), then list.sort(Comparator.comparing(Employee::getSalary).reversed())', 'Load all rows into a TreeSet', 'Sort in the browser with JavaScript'], answer: 0,
      explanation: 'The database can use an index and returns only 20 rows (ORDER BY salary DESC LIMIT 20). Comparators are for data that is already in memory.',
      whyWrong: ['', 'Loading 2 million rows to sort in memory wastes memory and time.', 'Same problem, plus a TreeSet drops employees with equal salaries.', 'The server would still send all rows.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is a correct difference between Comparable and Comparator?',
      options: ['Comparable is in java.util, Comparator in java.lang', 'Comparable gives one natural order inside the class; Comparator gives any number of external orders', 'Only Comparator can be used by TreeMap', 'Comparator cannot be written as a lambda'], answer: 1,
      explanation: 'Comparable is implemented by the class (one natural ordering); Comparators are separate objects, so you can have many.',
      whyWrong: ['It is the other way round.', '', 'TreeMap uses Comparable when no Comparator is given.', 'Comparator is a functional interface, so lambdas work.'],
    },
  ],
  keyDefinitions: [
    { term: 'Comparator<T>', meaning: 'java.util functional interface with int compare(T a, T b); an ordering defined outside the class.' },
    { term: 'Comparator.comparing', meaning: 'Builds a comparator from a key-extractor function, e.g. comparing(Employee::name).' },
    { term: 'thenComparing', meaning: 'Adds a tie-breaker used only when the previous comparison returns 0.' },
    { term: 'reversed()', meaning: 'Returns a comparator with the opposite order of the whole chain so far.' },
    { term: 'nullsFirst / nullsLast', meaning: 'Wraps a comparator so null elements go first or last instead of throwing NullPointerException.' },
    { term: 'Stable sort', meaning: 'A sort that keeps the original relative order of elements that compare as equal.' },
  ],
  importantNotes: [
    'Comparator = external, many orderings. Comparable = internal, one natural ordering.',
    'Prefer comparing/comparingInt/thenComparing over hand-written subtraction.',
    'reversed() reverses the whole chain; use thenComparing(key, reverseOrder()) to reverse one key.',
    'Chaining .reversed() after a lambda can break type inference; use a method reference.',
    'Object sorts are stable (TimSort) and O(n log n).',
    'In a TreeSet/TreeMap, compare == 0 means duplicate.',
  ],
  quickRevision: [
    'anonymous class → lambda → Comparator.comparing(...).',
    'comparing(A).thenComparing(B).reversed() / nullsFirst(naturalOrder()).',
    'list.sort(cmp), Collections.sort(list, cmp), stream.sorted(cmp), new TreeSet<>(cmp), new PriorityQueue<>(cmp).',
    'Large data from a DB? Sort in SQL (Spring Data Sort), not with a Comparator.',
  ],
}
