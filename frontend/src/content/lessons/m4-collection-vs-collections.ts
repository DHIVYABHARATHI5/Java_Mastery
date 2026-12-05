import type { Lesson } from '../types'

export const collectionVsCollections: Lesson = {
  slug: 'm4-collection-vs-collections',
  javaVersion: 'Java 1.2+ (List.of / List.copyOf Java 9-10)',
  readMinutes: 18,
  kidExplanation:
    'Think of a "toy box" and a "toolbox". The toy box is the thing that holds your toys: you put toys in and take toys out. That is Collection (no s), the box itself. The toolbox is full of tools that work ON boxes: a tool to arrange toys from smallest to biggest, a tool to flip their order, a tool to find the biggest toy, and a glass lid so people can look but not touch. That is Collections (with an s), the helper toolbox. One letter different, two completely different things.',
  simplerExplanation:
    'Collection = the container. Collections = the helper who works on containers. Another example: a library. The bookshelf is the Collection: it holds books. The librarian is Collections: she sorts the books, counts how many copies of a title there are, finds the thickest book, and can put a "do not touch" sign on a shelf. You ask the librarian to do jobs on your shelf; you do not ask the shelf to sort itself.',
  definition:
    'java.util.Collection<E> is the root INTERFACE of the collection hierarchy (extended by List, Set, Queue). It declares basic operations such as add, remove, contains, size and iterator. java.util.Collections is a final UTILITY CLASS with a private constructor and only static methods that operate on or return collections: sort, reverse, shuffle, max, min, frequency, binarySearch, unmodifiableList, synchronizedList, emptyList and many more.',
  why: [
    'Collection defines a common contract, so any List, Set or Queue can be passed where a Collection is expected and used with the same methods.',
    'Collections gives ready-made algorithms (sorting, searching, reversing, shuffling) so you do not write them yourself for every list.',
    'Collections provides wrappers: unmodifiable views to protect internal data, and synchronized wrappers to add basic thread safety.',
    'Collections provides safe "empty" constants (emptyList(), emptyMap()) so methods can return an empty result instead of null.',
    'Knowing the difference is a classic interview question; mixing them up shows confusion between interfaces and utility classes.',
  ],
  realWorld: {
    title: 'A class marks register',
    text: 'The register that stores marks is the Collection: you add marks and read marks. When the teacher wants a merit list, she sorts it (Collections.sort). For the topper she uses Collections.max. For "how many students scored 95" she uses Collections.frequency. When the register is shown to parents, it is given behind glass (Collections.unmodifiableList) so nobody can change the marks.',
  },
  internal: [
    'Collection is an interface: public interface Collection<E> extends Iterable<E>. It has abstract methods (add, remove, size...) and, since Java 8, default methods such as removeIf(), stream() and forEach() (from Iterable).',
    'Collections is declared as public class Collections with a private constructor, so it cannot be instantiated. Every useful member is static: you call Collections.sort(list), never new Collections().',
    'Collections.sort(list) simply calls list.sort(null) since Java 8. ArrayList.sort sorts its internal array directly with a stable merge sort (TimSort for objects). It is O(n log n).',
    'Collections.reverse and Collections.shuffle are O(n). shuffle uses a Random source; pass new Random(seed) for repeatable results in tests.',
    'Collections.max and min do a single O(n) pass using natural ordering (Comparable) or a Comparator you pass in. They throw NoSuchElementException on an empty collection.',
    'Collections.unmodifiableList(list) returns a VIEW (a wrapper) over the original list. Write methods on the view throw UnsupportedOperationException, but changes made through the original list are visible through the view.',
    'Collections.synchronizedList(list) returns a wrapper where every method is synchronized on a mutex. Iteration is NOT automatically safe: you must wrap the loop in synchronized (list) { ... }.',
    'List.of(...) (Java 9) creates a truly immutable list: no wrapper over another list, no nulls allowed, and no way to change it. List.copyOf(c) (Java 10) creates an immutable copy, so later changes to the source are not visible.',
  ],
  syntax: {
    code: `import java.util.*;

// Collection: the interface (a type)
Collection<String> c = new ArrayList<>();
c.add("A");  c.size();  c.contains("A");

// Collections: the utility class (static methods)
Collections.sort(list);                  // ascending
Collections.sort(list, Comparator.reverseOrder());
Collections.reverse(list);
Collections.shuffle(list);
Collections.max(list);   Collections.min(list);
Collections.frequency(list, value);
List<T> ro   = Collections.unmodifiableList(list);
List<T> sync = Collections.synchronizedList(new ArrayList<>());
List<T> none = Collections.emptyList();

// Java 9+ immutable factory
List<String> fixed = List.of("A", "B");`,
    note: 'If you see a dot right after the name and it is followed by a method like sort or max, it is almost always Collections (with s). Collection (without s) is used as a type.',
  },
  example: {
    title: 'Using the Collections utility class on a list of marks',
    code: `import java.util.*;

public class CollectionsUtilDemo {
    public static void main(String[] args) {
        List<Integer> marks = new ArrayList<>(List.of(72, 95, 60, 88, 95));

        Collections.sort(marks);
        System.out.println("Sorted: " + marks);

        Collections.reverse(marks);
        System.out.println("Reversed: " + marks);

        System.out.println("Max: " + Collections.max(marks));
        System.out.println("Min: " + Collections.min(marks));
        System.out.println("Count of 95: " + Collections.frequency(marks, 95));

        List<Integer> readOnly = Collections.unmodifiableList(marks);
        try {
            readOnly.add(50);
        } catch (UnsupportedOperationException e) {
            System.out.println("Cannot modify unmodifiable view");
        }
        marks.add(40);
        System.out.println("View sees change: " + readOnly);

        List<String> empty = Collections.emptyList();
        System.out.println("Empty size: " + empty.size());

        List<Integer> fixed = List.of(1, 2, 3);
        try {
            fixed.set(0, 9);
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of is immutable");
        }
    }
}`,
    output: `Sorted: [60, 72, 88, 95, 95]
Reversed: [95, 95, 88, 72, 60]
Max: 95
Min: 60
Count of 95: 2
Cannot modify unmodifiable view
View sees change: [95, 95, 88, 72, 60, 40]
Empty size: 0
List.of is immutable`,
    lineByLine: [
      { lines: '5', text: 'List.of creates an immutable list; wrapping it in new ArrayList<>(...) makes a modifiable copy we can sort.' },
      { lines: '7-8', text: 'Collections.sort sorts in ascending (natural) order. Duplicates (95, 95) are kept.' },
      { lines: '10-11', text: 'Collections.reverse flips the current order in place.' },
      { lines: '13-14', text: 'max and min scan the whole list once using natural ordering of Integer.' },
      { lines: '15', text: 'frequency counts elements equal (by equals) to 95: there are 2.' },
      { lines: '17', text: 'unmodifiableList returns a read-only VIEW over marks, not a copy.' },
      { lines: '18-22', text: 'Any write through the view throws UnsupportedOperationException, which we catch and report.' },
      { lines: '23-24', text: 'Changing the ORIGINAL list is allowed, and the view shows the new element 40 because it wraps the same list.' },
      { lines: '26-27', text: 'emptyList returns a shared, immutable empty list. Useful instead of returning null.' },
      { lines: '29-34', text: 'List.of (Java 9) is fully immutable: even set() throws UnsupportedOperationException.' },
    ],
  },
  execution: [
    'An ArrayList [72, 95, 60, 88, 95] is created from List.of.',
    'Collections.sort calls marks.sort(null): the internal array becomes [60, 72, 88, 95, 95].',
    'Collections.reverse swaps elements from both ends towards the middle: [95, 95, 88, 72, 60].',
    'max walks all 5 elements and keeps the largest (95); min keeps the smallest (60). frequency counts two 95s.',
    'unmodifiableList wraps marks. readOnly.add(50) throws UnsupportedOperationException; the catch block prints the message.',
    'marks.add(40) changes the underlying list. Printing readOnly reads through the wrapper and shows [95, 95, 88, 72, 60, 40].',
    'Collections.emptyList() returns the shared EMPTY_LIST; size() is 0.',
    'fixed.set(0, 9) on a List.of list throws UnsupportedOperationException; the message "List.of is immutable" is printed.',
  ],
  diagram: {
    title: 'Collection (interface) vs Collections (utility class)',
    ascii: `  Collection<E>  ── an INTERFACE (a type)        Collections ── a final CLASS
  ┌──────────────────────────────┐              ┌───────────────────────────────┐
  │ add(E)      remove(Object)   │              │ private Collections() {}       │
  │ size()      contains(Object) │              │ static sort(List)              │
  │ isEmpty()   iterator()       │◀── works on ─│ static reverse / shuffle       │
  │ stream()    removeIf(...)    │              │ static max / min / frequency   │
  └──────────────┬───────────────┘              │ static unmodifiableList(...)   │
        ┌────────┼────────┐                     │ static synchronizedList(...)   │
      List      Set     Queue                   │ static emptyList()             │
                                                └───────────────────────────────┘
  unmodifiableList(original)  = read-only VIEW  ──▶ original changes ARE visible
  List.copyOf(original)       = immutable COPY  ──▶ original changes NOT visible
  List.of(a, b, c)            = immutable, no nulls`,
  },
  mistakes: [
    { mistake: 'Writing Collection.sort(list).', fix: 'There is no static sort on the Collection interface. Use Collections.sort(list) or list.sort(null) / list.sort(comparator).' },
    { mistake: 'Calling Collections.sort on List.of(...) or Arrays.asList-based data you do not own.', fix: 'List.of is immutable, so sort throws UnsupportedOperationException. Copy first: new ArrayList<>(List.of(...)).' },
    { mistake: 'Believing unmodifiableList makes the data immutable.', fix: 'It is only a read-only view. Anyone holding the original list can still change it. Use List.copyOf for a real immutable snapshot.' },
    { mistake: 'Iterating a synchronizedList without locking.', fix: 'Wrap the loop in synchronized (list) { for (...) ... }, or use CopyOnWriteArrayList for read-mostly lists.' },
    { mistake: 'Calling Collections.max on an empty list.', fix: 'It throws NoSuchElementException. Check isEmpty() first, or use list.stream().max(...) which returns an Optional.' },
    { mistake: 'Putting null into List.of(...).', fix: 'List.of rejects null with NullPointerException. Use a mutable list or filter nulls out first.' },
  ],
  realTimeUsage: [
    'Service methods in Spring Boot often return Collections.emptyList() (or List.of()) instead of null when nothing is found, so controllers can safely loop or serialise an empty JSON array.',
    'Entity or DTO getters expose internal lists safely with return Collections.unmodifiableList(items); so callers cannot add items without going through business methods.',
    'Configuration classes use List.of / Map.of for fixed constant data such as allowed file types or default roles.',
    'Collections.sort or list.sort(Comparator.comparing(Employee::getSalary)) is used to order data in memory, although sorting in the database (ORDER BY / Spring Data Sort) is preferred for large data.',
    'Legacy code uses Collections.synchronizedList/Map; modern code usually prefers java.util.concurrent classes like ConcurrentHashMap and CopyOnWriteArrayList.',
    'Unit tests use Collections.shuffle(list, new Random(42)) to create repeatable random orderings.',
  ],
  interview: [
    {
      q: 'What is the difference between Collection and Collections?',
      a: 'Collection is the root interface of the collection hierarchy; List, Set and Queue extend it, and it declares methods like add, remove, size and iterator. Collections is a final utility class with a private constructor and only static methods that operate on collections, such as sort, reverse, shuffle, max, min, frequency, binarySearch, unmodifiableXxx, synchronizedXxx and emptyXxx.',
      followUps: ['Can you create an object of Collections?', 'Name a similar utility class for arrays.', 'Is Map a Collection?'],
    },
    {
      q: 'What is the difference between Collections.unmodifiableList, List.copyOf and List.of?',
      a: 'unmodifiableList returns a read-only view over an existing list; writes through the view throw UnsupportedOperationException, but changes to the backing list are visible. List.copyOf (Java 10) makes an immutable copy, independent of the source. List.of (Java 9) creates an immutable list from given elements. List.of and List.copyOf reject null elements; unmodifiableList allows whatever the backing list holds.',
      followUps: ['Is an unmodifiable list thread-safe?', 'Does immutability of the list make the elements immutable?'],
    },
    {
      q: 'How does Collections.synchronizedList work, and is it enough for thread safety?',
      a: 'It wraps a list in a SynchronizedList where every method locks on a common mutex, so single calls are atomic. But compound actions (check-then-act like if (!list.contains(x)) list.add(x)) and iteration are not atomic; you must synchronize on the list yourself. For read-heavy use, CopyOnWriteArrayList is usually a better choice.',
      followUps: ['What is ConcurrentModificationException?', 'How does CopyOnWriteArrayList work?'],
    },
    {
      q: 'Why should a method return Collections.emptyList() instead of null?',
      a: 'Returning an empty collection avoids NullPointerException in callers, removes null checks, and works naturally with for-each and streams. emptyList() returns a shared immutable singleton, so it costs no allocation. Effective Java recommends returning empty collections rather than null.',
      followUps: ['What happens if the caller tries to add to it?', 'What is the difference between emptyList() and List.of()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement is correct?',
      options: ['Collection is a class and Collections is an interface', 'Collection is an interface and Collections is a utility class', 'Both are interfaces', 'Both are classes'], answer: 1,
      explanation: 'Collection is the root interface; Collections is a final class with static helper methods.',
      whyWrong: ['It is the other way round.', '', 'Collections is a class.', 'Collection is an interface.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method counts how many times a value appears in a collection?',
      options: ['Collections.count()', 'Collections.occurrences()', 'Collections.frequency()', 'Collection.total()'], answer: 2,
      explanation: 'Collections.frequency(c, o) returns the number of elements equal to o.',
      whyWrong: ['There is no count() method in Collections.', 'There is no occurrences() method.', '', 'There is no such method on Collection.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you call the sort method of the Collections class?',
      options: ['Collections.sort(list)', 'new Collections().sort(list)', 'list.Collections.sort()', 'Collection.sort(list)'], answer: 0,
      explanation: 'sort is a static method, so it is called on the class name.',
      whyWrong: ['', 'The constructor is private; you cannot create a Collections object.', 'That is not valid Java syntax.', 'The Collection interface has no static sort method.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `List<Integer> l = List.of(3, 1, 2);
Collections.sort(l);
System.out.println(l);`,
      options: ['[1, 2, 3]', '[3, 1, 2]', 'Compilation error', 'UnsupportedOperationException'], answer: 3,
      explanation: 'List.of returns an immutable list, so sorting it throws UnsupportedOperationException at runtime.',
      whyWrong: ['The sort never succeeds.', 'An exception is thrown before printing.', 'It compiles fine; the failure is at runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<Integer> base = new ArrayList<>(List.of(1, 2));
List<Integer> view = Collections.unmodifiableList(base);
List<Integer> copy = List.copyOf(base);
base.add(3);
System.out.println(view.size() + " " + copy.size());`,
      options: ['2 2', '3 2', '3 3', 'UnsupportedOperationException'], answer: 1,
      explanation: 'The unmodifiable view wraps base, so it sees the new element (3). List.copyOf took an independent snapshot (2).',
      whyWrong: ['The view is not a copy; it reflects changes.', '', 'copyOf is an independent copy.', 'base itself is a normal ArrayList, so add() works.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(Collections.max(List.of("apple", "Banana", "cherry")));`,
      options: ['Banana', 'apple', 'cherry', 'Compilation error'], answer: 2,
      explanation: 'Strings compare by Unicode values. Lowercase letters are greater than uppercase, and among "apple" and "cherry", "c" > "a". So "cherry" is the max.',
      whyWrong: ['Uppercase B (66) is smaller than lowercase a (97).', '"cherry" is greater than "apple".', '', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `List<Integer> l = List.of(1, null);`,
      options: ['A list [1, null] is created', 'NullPointerException', 'Compilation error', 'UnsupportedOperationException'], answer: 1,
      explanation: 'The Java 9 immutable factories reject null elements with NullPointerException.',
      whyWrong: ['List.of never stores null.', '', 'It compiles; the check happens at runtime.', 'That is thrown for modification, not creation.'],
    },
    {
      difficulty: 'ADVANCED', question: 'You have List<String> s = Collections.synchronizedList(new ArrayList<>()); shared by threads. What is required for a safe for-each loop over s?',
      options: ['Nothing, every method is already synchronized', 'Call s.lock() first', 'Convert it to an array first without locking', 'Wrap the loop in synchronized (s) { ... }'], answer: 3,
      explanation: 'Individual methods are synchronized, but iteration spans many calls. The Javadoc says you must manually synchronize on the returned list while iterating.',
      whyWrong: ['Iteration is a sequence of calls and can still throw ConcurrentModificationException.', 'List has no lock() method.', 'toArray itself is safe, but it does not lock the list for any later use; the documented way is synchronized (s).', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring service method finds no employees for a department. What is the best return value for List<Employee>?',
      options: ['Collections.emptyList()', 'null', 'new Employee[0]', 'Throw NullPointerException'], answer: 0,
      explanation: 'Returning an empty list avoids null checks and NullPointerException in callers; the controller simply returns [] as JSON.',
      whyWrong: ['', 'null forces every caller to null-check and risks NullPointerException.', 'An array does not match the List return type.', 'An empty result is not an error.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An entity exposes getItems() { return Collections.unmodifiableList(items); }. What does this achieve?',
      options: ['The items themselves become immutable', 'Callers cannot add or remove items through the returned list, but the entity can still change its own list', 'The list becomes thread-safe', 'The list is copied, so later changes are not visible to callers'], answer: 1,
      explanation: 'It is a read-only view: it protects the internal list from outside modification while the entity\'s own methods still change items, and callers see those changes.',
      whyWrong: ['The element objects can still be changed through their setters.', '', 'A read-only view adds no synchronization.', 'It is a view, not a copy, so changes are visible.'],
    },
  ],
  keyDefinitions: [
    { term: 'Collection', meaning: 'Root interface for groups of elements (List, Set, Queue extend it).' },
    { term: 'Collections', meaning: 'Final utility class of static methods that operate on or return collections.' },
    { term: 'Unmodifiable view', meaning: 'Read-only wrapper over another collection; reflects changes in the backing collection.' },
    { term: 'Immutable collection', meaning: 'Collection that can never change after creation, e.g. List.of / List.copyOf.' },
    { term: 'Synchronized wrapper', meaning: 'Wrapper where each method is synchronized; iteration needs manual locking.' },
  ],
  importantNotes: [
    'Collection = interface (a type). Collections = utility class (static helpers). Similar pair: Array vs Arrays.',
    'Collections.sort(list) delegates to list.sort(null); it is stable and O(n log n).',
    'unmodifiableList is a view; List.copyOf is a copy; List.of is immutable and rejects null.',
    'Collections.max/min throw NoSuchElementException on an empty collection.',
    'synchronizedList needs synchronized (list) around iteration.',
  ],
  quickRevision: [
    'Collection → add, remove, size, contains, iterator.',
    'Collections → sort, reverse, shuffle, max, min, frequency, binarySearch, unmodifiableX, synchronizedX, emptyX.',
    'List.of (Java 9): immutable, no nulls. List.copyOf (Java 10): immutable copy.',
    'Return emptyList() instead of null.',
  ],
}
