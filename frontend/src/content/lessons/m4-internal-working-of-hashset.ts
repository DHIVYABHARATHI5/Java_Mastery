import type { Lesson } from '../types'

export const internalWorkingOfHashSet: Lesson = {
  slug: 'm4-internal-working-of-hashset',
  javaVersion: 'Java 8+ (treeified buckets)',
  readMinutes: 24,
  kidExplanation:
    'Imagine a post office with 16 pigeon-hole boxes. When a letter arrives, the postman reads the house number, does a quick sum on it, and the answer tells him which box to drop it in. Before dropping it, he looks inside that box: if the exact same letter is already there, he throws the copy away. A HashSet is secretly that post office. The letter is your element, the quick sum is hashCode(), the box is a bucket, and "is it the exact same letter?" is equals(). Behind the scenes, HashSet even borrows the post office of its big brother, HashMap.',
  simplerExplanation:
    'A HashSet does not do the work itself. It keeps a HashMap inside and puts each element in as a map key, with a fake value next to it. Map keys can never repeat, so set elements can never repeat. Another example: a cloakroom at a wedding. Your coat (element) gets a token number (hashCode) that tells the attendant which rack (bucket) to use. When someone hands over a coat, the attendant goes to that rack and checks whether this exact coat is already hanging there (equals). If you secretly swap the token number after hanging the coat, the attendant will look on the wrong rack and never find it. That is what happens when you change an object after adding it to a HashSet.',
  definition:
    'HashSet is implemented as a thin wrapper around a HashMap<E, Object>. Every element is stored as a key, and the value is a single shared dummy object named PRESENT. add(e) is simply map.put(e, PRESENT) == null, contains(o) is map.containsKey(o), and remove(o) is map.remove(o) == PRESENT. So the uniqueness, hashing, buckets, resizing and treeification of HashSet are all HashMap\'s behaviour.',
  why: [
    'Interviewers love this question: "How does HashSet make sure there are no duplicates?" The answer is "it uses HashMap keys".',
    'Understanding the flow (hashCode → bucket → equals) explains why equals() and hashCode() must be overridden together.',
    'It explains performance: O(1) average, O(log n) worst case per treeified bucket since Java 8, and why a bad hashCode makes everything slow.',
    'It explains a real production bug: changing a field used in hashCode() after adding the object makes it impossible to find or remove.',
    'The same knowledge applies to HashMap keys, LinkedHashSet and JPA entities stored in Sets.',
  ],
  realWorld: {
    title: 'A hotel key-card rack',
    text: 'The front desk has a rack with numbered slots. Room 305\'s card goes into slot 305 % 16 = 1. When a guest says "I am in 305", the receptionist looks only in slot 1, and then compares room numbers on the few cards in it. That is hashing (slot) plus equality (room number). If someone erases a card and writes a new room number on it while it is in the rack, the receptionist will look in the wrong slot and say "No card found", even though the card is physically there.',
  },
  internal: [
    'Fields in java.util.HashSet: private transient HashMap<E,Object> map; and private static final Object PRESENT = new Object();',
    'Constructors create the map: new HashSet<>() → new HashMap<>() (capacity 16, load factor 0.75, bucket array created lazily on the first put). new HashSet<>(collection) sizes the map to fit the collection.',
    'add(e) → map.put(e, PRESENT). HashMap.put returns the previous value for that key: null if the key was new, PRESENT if it already existed. So add returns true only for a new element.',
    'Step 1 (hash): HashMap computes h = e.hashCode() and spreads it: hash = h ^ (h >>> 16). This mixes the high bits into the low bits, because only the low bits pick the bucket. null always gets hash 0.',
    'Step 2 (bucket): index = (n - 1) & hash, where n is the table length (always a power of two). For n = 16 this keeps the lowest 4 bits.',
    'Step 3 (empty bucket): if table[index] is empty, a new Node(hash, e, PRESENT) is placed there.',
    'Step 4 (collision check): otherwise each node in the bucket is checked: node.hash == hash && (node.key == e || e.equals(node.key)). If one matches, it is a duplicate: the value is replaced (PRESENT by PRESENT), the old key is kept, and put returns PRESENT → add returns false.',
    'Step 5 (new node in a busy bucket): if no node matches, a new node is appended to the end of the bucket\'s linked list (Java 8+ uses tail insertion). If the list reaches 8 nodes (TREEIFY_THRESHOLD) and the table has at least 64 buckets (MIN_TREEIFY_CAPACITY), the bucket becomes a red-black tree; if the table is smaller, it is resized instead. A tree bucket shrinks back to a list at 6 nodes or fewer (UNTREEIFY_THRESHOLD) during a resize.',
    'Step 6 (resize): after inserting, if ++size > threshold (capacity × load factor, 12 for 16), the table doubles. Each node either stays at the same index or moves to index + oldCapacity, decided by one extra bit of its stored hash. The hash is stored in each node, so hashCode() is not called again.',
    'contains(o) repeats steps 1–4 without inserting. remove(o) finds the node the same way and unlinks it; it returns true if the old value was PRESENT.',
    'Mutation danger: the node stores the hash computed at insertion time. If you change a field used in hashCode() afterwards, a lookup computes a new hash, goes to a different bucket (or fails the stored-hash check), and cannot find the element. It is still inside the set, so size() counts it and iteration shows it, but contains() and remove() fail.',
  ],
  syntax: {
    code: `// Simplified from the JDK source of java.util.HashSet
public class HashSet<E> extends AbstractSet<E> implements Set<E>, Cloneable, Serializable {
    private transient HashMap<E, Object> map;
    private static final Object PRESENT = new Object();

    public HashSet()                 { map = new HashMap<>(); }
    public boolean add(E e)          { return map.put(e, PRESENT) == null; }
    public boolean contains(Object o){ return map.containsKey(o); }
    public boolean remove(Object o)  { return map.remove(o) == PRESENT; }
    public int size()                { return map.size(); }
    public Iterator<E> iterator()    { return map.keySet().iterator(); }
}`,
    note: 'This is a shortened view of the real class to show the idea; the real one has more constructors and methods.',
  },
  example: {
    title: 'A mini HashSet on top of HashMap, bucket calculation and the mutation bug',
    code: `import java.util.*;

public class HashSetInternals {
    static class MiniHashSet<E> {
        private static final Object PRESENT = new Object();
        private final HashMap<E, Object> map = new HashMap<>();

        boolean add(E e) { return map.put(e, PRESENT) == null; }
        boolean contains(Object o) { return map.containsKey(o); }
        boolean remove(Object o) { return map.remove(o) == PRESENT; }
        int size() { return map.size(); }
    }

    static class Emp {
        String name;
        Emp(String name) { this.name = name; }
        @Override public boolean equals(Object o) {
            return o instanceof Emp other && name.equals(other.name);
        }
        @Override public int hashCode() { return name.hashCode(); }
    }

    public static void main(String[] args) {
        MiniHashSet<String> set = new MiniHashSet<>();
        System.out.println(set.add("Java"));
        System.out.println(set.add("Java"));
        System.out.println(set.contains("Java") + " size=" + set.size());

        int h = "Java".hashCode();
        int spread = h ^ (h >>> 16);
        int bucket = spread & (16 - 1);
        System.out.println("hashCode=" + h + " bucket=" + bucket);

        Set<Emp> emps = new HashSet<>();
        Emp e = new Emp("Asha");
        emps.add(e);
        e.name = "Priya";
        System.out.println(emps.contains(e));
        System.out.println(emps.contains(new Emp("Asha")));
        System.out.println(emps.size());
    }
}`,
    output: `true
false
true size=1
hashCode=2301506 bucket=1
false
false
1`,
    lineByLine: [
      { lines: '4-6', text: 'Our own MiniHashSet copies the JDK design: one shared dummy PRESENT object and a HashMap that does all the work.' },
      { lines: '8', text: 'add: put the element as a key. put returns null only if the key was not there before, so this returns true for a new element and false for a duplicate.' },
      { lines: '9-11', text: 'contains, remove and size simply delegate to the map, exactly like the real HashSet.' },
      { lines: '14-21', text: 'Emp overrides equals() and hashCode() using the name field, which is NOT final, so it can be changed later. This is the trap.' },
      { lines: '25', text: 'First add of "Java": put returns null → prints true.' },
      { lines: '26', text: 'Second add: the key already exists, put returns PRESENT → PRESENT == null is false → prints false.' },
      { lines: '27', text: 'containsKey finds it; the size is 1.' },
      { lines: '29-31', text: 'The same bucket calculation HashMap uses: spread the bits with h ^ (h >>> 16), then keep the low 4 bits with & 15 for a 16-bucket table.' },
      { lines: '32', text: '"Java".hashCode() is 2301506, and it lands in bucket 1 of a 16-bucket table.' },
      { lines: '34-36', text: 'An Emp named Asha is added. Its node stores the hash of "Asha" and sits in the bucket for that hash.' },
      { lines: '37', text: 'We change the name AFTER adding. The node still sits in Asha\'s bucket with Asha\'s stored hash.' },
      { lines: '38', text: 'contains(e) now uses the hash of "Priya" → it does not match the stored hash (and usually points at a different bucket) → false.' },
      { lines: '39', text: 'contains(new Emp("Asha")) goes to the correct bucket and the hash matches, but equals() compares "Asha" with the object\'s current name "Priya" → false.' },
      { lines: '40', text: 'The object is still inside, so size() is 1. It is "lost": present but unreachable by lookup.' },
    ],
  },
  execution: [
    'set.add("Java") → map.put("Java", PRESENT) → hash computed → bucket empty → new node → returns null → add returns true.',
    'set.add("Java") again → same hash → same bucket → node.hash == hash and "Java".equals("Java") → value replaced by PRESENT → put returns old PRESENT → add returns false.',
    'contains("Java") → containsKey → found → true; size = 1.',
    'h = 2301506 (0x231E42). h >>> 16 = 0x23. XOR gives 0x231E61. 0x231E61 & 0xF = 1 → bucket 1.',
    'emps.add(e) with name "Asha" → node stored with hash("Asha") in its bucket.',
    'e.name = "Priya" changes the object, but the node does not move and its stored hash is still Asha\'s.',
    'contains(e) → hash("Priya") → no node with that hash in the bucket it checks → false.',
    'contains(new Emp("Asha")) → correct bucket, matching hash → equals: "Asha".equals("Priya") is false → false.',
    'size() → 1. The element can only be reached by iterating; remove(e) would also fail.',
  ],
  animation: 'hashmap',
  diagram: {
    title: 'set.add(e) → map.put(e, PRESENT): the full flow',
    ascii: `  set.add("Java")
       │
       ▼
  map.put("Java", PRESENT)
       │
  1. h = "Java".hashCode()          = 2301506   (0x00231E42)
  2. hash = h ^ (h >>> 16)          = 0x00231E61
  3. index = (16 - 1) & hash        = 1
       │
       ▼
  table ┌────┬──────────────────────────────────────────────┐
        │ 0  │                                              │
        │ 1  │ → [hash|"Java"|PRESENT] → [..] → [..]         │  ← linked list
        │ 2  │                                              │
        │ .. │                                              │
        │ 7  │ → (red-black tree if ≥ 8 nodes & table ≥ 64)  │
        │ 15 │                                              │
        └────┴──────────────────────────────────────────────┘
       │
  4. for each node in bucket 1:
        node.hash == hash && (node.key == key || key.equals(node.key)) ?
           YES → duplicate: put returns PRESENT → add returns FALSE
           NO  → append new node at tail     → put returns null → add returns TRUE
  5. if (++size > capacity × 0.75) → resize (double table)

  Mutating after add:
     add(Emp "Asha")  → stored in bucket(hash("Asha"))
     e.name = "Priya" → node stays where it is
     contains(e)      → looks with hash("Priya") → NOT FOUND (but size() still 1)`,
  },
  mistakes: [
    { mistake: 'Believing HashSet stores elements in its own array, separate from HashMap.', fix: 'HashSet keeps a HashMap. Elements are the map\'s keys; the value is a dummy PRESENT object.' },
    { mistake: 'Overriding equals() without hashCode().', fix: 'Equal objects will usually get different hashes, land in different buckets and never be compared, so duplicates slip in. Always override both together.' },
    { mistake: 'Writing hashCode() that returns a constant (e.g. return 1;).', fix: 'It is legal and still correct, but every element goes into one bucket. Lookups degrade to O(n), or O(log n) after treeification. Use Objects.hash(field1, field2).' },
    { mistake: 'Using mutable fields in hashCode() and changing them after adding the object to a set.', fix: 'Make those fields final (or use a record). If you must change one, remove the object first, change it, then add it again.' },
    { mistake: 'Thinking HashMap replaces the key when a duplicate is added.', fix: 'put replaces only the value; the original key object stays. For a HashSet, the first inserted element is the one that remains.' },
  ],
  realTimeUsage: [
    'JPA/Hibernate entities in Set collections: if hashCode() uses a generated @Id, the hash changes when the entity is persisted (id goes from null to a value), which "loses" it in a HashSet it was added to before saving. This is why guides recommend a business key or a constant/class-based hashCode for entities.',
    'Spring Boot DTOs and value objects used as Set elements or Map keys are often written as Java records or with Lombok @EqualsAndHashCode on final fields, to avoid the mutation bug.',
    'Performance debugging: a slow HashSet/HashMap in production is often caused by a poor hashCode (many collisions). Profilers show time spent in equals() calls inside a single bucket.',
    'Caches and deduplication layers (for example a Set of processed event IDs) rely on String/Long keys, which are immutable and have well-distributed hash codes.',
  ],
  interview: [
    {
      q: 'How does HashSet work internally?',
      a: 'HashSet has a private HashMap<E, Object> and a static dummy object PRESENT. add(e) calls map.put(e, PRESENT) and returns true if put returned null (new key). HashMap computes the key\'s hashCode, spreads the bits (h ^ h>>>16), finds the bucket with (n-1) & hash, and checks the nodes in that bucket using the stored hash and equals(). If a match exists, it is a duplicate and add returns false; otherwise a new node is added, and the table may resize or the bucket may be treeified.',
      followUps: ['Why is the value PRESENT and not null?', 'What is the default capacity and load factor?', 'What changed in Java 8?'],
    },
    {
      q: 'Why does HashSet use a dummy PRESENT object instead of null as the value?',
      a: 'HashMap.put returns the previous value. If the value were null, put would return null both for a new key and for an existing key, so add() could not tell them apart. With a non-null PRESENT, "put returned null" clearly means "new element". remove() similarly checks map.remove(o) == PRESENT to know whether something was removed.',
      followUps: ['Is PRESENT one object per element or shared?'],
    },
    {
      q: 'What happens if you modify an object after adding it to a HashSet?',
      a: 'If the change affects hashCode(), the element stays in the bucket chosen by its old hash, and the node keeps the old hash. Later contains() and remove() compute the new hash, look in the wrong place or fail the hash comparison, and return false. The element still counts in size() and appears during iteration, so it becomes a hidden duplicate or a memory leak. Use immutable fields for hashCode/equals.',
      followUps: ['How would you safely update such an object?', 'Why are String and Integer good keys?'],
    },
    {
      q: 'What is treeification and when does it happen?',
      a: 'Since Java 8, when one bucket\'s linked list reaches 8 nodes (TREEIFY_THRESHOLD) and the table has at least 64 buckets (MIN_TREEIFY_CAPACITY), HashMap converts that bucket into a red-black tree, so lookups there are O(log n) instead of O(n). If the table is smaller than 64, it resizes instead. When a tree bucket shrinks to 6 nodes or fewer during a resize split, it converts back to a list.',
      followUps: ['Why is the threshold 8 and not 2?', 'Does treeification need the keys to be Comparable?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which class does HashSet use internally to store its elements?',
      options: ['ArrayList', 'HashMap', 'TreeMap', 'Hashtable'], answer: 1,
      explanation: 'HashSet has a private HashMap field; each element is stored as a key.',
      whyWrong: ['ArrayList allows duplicates and is not hash-based.', '', 'TreeMap backs TreeSet.', 'Hashtable is a legacy synchronized class not used by HashSet.'],
    },
    {
      difficulty: 'BASIC', question: 'In the backing HashMap of a HashSet, what is stored as the value for each element?',
      options: ['The element itself', 'null', 'The element\'s hashCode', 'A shared dummy object called PRESENT'], answer: 3,
      explanation: 'private static final Object PRESENT = new Object(); is used as the value for every key.',
      whyWrong: ['The element is the key, not the value.', 'null would make put\'s return value ambiguous.', 'The hash is kept inside the node, not as the value.', ''],
    },
    {
      difficulty: 'BASIC', question: 'How is HashSet.add(e) implemented?',
      options: ['return map.put(e, PRESENT) == null;', 'return map.containsKey(e);', 'return map.put(PRESENT, e) != null;', 'return map.get(e) == null;'], answer: 0,
      explanation: 'put returns null only when the key was not present, so add returns true for new elements.',
      whyWrong: ['', 'That is contains(), and it never inserts.', 'The element is the key, not the value; and the comparison is reversed.', 'get does not insert anything.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'For new HashSet<>(), what are the default capacity, load factor and resize threshold?',
      options: ['10, 0.5, 5', '16, 1.0, 16', '16, 0.75, 12', '32, 0.75, 24'], answer: 2,
      explanation: 'The backing HashMap starts with 16 buckets and load factor 0.75, so it resizes when size exceeds 12.',
      whyWrong: ['10 is ArrayList\'s default capacity, not HashMap\'s.', 'The default load factor is 0.75, not 1.0.', '', 'The default capacity is 16.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class P {
    int v;
    P(int v) { this.v = v; }
    @Override public boolean equals(Object o) {
        return o instanceof P p && p.v == v;
    }
    @Override public int hashCode() { return 42; }
}
Set<P> ps = new HashSet<>();
ps.add(new P(1)); ps.add(new P(2));
ps.add(new P(3)); ps.add(new P(2));
System.out.println(ps.size());`,
      options: ['1', '3', '4', 'Runtime exception'], answer: 1,
      explanation: 'All four objects go into the same bucket, but equals() still tells 1, 2 and 3 apart and rejects the second 2. A constant hashCode is correct but slow.',
      whyWrong: ['Same hash does not mean duplicate; equals() decides.', '', 'The second P(2) is equal to the first.', 'Collisions are allowed.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In what order does HashMap (and therefore HashSet) check whether a new element is a duplicate?',
      options: ['equals() on every element in the set, then hashCode()', 'Only equals() on every element', 'Only hashCode(); equal hashes mean duplicate', 'hashCode() → bucket index → compare stored hash and then == or equals() on nodes in that bucket'], answer: 3,
      explanation: 'The hash narrows the search to one bucket; only nodes there with the same hash are compared with == / equals().',
      whyWrong: ['It never scans every element.', 'That would be O(n) like a List.', 'Different objects can share a hash (collision); equals() confirms.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Emp uses name in equals() and hashCode(). What is printed?',
      code: `Set<Emp> es = new HashSet<>();
Emp e = new Emp("Asha");
es.add(e);
e.name = "Ravi";
System.out.println(es.remove(e) + " " + es.size());`,
      options: ['false 1', 'true 0', 'false 0', 'true 1'], answer: 0,
      explanation: 'The node was stored using the hash of "Asha". remove(e) searches with the hash of "Ravi", does not find it and returns false. The element is still inside, so size is 1.',
      whyWrong: ['', 'remove cannot find the mutated element.', 'Nothing was removed, so size stays 1.', 'If remove returned true, size would be 0.'],
    },
    {
      difficulty: 'ADVANCED', question: 'When does a HashMap bucket (and so a HashSet bucket) turn into a red-black tree in Java 8+?',
      options: ['When the bucket has 2 or more nodes', 'When the load factor is exceeded', 'When the bucket reaches 8 nodes and the table has at least 64 buckets', 'Only when the keys are Strings'], answer: 2,
      explanation: 'TREEIFY_THRESHOLD = 8 and MIN_TREEIFY_CAPACITY = 64. Below 64 buckets, the table is resized instead.',
      whyWrong: ['Short lists are cheaper than trees.', 'Exceeding the load factor causes a resize, not treeification.', '', 'Any key type can be treeified; Comparable keys just order better.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does HashMap use (n - 1) & hash instead of hash % n to choose the bucket?',
      options: ['Because % does not work with negative numbers in Java', 'n is always a power of two, so (n - 1) & hash equals the non-negative remainder and is cheaper to compute', 'To make iteration order sorted', 'Because hash % n always returns 0'], answer: 1,
      explanation: 'For a power-of-two n, n - 1 is a bit mask of the low bits. The AND is fast and always gives an index from 0 to n - 1, even for negative hashes.',
      whyWrong: ['% does work with negative numbers; it can just return a negative remainder, which the mask avoids.', '', 'Bucket indexing has nothing to do with sorting.', 'hash % n gives values from -(n-1) to n-1, not always 0.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is PRESENT used as the value instead of null?',
      options: ['null keys are not allowed in HashMap', 'It saves memory compared with null', 'It makes the set thread-safe', 'put() returns the previous value; with a non-null PRESENT, a null return clearly means "new element"'], answer: 3,
      explanation: 'If every value were null, put would return null for both new and existing keys, and add could not report false for duplicates.',
      whyWrong: ['HashMap allows one null key, and this is about values anyway.', 'One shared object costs almost nothing, but memory is not the reason.', 'HashSet is not thread-safe.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'PRESENT', meaning: 'The single static dummy Object used as the value for every key in HashSet\'s backing HashMap.' },
    { term: 'Bucket', meaning: 'One slot of the HashMap table, holding a linked list or a red-black tree of nodes.' },
    { term: 'Hash spreading', meaning: 'hash = h ^ (h >>> 16): mixes high bits into low bits before choosing the bucket.' },
    { term: 'Bucket index', meaning: '(n - 1) & hash, where n is the table length (a power of two).' },
    { term: 'Treeification', meaning: 'Java 8+: a bucket with 8+ nodes (table ≥ 64) becomes a red-black tree; back to a list at 6 or fewer.' },
    { term: 'Collision', meaning: 'Two different elements mapping to the same bucket.' },
  ],
  importantNotes: [
    'add(e) == map.put(e, PRESENT) == null; remove(o) == map.remove(o) == PRESENT.',
    'Duplicate check: same stored hash AND (same reference OR equals() true).',
    'Default 16 buckets, load factor 0.75, resize after 12 elements, doubling each time.',
    'The node stores its hash; mutating a hashCode field after insertion makes the element unreachable by lookup.',
    'A duplicate add keeps the original element; only the (dummy) value is overwritten.',
  ],
  quickRevision: [
    'HashSet = HashMap keys + PRESENT values.',
    'Flow: hashCode → spread → (n-1) & hash → bucket → hash + equals check → insert or reject.',
    'Average O(1); worst case per bucket O(log n) since Java 8 (treeified), O(n) before.',
    'Override equals() and hashCode() together, using immutable fields.',
    'Never change a field used in hashCode() while the object is in a set.',
  ],
}
