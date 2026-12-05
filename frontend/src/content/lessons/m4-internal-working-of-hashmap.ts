import type { Lesson } from '../types'

export const internalWorkingOfHashMap: Lesson = {
  slug: 'm4-internal-working-of-hashmap',
  javaVersion: '8+ (treeification); behaviour shown matches Java 17/21',
  readMinutes: 25,
  kidExplanation:
    'Picture a post office with 16 pigeon-holes. A letter arrives for "Asha". The postman turns the name into a number with a secret formula, and the number says "pigeon-hole 3". He drops the letter there. If another letter also gets "pigeon-hole 3", he just stacks it behind the first one. If one pigeon-hole gets a really tall stack, he sorts that stack into a neat tree so he can find letters faster. And when the post office becomes three-quarters full, he builds a new wall with double the pigeon-holes and moves the letters over. That is exactly how a HashMap works inside.',
  simplerExplanation:
    'Think of a classroom with 16 benches numbered 0 to 15. Each student\'s roll number is divided up by a rule that tells them which bench to sit on. Two students can share a bench (that is a collision); they sit one after another. When 12 benches\' worth of students have arrived (75% full), the school opens a bigger room with 32 benches and every student moves either to the same bench number or to "bench + 16". Another example: a supermarket with numbered billing counters; a token machine sends each customer to a counter using a rule on their token number, so no one has to search for a free counter.',
  definition:
    'Internally, a HashMap is an array of buckets (Node<K,V>[] table). A key\'s hashCode() is spread with h ^ (h >>> 16), and the bucket index is (n - 1) & hash, where n (the capacity) is always a power of two. Keys that land in the same bucket form a linked list; since Java 8, a long list (more than 8 nodes, when capacity is at least 64) is converted into a Red-Black tree. When size exceeds capacity × load factor (16 × 0.75 = 12 by default), the table doubles and entries are redistributed.',
  why: [
    'This is one of the most asked Java interview questions: "Explain the internal working of HashMap" appears in almost every Java developer interview.',
    'Understanding it explains WHY keys need correct equals()/hashCode() and should be immutable.',
    'It explains performance: average O(1), why a bad hashCode() degrades lookups, and why presizing a map avoids costly resizes.',
    'It explains Java 8 changes (treeification, tail insertion) and why HashMap is still not thread-safe.',
    'The same ideas (hashing, buckets, load factor, resizing) power HashSet, LinkedHashMap and, with extra concurrency control, ConcurrentHashMap.',
  ],
  realWorld: {
    title: 'Warehouse with numbered racks',
    text: 'A warehouse has 16 racks. Each parcel\'s tracking code is turned into a rack number by a formula, so workers go straight to the right rack (hashing + indexing). Several parcels can share a rack, kept in a line (linked list). If one rack gets very crowded, the manager arranges it in sorted order so it can be searched quickly (treeify). When the warehouse is 75% full, a new building with 32 racks opens; because of the formula, each parcel either stays at the same rack number or moves to "rack number + 16", so moving is quick (resize split).',
  },
  internal: [
    'Storage: transient Node<K,V>[] table. Each Node has four fields: final int hash, final K key, V value, Node<K,V> next. The table is created lazily on the first put, not in the constructor.',
    'Default constants (from the JDK source): DEFAULT_INITIAL_CAPACITY = 16, DEFAULT_LOAD_FACTOR = 0.75f, TREEIFY_THRESHOLD = 8, UNTREEIFY_THRESHOLD = 6, MIN_TREEIFY_CAPACITY = 64, MAXIMUM_CAPACITY = 2^30.',
    'threshold = capacity × loadFactor. For the defaults: 16 × 0.75 = 12. When ++size > threshold (i.e. when the 13th entry is inserted), the table is resized.',
    'Step 1 – hash(key): if key is null, hash = 0 (so the null key goes to bucket 0). Otherwise h = key.hashCode(), and hash = h ^ (h >>> 16). This XORs the high 16 bits into the low 16 bits, because the index uses only the low bits of the hash.',
    'Step 2 – index: i = (n - 1) & hash. With n = 16, n - 1 = 15 = binary 1111, so the index is just the lowest 4 bits of the hash. This equals hash mod n for a power-of-two n, works for negative hashes, and a bitwise AND is cheaper than %.',
    'Why capacity is always a power of two: it makes (n - 1) & hash a perfect, fast modulo, and it makes resizing cheap (see split below). If you ask for new HashMap<>(10), tableSizeFor rounds it up to 16.',
    'Collision: two different keys produce the same index. HashMap chains them in a singly linked list in that bucket. Since Java 8 new nodes are appended at the TAIL (Java 7 inserted at the head).',
    'Treeify (Java 8+): when a bucket\'s list grows past TREEIFY_THRESHOLD (the check fires when a 9th node is appended), treeifyBin is called. If the table length is below MIN_TREEIFY_CAPACITY (64), HashMap resizes instead of building a tree, because spreading entries over more buckets is the better fix. Otherwise the list becomes a Red-Black tree of TreeNodes, making the worst-case lookup in that bucket O(log n) instead of O(n). Tree ordering uses the hash, then compareTo if the keys are Comparable, then a tie-break.',
    'Untreeify: when a resize split leaves a tree bin with UNTREEIFY_THRESHOLD (6) or fewer nodes, it is converted back to a plain list (a tree node uses about twice the memory of a plain node). Removals can also shrink a tiny tree back to a list.',
    'Resize: newCap = oldCap × 2 and newThreshold = oldThreshold × 2. Every bucket is split into two lists by testing one bit, (hash & oldCap): 0 → "lo" list stays at index j; non-zero → "hi" list moves to index j + oldCap. No hashCode() is recomputed (the hash is stored in each Node) and the relative order of nodes is preserved.',
    'put flow: hash → if table is null, resize() creates it → index → empty bucket? place new Node → else, if the first node has the same hash and equal key, replace its value → else if bucket is a tree, putTreeVal → else walk the list: replace on a match, or append at the tail and treeify if the list became too long → if a value was replaced, return the old value (no size change) → otherwise ++modCount, and if ++size > threshold, resize() → return null.',
    'get flow: hash → index → check the first node (same hash AND (same reference or equals())) → if it is a TreeNode, search the tree → else walk the list → return the value or null. hashCode() is used to find the bucket; equals() is used to find the key inside it.',
    'Complexity: get/put/remove are O(1) on average with a decent hashCode. Worst case when all keys collide: O(n) before Java 8; with treeification O(log n) for keys that are Comparable (non-comparable keys with equal hashes can still need a wider tree search). Resize is O(n), but it happens rarely, so put is amortized O(1).',
  ],
  syntax: {
    code: `// Simplified from java.util.HashMap (JDK 17/21)
static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}

static class Node<K,V> {
    final int hash;
    final K key;
    V value;
    Node<K,V> next;
}

int index = (table.length - 1) & hash;      // bucket position
int threshold = (int) (capacity * loadFactor); // 16 * 0.75 = 12

// presize to avoid resizes when you know the count
Map<String, Integer> m = new HashMap<>(64);        // capacity 64
Map<String, Integer> m2 = HashMap.newHashMap(100);  // Java 19+: fits 100 without resize`,
    note: 'These are the real formulas used by the JDK. Interviewers expect: hashCode → spread → (n-1) & hash → bucket → equals → list or tree → resize at 0.75.',
  },
  example: {
    title: 'Simulating HashMap\'s hash spreading, bucket index and resize split',
    code: `public class HashMapInternals {
    static int spread(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
    }

    public static void main(String[] args) {
        String[] keys = {"apple", "banana", "cherry", "Aa", "BB"};
        int n = 16;
        System.out.println("key      hashCode    spread      idx16  idx32");
        for (String k : keys) {
            int h = spread(k);
            System.out.printf("%-8s %-11d %-11d %-6d %d%n",
                    k, k.hashCode(), h, (n - 1) & h, (2 * n - 1) & h);
        }
        int threshold = (int) (16 * 0.75f);
        System.out.println("threshold for capacity 16 = " + threshold);
        System.out.println("Aa and BB same hashCode? " + ("Aa".hashCode() == "BB".hashCode()));
        for (String k : new String[] {"apple", "banana"}) {
            int h = spread(k);
            System.out.println(k + ": hash & 16 = " + (h & 16) + " -> "
                    + ((h & 16) == 0 ? "stays at same index (lo list)" : "moves to index + 16 (hi list)"));
        }
    }
}`,
    output: `key      hashCode    spread      idx16  idx32
apple    93029210    93030097    1      17
banana   -1396355227 -1396317280 0      0
cherry   -1361513063 -1361552575 1      1
Aa       2112        2112        0      0
BB       2112        2112        0      0
threshold for capacity 16 = 12
Aa and BB same hashCode? true
apple: hash & 16 = 16 -> moves to index + 16 (hi list)
banana: hash & 16 = 0 -> stays at same index (lo list)`,
    lineByLine: [
      { lines: '2-5', text: 'spread() is a copy of HashMap.hash(): null → 0; otherwise XOR the hashCode with itself shifted right (unsigned) by 16 bits, mixing the high bits into the low bits.' },
      { lines: '8', text: 'Five sample keys. "Aa" and "BB" are a famous pair of different Strings with the same hashCode (2112).' },
      { lines: '9', text: 'n = 16 is the default capacity.' },
      { lines: '11-12', text: 'For each key, compute the spread hash exactly as HashMap does.' },
      { lines: '13-14', text: 'Print the raw hashCode, the spread hash, the bucket index for capacity 16 ((16-1) & h) and for capacity 32 ((32-1) & h). %-8s / %-11d pad the columns; %n prints a line break.' },
      { lines: '16-17', text: 'threshold = capacity × load factor = 16 × 0.75 = 12. The 13th insertion triggers a resize.' },
      { lines: '18', text: 'Proves that "Aa" and "BB" have identical hash codes, so they are guaranteed to collide in any table size.' },
      { lines: '19-23', text: 'Resize split rule: during a 16 → 32 resize, HashMap tests (hash & oldCap). 0 means the node keeps index j (lo list); otherwise it moves to j + 16 (hi list). apple moves from 1 to 17, banana stays at 0, matching the idx16/idx32 columns.' },
    ],
  },
  execution: [
    'spread("apple"): hashCode 93029210, XOR with its upper 16 bits gives 93030097. 93030097 & 15 = 1 → bucket 1 in a 16-slot table; & 31 = 17 → bucket 17 in a 32-slot table.',
    'spread("banana") and spread("cherry") are computed the same way; negative hash codes are fine because & with a positive mask always gives a non-negative index.',
    'banana → bucket 0, cherry → bucket 1: so apple and cherry collide in bucket 1 at capacity 16.',
    '"Aa" and "BB" both have hashCode 2112. 2112 >>> 16 is 0, so the spread hash is 2112 too. 2112 & 15 = 0 → bucket 0, together with banana. If these were put into a real HashMap in this order, bucket 0 would hold banana → Aa → BB as a linked list (tail insertion).',
    'threshold = (int) (16 × 0.75) = 12 is printed.',
    'For apple, hash & 16 = 16 (bit 4 is set) → after resize it moves to 1 + 16 = 17. For banana, hash & 16 = 0 → it stays at 0. cherry also stays (1 → 1), so the old bucket 1 list [apple, cherry] splits into lo [cherry] at 1 and hi [apple] at 17.',
  ],
  animation: 'hashmap',
  diagram: {
    title: 'Inside a HashMap: table, buckets, list, tree and resize',
    ascii: ` put(K,V):  key.hashCode() ──► h ^ (h >>> 16) ──► (n-1) & hash ──► bucket i

 Node<K,V>[] table   (n = 16, loadFactor 0.75, threshold 12)
 ┌────┐
 │  0 │──► [banana|h|v|next]──►[Aa|2112|v|next]──►[BB|2112|v|null]   collision → list
 │  1 │──► [apple|...]──►[cherry|...|null]
 │  2 │ null
 │  3 │ null
 │ .. │
 │  9 │──► TreeNode (Red-Black tree)    list grew past 8 AND n >= 64
 │ .. │         ●                         (if n < 64: resize instead)
 │ 15 │       ●   ●                       tree shrinks to list at <= 6
 └────┘

 Node = { final int hash; final K key; V value; Node next; }

 RESIZE 16 → 32  (when ++size > 12): split each bucket by (hash & 16)
   old[1]: apple(hash&16=16), cherry(hash&16=0)
           ┌──────────────┴─────────────┐
     new[1]: cherry   (lo: same index)   new[17]: apple  (hi: index + 16)

 get(K): hash → index → first node? (hash == && equals) → tree search | walk list → value/null`,
  },
  mistakes: [
    { mistake: 'Saying "HashMap uses equals() to find the bucket".', fix: 'hashCode() (spread) chooses the bucket; equals() is used only to compare keys inside that bucket.' },
    { mistake: 'Saying "a bucket is treeified as soon as it has 8 entries".', fix: 'Treeification needs both a long list (past TREEIFY_THRESHOLD 8) AND a table capacity of at least 64. Below 64 the table is resized instead.' },
    { mistake: 'Saying "resize recomputes hashCode() for every key".', fix: 'Each Node stores its hash. Resize only checks one bit (hash & oldCap) to decide between index j and j + oldCap.' },
    { mistake: 'Believing new HashMap<>(10) creates exactly 10 buckets, immediately.', fix: 'Capacity is rounded up to the next power of two (16), and the array is allocated lazily on the first put.' },
    { mistake: 'Writing a hashCode() that returns a constant (e.g. return 1;).', fix: 'It is legal but puts every key in one bucket: lookups degrade to O(n) or O(log n). Use Objects.hash(fields...) or a record.' },
    { mistake: 'Not presizing a map that will hold a known large number of entries.', fix: 'Each resize copies all entries. Use new HashMap<>(expected / 0.75f + 1) or, on Java 19+, HashMap.newHashMap(expected).' },
  ],
  realTimeUsage: [
    'Performance tuning in enterprise code: when converting a large JPA result list into a lookup map, developers presize it (HashMap.newHashMap(list.size()) on Java 19+, or Guava\'s Maps.newHashMapWithExpectedSize) to avoid repeated resizes.',
    'Entity design in JPA/Hibernate: a stable hashCode() matters because entities are stored in HashSet-backed @OneToMany collections; a hashCode that changes after persist (e.g. based on a generated id) makes the entity "disappear" from the set, which is the bucket mechanism shown in this lesson.',
    'Hash-flooding defence: Java 8 treeification was partly motivated by denial-of-service attacks that send many colliding keys (like "Aa"/"BB" combinations) as HTTP parameters or JSON fields; String keys are Comparable, so a flooded bucket stays O(log n).',
    'HashSet (used for de-duplication everywhere in Spring services) and LinkedHashMap (used for ordered JSON maps and LRU caches) are built directly on this HashMap machinery.',
    'Profiling memory: heap dumps of large services often show many HashMap$Node objects; knowing each node holds hash, key, value and next helps estimate map memory cost.',
  ],
  interview: [
    {
      q: 'Explain the internal working of HashMap (put and get).',
      a: 'HashMap holds a Node[] table (default 16 buckets, load factor 0.75). put(k, v): compute hash = h ^ (h >>> 16) of k.hashCode() (null key → 0); index = (n - 1) & hash. If the bucket is empty, store a new Node. Otherwise compare with existing nodes using hash and equals(): on a match, replace the value and return the old one; otherwise append to the tail of the list (or insert into the tree). If the list grows past 8 and capacity ≥ 64 it becomes a Red-Black tree. After inserting, if ++size > threshold (12 by default) the table doubles. get(k) computes the same hash and index, then checks the first node, then the tree or list, using equals() to find the key; returns null if not found.',
      followUps: ['What is stored inside a Node?', 'Where does a null key go?', 'What changed in Java 8?'],
    },
    {
      q: 'What is load factor and what happens during resize (rehashing)?',
      a: 'Load factor (default 0.75) controls how full the table may get before growing: threshold = capacity × loadFactor. When size exceeds the threshold, the capacity doubles (16 → 32 → 64...). Entries are moved by splitting each bucket into two lists based on (hash & oldCap): 0 stays at index j, 1 moves to j + oldCap; node order is preserved and hash codes are not recomputed. 0.75 is a trade-off: lower wastes memory, higher increases collisions.',
      followUps: ['Why is the default load factor 0.75?', 'Does HashMap ever shrink?', 'How would you presize a map for 1000 entries?'],
    },
    {
      q: 'What is treeification? Why was it introduced and when does it happen?',
      a: 'Since Java 8, if a single bucket\'s linked list grows beyond TREEIFY_THRESHOLD (8), and the table capacity is at least MIN_TREEIFY_CAPACITY (64), the list is converted into a Red-Black tree of TreeNodes. If capacity is below 64, HashMap resizes instead. A tree bin is converted back to a list when it shrinks to UNTREEIFY_THRESHOLD (6) or fewer during a split. It improves the worst case of a heavily colliding bucket from O(n) to O(log n), protecting against poor hash functions and hash-flooding attacks.',
      followUps: ['Why 8 and 6 and not the same number?', 'How are non-Comparable keys ordered in the tree?'],
    },
    {
      q: 'Why is HashMap\'s capacity always a power of two, and why spread the hash with h ^ (h >>> 16)?',
      a: 'With n a power of two, (n - 1) is a mask of all ones (15 = 1111), so (n - 1) & hash is a fast equivalent of hash mod n that also works for negative hashes, and resizing needs only one extra bit to decide each node\'s new position. But the mask uses only the low bits, so keys whose hash codes differ only in high bits would all collide; XORing the upper 16 bits into the lower 16 bits makes the high bits influence the index cheaply.',
      followUps: ['What does tableSizeFor do?', 'What would happen with capacity 10 and the & formula?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the default initial capacity of a HashMap?',
      options: ['8', '16', '32', '10'], answer: 1,
      explanation: 'DEFAULT_INITIAL_CAPACITY = 1 << 4 = 16 buckets (allocated on the first put).',
      whyWrong: ['8 is TREEIFY_THRESHOLD, not the capacity.', '', '32 is the capacity after the first resize.', '10 is the default capacity of ArrayList, not HashMap.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default load factor of a HashMap?',
      options: ['0.5', '1.0', '0.75', '0.25'], answer: 2,
      explanation: 'DEFAULT_LOAD_FACTOR = 0.75f, a balance between memory use and collisions.',
      whyWrong: ['Too low; it would resize at half full.', 'Too high; it would allow many collisions before resizing.', '', 'Would waste a lot of memory.'],
    },
    {
      difficulty: 'BASIC', question: 'In a HashMap, what is a collision?',
      options: ['Two different keys mapping to the same bucket index', 'Two equal keys being inserted', 'The map running out of memory', 'A key and value having the same hashCode'], answer: 0,
      explanation: 'Different keys can produce the same index ((n - 1) & hash). They are then chained in the same bucket.',
      whyWrong: ['', 'Equal keys simply overwrite the value; that is not a collision.', 'Collisions are normal and unrelated to memory.', 'Value hash codes are never used for placement.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'With new HashMap<>() and distinct keys, when does the first resize happen?',
      options: ['When the 12th entry is added', 'When the 16th entry is added', 'When the 13th entry is added', 'Only when a collision occurs'], answer: 2,
      explanation: 'threshold = 16 × 0.75 = 12. Resize happens when ++size > threshold, i.e. on the 13th insertion. (Verified: after 12 puts the table length is 16; after the 13th it is 32.)',
      whyWrong: ['Size 12 is not greater than the threshold 12.', 'It does not wait until the table is 100% full.', '', 'Collisions do not trigger resize by themselves (except a long list in a table smaller than 64).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The table length is 16 and a key\'s spread hash is 37. Which bucket index is used?',
      options: ['5', '37', '2', '21'], answer: 0,
      explanation: 'index = (16 - 1) & 37 = 0b1111 & 0b100101 = 0b0101 = 5 (same as 37 % 16).',
      whyWrong: ['', '37 is outside a 16-slot table.', '2 would be 37 / 16 (integer division), not the index.', '21 would be the index in a 32-slot table only if bit 4 were set; 37 & 31 = 5.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In Java 8+, a bucket\'s linked list grows past 8 nodes, but the table length is 16. What does HashMap do?',
      options: ['Converts the bucket to a Red-Black tree', 'Throws an exception', 'Nothing, lists can grow forever', 'Resizes the table instead of treeifying'], answer: 3,
      explanation: 'treeifyBin checks MIN_TREEIFY_CAPACITY (64). Below it, resize() is called because spreading entries is better than building a tree.',
      whyWrong: ['Treeification needs capacity >= 64.', 'Collisions never throw.', 'HashMap does react, by resizing.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the table length after: Map<String,Integer> m = new HashMap<>(10); m.put("a", 1);',
      options: ['10', '16', '12', '8'], answer: 1,
      explanation: 'tableSizeFor rounds 10 up to the next power of two, 16. The table is allocated lazily on the first put. (Verified via reflection: null before the put, length 16 after.)',
      whyWrong: ['Capacity is always a power of two.', '', '12 is the threshold of a 16-slot table, not its length.', 'It rounds up, never down.'],
    },
    {
      difficulty: 'ADVANCED', question: 'During a resize from 16 to 32, a node sits in bucket 5. Where can it end up?',
      options: ['Anywhere from 0 to 31; hashCode() is recomputed', 'Always bucket 10', 'Always bucket 5', 'Bucket 5 or bucket 21, depending on (hash & 16)'], answer: 3,
      explanation: 'The new index uses one more bit of the hash. If (hash & oldCap) == 0 the node stays at 5 (lo list), else it moves to 5 + 16 = 21 (hi list).',
      whyWrong: ['The stored hash is reused; only one bit decides the move.', 'Indexes are not doubled.', 'Nodes with that bit set move.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does HashMap.hash() compute h ^ (h >>> 16)?',
      options: ['To mix the high bits into the low bits, because the index only uses the low bits', 'To make every hash positive', 'To encrypt keys for security', 'To make hashing slower and resist attacks'], answer: 0,
      explanation: 'index = (n - 1) & hash looks only at the low bits. Without spreading, keys differing only in high bits would always collide.',
      whyWrong: ['', 'The result can still be negative; the & mask makes the index non-negative.', 'It is not encryption.', 'It is a cheap, single XOR and shift.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'All keys (Strings) collide into one bucket. What is the worst-case lookup cost in Java 8+ once that bucket is treeified?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1,
      explanation: 'A treeified bucket is a Red-Black tree. String is Comparable, so lookups are O(log n). Before Java 8 (lists only) it was O(n).',
      whyWrong: ['O(1) is the average case with good distribution.', '', 'That was the worst case before Java 8 (or with a list bin).', 'No single lookup costs that much.'],
    },
  ],
  keyDefinitions: [
    { term: 'Bucket (bin)', meaning: 'One slot of the internal Node[] table; holds null, a linked list or a tree.' },
    { term: 'Capacity', meaning: 'Number of buckets (table length); always a power of two; default 16.' },
    { term: 'Load factor', meaning: 'How full the table may get before resizing; default 0.75.' },
    { term: 'Threshold', meaning: 'capacity × load factor; resize when size exceeds it (12 by default).' },
    { term: 'hash spreading', meaning: 'h ^ (h >>> 16): mixes high bits of hashCode into the low bits used for indexing.' },
    { term: 'Treeify', meaning: 'Converting a long bucket list (> 8, capacity >= 64) into a Red-Black tree (Java 8+).' },
    { term: 'Resize / rehash', meaning: 'Doubling the table and splitting each bucket into lo (same index) and hi (index + oldCap) lists.' },
  ],
  importantNotes: [
    'Index formula: (n - 1) & (h ^ (h >>> 16)). Null key → hash 0 → bucket 0.',
    'Defaults: capacity 16, load factor 0.75, threshold 12, first resize on the 13th entry.',
    'TREEIFY_THRESHOLD 8, UNTREEIFY_THRESHOLD 6, MIN_TREEIFY_CAPACITY 64. Below 64 → resize instead of treeify.',
    'Java 8 appends new nodes at the tail; Java 7 inserted at the head, which could form a cycle (infinite loop) during concurrent resize. HashMap is still not thread-safe in Java 8+.',
    'Resize doubles capacity and never recomputes hashCode(); one bit (hash & oldCap) decides each node\'s new bucket.',
    'Average O(1); worst case O(log n) for treeified Comparable keys, O(n) for a long list bin; put is amortized O(1) including resizes.',
  ],
  quickRevision: [
    'put: hash → index → empty? insert : (equal key? replace & return old : append/tree insert) → treeify if > 8 and n >= 64 → ++size > threshold? resize.',
    'get: hash → index → first node → tree or list → equals() → value or null.',
    'Power-of-two capacity = fast & modulo + cheap split on resize.',
    'Collision → linked list → Red-Black tree (Java 8). Bad hashCode → slow map.',
  ],
}
