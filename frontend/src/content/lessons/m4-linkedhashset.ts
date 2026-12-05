import type { Lesson } from '../types'

export const linkedHashSet: Lesson = {
  slug: 'm4-linkedhashset',
  javaVersion: 'Java 1.4+ (SequencedSet methods: Java 21)',
  readMinutes: 18,
  kidExplanation:
    'Picture children standing in a line for the school bus. Each child holds the hand of the child in front and the child behind, so the line always stays in the order they arrived. If a child who is already in the line tries to join again, the teacher says "You are already here!" and the child keeps the old place. A LinkedHashSet is that bus line: no child appears twice, and everyone stays in the order they first came.',
  simplerExplanation:
    'A LinkedHashSet is a HashSet that remembers the order you added things. Another example: your browser\'s "recently visited sites" list without repeats. You visit Google, then YouTube, then Google again. The list still shows Google, YouTube, because Google was already there and keeps its first spot. Fast like a HashSet, ordered like a List.',
  definition:
    'java.util.LinkedHashSet<E> is a Set implementation that extends HashSet and keeps a doubly-linked list running through all its elements, so iteration follows insertion order. Re-inserting an element that is already present does not change its position. It is backed by a LinkedHashMap, allows one null, gives O(1) average add/remove/contains, and since Java 21 implements SequencedSet.',
  why: [
    'You need uniqueness AND a predictable order (the order of first insertion).',
    'Removing duplicates from a list while keeping the original order: new ArrayList<>(new LinkedHashSet<>(list)).',
    'Predictable output for logs, API responses, reports and tests, which HashSet cannot give.',
    'Almost as fast as HashSet (O(1) average), and iteration is O(size) because it walks the linked list, not the empty buckets.',
    'Java 21 adds getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() and reversed().',
  ],
  realWorld: {
    title: 'Selected filters on a shopping site',
    text: 'A user clicks filters: "Brand: Nike", "Size: 9", "Colour: Black", then clicks "Brand: Nike" again by mistake. The site must show each filter once, in the order the user chose them, as chips at the top of the page. A LinkedHashSet<String> gives exactly that: duplicates are ignored and the chips stay in click order.',
  },
  internal: [
    'LinkedHashSet extends HashSet. Every LinkedHashSet constructor calls a special package-private HashSet constructor that creates a LinkedHashMap instead of a HashMap as the backing map.',
    'Each element is a key in that LinkedHashMap with the shared dummy value PRESENT, exactly like HashSet. Hashing, buckets and equals() checks work the same way.',
    'LinkedHashMap.Entry adds two extra pointers, before and after, to each entry. Together with head and tail references they form a doubly-linked list in insertion order.',
    'add(e) for a new element links it at the tail. add(e) for an existing element finds it in its bucket and returns false; the linked list is not touched, so the order does not change.',
    'remove(e) unlinks the entry from both the bucket and the linked list. If you add it again later, it goes to the tail.',
    'The backing LinkedHashMap always uses insertion order for a LinkedHashSet. Access order (used for LRU caches) is only available when you use LinkedHashMap directly.',
    'Java 21: LinkedHashSet implements SequencedSet. addFirst(e)/addLast(e) move an existing element to the front/back; reversed() returns a reverse-ordered view, not a copy.',
    'Memory: each element costs a little more than in HashSet because of the two extra pointers.',
  ],
  syntax: {
    code: `Set<String> s = new LinkedHashSet<>();          // insertion order
Set<String> t = new LinkedHashSet<>(list);      // copy, keep first-occurrence order
LinkedHashSet<String> u = LinkedHashSet.newLinkedHashSet(100); // Java 19+

// Java 21 SequencedSet methods (use the LinkedHashSet or SequencedSet type)
u.getFirst();  u.getLast();
u.addFirst("A"); u.addLast("Z");   // moves the element if already present
u.removeFirst(); u.removeLast();
u.reversed();                      // reverse-order view`,
    note: 'To use the Java 21 methods, declare the variable as LinkedHashSet<T> or SequencedSet<T>, not Set<T>.',
  },
  example: {
    title: 'Insertion order, re-insert, dedup with order, Java 21 methods',
    code: `import java.util.*;

public class LinkedHashSetDemo {
    public static void main(String[] args) {
        LinkedHashSet<String> visited = new LinkedHashSet<>();
        visited.add("Home");
        visited.add("Products");
        visited.add("Cart");
        visited.add("Home");
        System.out.println(visited);

        visited.remove("Home");
        visited.add("Home");
        System.out.println(visited);

        List<Integer> ids = List.of(5, 3, 5, 1, 3, 9);
        List<Integer> uniqueIds = new ArrayList<>(new LinkedHashSet<>(ids));
        System.out.println(uniqueIds);

        System.out.println(visited.getFirst() + " / " + visited.getLast());
        visited.addFirst("Login");
        System.out.println(visited);
        System.out.println(visited.reversed());
        visited.removeLast();
        System.out.println(visited);
    }
}`,
    output: `[Home, Products, Cart]
[Products, Cart, Home]
[5, 3, 1, 9]
Products / Home
[Login, Products, Cart, Home]
[Home, Cart, Products, Login]
[Login, Products, Cart]`,
    lineByLine: [
      { lines: '5', text: 'Declared as LinkedHashSet (not Set) so we can call the Java 21 SequencedSet methods later.' },
      { lines: '6-8', text: 'Three new pages are added and linked in this order: Home → Products → Cart.' },
      { lines: '9', text: '"Home" is already present: add() returns false and Home keeps its first position.' },
      { lines: '10', text: 'Prints [Home, Products, Cart]: insertion order, no duplicates.' },
      { lines: '12-13', text: 'Removing "Home" unlinks it. Adding it again treats it as new, so it is linked at the end.' },
      { lines: '14', text: 'Prints [Products, Cart, Home].' },
      { lines: '16-17', text: 'Classic interview trick: wrap the list in a LinkedHashSet to drop duplicates while keeping the first-occurrence order, then copy back to a List.' },
      { lines: '18', text: 'Prints [5, 3, 1, 9].' },
      { lines: '20', text: 'Java 21: getFirst() and getLast() read the head and tail of the linked list.' },
      { lines: '21-22', text: 'addFirst("Login") puts a new element at the front (an existing element would be moved to the front).' },
      { lines: '23', text: 'reversed() returns a reverse-order view of the same set.' },
      { lines: '24-25', text: 'removeLast() removes "Home", the tail element.' },
    ],
  },
  execution: [
    'Empty LinkedHashSet created (backed by a LinkedHashMap). head = tail = null.',
    'add("Home"): new → bucket entry created → linked as head and tail.',
    'add("Products") and add("Cart"): each linked after the current tail.',
    'add("Home") again: found in its bucket with equals() → returns false → list unchanged.',
    'Print walks head → tail: [Home, Products, Cart].',
    'remove("Home") unlinks it; add("Home") links a new entry at the tail → [Products, Cart, Home].',
    'new LinkedHashSet<>(ids) adds 5, 3, (5 rejected), 1, (3 rejected), 9 → copied into an ArrayList → [5, 3, 1, 9].',
    'getFirst() = Products, getLast() = Home.',
    'addFirst("Login") links Login before Products → [Login, Products, Cart, Home]; reversed() walks tail → head.',
    'removeLast() unlinks Home → [Login, Products, Cart].',
  ],
  diagram: {
    title: 'Buckets + a doubly-linked list in insertion order',
    ascii: `  Hash table (fast lookup)        Linked list (iteration order)
  ┌──────┐
  │ [1]  │→ entry "Cart"            head                          tail
  │ [3]  │→ entry "Home"              │                             │
  │ [9]  │→ entry "Products"          ▼                             ▼
  │ ...  │                         ┌──────┐ ⇄ ┌──────────┐ ⇄ ┌──────┐
  └──────┘                         │ Home │   │ Products │   │ Cart │
                                   └──────┘   └──────────┘   └──────┘
  The SAME entry objects sit in a bucket AND in the linked list
  (before/after pointers). Bucket numbers are only an illustration.

  add("Home") again  → found in bucket → return false → list NOT changed
  remove + add       → unlinked, then linked again at the tail`,
  },
  mistakes: [
    { mistake: 'Expecting add() of an existing element to move it to the end.', fix: 'add() leaves the position unchanged. Remove it first and add it again, or use addLast(e) in Java 21, which moves it.' },
    { mistake: 'Declaring the variable as Set<String> and then calling getFirst().', fix: 'Set does not have getFirst(). Use LinkedHashSet<String> or SequencedSet<String> as the declared type (Java 21+).' },
    { mistake: 'Using LinkedHashSet to build an LRU cache.', fix: 'LinkedHashSet only supports insertion order. Use LinkedHashMap with accessOrder = true and override removeEldestEntry.' },
    { mistake: 'Thinking LinkedHashSet is sorted.', fix: 'It keeps insertion order. For sorted order use TreeSet.' },
    { mistake: 'Treating reversed() as an independent copy.', fix: 'reversed() is a view backed by the original set; changes in one show in the other. Copy it with new ArrayList<>(set.reversed()) if needed.' },
  ],
  realTimeUsage: [
    'Spring Boot REST responses: when a DTO exposes a Set (for example tags or roles) and the JSON order must stay stable for clients and tests, LinkedHashSet is used instead of HashSet.',
    'JPA/Hibernate: when an entity collection is mapped as a Set with @OrderBy, Hibernate uses an ordered set implementation (a LinkedHashSet) internally so the order from the SQL ORDER BY is kept in memory.',
    'Spring Framework itself uses LinkedHashSet in many places where uniqueness plus registration order matters, for example collecting interfaces or candidate bean names.',
    'Data cleaning in batch jobs: dropping duplicate rows by key while keeping the file\'s original order, so the output file matches the input order.',
    'Building menus, breadcrumb trails or "recently viewed" lists without repeats.',
  ],
  interview: [
    {
      q: 'What is the difference between HashSet and LinkedHashSet?',
      a: 'Both store unique elements with O(1) average operations and allow one null. HashSet is backed by HashMap and has no guaranteed order. LinkedHashSet extends HashSet, is backed by LinkedHashMap, and keeps insertion order using a doubly-linked list. LinkedHashSet uses a bit more memory, and its iteration is O(size) instead of O(capacity + size).',
      followUps: ['Does re-inserting an element change its order?', 'Which one would you use for a JSON response?'],
    },
    {
      q: 'How do you remove duplicates from a List but keep the original order?',
      a: 'new ArrayList<>(new LinkedHashSet<>(list)). The LinkedHashSet drops repeats and keeps the first occurrence of each value in insertion order. list.stream().distinct().toList() gives the same result for an ordered stream.',
      followUps: ['What is the time complexity?', 'What if the elements are custom objects?'],
    },
    {
      q: 'How does LinkedHashSet maintain order internally?',
      a: 'It is backed by a LinkedHashMap. Each map entry has before and after pointers, and the map has head and tail pointers. New keys are linked at the tail. The hash table is used for fast lookups, and the linked list is used for ordered iteration.',
      followUps: ['Can LinkedHashSet use access order?', 'What does Java 21 add to LinkedHashSet?'],
    },
    {
      q: 'What did Java 21 add to LinkedHashSet?',
      a: 'It now implements SequencedSet (via SequencedCollection). This adds getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() and reversed(). For LinkedHashSet, addFirst/addLast move an element that is already present to the front/back. Before Java 21 you had to use iterator().next() to get the first element and loop to get the last.',
      followUps: ['Does HashSet implement SequencedSet? Why not?', 'Is reversed() a copy or a view?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What order does a LinkedHashSet keep?',
      options: ['Sorted order', 'Random order', 'Insertion order', 'Access order'], answer: 2,
      explanation: 'LinkedHashSet iterates in the order elements were first inserted.',
      whyWrong: ['That is TreeSet.', 'That describes HashSet (no guaranteed order).', '', 'Access order is a LinkedHashMap option, not available in LinkedHashSet.'],
    },
    {
      difficulty: 'BASIC', question: 'LinkedHashSet extends which class?',
      options: ['HashSet', 'TreeSet', 'LinkedList', 'AbstractList'], answer: 0,
      explanation: 'public class LinkedHashSet<E> extends HashSet<E> implements SequencedSet<E>, Cloneable, Serializable.',
      whyWrong: ['', 'TreeSet is a separate sorted implementation.', 'LinkedList is a List, not a Set.', 'AbstractList is the base for lists.'],
    },
    {
      difficulty: 'BASIC', question: 'Can a LinkedHashSet contain null?',
      options: ['No, never', 'Yes, any number of nulls', 'Only in Java 21', 'Yes, one null'], answer: 3,
      explanation: 'Like HashSet, it allows a single null element.',
      whyWrong: ['It allows one null.', 'A second null is a duplicate.', 'null has always been allowed.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `LinkedHashSet<String> l = new LinkedHashSet<>(List.of("A", "B", "C"));
l.add("A");
System.out.println(l);`,
      options: ['[B, C, A]', '[A, B, C]', '[A, B, C, A]', '[C, B, A]'], answer: 1,
      explanation: '"A" is already present, so add() returns false and the order is unchanged.',
      whyWrong: ['add() does not move an existing element.', '', 'A Set never stores duplicates.', 'There is no reversing here.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `LinkedHashSet<String> l = new LinkedHashSet<>(List.of("A", "B", "C"));
l.remove("A");
l.add("A");
System.out.println(l);`,
      options: ['[A, B, C]', '[B, C]', 'Compilation error', '[B, C, A]'], answer: 3,
      explanation: 'After remove, "A" is gone. Adding it again links it as a new element at the end.',
      whyWrong: ['Once removed, its old position is lost.', 'It is added back.', 'The code is valid.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<Integer> r = new ArrayList<>(new LinkedHashSet<>(List.of(3, 1, 3, 2, 1)));
System.out.println(r);`,
      options: ['[3, 1, 2]', '[1, 2, 3]', '[3, 1, 3, 2, 1]', '[2, 1, 3]'], answer: 0,
      explanation: 'Duplicates are removed and the first-occurrence order 3, 1, 2 is kept.',
      whyWrong: ['', 'That would be TreeSet (sorted).', 'The set removes duplicates.', 'That is not the insertion order.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed? (Java 21)',
      code: `LinkedHashSet<String> s = new LinkedHashSet<>(List.of("A", "B", "C"));
s.addFirst("C");
System.out.println(s);`,
      options: ['[A, B, C]', '[C, A, B, C]', '[C, A, B]', 'UnsupportedOperationException'], answer: 2,
      explanation: 'For LinkedHashSet, addFirst moves an element that is already present to the front.',
      whyWrong: ['Unlike add(), addFirst() relocates an existing element.', 'A Set cannot contain "C" twice.', '', 'LinkedHashSet supports addFirst in Java 21.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the backing map of a LinkedHashSet?',
      options: ['HashMap', 'LinkedHashMap', 'TreeMap', 'IdentityHashMap'], answer: 1,
      explanation: 'LinkedHashSet calls a package-private HashSet constructor that creates a LinkedHashMap, which keeps the linked list of entries.',
      whyWrong: ['A plain HashMap has no order; that backs HashSet.', '', 'TreeMap backs TreeSet.', 'IdentityHashMap uses == and is unrelated.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need a fixed-size cache that evicts the least recently USED item. What is the standard JDK choice?',
      options: ['LinkedHashMap with accessOrder = true and removeEldestEntry overridden', 'LinkedHashSet', 'HashSet', 'TreeSet'], answer: 0,
      explanation: 'LinkedHashMap(capacity, 0.75f, true) moves an entry to the end on access, and removeEldestEntry lets you evict the oldest one.',
      whyWrong: ['', 'LinkedHashSet only tracks insertion order, not access.', 'HashSet has no order at all.', 'TreeSet sorts by value, not by recent use.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is iterating a LinkedHashSet usually faster than iterating a large, mostly empty HashSet?',
      options: ['LinkedHashSet is synchronized', 'LinkedHashSet stores elements in an array', 'LinkedHashSet sorts the elements first', 'It walks the linked list (O(size)), while HashSet scans every bucket (O(capacity + size))'], answer: 3,
      explanation: 'The linked list connects only real entries, so empty buckets are skipped entirely.',
      whyWrong: ['It is not synchronized.', 'It uses a hash table plus a linked list, not a plain array of elements.', 'It does not sort.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'LinkedHashSet', meaning: 'HashSet subclass that keeps insertion order using a doubly-linked list.' },
    { term: 'Insertion order', meaning: 'The order in which elements were first added; re-adding an existing element does not change it.' },
    { term: 'LinkedHashMap', meaning: 'The backing map; each entry has before/after pointers.' },
    { term: 'SequencedSet', meaning: 'Java 21 interface with getFirst, getLast, addFirst, addLast, removeFirst, removeLast, reversed.' },
  ],
  importantNotes: [
    'add() of an existing element returns false and keeps its position.',
    'remove + add puts the element at the end.',
    'Java 21 addFirst/addLast move existing elements.',
    'O(1) average add/contains/remove, like HashSet, with slightly more memory.',
    'Not thread-safe; one null allowed.',
  ],
  quickRevision: [
    'LinkedHashSet = HashSet + doubly-linked list = unique + insertion order.',
    'Backed by LinkedHashMap.',
    'Dedup keeping order: new ArrayList<>(new LinkedHashSet<>(list)).',
    'Java 21: getFirst(), getLast(), reversed().',
    'LRU cache → LinkedHashMap(accessOrder=true), not LinkedHashSet.',
  ],
}
