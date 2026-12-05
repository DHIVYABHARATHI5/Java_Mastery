import type { Lesson } from '../types'

export const internalWorkingOfArrayList: Lesson = {
  slug: 'm4-internal-working-of-arraylist',
  javaVersion: 'Java 8+ behaviour (lazy allocation since Java 8; ArraysSupport.newLength since Java 15+)',
  readMinutes: 21,
  kidExplanation:
    'Imagine you keep your stickers in a small box with 10 slots. When the box is full and you get one more sticker, you do not throw it away. You buy a bigger box with 15 slots, move all 10 stickers into it one by one, put the new sticker in, and throw away the old box. When that one fills up, you buy a box with 22 slots, and so on. An ArrayList does exactly this behind the scenes: it keeps things in a fixed-size array, and when it is full, it makes a bigger array (about one and a half times bigger) and copies everything across.',
  simplerExplanation:
    'An ArrayList is a family that moves house when it runs out of rooms. In a 10-room house, the 11th family member means moving to a 15-room house: everyone packs and moves (copying), which takes time, but then there is space for several more people without moving again. Another example: a cinema that opens a bigger hall when the small hall is full, and walks everyone over. Most of the time new people just sit in an empty seat (fast); once in a while everyone has to move (slow), but on average it is still quick.',
  definition:
    'Internally, an ArrayList is a wrapper around a plain Object[] array called elementData plus an int size that counts the elements actually stored. The array length is the capacity. When an add finds the array full, the list grows: it creates a new array of about 1.5x the old length (newCapacity = oldCapacity + (oldCapacity >> 1)) and copies the old elements with Arrays.copyOf. A list created with new ArrayList<>() starts with a shared empty array and allocates capacity 10 only on the first add.',
  why: [
    'It explains the performance of every ArrayList operation: why get is O(1), why add at the end is amortized O(1), and why add/remove in the middle is O(n).',
    'It tells you when to pre-size a list (new ArrayList<>(n) or ensureCapacity) to avoid repeated copying.',
    'It explains ConcurrentModificationException, which comes from the modCount counter.',
    'It is one of the most frequently asked Java interview questions, together with HashMap internals.',
    'It explains memory behaviour: clear() does not shrink the array, and trimToSize() is needed to release unused capacity.',
  ],
  realWorld: {
    title: 'A growing office',
    text: 'A start-up rents an office with 10 desks. When the 11th employee joins, they move to a 15-desk office, moving everyone\'s things (expensive, but rare). The next 4 hires just take free desks (cheap). Then they move to a 22-desk office, and so on. If the company already knows it will hire 100 people this year, it rents a 100-desk office on day one (new ArrayList<>(100)) and never moves. That is exactly how ArrayList capacity works.',
  },
  internal: [
    'Fields (OpenJDK 17/21): transient Object[] elementData; private int size; static final int DEFAULT_CAPACITY = 10; plus two shared empty arrays: EMPTY_ELEMENTDATA (used by new ArrayList<>(0)) and DEFAULTCAPACITY_EMPTY_ELEMENTDATA (used by new ArrayList<>()). modCount is inherited from AbstractList.',
    'Lazy allocation: new ArrayList<>() does NOT create a 10-slot array. elementData points to the shared DEFAULTCAPACITY_EMPTY_ELEMENTDATA (length 0). The first add() allocates new Object[10]. new ArrayList<>(n) allocates an array of length n immediately.',
    'add(e): increments modCount; if size == elementData.length the list calls grow(); then elementData[size] = e and size++.',
    'grow(): if the array is the default empty one, allocate max(10, needed). Otherwise newCapacity = ArraysSupport.newLength(old, minGrowth, old >> 1), which is normally old + (old >> 1), i.e. about 1.5x. elementData = Arrays.copyOf(elementData, newCapacity) copies the references into the new array; the old array becomes garbage.',
    'Capacity sequence for a no-arg list: 0 → 10 → 15 → 22 → 33 → 49 → 73 ... For new ArrayList<>(0) the growth starts as 1, 2, 3, 4, 6, 9 because old >> 1 is 0 for very small arrays and the minimum growth of 1 is used.',
    'Amortized O(1) add: most adds just write into a free slot. A copy of n elements happens only when the array is full, and since the capacity grows by a constant factor, the total copying work over n adds is O(n). So the average (amortized) cost per add is O(1), though a single add that triggers growth is O(n).',
    'add(index, e) and remove(index) use System.arraycopy to shift all elements after index by one place: O(n - index). remove also sets the freed last slot to null so the object can be garbage collected.',
    'get(i) and set(i, e) check the index with Objects.checkIndex(i, size) and access elementData[i] directly: O(1). The check is against size, not capacity, so unused capacity is never readable.',
    'modCount counts structural changes (add, remove, clear...). An iterator remembers expectedModCount; next() throws ConcurrentModificationException if they differ. This is fail-fast behaviour, best-effort only, not a thread-safety guarantee.',
    'The array never shrinks automatically. clear() and remove() null out slots but keep the capacity. trimToSize() shrinks the array to size; ensureCapacity(n) grows it once in advance. The maximum practical capacity is close to Integer.MAX_VALUE (the JDK uses a soft limit of Integer.MAX_VALUE - 8).',
    'elementData is transient: ArrayList has custom writeObject/readObject that serialize only the first size elements, not the empty capacity.',
  ],
  syntax: {
    code: `// Simplified view of java.util.ArrayList (OpenJDK 17/21)
transient Object[] elementData;   // the real storage
private int size;                 // number of elements actually stored
private static final int DEFAULT_CAPACITY = 10;

public boolean add(E e) {
    modCount++;
    if (size == elementData.length)
        elementData = grow(size + 1);
    elementData[size++] = e;
    return true;
}

private Object[] grow(int minCapacity) {
    int old = elementData.length;
    if (old > 0 || elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
        int newCap = ArraysSupport.newLength(old, minCapacity - old, old >> 1);
        return elementData = Arrays.copyOf(elementData, newCap);
    }
    return elementData = new Object[Math.max(DEFAULT_CAPACITY, minCapacity)];
}

// Tuning
list.ensureCapacity(1000);   // grow once in advance
list.trimToSize();           // shrink capacity to size`,
    note: 'This is a simplified sketch; the real source splits add into a private helper, but the logic is the same. old >> 1 is a fast way to compute old / 2.',
  },
  example: {
    title: 'Simulating ArrayList growth and seeing modCount in action',
    code: `import java.util.*;

public class GrowthDemo {
    static Object[] elementData = {};
    static int size = 0;

    static void add(Object e) {
        if (size == elementData.length) {
            int old = elementData.length;
            int newCapacity = (old == 0) ? 10 : old + (old >> 1);
            elementData = Arrays.copyOf(elementData, newCapacity);
            System.out.println("Grow: " + old + " -> " + newCapacity);
        }
        elementData[size++] = e;
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 23; i++) {
            add(i);
        }
        System.out.println("size=" + size + ", capacity=" + elementData.length);

        List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));
        try {
            for (Integer x : list) {
                if (x == 2) {
                    list.remove(x);
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("CME: list changed during iteration");
        }
        System.out.println("list = " + list);
    }
}`,
    output: `Grow: 0 -> 10
Grow: 10 -> 15
Grow: 15 -> 22
Grow: 22 -> 33
size=23, capacity=33
CME: list changed during iteration
list = [1, 3, 4]`,
    lineByLine: [
      { lines: '4', text: 'Our own elementData starts as an empty array, just like a real new ArrayList<>().' },
      { lines: '5', text: 'size counts how many slots are actually used.' },
      { lines: '8', text: 'The array is full when size equals its length (capacity).' },
      { lines: '10', text: 'The same rule as the JDK: first growth gives 10, later growth is old + old/2 (old >> 1 is a right shift by one bit = divide by 2).' },
      { lines: '11', text: 'Arrays.copyOf creates a new, bigger array and copies the existing references into it.' },
      { lines: '12', text: 'Prints each time a growth (and a full copy) happens.' },
      { lines: '14', text: 'Stores the element in the next free slot and increases size.' },
      { lines: '18-20', text: 'Adds 23 elements. Growth happens only 4 times; the other 19 adds just write into a free slot.' },
      { lines: '21', text: 'Size is 23 but capacity is 33: 10 slots are reserved for future adds.' },
      { lines: '23', text: 'A real java.util.ArrayList with 4 elements.' },
      { lines: '25-29', text: 'The for-each loop uses an Iterator. Removing through the LIST (not the iterator) increments modCount.' },
      { lines: '30-31', text: 'On the next iteration, next() sees modCount != expectedModCount and throws ConcurrentModificationException.' },
      { lines: '33', text: 'The removal itself did happen before the exception, so the list is [1, 3, 4].' },
    ],
  },
  execution: [
    'elementData is a 0-length array. The first add sees size (0) == length (0): it grows to 10 and prints "Grow: 0 -> 10".',
    'Adds 2 to 10 fill the free slots with no copying.',
    'Add 11 finds the array full: newCapacity = 10 + (10 >> 1) = 15. All 10 references are copied into the new array. "Grow: 10 -> 15".',
    'Add 16: 15 + 7 = 22 ("Grow: 15 -> 22"). Add 23: 22 + 11 = 33 ("Grow: 22 -> 33"). Final size 23, capacity 33.',
    'A real ArrayList [1, 2, 3, 4] is created. The for-each loop gets an Iterator with expectedModCount = modCount.',
    'When x is 2, list.remove(x) calls remove(Object) (x is an Integer), shifts 3 and 4 left, and increments modCount.',
    'hasNext() checks cursor (2) != size (3): true. next() checks modCount and throws ConcurrentModificationException, which is caught.',
    'The list now holds [1, 3, 4].',
  ],
  animation: 'arraylist',
  diagram: {
    title: 'Inside an ArrayList: elementData, size and growth',
    ascii: `  new ArrayList<>()      elementData ──▶ {} (shared empty array)   size=0
  first add("A")         elementData ──▶ [A| | | | | | | | | ]      cap=10 size=1

  full at size 10:       [A|B|C|D|E|F|G|H|I|J]                       cap=10
  add("K") → grow:  newCap = 10 + (10 >> 1) = 15
                         Arrays.copyOf ──────────────┐
                         [A|B|C|D|E|F|G|H|I|J|K| | | | ]             cap=15 size=11
                         (old array → garbage)

  remove(1):  [A|B|C|D|E]  →  System.arraycopy shifts left  →  [A|C|D|E|null]
                  ▲ removed       O(n - index)                  last slot nulled for GC

  capacity:  0 → 10 → 15 → 22 → 33 → 49 → 73 ...   (about 1.5x each time)
  modCount++ on every structural change; iterator checks it → fail-fast CME`,
  },
  mistakes: [
    { mistake: 'Believing new ArrayList<>() immediately allocates an array of 10.', fix: 'Since Java 8 the array is allocated lazily; the first add() creates the 10-slot array.' },
    { mistake: 'Saying ArrayList doubles its size when full.', fix: 'It grows by about 50%: newCapacity = old + (old >> 1). Doubling is Vector\'s default behaviour.' },
    { mistake: 'Confusing size and capacity, e.g. new ArrayList<>(50).get(0).', fix: 'Capacity is the array length; size is the element count. Indexes are checked against size, so get(0) on an empty list throws IndexOutOfBoundsException.' },
    { mistake: 'Adding millions of elements one by one into a default list when the count is known.', fix: 'Pre-size with new ArrayList<>(expected) or call ensureCapacity(expected) to avoid repeated growth and copying.' },
    { mistake: 'Expecting clear() to free memory.', fix: 'clear() nulls the slots but keeps the big array. Call trimToSize() or create a new list if the memory matters.' },
    { mistake: 'Relying on ConcurrentModificationException for thread safety.', fix: 'Fail-fast is best-effort and not guaranteed. Use proper synchronization or concurrent collections for multi-threaded access.' },
  ],
  realTimeUsage: [
    'When mapping a known number of entities to DTOs, experienced developers pre-size: new ArrayList<>(entities.size()), so no growth happens during the loop.',
    'Batch jobs (Spring Batch, bulk imports) that collect thousands of records reuse or pre-size lists to reduce garbage and copying.',
    'Hibernate wraps entity List fields in PersistentBag, which delegates to an underlying list (typically an ArrayList), so these internals apply to loaded relationships as well.',
    'Memory profiling (heap dumps in production) often shows large Object[] arrays owned by ArrayLists that were filled once and cleared; trimToSize() or re-creating the list fixes such leaks.',
    'Fail-fast iterators help catch bugs early in services where code accidentally modifies a list while looping over it.',
  ],
  interview: [
    {
      q: 'Explain the internal working of ArrayList.',
      a: 'ArrayList wraps an Object[] elementData and an int size. new ArrayList<>() starts with a shared empty array; the first add allocates capacity 10. add(e) writes at elementData[size] and increments size. When size equals the array length, grow() creates a new array of old + (old >> 1), about 1.5x, and copies elements using Arrays.copyOf. get/set are O(1) direct array accesses; add at the end is amortized O(1); add/remove at an index shift elements with System.arraycopy, which is O(n). Structural changes increment modCount, which iterators use to fail fast.',
      followUps: ['Why 1.5x and not 2x?', 'What happens with new ArrayList<>(0)?', 'Is the array ever shrunk automatically?'],
    },
    {
      q: 'Why is add() amortized O(1) when growing requires copying all elements?',
      a: 'Copying happens only when the array is full, and each growth multiplies the capacity by about 1.5. For n adds, the copies are of sizes like 10, 15, 22, 33 ... up to n, a geometric series whose sum is a constant times n. So the total cost of n adds is O(n), and the average cost per add is O(1). A single add that triggers growth is still O(n).',
      followUps: ['What would happen if capacity grew by a fixed +10 each time?', 'How does ensureCapacity help?'],
    },
    {
      q: 'What is modCount and how does it cause ConcurrentModificationException?',
      a: 'modCount (from AbstractList) is incremented on every structural modification such as add, remove or clear. When an iterator is created it stores expectedModCount = modCount. Each next() call (and iterator remove) checks the two; if the list was structurally modified by something other than the iterator itself, they differ and ConcurrentModificationException is thrown. It is best-effort fail-fast behaviour, not a concurrency guarantee.',
      followUps: ['Does set() change modCount?', 'Why does removing the second-last element in a for-each loop not throw?'],
    },
    {
      q: 'What is the difference between size and capacity, and when would you use ensureCapacity or trimToSize?',
      a: 'Size is the number of elements stored; capacity is the length of the internal array. Capacity is always at least size. Use new ArrayList<>(n) or ensureCapacity(n) when you know roughly how many elements will be added, to avoid repeated growth and copying. Use trimToSize() after building a large list that will not grow further, to release unused memory.',
      followUps: ['Is there a method to read the capacity?', 'What is the default capacity?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What data structure does ArrayList use internally?',
      options: ['Doubly linked nodes', 'An Object[] array', 'A hash table', 'A red-black tree'], answer: 1,
      explanation: 'ArrayList stores references in an Object[] called elementData.',
      whyWrong: ['That is LinkedList.', '', 'That is HashMap/HashSet.', 'That is TreeMap/TreeSet.'],
    },
    {
      difficulty: 'BASIC', question: 'What capacity does a list created with new ArrayList<>() get on its first add()?',
      options: ['0', '16', '5', '10'], answer: 3,
      explanation: 'DEFAULT_CAPACITY is 10. It is allocated lazily on the first add.',
      whyWrong: ['The capacity is 0 only before the first add.', '16 is HashMap\'s default capacity.', 'There is no such default.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is the time complexity of list.get(index) on an ArrayList?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 0,
      explanation: 'get reads elementData[index] directly after a bounds check.',
      whyWrong: ['', 'No searching or tree is involved.', 'That is LinkedList.get.', 'Nothing is sorted.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A default ArrayList has 10 elements and capacity 10. You add one more. What is the new capacity?',
      options: ['20', '11', '15', '16'], answer: 2,
      explanation: 'newCapacity = 10 + (10 >> 1) = 10 + 5 = 15.',
      whyWrong: ['ArrayList does not double (Vector does by default).', 'It grows by about 50%, not by 1.', '', '16 would come from different rules, not ArrayList\'s.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'When is the backing array of new ArrayList<>() actually allocated with real capacity?',
      options: ['At class loading time', 'In the constructor', 'When size() is first called', 'On the first add()'], answer: 3,
      explanation: 'Since Java 8 the no-arg constructor points to a shared empty array; the 10-slot array is created on the first add.',
      whyWrong: ['Class loading creates no list storage.', 'The constructor only assigns the shared empty array.', 'size() just returns the counter.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why is list.remove(0) on an ArrayList with n elements O(n)?',
      options: ['It searches the whole list for index 0', 'All remaining n - 1 elements are shifted one position left', 'It allocates a new array every time', 'It sorts the list after removal'], answer: 1,
      explanation: 'System.arraycopy moves every element after index 0 one place left to fill the gap.',
      whyWrong: ['Index 0 is reached directly.', '', 'remove does not reallocate; it shifts within the same array.', 'ArrayList never sorts itself.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<Integer> w = new ArrayList<>(List.of(1, 2, 3));
for (Integer i : w) {
    if (i == 2) w.remove(i);
}
System.out.println(w);`,
      options: ['[1, 3]', 'ConcurrentModificationException', '[1, 2, 3]', '[1, 2]'], answer: 0,
      explanation: 'After removing 2, size becomes 2 and the cursor is 2, so hasNext() returns false and the loop ends before next() can check modCount. No exception is thrown. This shows fail-fast is not guaranteed.',
      whyWrong: ['', 'The loop exits before next() runs the modCount check.', 'The value 2 is removed (remove(Object), since i is an Integer).', 'Value 2 is removed, not 3.'],
    },
    {
      difficulty: 'ADVANCED', question: 'You create new ArrayList<>(0) and add one element. What is the capacity now?',
      options: ['10', '15', '1', '0'], answer: 2,
      explanation: 'new ArrayList<>(0) uses EMPTY_ELEMENTDATA, not the default-capacity marker, so the first growth is only to the minimum needed: 1. Its growth goes 1, 2, 3, 4, 6, 9...',
      whyWrong: ['The default 10 applies only to the no-arg constructor.', 'There is no rule that gives 15 here.', '', 'The element must fit, so capacity is at least 1.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is add() at the end of an ArrayList described as "amortized O(1)"?',
      options: ['Because it never copies the array', 'Because Java uses a linked list when the array is full', 'Because copying happens rarely and capacity grows by a constant factor, so total work for n adds is O(n)', 'Because the JIT compiler removes the copying'], answer: 2,
      explanation: 'Occasional O(n) copies spread over many cheap adds average out to a constant cost per add, thanks to geometric (1.5x) growth.',
      whyWrong: ['It does copy when the array is full.', 'ArrayList always uses an array.', '', 'The JIT does not remove the copy.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens here?',
      code: `List<Integer> cap = new ArrayList<>(20);
System.out.println(cap.size());
cap.get(0);`,
      options: ['Prints 20, then returns null', 'Prints 0, then throws IndexOutOfBoundsException', 'Prints 20, then throws IndexOutOfBoundsException', 'Prints 0, then returns null'], answer: 1,
      explanation: '20 is the capacity, not the size. size() is 0, and get checks the index against size, so get(0) throws IndexOutOfBoundsException.',
      whyWrong: ['size is 0, not 20.', '', 'size is 0, not 20.', 'Unused capacity is never readable; get throws.'],
    },
  ],
  keyDefinitions: [
    { term: 'elementData', meaning: 'The internal Object[] that stores ArrayList elements.' },
    { term: 'Capacity', meaning: 'Length of elementData; how many elements fit before the next growth.' },
    { term: 'Growth formula', meaning: 'newCapacity = oldCapacity + (oldCapacity >> 1), about 1.5x.' },
    { term: 'Amortized O(1)', meaning: 'Average cost per operation over a long sequence is constant, even if some single operations are expensive.' },
    { term: 'modCount', meaning: 'Counter of structural modifications used by fail-fast iterators.' },
  ],
  importantNotes: [
    'Default capacity 10, allocated lazily on the first add (no-arg constructor only).',
    'Growth is about 1.5x (old + old >> 1), done with Arrays.copyOf. Vector doubles by default.',
    'add/remove at an index use System.arraycopy: O(n). get/set: O(1).',
    'The array never shrinks automatically; use trimToSize().',
    'Fail-fast CME is best-effort; removing the second-last element in for-each does not throw.',
  ],
  quickRevision: [
    'Object[] elementData + int size.',
    'Capacity: 0 → 10 → 15 → 22 → 33 → 49 ...',
    'Pre-size with new ArrayList<>(n) or ensureCapacity(n).',
    'modCount++ on structural change → iterator detects → ConcurrentModificationException.',
  ],
}
