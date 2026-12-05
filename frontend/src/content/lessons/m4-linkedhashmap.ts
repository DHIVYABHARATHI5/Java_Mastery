import type { Lesson } from '../types'

export const linkedHashMap: Lesson = {
  slug: 'm4-linkedhashmap',
  javaVersion: '21',
  readMinutes: 20,
  kidExplanation:
    'Imagine a school locker room where every student has a locker (that is a HashMap: you can open any locker very fast if you know the name). But the teacher also wants to remember who came in first, second and third. So she ties a ribbon from the first locker to the second, from the second to the third, and so on. Now she can open any locker fast AND walk along the ribbon to see the order in which students arrived. A LinkedHashMap is a HashMap with that ribbon.',
  simplerExplanation:
    'Think of a guest book at a wedding. Guests write their names one after another, so the book remembers who came first. If you also had a quick index at the back ("Ravi → page 3"), you could find anyone instantly. LinkedHashMap = quick index + guest-book order. Another example: the "Recently played" list in a music app. Whenever you play a song, it jumps to the end of the list as "most recent", and when the list is full, the song you have not played for the longest time falls off the front. That is LinkedHashMap in access-order mode, which is how an LRU cache works.',
  definition:
    'LinkedHashMap is a class in java.util that extends HashMap and keeps a doubly linked list running through all its entries. By default it iterates in insertion order (the order keys were first put). With the constructor LinkedHashMap(initialCapacity, loadFactor, true) it uses access order instead (least recently used first). Since Java 21 it also implements SequencedMap.',
  why: [
    'HashMap gives no guarantee about iteration order. LinkedHashMap gives a predictable order with almost the same speed (O(1) average for get/put/remove).',
    'Useful when the output order matters: JSON responses, reports, menus, form fields shown in the order they were added.',
    'Access-order mode plus removeEldestEntry() gives you a ready-made LRU (Least Recently Used) cache in about 10 lines.',
    'Iteration is proportional to the number of entries (O(n)), not to the bucket array capacity as in HashMap, because it just walks the linked list.',
    'Java 21 adds firstEntry(), lastEntry(), pollFirstEntry(), putFirst(), putLast() and reversed() through SequencedMap.',
  ],
  realWorld: {
    title: 'Browser history and the "recently viewed" list',
    text: 'An online shop shows "Recently viewed products". It must find a product fast (hash lookup) and also know which product you looked at least recently, so it can drop it when the list is full. An access-ordered LinkedHashMap with a size limit does exactly this: every get() moves the product to the end, and the product at the front is the one removed first.',
  },
  internal: [
    'LinkedHashMap extends HashMap, so it uses the same bucket array, hashing, load factor (0.75), resizing and Java 8 treeification of large buckets.',
    'Each entry is a LinkedHashMap.Entry, which extends HashMap.Node and adds two extra pointers: before and after. These form a doubly linked list across all entries.',
    'The map keeps two fields: head (the eldest entry) and tail (the youngest entry). Iteration starts at head and follows the after pointers.',
    'Insertion order (default): a new key is linked at the tail. Putting an existing key again only replaces the value; its position does NOT change.',
    'Access order (accessOrder = true): every get(), getOrDefault(), put() or compute-style call on an existing key moves that entry to the tail. The head is therefore the least recently used entry.',
    'After every insertion of a new entry, HashMap calls afterNodeInsertion(), which calls removeEldestEntry(head). The default implementation returns false. If you override it to return true, the head entry is removed.',
    'Each entry costs a little more memory than in HashMap (two extra references), and every insert/remove updates the list. The cost is still O(1).',
    'Java 21: LinkedHashMap implements SequencedMap, so firstEntry() returns the head, lastEntry() the tail, putFirst()/putLast() place entries at either end, and reversed() returns a reverse-ordered view.',
  ],
  syntax: {
    code: `// insertion order (default)
Map<String, Integer> map = new LinkedHashMap<>();

// access order: true = move entry to the end on every access
Map<String, Integer> lru = new LinkedHashMap<>(16, 0.75f, true);

// LRU cache: override removeEldestEntry
class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;
    LruCache(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }
    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}

// Java 21 SequencedMap methods
map.firstEntry();  map.lastEntry();  map.putFirst(k, v);  map.reversed();`,
    note: 'The third constructor argument (accessOrder) is the only way to switch to access order. There is no setter.',
  },
  example: {
    title: 'Insertion order and an LRU cache with removeEldestEntry',
    code: `import java.util.LinkedHashMap;
import java.util.Map;

public class LruCacheDemo {

    static class LruCache<K, V> extends LinkedHashMap<K, V> {
        private final int capacity;

        LruCache(int capacity) {
            super(16, 0.75f, true);
            this.capacity = capacity;
        }

        @Override
        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > capacity;
        }
    }

    public static void main(String[] args) {
        Map<String, Integer> stock = new LinkedHashMap<>();
        stock.put("pen", 10);
        stock.put("book", 5);
        stock.put("bag", 2);
        stock.put("pen", 12);
        System.out.println("Insertion order: " + stock);

        LruCache<Integer, String> cache = new LruCache<>(3);
        cache.put(1, "Asha");
        cache.put(2, "Ravi");
        cache.put(3, "Meena");
        System.out.println("Cache: " + cache);

        cache.get(1);
        System.out.println("After get(1): " + cache);

        cache.put(4, "Kiran");
        System.out.println("After put(4): " + cache);

        System.out.println("Eldest: " + cache.firstEntry());
        System.out.println("Newest: " + cache.lastEntry());
    }
}`,
    output: `Insertion order: {pen=12, book=5, bag=2}
Cache: {1=Asha, 2=Ravi, 3=Meena}
After get(1): {2=Ravi, 3=Meena, 1=Asha}
After put(4): {3=Meena, 1=Asha, 4=Kiran}
Eldest: 3=Meena
Newest: 4=Kiran`,
    lineByLine: [
      { lines: '1-2', text: 'Imports LinkedHashMap and the Map interface (Map.Entry is used in removeEldestEntry).' },
      { lines: '6', text: 'LruCache is a generic class that extends LinkedHashMap, so it inherits all map behaviour.' },
      { lines: '7', text: 'Maximum number of entries the cache may hold.' },
      { lines: '9-12', text: 'Constructor. super(16, 0.75f, true) calls the special LinkedHashMap constructor: initial capacity 16, load factor 0.75, accessOrder = true.' },
      { lines: '14-17', text: 'removeEldestEntry is a hook. LinkedHashMap calls it after every insertion of a new key. Returning true removes the eldest (head) entry. Here: remove it when the size goes above capacity.' },
      { lines: '21', text: 'A normal LinkedHashMap: insertion order.' },
      { lines: '22-24', text: 'pen, book and bag are linked in that order.' },
      { lines: '25', text: 'pen already exists. Only its value changes to 12. Its position stays first.' },
      { lines: '26', text: 'Prints {pen=12, book=5, bag=2}. The order is guaranteed, unlike HashMap.' },
      { lines: '28-31', text: 'Creates a cache of size 3 and fills it. List order: 1, 2, 3.' },
      { lines: '32', text: 'toString() walks the linked list from head to tail.' },
      { lines: '34', text: 'get(1) is an access, so entry 1 is moved to the tail. 2 is now the least recently used.' },
      { lines: '35', text: 'Prints {2=Ravi, 3=Meena, 1=Asha}.' },
      { lines: '37', text: 'Inserting key 4 makes size 4. removeEldestEntry returns true, so the head (2=Ravi) is evicted.' },
      { lines: '38', text: 'Prints {3=Meena, 1=Asha, 4=Kiran}.' },
      { lines: '40-41', text: 'Java 21 SequencedMap methods: firstEntry() is the head (next to be evicted), lastEntry() is the tail (most recently used).' },
    ],
  },
  execution: [
    'main() starts. stock is an empty LinkedHashMap; head and tail are null.',
    'put("pen",10): pen is hashed into a bucket and linked as head and tail. book and bag are linked after it.',
    'put("pen",12): HashMap finds the existing node and replaces the value. In insertion-order mode the list is not touched.',
    'Printing stock walks head → tail: {pen=12, book=5, bag=2}.',
    'new LruCache<>(3) runs super(16, 0.75f, true), so accessOrder is true. capacity = 3.',
    'put(1), put(2), put(3): each new entry is linked at the tail. After each insertion removeEldestEntry is called; size is at most 3, so it returns false.',
    'get(1): the entry is found by hash in O(1) and, because accessOrder is true, unlinked and re-linked at the tail. List: 2, 3, 1.',
    'put(4,"Kiran"): new entry linked at the tail (size 4). afterNodeInsertion calls removeEldestEntry(head = 2). 4 > 3 → true → entry 2 is removed from both the bucket and the list.',
    'firstEntry() returns the head 3=Meena; lastEntry() returns the tail 4=Kiran.',
  ],
  diagram: {
    title: 'Hash buckets + doubly linked list (access-order LRU, capacity 3)',
    ascii: `  BUCKET ARRAY (same as HashMap)        DOUBLY LINKED LIST (order)
  ┌────┐
  │ 0  │                         head                          tail
  ├────┤                          │                              │
  │ 1  │──▶ [1=Asha]              ▼                              ▼
  ├────┤                       ┌───────┐  after  ┌───────┐  after  ┌───────┐
  │ 2  │──▶ [2=Ravi]           │2=Ravi │ ──────▶ │3=Meena│ ──────▶ │1=Asha │
  ├────┤                       │       │ ◀────── │       │ ◀────── │       │
  │ 3  │──▶ [3=Meena]          └───────┘ before  └───────┘ before  └───────┘
  └────┘                        LRU (evicted next)            MRU (just used)

  get(1)   : unlink 1, relink at tail            → 2, 3, 1
  put(4,..): link 4 at tail → size 4 > 3 → removeEldestEntry(head=2) → true
             remove 2                            → 3, 1, 4

  Each entry = HashMap.Node (hash, key, value, next) + before + after`,
  },
  mistakes: [
    { mistake: 'Expecting re-putting an existing key to move it to the end in a normal LinkedHashMap.', fix: 'In insertion-order mode, put on an existing key only replaces the value. Use access order (third constructor argument true) or remove() and then put() if you want it moved.' },
    { mistake: 'Calling get() while iterating an access-ordered LinkedHashMap with a for-each loop.', fix: 'In access order, get() changes the list structure and throws ConcurrentModificationException. Iterate over entrySet() and use entry.getValue() instead.' },
    { mistake: 'Making removeEldestEntry public or changing its signature, or writing size() >= capacity.', fix: 'Override exactly protected boolean removeEldestEntry(Map.Entry<K,V> eldest). It is called after the new entry is added, so the check is size() > capacity.' },
    { mistake: 'Using a LinkedHashMap-based LRU cache from many threads without locking.', fix: 'LinkedHashMap is not thread-safe, and in access order even get() writes. Wrap it with Collections.synchronizedMap(...) or use a library cache such as Caffeine.' },
    { mistake: 'Thinking LinkedHashMap keeps keys sorted.', fix: 'It keeps insertion (or access) order, not sorted order. For sorted keys use TreeMap.' },
  ],
  realTimeUsage: [
    'Jackson (the JSON library used by Spring Boot) deserialises a JSON object into a LinkedHashMap when the target type is Map or Object, so the field order of the JSON is preserved.',
    'Spring Framework uses LinkedHashMap in many places where order matters, for example for ordered attribute maps such as Model/ModelMap in Spring MVC.',
    'Small in-memory LRU caches (recent lookups, parsed templates, compiled regex patterns) are often written as a LinkedHashMap subclass with removeEldestEntry.',
    'Building API responses or CSV/Excel reports where columns must appear in a fixed order: collect them in a LinkedHashMap.',
    'For production caches with expiry, statistics and thread safety, teams usually move to Caffeine or Spring Cache, but the LRU idea is the same.',
  ],
  interview: [
    {
      q: 'What is the difference between HashMap and LinkedHashMap?',
      a: 'Both store key-value pairs with O(1) average get/put and allow one null key. HashMap gives no iteration-order guarantee. LinkedHashMap extends HashMap and adds a doubly linked list (before/after pointers) through the entries, so it iterates in insertion order, or in access order if created with accessOrder = true. It uses slightly more memory per entry.',
      followUps: ['Does re-inserting an existing key change its position?', 'Which one is faster to iterate when the map has large capacity but few entries?', 'What does Java 21 SequencedMap add to LinkedHashMap?'],
    },
    {
      q: 'How would you implement an LRU cache in Java?',
      a: 'The simplest way is to extend LinkedHashMap, call super(capacity, 0.75f, true) to turn on access order, and override protected boolean removeEldestEntry(Map.Entry eldest) to return size() > capacity. Every get moves the entry to the tail, and after each insertion the head (least recently used) is removed when the cache is too big. In a coding round without library classes you build the same thing yourself with a HashMap<K, Node> plus your own doubly linked list, giving O(1) get and put.',
      followUps: ['Is your LRU cache thread-safe?', 'How would you add a time-based expiry?', 'Write the HashMap + doubly linked list version.'],
    },
    {
      q: 'What is access order in LinkedHashMap?',
      a: 'With the constructor LinkedHashMap(int initialCapacity, float loadFactor, boolean accessOrder) and accessOrder = true, the iteration order becomes least-recently-accessed first. get, getOrDefault, put on an existing key, compute, merge and similar methods move the touched entry to the end. Plain iteration over keySet/entrySet does not count as access.',
      followUps: ['Why does get() inside a for-each loop throw ConcurrentModificationException in access-order mode?'],
    },
    {
      q: 'When is removeEldestEntry called and what does it do by default?',
      a: 'It is called by put, putAll and similar methods after a new entry has been inserted (not when an existing key is updated). The eldest entry (the head of the list) is passed in. The default implementation returns false, so nothing is ever removed. If you override it to return true, LinkedHashMap removes that eldest entry.',
      followUps: ['Can you remove a different entry inside removeEldestEntry?', 'What happens if you return true when the map has only one entry?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'By default, in what order does a LinkedHashMap iterate its entries?',
      options: ['Insertion order', 'Sorted order of keys', 'Random order', 'Order of hash codes'], answer: 0,
      explanation: 'The default LinkedHashMap keeps the order in which keys were first inserted.',
      whyWrong: ['', 'Sorted order is TreeMap.', 'The order is predictable, unlike HashMap.', 'Bucket (hash) order is how HashMap often looks, but LinkedHashMap follows its linked list.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Map<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.put("a", 9);
System.out.println(m);`,
      options: ['{b=2, c=3, a=9}', '{a=1, b=2, c=3}', '{a=9, b=2, c=3}', '{a=1, b=2, c=3, a=9}'], answer: 2,
      explanation: 'Putting an existing key replaces the value but keeps the original position in insertion-order mode.',
      whyWrong: ['The key is not moved to the end in insertion-order mode.', 'The value is replaced with 9.', '', 'Keys are unique; there cannot be two entries for "a".'],
    },
    {
      difficulty: 'BASIC', question: 'Which class does LinkedHashMap extend?',
      options: ['TreeMap', 'HashMap', 'AbstractList', 'Hashtable'], answer: 1,
      explanation: 'LinkedHashMap extends HashMap and adds a doubly linked list over the entries.',
      whyWrong: ['TreeMap is a separate red-black tree implementation.', '', 'AbstractList is for lists.', 'Hashtable is a legacy synchronized class and not its parent.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `LinkedHashMap<Integer, String> m =
        new LinkedHashMap<>(16, 0.75f, true);
m.put(1, "x");
m.put(2, "y");
m.put(3, "z");
m.get(1);
System.out.println(m.keySet());`,
      options: ['[1, 2, 3]', '[3, 2, 1]', '[1, 3, 2]', '[2, 3, 1]'], answer: 3,
      explanation: 'The third argument true turns on access order. get(1) moves key 1 to the end.',
      whyWrong: ['That would be insertion order; here accessOrder is true.', 'The list is not reversed.', 'Only key 1 moves, and it moves to the end, not the front.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'When does LinkedHashMap call removeEldestEntry()?',
      options: ['After a new entry is inserted by put/putAll', 'Before every get()', 'Only when the map resizes', 'When the garbage collector runs'], answer: 0,
      explanation: 'It is a hook called after inserting a new mapping. Returning true removes the eldest entry.',
      whyWrong: ['', 'get() never calls it.', 'Resizing is unrelated.', 'The GC does not call map methods.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the average time complexity of get() in a LinkedHashMap?',
      options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 2,
      explanation: 'Lookup uses the inherited hash table, so it is O(1) on average. In access order, moving the entry to the tail is also O(1).',
      whyWrong: ['The linked list is not searched; the hash table is used.', 'O(log n) is TreeMap.', '', 'No sorting happens on get().'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `LinkedHashMap<Integer, String> m =
        new LinkedHashMap<>(16, 0.75f, true);
m.put(1, "a");
m.put(2, "b");
for (Integer k : m.keySet()) {
    m.get(k);
}`,
      options: ['Runs normally, nothing printed', 'Throws ConcurrentModificationException', 'Compilation error', 'Infinite loop'], answer: 1,
      explanation: 'In access-order mode get() is a structural modification (it relinks the entry). Changing the structure during for-each iteration makes the fail-fast iterator throw ConcurrentModificationException.',
      whyWrong: ['It would run normally in insertion-order mode, but here accessOrder is true.', '', 'The code compiles.', 'The fail-fast iterator stops it with an exception.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed (Java 21)?',
      code: `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("b", 2);
m.put("c", 3);
m.putFirst("a", 1);
System.out.println(m + " " + m.reversed());`,
      options: ['{b=2, c=3, a=1} {a=1, c=3, b=2}', 'Compilation error: putFirst does not exist', '{a=1, b=2, c=3} {a=1, b=2, c=3}', '{a=1, b=2, c=3} {c=3, b=2, a=1}'], answer: 3,
      explanation: 'Java 21 SequencedMap adds putFirst(), which places the entry at the front, and reversed(), which returns a reverse-ordered view.',
      whyWrong: ['putFirst puts the entry at the front, not the end.', 'putFirst exists on LinkedHashMap since Java 21.', 'reversed() really reverses the order.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks for the quickest correct LRU cache using only the JDK. What do you write?',
      options: ['Extend LinkedHashMap with accessOrder = true and override removeEldestEntry to return size() > capacity', 'Use a TreeMap sorted by key', 'Use a HashMap and call clear() when it is full', 'Use an ArrayList and remove index 0 on every get'], answer: 0,
      explanation: 'Access order keeps the least recently used entry at the head, and removeEldestEntry evicts it automatically. All operations stay O(1).',
      whyWrong: ['', 'Key order has nothing to do with recency.', 'clear() throws away everything, not just the least recently used entry.', 'Searching and shifting an ArrayList is O(n).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Is an access-ordered LinkedHashMap safe to share between threads if they only call get()?',
      options: ['Yes, get() never modifies a map', 'Yes, LinkedHashMap is synchronized', 'No, in access order get() relinks entries, so it is a write and needs synchronization', 'Only if the keys are Strings'], answer: 2,
      explanation: 'In access-order mode every get() changes the linked list. Concurrent gets can corrupt it. Use Collections.synchronizedMap or a concurrent cache library.',
      whyWrong: ['In access order, get() does modify the internal list.', 'LinkedHashMap is not synchronized.', '', 'Key type does not matter.'],
    },
  ],
  keyDefinitions: [
    { term: 'LinkedHashMap', meaning: 'A HashMap that also keeps a doubly linked list of its entries, giving predictable iteration order.' },
    { term: 'Insertion order', meaning: 'Entries are iterated in the order their keys were first added (default mode).' },
    { term: 'Access order', meaning: 'Entries are iterated from least recently accessed to most recently accessed (accessOrder = true).' },
    { term: 'removeEldestEntry', meaning: 'Protected hook called after each new insertion; return true to remove the eldest (head) entry.' },
    { term: 'LRU cache', meaning: 'Least Recently Used cache: when full, it removes the entry that has not been used for the longest time.' },
    { term: 'SequencedMap', meaning: 'Java 21 interface for maps with a defined order: firstEntry, lastEntry, putFirst, putLast, pollFirstEntry, reversed.' },
  ],
  importantNotes: [
    'Order is insertion order by default; re-putting an existing key does not move it.',
    'Access order only through the constructor LinkedHashMap(capacity, loadFactor, true).',
    'get/put/remove are O(1) average, the same as HashMap; iteration is O(n) in the number of entries.',
    'Allows one null key and many null values, like HashMap.',
    'Not thread-safe. In access order even get() is a write.',
    'removeEldestEntry is called after insertion, so the check is size() > capacity.',
  ],
  quickRevision: [
    'LinkedHashMap = HashMap + doubly linked list (before/after) + head/tail.',
    'Default: insertion order. accessOrder = true: LRU order.',
    'LRU cache = extend LinkedHashMap + super(16, 0.75f, true) + removeEldestEntry → size() > capacity.',
    'Java 21: firstEntry(), lastEntry(), putFirst(), putLast(), reversed().',
    'Need sorted keys? TreeMap. Need order of insertion? LinkedHashMap. Need neither? HashMap.',
  ],
}
