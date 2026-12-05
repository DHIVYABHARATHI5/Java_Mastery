import type { Lesson } from '../types'

export const arrayList: Lesson = {
  slug: 'm4-arraylist',
  javaVersion: 'Java 1.2+ (generics Java 5, diamond Java 7, removeIf/forEach Java 8, getFirst Java 21)',
  readMinutes: 19,
  kidExplanation:
    'Imagine a magic pencil box. A normal pencil box has exactly 6 slots, and if you get a 7th pencil, it simply does not fit. The magic pencil box quietly gets bigger whenever it is full, so you can keep adding pencils forever. Every pencil still sits in a numbered slot, so you can say "give me pencil number 2" and get it instantly. An ArrayList is that magic box: it works like an array, with numbered slots, but it grows by itself.',
  simplerExplanation:
    'An array is a train with a fixed number of coaches. An ArrayList is a train where the railway adds coaches automatically when more passengers come. You still find a passenger by coach number. Another example: a class attendance sheet on a computer. You can add a new student at the end, insert one in the middle, change a name, delete a name, and ask "who is number 5?", and the sheet adjusts itself.',
  definition:
    'java.util.ArrayList<E> is a resizable-array implementation of the List interface. It keeps insertion order, allows duplicates and null, gives fast O(1) access by index, and grows automatically when it runs out of space. It is not synchronized (not thread-safe). It also implements RandomAccess, Cloneable and Serializable.',
  why: [
    'It is the most used collection in Java: whenever you need "a list of things", ArrayList is the default choice.',
    'No need to know the size in advance, unlike an array.',
    'Fast reading by index (get(i) is O(1)), which is what most code does most of the time.',
    'A rich API: add, get, set, remove, contains, indexOf, sort, removeIf, forEach, subList, stream and more.',
    'Works with generics, so the compiler checks types and you never need casts when reading.',
  ],
  realWorld: {
    title: 'A shopping cart',
    text: 'When you shop online, the cart starts empty. You add a phone, then a cover, then a charger; you insert a gift card at the top; you remove the cover; you change the quantity of the charger. The cart keeps your items in order and lets the app show "item 1, item 2, ...". A backend would naturally keep these items in an ArrayList<CartItem>.',
  },
  internal: [
    'Internally an ArrayList keeps an Object[] array plus a size counter. The details of how that array grows are covered in the next lesson, "Internal working of ArrayList".',
    'get(i) and set(i, e) jump straight to the array slot: O(1).',
    'add(e) appends at index size: amortized O(1). add(i, e) and remove(i) must shift every later element by one place: O(n).',
    'contains(o), indexOf(o) and remove(Object o) walk the list and compare with o.equals(element): O(n). For your own classes you must override equals() or they only match the same object.',
    'ArrayList stores only object references. list.add(5) autoboxes the int into Integer.valueOf(5); int x = list.get(0) auto-unboxes it. Unboxing a null element throws NullPointerException.',
    'Generic type information is erased at runtime. The compiler checks types when you add and inserts the cast when you read.',
    'Iteration options: a classic index loop, the enhanced for-each loop (uses an Iterator), an explicit Iterator (needed if you remove while looping), list.forEach(lambda), and list.stream().',
    'Structurally modifying the list (add/remove) while a for-each loop is running makes the iterator throw ConcurrentModificationException. Use removeIf or iterator.remove().',
  ],
  syntax: {
    code: `import java.util.ArrayList;
import java.util.List;

List<String> list = new ArrayList<>();          // empty
List<String> sized = new ArrayList<>(100);      // initial capacity hint
List<String> copy = new ArrayList<>(otherList); // copy of a collection

list.add("A");             // append
list.add(0, "B");          // insert at index
list.get(0);               // read
list.set(0, "C");          // replace (returns old value)
list.remove(0);            // remove by index
list.remove("A");          // remove by value
list.contains("A");        // equals()-based search
list.size();  list.isEmpty();  list.clear();
list.removeIf(s -> s.isEmpty());
list.sort(Comparator.naturalOrder());
list.forEach(System.out::println);`,
    note: 'The no-arg constructor creates an empty list (size 0). new ArrayList<>(100) sets the initial CAPACITY, not the size; the list is still empty.',
  },
  example: {
    title: 'Everyday ArrayList operations',
    code: `import java.util.*;

public class ArrayListDemo {
    public static void main(String[] args) {
        ArrayList<String> fruits = new ArrayList<>();
        fruits.add("Mango");
        fruits.add("Apple");
        fruits.add("Banana");
        fruits.add(0, "Kiwi");
        System.out.println(fruits + " size=" + fruits.size());

        System.out.println("get(1): " + fruits.get(1));
        fruits.set(1, "Grapes");
        System.out.println("contains Apple? " + fruits.contains("Apple"));
        System.out.println("indexOf Banana: " + fruits.indexOf("Banana"));

        for (int i = 0; i < fruits.size(); i++) {
            System.out.print(i + ":" + fruits.get(i) + " ");
        }
        System.out.println();
        for (String f : fruits) {
            System.out.print(f.toUpperCase() + " ");
        }
        System.out.println();

        fruits.removeIf(f -> f.startsWith("K"));
        Collections.sort(fruits);
        System.out.println("Sorted: " + fruits);

        ArrayList<Integer> scores = new ArrayList<>();
        scores.add(50);
        int first = scores.get(0);
        System.out.println("Unboxed: " + (first + 10));
    }
}`,
    output: `[Kiwi, Mango, Apple, Banana] size=4
get(1): Mango
contains Apple? true
indexOf Banana: 3
0:Kiwi 1:Grapes 2:Apple 3:Banana 
KIWI GRAPES APPLE BANANA 
Sorted: [Apple, Banana, Grapes]
Unboxed: 60`,
    lineByLine: [
      { lines: '5', text: 'Creates an empty ArrayList of Strings. The diamond <> infers <String>.' },
      { lines: '6-8', text: 'add(e) appends at the end: [Mango, Apple, Banana].' },
      { lines: '9', text: 'add(0, e) inserts Kiwi at the front; the other three shift one place right.' },
      { lines: '10', text: 'toString() prints the elements in order; size() is 4.' },
      { lines: '12', text: 'get(1) returns the element at index 1: Mango.' },
      { lines: '13', text: 'set(1, "Grapes") replaces Mango with Grapes. The size stays 4.' },
      { lines: '14', text: 'contains uses equals(); "Apple" is present, so true.' },
      { lines: '15', text: 'indexOf returns the first index where Banana is found: 3.' },
      { lines: '17-20', text: 'Classic index loop: useful when you need the index too.' },
      { lines: '21-24', text: 'Enhanced for-each loop: cleanest way to just read every element.' },
      { lines: '26', text: 'removeIf (Java 8) removes every element matching the lambda, safely. Kiwi is removed.' },
      { lines: '27', text: 'Collections.sort sorts alphabetically (natural order of String).' },
      { lines: '30-31', text: 'An ArrayList<Integer>; add(50) autoboxes int 50 into an Integer object.' },
      { lines: '32-33', text: 'Assigning to int auto-unboxes the Integer, so arithmetic works: 50 + 10 = 60.' },
    ],
  },
  execution: [
    'An empty ArrayList is created (size 0).',
    'Mango, Apple, Banana are appended. add(0, "Kiwi") shifts them right and puts Kiwi at index 0: [Kiwi, Mango, Apple, Banana]. The first println shows this and size=4.',
    'get(1) returns Mango. set(1, "Grapes") overwrites it: [Kiwi, Grapes, Apple, Banana].',
    'contains("Apple") compares with equals() and finds it: true. indexOf("Banana") returns 3.',
    'The index loop prints "0:Kiwi 1:Grapes 2:Apple 3:Banana ", then a newline. The for-each loop prints each name in uppercase.',
    'removeIf removes Kiwi (it starts with K): [Grapes, Apple, Banana]. sort makes it [Apple, Banana, Grapes].',
    'scores.add(50) stores Integer.valueOf(50). int first = scores.get(0) unboxes it to 50, and 50 + 10 prints 60.',
  ],
  animation: 'arraylist',
  diagram: {
    title: 'ArrayList operations on the backing array',
    ascii: `  after adds:        [ Mango | Apple | Banana |       |  ...  ]   size=3
  add(0, "Kiwi"):        ──────────────────▶ shift right
                     [ Kiwi  | Mango | Apple  | Banana |  ...  ]   size=4
                        0       1       2        3

  get(1)        → jump directly to slot 1        O(1)
  set(1, "Grapes") → overwrite slot 1            O(1)
  add("X")      → write at slot [size]           amortized O(1)
  add(0, "X") / remove(0) → shift all others     O(n)
  contains / indexOf → scan with equals()        O(n)

  List<Integer>:  add(5) ──autobox──▶ Integer.valueOf(5) stored as a reference
                  int x = list.get(0) ◀──unbox── Integer`,
  },
  mistakes: [
    { mistake: 'Removing elements inside a for-each loop: for (String s : list) if (...) list.remove(s);', fix: 'Throws ConcurrentModificationException. Use list.removeIf(s -> ...) or an Iterator and iterator.remove().' },
    { mistake: 'Thinking new ArrayList<>(10) creates 10 elements.', fix: 'It only reserves capacity. size() is 0, and get(0) throws IndexOutOfBoundsException.' },
    { mistake: 'Comparing Integer elements with ==: list.get(0) == list.get(1).', fix: '== compares references; it works by luck only for cached values (-128 to 127). Use equals() or unbox to int first.' },
    { mistake: 'Using contains() with a class that does not override equals().', fix: 'Override equals() and hashCode() (or use a record), otherwise contains only finds the exact same object.' },
    { mistake: 'Unboxing a null element: int x = list.get(0); when the element is null.', fix: 'Throws NullPointerException. Check for null, or avoid storing null in numeric lists.' },
    { mistake: 'Sharing one ArrayList between threads that modify it.', fix: 'ArrayList is not thread-safe. Use CopyOnWriteArrayList, Collections.synchronizedList, or confine the list to one thread.' },
  ],
  realTimeUsage: [
    'Service layers build response lists: List<EmployeeDto> dtos = new ArrayList<>(); for (Employee e : employees) dtos.add(mapper.toDto(e)); (or the stream().map(...).toList() equivalent).',
    'Spring Data JPA repository methods such as findAll() return a List; Spring Data JPA builds it from the JPA query result (in practice usually an ArrayList).',
    'Batch processing: collect records into an ArrayList and call repository.saveAll(batch) every 500 records.',
    'Entities often initialise collections eagerly: @OneToMany(mappedBy = "order") private List<OrderLine> lines = new ArrayList<>(); so add() never hits a null.',
    'Validation errors are collected in a List<String> errors = new ArrayList<>() and returned together in an error response.',
  ],
  interview: [
    {
      q: 'What is an ArrayList and what are its key properties?',
      a: 'ArrayList is a resizable-array implementation of List. It keeps insertion order, allows duplicates and nulls, supports O(1) random access via get/set, amortized O(1) add at the end, and O(n) insert/remove in the middle. It is not synchronized, and its iterators are fail-fast. It implements List, RandomAccess, Cloneable and Serializable.',
      followUps: ['What is the default capacity?', 'How does it grow?', 'What does RandomAccess mean?'],
    },
    {
      q: 'Array vs ArrayList?',
      a: 'An array has a fixed length, can hold primitives or objects, uses .length, and has no methods of its own beyond what Object offers. ArrayList is dynamically sized, holds only objects (primitives are autoboxed), uses size(), offers a rich API, and is type-safe through generics. Arrays are slightly faster and use less memory for primitives; ArrayList is more convenient.',
      followUps: ['How do you convert between an array and an ArrayList?', 'Can an ArrayList hold int?'],
    },
    {
      q: 'How do you remove elements from an ArrayList while iterating?',
      a: 'Do not call list.remove inside a for-each loop: the iterator detects the structural change and throws ConcurrentModificationException. Use list.removeIf(predicate) (Java 8), or an explicit Iterator and iterator.remove(), or loop backwards with an index.',
      followUps: ['Why does ConcurrentModificationException happen?', 'Is it guaranteed to be thrown?'],
    },
    {
      q: 'Is ArrayList thread-safe? What are the alternatives?',
      a: 'No. Concurrent modification can corrupt its state or cause exceptions. Alternatives: Collections.synchronizedList(new ArrayList<>()) (lock per call, manual lock for iteration), CopyOnWriteArrayList (great for read-mostly lists like listeners), or the legacy Vector (synchronized, rarely used now).',
      followUps: ['How does CopyOnWriteArrayList work?', 'Why is Vector considered legacy?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does new ArrayList<String>().size() return?',
      options: ['0', '10', '16', 'null'], answer: 0,
      explanation: 'A new ArrayList is empty, so size() is 0. Capacity and size are different things.',
      whyWrong: ['', '10 is the default capacity after the first add, not the size.', '16 is HashMap\'s default capacity.', 'size() returns an int, never null.'],
    },
    {
      difficulty: 'BASIC', question: 'Where does list.add(element) put the element?',
      options: ['At the beginning', 'In sorted position', 'At the end', 'At a random position'], answer: 2,
      explanation: 'add(E) appends the element at the end of the list.',
      whyWrong: ['Use add(0, e) to insert at the beginning.', 'ArrayList does not sort itself.', '', 'ArrayList keeps a predictable order.'],
    },
    {
      difficulty: 'BASIC', question: 'How is an int stored in an ArrayList<Integer>?',
      options: ['Directly as a primitive int', 'As an Integer object, through autoboxing', 'As a String', 'It cannot be stored'], answer: 1,
      explanation: 'Collections hold objects only. The int is autoboxed into an Integer (Integer.valueOf).',
      whyWrong: ['Collections cannot hold primitives.', '', 'No conversion to String happens.', 'Autoboxing makes it possible.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Emp {
    int id;
    Emp(int id) { this.id = id; }
}
List<Emp> emps = new ArrayList<>();
emps.add(new Emp(1));
System.out.println(emps.contains(new Emp(1)));`,
      options: ['true', 'Compilation error', 'NullPointerException', 'false'], answer: 3,
      explanation: 'contains uses equals(). Emp does not override it, so Object.equals compares references, and the two Emp objects are different.',
      whyWrong: ['Only true if Emp overrides equals() to compare ids.', 'The code is valid.', 'Nothing is null here.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> l = new ArrayList<>();
l.add("B");
l.add(0, "A");
l.add(1, "C");
l.add("D");
System.out.println(l);`,
      options: ['[A, B, C, D]', '[A, C, B, D]', '[B, A, C, D]', '[C, A, B, D]'], answer: 1,
      explanation: '[B] → add(0,"A") → [A, B] → add(1,"C") → [A, C, B] → add("D") → [A, C, B, D].',
      whyWrong: ['C is inserted at index 1, before B.', '', 'A is inserted at index 0, before B.', 'C goes to index 1, not 0.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<Integer> r = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
r.removeIf(n -> n % 2 == 0);
System.out.println(r);`,
      options: ['[1, 3, 5]', '[2, 4, 6]', '[1, 2, 3, 4, 5, 6]', 'ConcurrentModificationException'], answer: 0,
      explanation: 'removeIf removes every element for which the predicate is true (the even numbers).',
      whyWrong: ['', 'Those are the removed elements.', 'Even numbers are removed.', 'removeIf is the safe way to remove while traversing.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<String> y = new ArrayList<>(List.of("A", "C"));
System.out.println(y.set(0, "B"));
System.out.println(y);`,
      options: ['B then [B, C]', 'true then [B, C]', 'A then [B, C]', 'A then [A, B, C]'], answer: 2,
      explanation: 'set(index, e) replaces the element and returns the OLD element ("A"). It does not insert, so the size stays 2.',
      whyWrong: ['set returns the previous element, not the new one.', 'set returns E, not boolean (add returns boolean).', '', 'set replaces; it does not insert.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<Integer> z = List.of(1000, 1000);
System.out.println(z.get(0) == z.get(1));
System.out.println(z.get(0).equals(z.get(1)));`,
      options: ['true true', 'false false', 'true false', 'false true'], answer: 3,
      explanation: 'Integer.valueOf caches only -128 to 127. 1000 is boxed into two different objects, so == (reference check) is false, while equals compares values and is true.',
      whyWrong: ['== on two different Integer objects is false.', 'equals compares values, so it is true.', 'It is the opposite.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Several threads add to the same ArrayList without locking. What is true?',
      options: ['ArrayList is synchronized, so it is fine', 'Elements may be lost, the list can end up in an inconsistent state, or exceptions can occur', 'The JVM automatically queues the threads', 'It throws a compile-time error'], answer: 1,
      explanation: 'ArrayList is not thread-safe. Concurrent add can lose updates, leave null slots, or throw ArrayIndexOutOfBoundsException. Use a thread-safe alternative.',
      whyWrong: ['ArrayList is not synchronized (Vector is).', '', 'The JVM does no such thing.', 'The compiler does not check thread safety.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'list.contains(new Employee(5)) returns false although an employee with id 5 is in the list loaded from JPA. Most likely cause?',
      options: ['ArrayList.contains is broken for entities', 'The list must be sorted first', 'Employee does not override equals() (and hashCode()) based on its identity', 'contains only works with Strings'], answer: 2,
      explanation: 'contains relies on equals(). Without a proper equals(), only the same object reference matches, never a new instance with the same id.',
      whyWrong: ['contains works for any object with a correct equals().', 'contains does a linear scan; order is irrelevant.', '', 'contains works with any type.'],
    },
  ],
  keyDefinitions: [
    { term: 'ArrayList', meaning: 'Resizable-array implementation of List.' },
    { term: 'Size vs capacity', meaning: 'Size = number of elements stored; capacity = length of the internal array.' },
    { term: 'Autoboxing / unboxing', meaning: 'Automatic int ↔ Integer conversion when adding to or reading from the list.' },
    { term: 'removeIf', meaning: 'Java 8 method that removes all elements matching a predicate, safely.' },
    { term: 'Fail-fast iterator', meaning: 'Iterator that throws ConcurrentModificationException if the list is structurally modified during iteration.' },
  ],
  importantNotes: [
    'get/set O(1); add at end amortized O(1); add/remove at index O(n); contains/indexOf O(n).',
    'contains, indexOf, remove(Object) use equals().',
    'set returns the old element; add returns boolean (always true for ArrayList).',
    'Never remove inside for-each; use removeIf or Iterator.remove.',
    'Not thread-safe. Allows null and duplicates.',
  ],
  quickRevision: [
    'List<String> list = new ArrayList<>();',
    'add, add(i,e), get, set, remove(i), remove(o), contains, indexOf, size, isEmpty, clear.',
    'Iterate with index loop, for-each, Iterator, forEach(lambda), stream.',
    'Integer elements: compare with equals(), not ==.',
  ],
}
