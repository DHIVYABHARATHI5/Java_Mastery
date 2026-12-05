import type { Lesson } from '../types'

export const treeMap: Lesson = {
  slug: 'm4-treemap',
  javaVersion: '21',
  readMinutes: 22,
  kidExplanation:
    'Think of a dictionary book. Every word is kept in A-to-Z order, so you can quickly jump to the right page, see which word comes just before or just after, or read all the words from "cat" to "dog". A TreeMap is a dictionary for your program: it stores key-value pairs and always keeps the keys sorted.',
  simplerExplanation:
    'Imagine a class lining up by height for a photo. Whenever a new child arrives, the teacher puts them in the right spot in the line, so the line is always shortest to tallest. You can instantly say who is shortest (first), who is tallest (last), or who is just shorter than 140 cm. Another example: a cricket scoreboard that always shows players from lowest to highest score. TreeMap keeps its keys in that kind of always-sorted line.',
  definition:
    'TreeMap is a class in java.util that implements NavigableMap (and SortedMap). It stores entries sorted by key, using either the keys\' natural ordering (Comparable) or a Comparator given to the constructor. Internally it is a red-black tree, so get, put, remove and containsKey take O(log n) time.',
  why: [
    'HashMap and LinkedHashMap do not sort keys. When you need keys in sorted order, TreeMap does it automatically on every insert.',
    'It answers "nearest key" questions directly: floorKey (largest key ≤ x), ceilingKey (smallest key ≥ x), lowerKey, higherKey.',
    'Range queries are built in: headMap, tailMap and subMap return live views of a key range.',
    'firstKey/lastKey give the minimum and maximum keys, and descendingMap gives the reverse order without re-sorting.',
    'Guaranteed O(log n) for basic operations, even in the worst case, because the red-black tree stays balanced.',
  ],
  realWorld: {
    title: 'Tax slabs and price lookups',
    text: 'An income-tax calculator stores slabs as income → rate: 0 → 0%, 300000 → 5%, 700000 → 10%, 1000000 → 15%. For an income of 850000 you need "the largest slab start that is ≤ 850000". With a TreeMap that is one call: slabs.floorEntry(850000) returns 700000 → 10%. The same idea finds the price that was valid on a given date, or the shipping charge for a given weight.',
  },
  internal: [
    'TreeMap stores every entry as a node with key, value, left child, right child, parent and a color (red or black).',
    'It is a binary search tree: for every node, keys in the left subtree are smaller and keys in the right subtree are larger.',
    'Red-black rules (no red node has a red child; every path from a node to its leaves has the same number of black nodes) keep the tree height at most about 2·log2(n + 1). That is why operations are O(log n) in the worst case.',
    'put(k, v): starting from the root, compare k with each node using compareTo or compare, go left or right, and insert a new red node at a leaf position. Then recolor and rotate to restore the red-black rules.',
    'Equality is decided by the comparison result (0 means "same key"), not by equals() or hashCode(). TreeMap never calls hashCode().',
    'With natural ordering, a null key throws NullPointerException because null.compareTo(...) is impossible. A Comparator that handles null (for example Comparator.nullsFirst) can allow it. Null values are always allowed.',
    'firstKey() follows left pointers to the smallest node, lastKey() follows right pointers to the largest. Iteration is an in-order traversal, giving keys in ascending order in O(n) total.',
    'headMap, tailMap, subMap and descendingMap return views backed by the same tree: changes in the view appear in the map and the other way round.',
    'TreeMap is not synchronized. ConcurrentSkipListMap is the sorted, thread-safe alternative.',
  ],
  syntax: {
    code: `// natural ordering of keys (keys must implement Comparable)
TreeMap<Integer, String> map = new TreeMap<>();

// custom ordering with a Comparator
TreeMap<String, Integer> byLen = new TreeMap<>(Comparator.comparing(String::length));

// NavigableMap methods
map.firstKey();   map.lastKey();          // min / max key
map.floorKey(x);  map.ceilingKey(x);      // ≤ x  /  ≥ x  (null if none)
map.lowerKey(x);  map.higherKey(x);       // < x  /  > x
map.headMap(to);                          // keys <  to
map.tailMap(from);                        // keys >= from
map.subMap(from, to);                     // from <= key < to
map.descendingMap();                      // reverse-order view`,
    note: 'headMap(to) excludes "to"; tailMap(from) and subMap(from, to) include "from" and exclude "to". Overloads with boolean flags let you choose inclusive/exclusive.',
  },
  example: {
    title: 'Student marks: sorted keys, nearest-key lookups and ranges',
    code: `import java.util.Comparator;
import java.util.Map;
import java.util.TreeMap;

public class TreeMapDemo {
    public static void main(String[] args) {
        TreeMap<Integer, String> marks = new TreeMap<>();
        marks.put(72, "Ravi");
        marks.put(95, "Asha");
        marks.put(58, "Kiran");
        marks.put(88, "Meena");
        marks.put(64, "John");
        System.out.println("Sorted: " + marks);

        System.out.println("firstKey: " + marks.firstKey());
        System.out.println("lastKey: " + marks.lastKey());
        System.out.println("floorKey(80): " + marks.floorKey(80));
        System.out.println("ceilingKey(80): " + marks.ceilingKey(80));
        System.out.println("headMap(70): " + marks.headMap(70));
        System.out.println("tailMap(88): " + marks.tailMap(88));
        System.out.println("subMap(60, 90): " + marks.subMap(60, 90));
        System.out.println("descendingMap: " + marks.descendingMap());

        TreeMap<String, Integer> byLength =
                new TreeMap<>(Comparator.comparing(String::length)
                                        .thenComparing(Comparator.naturalOrder()));
        byLength.put("banana", 3);
        byLength.put("fig", 7);
        byLength.put("apple", 5);
        byLength.put("kiwi", 2);
        System.out.println("By length: " + byLength);

        Map.Entry<Integer, String> top = marks.lastEntry();
        System.out.println("Topper: " + top.getValue() + " (" + top.getKey() + ")");
    }
}`,
    output: `Sorted: {58=Kiran, 64=John, 72=Ravi, 88=Meena, 95=Asha}
firstKey: 58
lastKey: 95
floorKey(80): 72
ceilingKey(80): 88
headMap(70): {58=Kiran, 64=John}
tailMap(88): {88=Meena, 95=Asha}
subMap(60, 90): {64=John, 72=Ravi, 88=Meena}
descendingMap: {95=Asha, 88=Meena, 72=Ravi, 64=John, 58=Kiran}
By length: {fig=7, kiwi=2, apple=5, banana=3}
Topper: Asha (95)`,
    lineByLine: [
      { lines: '1-3', text: 'Imports Comparator (custom order), Map (for Map.Entry) and TreeMap.' },
      { lines: '7', text: 'A TreeMap with Integer keys. Integer implements Comparable, so natural (ascending) order is used.' },
      { lines: '8-12', text: 'Keys are inserted in random order. Each put walks down the tree in O(log n) and rebalances if needed.' },
      { lines: '13', text: 'toString() does an in-order traversal, so keys print in ascending order.' },
      { lines: '15-16', text: 'firstKey() is the smallest key (58), lastKey() the largest (95).' },
      { lines: '17', text: 'floorKey(80): largest key ≤ 80. 80 is not present, so the answer is 72.' },
      { lines: '18', text: 'ceilingKey(80): smallest key ≥ 80, which is 88.' },
      { lines: '19', text: 'headMap(70): all keys strictly less than 70 → 58 and 64.' },
      { lines: '20', text: 'tailMap(88): all keys ≥ 88 → 88 and 95 (from-key is inclusive).' },
      { lines: '21', text: 'subMap(60, 90): 60 ≤ key < 90 → 64, 72, 88.' },
      { lines: '22', text: 'descendingMap() is a reverse-order view of the same tree. Nothing is copied or re-sorted.' },
      { lines: '24-26', text: 'A TreeMap with a Comparator: shorter strings first; for equal length, alphabetical. Without thenComparing, two keys of the same length would count as the SAME key.' },
      { lines: '27-31', text: 'Keys are ordered fig(3), kiwi(4), apple(5), banana(6).' },
      { lines: '33-34', text: 'lastEntry() returns the entry with the highest key: a one-line leaderboard topper.' },
    ],
  },
  execution: [
    'put(72) makes 72 the black root. put(95) goes right of 72. put(58) goes left of 72.',
    'put(88): 88 > 72 → right subtree; 88 < 95 → left child of 95. Recoloring keeps the red-black rules.',
    'put(64): 64 < 72 → left subtree; 64 > 58 → right child of 58. The tree stays balanced (height 3).',
    'Printing walks left → node → right, so keys appear as 58, 64, 72, 88, 95.',
    'floorKey(80): at 72, 80 > 72, remember 72 and go right; at 95 go left; at 88, 80 < 88, go left; null → answer 72.',
    'ceilingKey(80) follows the same path but remembers nodes where 80 < key: answer 88.',
    'headMap, tailMap and subMap create lightweight views with bounds; printing them iterates only the keys inside the bounds.',
    'byLength compares by length first, then alphabetically, so each different string is a different key.',
    'lastEntry() follows right pointers from the root to 95 and returns 95=Asha.',
  ],
  diagram: {
    title: 'Red-black tree inside the marks TreeMap',
    ascii: `                     ┌──────────┐
                     │ 72 Ravi  │  (B)  root
                     └────┬─────┘
              ┌───────────┴───────────┐
        ┌─────┴─────┐           ┌─────┴─────┐
        │ 58 Kiran  │ (B)       │ 95 Asha   │ (B)
        └─────┬─────┘           └─────┬─────┘
              └──┐                 ┌──┘
           ┌─────┴─────┐     ┌─────┴─────┐
           │ 64 John   │(R)  │ 88 Meena  │(R)
           └───────────┘     └───────────┘

  left < node < right      height ≤ ~2·log2(n+1)  →  O(log n)
  in-order walk: 58 → 64 → 72 → 88 → 95   (sorted iteration)

  floorKey(80)   = 72      ceilingKey(80) = 88
  headMap(70)    = {58, 64}        tailMap(88) = {88, 95}
  subMap(60, 90) = {64, 72, 88}    (from inclusive, to exclusive)`,
  },
  mistakes: [
    { mistake: 'Putting a null key into a TreeMap that uses natural ordering.', fix: 'It throws NullPointerException. Avoid null keys, or pass a Comparator such as Comparator.nullsFirst(Comparator.naturalOrder()).' },
    { mistake: 'Using a key class that does not implement Comparable and passing no Comparator.', fix: 'The first put fails with ClassCastException at runtime. Implement Comparable in the key class or pass a Comparator.' },
    { mistake: 'Writing a Comparator that returns 0 for keys you consider different (e.g. compare only by length).', fix: 'TreeMap treats compare(...) == 0 as the same key and overwrites the value. Add thenComparing(...) to break ties.' },
    { mistake: 'Expecting headMap(to) to include "to".', fix: 'headMap(to) is exclusive. Use headMap(to, true) for an inclusive bound.' },
    { mistake: 'Using TreeMap when you never need sorted order.', fix: 'HashMap is O(1) average versus O(log n). Choose TreeMap only for sorting, ranges or nearest-key lookups.' },
    { mistake: 'Calling firstKey() on an empty TreeMap.', fix: 'firstKey()/lastKey() throw NoSuchElementException on an empty map. firstEntry()/lastEntry() return null instead.' },
  ],
  realTimeUsage: [
    'Rate cards and slabs (tax, shipping charges, discount tiers, API rate-limit tiers) are often kept in a TreeMap and looked up with floorEntry().',
    'Time-series lookups in services: a TreeMap<Instant, Price> or TreeMap<LocalDate, ExchangeRate> answers "value valid at time t" with floorEntry(t).',
    'Leaderboards and top-N reports held in memory: lastEntry(), descendingMap() and headMap/tailMap give rankings and score bands.',
    'Producing sorted, deterministic output, for example sorted HTTP headers, sorted query parameters when signing requests, or config keys printed in order.',
    'Large data sets in Spring Boot/JPA apps are usually sorted and ranged in the database (ORDER BY, WHERE BETWEEN, Pageable/Sort). TreeMap is for in-memory data that is already loaded.',
    'In concurrent code the sorted map of choice is ConcurrentSkipListMap, which offers the same NavigableMap methods.',
  ],
  interview: [
    {
      q: 'What is the difference between HashMap, LinkedHashMap and TreeMap?',
      a: 'HashMap: hash table, no order guarantee, O(1) average, one null key allowed. LinkedHashMap: HashMap plus a doubly linked list, keeps insertion or access order, O(1) average, one null key allowed. TreeMap: red-black tree, keys always sorted by natural order or a Comparator, O(log n) for get/put/remove, no null key with natural ordering, and it offers NavigableMap methods like floorKey and subMap.',
      followUps: ['Which one would you use for an LRU cache?', 'Which one uses equals/hashCode and which uses compareTo?'],
    },
    {
      q: 'How does TreeMap decide whether two keys are the same?',
      a: 'It uses compareTo (natural ordering) or the Comparator\'s compare method. If the result is 0, the keys are considered equal and the value is replaced. equals() and hashCode() are not used. This is why the ordering should be consistent with equals; otherwise a TreeMap can behave differently from a HashMap holding the same keys.',
      followUps: ['What happens with a Comparator that compares strings by length only?', 'What does "consistent with equals" mean?'],
    },
    {
      q: 'Explain floorKey, ceilingKey, lowerKey and higherKey.',
      a: 'floorKey(x) returns the greatest key ≤ x, ceilingKey(x) the smallest key ≥ x, lowerKey(x) the greatest key strictly < x, and higherKey(x) the smallest key strictly > x. Each returns null if no such key exists and runs in O(log n). The *Entry versions return the whole Map.Entry.',
      followUps: ['How would you find the tax slab for a given income?', 'How would you count keys in a range efficiently?'],
    },
    {
      q: 'Why is TreeMap O(log n) and which data structure does it use?',
      a: 'TreeMap is a red-black tree, a self-balancing binary search tree. Its coloring rules keep the height at most about 2·log2(n + 1), so walking from the root to any node takes O(log n) comparisons. Inserts and deletes do at most a few rotations plus recoloring, which is also O(log n).',
      followUps: ['What is a rotation?', 'Since Java 8, where else does the JDK use red-black trees?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In what order does a TreeMap keep its entries?',
      options: ['Insertion order', 'Sorted by key', 'Sorted by value', 'No guaranteed order'], answer: 1,
      explanation: 'TreeMap keeps keys sorted by natural ordering or by the Comparator passed to its constructor.',
      whyWrong: ['Insertion order is LinkedHashMap.', '', 'TreeMap sorts by key, never by value.', 'That describes HashMap.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `TreeMap<Integer, String> t = new TreeMap<>();
t.put(3, "c");
t.put(1, "a");
t.put(2, "b");
System.out.println(t);`,
      options: ['{1=a, 2=b, 3=c}', '{3=c, 1=a, 2=b}', '{3=c, 2=b, 1=a}', '{a=1, b=2, c=3}'], answer: 0,
      explanation: 'Integer keys are sorted in ascending natural order.',
      whyWrong: ['', 'That is insertion order; TreeMap sorts.', 'Default order is ascending, not descending.', 'Keys and values are not swapped.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the time complexity of get() and put() in a TreeMap?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 2,
      explanation: 'A red-black tree has height O(log n), so each lookup or insert walks O(log n) nodes.',
      whyWrong: ['O(1) average is HashMap.', 'The tree is balanced, so it never degrades to O(n).', '', 'That is the cost of sorting a whole array, not one operation.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `TreeMap<String, String> t = new TreeMap<>();
t.put(null, "x");`,
      options: ['The entry null=x is stored', 'Compilation error', 'The call is ignored', 'NullPointerException at runtime'], answer: 3,
      explanation: 'With natural ordering TreeMap must call compareTo on the key, which is impossible for null, so it throws NullPointerException.',
      whyWrong: ['HashMap allows a null key, TreeMap with natural ordering does not.', 'It compiles; the problem appears at runtime.', 'TreeMap does not silently ignore keys.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Keys are 10, 20, 30, 40. What is printed?',
      code: `System.out.println(t.floorKey(25) + " " + t.ceilingKey(25));`,
      options: ['30 20', '20 30', '25 25', '10 40'], answer: 1,
      explanation: 'floorKey(25) is the largest key ≤ 25 (20); ceilingKey(25) is the smallest key ≥ 25 (30).',
      whyWrong: ['The two are swapped.', '', '25 is not a key in the map.', 'Those are firstKey and lastKey.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Keys are 10, 20, 30, 40. What does headMap(30) contain?',
      options: ['{10, 20}', '{10, 20, 30}', '{30, 40}', '{40}'], answer: 0,
      explanation: 'headMap(toKey) returns keys strictly less than toKey.',
      whyWrong: ['', 'toKey is exclusive in headMap(toKey).', 'That is tailMap(30).', 'That is tailMap(30, false).'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `TreeMap<String, Integer> t =
        new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
t.put("a", 1);
t.put("A", 2);
System.out.println(t + " " + t.size());`,
      options: ['{A=2, a=1} 2', '{a=1, A=2} 2', '{a=2} 1', '{A=2} 1'], answer: 2,
      explanation: 'The comparator says "a" and "A" are equal (compare returns 0), so the second put replaces the value. The original key object "a" is kept.',
      whyWrong: ['They are not two keys under this comparator.', 'They are not two keys under this comparator.', '', 'The value is replaced but the existing key "a" is not replaced.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which data structure does java.util.TreeMap use internally?',
      options: ['Hash table with linked lists', 'Skip list', 'AVL tree', 'Red-black tree'], answer: 3,
      explanation: 'TreeMap is a red-black tree implementation of NavigableMap.',
      whyWrong: ['That is HashMap.', 'Skip lists are used by ConcurrentSkipListMap.', 'AVL is another balanced tree, but the JDK uses red-black.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'You must find the shipping charge for any parcel weight from slabs like 0 kg → 40, 2 kg → 70, 5 kg → 120. Which is best?',
      options: ['HashMap and loop over all keys', 'TreeMap and floorEntry(weight)', 'ArrayList and contains()', 'LinkedHashMap and get(weight)'], answer: 1,
      explanation: 'floorEntry(weight) returns the slab with the largest start ≤ weight in O(log n).',
      whyWrong: ['Looping over all keys is O(n) and HashMap has no order.', '', 'contains() only checks exact matches.', 'get() needs an exact key; 3.5 kg is not a key.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement is TRUE?',
      options: ['TreeMap uses compareTo/compare to find keys, HashMap uses hashCode/equals', 'TreeMap is faster than HashMap for get()', 'TreeMap is synchronized', 'TreeMap allows a null key with natural ordering'], answer: 0,
      explanation: 'TreeMap navigates the tree by comparison; HashMap finds a bucket by hash and then uses equals.',
      whyWrong: ['', 'O(log n) is slower than O(1) average.', 'TreeMap is not synchronized; use ConcurrentSkipListMap for concurrency.', 'A null key throws NullPointerException with natural ordering.'],
    },
  ],
  keyDefinitions: [
    { term: 'TreeMap', meaning: 'A NavigableMap that keeps keys sorted, implemented as a red-black tree.' },
    { term: 'Red-black tree', meaning: 'A self-balancing binary search tree whose coloring rules keep its height O(log n).' },
    { term: 'NavigableMap', meaning: 'A SortedMap with navigation methods: floorKey, ceilingKey, lowerKey, higherKey, descendingMap, and inclusive/exclusive ranges.' },
    { term: 'floorKey / ceilingKey', meaning: 'Greatest key ≤ x / smallest key ≥ x, or null if none.' },
    { term: 'headMap / tailMap / subMap', meaning: 'Live views of the keys below, above, or between given bounds.' },
  ],
  importantNotes: [
    'get, put, remove, containsKey, floorKey, ceilingKey: O(log n). containsValue: O(n).',
    'No null key with natural ordering (NullPointerException). Null values are fine.',
    'Key equality = compare(...) == 0, not equals().',
    'headMap(to) exclusive; tailMap(from) inclusive; subMap(from, to) = from inclusive, to exclusive.',
    'Range methods return views backed by the original map.',
    'Not thread-safe; ConcurrentSkipListMap is the concurrent sorted map.',
  ],
  quickRevision: [
    'TreeMap = sorted keys + red-black tree + O(log n).',
    'firstKey/lastKey = min/max. floorKey ≤, ceilingKey ≥, lowerKey <, higherKey >.',
    'Custom order: new TreeMap<>(comparator). Break ties with thenComparing.',
    'Use it for ranges, nearest-key lookups, leaderboards and sorted output.',
    'No sorting needed? Use HashMap.',
  ],
}
