import type { Lesson } from '../types'

export const hashSet: Lesson = {
  slug: 'm4-hashset',
  javaVersion: 'Java 8+ (records: Java 16+)',
  readMinutes: 20,
  kidExplanation:
    'Think of a school with many lockers, each with a number. To decide which locker a bag goes into, the teacher looks at the first letter of the child\'s name: A goes to locker 1, B to locker 2, and so on. When a child asks "Is my bag here?", the teacher does not open every locker; she goes straight to the right one. A HashSet works the same way. It turns each item into a number (its hash code), puts it in the matching locker (bucket), and can find it again almost instantly. And it never keeps two bags that belong to the same child.',
  simplerExplanation:
    'A HashSet is a super-fast "Have I seen this before?" box. It keeps one copy of each thing and does not care about order. Another example: a library stamp book. Every time a book is returned, the librarian checks the stamp page for that book number. If the stamp is already there, nothing new is written. She jumps straight to the right page by its number instead of reading the whole book. That jump is why HashSet is fast.',
  definition:
    'java.util.HashSet<E> is the most commonly used implementation of the Set interface. It is backed by a HashMap, stores unique elements with no guaranteed iteration order, allows one null element, and offers O(1) average time for add(), remove() and contains(). It is not synchronized (not thread-safe).',
  why: [
    'Fastest general-purpose Set: add, remove and contains take O(1) time on average.',
    'Perfect for "seen before?" checks, such as detecting duplicate orders, emails or IDs.',
    'Removes duplicates from any collection in one line: new HashSet<>(list).',
    'Uses less memory than LinkedHashSet and is faster than TreeSet when you do not need order.',
    'Accepts null (one null), which TreeSet with natural ordering does not.',
  ],
  realWorld: {
    title: 'Detecting duplicate payment requests',
    text: 'A payment gateway sometimes receives the same request twice when the network retries. The service keeps a HashSet<String> of transaction IDs it has already processed. For each new request it calls processed.add(txnId). If add() returns false, the ID was already there, so the duplicate is ignored. Because contains/add are O(1) on average, this check stays fast even with millions of IDs.',
  },
  internal: [
    'Inside every HashSet is a HashMap<E, Object>. Each element you add becomes a key in that map, and the value is one shared dummy object called PRESENT.',
    'The default HashSet() has an initial capacity of 16 buckets and a load factor of 0.75. When size exceeds capacity × 0.75 (12 for 16), the table doubles and all elements are redistributed (rehashing).',
    'add(e) computes e.hashCode(), mixes the high bits into the low bits, and picks a bucket with (n - 1) & hash. If an equal element (same hash and equals() true) is already in that bucket, add returns false.',
    'Because the bucket depends on hashCode, the iteration order depends on hash values and table size. It is not insertion order and can change after a resize, so never rely on it.',
    'null is allowed once: HashMap gives the null key a hash of 0, so it always lives in bucket 0.',
    'Average cost of add/contains/remove is O(1). Since Java 8, a bucket with many collisions (8 or more entries, table size at least 64) becomes a red-black tree, so the worst case per lookup is O(log n) instead of O(n) (best when the elements are Comparable).',
    'Iterating a HashSet is O(capacity + size), because the iterator walks every bucket, including empty ones.',
  ],
  syntax: {
    code: `Set<String> s1 = new HashSet<>();                  // capacity 16, load factor 0.75
Set<String> s2 = new HashSet<>(64);                // initial capacity
Set<String> s3 = new HashSet<>(list);              // copy + remove duplicates
Set<String> s4 = HashSet.newHashSet(1000);         // Java 19+: sized for 1000 elements

s1.add("Java");          // true if new
s1.contains("Java");     // O(1) average
s1.remove("Java");       // true if removed
s1.size(); s1.isEmpty(); s1.clear();`,
    note: 'HashSet.newHashSet(n) (Java 19+) picks a capacity so n elements fit without resizing. new HashSet<>(n) just sets n buckets.',
  },
  example: {
    title: 'HashSet basics, null, custom objects and removing duplicates',
    code: `import java.util.*;

public class HashSetDemo {
    static class Point {
        int x, y;
        Point(int x, int y) { this.x = x; this.y = y; }
    }

    record Pt(int x, int y) { }

    public static void main(String[] args) {
        Set<String> cities = new HashSet<>();
        cities.add("Chennai");
        cities.add("Pune");
        cities.add("Chennai");
        cities.add(null);
        System.out.println("Size: " + cities.size());
        System.out.println("Has Pune? " + cities.contains("Pune"));
        System.out.println("Has null? " + cities.contains(null));

        Set<Point> points = new HashSet<>();
        points.add(new Point(1, 2));
        points.add(new Point(1, 2));
        System.out.println("Point set size: " + points.size());

        Set<Pt> pts = new HashSet<>();
        pts.add(new Pt(1, 2));
        pts.add(new Pt(1, 2));
        System.out.println("Record set size: " + pts.size());

        List<Integer> marks = List.of(90, 75, 90, 60, 75);
        Set<Integer> unique = new HashSet<>(marks);
        System.out.println("Unique count: " + unique.size());
        System.out.println(cities.remove("Pune") + " " + cities.size());
    }
}`,
    output: `Size: 3
Has Pune? true
Has null? true
Point set size: 2
Record set size: 1
Unique count: 3
true 2`,
    lineByLine: [
      { lines: '4-7', text: 'A plain class Point that does NOT override equals() or hashCode(). It inherits Object\'s versions, which compare memory addresses.' },
      { lines: '9', text: 'A record Pt. Records automatically get equals(), hashCode() and toString() based on their fields.' },
      { lines: '12', text: 'Creates an empty HashSet (16 buckets, load factor 0.75).' },
      { lines: '13-15', text: '"Chennai" and "Pune" are added. The second "Chennai" is a duplicate, so add() returns false and nothing changes.' },
      { lines: '16', text: 'null is allowed in a HashSet (only one).' },
      { lines: '17', text: 'Size is 3: "Chennai", "Pune" and null. We print size, not the set, because HashSet order is not guaranteed.' },
      { lines: '18-19', text: 'contains() jumps straight to the right bucket; both checks print true.' },
      { lines: '21-24', text: 'Two Point objects with the same x and y. Without equals/hashCode they are different objects to the set, so both are stored: size 2. These are "duplicates" by data but not by Java\'s rules.' },
      { lines: '26-29', text: 'The same test with the record Pt. Its generated equals/hashCode compare x and y, so the second one is rejected: size 1.' },
      { lines: '31-33', text: 'Passing a List into the HashSet constructor removes duplicates: 90, 75, 60 → 3 unique values.' },
      { lines: '34', text: 'remove("Pune") returns true because it was present; size drops to 2.' },
    ],
  },
  execution: [
    'An empty HashSet is created (internally an empty HashMap; the bucket array is allocated on the first add).',
    '"Chennai" → hashCode → bucket → empty → stored. "Pune" → stored in its bucket.',
    'Second "Chennai" → same hashCode → same bucket → equals() true → rejected.',
    'null → hash 0 → bucket 0 → stored. Size is 3.',
    'contains("Pune") and contains(null) both find their bucket and return true.',
    'Two new Point(1, 2) objects: identity hashCodes are (almost always) different, and even if they matched, Object.equals compares references → both stored → size 2.',
    'Two new Pt(1, 2) records: same field-based hashCode → same bucket → equals() true → second rejected → size 1.',
    'new HashSet<>(marks) adds 90, 75, 90, 60, 75 → 90 and 75 repeats are rejected → size 3.',
    'remove("Pune") finds and removes it → prints "true 2".',
  ],
  diagram: {
    title: 'HashSet = buckets of a hidden HashMap',
    ascii: `  set.add("Pune")
       │
       ▼  hashCode() → spread bits → (16 - 1) & hash
  ┌─────────────────────────────────────────────┐
  │ table (16 buckets)                          │
  │ [0] → null(key)                              │
  │ [1]                                          │
  │ [2] → "Chennai"                              │
  │ [3]                                          │
  │ ...                                          │
  │ [9] → "Pune"                                 │
  │ ...                                          │
  │ [15]                                         │
  └─────────────────────────────────────────────┘
   (bucket numbers here are only an illustration)

  Point WITHOUT equals/hashCode          record Pt (generated)
  new Point(1,2) → hash 0x1b6d3586 ─┐    new Pt(1,2) → hash 33 ─┐
  new Point(1,2) → hash 0x4554617c ─┤    new Pt(1,2) → hash 33 ─┤
       different buckets → 2 items  ┘     same bucket + equals  ┘ → 1 item
  (identity hash values are examples; they differ on every run)`,
  },
  mistakes: [
    { mistake: 'Putting custom objects into a HashSet without equals() and hashCode().', fix: 'Override both based on the same fields, or use a record. Otherwise objects with identical data are all kept.' },
    { mistake: 'Overriding equals() but forgetting hashCode().', fix: 'Equal objects would usually land in different buckets and never be compared. The contract says: equal objects must have equal hash codes.' },
    { mistake: 'Relying on the printed order of a HashSet in code or tests.', fix: 'Order is not guaranteed. Use LinkedHashSet or TreeSet, or sort before comparing.' },
    { mistake: 'Removing elements inside a for-each loop with set.remove(x).', fix: 'This usually throws ConcurrentModificationException. Use iterator.remove() or set.removeIf(x -> ...).' },
    { mistake: 'Sharing a HashSet between threads without synchronization.', fix: 'Use ConcurrentHashMap.newKeySet() or Collections.synchronizedSet(new HashSet<>()).' },
    { mistake: 'Changing a field used in hashCode() after the object is in the set.', fix: 'The object becomes "lost" in the wrong bucket. Use immutable fields (or records) for set elements.' },
  ],
  realTimeUsage: [
    'Spring Boot services: validating that a request does not contain duplicate SKUs or emails by comparing list.size() with new HashSet<>(list).size().',
    'JPA/Hibernate entities: @OneToMany and @ManyToMany collections are often declared as Set<Child> children = new HashSet<>(). This requires a careful equals/hashCode on the entity (commonly based on a business key or a non-null id), which is a well-known Hibernate pitfall.',
    'Idempotency in message consumers (Kafka/RabbitMQ listeners): a HashSet (or a distributed store like Redis SET in production) of processed message IDs avoids handling the same event twice.',
    'Spring\'s own code uses HashSet/LinkedHashSet internally for things like collecting bean names and active profiles where uniqueness matters.',
    'Thread-safe variant in web apps: ConcurrentHashMap.newKeySet() for a set of currently logged-in session IDs shared across request threads.',
  ],
  interview: [
    {
      q: 'What are the main features of HashSet?',
      a: 'It implements Set, is backed by a HashMap, stores only unique elements, allows one null, gives no ordering guarantee, has O(1) average add/remove/contains, is not synchronized and its iterator is fail-fast (it throws ConcurrentModificationException if the set is structurally changed during iteration except through the iterator).',
      followUps: ['What is the default capacity and load factor?', 'How do you make a HashSet thread-safe?'],
    },
    {
      q: 'Why can a HashSet contain two "equal-looking" objects?',
      a: 'If the class does not override equals() and hashCode(), Object\'s versions are used, which are based on object identity. Two separate objects with the same field values are then different elements, so both are stored. Overriding both methods (or using a record) fixes this.',
      followUps: ['What happens if hashCode is overridden but equals is not?', 'Why must equal objects have the same hashCode?'],
    },
    {
      q: 'What is the time complexity of contains() in a HashSet?',
      a: 'O(1) on average, assuming a good hashCode spreads elements across buckets. In the worst case (many collisions) it was O(n) before Java 8. Since Java 8, a bucket with 8 or more entries in a table of at least 64 buckets is converted to a red-black tree, giving O(log n) worst case.',
      followUps: ['What is treeification?', 'Why is iterating a HashSet O(capacity + size)?'],
    },
    {
      q: 'How do you remove duplicates from a List? What if the order must be kept?',
      a: 'new ArrayList<>(new HashSet<>(list)) removes duplicates but loses the original order. To keep the first-occurrence order, use new ArrayList<>(new LinkedHashSet<>(list)) or list.stream().distinct().toList().',
      followUps: ['What is the complexity of each approach?', 'How would you remove duplicates by a field, such as email?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Does HashSet allow null?',
      options: ['No, it throws NullPointerException', 'Yes, one null element', 'Yes, any number of nulls', 'Only if created with a special constructor'], answer: 1,
      explanation: 'HashSet allows a single null, because its backing HashMap allows one null key.',
      whyWrong: ['That is TreeSet (natural order) or Set.of.', '', 'A second null is a duplicate and is rejected.', 'No special constructor is needed.'],
    },
    {
      difficulty: 'BASIC', question: 'In what order does a HashSet return elements when you iterate it?',
      options: ['Insertion order', 'Sorted ascending', 'Reverse insertion order', 'No guaranteed order'], answer: 3,
      explanation: 'Order depends on hash codes and the table size. It is unspecified and may change when the set resizes.',
      whyWrong: ['That is LinkedHashSet.', 'That is TreeSet.', 'No Set keeps reverse insertion order by default.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the average time complexity of contains() in a HashSet?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 0,
      explanation: 'The hash code points directly to a bucket, so on average only a few elements are compared.',
      whyWrong: ['', 'That is TreeSet, or the treeified worst case.', 'That is List.contains().', 'That is the cost of sorting.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Set<Integer> n = new HashSet<>();
n.add(null);
n.add(null);
n.add(5);
System.out.println(n.size());`,
      options: ['1', '3', '2', 'NullPointerException'], answer: 2,
      explanation: 'The first null is stored, the second null is a duplicate, and 5 is stored: size 2.',
      whyWrong: ['5 is also stored.', 'The second null is rejected.', '', 'HashSet allows one null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Set<String> h = new HashSet<>();
h.add(new String("hi"));
h.add("hi");
System.out.println(h.size());`,
      options: ['1', '2', '0', 'Compilation error'], answer: 0,
      explanation: 'They are different objects, but String overrides equals() and hashCode() by content, so "hi" is a duplicate.',
      whyWrong: ['', 'HashSet does not compare with ==; it uses equals().', 'The first add succeeds.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'You run new ArrayList<>(new HashSet<>(list)). What can be lost?',
      options: ['Nothing at all', 'The null element', 'The original order of the elements', 'The first occurrence of each value'], answer: 2,
      explanation: 'Duplicates are removed (that is the goal), but HashSet does not keep order, so the original order can be lost. Use LinkedHashSet to keep it.',
      whyWrong: ['Order may change.', 'A single null is kept.', '', 'One copy of every value is kept.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Since Java 8, what is the worst-case cost of contains() when many Comparable elements collide in one bucket (table size ≥ 64)?',
      options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 3,
      explanation: 'A bucket with 8 or more entries is treeified into a red-black tree once the table has at least 64 buckets, so lookups in it are O(log n).',
      whyWrong: ['That is the average case, not the worst case.', 'That was the worst case before Java 8 (linked list bucket).', 'No HashSet operation is quadratic.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Set<Integer> c = new HashSet<>(List.of(1, 2, 3));
for (Integer i : c) {
    if (i == 2) c.remove(i);
}
System.out.println(c);`,
      options: ['Prints [1, 3]', 'Throws ConcurrentModificationException', 'Compilation error', 'Prints [1, 2, 3]'], answer: 1,
      explanation: 'Removing through the set (not the iterator) changes modCount. The next call to the iterator\'s next() detects it and throws ConcurrentModificationException (fail-fast). Use c.removeIf(i -> i == 2) instead.',
      whyWrong: ['That is what removeIf or iterator.remove() would give.', '', 'It compiles; the problem appears at runtime.', 'The element is removed before the exception.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Several request threads add and read session IDs from one shared set. What should you use?',
      options: ['ConcurrentHashMap.newKeySet()', 'A plain HashSet', 'TreeSet', 'Set.of(...)'], answer: 0,
      explanation: 'ConcurrentHashMap.newKeySet() returns a thread-safe Set backed by ConcurrentHashMap, with good concurrent performance.',
      whyWrong: ['', 'HashSet is not thread-safe; concurrent writes can corrupt it.', 'TreeSet is not thread-safe either.', 'Set.of is unmodifiable, so you cannot add to it.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You must check 1 million incoming IDs against 100,000 blocked IDs. Which structure for the blocked IDs is best?',
      options: ['ArrayList and contains()', 'LinkedList and contains()', 'An array scanned in a loop', 'HashSet and contains()'], answer: 3,
      explanation: 'HashSet.contains is O(1) on average, so the total work is about 1 million lookups instead of 1 million × 100,000 comparisons.',
      whyWrong: ['ArrayList.contains is O(n) per lookup.', 'LinkedList.contains is also O(n).', 'A linear scan is O(n) per lookup.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'HashSet', meaning: 'Unordered Set backed by a HashMap; O(1) average operations; one null allowed.' },
    { term: 'Bucket', meaning: 'A slot in the internal table where elements with the same index (from hashCode) are stored.' },
    { term: 'Load factor', meaning: 'How full the table can get (default 0.75) before it doubles in size.' },
    { term: 'Fail-fast iterator', meaning: 'An iterator that throws ConcurrentModificationException if the set is changed outside the iterator during iteration.' },
    { term: 'Record', meaning: 'Java 16+ data class that auto-generates equals(), hashCode() and toString() from its fields.' },
  ],
  importantNotes: [
    'Iteration order is not guaranteed. Do not print or test a HashSet expecting a specific order.',
    'Always override equals() and hashCode() together for elements, using the same fields.',
    'Default capacity 16, load factor 0.75 → resizes after 12 elements.',
    'Not thread-safe. Use ConcurrentHashMap.newKeySet() for concurrent access.',
    'Use removeIf() or iterator.remove() to delete while iterating.',
  ],
  quickRevision: [
    'HashSet = HashMap keys + dummy value.',
    'O(1) average add/contains/remove; O(log n) worst case per treeified bucket (Java 8+).',
    'One null allowed; no order; not synchronized.',
    'Same data, no equals/hashCode → "duplicates" are kept.',
    'Dedup a list: new HashSet<>(list) (order lost) or new LinkedHashSet<>(list) (order kept).',
  ],
}
