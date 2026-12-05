import type { Lesson } from '../types'

export const timeComplexityOfCollections: Lesson = {
  slug: 'm4-time-complexity-of-collections',
  javaVersion: '17',
  readMinutes: 22,
  kidExplanation:
    'Imagine finding your friend in three different places. In a cinema with seat numbers, you go straight to seat 25: it takes the same time however big the hall is. In a long queue at a ticket counter, you check people one by one: a longer queue means a longer search. In a phone book sorted A to Z, you open the middle, decide left or right, and keep halving: even a huge book needs only a few steps. Time complexity is the name for "how much longer does it take when the crowd gets bigger?", and every Java collection behaves like one of these places.',
  simplerExplanation:
    'Big-O tells you how the work grows when the data grows. O(1) = "same effort, no matter how many" (taking the top plate from a stack). O(log n) = "double the data, one extra step" (the guessing game: "is it higher or lower?"). O(n) = "double the data, double the work" (checking every toy in a box to find the red car). O(n²) = "double the data, four times the work" (every child shaking hands with every other child). Another example: finding a word. A dictionary (sorted) is O(log n). A messy notebook is O(n). A labelled cupboard where every word has its own drawer is O(1). That cupboard is a HashMap.',
  definition:
    'Time complexity describes how the running time of an operation grows with the number of elements n, written in Big-O notation (O(1), O(log n), O(n), O(n log n), O(n²)). It ignores constant factors and machine speed. For collections we look at each operation (add, get, contains, remove, iterate) and distinguish the average case, the worst case, and amortized cost (the average over a long sequence of operations, for example ArrayList.add with occasional resizing).',
  why: [
    'Choosing the wrong collection is one of the most common performance bugs: list.contains() inside a loop turns an O(n) job into O(n²).',
    'Interviewers ask "What is the complexity of get in ArrayList vs LinkedList?" or "HashMap worst case?" in almost every Java interview.',
    'Big-O lets you compare collections without running benchmarks, and predicts what happens when 1,000 rows become 1,000,000.',
    'It explains design choices in frameworks: why caches use HashMap, why schedulers use PriorityQueue, why sorted ranges use TreeMap.',
    'Real timings depend on the machine, JIT warm-up, memory caches and garbage collection, but the growth pattern (Big-O) stays the same.',
  ],
  realWorld: {
    title: 'Finding a parcel in a warehouse',
    text: 'Warehouse A has numbered shelves and a register "parcel ID → shelf": a worker walks straight to the shelf, O(1) (HashMap). Warehouse B keeps parcels sorted by ID along one long aisle: workers jump to the middle and halve the search each time, O(log n) (TreeMap / binary search). Warehouse C piles parcels as they arrive: workers check each one, O(n) (List.contains). With 100 parcels all three feel fine. With 10 lakh parcels, warehouse C needs about 10 lakh checks for one search, B needs about 20 and A needs about 1.',
  },
  internal: [
    'ArrayList is a resizable array. get(i)/set(i) compute the memory position directly: O(1). add(e) at the end is amortized O(1): usually it just writes into a free slot, but when the array is full it copies everything into a new array about 1.5 times larger (O(n) for that one call). add(i, e)/remove(i) shift the elements after i: O(n). contains/indexOf scan: O(n).',
    'LinkedList is a doubly linked list. addFirst/addLast/removeFirst/removeLast: O(1). get(i) walks node by node from the nearer end: O(n). contains: O(n). Removing via an iterator you already hold is O(1), but finding the position is O(n). It also uses more memory per element and is less cache-friendly, so in practice ArrayList or ArrayDeque is usually faster.',
    'ArrayDeque is a circular resizable array. addFirst/addLast/pollFirst/pollLast/peek are O(1) (adds amortized). No index access. contains/remove(Object) are O(n). It is the recommended Stack and Queue.',
    'HashMap/HashSet: hash the key, find the bucket, compare with equals. put/get/containsKey/remove are O(1) on average with a good hashCode. Resizing (table doubles when size > capacity × 0.75) makes put amortized O(1). Iteration is O(capacity + n).',
    'HashMap worst case: if many keys land in the same bucket, that bucket must be searched. Before Java 8 buckets were linked lists, so the worst case was O(n). Since Java 8 a bucket with 8 or more nodes is converted to a red-black tree (when the table has at least 64 buckets; otherwise the table is resized instead), so the worst case becomes O(log n). This bound relies on the keys being Comparable; for non-Comparable keys with equal hashes the tree may still have to search many nodes.',
    'LinkedHashMap/LinkedHashSet: the same O(1) average as HashMap plus a linked list for order. Iteration is O(n) in the number of entries.',
    'TreeMap/TreeSet: a red-black tree with height O(log n). put/get/contains/remove/floorKey/ceilingKey are O(log n), even in the worst case. firstKey/lastKey are O(log n). Iteration in sorted order is O(n).',
    'PriorityQueue is a binary heap stored in an array. peek() is O(1); offer() and poll() are O(log n); contains(o) and remove(o) are O(n). Its iterator does NOT return elements in priority order.',
    'Big-O hides constants. An O(1) HashMap lookup still computes a hash and calls equals; for 5 elements a plain array scan can be just as fast. Big-O matters most when n is large.',
  ],
  syntax: {
    code: `Growth for n = 1,000,000 (rough number of basic steps)

O(1)        →          1     HashMap.get (average), ArrayList.get(i)
O(log n)    →        ~20     TreeMap.get, PriorityQueue.poll
O(n)        →  1,000,000     ArrayList.contains, LinkedList.get(i)
O(n log n)  → ~20,000,000    Collections.sort
O(n²)       → 10^12          contains() on a List inside a loop over n items`,
    note: 'Big-O is about growth, not exact time. Two O(n) operations can differ several times in real speed.',
  },
  example: {
    title: 'ArrayList vs LinkedList get(i), and List vs HashSet contains',
    code: `import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Set;

public class ComplexityDemo {
    public static void main(String[] args) {
        int n = 50_000;
        List<Integer> arrayList = new ArrayList<>();
        List<Integer> linkedList = new LinkedList<>();
        Set<Integer> hashSet = new HashSet<>();
        for (int i = 0; i < n; i++) {
            arrayList.add(i);
            linkedList.add(i);
            hashSet.add(i);
        }
        System.out.println("Sizes: " + arrayList.size() + ", "
                + linkedList.size() + ", " + hashSet.size());

        long start = System.nanoTime();
        long sum1 = 0;
        for (int i = 0; i < 5_000; i++) sum1 += arrayList.get(n / 2);
        long arrayGet = System.nanoTime() - start;

        start = System.nanoTime();
        long sum2 = 0;
        for (int i = 0; i < 5_000; i++) sum2 += linkedList.get(n / 2);
        long linkedGet = System.nanoTime() - start;

        System.out.println("Same sums: " + (sum1 == sum2));
        System.out.println("ArrayList get(i) faster: " + (arrayGet < linkedGet));

        start = System.nanoTime();
        int found1 = 0;
        for (int k = n; k < n + 5_000; k++) if (arrayList.contains(k)) found1++;
        long listContains = System.nanoTime() - start;

        start = System.nanoTime();
        int found2 = 0;
        for (int k = n; k < n + 5_000; k++) if (hashSet.contains(k)) found2++;
        long setContains = System.nanoTime() - start;

        System.out.println("Found: " + found1 + " and " + found2);
        System.out.println("HashSet contains faster: " + (setContains < listContains));
    }
}`,
    output: `Sizes: 50000, 50000, 50000
Same sums: true
ArrayList get(i) faster: true
Found: 0 and 0
HashSet contains faster: true`,
    lineByLine: [
      { lines: '1-5', text: 'Imports the three collections we compare.' },
      { lines: '9', text: 'n = 50,000 elements. The underscore is only a digit separator for readability.' },
      { lines: '10-12', text: 'An array-based list, a node-based list and a hash-based set.' },
      { lines: '13-17', text: 'Fill all three with 0 … 49,999. ArrayList.add and LinkedList.add at the end are (amortized) O(1); HashSet.add is O(1) on average.' },
      { lines: '18-19', text: 'size() is O(1) for all three; each holds 50,000 elements.' },
      { lines: '21-24', text: 'Time 5,000 calls to arrayList.get(25,000). Each call is O(1): one array index calculation. System.nanoTime() is the right clock for measuring elapsed time.' },
      { lines: '26-29', text: 'The same 5,000 calls on LinkedList. Each get(25,000) must walk about 25,000 nodes (the middle is the farthest point from both ends): O(n) per call.' },
      { lines: '31', text: 'Both lists hold the same values, so the sums are equal. This line is fully deterministic.' },
      { lines: '32', text: 'We print only the comparison, never the nanoseconds. About 5,000 × 25,000 node hops versus 5,000 array reads makes ArrayList faster on any normal machine.' },
      { lines: '34-37', text: 'Search the list for 5,000 numbers that are NOT in it (50,000 … 54,999). That is the worst case for contains: every search checks all 50,000 elements, O(n) each.' },
      { lines: '39-42', text: 'The same 5,000 searches on the HashSet: hash the number, look in one bucket, done. O(1) on average.' },
      { lines: '44', text: 'Neither collection contains those numbers, so both counts are 0: the results are identical, only the speed differs.' },
      { lines: '45', text: 'HashSet wins by a huge margin (about 250 million comparisons versus about 5,000 lookups).' },
    ],
  },
  execution: [
    'The three collections are filled with 50,000 Integers. ArrayList resizes its array about 20 times along the way (starting at 10 and growing by about 1.5 times), which is why add is "amortized" O(1).',
    'Sizes are printed: 50000, 50000, 50000.',
    'ArrayList get loop: 5,000 direct index reads. Total work ≈ 5,000 steps.',
    'LinkedList get loop: 5,000 walks of about 25,000 nodes each. Total work ≈ 125,000,000 steps.',
    'The sums match (true) and ArrayList is faster (true).',
    'List contains loop: 5,000 searches × 50,000 comparisons ≈ 250,000,000 equals calls, because none of the numbers is present.',
    'HashSet contains loop: 5,000 hash lookups, each touching one bucket.',
    'Both found 0 matches; HashSet is faster (true).',
    'If you print the raw nanoTime values, they will be different on every run and every machine (JIT compilation, CPU frequency, garbage collection). That is why the output shows only results and comparisons. Use a benchmarking tool such as JMH for real measurements.',
  ],
  diagram: {
    title: 'Time complexity cheat sheet for Java collections',
    ascii: `┌────────────────────┬───────────┬───────────┬────────────┬────────────┬─────────┐
│ Collection         │ add       │ get       │ contains   │ remove     │ iterate │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ ArrayList          │ O(1)* end │ O(1)      │ O(n)       │ O(n)       │ O(n)    │
│                    │ O(n) at i │ by index  │            │ (shift)    │         │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ LinkedList         │ O(1) ends │ O(n)      │ O(n)       │ O(1) ends  │ O(n)    │
│                    │ O(n) at i │ by index  │            │ O(n) by obj│         │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ ArrayDeque         │ O(1)* ends│ O(1) ends │ O(n)       │ O(1) ends  │ O(n)    │
│                    │           │ (no index)│            │ O(n) by obj│         │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ HashSet / HashMap  │ O(1) avg  │ O(1) avg  │ O(1) avg   │ O(1) avg   │ O(cap+n)│
│                    │ worst: O(log n) since Java 8 (treeified bucket),        │
│                    │        O(n) before Java 8                                │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ LinkedHashSet/Map  │ O(1) avg  │ O(1) avg  │ O(1) avg   │ O(1) avg   │ O(n)    │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ TreeSet / TreeMap  │ O(log n)  │ O(log n)  │ O(log n)   │ O(log n)   │ O(n)    │
│                    │           │ (by key)  │            │            │ sorted  │
├────────────────────┼───────────┼───────────┼────────────┼────────────┼─────────┤
│ PriorityQueue      │ O(log n)  │ peek O(1) │ O(n)       │ poll       │ O(n)    │
│                    │ (offer)   │           │            │ O(log n),  │ not in  │
│                    │           │           │            │ obj O(n)   │ order   │
└────────────────────┴───────────┴───────────┴────────────┴────────────┴─────────┘
 * = amortized (an occasional resize costs O(n), averaged out over many adds)
 avg = average case with a good hashCode   cap = bucket array capacity

 How to choose:
   need index access, mostly add at end ............ ArrayList
   queue / stack / add+remove at both ends ......... ArrayDeque
   fast lookup by key, order does not matter ....... HashMap / HashSet
   fast lookup + insertion or LRU order ............ LinkedHashMap / LinkedHashSet
   sorted keys, ranges, floor/ceiling .............. TreeMap / TreeSet
   always take the smallest / highest priority ..... PriorityQueue`,
  },
  mistakes: [
    { mistake: 'Calling list.contains(x) inside a loop over another big list (O(n·m)).', fix: 'Put the lookup values into a HashSet first; each contains then costs O(1) on average, so the whole job becomes O(n + m).' },
    { mistake: 'Choosing LinkedList "because inserts are O(1)" and then calling get(i) in a for loop.', fix: 'Each get(i) is O(n), so the loop is O(n²). Use an iterator/for-each, or simply use ArrayList, which is faster for most real workloads.' },
    { mistake: 'Saying "HashMap get is always O(1)".', fix: 'It is O(1) on average. The worst case is O(log n) since Java 8 (treeified buckets, with Comparable keys) and O(n) before Java 8. A bad hashCode (e.g. always returning 1) causes the worst case.' },
    { mistake: 'Removing from the front of an ArrayList repeatedly: while (!list.isEmpty()) list.remove(0);', fix: 'Each remove(0) shifts all remaining elements, O(n), so the loop is O(n²). Use ArrayDeque.pollFirst() (O(1)).' },
    { mistake: 'Using TreeMap everywhere "to be safe".', fix: 'TreeMap is O(log n) per operation. If you do not need sorted order or ranges, HashMap (O(1) average) is faster.' },
    { mistake: 'Measuring performance with one System.currentTimeMillis() run and quoting the number.', fix: 'Timings vary with JIT warm-up, GC and hardware. Reason with Big-O, and for real numbers use JMH with warm-up iterations.' },
  ],
  realTimeUsage: [
    'Spring Boot services commonly load reference data (countries, product codes, config) into a HashMap at startup for O(1) lookups per request, instead of scanning a List every time.',
    'De-duplicating IDs before calling a repository: new HashSet<>(ids) or LinkedHashSet to keep order, then repository.findAllById(ids).',
    'Matching two lists (e.g. orders and payments from two systems) is done by indexing one list into a HashMap by ID: O(n + m) instead of nested loops O(n·m).',
    'Job schedulers and retry queues use PriorityQueue or DelayQueue so the next job is found in O(log n). java.util.concurrent.ScheduledThreadPoolExecutor uses a heap-based delayed work queue internally.',
    'For large data the database does the heavy lifting: an indexed column lookup is roughly O(log n) through a B-tree index, while a full table scan is O(n). The same Big-O thinking applies to JPA queries.',
    'Code reviews often flag "contains on a List inside a loop" and "LinkedList.get(i) in a loop" as performance issues.',
  ],
  interview: [
    {
      q: 'What is the time complexity of get, add and remove in ArrayList vs LinkedList?',
      a: 'ArrayList: get(i) O(1); add at the end amortized O(1); add/remove at index i O(n) because elements shift; contains O(n). LinkedList: get(i) O(n) because it walks nodes; add/remove at either end O(1); add/remove in the middle O(n) to reach the position (O(1) only if you already hold an iterator there); contains O(n). In practice ArrayList is usually faster due to better memory locality, and ArrayDeque beats LinkedList as a queue.',
      followUps: ['What does amortized O(1) mean?', 'When would you really choose LinkedList?'],
    },
    {
      q: 'What is the worst-case time complexity of HashMap.get()?',
      a: 'Average O(1). Worst case happens when many keys collide into one bucket. Before Java 8 a bucket was a linked list, so worst case was O(n). Since Java 8, when a bucket has 8 or more entries and the table has at least 64 buckets, the bucket becomes a red-black tree, so lookups in it are O(log n). When the table is smaller than 64, HashMap resizes instead of treeifying. The O(log n) bound depends on the keys being Comparable; otherwise the tree may need to search more nodes.',
      followUps: ['What is the treeify threshold and untreeify threshold?', 'How does a poor hashCode affect performance?', 'What is the load factor?'],
    },
    {
      q: 'What is the difference between average case, worst case and amortized complexity?',
      a: 'Average case is the expected cost over typical inputs (HashMap.get with a good hash: O(1)). Worst case is the maximum cost for the most unlucky input (all keys in one bucket). Amortized is the average cost per operation over a long sequence, even if a few operations are expensive: ArrayList.add is O(1) amortized because the occasional O(n) resize happens rarely enough (capacity grows by about 1.5 times) that the total cost of n adds is O(n).',
      followUps: ['Prove that ArrayList.add is amortized O(1).'],
    },
    {
      q: 'How do you choose the right collection?',
      a: 'Ask four questions. 1) Do I need duplicates and index access? List (usually ArrayList). 2) Do I need uniqueness or key lookup? Set or Map; HashSet/HashMap for O(1) average. 3) Does order matter? Insertion or access order: LinkedHashMap/LinkedHashSet; sorted order or ranges: TreeMap/TreeSet (O(log n)). 4) Is it a queue, stack or priority problem? ArrayDeque for FIFO/LIFO, PriorityQueue for "always the smallest/most urgent first". For multi-threaded access use the java.util.concurrent versions (ConcurrentHashMap, ConcurrentSkipListMap, BlockingQueue).',
      followUps: ['Which collection for an LRU cache?', 'Which collection for the top 10 scores from a stream of millions?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does O(1) mean?',
      options: ['The operation runs exactly once', 'The time does not grow with the number of elements', 'The time grows linearly with n', 'The operation takes one second'], answer: 1,
      explanation: 'O(1) means constant time: the cost does not depend on n.',
      whyWrong: ['Big-O is about growth, not how many times you call it.', '', 'That is O(n).', 'Big-O never states real time units.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the time complexity of ArrayList.get(index)?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 0,
      explanation: 'ArrayList is backed by an array, so the element\'s position is computed directly from the index.',
      whyWrong: ['', 'No searching or halving is involved.', 'That is LinkedList.get(index).', 'Far too slow; no nested loop is involved.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the average time complexity of HashSet.contains()?',
      options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 2,
      explanation: 'With a good hashCode the element is found by hashing to one bucket: O(1) on average.',
      whyWrong: ['That is List.contains.', 'That is TreeSet.contains.', '', 'No sorting happens.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the time complexity of LinkedList.get(index)?',
      options: ['O(1)', 'O(log n)', 'O(1) amortized', 'O(n)'], answer: 3,
      explanation: 'LinkedList has no index array. It walks node by node from the nearer end, so up to n/2 steps: O(n).',
      whyWrong: ['Only arrays give O(1) index access.', 'There is no binary search over nodes.', 'Amortized O(1) describes ArrayList.add at the end.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the time complexity of TreeMap.put()?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 2,
      explanation: 'TreeMap is a balanced red-black tree; insertion walks one root-to-leaf path and does a few rotations: O(log n).',
      whyWrong: ['That is HashMap (average).', 'The tree is always balanced, so it never degrades to O(n).', '', 'One insert does not sort the whole map.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why is ArrayList.add(e) described as "amortized O(1)"?',
      options: ['Most adds are O(1), and the occasional O(n) resize averages out to O(1) per add', 'It is always O(1) with no exceptions', 'It is O(log n) but rounded down', 'Because ArrayList is synchronized'], answer: 0,
      explanation: 'When the array is full it is copied into one about 1.5 times bigger (O(n)). This happens rarely enough that n adds cost O(n) in total.',
      whyWrong: ['', 'Resizing copies all elements, which is O(n) for that call.', 'There is no logarithmic step.', 'ArrayList is not synchronized, and that has nothing to do with complexity.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Since Java 8, what is the worst-case complexity of HashMap.get() when many Comparable keys collide in one bucket?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 1,
      explanation: 'A bucket with 8 or more entries (in a table of at least 64 buckets) is treeified into a red-black tree, so a lookup in it is O(log n). Before Java 8 it was O(n).',
      whyWrong: ['O(1) is the average case, not the worst case.', '', 'O(n) was the worst case before Java 8 treeification.', 'No operation is quadratic here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which PriorityQueue operation is O(n)?',
      options: ['peek()', 'offer(e)', 'poll()', 'contains(o)'], answer: 3,
      explanation: 'The heap is only ordered parent-to-child, so finding an arbitrary element means scanning the array: O(n).',
      whyWrong: ['peek() reads the root: O(1).', 'offer() sifts up: O(log n).', 'poll() sifts down: O(log n).', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the overall complexity of this code for an ArrayList of n elements, and what is the fix?',
      code: `while (!list.isEmpty()) {
    process(list.remove(0));
}`,
      options: ['O(n); it is already optimal', 'O(n²); use an ArrayDeque and pollFirst()', 'O(log n); use a TreeSet', 'O(1); nothing to fix'], answer: 1,
      explanation: 'Each remove(0) shifts all remaining elements left (O(n)), done n times: O(n²). ArrayDeque.pollFirst() is O(1), making the loop O(n).',
      whyWrong: ['remove(0) on ArrayList is not O(1).', '', 'A TreeSet changes the semantics (sorting, no duplicates) and is not O(log n) overall.', 'Removing n elements cannot be O(1).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You must remove duplicate order IDs from a large list but keep the original order. Which is best?',
      options: ['Nested loops with list.contains()', 'TreeSet', 'LinkedHashSet', 'HashSet'], answer: 2,
      explanation: 'LinkedHashSet gives O(1) average add/contains and keeps insertion order, so the whole job is O(n).',
      whyWrong: ['That is O(n²).', 'TreeSet sorts the IDs (O(n log n)) and loses the original order.', '', 'HashSet removes duplicates but does not guarantee any order.'],
    },
  ],
  keyDefinitions: [
    { term: 'Time complexity', meaning: 'How the running time of an operation grows as the number of elements n grows.' },
    { term: 'Big-O notation', meaning: 'Upper-bound notation for growth that ignores constants: O(1), O(log n), O(n), O(n log n), O(n²).' },
    { term: 'Average case', meaning: 'Expected cost over typical inputs, e.g. HashMap.get with a good hashCode.' },
    { term: 'Worst case', meaning: 'Maximum cost for the most unfavourable input, e.g. all keys in one HashMap bucket.' },
    { term: 'Amortized', meaning: 'Average cost per operation over a long sequence, where rare expensive steps are spread out (ArrayList.add).' },
    { term: 'Treeification', meaning: 'Java 8+ conversion of a large HashMap bucket (8+ nodes, table ≥ 64) into a red-black tree.' },
  ],
  importantNotes: [
    'ArrayList: get O(1), add at end amortized O(1), add/remove at index O(n), contains O(n).',
    'LinkedList: ends O(1), get(i) O(n), contains O(n).',
    'HashMap/HashSet: O(1) average; worst O(log n) since Java 8 (O(n) before).',
    'TreeMap/TreeSet: O(log n) for add/get/contains/remove, guaranteed.',
    'PriorityQueue: peek O(1), offer/poll O(log n), contains/remove(o) O(n).',
    'Big-O is about growth; real timings vary from run to run and machine to machine.',
  ],
  quickRevision: [
    'O(1) < O(log n) < O(n) < O(n log n) < O(n²).',
    'Index access → ArrayList. Ends → ArrayDeque. Key lookup → HashMap. Order → LinkedHashMap. Sorted → TreeMap. Priority → PriorityQueue.',
    'contains in a loop? Convert the list to a HashSet first.',
    'Never put measured nanoseconds in an answer; talk about Big-O and use JMH for real benchmarks.',
  ],
}
