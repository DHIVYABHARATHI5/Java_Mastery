import type { Lesson } from '../types'

export const vector: Lesson = {
  slug: 'm4-vector',
  javaVersion: 'Java 1.0+ (legacy class, retrofitted to List in Java 1.2)',
  readMinutes: 18,
  kidExplanation:
    'Imagine a school library with only one librarian and a rule: only ONE child may touch the bookshelf at a time. Even if you only want to look at a book, you must wait in line until the child in front is done. That is safe, nobody fights over a book, but it is slow, even on days when you are the only child in the library! A Vector is a growing list with this "one at a time" rule on every single action. It was Java\'s very first list, and today we mostly use newer lists instead.',
  simplerExplanation:
    'Think of a box of crayons that grows bigger when it gets full: when the 10 slots are used, it magically becomes a 20-slot box. That is the "growing list" part. Now add a lock on the lid: every time anybody opens the box, even just to look, they must take the key, open, and give the key back. That is the "synchronized" part. Another example: a single-lane bridge with a traffic signal. Only one car crosses at a time. It is safe, but if there is only one car on the road, waiting at the signal is pure waste. ArrayList is the same box without the lock.',
  definition:
    'java.util.Vector<E> is a legacy, growable array-based implementation of the List interface whose public methods are synchronized, so only one thread can execute a method on a given Vector at a time. By default it doubles its capacity when full (or grows by capacityIncrement if you set one). It allows duplicates and null, keeps insertion order, supports index access in O(1), and also offers old-style methods such as addElement, elementAt and elements() (which returns an Enumeration). New code should use ArrayList, or a concurrent alternative when thread safety is needed.',
  why: [
    'You will meet Vector in old codebases (written before Java 1.2) and in old APIs, so you must be able to read it and migrate away from it.',
    'It explains a classic interview question: "What is the difference between ArrayList and Vector?"',
    'It teaches an important lesson: making every method synchronized does NOT make a sequence of calls thread-safe (check-then-act problems remain).',
    'Stack, another legacy class, extends Vector, so understanding Vector explains Stack\'s behaviour and flaws.',
  ],
  realWorld: {
    title: 'A bank with a single cashier counter',
    text: 'An old bank branch has one counter and one cashier. Every customer, whether depositing money or just asking for their balance, waits in the same queue. Mistakes never happen because only one person is served at a time, but the queue is slow, and on a quiet day the lock and queue are unnecessary. Modern banks have many counters for simple queries and special handling only where needed: that is like using ArrayList by default and concurrent collections only where threads really share data.',
  },
  internal: [
    'Vector has three main fields: Object[] elementData (the backing array), int elementCount (the size) and int capacityIncrement.',
    'new Vector<>() creates an array of capacity 10. new Vector<>(n) uses capacity n. new Vector<>(n, inc) also sets capacityIncrement.',
    'When an add finds the array full, it grows: if capacityIncrement > 0 the new capacity is old + capacityIncrement, otherwise it is old * 2 (doubling). The old array is copied into the new one with Arrays.copyOf. ArrayList, by contrast, grows by about 1.5x.',
    'add(e) is amortized O(1), get(i)/set(i) are O(1), add(i, e)/remove(i) are O(n) because elements shift, exactly like ArrayList.',
    'Almost every public method (add, get, size, remove, elementAt...) is declared synchronized, which means the calling thread must acquire the Vector object\'s monitor lock. In a single thread the JVM can make uncontended locks cheap, but the lock still limits concurrency: two threads can never even read at the same time.',
    'Synchronizing each method separately does not make compound actions atomic: if (!v.contains(x)) v.add(x) can still add x twice when two threads run it together. You need an external synchronized (v) { ... } block.',
    'elements() returns an Enumeration (hasMoreElements / nextElement). This Enumeration is NOT fail-fast: if the Vector changes during the loop you get no ConcurrentModificationException, just possibly surprising results. iterator() and listIterator() return fail-fast iterators.',
    'Vector was part of Java 1.0. In Java 1.2 it was retrofitted to implement List, which is why it has two sets of methods (addElement and add, elementAt and get, removeElement and remove). Since Java 21 it is also a SequencedCollection.',
  ],
  syntax: {
    code: `Vector<String> v1 = new Vector<>();         // capacity 10, doubles when full
Vector<String> v2 = new Vector<>(50);       // capacity 50
Vector<String> v3 = new Vector<>(50, 25);   // capacity 50, grows by 25

v1.add("A");              v1.addElement("B");     // modern / legacy add
v1.get(0);                v1.elementAt(0);        // modern / legacy read
v1.remove("A");           v1.removeElement("B");  // modern / legacy remove
v1.capacity();            // current length of the backing array
v1.firstElement();        v1.lastElement();

Enumeration<String> e = v1.elements();            // legacy cursor
while (e.hasMoreElements()) { String s = e.nextElement(); }

// Modern replacements
List<String> list   = new ArrayList<>();                                  // single thread
List<String> synced = Collections.synchronizedList(new ArrayList<>());   // simple locking
List<String> cow    = new CopyOnWriteArrayList<>();                       // many readers, few writers`,
    note: 'capacity() is how many slots the array has; size() is how many elements are actually stored.',
  },
  example: {
    title: 'Watching a Vector double its capacity, and reading it with an Enumeration',
    code: `import java.util.Enumeration;
import java.util.Vector;

public class VectorDemo {
    public static void main(String[] args) {
        Vector<Integer> marks = new Vector<>(3);
        System.out.println("Capacity: " + marks.capacity() + ", Size: " + marks.size());

        marks.add(85);
        marks.add(92);
        marks.add(78);
        System.out.println("Capacity: " + marks.capacity() + ", Size: " + marks.size());

        marks.add(64);
        System.out.println("Capacity: " + marks.capacity() + ", Size: " + marks.size());

        marks.addElement(99);
        System.out.println("Marks: " + marks);
        System.out.println("elementAt(1): " + marks.elementAt(1));
        System.out.println("firstElement: " + marks.firstElement());
        System.out.println("lastElement: " + marks.lastElement());

        Enumeration<Integer> en = marks.elements();
        int total = 0;
        while (en.hasMoreElements()) {
            total += en.nextElement();
        }
        System.out.println("Total: " + total);

        marks.removeElement(64);
        System.out.println("After remove: " + marks);
    }
}`,
    output: `Capacity: 3, Size: 0
Capacity: 3, Size: 3
Capacity: 6, Size: 4
Marks: [85, 92, 78, 64, 99]
elementAt(1): 92
firstElement: 85
lastElement: 99
Total: 418
After remove: [85, 92, 78, 99]`,
    lineByLine: [
      { lines: '1-2', text: 'Enumeration and Vector are both in java.util.' },
      { lines: '6', text: 'Creates a Vector whose backing array has 3 slots. capacityIncrement is 0, which means "double when full".' },
      { lines: '7', text: 'capacity() is the array length (3); size() is the number of stored elements (0).' },
      { lines: '9-11', text: 'Three synchronized add calls fill all 3 slots. Integers are autoboxed.' },
      { lines: '12', text: 'Capacity is still 3 and size is 3: the array is now full.' },
      { lines: '14', text: 'The 4th add finds no free slot, so the Vector grows to 3 * 2 = 6 and copies the old elements into the new array.' },
      { lines: '15', text: 'Capacity 6, size 4. (An ArrayList would have grown by about 1.5x instead.)' },
      { lines: '17', text: 'addElement() is the legacy Java 1.0 name for add().' },
      { lines: '19', text: 'elementAt(1) is the legacy name for get(1). O(1) array access.' },
      { lines: '20-21', text: 'firstElement() and lastElement() return the first and last elements (they throw NoSuchElementException if empty).' },
      { lines: '23', text: 'elements() returns an Enumeration, the legacy way to walk a Vector.' },
      { lines: '25-27', text: 'hasMoreElements() and nextElement() are the Enumeration versions of hasNext() and next(). Each value is unboxed and added to total.' },
      { lines: '28', text: '85 + 92 + 78 + 64 + 99 = 418.' },
      { lines: '30', text: 'removeElement(Object) removes the first element equal to 64 (the VALUE 64, not index 64). Later elements shift left.' },
      { lines: '31', text: 'Prints the remaining elements.' },
    ],
  },
  execution: [
    'new Vector<>(3): elementData = new Object[3], elementCount = 0, capacityIncrement = 0.',
    'Line 7 prints capacity 3, size 0.',
    'add(85), add(92), add(78): each call locks the Vector, stores the value at index elementCount, increments elementCount, then unlocks. The array is now full.',
    'add(64): elementCount (3) == array length (3), so grow() runs. capacityIncrement is 0, so new capacity = 3 + 3 = 6. Arrays.copyOf copies the 3 values into a new 6-slot array, then 64 is stored at index 3.',
    'Line 15 prints capacity 6, size 4. addElement(99) stores 99 at index 4 (no growth needed).',
    'elementAt(1) returns 92; firstElement() returns 85; lastElement() returns 99.',
    'elements() gives an Enumeration with an internal counter starting at 0. The loop reads 85, 92, 78, 64, 99 and total becomes 418.',
    'removeElement(64) finds 64 at index 3, shifts 99 left into index 3, sets the last slot to null and decrements elementCount to 4.',
  ],
  animation: 'arraylist',
  diagram: {
    title: 'Vector internals: synchronized methods around a growable array',
    ascii: `   Thread A ──┐                     ┌── Thread B (must WAIT)
              ▼                     ▼
   ┌───────────────── lock (Vector monitor) ─────────────────┐
   │ Vector                                                   │
   │   elementCount = 4      capacityIncrement = 0 (double)   │
   │   elementData:                                           │
   │   ┌────┬────┬────┐                                       │
   │   │ 85 │ 92 │ 78 │   full! add(64) →  grow 3 → 6         │
   │   └────┴────┴────┘                                       │
   │   ┌────┬────┬────┬────┬──────┬──────┐                   │
   │   │ 85 │ 92 │ 78 │ 64 │ null │ null │                   │
   │   └────┴────┴────┴────┴──────┴──────┘                   │
   └──────────────────────────────────────────────────────────┘

   Growth:  Vector     10 → 20 → 40 → 80   (x2, or +capacityIncrement)
            ArrayList  10 → 15 → 22 → 33   (about x1.5)`,
  },
  mistakes: [
    {
      mistake: 'Using Vector in new code "to be safe".',
      fix: 'Use ArrayList by default. If several threads really share a list, pick Collections.synchronizedList or CopyOnWriteArrayList deliberately, or redesign so the list is not shared.',
    },
    {
      mistake: 'Believing that a Vector makes compound operations thread-safe, e.g. if (!v.contains(x)) v.add(x);',
      fix: 'Each method is atomic, but the pair is not. Wrap compound actions in synchronized (v) { ... } or use a structure built for it (e.g. a concurrent Set via ConcurrentHashMap.newKeySet()).',
    },
    {
      mistake: 'Calling marks.remove(64) on a Vector<Integer> to remove the value 64.',
      fix: 'remove(int) removes by INDEX and would throw ArrayIndexOutOfBoundsException here. Use remove(Integer.valueOf(64)) or removeElement(64).',
    },
    {
      mistake: 'Confusing capacity() with size().',
      fix: 'capacity() is the length of the backing array; size() is how many elements you actually added. Loops must use size().',
    },
    {
      mistake: 'Expecting an Enumeration to throw ConcurrentModificationException when the Vector changes during the loop.',
      fix: 'Vector\'s Enumeration is not fail-fast. Use iterator() (fail-fast) and modify through iterator.remove(), or avoid changing the Vector while looping.',
    },
  ],
  realTimeUsage: [
    'Modern Spring Boot and JPA code essentially never uses Vector. Repository methods return List (backed by ArrayList or Hibernate wrappers), and shared state is handled with concurrent collections or by keeping beans stateless.',
    'Old Swing desktop applications used Vector heavily (DefaultTableModel and JList constructors accept Vectors). You may still meet this in long-lived enterprise tools.',
    'Code-quality tools such as SonarQube flag Vector, Hashtable and Stack as legacy classes and suggest ArrayList, HashMap and Deque instead.',
    'When a Spring singleton bean must hold a shared list of listeners or configuration that is read often and changed rarely, CopyOnWriteArrayList is the common choice.',
    'Migration tasks in legacy enterprise systems often include "replace Vector/Hashtable/Enumeration with ArrayList/HashMap/Iterator", a good reason to understand both sets of methods.',
  ],
  interview: [
    {
      q: 'What are the differences between ArrayList and Vector?',
      a: 'Both are resizable-array List implementations with O(1) get(i). Vector\'s methods are synchronized, ArrayList\'s are not, so ArrayList is faster in single-threaded code. Vector doubles its capacity by default (or grows by capacityIncrement), ArrayList grows by about 50%. Vector is a legacy class from Java 1.0 with extra methods like addElement, elementAt and elements() (Enumeration). ArrayList came with the Collections Framework in Java 1.2. Both iterators from iterator() are fail-fast; Vector\'s Enumeration is not.',
      followUps: ['Is Vector completely thread-safe?', 'How do you make an ArrayList synchronized?', 'What is the default capacity of each?'],
    },
    {
      q: 'Why is Vector discouraged even in multi-threaded programs?',
      a: 'Its per-method locking is both too much and too little. Too much, because every read takes a lock and blocks other readers. Too little, because compound actions such as check-then-act or iterate-and-modify still need external synchronization. Purpose-built options are better: CopyOnWriteArrayList for read-mostly lists, Collections.synchronizedList when you just need a simple lock, or concurrent queues like ConcurrentLinkedQueue and BlockingQueue implementations.',
      followUps: ['How does CopyOnWriteArrayList achieve thread safety?', 'What is a check-then-act race condition?'],
    },
    {
      q: 'What is the difference between Enumeration and Iterator?',
      a: 'Enumeration is the legacy (Java 1.0) cursor with hasMoreElements() and nextElement(); it cannot remove elements. Iterator (Java 1.2) has hasNext(), next() and remove(), works with every Collection, and the iterators of the standard collections are fail-fast. Vector.elements() returns a non-fail-fast Enumeration. Since Java 9, Enumeration has asIterator() to adapt old code.',
      followUps: ['What does fail-fast mean?', 'Which legacy classes return an Enumeration?'],
    },
    {
      q: 'How do you iterate safely over Collections.synchronizedList?',
      a: 'Individual calls are synchronized, but iteration is a sequence of calls. The Javadoc says you must manually lock: synchronized (list) { for (String s : list) { ... } }. Otherwise another thread could modify the list mid-loop and cause ConcurrentModificationException.',
      followUps: ['Does CopyOnWriteArrayList need that lock?', 'What is the cost of a write in CopyOnWriteArrayList?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which statement best describes java.util.Vector?',
      options: ['A fixed-size array', 'A legacy, synchronized, growable array-based List', 'A linked list of nodes', 'A thread-safe Set'],
      answer: 1,
      explanation: 'Vector is a Java 1.0 class backed by a growable array, with synchronized methods, later retrofitted to implement List.',
      whyWrong: ['Vector grows automatically.', '', 'It uses an array, not nodes.', 'It is a List: duplicates and order are kept.'],
    },
    {
      difficulty: 'BASIC',
      question: 'By default (capacityIncrement = 0), how does a Vector grow when full?',
      options: ['By 1 slot', 'By 50%', 'By 10 slots', 'It doubles its capacity'],
      answer: 3,
      explanation: 'With no capacityIncrement, the new capacity is twice the old capacity.',
      whyWrong: ['Growing by 1 would make add O(n) every time.', 'That is ArrayList\'s growth policy.', '10 is the default initial capacity, not the growth step.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `Vector<Integer> v = new Vector<>();
System.out.println(v.capacity());`,
      options: ['10', '0', '16', '1'],
      answer: 0,
      explanation: 'The no-arg constructor creates a backing array of 10 slots immediately.',
      whyWrong: ['', '0 is the size, not the capacity.', '16 is HashMap\'s default capacity.', 'There is no capacity 1 default.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Vector<Integer> v = new Vector<>(4, 3);
for (int i = 0; i < 5; i++) v.add(i);
System.out.println(v.capacity());`,
      options: ['8', '5', '7', '4'],
      answer: 2,
      explanation: 'Initial capacity 4 with capacityIncrement 3. The 5th add grows it to 4 + 3 = 7 (it does not double because an increment was given).',
      whyWrong: ['Doubling only happens when capacityIncrement is 0.', 'Capacity is not trimmed to the size.', '', 'Five elements cannot fit in 4 slots.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Which two methods does Enumeration provide?',
      options: ['hasNext() and next()', 'hasMoreElements() and nextElement()', 'hasNext() and remove()', 'first() and next()'],
      answer: 1,
      explanation: 'Enumeration has hasMoreElements() and nextElement(). It has no remove().',
      whyWrong: ['Those are Iterator methods.', '', 'Those belong to Iterator.', 'These methods do not exist on Enumeration.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Two threads run this on a shared Vector v. What is true?',
      code: `if (!v.contains("X")) {
    v.add("X");
}`,
      options: ['"X" can never be added twice because Vector is synchronized', 'It does not compile', 'It throws ConcurrentModificationException', '"X" may be added twice, because contains and add are separate atomic calls'],
      answer: 3,
      explanation: 'Both threads can pass the contains check before either adds. Use synchronized (v) { ... } around the whole check-then-act.',
      whyWrong: ['Each call is atomic, but the pair is not.', 'It compiles fine.', 'No iteration is happening, so no CME.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `Vector<String> v = new Vector<>();
v.add("A");
v.add("B");
Enumeration<String> e = v.elements();
v.add("C");
while (e.hasMoreElements()) System.out.print(e.nextElement());`,
      options: ['ABC', 'AB', 'ConcurrentModificationException', 'Compilation error'],
      answer: 0,
      explanation: 'Vector\'s Enumeration is not fail-fast. It just checks its counter against the current size on each call, so it sees "C" too.',
      whyWrong: ['', 'The Enumeration is not a snapshot; it reads the live Vector.', 'Only iterator()/listIterator() are fail-fast.', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'A list is read by many threads thousands of times per second but changed only a few times a day. Which is the best fit?',
      options: ['Vector', 'Collections.synchronizedList(new ArrayList<>())', 'CopyOnWriteArrayList', 'LinkedList'],
      answer: 2,
      explanation: 'CopyOnWriteArrayList lets readers proceed without locking; each write copies the array, which is fine when writes are rare.',
      whyWrong: ['Every read takes a lock, blocking other readers.', 'Same problem: every read is locked.', '', 'Not thread-safe at all.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which is NOT a real difference between ArrayList and Vector?',
      options: ['Vector\'s methods are synchronized', 'Vector doubles by default; ArrayList grows by about 1.5x', 'Vector has legacy methods like elementAt and elements()', 'Vector allows null elements but ArrayList does not'],
      answer: 3,
      explanation: 'Both ArrayList and Vector allow null and duplicates. The other three are genuine differences.',
      whyWrong: ['This is a real difference.', 'This is a real difference.', 'This is a real difference.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'What must you do when iterating over a list returned by Collections.synchronizedList?',
      options: ['Wrap the loop in synchronized (list) { ... }', 'Nothing, iteration is automatically safe', 'Call list.lock() first', 'Convert it to a Vector'],
      answer: 0,
      explanation: 'The Javadoc requires manual synchronization on the returned list during iteration.',
      whyWrong: ['', 'Only individual method calls are synchronized.', 'There is no lock() method on List.', 'Vector has the same iteration problem.'],
    },
  ],
  keyDefinitions: [
    { term: 'Vector', meaning: 'Legacy synchronized, growable array implementation of List.' },
    { term: 'Synchronized method', meaning: 'A method that a thread may run only after acquiring the object\'s monitor lock.' },
    { term: 'capacityIncrement', meaning: 'Amount a Vector grows by when full; 0 means double.' },
    { term: 'Enumeration', meaning: 'Legacy cursor with hasMoreElements() and nextElement(); no remove; not fail-fast for Vector.' },
    { term: 'CopyOnWriteArrayList', meaning: 'Thread-safe List that copies its array on every write; reads need no locks.' },
  ],
  importantNotes: [
    'Default capacity 10; doubles when full unless capacityIncrement > 0.',
    'Synchronized per method, not per sequence of calls: compound actions still need external locking.',
    'Iterators from iterator() are fail-fast; the Enumeration from elements() is not.',
    'Vector allows null and duplicates, like ArrayList.',
    'Prefer ArrayList; for threads choose Collections.synchronizedList or CopyOnWriteArrayList deliberately.',
  ],
  quickRevision: [
    'Vector = old ArrayList + synchronized on every method.',
    'Growth: x2 (Vector) vs about x1.5 (ArrayList).',
    'Legacy API: addElement, elementAt, removeElement, elements() → Enumeration.',
    'Stack extends Vector.',
    'Discouraged: slow under contention and still not safe for check-then-act.',
  ],
}
