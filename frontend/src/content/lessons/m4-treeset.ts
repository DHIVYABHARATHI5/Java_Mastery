import type { Lesson } from '../types'

export const treeSet: Lesson = {
  slug: 'm4-treeset',
  javaVersion: 'Java 6+ (NavigableSet), Java 21 (SequencedSet)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a teacher lining up children by height for a class photo. Every time a new child comes, the teacher does not put them at the end. She walks along the line and puts the child exactly where they fit: shorter ones on the left, taller ones on the right. If two children are exactly the same height, the teacher says only one can stand in that spot. A TreeSet is that photo line: it always keeps things sorted, and it never keeps two things that "compare as the same".',
  simplerExplanation:
    'A TreeSet is a Set that sorts itself. Add 70, 40, 90 and it holds 40, 70, 90. Another example: a dictionary. New words are not written at the back; each one goes in its alphabetical place, so you can quickly find "the word just before" or "the word just after" any word. TreeSet can do the same with methods like floor(), ceiling(), lower() and higher().',
  definition:
    'java.util.TreeSet<E> is a NavigableSet (and therefore SortedSet) implementation backed by a TreeMap, which is a red-black tree. Elements are kept sorted by their natural ordering (Comparable) or by a Comparator given at construction. add, remove and contains take O(log n) time. Duplicates are decided by compareTo()/compare() returning 0, not by equals(). With natural ordering, null is not allowed.',
  why: [
    'Elements are always sorted; no need to call Collections.sort() after every insert.',
    'Range and nearest-value queries: first(), last(), floor(), ceiling(), lower(), higher(), headSet(), tailSet(), subSet().',
    'Predictable O(log n) for add/remove/contains, even in the worst case, because a red-black tree stays balanced.',
    'Custom sort rules with a Comparator, for example by salary, by length or in reverse order.',
    'Easy descending view with descendingSet(), and since Java 21, getFirst()/getLast()/reversed().',
  ],
  realWorld: {
    title: 'Available appointment slots',
    text: 'A clinic stores free time slots in a TreeSet<LocalTime>. When a patient asks for 10:20, the app calls slots.ceiling(LocalTime.of(10, 20)) to get the nearest free slot at or after 10:20, and slots.floor(...) for the nearest one before. headSet(LocalTime.NOON) gives all morning slots. All of this comes free with TreeSet, in O(log n) for each lookup.',
  },
  internal: [
    'A TreeSet wraps a NavigableMap, by default a TreeMap<E, Object>. Each element is a key, and the value is a shared dummy object PRESENT (the same idea as HashSet).',
    'TreeMap is a red-black tree: a self-balancing binary search tree. Smaller keys go to the left, bigger keys to the right, and recolouring/rotations keep the height about log₂(n), so search, insert and delete are O(log n) in the worst case.',
    'add(e) walks from the root comparing e with each node using compareTo() (natural order) or comparator.compare(). If a comparison returns 0, the element is treated as already present and add returns false.',
    'Because duplicates are decided by compare returning 0, a Comparator that is "inconsistent with equals" (for example comparing only by length) will drop elements that equals() would consider different.',
    'With natural ordering, adding null throws NullPointerException (compareTo cannot be called on null). A Comparator that handles nulls, such as Comparator.nullsFirst(...), can allow it.',
    'If elements are not Comparable and no Comparator is given, the first add() already throws ClassCastException (TreeMap compares the key with itself to type-check it).',
    'headSet, tailSet, subSet and descendingSet return live views backed by the same tree: changes show up in both. Adding an element outside a view\'s range through the view throws IllegalArgumentException.',
    'Java 21: SortedSet extends SequencedSet, so TreeSet has getFirst(), getLast(), removeFirst(), removeLast() and reversed(). addFirst()/addLast() throw UnsupportedOperationException, because the position is decided by sorting.',
  ],
  syntax: {
    code: `TreeSet<Integer> t = new TreeSet<>();                       // natural order
TreeSet<String>  r = new TreeSet<>(Comparator.reverseOrder()); // custom order
TreeSet<Emp>     e = new TreeSet<>(Comparator.comparing(Emp::salary)
                                     .thenComparing(Emp::id));

t.first(); t.last();              // smallest / largest
t.floor(x);   t.ceiling(x);       // <= x  /  >= x   (or null)
t.lower(x);   t.higher(x);        // <  x  /  >  x   (or null)
t.headSet(x);                     // elements <  x
t.tailSet(x);                     // elements >= x
t.subSet(a, b);                   // a <= e < b
t.headSet(x, true);               // <= x (inclusive version)
t.descendingSet();                // reverse-order view
t.pollFirst(); t.pollLast();      // remove and return smallest / largest`,
    note: 'Default ranges: from-element inclusive, to-element exclusive. Use the boolean overloads to change that.',
  },
  example: {
    title: 'Sorted set, navigation methods and a Comparator',
    code: `import java.util.*;

public class TreeSetDemo {
    public static void main(String[] args) {
        TreeSet<Integer> scores = new TreeSet<>(List.of(70, 40, 90, 55, 85, 40));
        System.out.println(scores);
        System.out.println("first=" + scores.first() + " last=" + scores.last());
        System.out.println("floor(60)=" + scores.floor(60) + " ceiling(60)=" + scores.ceiling(60));
        System.out.println("lower(70)=" + scores.lower(70) + " higher(70)=" + scores.higher(70));
        System.out.println("headSet(70)=" + scores.headSet(70));
        System.out.println("tailSet(70)=" + scores.tailSet(70));
        System.out.println("subSet(50, 90)=" + scores.subSet(50, 90));
        System.out.println("descending=" + scores.descendingSet());

        TreeSet<String> names = new TreeSet<>(Comparator.comparing(String::length));
        names.add("Ravi");
        names.add("Anu");
        names.add("John");
        System.out.println(names);

        try {
            scores.add(null);
        } catch (NullPointerException e) {
            System.out.println("TreeSet rejects null");
        }
    }
}`,
    output: `[40, 55, 70, 85, 90]
first=40 last=90
floor(60)=55 ceiling(60)=70
lower(70)=55 higher(70)=85
headSet(70)=[40, 55]
tailSet(70)=[70, 85, 90]
subSet(50, 90)=[55, 70, 85]
descending=[90, 85, 70, 55, 40]
[Anu, Ravi]
TreeSet rejects null`,
    lineByLine: [
      { lines: '5', text: 'Builds a TreeSet from a list. The duplicate 40 is dropped and the rest are sorted using Integer\'s natural order.' },
      { lines: '6', text: 'Prints [40, 55, 70, 85, 90], always sorted.' },
      { lines: '7', text: 'first() is the smallest element, last() the largest.' },
      { lines: '8', text: 'floor(60) = greatest element ≤ 60 → 55. ceiling(60) = smallest element ≥ 60 → 70.' },
      { lines: '9', text: 'lower(70) = greatest element strictly < 70 → 55. higher(70) = smallest element strictly > 70 → 85.' },
      { lines: '10', text: 'headSet(70): everything strictly less than 70.' },
      { lines: '11', text: 'tailSet(70): everything greater than or equal to 70.' },
      { lines: '12', text: 'subSet(50, 90): from 50 inclusive to 90 exclusive, so 90 is not included.' },
      { lines: '13', text: 'descendingSet() is a reverse-order view of the same tree.' },
      { lines: '15', text: 'A TreeSet whose Comparator compares Strings only by length.' },
      { lines: '16-17', text: '"Ravi" (4) and "Anu" (3) have different lengths, so both are stored, sorted by length.' },
      { lines: '18', text: '"John" also has length 4. compare("John", "Ravi") returns 0, so TreeSet treats it as a duplicate and rejects it, even though "John".equals("Ravi") is false.' },
      { lines: '19', text: 'Prints [Anu, Ravi].' },
      { lines: '21-25', text: 'Adding null to a naturally ordered TreeSet throws NullPointerException, which we catch.' },
    ],
  },
  execution: [
    'new TreeSet<>(list) inserts 70, 40, 90, 55, 85, 40 one by one into a red-black tree; the second 40 compares as 0 and is rejected.',
    'Printing does an in-order traversal (left → node → right): [40, 55, 70, 85, 90].',
    'first()/last() walk to the leftmost/rightmost node: 40 and 90.',
    'floor(60) walks the tree remembering the best value ≤ 60 → 55; ceiling(60) the best value ≥ 60 → 70.',
    'lower(70) → 55 and higher(70) → 85 (strict versions).',
    'headSet(70) → [40, 55]; tailSet(70) → [70, 85, 90]; subSet(50, 90) → [55, 70, 85]. These are live views.',
    'descendingSet() iterates the same tree from right to left: [90, 85, 70, 55, 40].',
    'names: "Ravi" stored; "Anu" shorter → goes left; "John" compares equal by length to "Ravi" → rejected → [Anu, Ravi].',
    'scores.add(null) → Integer.compareTo cannot handle null → NullPointerException → caught → message printed.',
  ],
  diagram: {
    title: 'TreeSet = red-black tree (inside a TreeMap)',
    ascii: `            TreeSet [40, 55, 70, 85, 90]   (one valid red-black shape)

                       ┌────┐
                       │ 55 │ (black)
                       └────┘
                     ╱        ╲
               ┌────┐          ┌────┐
               │ 40 │ (black)  │ 85 │ (black)
               └────┘          └────┘
                              ╱      ╲
                        ┌────┐        ┌────┐
                        │ 70 │ (red)  │ 90 │ (red)
                        └────┘        └────┘

  left < node < right      height ≈ log₂ n  →  add/remove/contains O(log n)
  in-order walk (L → N → R) gives the sorted order

  number line:  40 ── 55 ── [60] ── 70 ── 85 ── 90
                       ▲             ▲
                  floor(60)     ceiling(60)

  headSet(70) = [40, 55]   tailSet(70) = [70, 85, 90]   subSet(50,90) = [55, 70, 85]`,
  },
  mistakes: [
    { mistake: 'Adding objects that are not Comparable without giving a Comparator.', fix: 'The first add throws ClassCastException. Implement Comparable or pass a Comparator to the constructor.' },
    { mistake: 'Using a Comparator that compares only one field (e.g. salary).', fix: 'Two different employees with the same salary compare as 0 and one is silently dropped. Add a tie-breaker: comparing(Emp::salary).thenComparing(Emp::id).' },
    { mistake: 'Adding null to a TreeSet with natural ordering.', fix: 'It throws NullPointerException. Filter out nulls, or use a Comparator like Comparator.nullsFirst(Comparator.naturalOrder()).' },
    { mistake: 'Thinking headSet(x) includes x.', fix: 'headSet(x) is exclusive. Use headSet(x, true) to include x. tailSet(x) is inclusive by default.' },
    { mistake: 'Choosing TreeSet just to remove duplicates.', fix: 'If you do not need sorting, HashSet (O(1) average) or LinkedHashSet (keeps order) are faster.' },
    { mistake: 'Calling addFirst()/addLast() on a TreeSet in Java 21.', fix: 'They throw UnsupportedOperationException, because sorting decides the position. Use add().' },
  ],
  realTimeUsage: [
    'Leaderboards and ranking: a TreeSet with a Comparator on score (with an id tie-breaker) gives the top or bottom N quickly with descendingSet() or pollFirst().',
    'Scheduling: TreeSet<LocalDateTime> or a TreeMap of time slots to find the next free slot with ceiling().',
    'Spring Security\'s User class keeps granted authorities in a TreeSet with a comparator (sorted by authority name), so roles are unique and in a stable order.',
    'Report generation in Spring Boot services: collecting distinct values (cities, departments) into a TreeSet so they appear alphabetically in a CSV or dropdown without a separate sort.',
    'Price bands or rate tables: floor() finds the applicable tax slab or discount tier for an amount.',
  ],
  interview: [
    {
      q: 'How does TreeSet store elements internally?',
      a: 'TreeSet is backed by a TreeMap, which is a red-black tree. Each element is a key in the map with a dummy value. The tree is a self-balancing binary search tree, so add, remove and contains are O(log n) in the worst case, and an in-order traversal returns the elements in sorted order.',
      followUps: ['What are the properties of a red-black tree?', 'Why is TreeSet slower than HashSet?'],
    },
    {
      q: 'How does TreeSet decide whether an element is a duplicate?',
      a: 'It uses compareTo() (natural ordering) or the Comparator\'s compare(). If the result is 0, the element is considered already present and add() returns false. equals() is not used. That is why the ordering should be "consistent with equals"; otherwise the TreeSet can behave differently from the general Set contract.',
      followUps: ['Give an example where TreeSet and HashSet give different sizes for the same data.', 'What does "consistent with equals" mean?'],
    },
    {
      q: 'Can TreeSet contain null?',
      a: 'Not with natural ordering: add(null) throws NullPointerException because compareTo would be called on null. With a Comparator that explicitly handles null, for example Comparator.nullsFirst(Comparator.naturalOrder()), a single null is allowed.',
      followUps: ['What happens when you add a non-Comparable object?'],
    },
    {
      q: 'Explain floor, ceiling, lower and higher.',
      a: 'floor(x) returns the greatest element ≤ x, ceiling(x) the smallest element ≥ x, lower(x) the greatest element strictly < x, higher(x) the smallest element strictly > x. Each returns null if no such element exists, and each runs in O(log n).',
      followUps: ['What is the difference between headSet(x) and headSet(x, true)?', 'Are subSet views copies?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In what order does a TreeSet<Integer> created with new TreeSet<>() return its elements?',
      options: ['Ascending (natural) order', 'Insertion order', 'Descending order', 'No guaranteed order'], answer: 0,
      explanation: 'Integer\'s natural ordering is ascending, and TreeSet keeps elements sorted by it.',
      whyWrong: ['', 'That is LinkedHashSet.', 'Only with Comparator.reverseOrder() or descendingSet().', 'That is HashSet.'],
    },
    {
      difficulty: 'BASIC', question: 'Which data structure is behind TreeSet?',
      options: ['Hash table', 'Doubly-linked list', 'Red-black tree (via TreeMap)', 'Dynamic array'], answer: 2,
      explanation: 'TreeSet is backed by a TreeMap, which is a red-black tree.',
      whyWrong: ['That is HashSet.', 'That is part of LinkedHashSet / LinkedList.', '', 'That is ArrayList.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens when you call add(null) on a TreeSet<String> with natural ordering?',
      options: ['null is stored at the start', 'NullPointerException', 'add returns false', 'null is stored at the end'], answer: 1,
      explanation: 'Natural ordering calls compareTo, which cannot work with null, so a NullPointerException is thrown.',
      whyWrong: ['Only a null-friendly Comparator would allow that.', '', 'It throws instead of returning false.', 'Only a null-friendly Comparator would allow that.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30));
System.out.println(t.ceiling(25) + " " + t.floor(5));`,
      options: ['20 10', '30 10', '20 null', '30 null'], answer: 3,
      explanation: 'ceiling(25) is the smallest element ≥ 25 → 30. floor(5) is the greatest element ≤ 5 → none → null.',
      whyWrong: ['20 is less than 25, and 10 is greater than 5.', '10 is greater than 5, so it cannot be floor(5).', '20 is less than 25, so it cannot be ceiling(25).', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30));
System.out.println(t.headSet(20) + " " + t.tailSet(20));`,
      options: ['[10, 20] [20, 30]', '[10] [20, 30]', '[10] [30]', '[10, 20] [30]'], answer: 1,
      explanation: 'headSet(x) is exclusive of x; tailSet(x) is inclusive of x.',
      whyWrong: ['headSet(20) does not include 20.', '', 'tailSet(20) includes 20.', 'The inclusivity is the other way around.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the time complexity of add() and contains() in a TreeSet?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 2,
      explanation: 'A balanced red-black tree has height O(log n), and each operation walks one path from the root.',
      whyWrong: ['That is HashSet\'s average.', 'The tree is balanced, so it never degrades to a list.', '', 'That is the cost of sorting all elements.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `class Box { int w; Box(int w) { this.w = w; } }
TreeSet<Box> b = new TreeSet<>();
b.add(new Box(1));`,
      options: ['ClassCastException at runtime', 'Compilation error', 'Box is stored; the problem appears only on the second add', 'NullPointerException'], answer: 0,
      explanation: 'Box is not Comparable and no Comparator was given. TreeMap compares even the first key with itself, so the cast to Comparable fails on the first add.',
      whyWrong: ['', 'Generics do not require E to be Comparable, so it compiles.', 'The check happens on the very first add.', 'Nothing is null here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `TreeSet<String> names = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
names.add("Java");
names.add("JAVA");
System.out.println(names + " " + names.contains("jAvA"));`,
      options: ['[JAVA, Java] false', '[Java, JAVA] true', '[JAVA] true', '[Java] true'], answer: 3,
      explanation: 'The comparator says "JAVA" equals "Java" (returns 0), so the second add is rejected. contains also uses the comparator, so "jAvA" is found.',
      whyWrong: ['Only one element is kept, and contains uses the comparator.', 'Only one element is kept.', 'The original "Java" is kept; add does not replace it.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A TreeSet<Employee> uses Comparator.comparing(Employee::salary). Two different employees earn the same salary. What happens?',
      options: ['Both are stored, sorted by name', 'A ClassCastException is thrown', 'Only the first one is stored; the second add returns false', 'The second replaces the first'], answer: 2,
      explanation: 'compare returns 0, so TreeSet treats the second employee as a duplicate. Add a tie-breaker with thenComparing(Employee::id).',
      whyWrong: ['The comparator never looks at name.', 'A Comparator was given, so no cast is needed.', '', 'add never replaces an existing element in a Set.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which TreeSet method returns the greatest element strictly less than x?',
      options: ['floor(x)', 'lower(x)', 'ceiling(x)', 'headSet(x).first()'], answer: 1,
      explanation: 'lower(x) is the strict "less than" version; floor(x) also accepts x itself.',
      whyWrong: ['floor returns x itself if x is present (≤, not <).', '', 'ceiling returns the smallest element ≥ x.', 'first() of the head set is the smallest element, not the greatest below x.'],
    },
  ],
  keyDefinitions: [
    { term: 'TreeSet', meaning: 'Sorted NavigableSet backed by a TreeMap (red-black tree); O(log n) operations.' },
    { term: 'Natural ordering', meaning: 'The order defined by the element\'s compareTo() (Comparable).' },
    { term: 'Comparator', meaning: 'An external object that defines a custom order with compare(a, b).' },
    { term: 'Red-black tree', meaning: 'Self-balancing binary search tree that keeps height O(log n) using node colours and rotations.' },
    { term: 'NavigableSet', meaning: 'SortedSet with nearest-match methods: floor, ceiling, lower, higher, pollFirst, pollLast, descendingSet.' },
    { term: 'Consistent with equals', meaning: 'compare(a, b) == 0 exactly when a.equals(b); needed for TreeSet to behave like a normal Set.' },
  ],
  importantNotes: [
    'Duplicates are decided by compareTo/compare returning 0, not by equals().',
    'No null with natural ordering (NullPointerException).',
    'Non-Comparable elements without a Comparator → ClassCastException on the first add.',
    'headSet exclusive, tailSet inclusive, subSet(from inclusive, to exclusive) by default.',
    'Subsets and descendingSet are live views of the same tree.',
    'O(log n) worst case for add/remove/contains; not thread-safe (ConcurrentSkipListSet is the concurrent sorted set).',
  ],
  quickRevision: [
    'TreeSet = sorted Set = TreeMap keys = red-black tree.',
    'first/last, floor (≤), ceiling (≥), lower (<), higher (>).',
    'Comparator must include a tie-breaker, or "equal" items get dropped.',
    'HashSet O(1) avg, TreeSet O(log n): pick TreeSet only when you need order or range queries.',
    'Java 21: getFirst/getLast/reversed work; addFirst/addLast throw UnsupportedOperationException.',
  ],
}
