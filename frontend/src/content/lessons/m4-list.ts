import type { Lesson } from '../types'

export const listInterface: Lesson = {
  slug: 'm4-list',
  javaVersion: 'Java 1.2+ (List.of Java 9, getFirst/getLast Java 21)',
  readMinutes: 19,
  kidExplanation:
    'Think of the queue of kids standing for the school photo. Everyone has a position: first, second, third. Two kids can even have the same name, and they still stand in different places. If a new kid squeezes in at position 2, everyone behind moves one step back. If you say "who is at position 3?", the teacher can point right away. A Java List is exactly that line: things in a fixed order, each with a position number (starting from 0), and repeats are allowed.',
  simplerExplanation:
    'A List is a numbered to-do list on paper: 0. buy milk, 1. do homework, 2. buy milk again. Order matters, and the same thing can appear twice. Another example: a music playlist. Songs play in order, you can jump to song number 5, you can add a song in the middle, and the same song can be on the list twice.',
  definition:
    'java.util.List<E> is an interface that extends Collection<E> (and, since Java 21, SequencedCollection<E>). It represents an ordered sequence of elements where each element has a zero-based index, duplicates are allowed, and (for most implementations) null is allowed. It adds index-based methods such as get(int), set(int, E), add(int, E), remove(int), indexOf, lastIndexOf, subList and listIterator. The main implementations are ArrayList, LinkedList, and the legacy Vector/Stack; CopyOnWriteArrayList is a thread-safe one.',
  why: [
    'When order matters: the order you add elements is the order you get them back.',
    'When you need positional access: read or replace "the element at index 3" directly.',
    'When duplicates are valid data: the same product twice in a cart, the same score for two students.',
    'It is the most commonly used collection type in Java code, in APIs and in frameworks like Spring Data.',
    'Coding against List lets you choose the implementation (ArrayList, LinkedList, immutable List.of) without changing callers.',
  ],
  realWorld: {
    title: 'Orders shown on a delivery app',
    text: 'A delivery app shows your past orders newest first: order 0 is the latest, order 1 the one before, and so on. You can tap "order #4" directly. You might have ordered the same pizza three times, and each order is a separate entry. That screen is backed by a List<Order>: ordered, index-based, duplicates allowed.',
  },
  internal: [
    'List is only a contract. HOW elements are stored depends on the implementation class.',
    'ArrayList stores elements in a resizable Object[] array. get(i) and set(i, e) are O(1). add(e) at the end is amortized O(1). add/remove at index i is O(n - i) because later elements shift.',
    'LinkedList stores elements in doubly linked nodes (prev, item, next). get(i) is O(n) because it walks from the nearer end. Adding or removing at the ends is O(1); in the middle it is O(n) to find the position, then O(1) to relink.',
    'In practice ArrayList is the right default for almost all cases: it is cache-friendly and uses less memory per element than LinkedList nodes.',
    'remove is overloaded: remove(int index) removes by position, remove(Object o) removes the first element equal to o. With a List<Integer>, list.remove(1) picks remove(int) because exact primitive matching wins over autoboxing. Use list.remove(Integer.valueOf(1)) to remove the value 1.',
    'contains, indexOf and remove(Object) use equals() to compare elements, so custom classes must override equals() (and hashCode()) correctly.',
    'List.of(...) (Java 9) returns an immutable list: add, remove and set all throw UnsupportedOperationException, and null elements are rejected. Arrays.asList(...) is fixed-size: set works, add/remove throw.',
    'Java 21 made List a SequencedCollection, adding getFirst(), getLast(), addFirst(), addLast(), removeFirst(), removeLast() and reversed(). getFirst() on an empty list throws NoSuchElementException (unlike get(0), which throws IndexOutOfBoundsException).',
  ],
  syntax: {
    code: `List<String> list = new ArrayList<>();

list.add("A");            // append to end
list.add(0, "Z");         // insert at index 0 (shifts others right)
list.get(1);              // read by index
list.set(1, "B");         // replace, returns old value
list.remove(0);           // remove by INDEX
list.remove("B");         // remove by VALUE (first match)
list.indexOf("A");        // first index, or -1
list.lastIndexOf("A");    // last index, or -1
list.contains("A");       // uses equals()
list.size();
list.subList(0, 2);       // view of [0, 2)
list.sort(Comparator.naturalOrder());

// Java 21 (SequencedCollection)
list.getFirst();  list.getLast();  list.reversed();

// Immutable (Java 9)
List<String> fixed = List.of("A", "B", "C");`,
    note: 'Indexes start at 0 and the last valid index is size() - 1. Using an index outside this range throws IndexOutOfBoundsException.',
  },
  example: {
    title: 'Core List operations and the remove trap',
    code: `import java.util.*;

public class ListDemo {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>();
        nums.add(10);
        nums.add(20);
        nums.add(30);
        nums.add(1, 15);
        nums.add(20);
        System.out.println("List: " + nums);
        System.out.println("get(2): " + nums.get(2));
        System.out.println("indexOf(20): " + nums.indexOf(20));
        System.out.println("lastIndexOf(20): " + nums.lastIndexOf(20));

        nums.remove(1);
        System.out.println("After remove(1): " + nums);
        nums.remove(Integer.valueOf(20));
        System.out.println("After remove(Integer 20): " + nums);

        nums.set(0, 5);
        System.out.println("After set(0, 5): " + nums);
        System.out.println("First: " + nums.getFirst() + ", Last: " + nums.getLast());

        List<String> fixed = List.of("A", "B", "C");
        try {
            fixed.add("D");
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");
        }
    }
}`,
    output: `List: [10, 15, 20, 30, 20]
get(2): 20
indexOf(20): 2
lastIndexOf(20): 4
After remove(1): [10, 20, 30, 20]
After remove(Integer 20): [10, 30, 20]
After set(0, 5): [5, 30, 20]
First: 5, Last: 20
List.of is immutable`,
    lineByLine: [
      { lines: '5', text: 'Declared as List (the interface), created as ArrayList (the implementation).' },
      { lines: '6-8', text: 'add(e) appends at the end: [10, 20, 30]. The ints are autoboxed to Integer.' },
      { lines: '9', text: 'add(index, e) inserts 15 at index 1; 20 and 30 shift right: [10, 15, 20, 30].' },
      { lines: '10', text: 'A second 20 is appended. Lists allow duplicates.' },
      { lines: '12', text: 'get(2) reads the element at index 2, which is 20.' },
      { lines: '13-14', text: 'indexOf finds the first 20 (index 2); lastIndexOf finds the last one (index 4).' },
      { lines: '16', text: 'remove(1) with an int calls remove(int index): it removes the element at index 1, which is 15.' },
      { lines: '18', text: 'remove(Integer.valueOf(20)) calls remove(Object): it removes the FIRST element equal to 20.' },
      { lines: '21', text: 'set(0, 5) replaces index 0 (10) with 5. Size does not change.' },
      { lines: '23', text: 'getFirst() and getLast() are new in Java 21 (SequencedCollection).' },
      { lines: '25', text: 'List.of creates an immutable list.' },
      { lines: '26-30', text: 'add on an immutable list throws UnsupportedOperationException, which we catch.' },
    ],
  },
  execution: [
    'An empty ArrayList is created. 10, 20, 30 are appended: [10, 20, 30].',
    'add(1, 15) shifts 20 and 30 one place right and stores 15 at index 1: [10, 15, 20, 30]. Then another 20 is appended: [10, 15, 20, 30, 20].',
    'get(2) returns 20. indexOf(20) scans from the start and stops at index 2. lastIndexOf(20) scans from the end and stops at index 4.',
    'remove(1): the compiler picks remove(int) because 1 is an int. Element 15 at index 1 is removed and the rest shift left: [10, 20, 30, 20].',
    'remove(Integer.valueOf(20)): remove(Object) scans with equals() and removes the first 20: [10, 30, 20].',
    'set(0, 5) overwrites index 0: [5, 30, 20]. getFirst() is 5, getLast() is 20.',
    'List.of("A","B","C") creates an immutable list; add("D") throws UnsupportedOperationException and the catch prints the message.',
  ],
  diagram: {
    title: 'A List: ordered slots with indexes',
    ascii: `  nums after the adds:
  index:    0     1     2     3     4
          ┌─────┬─────┬─────┬─────┬─────┐
          │ 10  │ 15  │ 20  │ 30  │ 20  │   size = 5
          └─────┴─────┴─────┴─────┴─────┘
                   ▲                  ▲
          remove(1) removes INDEX 1   duplicates allowed

  nums.remove(1)                    → removes by index    → [10, 20, 30, 20]
  nums.remove(Integer.valueOf(20))  → removes first VALUE → [10, 30, 20]

  ArrayList: [ a | b | c | d ]  get(i) O(1), insert in middle O(n) (shift)
  LinkedList: a ⇄ b ⇄ c ⇄ d     get(i) O(n),  add/remove at ends O(1)`,
  },
  mistakes: [
    { mistake: 'Calling list.remove(5) on a List<Integer> to remove the value 5.', fix: 'remove(5) removes the element AT INDEX 5. Use list.remove(Integer.valueOf(5)) to remove by value.' },
    { mistake: 'Accessing list.get(list.size()).', fix: 'The last valid index is size() - 1. Use getLast() (Java 21) or get(size() - 1).' },
    { mistake: 'Trying to add to List.of(...) or Arrays.asList(...).', fix: 'List.of is immutable and Arrays.asList is fixed-size. Wrap in new ArrayList<>(...) if you need to modify it.' },
    { mistake: 'Choosing LinkedList because "insertion is O(1)".', fix: 'Insertion at an index first needs an O(n) walk to reach it. ArrayList is faster in almost all real workloads; use LinkedList only for heavy add/remove at the ends (or better, ArrayDeque).' },
    { mistake: 'Removing elements inside a for-each loop.', fix: 'This throws ConcurrentModificationException. Use list.removeIf(...) or an explicit Iterator with iterator.remove().' },
    { mistake: 'Using contains() with a custom class that does not override equals().', fix: 'contains/indexOf/remove(Object) use equals(). Without overriding it, only the exact same object reference matches.' },
  ],
  realTimeUsage: [
    'Spring Data JPA: List<Employee> findByDepartmentOrderByNameAsc(String dept) returns query results in database order as a List.',
    'JPA @OneToMany @OrderColumn private List<Item> items; keeps the position of each child in a column, which only makes sense with a List.',
    'REST APIs: a @GetMapping that returns List<ProductDto> becomes a JSON array; @RequestBody List<OrderLine> lines reads one.',
    'Pagination: Spring Data Page<T>.getContent() returns a List<T> for the current page.',
    'Immutable configuration values such as List.of("image/png", "image/jpeg") for allowed upload types.',
  ],
  interview: [
    {
      q: 'What are the characteristics of a List?',
      a: 'It is an ordered collection (insertion order is kept), each element has a zero-based index, duplicates are allowed, and most implementations allow null. It adds positional methods to Collection: get, set, add(index, e), remove(index), indexOf, lastIndexOf, subList and listIterator. Since Java 21 it is also a SequencedCollection with getFirst, getLast and reversed.',
      followUps: ['How is a List different from a Set?', 'Which List implementations do you know?'],
    },
    {
      q: 'ArrayList vs LinkedList: which would you choose and why?',
      a: 'ArrayList is backed by a resizable array: O(1) random access, amortized O(1) append, O(n) insert/remove in the middle due to shifting. LinkedList is a doubly linked list: O(n) random access, O(1) add/remove at the ends, and O(1) remove through an iterator already at the right position, but each node costs extra memory and memory access is less cache-friendly. I default to ArrayList; for queue/stack behaviour I prefer ArrayDeque over LinkedList.',
      followUps: ['Why is ArrayList usually faster even for middle insertions?', 'Does LinkedList implement Deque?'],
    },
    {
      q: 'What is the difference between list.remove(1) and list.remove(Integer.valueOf(1)) on a List<Integer>?',
      a: 'List has two overloads: remove(int index) and remove(Object o). For remove(1), the compiler first looks for a method without boxing, so remove(int) is chosen and the element at index 1 is removed. remove(Integer.valueOf(1)) passes an object, so remove(Object) runs and removes the first element equal to 1. It is a classic trap.',
      followUps: ['What does remove(Object) return?', 'What does remove(int) return?'],
    },
    {
      q: 'What is the difference between List.of, Arrays.asList and new ArrayList?',
      a: 'new ArrayList<>() is fully modifiable. Arrays.asList(array) is a fixed-size list backed by the array: set works (and writes through to the array), but add/remove throw UnsupportedOperationException; nulls allowed. List.of (Java 9) is fully immutable: add, remove and set throw, and null elements are rejected with NullPointerException.',
      followUps: ['How do you convert List.of into a mutable list?', 'What does List.copyOf do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about a List is true?',
      options: ['It does not allow duplicates', 'It is always sorted', 'It keeps insertion order and allows duplicates', 'It stores key-value pairs'], answer: 2,
      explanation: 'A List is an ordered, index-based sequence that allows duplicates.',
      whyWrong: ['That describes a Set.', 'A List keeps insertion order, it does not sort itself.', '', 'That describes a Map.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the index of the first element in a List?',
      options: ['0', '1', '-1', 'It depends on the implementation'], answer: 0,
      explanation: 'List indexes are zero-based in every implementation, like arrays.',
      whyWrong: ['', 'Java indexes start at 0.', '-1 is what indexOf returns when an element is not found.', 'All List implementations are zero-based.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is NOT a List implementation?',
      options: ['ArrayList', 'LinkedList', 'Vector', 'HashSet'], answer: 3,
      explanation: 'HashSet implements Set. ArrayList, LinkedList and Vector all implement List.',
      whyWrong: ['ArrayList implements List.', 'LinkedList implements List (and Deque).', 'Vector is a legacy List implementation.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<Integer> l = new ArrayList<>(List.of(10, 20, 30));
l.remove(1);
System.out.println(l);`,
      options: ['[20, 30]', '[10, 30]', '[10, 20, 30]', 'IndexOutOfBoundsException'], answer: 1,
      explanation: 'remove(1) with an int literal calls remove(int index), so the element at index 1 (20) is removed.',
      whyWrong: ['That would remove the value 10 (index 0).', '', 'An element is removed.', 'Index 1 is valid for a size-3 list.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which line removes the VALUE 10 from List<Integer> l = [10, 20, 30]?',
      options: ['l.remove(10);', 'l.remove(0, 10);', 'l.delete(10);', 'l.remove(Integer.valueOf(10));'], answer: 3,
      explanation: 'Passing an Integer object selects remove(Object), which removes the first element equal to 10.',
      whyWrong: ['remove(10) tries index 10 and throws IndexOutOfBoundsException.', 'There is no remove(int, Object) method in List.', 'List has no delete method.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
System.out.println(l.get(3));`,
      options: ['Prints null', 'Prints c', 'IndexOutOfBoundsException', 'Compilation error'], answer: 2,
      explanation: 'Valid indexes are 0 to size() - 1 = 2. get(3) throws IndexOutOfBoundsException.',
      whyWrong: ['ArrayList never returns null for a missing index.', '"c" is at index 2.', '', 'Index checks happen at runtime.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the output?',
      code: `List<String> l = Arrays.asList("a", "b");
l.set(0, "z");
System.out.println(l);
l.add("c");`,
      options: ['[z, b] then UnsupportedOperationException', '[a, b] then UnsupportedOperationException', '[z, b] and no exception', 'UnsupportedOperationException before anything is printed'], answer: 0,
      explanation: 'Arrays.asList returns a fixed-size list backed by the array. set() is allowed, so [z, b] prints. add() changes the size and throws UnsupportedOperationException.',
      whyWrong: ['', 'set() does work on Arrays.asList.', 'add() is not supported on a fixed-size list.', 'set() succeeds before add() is reached.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In Java 21, what does new ArrayList<String>().getFirst() do?',
      options: ['Returns null', 'Throws IndexOutOfBoundsException', 'Returns an empty String', 'Throws NoSuchElementException'], answer: 3,
      explanation: 'SequencedCollection.getFirst() throws NoSuchElementException when the collection is empty.',
      whyWrong: ['It never returns null for an empty list.', 'That is what get(0) throws, not getFirst().', 'Collections never invent values.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Your code reads list elements by index millions of times and only appends at the end. Which implementation is best?',
      options: ['LinkedList', 'ArrayList', 'Vector', 'Stack'], answer: 1,
      explanation: 'ArrayList gives O(1) get(index) and amortized O(1) append. LinkedList get(index) is O(n).',
      whyWrong: ['LinkedList random access is O(n).', '', 'Vector synchronizes every call, adding overhead with no benefit here.', 'Stack extends Vector and is meant for LIFO use.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Spring Data JPA declare finders like List<User> findByCity(String city) with List and not ArrayList?',
      options: ['ArrayList cannot hold entities', 'List is faster than ArrayList', 'Returning the interface hides the implementation and lets the framework pick any List', 'ArrayList is not serializable'], answer: 2,
      explanation: 'Programming to the List interface lets the framework return whatever List implementation it builds, and callers depend only on the List contract.',
      whyWrong: ['ArrayList can hold any objects.', 'An interface has no speed of its own.', '', 'ArrayList implements Serializable.'],
    },
  ],
  keyDefinitions: [
    { term: 'List', meaning: 'Ordered, index-based Collection that allows duplicates.' },
    { term: 'Index', meaning: 'Zero-based position of an element; valid range 0 to size() - 1.' },
    { term: 'ArrayList', meaning: 'List backed by a resizable array; fast random access.' },
    { term: 'LinkedList', meaning: 'List (and Deque) backed by doubly linked nodes; fast at the ends.' },
    { term: 'SequencedCollection', meaning: 'Java 21 interface for ordered collections: getFirst, getLast, reversed, addFirst, addLast.' },
  ],
  importantNotes: [
    'remove(int) removes by index; remove(Object) removes by value. Beware with List<Integer>.',
    'contains/indexOf/remove(Object) rely on equals().',
    'List.of is immutable and null-hostile; Arrays.asList is fixed-size but settable.',
    'ArrayList is the default choice; prefer ArrayDeque over LinkedList for queues and stacks.',
    'Java 21: getFirst() on an empty list throws NoSuchElementException.',
  ],
  quickRevision: [
    'List = ordered + indexed + duplicates.',
    'get/set O(1) in ArrayList, O(n) in LinkedList.',
    'add(i, e) and remove(i) shift elements in ArrayList: O(n).',
    'list.remove(Integer.valueOf(x)) to remove a value.',
  ],
}
