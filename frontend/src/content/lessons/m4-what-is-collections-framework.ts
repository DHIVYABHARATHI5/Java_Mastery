import type { Lesson } from '../types'

export const whatIsCollectionsFramework: Lesson = {
  slug: 'm4-what-is-collections-framework',
  javaVersion: 'Java 1.2+ (generics Java 5, List.of Java 9, SequencedCollection Java 21)',
  readMinutes: 20,
  kidExplanation:
    'Imagine your toys are lying all over the floor. Mom gives you different boxes: a long tray with numbered slots where toys stay in the order you put them (a List), a sticker album where each sticker can appear only once (a Set), a line of kids waiting for the slide where the first one in is the first one out (a Queue), and a cupboard with labelled drawers where you find a toy by its label (a Map). The Java Collections Framework is that set of ready-made boxes, so you never have to build your own box from wood and nails.',
  simplerExplanation:
    'An array is like an egg tray: it has exactly 12 holes, and you cannot add a 13th egg. A collection is like a shopping bag that stretches: put in 3 things or 300 things, it just grows. Another example: a school office. The attendance register (List) keeps names in order, the list of clubs (Set) has no repeated names, the queue at the fee counter (Queue) serves the first person first, and the roll-number-to-student lookup book (Map) finds a student from a roll number. Java gives you all of these ready to use.',
  definition:
    'The Java Collections Framework (JCF), in the java.util package, is a unified set of interfaces (Collection, List, Set, Queue, Deque, Map and others), ready-made implementations (ArrayList, LinkedList, HashSet, TreeSet, ArrayDeque, HashMap, TreeMap and others) and algorithms (in the Collections utility class) for storing, retrieving and processing groups of objects. Collections grow and shrink automatically and are type-safe through generics.',
  why: [
    'Arrays have a fixed size. Once you create new String[5], you cannot add a sixth element. Collections like ArrayList resize themselves automatically.',
    'Arrays have almost no built-in behaviour (no add, remove, contains, sort on the array object itself). Collections come with dozens of ready, well-tested methods.',
    'Different problems need different structures: ordered with duplicates (List), unique (Set), first-in-first-out (Queue), key to value lookup (Map). The framework gives a standard one for each.',
    'Common interfaces mean you can write code against List or Map and switch the implementation (ArrayList to LinkedList, HashMap to TreeMap) without changing the rest of the code.',
    'Generics (List<String>) give compile-time type safety, so you cannot accidentally put an Integer into a list of names and you do not need casts when reading.',
    'The implementations are written and tuned by the JDK team, so they are faster and less buggy than structures you would write by hand.',
  ],
  realWorld: {
    title: 'An e-commerce order system',
    text: 'An online shop keeps the items in your cart in order and allows the same item twice (a List<CartItem>). It keeps the set of applied coupon codes unique (a Set<String>). Orders waiting to be packed are processed first-come-first-served (a Queue<Order>). Product details are looked up by product id (a Map<Long, Product>). Every one of these is a Java collection, and a Spring Boot backend for such a shop uses all four every day.',
  },
  internal: [
    'At the very top is java.lang.Iterable<T>. Anything that is Iterable can be used in a for-each loop because it provides an iterator().',
    'java.util.Collection<E> extends Iterable<E>. It is the root interface for groups of single elements and declares common methods: add, remove, contains, size, isEmpty, clear, iterator, stream, toArray.',
    'Three main sub-interfaces extend Collection: List (ordered, index-based, duplicates allowed), Set (no duplicates) and Queue (elements waiting to be processed, usually FIFO). Deque extends Queue for both-ends access.',
    'Map<K, V> is part of the framework but does NOT extend Collection, because it stores key-value pairs rather than single elements. It gives collection views instead: keySet(), values() and entrySet().',
    'Interfaces describe WHAT a structure can do; classes implement HOW. List is implemented by ArrayList (resizable array) and LinkedList (doubly linked nodes). Set by HashSet (hash table), LinkedHashSet (hash table + linked order) and TreeSet (red-black tree). Map by HashMap, LinkedHashMap and TreeMap.',
    'Java 21 added SequencedCollection (and SequencedSet, SequencedMap) for collections with a defined encounter order. List, Deque, LinkedHashSet and TreeSet (via SortedSet) are sequenced and get getFirst(), getLast(), addFirst(), addLast(), reversed().',
    'Collections store only objects (references), never primitives. When you add an int to a List<Integer>, Java autoboxes it into an Integer object.',
    'Generics are checked by the compiler and then erased (type erasure). At runtime an ArrayList<String> and an ArrayList<Integer> are the same class; the compiler inserts the casts for you.',
  ],
  syntax: {
    code: `import java.util.*;

// Declare with the interface, create with an implementation
List<String> list   = new ArrayList<>();
Set<String>  set    = new HashSet<>();
Queue<String> queue = new ArrayDeque<>();
Map<Integer, String> map = new HashMap<>();

// Common Collection methods
list.add("A");
list.remove("A");
list.contains("A");
list.size();
list.isEmpty();

// Immutable collections (Java 9+)
List<String> fixed = List.of("A", "B");
Map<Integer, String> m = Map.of(1, "One", 2, "Two");`,
    note: 'The <> (diamond, Java 7+) lets the compiler infer the type from the left side. Declare variables with the interface type (List, Set, Map) so the implementation can be changed later.',
  },
  example: {
    title: 'Array vs the main collection types',
    code: `import java.util.*;

public class CollectionsIntro {
    public static void main(String[] args) {
        String[] arr = new String[2];
        arr[0] = "Asha";
        arr[1] = "Ravi";
        System.out.println("Array length (fixed): " + arr.length);

        List<String> names = new ArrayList<>();
        names.add("Asha");
        names.add("Ravi");
        names.add("Asha");
        System.out.println("List (order + duplicates): " + names);

        Set<String> unique = new TreeSet<>(names);
        System.out.println("Set (no duplicates): " + unique);

        Queue<String> queue = new ArrayDeque<>();
        queue.offer("first");
        queue.offer("second");
        System.out.println("Queue poll: " + queue.poll());

        Map<Integer, String> byId = new TreeMap<>();
        byId.put(102, "Ravi");
        byId.put(101, "Asha");
        System.out.println("Map: " + byId);

        Collection<String> any = names;
        System.out.println("Size via Collection: " + any.size());
        System.out.println("Map is a Collection? " + (byId instanceof Collection));
    }
}`,
    output: `Array length (fixed): 2
List (order + duplicates): [Asha, Ravi, Asha]
Set (no duplicates): [Asha, Ravi]
Queue poll: first
Map: {101=Asha, 102=Ravi}
Size via Collection: 3
Map is a Collection? false`,
    lineByLine: [
      { lines: '1', text: 'Imports java.util, where all collection interfaces and classes live.' },
      { lines: '5-8', text: 'A plain array: its size (2) is fixed at creation. There is no way to add a third name to this same array.' },
      { lines: '10', text: 'Declares the variable with the List interface and creates an ArrayList. The diamond <> infers String.' },
      { lines: '11-13', text: 'add() appends to the end. "Asha" is added twice: a List allows duplicates.' },
      { lines: '14', text: 'A List keeps insertion order, and its toString() prints [a, b, c].' },
      { lines: '16', text: 'Copies the list into a TreeSet. A Set drops duplicates; a TreeSet also keeps elements sorted, so the printed order is predictable.' },
      { lines: '19', text: 'ArrayDeque used as a Queue (first in, first out).' },
      { lines: '20-21', text: 'offer() adds to the tail of the queue.' },
      { lines: '22', text: 'poll() removes and returns the head, which is the element added first.' },
      { lines: '24-26', text: 'A TreeMap stores key-value pairs sorted by key, so 101 prints before 102 even though it was put second.' },
      { lines: '27', text: 'Map toString() prints {key=value, ...}.' },
      { lines: '29-30', text: 'A List IS-A Collection, so it can be referred to by the Collection type and use common methods such as size().' },
      { lines: '31', text: 'Map does not extend Collection, so instanceof returns false.' },
    ],
  },
  execution: [
    'JVM starts main(). A String array of length 2 is created on the heap; both slots start as null, then get "Asha" and "Ravi".',
    'new ArrayList<>() creates an empty list. Three add() calls store "Asha", "Ravi", "Asha" in order. Printing shows [Asha, Ravi, Asha].',
    'new TreeSet<>(names) walks the list and adds each element. The second "Asha" is rejected as a duplicate. Sorted output: [Asha, Ravi].',
    'An ArrayDeque is created; "first" then "second" are offered. poll() removes "first" and prints it. "second" stays in the queue.',
    'A TreeMap is created; put(102, "Ravi") then put(101, "Asha"). The tree keeps keys sorted, so printing shows {101=Asha, 102=Ravi}.',
    'The same list object is referred to through a Collection variable; size() returns 3.',
    'byId instanceof Collection is false because TreeMap implements Map, which is not a Collection.',
  ],
  diagram: {
    title: 'The Java Collections Framework hierarchy (main types)',
    ascii: `                        Iterable<T>
                             │
                       Collection<E>
         ┌───────────────────┼────────────────────┐
      List<E>              Set<E>               Queue<E>
         │                   │                    │
   ┌─────┴─────┐       ┌─────┴─────┐        ┌─────┴───────┐
ArrayList  LinkedList HashSet  SortedSet   Deque<E>  PriorityQueue
                         │         │          │
                  LinkedHashSet  TreeSet  ArrayDeque, LinkedList

 (LinkedList implements BOTH List and Deque)

   (separate tree, NOT a Collection)
                        Map<K,V>
              ┌────────────┼────────────┐
           HashMap     SortedMap     Hashtable
              │            │
        LinkedHashMap    TreeMap

 Interfaces = WHAT it can do      Classes = HOW it is stored
 Collections (with s) = utility class of static helper methods`,
  },
  mistakes: [
    { mistake: 'Thinking Map is a sub-type of Collection.', fix: 'Map is part of the framework but does not extend Collection. Use keySet(), values() or entrySet() to get Collection views of a Map.' },
    { mistake: 'Writing List<int> numbers = new ArrayList<>();', fix: 'Generics work only with reference types. Use the wrapper class: List<Integer>. Autoboxing converts int to Integer for you.' },
    { mistake: 'Declaring variables with the implementation type everywhere: ArrayList<String> list = new ArrayList<>();', fix: 'Prefer the interface: List<String> list = new ArrayList<>(); Method parameters and return types especially should use List, Set, Map.' },
    { mistake: 'Using raw types: List list = new ArrayList();', fix: 'Raw types skip compile-time checks and can cause ClassCastException later. Always give the type argument: List<String>.' },
    { mistake: 'Expecting a HashSet or HashMap to print in insertion order.', fix: 'Their iteration order is not guaranteed. Use LinkedHashSet/LinkedHashMap for insertion order or TreeSet/TreeMap for sorted order.' },
    { mistake: 'Confusing Collection (interface) with Collections (utility class).', fix: 'Collection is the root interface for groups of elements; Collections is a class full of static helpers like sort() and unmodifiableList().' },
  ],
  realTimeUsage: [
    'Spring Data JPA repositories return collections: JpaRepository.findAll() returns List<T>, and custom finders like List<Employee> findByDepartment(String dept) are very common.',
    'JPA entity relationships are mapped as collections: @OneToMany private List<Order> orders; or Set<Role> roles for a @ManyToMany. Hibernate wraps them in its own PersistentBag / PersistentSet classes.',
    'REST controllers return List<EmployeeDto> from a @GetMapping, and Jackson serialises the list into a JSON array.',
    'Map<String, Object> is used for flexible JSON payloads, request attributes and cache entries; Spring itself keeps beans in maps inside the application context.',
    'Queues (often BlockingQueue from java.util.concurrent) are used for producer-consumer work, for example in thread pools behind ExecutorService.',
    'Set<String> is used for unique values such as user roles or permission names in Spring Security.',
  ],
  interview: [
    {
      q: 'What is the Java Collections Framework and why do we need it when we have arrays?',
      a: 'It is a unified architecture in java.util of interfaces (List, Set, Queue, Map...), implementations (ArrayList, HashSet, HashMap...) and algorithms (Collections.sort, binarySearch...) for working with groups of objects. Arrays are fixed size, can hold primitives, and have no behaviour of their own. Collections grow dynamically, provide rich ready-made operations, give type safety with generics, and let you program to an interface so implementations can be swapped.',
      followUps: ['When would you still choose an array over an ArrayList?', 'Can a collection store primitives?', 'What is the root interface of the framework?'],
    },
    {
      q: 'Explain the collection hierarchy.',
      a: 'Iterable is at the top, which makes for-each possible. Collection extends Iterable. List, Set and Queue extend Collection. Deque extends Queue; SortedSet/NavigableSet extend Set. Main classes: ArrayList and LinkedList for List; HashSet, LinkedHashSet and TreeSet for Set; ArrayDeque, PriorityQueue and LinkedList for Queue/Deque. Map is a separate hierarchy with HashMap, LinkedHashMap, TreeMap and Hashtable. Java 21 added SequencedCollection, SequencedSet and SequencedMap for ordered collections.',
      followUps: ['Why does Map not extend Collection?', 'Which classes implement both List and Deque?', 'What is a SequencedCollection?'],
    },
    {
      q: 'Why does Map not extend the Collection interface?',
      a: 'Collection models a group of single elements, with methods like add(E). A Map models key-value mappings, with put(K, V). The operations do not fit: add(E) has no meaning for a mapping without a key. So Map stands alone but offers Collection views: keySet() (a Set), values() (a Collection) and entrySet() (a Set of Map.Entry).',
      followUps: ['Is Map.Entry a collection?', 'Is a change in keySet() reflected in the map?'],
    },
    {
      q: 'What is the benefit of writing List<String> list = new ArrayList<>() instead of ArrayList<String> list = new ArrayList<>()?',
      a: 'It is programming to an interface. The rest of the code depends only on the List contract, so you can later switch to LinkedList or an immutable list without touching callers. It also keeps method signatures flexible: a method that accepts List<String> works with any List implementation, which also makes testing easier.',
      followUps: ['When is it fine to use the concrete type?', 'What does the diamond operator do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these does NOT extend the Collection interface?',
      options: ['List', 'Map', 'Set', 'Queue'], answer: 1,
      explanation: 'Map stores key-value pairs and is a separate hierarchy. List, Set and Queue all extend Collection.',
      whyWrong: ['List extends Collection.', '', 'Set extends Collection.', 'Queue extends Collection.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the main advantage of an ArrayList over an array?',
      options: ['It can store primitives directly', 'It is always faster', 'It uses no memory for unused slots', 'It grows and shrinks automatically'], answer: 3,
      explanation: 'An array has a fixed length. An ArrayList resizes itself as elements are added.',
      whyWrong: ['Collections store objects only; primitives are autoboxed.', 'Plain arrays are usually slightly faster.', 'ArrayList keeps spare capacity, so it often has unused slots.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which collection type keeps insertion order and allows duplicate elements?',
      options: ['List', 'Set', 'Map', 'None of them'], answer: 0,
      explanation: 'A List is an ordered, index-based sequence that allows duplicates.',
      whyWrong: ['', 'A Set does not allow duplicates.', 'A Map does not allow duplicate keys and is not ordered by default.', 'List does both.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Set<String> s = new TreeSet<>(List.of("b", "a", "b"));
System.out.println(s);`,
      options: ['[b, a, b]', '[b, a]', '[a, b]', 'Compilation error'], answer: 2,
      explanation: 'A Set removes the duplicate "b", and a TreeSet keeps elements in sorted order, so the result is [a, b].',
      whyWrong: ['A Set never keeps duplicates.', 'TreeSet sorts; it does not keep insertion order.', '', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this line is compiled?',
      code: `List<int> nums = new ArrayList<>();`,
      options: ['Compilation error', 'It compiles and stores ints directly', 'It compiles with a warning', 'It throws an exception at runtime'], answer: 0,
      explanation: 'Type arguments must be reference types. javac reports "unexpected type". Use List<Integer>.',
      whyWrong: ['', 'Generics cannot use primitive types.', 'It is a hard error, not a warning.', 'The code never compiles, so it never runs.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which interface lets an object be used in a for-each loop?',
      options: ['Comparable', 'Iterable', 'Cloneable', 'Serializable'], answer: 1,
      explanation: 'for-each works on arrays and on any Iterable, which provides iterator(). Collection extends Iterable.',
      whyWrong: ['Comparable is for natural ordering.', '', 'Cloneable is a marker for clone().', 'Serializable is a marker for serialization.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Collection<Integer> c = new ArrayList<>(List.of(1, 2, 3));
c.remove(1);
System.out.println(c);`,
      options: ['[1, 3]', '[1, 2, 3]', 'IndexOutOfBoundsException', '[2, 3]'], answer: 3,
      explanation: 'The Collection interface only has remove(Object). The int 1 is autoboxed to Integer 1, so the VALUE 1 is removed. remove(int index) exists only on List.',
      whyWrong: ['That would be List.remove(int index), which is not visible through a Collection reference.', 'Value 1 exists and is removed.', 'No index is used here.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this runs?',
      code: `List raw = new ArrayList();
raw.add("x");
raw.add(5);
List<String> s = raw;
String t = s.get(1);`,
      options: ['Compilation error', 'Prints nothing, runs fine', 'ClassCastException at runtime', 't becomes "5"'], answer: 2,
      explanation: 'Raw types compile with only an unchecked warning. Because of type erasure the list holds an Integer, and the cast the compiler inserts for String t fails at runtime.',
      whyWrong: ['It compiles; javac only warns about unchecked operations.', 'The hidden cast to String fails.', '', 'Java never converts an Integer to a String through a cast.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You must store user email ids with no duplicates, in the order users registered. Which is the best choice?',
      options: ['ArrayList', 'HashSet', 'TreeSet', 'LinkedHashSet'], answer: 3,
      explanation: 'LinkedHashSet rejects duplicates like any Set and keeps insertion order through its linked list.',
      whyWrong: ['ArrayList allows duplicates.', 'HashSet order is not guaranteed.', 'TreeSet sorts alphabetically, not by registration order.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is it recommended to declare a field as List<Order> rather than ArrayList<Order>, for example in a JPA entity?',
      options: ['ArrayList is deprecated', 'List is faster than ArrayList', 'Code depends only on the interface, so the implementation can change (Hibernate even replaces it with its own List implementation)', 'Interfaces use less memory'], answer: 2,
      explanation: 'Programming to an interface decouples code from the implementation. Hibernate replaces collection fields with its own PersistentBag/PersistentList, so the field must be typed as the interface.',
      whyWrong: ['ArrayList is not deprecated.', 'An interface has no speed; the object behind it is still an ArrayList.', '', 'The object uses the same memory either way.'],
    },
  ],
  keyDefinitions: [
    { term: 'Collections Framework', meaning: 'The java.util set of interfaces, implementations and algorithms for groups of objects.' },
    { term: 'Collection', meaning: 'Root interface for groups of single elements; extends Iterable.' },
    { term: 'List / Set / Queue', meaning: 'Ordered with duplicates / unique elements / elements waiting to be processed.' },
    { term: 'Map', meaning: 'Key-value structure; part of the framework but not a Collection.' },
    { term: 'Generics', meaning: 'Type parameters like List<String> that give compile-time type safety; erased at runtime.' },
    { term: 'Autoboxing', meaning: 'Automatic conversion of a primitive (int) into its wrapper object (Integer).' },
  ],
  importantNotes: [
    'Collections hold objects (references) only, never primitives.',
    'Map is in the framework but does not extend Collection.',
    'HashSet/HashMap iteration order is not guaranteed; use Linked* for insertion order and Tree* for sorted order.',
    'List.of, Set.of and Map.of (Java 9+) create immutable collections that also reject null.',
    'Java 21 SequencedCollection adds getFirst(), getLast(), reversed() to ordered collections.',
  ],
  quickRevision: [
    'Iterable → Collection → List / Set / Queue (→ Deque). Map is separate.',
    'List: ArrayList, LinkedList. Set: HashSet, LinkedHashSet, TreeSet. Map: HashMap, LinkedHashMap, TreeMap.',
    'Declare with the interface: List<String> list = new ArrayList<>();',
    'Generics = compile-time safety, no casts; erased at runtime.',
  ],
}
