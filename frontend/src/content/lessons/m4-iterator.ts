import type { Lesson } from '../types'

export const iterator: Lesson = {
  slug: 'm4-iterator',
  javaVersion: 'Java 1.2+ (for-each Java 5, removeIf Java 8)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a teacher taking attendance. She has a finger that points at one name at a time. She asks "Is there another name?" (hasNext). If yes, she moves her finger to it and reads it (next). If a child has left the school, she crosses out the name her finger is on (remove). An Iterator is that pointing finger: it lets you visit every item in a collection one by one, without caring how the collection is stored inside.',
  simplerExplanation:
    'Think of a vending machine with a spiral of snacks. You press a button and exactly one snack drops out. Before pressing, a little light tells you whether any snacks are left. You do not need to know how the machine is built inside; you only use "any left?" and "give me the next one". Another example: reading a storybook with a bookmark. The bookmark remembers where you are, you turn one page at a time, and you can tear out the page you just read (that is remove). If your little brother tears out pages while you are reading, the bookmark gets confused, and Java shouts ConcurrentModificationException!',
  definition:
    'java.util.Iterator<E> is an interface for walking through the elements of a collection one at a time. It has three main methods: boolean hasNext(), E next() and void remove() (optional; removes the element last returned by next()). java.lang.Iterable<T> is the interface with a single abstract method iterator(); every Collection is Iterable, and any Iterable can be used in a for-each loop, which the compiler translates into Iterator calls.',
  why: [
    'It gives ONE uniform way to traverse every collection (ArrayList, LinkedList, HashSet, TreeSet, ArrayDeque...) without knowing the internal structure.',
    'It is the only safe way to remove elements while looping with a classic loop: iterator.remove() keeps the iterator and the collection in sync.',
    'It explains ConcurrentModificationException, one of the most common runtime errors beginners hit and a top interview question.',
    'Implementing Iterable lets your own classes work with for-each, just like built-in collections.',
  ],
  realWorld: {
    title: 'A TV remote\'s channel-up button',
    text: 'You do not need to know how the TV stores its channel list (by frequency, satellite, or app). You just press "next channel" and it shows the next one, and the screen shows whether there are more. The remote is an iterator: a simple, uniform way to step through items. If somebody re-tunes the channel list while you are flipping, the TV may complain and start again; that is like a fail-fast iterator throwing ConcurrentModificationException.',
  },
  internal: [
    'Every Collection has an iterator() method (inherited from Iterable) that returns a new Iterator object. Each iterator keeps its own cursor, so two iterators over the same list are independent.',
    'For ArrayList, the iterator (a private inner class named Itr) keeps int cursor (index of the next element), int lastRet (index of the last returned element, -1 if none) and int expectedModCount.',
    'Every structural change to an ArrayList (add, remove, clear...) increments a field called modCount. When the iterator is created it copies modCount into expectedModCount.',
    'next() first checks modCount == expectedModCount. If they differ, someone changed the list behind the iterator\'s back, so it throws ConcurrentModificationException. This behaviour is called fail-fast. It is a best-effort bug detector, not a thread-safety guarantee.',
    'iterator.remove() removes the element at lastRet through the list, then updates cursor and sets expectedModCount = modCount, so the iterator stays valid. Calling remove() twice in a row, or before next(), throws IllegalStateException.',
    'The for-each loop "for (T x : coll) { ... }" is compiled into: Iterator<T> it = coll.iterator(); while (it.hasNext()) { T x = it.next(); ... }. That is why calling coll.remove(x) inside a for-each changes modCount and makes the next it.next() fail.',
    'Quirk: hasNext() for ArrayList only checks cursor != size and does not check modCount. If you remove the second-to-last element inside a for-each, hasNext() returns false and the loop silently ends with no exception (and skips the last element). Never rely on this.',
    'removeIf(predicate), a Java 8 default method on Collection, is the modern way to remove matching elements. ArrayList overrides it to mark the elements to remove and then compact the array in one pass, O(n) overall.',
    'Iterator.remove() is a default method that throws UnsupportedOperationException, so read-only iterators (e.g. from List.of(...)) simply do not override it. Concurrent collections such as CopyOnWriteArrayList and ConcurrentHashMap have fail-safe / weakly consistent iterators that never throw ConcurrentModificationException.',
  ],
  syntax: {
    code: `Iterator<String> it = collection.iterator();
while (it.hasNext()) {          // is there another element?
    String s = it.next();       // move forward and return it
    if (s.isEmpty()) {
        it.remove();            // remove the element just returned
    }
}

// for-each (compiled into the loop above, but you cannot call remove)
for (String s : collection) { ... }

// Java 8+
collection.removeIf(s -> s.isEmpty());
it.forEachRemaining(s -> System.out.println(s));

// Making your own class work with for-each
class MyBox implements Iterable<String> {
    public Iterator<String> iterator() { ... }
}`,
    note: 'Always call hasNext() before next(). next() on an exhausted iterator throws NoSuchElementException.',
  },
  example: {
    title: 'Safe and unsafe removal, removeIf, and a custom Iterable',
    code: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class IteratorDemo {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));

        Iterator<Integer> it = nums.iterator();
        while (it.hasNext()) {
            int n = it.next();
            if (n % 2 == 0) {
                it.remove();
            }
        }
        System.out.println("After iterator.remove: " + nums);

        try {
            for (Integer n : nums) {
                if (n == 1) {
                    nums.remove(n);
                }
            }
        } catch (java.util.ConcurrentModificationException e) {
            System.out.println("Caught: " + e.getClass().getSimpleName());
        }
        System.out.println("List now: " + nums);

        nums.removeIf(n -> n > 4);
        System.out.println("After removeIf: " + nums);

        for (int i : new Countdown(3)) {
            System.out.print(i + " ");
        }
        System.out.println("Go!");
    }
}

class Countdown implements Iterable<Integer> {
    private final int start;

    Countdown(int start) {
        this.start = start;
    }

    @Override
    public Iterator<Integer> iterator() {
        return new Iterator<>() {
            private int current = start;

            public boolean hasNext() {
                return current > 0;
            }

            public Integer next() {
                if (!hasNext()) throw new java.util.NoSuchElementException();
                return current--;
            }
        };
    }
}`,
    output: `After iterator.remove: [1, 3, 5]
Caught: ConcurrentModificationException
List now: [3, 5]
After removeIf: [3]
3 2 1 Go!`,
    lineByLine: [
      { lines: '7', text: 'List.of(...) is immutable, so it is copied into a new ArrayList that we are allowed to modify.' },
      { lines: '9', text: 'Asks the list for an Iterator. Its cursor starts before the first element and expectedModCount = modCount.' },
      { lines: '10-11', text: 'hasNext() checks whether more elements remain; next() returns the next element and moves the cursor.' },
      { lines: '12-14', text: 'it.remove() deletes the element just returned by next() and re-syncs expectedModCount, so the loop continues safely.' },
      { lines: '16', text: 'All even numbers are gone: [1, 3, 5].' },
      { lines: '19', text: 'A for-each loop. The compiler turns it into a hidden Iterator, so the same modCount check applies.' },
      { lines: '20-21', text: 'n is an Integer, so nums.remove(n) calls remove(Object) and removes the VALUE 1. This goes around the hidden iterator and increments modCount.' },
      { lines: '24-25', text: 'On the next loop step, the hidden it.next() sees modCount != expectedModCount and throws ConcurrentModificationException, which we catch to show it.' },
      { lines: '27', text: 'The removal itself did happen before the exception: [3, 5].' },
      { lines: '29', text: 'removeIf (Java 8) removes every element matching the predicate. It is safe and efficient: no manual iterator needed.' },
      { lines: '32-35', text: 'Our own Countdown class works in a for-each because it implements Iterable. Each Integer is unboxed to int i.' },
      { lines: '39', text: 'Countdown implements Iterable<Integer>: it promises an iterator() method.' },
      { lines: '47-48', text: 'iterator() returns a new anonymous Iterator each time it is called, so each for-each starts fresh. (Diamond <> with anonymous classes needs Java 9+.)' },
      { lines: '49', text: 'The iterator\'s own state: the current number, starting at start.' },
      { lines: '51-53', text: 'hasNext(): there are more numbers while current is above 0.' },
      { lines: '55-58', text: 'next(): follows the Iterator contract by throwing NoSuchElementException when exhausted, otherwise returns current and then decreases it.' },
    ],
  },
  execution: [
    'nums = [1, 2, 3, 4, 5, 6]. it is created with cursor 0 and expectedModCount = modCount.',
    'next() returns 1 (odd, keep), 2 (even → it.remove(): list becomes [1, 3, 4, 5, 6], cursor moves back to 1, expectedModCount updated), 3 (keep), 4 (remove), 5 (keep), 6 (remove). Result [1, 3, 5].',
    'The for-each creates a hidden iterator. First next() returns 1. n == 1, so nums.remove(Integer 1) removes it directly: list [3, 5], modCount increases, but the hidden iterator\'s expectedModCount does not.',
    'hasNext(): cursor (1) != size (2), so true. next() checks modCount != expectedModCount → throws ConcurrentModificationException. The catch block prints "Caught: ConcurrentModificationException".',
    '"List now: [3, 5]" shows the removal happened before the exception.',
    'removeIf(n -> n > 4) removes 5 → [3].',
    'for (int i : new Countdown(3)): the compiler calls iterator(), then hasNext()/next() repeatedly: 3, 2, 1. When current reaches 0, hasNext() is false and the loop ends. "Go!" is printed on the same line.',
  ],
  diagram: {
    title: 'How for-each uses an Iterator, and where fail-fast checks happen',
    ascii: `  for (Integer n : nums) { body }
               │  compiler rewrites to
               ▼
  Iterator<Integer> it = nums.iterator();   // expectedModCount = modCount
  while (it.hasNext()) {                    // cursor != size ?
      Integer n = it.next();                // check modCount == expectedModCount
      body                                  // else throw CME
  }

  ArrayList [ 1 | 3 | 5 ]  modCount = 4
             ▲
           cursor        Itr: cursor=1, lastRet=0, expectedModCount=4

  nums.remove(n)  → modCount 5, Itr still expects 4 → next() throws CME
  it.remove()     → modCount 5, Itr sets expectedModCount = 5 → OK

     Iterable ──iterator()──▶ Iterator: hasNext() / next() / remove()
   (Collection,              (new object with its own cursor
    your class)               each time iterator() is called)`,
  },
  mistakes: [
    {
      mistake: 'Removing from a collection inside a for-each loop: for (String s : list) if (cond) list.remove(s);',
      fix: 'Use list.removeIf(s -> cond), or an explicit Iterator and it.remove().',
    },
    {
      mistake: 'Calling it.next() twice in one loop iteration, e.g. if (it.next() > 5) print(it.next());',
      fix: 'Each next() moves forward. Store the value once: Integer x = it.next(); then use x.',
    },
    {
      mistake: 'Calling it.remove() before next(), or twice after one next().',
      fix: 'remove() can only be called once per next(); otherwise IllegalStateException.',
    },
    {
      mistake: 'Using an index loop and list.remove(i) while moving forward, which skips the element after each removal.',
      fix: 'Use removeIf, an Iterator, or loop backwards from size() - 1 down to 0.',
    },
    {
      mistake: 'Thinking fail-fast iterators make a collection thread-safe.',
      fix: 'ConcurrentModificationException is a best-effort bug detector. For multiple threads use concurrent collections (CopyOnWriteArrayList, ConcurrentHashMap) whose iterators never throw it.',
    },
  ],
  realTimeUsage: [
    'Spring Data repository methods like findAll() return Iterable<T> in CrudRepository (List<T> in ListCrudRepository and JpaRepository), and service code walks them with for-each or converts them with streams.',
    'Cleaning up collections in service code, such as removing expired sessions, inactive users or invalid DTOs before saving, is usually written with removeIf, which avoids ConcurrentModificationException.',
    'A ConcurrentModificationException in a JPA entity often comes from modifying a @OneToMany collection (e.g. order.getItems().remove(item)) while looping over that same collection in a for-each. The fix is iterator.remove() or removeIf.',
    'Spring Batch ItemReaders and JDBC ResultSets follow the same "has next / read next" idea, letting jobs process millions of rows one at a time without loading everything into memory.',
    'Custom Iterable classes appear in libraries for paging results: an iterator that fetches the next page from a REST API or database only when the current page is used up.',
  ],
  interview: [
    {
      q: 'What is ConcurrentModificationException and how do you avoid it?',
      a: 'It is thrown by fail-fast iterators when a collection is structurally modified during iteration by anything other than the iterator itself. ArrayList tracks changes with modCount; the iterator stores expectedModCount and compares them in next(). Even a single thread triggers it, e.g. calling list.remove() inside a for-each. Avoid it with iterator.remove(), removeIf(), collecting items to remove and calling removeAll() after the loop, or by using concurrent collections when several threads are involved.',
      followUps: ['Can ConcurrentModificationException happen in a single-threaded program?', 'Why does removing the second-to-last element sometimes not throw?', 'What are fail-safe iterators?'],
    },
    {
      q: 'How does the for-each loop work internally?',
      a: 'For arrays it compiles into an indexed for loop. For any Iterable it compiles into Iterator<T> it = x.iterator(); while (it.hasNext()) { T e = it.next(); ... }. So the object must implement Iterable, and you cannot call remove through the hidden iterator.',
      followUps: ['Can you use for-each on a Map directly?', 'How do you make your own class usable in a for-each?'],
    },
    {
      q: 'What is the difference between Iterator and Iterable?',
      a: 'Iterable (java.lang) represents something that CAN be iterated; it has iterator() plus default forEach() and spliterator(). Iterator (java.util) is the cursor that DOES the iterating; it has hasNext(), next(), and default remove() and forEachRemaining(). An Iterable can hand out many independent Iterators.',
      followUps: ['Why should iterator() return a new object each time?', 'Which methods of Iterator are default methods?'],
    },
    {
      q: 'What is the difference between fail-fast and fail-safe iterators?',
      a: 'Fail-fast iterators (ArrayList, HashMap, HashSet...) throw ConcurrentModificationException if the collection changes structurally during iteration, except through the iterator itself. Fail-safe (more precisely snapshot or weakly consistent) iterators, as in CopyOnWriteArrayList and ConcurrentHashMap, never throw it: CopyOnWriteArrayList iterates over a snapshot of the array, and ConcurrentHashMap may or may not reflect changes made after the iterator was created.',
      followUps: ['What is the cost of CopyOnWriteArrayList\'s approach?', 'Does CopyOnWriteArrayList\'s iterator support remove()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which three methods does java.util.Iterator declare for traversal and removal?',
      options: ['first(), next(), last()', 'hasMoreElements(), nextElement(), remove()', 'hasNext(), next(), remove()', 'hasNext(), get(), delete()'],
      answer: 2,
      explanation: 'Iterator has hasNext(), next() and remove() (remove is a default method that throws UnsupportedOperationException unless overridden).',
      whyWrong: ['These are not Iterator methods.', 'hasMoreElements/nextElement belong to the legacy Enumeration.', '', 'get() and delete() do not exist on Iterator.'],
    },
    {
      difficulty: 'BASIC',
      question: 'A class can be used in a for-each loop if it implements which interface?',
      options: ['Iterable', 'Iterator', 'Collection only', 'Comparable'],
      answer: 0,
      explanation: 'for-each works on arrays and on any Iterable. Collection extends Iterable, but your own classes can implement Iterable directly.',
      whyWrong: ['', 'Implementing Iterator alone is not enough; for-each calls iterator().', 'Any Iterable works, not just Collections.', 'Comparable is for ordering.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What happens if you call next() when hasNext() is false?',
      options: ['It returns null', 'It starts again from the first element', 'It returns the last element again', 'It throws NoSuchElementException'],
      answer: 3,
      explanation: 'The Iterator contract says next() throws NoSuchElementException when there are no more elements.',
      whyWrong: ['Standard iterators do not return null to signal the end.', 'Iterators do not wrap around.', 'The cursor does not repeat elements.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
for (Integer n : l) {
    if (n == 1) l.remove(n);
}
System.out.println(l);`,
      options: ['Prints [2, 3]', 'Throws ConcurrentModificationException', 'Prints [1, 2, 3]', 'Compilation error'],
      answer: 1,
      explanation: 'l.remove(n) bypasses the hidden iterator and increments modCount. The next hidden next() call detects it and throws.',
      whyWrong: ['The removal happens, but the loop then fails before printing.', '', 'The element was removed before the exception.', 'The code compiles.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `List<String> l = new ArrayList<>(List.of("a", "b"));
Iterator<String> it = l.iterator();
it.next();
it.remove();
it.remove();`,
      options: ['Both "a" and "b" are removed', 'ConcurrentModificationException', 'IllegalStateException', 'Nothing; the second remove is ignored'],
      answer: 2,
      explanation: 'remove() may be called only once per call to next(). The second call throws IllegalStateException.',
      whyWrong: ['remove() always removes the element last returned by next(), and only once.', 'The iterator itself did the removal, so modCount is in sync.', '', 'It is not ignored.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `List<Integer> l = List.of(1, 2, 3);
l.removeIf(n -> n > 5);`,
      options: ['UnsupportedOperationException', 'Nothing, because no element matches', 'ConcurrentModificationException', 'Compilation error'],
      answer: 0,
      explanation: 'Lists from List.of are immutable. Their removeIf throws UnsupportedOperationException even when nothing would be removed.',
      whyWrong: ['', 'Immutable lists reject removeIf regardless of the predicate.', 'No iteration conflict is involved.', 'It compiles; the error is at runtime.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
for (Integer n : l) {
    if (n == 2) l.remove(n);
}
System.out.println(l);`,
      options: ['ConcurrentModificationException', '[1, 2, 3]', '[1]', '[1, 3]'],
      answer: 3,
      explanation: 'After removing 2 (the second-to-last element), size becomes 2 and the cursor is 2, so hasNext() returns false and the loop ends without calling next(). No exception, and 3 is never visited. This is a quirk, not a safe technique.',
      whyWrong: ['hasNext() does not check modCount, so the loop just stops before next() can throw.', '2 was removed.', 'Only 2 was removed.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `List<Integer> l = new CopyOnWriteArrayList<>(List.of(1, 2));
for (Integer n : l) {
    l.add(n * 10);
}
System.out.println(l);`,
      options: ['ConcurrentModificationException', '[1, 2, 10, 20]', 'Infinite loop', '[1, 2, 10, 20, 100, 200]'],
      answer: 1,
      explanation: 'CopyOnWriteArrayList\'s iterator walks a snapshot taken when the loop started ([1, 2]), so it never sees the added elements and never throws.',
      whyWrong: ['Its iterators are snapshot-based and never throw CME.', '', 'The snapshot has only 2 elements, so the loop ends.', 'Added elements are not visited by the running iterator.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'How does an ArrayList iterator detect concurrent modification?',
      options: ['It locks the list while iterating', 'It compares the list size before and after each step', 'It compares the list\'s modCount with its own expectedModCount', 'It takes a copy of the array'],
      answer: 2,
      explanation: 'Every structural change increments modCount; the iterator remembers expectedModCount and checks it in next() (and remove()).',
      whyWrong: ['ArrayList does no locking.', 'Size alone would miss an add followed by a remove.', '', 'That is how CopyOnWriteArrayList works.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'In Java 8+, what is the cleanest way to remove all inactive users from a List<User> users?',
      options: ['users.removeIf(u -> !u.isActive());', 'for (User u : users) if (!u.isActive()) users.remove(u);', 'for (int i = 0; i < users.size(); i++) if (!users.get(i).isActive()) users.remove(i);', 'users.stream().filter(u -> !u.isActive()).forEach(users::remove);'],
      answer: 0,
      explanation: 'removeIf is concise, safe, and on ArrayList runs in a single O(n) pass.',
      whyWrong: ['', 'Modifying inside for-each causes ConcurrentModificationException (or silently skips).', 'Removing while moving forward by index skips the element that slides into position i.', 'Streams require non-interference: modifying the source list during the pipeline is a bug and can fail unpredictably (on ArrayList it can even throw NullPointerException or ConcurrentModificationException).'],
    },
  ],
  keyDefinitions: [
    { term: 'Iterator', meaning: 'Cursor object with hasNext(), next() and remove() for visiting elements one by one.' },
    { term: 'Iterable', meaning: 'Interface with iterator(); anything Iterable can be used in a for-each loop.' },
    { term: 'modCount', meaning: 'Counter of structural modifications kept by collections like ArrayList and HashMap.' },
    { term: 'Fail-fast', meaning: 'Iterator behaviour that throws ConcurrentModificationException as soon as an outside structural change is detected.' },
    { term: 'removeIf', meaning: 'Java 8 Collection method that removes all elements matching a predicate.' },
  ],
  importantNotes: [
    'for-each = hidden Iterator. Do not call collection.remove()/add() inside it.',
    'it.remove() removes the element last returned by next(); only once per next().',
    'CME can happen in a single thread; it is about modifying during iteration, not only about threads.',
    'Removing the second-to-last element in a for-each may silently skip the last element instead of throwing.',
    'Iterators from List.of, Collections.unmodifiableList and Arrays.asList do not support remove() (UnsupportedOperationException).',
  ],
  quickRevision: [
    'Iterator: hasNext(), next(), remove(). Iterable: iterator().',
    'Exhausted next() → NoSuchElementException; bad remove() → IllegalStateException.',
    'Modify during for-each → ConcurrentModificationException (fail-fast, modCount check).',
    'Safe removal: iterator.remove() or removeIf().',
    'CopyOnWriteArrayList / ConcurrentHashMap iterators never throw CME.',
  ],
}
