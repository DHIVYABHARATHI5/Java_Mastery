import type { Lesson } from '../types'

export const hashMap: Lesson = {
  slug: 'm4-hashmap',
  javaVersion: '17+ (example uses a record as a key; records need 16+)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a big cupboard with many numbered boxes. When you want to keep your toy car, a magic rule looks at the word "car" and says "box number 5". Next time you want the car, the same rule says "box 5" again, so you open only that box. You never search the whole cupboard. A HashMap is that cupboard: it uses a rule (the hash) on the key to decide which box (bucket) to use, so storing and finding things is super fast.',
  simplerExplanation:
    'A HashMap is like a coat check counter at a wedding hall. You give your coat and get a token number (key). Later you show the token and the attendant goes straight to the right hook. If you give a second coat with the same token, it replaces the first one. Another example: a mobile number saved in your phone. Saving "Ravi" again with a new number overwrites the old number; there is still only one "Ravi".',
  definition:
    'java.util.HashMap<K, V> is the most used Map implementation. It stores key-value pairs in a hash table, gives O(1) average time for get, put, containsKey and remove, allows one null key and any number of null values, does not guarantee any iteration order, and is not synchronized (not thread-safe).',
  why: [
    'It is the fastest general-purpose Map: constant time on average, regardless of how many entries it has.',
    'It is the default answer whenever you need "look something up by id/name/code".',
    'Counting, grouping and de-duplicating data becomes one line with merge and computeIfAbsent.',
    'It is the building block of HashSet (a HashSet is a HashMap whose values are a dummy object).',
    'Frameworks use it everywhere: JSON objects, request attributes, caches, configuration.',
  ],
  realWorld: {
    title: 'Library catalogue by ISBN',
    text: 'A library stores books by ISBN. Given an ISBN, the librarian\'s system jumps straight to the shelf record: that is get(isbn). Adding a new copy of an existing ISBN updates that record instead of creating a second one: that is put overwriting a value. If two different book objects carry the same ISBN, the system must treat them as the same key, which is exactly why a key class must implement equals() and hashCode() correctly.',
  },
  internal: [
    'HashMap keeps an array of buckets. For each key it calls key.hashCode(), mixes the bits, and picks a bucket index from it. (The full mechanism is covered in the next lesson, "Internal Working of HashMap".)',
    'Lookup works in two steps: hashCode() finds the bucket, then equals() finds the exact key inside that bucket. So BOTH methods matter for keys.',
    'Contract: if a.equals(b) is true, then a.hashCode() must equal b.hashCode(). If you override equals but not hashCode, two "equal" keys usually land in different buckets and get() returns null.',
    'Object\'s default equals() compares references (same object), and default hashCode() is identity-based. A key class without overrides only matches the exact same instance.',
    'String, Integer, Long, enums and records are excellent keys: they are immutable and have correct equals/hashCode. Records generate both automatically from their components.',
    'A null key is allowed and always goes to bucket 0 (its hash is treated as 0). There can be only one null key because keys are unique.',
    'put(key, value) returns the previous value for that key, or null if there was none (or if the previous value was null).',
    'HashMap is not thread-safe. Concurrent put calls can lose updates or corrupt the structure. Its iterators are fail-fast: changing the map structurally while iterating (other than via the iterator) throws ConcurrentModificationException on a best-effort basis.',
    'Constructors: new HashMap<>() (capacity 16, load factor 0.75), new HashMap<>(initialCapacity), new HashMap<>(initialCapacity, loadFactor), new HashMap<>(otherMap). Java 19 added HashMap.newHashMap(expectedSize), which sizes the table so expectedSize entries fit without resizing.',
  ],
  syntax: {
    code: `Map<String, Integer> stock = new HashMap<>();
stock.put("apple", 10);                 // returns null (new key)
stock.put("apple", 25);                 // returns 10 (old value), overwrites
stock.get("apple");                     // 25
stock.getOrDefault("mango", 0);         // 0
stock.merge("apple", 5, Integer::sum);  // 30

Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent("A", k -> new ArrayList<>()).add("Asha");

// key class: immutable + equals/hashCode (a record does both)
record EmpId(String dept, int no) { }
Map<EmpId, String> byId = new HashMap<>();`,
    note: 'Program to the interface: Map<K, V> map = new HashMap<>(). Use an immutable key type with proper equals() and hashCode().',
  },
  example: {
    title: 'Overwriting, null key, custom keys and grouping',
    code: `import java.util.*;

public class HashMapDemo {
    static class BadKey {
        String id;
        BadKey(String id) { this.id = id; }
    }

    record EmpId(String dept, int no) { }

    public static void main(String[] args) {
        Map<String, Integer> stock = new HashMap<>();
        System.out.println(stock.put("apple", 10));
        System.out.println(stock.put("apple", 25));
        System.out.println("apple = " + stock.get("apple"));

        stock.put(null, 0);
        stock.put(null, 7);
        System.out.println("null key = " + stock.get(null) + ", size = " + stock.size());

        Map<BadKey, String> bad = new HashMap<>();
        bad.put(new BadKey("E1"), "Asha");
        System.out.println("BadKey lookup: " + bad.get(new BadKey("E1")));

        Map<EmpId, String> good = new HashMap<>();
        good.put(new EmpId("IT", 1), "Asha");
        System.out.println("EmpId lookup: " + good.get(new EmpId("IT", 1)));

        String[] names = {"Asha", "Ravi", "Anil", "Bala", "Arun"};
        Map<Character, List<String>> byLetter = new HashMap<>();
        for (String n : names) {
            byLetter.computeIfAbsent(n.charAt(0), k -> new ArrayList<>()).add(n);
        }
        System.out.println("A -> " + byLetter.get('A'));
        System.out.println("B -> " + byLetter.get('B'));
        System.out.println("Z -> " + byLetter.getOrDefault('Z', List.of()));
    }
}`,
    output: `null
10
apple = 25
null key = 7, size = 2
BadKey lookup: null
EmpId lookup: Asha
A -> [Asha, Anil, Arun]
B -> [Bala]
Z -> []`,
    lineByLine: [
      { lines: '4-7', text: 'BadKey does NOT override equals() or hashCode(). Two BadKey objects with the same id are still "different" keys.' },
      { lines: '9', text: 'A record automatically gets a constructor, accessors, equals(), hashCode() and toString() based on dept and no. It is also immutable: a perfect HashMap key.' },
      { lines: '12', text: 'Create an empty HashMap (default capacity 16, load factor 0.75).' },
      { lines: '13', text: 'First put of "apple": the key is new, so put returns null, which is printed.' },
      { lines: '14', text: 'Second put of "apple": the value 10 is overwritten with 25 and the OLD value 10 is returned and printed.' },
      { lines: '15', text: 'Only one "apple" entry exists, holding 25.' },
      { lines: '17-18', text: 'HashMap allows one null key. The second put(null, 7) overwrites the first.' },
      { lines: '19', text: 'get(null) returns 7. size is 2: "apple" and null.' },
      { lines: '21-23', text: 'Lookup with a NEW BadKey("E1") object fails: its identity hashCode differs, and default equals compares references. Result: null, even though the "same" id was stored.' },
      { lines: '25-27', text: 'With the record EmpId, a new EmpId("IT", 1) has the same hashCode and is equals() to the stored key, so the lookup finds "Asha".' },
      { lines: '29-30', text: 'Group names by their first letter into Map<Character, List<String>>.' },
      { lines: '31-33', text: 'computeIfAbsent creates the list only the first time a letter is seen, then returns the list so we can add() to it. No if/else needed.' },
      { lines: '34-35', text: 'We read specific keys with get instead of printing the whole map, because HashMap iteration order is not guaranteed. Each list keeps the order names were added.' },
      { lines: '36', text: 'getOrDefault returns an empty immutable list for a letter with no names, avoiding null checks.' },
    ],
  },
  execution: [
    'stock.put("apple", 10): "apple".hashCode() picks a bucket; it is empty, a new entry is stored, null is returned → prints "null".',
    'stock.put("apple", 25): same hash → same bucket; equals() finds the existing "apple"; value replaced; 10 returned → prints "10".',
    'get("apple") → 25.',
    'put(null, 0) stores the null key in bucket 0; put(null, 7) replaces its value. size = 2.',
    'bad.put(new BadKey("E1"), ...) stores key object #1. bad.get(new BadKey("E1")) uses key object #2 with a different identity hash, so it searches a different bucket (or fails equals) → null.',
    'good.put(new EmpId("IT", 1), ...) and good.get(new EmpId("IT", 1)) compute the same record hashCode and equals() is true → "Asha".',
    'Loop: "Asha" → creates list for A, adds Asha. "Ravi" → list for R. "Anil" → existing A list. "Bala" → list for B. "Arun" → A list.',
    'Prints A → [Asha, Anil, Arun], B → [Bala], Z → [] (default).',
  ],
  animation: 'hashmap',
  diagram: {
    title: 'How hashCode() and equals() find a key',
    ascii: `   put("apple", 25)
        │
        ▼
   "apple".hashCode() ──► mix bits ──► index = 1
                                         │
   table (buckets)                       ▼
   ┌───┬──────────────────────────────────────────┐
   │ 0 │ [null → 7]                                │  null key lives in bucket 0
   │ 1 │ ["apple" → 25]                            │  equals("apple") → overwrite
   │ 2 │                                           │
   │ 3 │ [EmpId(IT,1) → Asha]                      │
   │ . │                                           │
   │15 │                                           │
   └───┴──────────────────────────────────────────┘

   BadKey without equals/hashCode:
     new BadKey("E1")  #1  hash = 0x1b6d3586 ──► bucket 6   (stored here)
     new BadKey("E1")  #2  hash = 0x4554617c ──► bucket 12  (searched here) → null

   Rule:  a.equals(b)  ==>  a.hashCode() == b.hashCode()
   (bucket numbers above are illustrative; real ones depend on the hash)`,
  },
  mistakes: [
    { mistake: 'Using a class as a key without overriding equals() and hashCode().', fix: 'Override both (IDE-generate them, use Objects.hash) or use a record. Otherwise only the exact same instance can find the entry.' },
    { mistake: 'Overriding equals() but forgetting hashCode().', fix: 'Equal objects must have equal hash codes. Always override them together, using the same fields.' },
    { mistake: 'Changing a key object (e.g. a mutable List or an entity\'s field used in hashCode) after putting it into the map.', fix: 'The entry stays in the old bucket and becomes unreachable via get. Use immutable keys (String, Integer, records, enums) or remove the entry before mutating and put it back after.' },
    { mistake: 'Sharing one HashMap between threads (e.g. a field in a Spring singleton bean) and calling put from many requests.', fix: 'HashMap is not thread-safe: updates can be lost. Use ConcurrentHashMap and its atomic methods (merge, compute, putIfAbsent).' },
    { mistake: 'Writing map.put(k, map.get(k) + 1) for counting.', fix: 'Throws NullPointerException for a new key. Use map.merge(k, 1, Integer::sum) or getOrDefault(k, 0) + 1.' },
    { mistake: 'Relying on the printed order of a HashMap in tests or output.', fix: 'Order is not guaranteed and can change when the map resizes or between Java versions. Use LinkedHashMap or TreeMap when order matters.' },
  ],
  realTimeUsage: [
    'Spring Boot error handlers often build a response body as Map<String, Object> body = new HashMap<>(); body.put("timestamp", ...); body.put("message", ...); and Jackson serializes it to JSON.',
    'Collectors.groupingBy and Collectors.toMap (used heavily in service layers to turn a List<Entity> into a lookup Map<Long, Entity>) produce a HashMap by default.',
    'Avoiding N+1 lookups: load all related rows once with a JPA query, put them into a HashMap keyed by id, then join in memory.',
    'Hibernate\'s persistence context (first-level cache) keeps managed entities in hash-based maps keyed by entity type and id, which is why entity equals()/hashCode() design matters (base them on a business key or an id with care, never on mutable fields that change after persisting).',
    'Singleton Spring beans that need a shared in-memory cache use ConcurrentHashMap instead of HashMap, because the bean is called from many request threads at once.',
  ],
  interview: [
    {
      q: 'Why must you override both equals() and hashCode() for a HashMap key?',
      a: 'HashMap uses hashCode() to choose the bucket and equals() to find the exact key inside it. If two logically equal keys return different hash codes, the lookup goes to the wrong bucket and get() returns null; you can even end up with "duplicate" keys. If hashCode is fine but equals is not overridden, the right bucket is found but equals compares references and fails. The contract: equal objects must have equal hash codes (unequal objects may share a hash code, that is just a collision).',
      followUps: ['What happens if hashCode() always returns 1?', 'How do records help here?', 'How should you write equals/hashCode for a JPA entity?'],
    },
    {
      q: 'What happens if you mutate a key after putting it into a HashMap?',
      a: 'The entry was placed in a bucket using the old hash. After mutation, the key\'s hashCode changes, so get(key) searches a different bucket and returns null; a lookup with an object equal to the old state goes to the right bucket but equals() fails. The entry is effectively lost (a memory leak) while still counted in size(). That is why keys should be immutable: String, wrapper types, enums, records.',
      followUps: ['Why is String the most popular key type?', 'Does the same problem apply to HashSet?'],
    },
    {
      q: 'How many null keys and null values can a HashMap hold?',
      a: 'One null key (keys are unique, and null is stored in bucket 0 with hash 0) and any number of null values. Hashtable and ConcurrentHashMap allow neither; TreeMap with natural ordering rejects a null key. Because values can be null, get(k) == null is ambiguous, so use containsKey(k) to check presence.',
      followUps: ['Why does ConcurrentHashMap reject nulls?', 'What does put return when the old value was null?'],
    },
    {
      q: 'Is HashMap thread-safe? What should you use instead?',
      a: 'No. Concurrent writes can lose updates, and simultaneous resizing can leave the structure inconsistent. Options: ConcurrentHashMap (the right choice: fine-grained locking, lock-free reads, atomic merge/compute/putIfAbsent), Collections.synchronizedMap(map) (one lock for every call, and you must lock manually while iterating), or the legacy Hashtable (discouraged). For read-only data built once, an unmodifiable Map.copyOf is safe to share.',
      followUps: ['Is "if (!map.containsKey(k)) map.put(k, v)" safe on ConcurrentHashMap?', 'What is a fail-fast iterator?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How many null keys can a HashMap contain?',
      options: ['None', 'Exactly one', 'Unlimited', 'Two'], answer: 1,
      explanation: 'Keys are unique and null is a valid key, so at most one null key. Null values are unlimited.',
      whyWrong: ['That is Hashtable/ConcurrentHashMap.', '', 'Keys are unique; a second put(null, v) overwrites.', 'There is nothing special about two.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Map<String, Integer> h = new HashMap<>();
h.put("a", 1);
h.put("a", 2);
System.out.println(h.size());`,
      options: ['2', '0', '1', 'Compilation error'], answer: 2,
      explanation: 'The second put overwrites the value of the existing key "a". There is still one entry.',
      whyWrong: ['Duplicate keys are not stored twice.', 'One entry exists.', '', 'The code is valid.'],
    },
    {
      difficulty: 'BASIC', question: 'What order does HashMap iterate its entries in?',
      options: ['No guaranteed order', 'Insertion order', 'Sorted by key', 'Reverse insertion order'], answer: 0,
      explanation: 'HashMap order depends on hash values and table size and can change after a resize. Use LinkedHashMap or TreeMap for a defined order.',
      whyWrong: ['', 'That is LinkedHashMap.', 'That is TreeMap.', 'No Map does this by default.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'P does not override equals() or hashCode(). What is printed?',
      code: `class P {
    String id;
    P(String id) { this.id = id; }
}
Map<P, String> pm = new HashMap<>();
pm.put(new P("1"), "x");
System.out.println(pm.get(new P("1")));`,
      options: ['x', 'null', 'Compilation error', 'ClassCastException'], answer: 1,
      explanation: 'The second P is a different object. Default hashCode/equals are identity-based, so it does not match the stored key.',
      whyWrong: ['That would require equals and hashCode based on id.', '', 'Any object can be a key; it compiles.', 'No casting happens here.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Map<String, String> s = new HashMap<>();
System.out.println(s.put("k", "v1"));
System.out.println(s.put("k", "v2"));`,
      options: ['null then v1', 'v1 then v2', 'null then null', 'v1 then v1'], answer: 0,
      explanation: 'put returns the previous value: null for a new key, then "v1" when it is overwritten by "v2".',
      whyWrong: ['', 'put returns the OLD value, not the value just stored.', 'The second call has a previous value, v1.', 'The first call has no previous value.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Q overrides equals() (comparing id) but NOT hashCode(). What is the most likely output?',
      code: `Map<Q, String> qm = new HashMap<>();
qm.put(new Q("1"), "x");
System.out.println(qm.get(new Q("1")) + " " + qm.size());`,
      options: ['x 1', 'x 2', 'null 1', 'Compilation error'], answer: 2,
      explanation: 'The two Q objects have different identity hash codes, so HashMap looks in a different bucket (and even compares hashes before calling equals). get returns null. The broken contract makes lookups fail.',
      whyWrong: ['equals is never reached with a matching hash, so the lookup fails.', 'Only one put happened, so size is 1.', '', 'The code compiles; the bug shows only at runtime.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<Integer> key = new ArrayList<>(List.of(1));
Map<List<Integer>, String> lm = new HashMap<>();
lm.put(key, "x");
key.add(2);
System.out.println(lm.get(key) + " " + lm.containsKey(List.of(1)) + " " + lm.size());`,
      options: ['x true 1', 'null true 1', 'x false 1', 'null false 1'], answer: 3,
      explanation: 'List.hashCode depends on its contents. After key.add(2) the hash changes, so get(key) searches another bucket → null. List.of(1) finds the old bucket, but equals fails because the stored list is now [1, 2] → false. The entry is still counted → 1.',
      whyWrong: ['The mutated key no longer matches its bucket.', 'List.of(1) is not equal to [1, 2].', 'get(key) uses the new hash and misses.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Map<Integer, List<String>> byLen = new HashMap<>();
for (String w : List.of("cat", "dog", "horse", "ant")) {
    byLen.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w);
}
System.out.println(byLen.get(3) + " " + byLen.get(4));`,
      options: ['[cat, dog, ant] []', '[cat, dog, ant] null', '[ant, cat, dog] null', 'NullPointerException'], answer: 1,
      explanation: 'Words of length 3 are added to the same list in encounter order. No word has length 4, so get(4) returns null (computeIfAbsent was never called for 4).',
      whyWrong: ['get does not create an empty list; only computeIfAbsent does.', '', 'The list keeps insertion order; it is not sorted.', 'computeIfAbsent always returns a non-null list here, so add() is safe.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring singleton service keeps a request counter in a HashMap field updated by many threads. What is the right fix?',
      options: ['Make the field static', 'Make the field final', 'Use LinkedHashMap', 'Use ConcurrentHashMap and merge(key, 1, Integer::sum)'], answer: 3,
      explanation: 'ConcurrentHashMap is thread-safe and merge is atomic per key, so no increments are lost.',
      whyWrong: ['static changes sharing, not thread safety.', 'final only fixes the reference, not the map\'s contents.', 'LinkedHashMap is no more thread-safe than HashMap.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is String the most common HashMap key type?',
      options: ['Strings are stored in the String pool, so lookups skip hashing', 'String is the only type allowed as a key', 'It is immutable, has correct equals/hashCode, and caches its hash code', 'Strings are always placed in bucket 0'], answer: 2,
      explanation: 'Immutability means the hash never changes after insertion; String overrides equals/hashCode by content and caches the computed hash in a field.',
      whyWrong: ['The pool is unrelated; hashing still happens (but the result is cached).', 'Any object can be a key.', '', 'Only the null key goes to bucket 0 by rule.'],
    },
  ],
  keyDefinitions: [
    { term: 'HashMap', meaning: 'Hash-table Map: O(1) average operations, no order, one null key, not thread-safe.' },
    { term: 'hashCode()', meaning: 'int computed from an object, used to choose the bucket.' },
    { term: 'equals()', meaning: 'Logical equality check used to find the exact key inside a bucket.' },
    { term: 'equals/hashCode contract', meaning: 'Equal objects must return the same hashCode; the reverse is not required.' },
    { term: 'Collision', meaning: 'Different keys landing in the same bucket; handled internally, but too many slow the map down.' },
    { term: 'computeIfAbsent', meaning: 'Creates and stores a value only when the key is missing, then returns the value; used for grouping.' },
    { term: 'Fail-fast iterator', meaning: 'Throws ConcurrentModificationException if the map is structurally modified during iteration (best effort).' },
  ],
  importantNotes: [
    'put overwrites and returns the old value; a new key returns null.',
    'One null key, unlimited null values.',
    'Keys need consistent equals() and hashCode(); prefer immutable keys (String, Integer, enum, record).',
    'Never mutate a field used in hashCode while the object is a key in a map.',
    'Not thread-safe. Use ConcurrentHashMap for shared mutable maps.',
    'Average O(1); iteration order not guaranteed.',
  ],
  quickRevision: [
    'HashMap = hashCode() picks bucket → equals() picks key.',
    'Override equals and hashCode together, or use a record.',
    'Counting: merge(k, 1, Integer::sum). Grouping: computeIfAbsent(k, x -> new ArrayList<>()).add(v). Safe read: getOrDefault.',
    'Threads → ConcurrentHashMap. Order → LinkedHashMap / TreeMap.',
  ],
}
