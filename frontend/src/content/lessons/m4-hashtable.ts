import type { Lesson } from '../types'

export const hashtable: Lesson = {
  slug: 'm4-hashtable',
  javaVersion: 'JDK 1.0 class; example runs on 17+',
  readMinutes: 18,
  kidExplanation:
    'Imagine a toy box with only one key, and the key hangs on the teacher\'s neck. Whenever any child wants to put a toy in or take one out, they must ask the teacher for the key, and every other child must wait in line, even if they only want to look. Nothing ever gets broken, but the line becomes very long. Hashtable is that toy box: it is safe for many users at once because only one person can use it at a time, but that makes it slow when many people are waiting.',
  simplerExplanation:
    'Hashtable is like a single-door shop where only one customer is allowed inside at a time. It is safe, but everyone queues outside. ConcurrentHashMap is like a supermarket with many counters: many customers are served at once, and they only wait if they want the same counter. Another example: an old landline phone shared by the whole family. Only one person can talk at a time. It works, but nobody buys a landline for a big family today; they give everyone a mobile (ConcurrentHashMap).',
  definition:
    'java.util.Hashtable<K, V> is a legacy (JDK 1.0) hash-table based map. Almost all of its public methods are synchronized, so it is thread-safe by locking the whole table for every call. It does not allow null keys or null values, extends the obsolete Dictionary class, and was retrofitted to implement Map in Java 1.2. Its keys() and elements() methods return an Enumeration. New code should use HashMap (single thread) or ConcurrentHashMap (multi-thread) instead.',
  why: [
    'You will meet it in interviews: "HashMap vs Hashtable" and "Hashtable vs ConcurrentHashMap" are classic questions.',
    'You will meet it in old code and old APIs (Java 1.0/1.1 era code, Properties which extends Hashtable<Object, Object>).',
    'It teaches why "synchronized everything" is not the same as "good for concurrency": one lock means threads queue up.',
    'It explains why ConcurrentHashMap exists and why it is designed the way it is.',
  ],
  realWorld: {
    title: 'Government office with one counter',
    text: 'A small government office has one clerk handling every request: new applications, status checks, corrections. Only one person is served at a time, so the records are never mixed up (thread-safe), but even a quick "status check" waits behind a long application (no concurrent reads). A modern passport office has many counters and a token system (ConcurrentHashMap): people with different requests are served in parallel, and only those needing the same counter wait.',
  },
  internal: [
    'Hashtable stores entries in an array of buckets (Entry<?,?>[] table) with chaining, like HashMap, but its details differ: default capacity 11, load factor 0.75, index = (hash & 0x7FFFFFFF) % table.length, and on rehash the new capacity is old × 2 + 1.',
    'It does not spread the hash, has no power-of-two trick and does NOT treeify long chains (no Java 8 Red-Black tree bins).',
    'Methods like put, get, remove, containsKey, size and keys are declared synchronized: a thread must acquire the monitor of the Hashtable object itself. Only one thread can be inside any of these methods at a time, even for reads.',
    'null is rejected: put(null, v) throws NullPointerException because it calls key.hashCode(); put(k, null) throws NullPointerException by an explicit check.',
    'keys() and elements() return Enumeration objects (hasMoreElements(), nextElement()). These Enumerations are NOT fail-fast. The Iterators from keySet(), values() and entrySet() ARE fail-fast (ConcurrentModificationException).',
    'Per-method synchronization does not make compound actions atomic: "if (!table.containsKey(k)) table.put(k, v);" can still race between the two calls. You need putIfAbsent or external locking.',
    'ConcurrentHashMap (Java 5+) was built to replace it. In Java 7 it used lock striping: 16 Segments by default, each a separately locked mini hash table. In Java 8 it was redesigned: a single Node[] table, CAS (compare-and-swap) to insert into an empty bin, synchronized on just the first node of a bin for other updates, lock-free reads via volatile fields, treeified bins, and multiple threads can help with resizing.',
    'Collections.synchronizedMap(new HashMap<>()) is the other "one lock" option: like Hashtable it locks every call (on a mutex), but it allows nulls if the backing map does, and you must synchronize on it manually while iterating.',
  ],
  syntax: {
    code: `Hashtable<String, Integer> table = new Hashtable<>();   // capacity 11, load factor 0.75
table.put("Asha", 90);
table.get("Asha");
table.containsKey("Asha");
table.contains(90);          // legacy name for containsValue

Enumeration<String> keys = table.keys();
while (keys.hasMoreElements()) {
    String k = keys.nextElement();
}

// Modern replacements
Map<String, Integer> single = new HashMap<>();             // one thread
Map<String, Integer> shared = new ConcurrentHashMap<>();   // many threads`,
    note: 'Do not use Hashtable in new code. The Javadoc itself recommends HashMap if thread safety is not needed and ConcurrentHashMap if it is.',
  },
  example: {
    title: 'Hashtable: Enumeration, null rejection, and the modern ConcurrentHashMap',
    code: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class HashtableDemo {
    public static void main(String[] args) throws InterruptedException {
        Hashtable<String, Integer> marks = new Hashtable<>();
        marks.put("Asha", 90);
        marks.put("Ravi", 75);
        marks.put("Meena", 82);

        int total = 0;
        Enumeration<Integer> values = marks.elements();
        while (values.hasMoreElements()) {
            total += values.nextElement();
        }
        System.out.println("Total = " + total);

        List<String> names = Collections.list(marks.keys());
        Collections.sort(names);
        System.out.println("Students = " + names);

        try {
            marks.put(null, 50);
        } catch (NullPointerException e) {
            System.out.println("null key -> NullPointerException");
        }
        try {
            marks.put("Kiran", null);
        } catch (NullPointerException e) {
            System.out.println("null value -> NullPointerException");
        }

        Map<String, Integer> hits = new ConcurrentHashMap<>();
        Runnable task = () -> {
            for (int i = 0; i < 1000; i++) {
                hits.merge("home", 1, Integer::sum);
            }
        };
        Thread t1 = new Thread(task);
        Thread t2 = new Thread(task);
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("ConcurrentHashMap hits = " + hits.get("home"));
    }
}`,
    output: `Total = 247
Students = [Asha, Meena, Ravi]
null key -> NullPointerException
null value -> NullPointerException
ConcurrentHashMap hits = 2000`,
    lineByLine: [
      { lines: '2', text: 'ConcurrentHashMap lives in java.util.concurrent, not java.util.' },
      { lines: '6', text: 'Create a Hashtable (default capacity 11, load factor 0.75). Every method call will lock this object.' },
      { lines: '7-9', text: 'put works like HashMap.put: unique keys, returns the old value.' },
      { lines: '12', text: 'elements() is the legacy way to get the values, as an Enumeration.' },
      { lines: '13-15', text: 'Enumeration has only two methods: hasMoreElements() and nextElement(). There is no remove(), unlike Iterator. Summing is order-independent, so the result is predictable.' },
      { lines: '18-19', text: 'Collections.list converts the Enumeration of keys into an ArrayList; we sort it because Hashtable, like HashMap, does not guarantee an order.' },
      { lines: '22-26', text: 'A null key throws NullPointerException at runtime (Hashtable calls key.hashCode()). It compiles fine.' },
      { lines: '27-31', text: 'A null value also throws NullPointerException. HashMap would accept both.' },
      { lines: '33', text: 'The modern thread-safe choice: ConcurrentHashMap.' },
      { lines: '34-38', text: 'A task that increments the "home" counter 1000 times. merge is atomic on ConcurrentHashMap, so no update is lost.' },
      { lines: '39-42', text: 'Two threads run the task in parallel; join() waits for both to finish.' },
      { lines: '43', text: 'Always 2000. With a plain HashMap and get/put, updates could be lost and the result would vary.' },
    ],
  },
  execution: [
    'A Hashtable with 11 buckets is created; three entries are added (each put acquires and releases the table lock).',
    'elements() returns an Enumeration over 90, 75 and 82 (in some order); the loop adds them: total = 247.',
    'keys() → Enumeration → Collections.list → [some order] → sorted → [Asha, Meena, Ravi].',
    'put(null, 50) → Hashtable calls null.hashCode() → NullPointerException → caught → message printed.',
    'put("Kiran", null) → explicit null check on the value → NullPointerException → caught → message printed.',
    'A ConcurrentHashMap is created. Two threads each call merge("home", 1, sum) 1000 times. The first insert uses CAS into an empty bin; later updates lock only that bin\'s first node.',
    'join() waits for both threads; hits.get("home") is read without locking and prints 2000.',
  ],
  diagram: {
    title: 'One lock (Hashtable) vs fine-grained locking (ConcurrentHashMap)',
    ascii: ` HASHTABLE: one monitor for the whole table
   T1 put ──┐
   T2 get ──┼──► [ LOCK on Hashtable object ] ──► table[0..10]
   T3 put ──┘      only one thread inside; others wait (even readers)

 CONCURRENTHASHMAP (Java 7): lock striping with Segments
   ┌ Segment 0 (lock) ┐┌ Segment 1 (lock) ┐ ... ┌ Segment 15 (lock) ┐
   T1 ──►               T2 ──►                     T3 ──►     parallel

 CONCURRENTHASHMAP (Java 8+): per-bin locking
   table: [0][1][2][3][4][5] ...
           │     │
   T1 put ─┘     └─ T2 put   empty bin → CAS, no lock
                             non-empty bin → synchronized(first node of that bin)
   T3 get ──► any bin, no lock (volatile reads)

 Feature            | HashMap        | Hashtable          | ConcurrentHashMap
 -------------------+----------------+--------------------+-------------------------
 Since              | 1.2            | 1.0 (legacy)       | 5
 Thread-safe        | no             | yes, 1 lock        | yes, CAS + per-bin lock
 null key / value   | 1 key / many   | none (NPE)         | none (NPE)
 Iteration          | fail-fast      | Enumeration (not   | weakly consistent,
                    | Iterator       | fail-fast) +       | never throws CME
                    |                | fail-fast Iterator |
 Treeified bins     | yes (Java 8)   | no                 | yes (Java 8)
 Performance        | fastest (1 th) | slow under load    | scales with threads`,
  },
  mistakes: [
    { mistake: 'Choosing Hashtable for new code "because it is thread-safe".', fix: 'Use ConcurrentHashMap. It is thread-safe and scales; Hashtable serializes every call behind one lock.' },
    { mistake: 'Believing a synchronized map makes "check then act" safe: if (!t.containsKey(k)) t.put(k, v);', fix: 'Each call is atomic, but the pair is not. Use putIfAbsent, computeIfAbsent or merge (atomic on ConcurrentHashMap).' },
    { mistake: 'Storing null in a Hashtable or ConcurrentHashMap to mean "no value yet".', fix: 'Both throw NullPointerException. Use Optional, a sentinel object, or simply leave the key absent.' },
    { mistake: 'Assuming Hashtable\'s Enumeration throws ConcurrentModificationException like an Iterator.', fix: 'keys()/elements() Enumerations are not fail-fast. Use keySet()/entrySet() iterators if you want fail-fast behaviour, or ConcurrentHashMap for safe concurrent iteration.' },
    { mistake: 'Iterating a Collections.synchronizedMap without holding its lock.', fix: 'Wrap the loop in synchronized (map) { ... }, or switch to ConcurrentHashMap whose iterators are weakly consistent.' },
  ],
  realTimeUsage: [
    'Modern Spring Boot code practically never uses Hashtable; code reviews and static analysis tools (SonarQube rule "Synchronized classes Vector, Hashtable, Stack and StringBuffer should not be used") flag it.',
    'You still use it indirectly through java.util.Properties, which extends Hashtable<Object, Object>: System.getProperties(), and libraries that load .properties files.',
    'ConcurrentHashMap is the real-world replacement: Spring\'s ConcurrentMapCacheManager stores caches in ConcurrentHashMaps, and Spring keeps many internal registries and caches in ConcurrentHashMaps.',
    'Typical service code: rate limiters, in-memory counters and per-tenant caches in singleton beans use ConcurrentHashMap with merge/computeIfAbsent.',
    'Legacy enterprise systems (old EJB/Servlet code, early 2000s libraries) contain Hashtable and Vector; migrating them to HashMap/ConcurrentHashMap is a common refactoring task.',
  ],
  interview: [
    {
      q: 'What are the differences between HashMap and Hashtable?',
      a: 'Hashtable is legacy (JDK 1.0, extends Dictionary); HashMap came with the Collections Framework (1.2). Hashtable\'s methods are synchronized; HashMap is not, so HashMap is faster in single-threaded code. HashMap allows one null key and many null values; Hashtable allows no nulls (NullPointerException). Hashtable offers Enumeration (not fail-fast) plus fail-fast iterators; HashMap offers fail-fast iterators. Internally HashMap uses power-of-two capacity (default 16), hash spreading and Java 8 treeification; Hashtable uses capacity 11, modulo indexing and no treeification.',
      followUps: ['Why is Hashtable considered legacy?', 'Can you make a HashMap synchronized?'],
    },
    {
      q: 'Hashtable vs ConcurrentHashMap: why is ConcurrentHashMap preferred?',
      a: 'Hashtable locks the entire table for every operation, so only one thread can read or write at a time. ConcurrentHashMap allows many threads at once: in Java 7 it used lock striping (Segments, 16 by default); since Java 8 it uses CAS to insert into empty bins, locks only the first node of a bin for other updates, and reads are lock-free. It also provides atomic compound operations (putIfAbsent, compute, merge) and weakly consistent iterators that never throw ConcurrentModificationException. Both reject nulls.',
      followUps: ['What is lock striping?', 'What does "weakly consistent iterator" mean?', 'Is size() exact on ConcurrentHashMap?'],
    },
    {
      q: 'Why do Hashtable and ConcurrentHashMap not allow null keys or values?',
      a: 'In a concurrent map, get(k) returning null must unambiguously mean "absent". If null values were allowed, you would need containsKey(k) to distinguish, but another thread could change the map between the two calls, so the answer could be wrong. Banning null removes the ambiguity. (Doug Lea, ConcurrentHashMap\'s author, gave this reason.) Hashtable also simply calls key.hashCode() and has an explicit null check for values.',
      followUps: ['How would you represent "no value" then?', 'Does Collections.synchronizedMap allow nulls?'],
    },
    {
      q: 'If every method of Hashtable is synchronized, is code using it always thread-safe?',
      a: 'No. Each individual call is atomic, but sequences of calls are not. Check-then-act (if (!containsKey(k)) put(k, v)) or read-modify-write (put(k, get(k) + 1)) can interleave between threads and lose updates. You need to hold the lock across the sequence (synchronized (table) { ... }) or use atomic methods such as ConcurrentHashMap.putIfAbsent, compute or merge.',
      followUps: ['Write a thread-safe word counter.', 'What is the difference between Collections.synchronizedMap and ConcurrentHashMap?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Is Hashtable thread-safe?',
      options: ['Yes, its public methods are synchronized', 'No, it is not synchronized', 'Only for reads', 'Only if created with a special flag'], answer: 0,
      explanation: 'Hashtable synchronizes its methods on the table object, so individual calls are thread-safe (though slow under contention).',
      whyWrong: ['', 'That describes HashMap.', 'Reads are synchronized too.', 'There is no such flag; it is always synchronized.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these allows a null key?',
      options: ['Hashtable', 'ConcurrentHashMap', 'HashMap', 'None of them'], answer: 2,
      explanation: 'HashMap allows one null key. Hashtable and ConcurrentHashMap throw NullPointerException.',
      whyWrong: ['Hashtable rejects null keys and values.', 'ConcurrentHashMap rejects nulls as well.', '', 'HashMap does allow one.'],
    },
    {
      difficulty: 'BASIC', question: 'In which version was Hashtable introduced?',
      options: ['Java 8', 'Java 5', 'JDK 1.2', 'JDK 1.0'], answer: 3,
      explanation: 'Hashtable is part of JDK 1.0. In 1.2 it was retrofitted to implement Map when the Collections Framework arrived.',
      whyWrong: ['Java 8 changed HashMap and ConcurrentHashMap, not Hashtable.', 'Java 5 introduced ConcurrentHashMap.', 'JDK 1.2 introduced HashMap and the Collections Framework.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `Hashtable<String, Integer> t = new Hashtable<>();
t.put(null, 1);`,
      options: ['A null key is stored', 'Compilation error', 'NullPointerException at runtime', 'put returns false'], answer: 2,
      explanation: 'The code compiles, but Hashtable calls key.hashCode() on null and throws NullPointerException.',
      whyWrong: ['Only HashMap/LinkedHashMap accept a null key.', 'null is a valid argument type for String; the check is at runtime.', '', 'put returns the old value (V), never a boolean.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which methods does java.util.Enumeration provide?',
      options: ['hasNext() and next()', 'hasMoreElements() and nextElement()', 'isEmpty() and get()', 'hasNext(), next() and remove()'], answer: 1,
      explanation: 'Enumeration (JDK 1.0) has hasMoreElements() and nextElement() (plus asIterator() since Java 9). It has no remove().',
      whyWrong: ['Those belong to Iterator.', '', 'Those are not Enumeration methods.', 'That is Iterator; Enumeration cannot remove.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `Map<String, String> m = new ConcurrentHashMap<>();
m.put("a", null);`,
      options: ['NullPointerException', 'The value null is stored', 'Compilation error', 'IllegalArgumentException'], answer: 0,
      explanation: 'ConcurrentHashMap, like Hashtable, rejects null keys and null values with NullPointerException.',
      whyWrong: ['', 'Only HashMap-style maps accept null values.', 'It compiles; the check is at runtime.', 'The exception type is NullPointerException.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why does Hashtable perform poorly when many threads use it?',
      options: ['It uses too much memory per entry', 'Every method locks the whole table, so threads run one at a time', 'It copies the table on every write', 'It cannot hold more than 11 entries'], answer: 1,
      explanation: 'All synchronized methods share one monitor (the Hashtable object). Even readers block each other.',
      whyWrong: ['Memory is not the bottleneck.', '', 'That is CopyOnWriteArrayList\'s strategy, not Hashtable\'s.', '11 is only the default initial capacity; it grows.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Two threads run this on a shared Hashtable. What is the problem?',
      code: `if (!table.containsKey(k)) {
    table.put(k, v);
}`,
      options: ['It does not compile', 'Hashtable throws ConcurrentModificationException', 'No problem, Hashtable is synchronized', 'Both threads may pass the check and both put (check-then-act race)'], answer: 3,
      explanation: 'Each method is atomic, but the gap between containsKey and put is not protected. Use putIfAbsent or a synchronized block around both.',
      whyWrong: ['The code is valid.', 'CME relates to iteration, not to this.', 'Per-method locking does not make the sequence atomic.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does ConcurrentHashMap (Java 8+) achieve thread safety for put?',
      options: ['It locks the whole map like Hashtable', 'It uses 16 Segments with a ReentrantLock each', 'CAS for an empty bin, otherwise synchronized on the first node of that bin', 'It makes a full copy of the table on every write'], answer: 2,
      explanation: 'Java 8 removed Segments. Inserting into an empty bin uses compare-and-swap; for a non-empty bin it synchronizes on the bin\'s head node only. Reads are lock-free.',
      whyWrong: ['Locking the whole map is exactly what it avoids.', 'That was the Java 7 design (lock striping).', '', 'That is copy-on-write, used by CopyOnWriteArrayList.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about Hashtable iteration is correct?',
      options: ['All Hashtable traversals are fail-fast', 'keys()/elements() Enumerations are not fail-fast, but keySet()/entrySet() iterators are fail-fast', 'Hashtable cannot be iterated at all', 'Hashtable iterators are weakly consistent like ConcurrentHashMap'], answer: 1,
      explanation: 'The Hashtable Javadoc states that its collection-view iterators are fail-fast, while the Enumerations returned by keys and elements are not.',
      whyWrong: ['The Enumerations are not fail-fast.', '', 'It offers both Enumeration and Iterator.', 'Weakly consistent iteration is a ConcurrentHashMap feature.'],
    },
  ],
  keyDefinitions: [
    { term: 'Hashtable', meaning: 'Legacy synchronized hash map (JDK 1.0); no null keys or values.' },
    { term: 'Enumeration', meaning: 'Legacy cursor with hasMoreElements()/nextElement(); no remove; replaced by Iterator.' },
    { term: 'Dictionary', meaning: 'Obsolete abstract parent class of Hashtable.' },
    { term: 'Lock striping', meaning: 'Splitting data into parts with separate locks so threads on different parts do not block (Java 7 ConcurrentHashMap Segments).' },
    { term: 'CAS (compare-and-swap)', meaning: 'Atomic CPU instruction that updates a value only if it still has the expected old value; lock-free.' },
    { term: 'Weakly consistent iterator', meaning: 'Iterator that never throws ConcurrentModificationException and may or may not show changes made after it was created.' },
  ],
  importantNotes: [
    'Hashtable: synchronized, no nulls, legacy, default capacity 11, no treeification.',
    'Do not use Hashtable in new code: HashMap for single-threaded, ConcurrentHashMap for multi-threaded.',
    'Synchronized methods do not make compound actions atomic.',
    'ConcurrentHashMap: Java 7 Segments (lock striping) → Java 8 CAS + per-bin synchronized + lock-free reads.',
    'Properties extends Hashtable, which is why Hashtable is still in the JDK.',
  ],
  quickRevision: [
    'HashMap: not synced, nulls OK, fast. Hashtable: synced (1 lock), no nulls, legacy. ConcurrentHashMap: thread-safe, scalable, no nulls.',
    'Enumeration = hasMoreElements()/nextElement(), not fail-fast.',
    'Use putIfAbsent/merge/compute for atomic updates on ConcurrentHashMap.',
  ],
}
