import type { Lesson } from '../types'

export const failFastVsFailSafe: Lesson = {
  slug: 'm4-fail-fast-vs-fail-safe',
  javaVersion: 'Java 5+ (concurrent collections); Java 8+ (removeIf)',
  readMinutes: 18,
  kidExplanation:
    'Imagine a teacher taking attendance by reading names from a list. While she is reading, a naughty kid rubs out a name from the same list. The teacher gets confused and says "STOP! Someone changed my list!" That is a fail-fast iterator: it stops at once when the list changes under it. Now imagine the teacher first makes a photocopy of the list and reads from the copy. Kids can change the real list all they want; the teacher just keeps reading her copy. That is a fail-safe iterator.',
  simplerExplanation:
    'Fail-fast = "If you change the list while I am walking through it, I will shout an error." Fail-safe = "I walk through a copy (or I am built to handle changes), so I never shout." Another example: counting cars in a parking lot. Fail-fast counter: if a car drives in or out while counting, they throw away the count and complain. Fail-safe counter: they take a photo of the lot and count from the photo. The count may be slightly old, but it never breaks.',
  definition:
    'A fail-fast iterator throws ConcurrentModificationException (on a best-effort basis) if the collection is structurally modified after the iterator was created, by any means other than the iterator\'s own remove() or add() methods. The iterators of ArrayList, LinkedList, HashMap, HashSet, TreeMap and most java.util collections are fail-fast. A fail-safe iterator does not throw: CopyOnWriteArrayList iterates over a snapshot of the array, and ConcurrentHashMap and other java.util.concurrent collections have weakly consistent iterators that tolerate concurrent changes. "Fail-safe" is the common interview term; the Javadoc calls these "snapshot" and "weakly consistent" iterators.',
  why: [
    'Changing a collection while looping over it can silently skip elements, process an element twice, or read inconsistent data. Fail-fast iterators turn that hidden bug into a clear, early exception.',
    'ConcurrentModificationException is one of the most common Java runtime errors, and it happens in plain single-threaded code (for example, list.remove() inside a for-each loop). You must know why it happens and how to fix it.',
    'In multi-threaded code, one thread may read a collection while another modifies it. Concurrent collections with fail-safe iterators let reading continue safely without locking the whole collection.',
    'Interviewers ask this to check your understanding of iterators, modCount, and when to choose CopyOnWriteArrayList or ConcurrentHashMap.',
  ],
  realWorld: {
    title: 'A shop inventory count',
    text: 'At closing time a clerk walks along the shelves counting items. Strict shop (fail-fast): if anyone moves a box during the count, the clerk stops and declares the count invalid, because a wrong count is worse than no count. Busy supermarket (fail-safe): the clerk counts from a snapshot taken at 9 PM. Shoppers keep moving items, and the count may miss the very latest changes, but the counting never stops.',
  },
  internal: [
    'ArrayList, LinkedList (through AbstractList) and HashMap each keep an int field named modCount. Every structural modification, meaning a change in size such as add, remove or clear, increments it. Replacing a value with set(i, x), or put() on a key that already exists in a HashMap, is NOT structural and does not change modCount.',
    'When you create an iterator (a for-each loop creates one for you), it copies the current modCount into its own field expectedModCount.',
    'On each next() call, the iterator checks modCount == expectedModCount. If they differ, someone changed the collection behind the iterator\'s back, and it throws ConcurrentModificationException.',
    'The iterator\'s own remove() performs the removal and then sets expectedModCount = modCount again, which is why iterator.remove() is the safe way to delete while iterating. Collection.removeIf() (Java 8+) is safer still and shorter.',
    'ArrayList\'s hasNext() only checks cursor != size and does not check modCount. So removing the second-to-last element inside a for-each loop makes hasNext() return false and the loop ends quietly, skipping the last element with no exception. This is the reason fail-fast is called best-effort.',
    'The Javadoc says fail-fast behavior cannot be guaranteed, especially with unsynchronized concurrent modification (modCount is not volatile, so another thread\'s change may not be seen). Never write a program whose correctness depends on catching ConcurrentModificationException; use it only to detect bugs.',
    'CopyOnWriteArrayList: every write (add, set, remove) copies the whole internal array and swaps in the new array. An iterator keeps a reference to the array that existed when it was created (a snapshot), so it never sees later changes and never throws. Its iterator does not support remove(), set() or add(): they throw UnsupportedOperationException.',
    'ConcurrentHashMap (and ConcurrentLinkedQueue, ConcurrentSkipListMap, etc.): iterators are weakly consistent. They traverse the live structure, never throw ConcurrentModificationException, return each element at most once, and may or may not show changes made after the iterator was created.',
    'Cost: snapshot iteration is cheap to read, but every write to CopyOnWriteArrayList is O(n) and creates garbage. It suits read-mostly lists. ConcurrentHashMap has no copy cost and suits frequent reads and writes.',
  ],
  syntax: {
    code: `// WRONG: structural change inside for-each -> ConcurrentModificationException
for (String s : list) {
    if (cond(s)) list.remove(s);
}

// RIGHT: let the iterator remove
Iterator<String> it = list.iterator();
while (it.hasNext()) {
    if (cond(it.next())) it.remove();
}

// RIGHT (Java 8+): shortest and clearest
list.removeIf(s -> cond(s));

// Fail-safe collections for concurrent access
List<String> listeners = new CopyOnWriteArrayList<>();
Map<String, Integer> counts = new ConcurrentHashMap<>();`,
    note: 'Use iterator.remove() or removeIf() for single-threaded removal. Use concurrent collections when several threads read and write.',
  },
  example: {
    title: 'Fail-fast ArrayList vs fail-safe CopyOnWriteArrayList and ConcurrentHashMap',
    code: `import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

public class IteratorDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Asha", "Bala", "Chitra", "Dev"));
        try {
            for (String n : names) {
                if (n.equals("Bala")) {
                    names.remove(n);
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("Fail-fast: " + e.getClass().getSimpleName());
        }

        Iterator<String> it = names.iterator();
        while (it.hasNext()) {
            if (it.next().startsWith("C")) {
                it.remove();
            }
        }
        System.out.println("After iterator.remove(): " + names);

        names.removeIf(n -> n.equals("Dev"));
        System.out.println("After removeIf(): " + names);

        List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));
        for (String s : cow) {
            if (s.equals("A")) {
                cow.add("D");
            }
            System.out.print(s + " ");
        }
        System.out.println("| list now: " + cow);

        Map<Integer, String> chm = new ConcurrentHashMap<>();
        chm.put(1, "one");
        chm.put(2, "two");
        for (Integer key : chm.keySet()) {
            chm.remove(2);
            chm.put(3, "three");
        }
        System.out.println("CHM size: " + chm.size() + ", has 2? " + chm.containsKey(2));
    }
}`,
    output: `Fail-fast: ConcurrentModificationException
After iterator.remove(): [Asha, Dev]
After removeIf(): [Asha]
A B C | list now: [A, B, C, D]
CHM size: 2, has 2? false`,
    lineByLine: [
      { lines: '1-7', text: 'Imports: ArrayList is fail-fast; CopyOnWriteArrayList and ConcurrentHashMap come from java.util.concurrent and are fail-safe.' },
      { lines: '11', text: 'A mutable ArrayList (List.of alone would be immutable). modCount is now some value; call it M.' },
      { lines: '13', text: 'The for-each loop secretly creates an Iterator, which records expectedModCount = M.' },
      { lines: '14-16', text: 'list.remove(n) removes "Bala" directly from the list, NOT through the iterator. modCount becomes M + 1, but the iterator still expects M.' },
      { lines: '18-19', text: 'On the next loop step, next() sees modCount != expectedModCount and throws ConcurrentModificationException. "Bala" was already removed, so the list is [Asha, Chitra, Dev].' },
      { lines: '22-27', text: 'The safe way: use the iterator explicitly and call it.remove(). It removes "Chitra" and resynchronises expectedModCount.' },
      { lines: '28', text: 'The list is now [Asha, Dev].' },
      { lines: '30-31', text: 'removeIf (Java 8+) does the iteration and removal internally and safely. Only [Asha] remains.' },
      { lines: '33', text: 'A CopyOnWriteArrayList with A, B, C.' },
      { lines: '34', text: 'The for-each iterator takes a snapshot: it holds a reference to the current array [A, B, C].' },
      { lines: '35-37', text: 'Adding "D" during iteration copies the array into a new one [A, B, C, D]. No exception.' },
      { lines: '38', text: 'The loop prints only A B C, because it is walking the old snapshot that does not contain D.' },
      { lines: '40', text: 'The list itself now contains D.' },
      { lines: '42-44', text: 'A ConcurrentHashMap with two entries.' },
      { lines: '45-48', text: 'Removing and adding keys while iterating keySet() is allowed: the iterator is weakly consistent and never throws ConcurrentModificationException. Whether key 3 is visited by this loop is not guaranteed, so the loop body does not print anything.' },
      { lines: '49', text: 'Final state is deterministic: keys 1 and 3, so size 2 and key 2 is gone.' },
    ],
  },
  execution: [
    'names = [Asha, Bala, Chitra, Dev]. The for-each loop creates an iterator with expectedModCount equal to the list\'s modCount.',
    'Iteration 1: next() returns Asha. Iteration 2: next() returns Bala; names.remove("Bala") shrinks the list to 3 elements and increments modCount.',
    'hasNext() checks cursor (2) != size (3), which is true. next() then checks modCount, finds a mismatch, and throws ConcurrentModificationException. The catch block prints it.',
    'A new explicit iterator walks [Asha, Chitra, Dev]. When it reaches Chitra, it.remove() deletes it and updates expectedModCount, so iteration continues normally. Result: [Asha, Dev].',
    'removeIf removes Dev internally. Result: [Asha].',
    'For the CopyOnWriteArrayList, the iterator captures the array [A, B, C]. When s is A, cow.add("D") creates a new array [A, B, C, D] and the list points to it. The iterator keeps walking the old array and prints A B C.',
    'Printing cow shows the current array: [A, B, C, D].',
    'For the ConcurrentHashMap, the loop removes key 2 and puts key 3 while iterating. No exception is thrown. After the loop the map holds keys 1 and 3, so it prints size 2 and has 2? false.',
  ],
  diagram: {
    title: 'modCount check and the fail-fast vs fail-safe comparison',
    ascii: `  FAIL-FAST (ArrayList)
  ┌────────────────────────┐         ┌───────────────────────────┐
  │ ArrayList              │         │ Iterator                  │
  │ elementData [A,B,C,D]  │◀────────│ cursor = 2                │
  │ modCount = 5  ─────────┼── != ──▶│ expectedModCount = 4      │
  └────────────────────────┘         └───────────────────────────┘
     list.remove() did modCount++    next() -> mismatch -> CME!

  SNAPSHOT (CopyOnWriteArrayList)
   list.array ───▶ [A, B, C, D]   (new copy after add("D"))
   iterator   ───▶ [A, B, C]      (old snapshot, never changes)

  ┌──────────────────┬──────────────────────────┬────────────────────────────┐
  │                  │ Fail-fast                │ Fail-safe                  │
  ├──────────────────┼──────────────────────────┼────────────────────────────┤
  │ Examples         │ ArrayList, HashMap,      │ CopyOnWriteArrayList,      │
  │                  │ HashSet, TreeMap         │ ConcurrentHashMap          │
  │ Modify during    │ throws CME (best-effort) │ no exception               │
  │ iteration        │                          │                            │
  │ Works on         │ the live collection      │ snapshot / live, weakly    │
  │                  │                          │ consistent                 │
  │ Sees new changes │ n/a (it fails)           │ COW: never; CHM: maybe     │
  │ Memory / cost    │ none extra               │ COW: copy on every write   │
  │ iterator.remove()│ supported                │ COW: Unsupported...; CHM:ok│
  │ Package          │ java.util                │ java.util.concurrent       │
  └──────────────────┴──────────────────────────┴────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Calling list.remove(x) or list.add(x) inside a for-each loop over the same list.', fix: 'Use iterator.remove(), list.removeIf(predicate), or collect items to remove and call removeAll() after the loop.' },
    { mistake: 'Thinking ConcurrentModificationException only happens with multiple threads.', fix: 'It is mostly a single-threaded bug: modifying a collection while iterating it in the same thread.' },
    { mistake: 'Catching ConcurrentModificationException and continuing, as if it were normal control flow.', fix: 'Fail-fast is best-effort and not guaranteed. Fix the code so it never modifies the collection during iteration.' },
    { mistake: 'Assuming "no exception" means "correct" (for example removing the second-to-last element in a for-each loop).', fix: 'That case skips the last element silently. Always use iterator.remove() or removeIf().' },
    { mistake: 'Using CopyOnWriteArrayList for a list that changes often.', fix: 'Every write copies the whole array (O(n)). Use it only for read-mostly data like listener lists; otherwise use a synchronized list or another concurrent structure.' },
    { mistake: 'Modifying a HashMap while iterating its keySet() or entrySet().', fix: 'Use iterator.remove() on the entrySet iterator, map.entrySet().removeIf(...), or ConcurrentHashMap if other threads are involved.' },
  ],
  realTimeUsage: [
    'Spring Framework uses CopyOnWriteArrayList and ConcurrentHashMap internally for read-mostly registries and caches, for example lists of listeners and caches of resolved metadata, so many request threads can read them without locking.',
    'Application code in Spring Boot services commonly uses ConcurrentHashMap for in-memory caches, rate-limit counters and session-like maps, because request threads read and update it concurrently and iteration never throws.',
    'JPA/Hibernate: removing child entities by looping over a parent\'s @OneToMany collection and calling collection.remove() inside a for-each loop throws ConcurrentModificationException. The fix is parent.getChildren().removeIf(...) or an explicit iterator; with orphanRemoval = true the removed children are then deleted.',
    'Event or observer systems keep subscribers in a CopyOnWriteArrayList so a listener can unsubscribe itself while events are being dispatched, without breaking the dispatch loop.',
    'Batch jobs that clean up in-memory lists (removing invalid records before saving) use removeIf instead of index loops or for-each removal.',
  ],
  interview: [
    {
      q: 'What is the difference between fail-fast and fail-safe iterators?',
      a: 'A fail-fast iterator works on the live collection and throws ConcurrentModificationException if the collection is structurally modified after the iterator was created, except through the iterator itself. ArrayList, HashMap and most java.util collections are fail-fast. A fail-safe iterator does not throw: CopyOnWriteArrayList iterates over a snapshot of its array, and ConcurrentHashMap has weakly consistent iterators that traverse the live structure and may or may not reflect later changes. Fail-safe iterators trade freshness (and, for COW, memory and write cost) for safety under concurrent modification.',
      followUps: ['Is "fail-safe" an official Javadoc term?', 'Can a CopyOnWriteArrayList iterator remove elements?'],
    },
    {
      q: 'How does an ArrayList iterator detect concurrent modification?',
      a: 'ArrayList has a modCount field that is incremented on every structural change (add, remove, clear). The iterator copies it into expectedModCount when it is created. Each next() (and iterator remove()) compares the two and throws ConcurrentModificationException if they differ. The iterator\'s own remove() updates expectedModCount after removing, so it does not trigger the exception. set() is not structural, so it does not change modCount.',
      followUps: ['Why does removing the second-to-last element in a for-each loop not throw?', 'Is modCount volatile? What does that imply?'],
    },
    {
      q: 'Can ConcurrentModificationException happen in a single-threaded program? How do you avoid it?',
      a: 'Yes, and that is the most common case: calling list.remove() or map.put() of a new key inside a for-each loop over the same collection. Avoid it with iterator.remove(), Collection.removeIf() or Map.entrySet().removeIf() (Java 8+), by collecting changes and applying them after the loop, or by iterating over a copy (new ArrayList<>(list)). In multi-threaded code, use a concurrent collection instead.',
      followUps: ['Does a classic index-based for loop throw CME when removing?', 'What problem does removing by index inside a forward loop cause?'],
    },
    {
      q: 'Is fail-fast behavior guaranteed?',
      a: 'No. The Javadoc says fail-fast iterators throw ConcurrentModificationException on a best-effort basis, so it is wrong to write a program that depends on it for correctness; it should only be used to detect bugs. For example, ArrayList\'s hasNext() does not check modCount, so some modifications end the loop silently. In multi-threaded code without synchronization, modCount changes from another thread may not even be visible. The proper fix is correct synchronization or a concurrent collection.',
      followUps: ['When would you pick ConcurrentHashMap over Collections.synchronizedMap?', 'Why does iterating a synchronizedList still need a synchronized block?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which exception does a fail-fast iterator throw when the collection is modified during iteration?',
      options: ['IllegalStateException', 'ConcurrentModificationException', 'UnsupportedOperationException', 'IndexOutOfBoundsException'], answer: 1,
      explanation: 'Fail-fast iterators detect structural modification and throw ConcurrentModificationException from java.util.',
      whyWrong: ['IllegalStateException is thrown by iterator.remove() called before next(), not for concurrent modification.', '', 'That is thrown by unsupported operations, such as remove() on a CopyOnWriteArrayList iterator.', 'That is for bad indexes.'],
    },
    {
      difficulty: 'BASIC', question: 'Which collection has a fail-safe (snapshot) iterator?',
      options: ['ArrayList', 'HashMap', 'LinkedList', 'CopyOnWriteArrayList'], answer: 3,
      explanation: 'CopyOnWriteArrayList iterates over a snapshot of its internal array and never throws ConcurrentModificationException.',
      whyWrong: ['ArrayList\'s iterator is fail-fast.', 'HashMap\'s iterators are fail-fast.', 'LinkedList\'s iterator is fail-fast.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the safe way to remove elements from an ArrayList while iterating over it?',
      options: ['Call iterator.remove() (or use removeIf)', 'Call list.remove() inside a for-each loop', 'Wrap the loop in try-catch and ignore the exception', 'Call list.clear() and add the remaining elements back'], answer: 0,
      explanation: 'iterator.remove() keeps the iterator\'s expectedModCount in sync; removeIf() does the same internally.',
      whyWrong: ['', 'That changes modCount behind the iterator and usually throws CME.', 'Fail-fast is best-effort; ignoring the exception hides real bugs and can leave elements unprocessed.', 'That works only awkwardly and also modifies the list during iteration if done inside the loop.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
for (String s : l) {
    if (s.equals("B")) l.remove(s);
}
System.out.println(l);`,
      options: ['Throws ConcurrentModificationException', '[A, B, C]', '[A, C]', 'Compilation error'], answer: 2,
      explanation: 'After removing B (the second-to-last element), size becomes 2 and the cursor is 2. hasNext() returns false, so next() is never called and the modCount check never runs. The loop ends quietly and C is never visited. This shows fail-fast is only best-effort.',
      whyWrong: ['Surprisingly, no: hasNext() returns false before next() can check modCount.', 'B was actually removed.', '', 'The code compiles fine.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> cow = new CopyOnWriteArrayList<>(List.of("X", "Y"));
int count = 0;
for (String s : cow) {
    cow.add("N");
    count++;
}
System.out.println(count + " " + cow.size());`,
      options: ['2 4', '4 4', 'Throws ConcurrentModificationException', '2 2'], answer: 0,
      explanation: 'The iterator walks the snapshot [X, Y], so the loop runs twice. Each run adds "N" to the real list, so its size becomes 4.',
      whyWrong: ['', 'The iterator does not see elements added after it was created.', 'CopyOnWriteArrayList iterators never throw CME.', 'The adds really happen on the live list.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is modCount in ArrayList and HashMap?',
      options: ['The number of elements in the collection', 'The number of iterators currently open', 'A lock counter used for thread safety', 'A counter incremented on each structural modification, used by iterators to detect concurrent changes'], answer: 3,
      explanation: 'Iterators compare their expectedModCount with modCount to detect structural changes (adds, removes) made outside the iterator.',
      whyWrong: ['That is size.', 'Collections do not track open iterators.', 'ArrayList and HashMap have no locks; modCount is not volatile.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
for (String s : l) {
    l.set(0, "Z");
}
System.out.println(l);`,
      options: ['Throws ConcurrentModificationException', '[A, B, C]', '[Z, B, C]', 'Infinite loop'], answer: 2,
      explanation: 'set() replaces an element without changing the size, so it is not a structural modification and does not increment modCount. No exception is thrown.',
      whyWrong: ['Only structural changes (size changes) increment modCount.', 'set() really changes index 0.', '', 'The size does not grow, so the loop ends after 3 iterations.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when you call remove() on an iterator obtained from a CopyOnWriteArrayList (after calling next())?',
      options: ['The element is removed from the list', 'UnsupportedOperationException is thrown', 'ConcurrentModificationException is thrown', 'The element is removed only from the snapshot'], answer: 1,
      explanation: 'The snapshot iterator does not support element-changing operations: remove(), set() and add() throw UnsupportedOperationException. Use cow.remove(x) or cow.removeIf(...) instead.',
      whyWrong: ['The iterator cannot modify the list.', '', 'COW iterators never throw CME.', 'The snapshot array is never modified.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does "weakly consistent" mean for a ConcurrentHashMap iterator?',
      options: ['It throws CME if another thread modifies the map', 'It copies the entire map when created', 'It locks the whole map during iteration', 'It never throws CME, visits each element at most once, and may or may not reflect changes made after it was created'], answer: 3,
      explanation: 'ConcurrentHashMap iterators traverse the live table without locking it. They are safe under concurrent updates but give no guarantee of seeing the latest changes.',
      whyWrong: ['Concurrent collections never throw CME from their iterators.', 'That is the CopyOnWriteArrayList approach; CHM does not copy.', 'Reads in ConcurrentHashMap do not lock the whole map.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about fail-fast iterators is true?',
      options: ['They guarantee a ConcurrentModificationException for every concurrent change', 'They detect modification on a best-effort basis, so CME should only be used to detect bugs', 'They make collections thread-safe', 'They only fail when two threads are involved'], answer: 1,
      explanation: 'The Javadoc states fail-fast behavior cannot be guaranteed. Correct programs must not depend on catching ConcurrentModificationException.',
      whyWrong: ['Not guaranteed: some modifications slip through (e.g. removing the second-to-last element).', '', 'They detect some misuse, but give no thread safety.', 'Most CMEs happen in single-threaded code.'],
    },
  ],
  keyDefinitions: [
    { term: 'Fail-fast iterator', meaning: 'Iterator that throws ConcurrentModificationException (best-effort) if the collection is structurally modified outside the iterator.' },
    { term: 'Fail-safe iterator', meaning: 'Iterator that does not throw on concurrent modification: either a snapshot (CopyOnWriteArrayList) or weakly consistent (ConcurrentHashMap).' },
    { term: 'modCount', meaning: 'Counter in a collection incremented on each structural modification.' },
    { term: 'expectedModCount', meaning: 'The iterator\'s copy of modCount, taken at creation and updated by iterator.remove().' },
    { term: 'Structural modification', meaning: 'A change in the number of elements (add, remove, clear). set() or replacing a map value is not structural.' },
    { term: 'Weakly consistent', meaning: 'Iteration that never throws CME and may or may not reflect changes made after the iterator was created.' },
  ],
  importantNotes: [
    'ConcurrentModificationException happens most often in single-threaded code: modifying a collection inside a for-each over it.',
    'Fix: iterator.remove(), removeIf(), or modify after the loop.',
    'Fail-fast is best-effort and not guaranteed. Never rely on catching CME.',
    'CopyOnWriteArrayList: snapshot iterator, no CME, iterator.remove() unsupported, every write is O(n). Best for read-mostly lists.',
    'ConcurrentHashMap: weakly consistent iterator, no CME, may or may not see new changes.',
    '"Fail-safe" is an interview term; the Javadoc uses "snapshot" and "weakly consistent".',
  ],
  quickRevision: [
    'Iterator copies modCount → expectedModCount; next() compares them; mismatch → CME.',
    'iterator.remove() resyncs expectedModCount, so it is safe.',
    'set() is not structural → no CME.',
    'Fail-fast: java.util (ArrayList, HashMap). Fail-safe: java.util.concurrent (COW list, CHM).',
    'COW = snapshot copy; CHM = weakly consistent live view.',
  ],
}
