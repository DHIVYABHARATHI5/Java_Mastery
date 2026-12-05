import type { Lesson } from '../types'

export const mapInterface: Lesson = {
  slug: 'm4-map',
  javaVersion: '17+ (Map.of needs 9+, merge/compute need 8+)',
  readMinutes: 22,
  kidExplanation:
    'Think of a school locker room. Every locker has a number painted on the door (the key), and inside it there is a bag (the value). If you know the locker number, you can go straight to the bag without opening every locker. Two lockers can never have the same number, but two lockers can hold the same kind of bag. A Map in Java is that locker room: you store things by a unique label and get them back instantly by that label.',
  simplerExplanation:
    'A Map is like a phone\'s contact list. You type a name (key) and it shows the number (value). Each name appears once; if you save "Mom" again with a new number, the old number is replaced. Another example: a dictionary book. The word is the key and its meaning is the value. You never read the whole dictionary to find one word; you jump straight to the word.',
  definition:
    'java.util.Map<K, V> is an interface that stores key-value pairs (entries). Each key is unique and maps to at most one value; values may repeat. Map is part of the Collections Framework but does NOT extend the Collection interface. Main implementations: HashMap, LinkedHashMap, TreeMap, Hashtable and ConcurrentHashMap.',
  why: [
    'Fast lookup by a label: find a customer by id, a product by SKU, a config value by name, without scanning a whole list.',
    'Counting and grouping: word frequency, orders per customer, employees per department.',
    'Caching: remember the result of an expensive call keyed by its input.',
    'Representing real data that is naturally "name → value": HTTP headers, JSON objects, request parameters, properties files.',
    'Guaranteed uniqueness of keys: putting the same key twice replaces the old value instead of creating a duplicate.',
  ],
  realWorld: {
    title: 'Railway reservation chart',
    text: 'A train chart maps a seat number (key) to a passenger (value). Seat "S4-32" can belong to only one passenger at a time, but two passengers can have the same name. When the ticket checker wants to know who is in S4-32, he does not read every row; he goes straight to that seat. If the seat is reassigned, the new passenger replaces the old one. That is exactly how put(key, value) and get(key) behave.',
  },
  internal: [
    'Map<K, V> is an interface. You always create a concrete class: new HashMap<>(), new LinkedHashMap<>(), new TreeMap<>(), etc. The interface only defines the contract (methods and rules).',
    'Each key-value pair is a Map.Entry<K, V> object with getKey(), getValue() and setValue(). entrySet() returns a Set of these entries.',
    'Map is NOT a Collection because a Collection holds single elements (add(E)), while a Map holds pairs (put(K, V)). Instead, a Map offers three "collection views": keySet() (a Set, since keys are unique), values() (a Collection, since values may repeat) and entrySet() (a Set of entries).',
    'The views are live: removing a key from keySet() removes the entry from the map itself.',
    'HashMap stores entries in an array of buckets chosen by the key\'s hashCode(); get/put are O(1) on average. Iteration order is not guaranteed.',
    'LinkedHashMap is a HashMap plus a doubly linked list through the entries, so it remembers insertion order (or access order, useful for LRU caches).',
    'TreeMap is a Red-Black tree sorted by the keys\' natural order (Comparable) or by a Comparator. get/put/remove are O(log n). It implements SortedMap/NavigableMap (firstKey, floorKey, headMap...).',
    'Since Java 21, LinkedHashMap and TreeMap also implement SequencedMap (firstEntry(), lastEntry(), pollFirstEntry(), reversed()).',
    'Map.of(...) and Map.copyOf(...) (Java 9/10) create unmodifiable maps: put/remove throw UnsupportedOperationException, null keys/values throw NullPointerException, and duplicate keys in Map.of throw IllegalArgumentException. Their iteration order is unspecified.',
  ],
  syntax: {
    code: `Map<String, Integer> map = new HashMap<>();

map.put(key, value);              // add or replace; returns the OLD value (or null)
map.get(key);                     // value, or null if key is absent
map.getOrDefault(key, 0);         // value, or the default if absent
map.containsKey(key);             // true / false
map.containsValue(value);         // true / false (O(n) scan)
map.remove(key);                  // removes entry, returns old value
map.putIfAbsent(key, value);      // only puts when key is absent (or mapped to null)
map.merge(key, 1, Integer::sum);  // absent -> put 1; present -> old + 1
map.compute(key, (k, v) -> ...);  // recompute value; returning null removes key
map.computeIfAbsent(key, k -> new ArrayList<>());

for (Map.Entry<String, Integer> e : map.entrySet()) {
    e.getKey(); e.getValue();
}
map.keySet();  map.values();  map.size();  map.isEmpty();

Map<String, Integer> fixed = Map.of("a", 1, "b", 2);   // unmodifiable`,
    note: 'Declare the variable with the interface type (Map) and choose the implementation on the right side. That way you can switch HashMap to TreeMap by changing one word.',
  },
  example: {
    title: 'Word frequency counter with the most-used Map methods',
    code: `import java.util.*;

public class WordFrequency {
    public static void main(String[] args) {
        String text = "the cat and the dog and the bird";
        Map<String, Integer> freq = new TreeMap<>();
        for (String word : text.split(" ")) {
            freq.merge(word, 1, Integer::sum);
        }
        System.out.println("Frequencies: " + freq);

        System.out.println("get(the) = " + freq.get("the"));
        System.out.println("get(fish) = " + freq.get("fish"));
        System.out.println("getOrDefault(fish, 0) = " + freq.getOrDefault("fish", 0));
        System.out.println("containsKey(cat) = " + freq.containsKey("cat"));

        Integer old = freq.put("cat", 5);
        System.out.println("put(cat, 5) returned " + old);
        freq.putIfAbsent("cat", 100);
        freq.putIfAbsent("fish", 1);
        freq.compute("dog", (k, v) -> v == null ? 1 : v * 10);
        freq.remove("bird");

        for (Map.Entry<String, Integer> e : freq.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }
        System.out.println("keys = " + freq.keySet());
        System.out.println("values = " + freq.values());
        System.out.println("size = " + freq.size());
    }
}`,
    output: `Frequencies: {and=2, bird=1, cat=1, dog=1, the=3}
get(the) = 3
get(fish) = null
getOrDefault(fish, 0) = 0
containsKey(cat) = true
put(cat, 5) returned 1
and -> 2
cat -> 5
dog -> 10
fish -> 1
the -> 3
keys = [and, cat, dog, fish, the]
values = [2, 5, 10, 1, 3]
size = 5`,
    lineByLine: [
      { lines: '1', text: 'Imports Map, TreeMap and the other java.util types.' },
      { lines: '5', text: 'The sentence we want to analyse.' },
      { lines: '6', text: 'Variable type is the interface Map; the object is a TreeMap, so keys are kept in sorted (alphabetical) order. This makes the printed output predictable. With a HashMap the order would not be guaranteed.' },
      { lines: '7', text: 'split(" ") breaks the sentence into words.' },
      { lines: '8', text: 'merge(word, 1, Integer::sum): if the word is new, store 1; if it already exists, store old + 1. One line replaces the classic "if containsKey then get+1 else put 1" block.' },
      { lines: '10', text: 'A Map\'s toString() prints {key=value, ...}.' },
      { lines: '12', text: 'get returns the value for an existing key: 3.' },
      { lines: '13', text: 'get returns null for a missing key. Careful: assigning that null to an int would throw NullPointerException.' },
      { lines: '14', text: 'getOrDefault returns 0 instead of null when the key is absent.' },
      { lines: '15', text: 'containsKey checks presence of a key. On a TreeMap it is O(log n); on a HashMap O(1) on average.' },
      { lines: '17-18', text: 'put on an existing key REPLACES the value and returns the OLD value (1). For a new key, put returns null.' },
      { lines: '19', text: 'putIfAbsent does nothing because "cat" already exists, so cat stays 5.' },
      { lines: '20', text: 'putIfAbsent adds "fish" = 1 because it was absent.' },
      { lines: '21', text: 'compute calculates a new value from the key and current value: dog becomes 1 * 10 = 10. If the lambda returned null, the key would be removed.' },
      { lines: '22', text: 'remove deletes the entry for "bird".' },
      { lines: '24-26', text: 'entrySet() is the best way to loop when you need both key and value: one lookup-free pass over all entries.' },
      { lines: '27-28', text: 'keySet() is a Set of keys (unique). values() is a Collection of values (duplicates allowed).' },
      { lines: '29', text: 'size() counts entries (key-value pairs), not keys plus values.' },
    ],
  },
  execution: [
    'main starts; an empty TreeMap is created and referenced through the Map interface.',
    'The loop visits the words: the, cat, and, the, dog, and, the, bird.',
    'merge("the", 1, sum) → absent → the=1. Later merges on "the" do 1+1=2, then 2+1=3. "and" ends at 2; cat, dog, bird at 1.',
    'TreeMap keeps keys sorted, so printing gives {and=2, bird=1, cat=1, dog=1, the=3}.',
    'get("the") → 3; get("fish") → null; getOrDefault("fish", 0) → 0; containsKey("cat") → true.',
    'put("cat", 5) replaces 1 with 5 and returns 1, which is printed.',
    'putIfAbsent("cat", 100) is ignored (key present). putIfAbsent("fish", 1) inserts fish=1.',
    'compute("dog", ...) receives v=1 and stores 10. remove("bird") deletes bird.',
    'The entrySet loop prints and, cat, dog, fish, the in sorted order with their values.',
    'keySet, values and size are printed: 5 entries remain.',
  ],
  diagram: {
    title: 'Map hierarchy and the three views',
    ascii: `                 Map<K,V>   (NOT a Collection)
                    │
     ┌──────────────┼───────────────┬──────────────────┐
     │              │               │                  │
  HashMap       SortedMap       Hashtable      ConcurrentHashMap
     │              │          (legacy, sync)   (thread-safe)
 LinkedHashMap  NavigableMap
 (insertion /       │
  access order)  TreeMap  (sorted, Red-Black tree)

  One map, three live views:
  ┌───────────────────────────────┐
  │  "and" → 2                    │   keySet()   → Set        [and, cat, the]
  │  "cat" → 5                    │   values()   → Collection [2, 5, 3]
  │  "the" → 3                    │   entrySet() → Set<Map.Entry<K,V>>
  └───────────────────────────────┘

 Implementation  | Order        | null key / value   | Thread-safe       | get/put
 ----------------+--------------+--------------------+-------------------+-------------
 HashMap         | none         | 1 null key, values | no                | O(1) avg
 LinkedHashMap   | insertion    | 1 null key, values | no                | O(1) avg
 TreeMap         | sorted keys  | no null key*       | no                | O(log n)
 Hashtable       | none         | none               | yes (one lock)    | O(1) avg
 ConcurrentHashMap| none        | none               | yes (fine-grained)| O(1) avg
 * TreeMap with natural ordering throws NullPointerException for a null key.`,
  },
  mistakes: [
    { mistake: 'Writing int count = map.get(key); for a key that may be missing.', fix: 'get returns null for missing keys and auto-unboxing null throws NullPointerException. Use getOrDefault(key, 0) or check containsKey first.' },
    { mistake: 'Thinking get(key) == null means the key is absent.', fix: 'In HashMap a key can be mapped to null. Use containsKey(key) when you must tell "absent" from "present with null value".' },
    { mistake: 'Removing entries inside a for-each loop over keySet() or entrySet().', fix: 'That may throw ConcurrentModificationException. Use map.entrySet().removeIf(e -> ...), map.values().removeIf(...), or an explicit Iterator and iterator.remove().' },
    { mistake: 'Looping over keySet() and calling map.get(key) inside to read the value.', fix: 'Iterate entrySet() (or use map.forEach((k, v) -> ...)) to avoid a second lookup for every key.' },
    { mistake: 'Expecting HashMap to print keys in insertion or alphabetical order.', fix: 'HashMap order is not guaranteed. Use LinkedHashMap for insertion order or TreeMap for sorted order.' },
    { mistake: 'Calling put on a map created with Map.of(...).', fix: 'Map.of returns an unmodifiable map: put throws UnsupportedOperationException. Wrap it: new HashMap<>(Map.of(...)).' },
  ],
  realTimeUsage: [
    'Spring Boot REST controllers receive query parameters and headers as maps: @RequestParam Map<String, String> params and @RequestHeader Map<String, String> headers.',
    'Jackson converts JSON objects to Map<String, Object> when there is no DTO, and Spring returns a Map as a JSON object (e.g. an error body {"error": "...", "status": 404}).',
    'Grouping query results: employees.stream().collect(Collectors.groupingBy(Employee::getDept)) returns a Map<String, List<Employee>>, typically a HashMap.',
    'Caching: Spring\'s simple cache (ConcurrentMapCacheManager) stores cached values in a ConcurrentHashMap; hand-written lookup tables (country code → name) are often loaded into a Map at startup.',
    'JPA supports Map-valued associations with @ElementCollection / @MapKey, and application.properties values can be bound to a Map field with @ConfigurationProperties.',
  ],
  interview: [
    {
      q: 'Why does Map not extend the Collection interface?',
      a: 'Collection models a group of single elements with add(E). A Map models pairs with put(K, V); its contract (unique keys, one value per key) does not fit add(E). So Map is a separate root in the framework. It still connects to collections through three views: keySet() (Set), values() (Collection) and entrySet() (Set<Map.Entry>).',
      followUps: ['Why is keySet() a Set but values() a Collection?', 'Are those views copies or live views?'],
    },
    {
      q: 'Compare HashMap, LinkedHashMap, TreeMap, Hashtable and ConcurrentHashMap.',
      a: 'HashMap: hash table, no order, one null key and null values, not thread-safe, O(1) average. LinkedHashMap: HashMap plus a linked list, keeps insertion (or access) order. TreeMap: Red-Black tree, sorted by key, O(log n), no null key with natural ordering. Hashtable: legacy (JDK 1.0), every method synchronized, no nulls. ConcurrentHashMap: thread-safe with fine-grained locking/CAS, no nulls, high concurrency. Default choice: HashMap; need order → LinkedHashMap; need sorting or range queries → TreeMap; shared between threads → ConcurrentHashMap.',
      followUps: ['Which one would you use for an LRU cache?', 'Why does ConcurrentHashMap not allow null?'],
    },
    {
      q: 'What is the best way to iterate over a Map?',
      a: 'Use entrySet() when you need both key and value: for (Map.Entry<K, V> e : map.entrySet()). It visits each entry once. Iterating keySet() and calling get(key) costs an extra lookup per key (O(log n) each on TreeMap). Since Java 8 you can also use map.forEach((k, v) -> ...) or stream over entrySet(). To remove while iterating, use an Iterator or removeIf.',
      followUps: ['What is ConcurrentModificationException?', 'How do you sort a HashMap by its values?'],
    },
    {
      q: 'Explain putIfAbsent, computeIfAbsent and merge.',
      a: 'putIfAbsent(k, v) puts v only if k is absent (or mapped to null), and returns the existing value. computeIfAbsent(k, fn) calls fn only when k is absent and stores the result, which is ideal for grouping: map.computeIfAbsent(dept, d -> new ArrayList<>()).add(emp). merge(k, v, fn) stores v if absent, otherwise stores fn(old, v); merge(word, 1, Integer::sum) is the idiomatic counter. For all of them, a function returning null removes (or does not add) the mapping.',
      followUps: ['Why is putIfAbsent(k, new ArrayList<>()) wasteful compared with computeIfAbsent?', 'Are these operations atomic on ConcurrentHashMap?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about a Map is correct?',
      options: ['Keys can repeat; values must be unique', 'Keys must be unique; values can repeat', 'Both keys and values must be unique', 'Neither keys nor values need to be unique'], answer: 1,
      explanation: 'Each key maps to exactly one value, so keys are unique. Different keys can hold the same value.',
      whyWrong: ['It is the other way around.', '', 'Values are allowed to repeat (two students can both score 90).', 'Keys must be unique; putting an existing key replaces its value.'],
    },
    {
      difficulty: 'BASIC', question: 'Does java.util.Map extend java.util.Collection?',
      options: ['Yes, directly', 'Yes, through Set', 'No, Map is a separate interface hierarchy', 'Only HashMap extends Collection'], answer: 2,
      explanation: 'Map stores pairs, Collection stores single elements. Map is its own root and offers keySet(), values() and entrySet() as collection views.',
      whyWrong: ['Map has no add(E); it cannot be a Collection.', 'keySet() returns a Set, but Map itself is not a Set.', '', 'No Map implementation is a Collection.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
System.out.println(m.get("b"));`,
      options: ['null', '0', 'NoSuchElementException', 'Compilation error'], answer: 0,
      explanation: 'get returns null when the key is absent. It does not throw.',
      whyWrong: ['', 'No default is used with get; use getOrDefault("b", 0) for that.', 'Map.get never throws for a missing key.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Map<String, Integer> m = new HashMap<>();
m.put("x", 1);
System.out.println(m.put("x", 2) + " " + m.get("x"));`,
      options: ['null 2', '2 2', '1 1', '1 2'], answer: 3,
      explanation: 'put on an existing key replaces the value and returns the OLD value (1). Afterwards get("x") is 2.',
      whyWrong: ['put returns null only when the key was new.', 'put returns the previous value, not the new one.', 'The value is replaced, so get returns 2.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'You need keys automatically kept in sorted order and want floorKey()/headMap(). Which implementation?',
      options: ['HashMap', 'LinkedHashMap', 'TreeMap', 'Hashtable'], answer: 2,
      explanation: 'TreeMap is a Red-Black tree implementing NavigableMap, so keys are sorted and range methods are available (O(log n)).',
      whyWrong: ['HashMap has no order at all.', 'LinkedHashMap keeps insertion order, not sorted order.', '', 'Hashtable has no order and no navigation methods.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Map<String, Integer> m = new TreeMap<>();
for (String w : "a b a c a".split(" ")) {
    m.merge(w, 1, Integer::sum);
}
System.out.println(m);`,
      options: ['{a=3, b=1, c=1}', '{a=1, b=1, c=1}', '{a=3}', '[a, b, c]'], answer: 0,
      explanation: 'merge stores 1 for a new key and old + 1 otherwise. "a" appears 3 times. TreeMap prints keys sorted.',
      whyWrong: ['', 'merge adds to the existing count; it does not overwrite with 1.', 'b and c are also stored.', 'A Map prints as {key=value}, not as a list.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Map<String, Integer> m = Map.of("a", 1, "a", 2);
System.out.println(m);`,
      options: ['{a=2}', '{a=1}', 'Compilation error', 'IllegalArgumentException at runtime'], answer: 3,
      explanation: 'Map.of rejects duplicate keys with IllegalArgumentException ("duplicate key: a"). It also rejects null keys/values with NullPointerException.',
      whyWrong: ['Map.of does not overwrite like put does.', 'It does not keep the first value either.', 'The compiler cannot detect duplicate keys; the call compiles.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
m.compute("a", (k, v) -> null);
System.out.println(m.containsKey("a") + " " + m.size());`,
      options: ['true 1', 'false 0', 'true 0', 'NullPointerException'], answer: 1,
      explanation: 'If the remapping function of compute returns null, the mapping is removed.',
      whyWrong: ['compute does not store null as a value; it removes the key.', '', 'If the key were present, size would be 1.', 'Returning null from the function is allowed and means "remove".'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the simplest correct base for an LRU (least-recently-used) cache?',
      options: ['LinkedHashMap with accessOrder = true and removeEldestEntry overridden', 'TreeMap sorted by key', 'Hashtable because it is synchronized', 'HashMap with a counter field'], answer: 0,
      explanation: 'new LinkedHashMap<>(16, 0.75f, true) moves an entry to the end on every access; overriding removeEldestEntry to return size() > capacity evicts the least recently used entry.',
      whyWrong: ['', 'Sorting by key says nothing about recent use.', 'Synchronization is unrelated to eviction order.', 'HashMap has no ordering to find the least recently used entry cheaply.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which line safely removes all entries whose value is 0 from a HashMap<String, Integer> m?',
      options: ['for (String k : m.keySet()) if (m.get(k) == 0) m.remove(k);', 'for (Map.Entry<String, Integer> e : m.entrySet()) if (e.getValue() == 0) m.remove(e.getKey());', 'm.keySet().clear();', 'm.values().removeIf(v -> v == 0);'], answer: 3,
      explanation: 'values() is a live view; removeIf on it removes the matching entries from the map safely. entrySet().removeIf(e -> e.getValue() == 0) also works.',
      whyWrong: ['Modifying the map during a for-each over keySet() may throw ConcurrentModificationException.', 'Same problem: structural change during for-each iteration.', 'That removes every entry, not just the zeros.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Map<K, V>', meaning: 'Interface for key-value pairs with unique keys; not a subtype of Collection.' },
    { term: 'Map.Entry<K, V>', meaning: 'One key-value pair inside a map; returned by entrySet().' },
    { term: 'keySet() / values() / entrySet()', meaning: 'Live views of the keys (Set), values (Collection) and entries (Set).' },
    { term: 'merge', meaning: 'Put a value if absent, otherwise combine it with the old value using a function.' },
    { term: 'Unmodifiable map', meaning: 'Map.of / Map.copyOf result; any change throws UnsupportedOperationException; no nulls.' },
    { term: 'NavigableMap', meaning: 'Sorted map with navigation methods (floorKey, ceilingKey, headMap, tailMap); TreeMap implements it.' },
  ],
  importantNotes: [
    'put returns the previous value (or null). get returns null for a missing key.',
    'Map is not a Collection. You cannot pass a Map where a Collection is expected.',
    'HashMap order is not guaranteed; LinkedHashMap = insertion order; TreeMap = sorted.',
    'HashMap allows one null key and many null values; Hashtable and ConcurrentHashMap allow neither; TreeMap (natural order) rejects null keys.',
    'Map.of: unmodifiable, no nulls, no duplicate keys, unspecified order. Up to 10 pairs; use Map.ofEntries for more.',
    'Keys used in a HashMap must implement equals() and hashCode() consistently; TreeMap keys must be Comparable or you must pass a Comparator.',
  ],
  quickRevision: [
    'Map = unique keys → values. Core methods: put, get, getOrDefault, containsKey, remove, putIfAbsent, merge, compute, computeIfAbsent.',
    'Iterate with entrySet() (or forEach). Remove while iterating with removeIf or Iterator.remove().',
    'HashMap O(1) avg | LinkedHashMap ordered O(1) avg | TreeMap sorted O(log n) | Hashtable legacy | ConcurrentHashMap for threads.',
    'Word count idiom: map.merge(word, 1, Integer::sum). Grouping idiom: map.computeIfAbsent(k, x -> new ArrayList<>()).add(v).',
  ],
}
