import type { Lesson } from '../types'

export const setInterface: Lesson = {
  slug: 'm4-set',
  javaVersion: 'Java 9+ (Set.of), Java 21 (SequencedSet)',
  readMinutes: 20,
  kidExplanation:
    'Imagine a sticker album where every sticker has its own empty box. If you already stuck the "Lion" sticker and you find another "Lion", there is no empty Lion box left, so you just keep it aside. The album never holds the same sticker twice. A Set in Java is that sticker album: it keeps only one copy of each thing, and if you try to add a copy, Java politely says "no thanks" (add returns false).',
  simplerExplanation:
    'A Set is a bag that refuses copies. Put in "apple", "banana", "apple" and the bag holds just apple and banana. Another example: the guest list at a party entrance. When "Ravi" arrives, the guard ticks his name. If someone says "I am Ravi" again, the guard checks the list, sees Ravi is already ticked, and does not write him twice. The guard\'s check ("is this the same person?") is what Java does with equals() and hashCode().',
  definition:
    'java.util.Set<E> is an interface in the Collections Framework that extends Collection<E> and represents a collection with no duplicate elements. Two elements e1 and e2 are duplicates if e1.equals(e2) is true (HashSet and LinkedHashSet also use hashCode() to find candidates quickly; TreeSet uses compareTo()/compare() instead). The main implementations are HashSet (unordered), LinkedHashSet (insertion order) and TreeSet (sorted).',
  why: [
    'To store unique values automatically without writing "if (!list.contains(x))" checks yourself.',
    'Fast membership checks: HashSet.contains() is O(1) on average, while List.contains() is O(n).',
    'To remove duplicates from data in one line: new HashSet<>(list) or new LinkedHashSet<>(list).',
    'To do mathematical set operations: union (addAll), intersection (retainAll) and difference (removeAll).',
    'To model real rules such as "a user can have each role only once" or "each email can register only once".',
  ],
  realWorld: {
    title: 'Roles of a user in a company portal',
    text: 'A user can be an EMPLOYEE, a MANAGER and an ADMIN, but being "ADMIN" twice makes no sense. Storing roles in a Set<String> guarantees each role appears only once. When HR assigns "ADMIN" again, roles.add("ADMIN") simply returns false and nothing changes. Checking roles.contains("ADMIN") before showing an admin page is also very fast.',
  },
  internal: [
    'Set is only an interface. It adds no new abstract methods to Collection; it adds a stronger contract: no two elements e1, e2 with e1.equals(e2), and at most one null (if nulls are allowed at all).',
    'HashSet is backed by a HashMap: each element is stored as a key, with a shared dummy value. Because map keys are unique, the set has no duplicates.',
    'To check for a duplicate, HashSet first calls hashCode() to find the bucket, then calls equals() only on elements in that bucket. If equals() is true, the element is a duplicate and add() returns false.',
    'LinkedHashSet extends HashSet but is backed by a LinkedHashMap, which keeps a doubly-linked list of entries in insertion order.',
    'TreeSet is backed by a TreeMap (a red-black tree). It decides duplicates with compareTo() (or the Comparator you pass): if compare returns 0, the element is treated as a duplicate, even if equals() would say false.',
    'Set.of(...) (Java 9) returns an unmodifiable set. It throws NullPointerException for null elements and IllegalArgumentException if you pass duplicate values. Its iteration order is unspecified.',
    'Since Java 21, LinkedHashSet and TreeSet implement SequencedSet (TreeSet via SortedSet/NavigableSet), which gives getFirst(), getLast() and reversed(). HashSet does not, because it has no defined order.',
  ],
  syntax: {
    code: `Set<String> a = new HashSet<>();        // fastest, no order
Set<String> b = new LinkedHashSet<>();  // keeps insertion order
Set<String> c = new TreeSet<>();        // sorted order
Set<String> d = Set.of("X", "Y");       // unmodifiable (Java 9+)

boolean added = a.add("Java");          // true if new, false if duplicate
a.contains("Java");                     // membership check
a.remove("Java");                       // true if it was present

a.addAll(b);     // union
a.retainAll(b);  // intersection
a.removeAll(b);  // difference (a - b)`,
    note: 'Program to the interface: declare variables as Set<T> and choose the implementation on the right side.',
  },
  example: {
    title: 'Duplicates, set operations and Set.of',
    code: `import java.util.*;

public class SetDemo {
    public static void main(String[] args) {
        Set<String> skills = new LinkedHashSet<>();
        System.out.println(skills.add("Java"));
        System.out.println(skills.add("SQL"));
        System.out.println(skills.add("Java"));
        System.out.println("Skills: " + skills + ", size=" + skills.size());

        Set<Integer> a = new TreeSet<>(List.of(1, 2, 3, 4));
        Set<Integer> b = new TreeSet<>(List.of(3, 4, 5, 6));

        Set<Integer> union = new TreeSet<>(a);
        union.addAll(b);
        Set<Integer> common = new TreeSet<>(a);
        common.retainAll(b);
        Set<Integer> onlyA = new TreeSet<>(a);
        onlyA.removeAll(b);

        System.out.println("Union: " + union);
        System.out.println("Intersection: " + common);
        System.out.println("Difference: " + onlyA);

        Set<String> fixed = Set.of("RED", "GREEN");
        System.out.println(fixed.contains("RED"));
        try {
            fixed.add("BLUE");
        } catch (UnsupportedOperationException e) {
            System.out.println("Set.of is immutable");
        }
    }
}`,
    output: `true
true
false
Skills: [Java, SQL], size=2
Union: [1, 2, 3, 4, 5, 6]
Intersection: [3, 4]
Difference: [1, 2]
true
Set.of is immutable`,
    lineByLine: [
      { lines: '1', text: 'Imports Set, LinkedHashSet, TreeSet, List and the rest of java.util.' },
      { lines: '5', text: 'Declares the variable as the Set interface and creates a LinkedHashSet, so printing shows insertion order.' },
      { lines: '6-7', text: '"Java" and "SQL" are new, so add() returns true for both.' },
      { lines: '8', text: '"Java" is already there ("Java".equals("Java") is true), so add() returns false and the set is unchanged.' },
      { lines: '9', text: 'Prints the set and its size. Only 2 elements, because the duplicate was rejected.' },
      { lines: '11-12', text: 'Two TreeSets built from lists. TreeSet keeps numbers sorted, so the output is predictable.' },
      { lines: '14-15', text: 'Union: copy a, then addAll(b). Duplicates 3 and 4 are added only once.' },
      { lines: '16-17', text: 'Intersection: copy a, then retainAll(b) keeps only the elements also present in b.' },
      { lines: '18-19', text: 'Difference: copy a, then removeAll(b) deletes everything that is also in b.' },
      { lines: '21-23', text: 'Prints the three results. We copied a each time, because addAll/retainAll/removeAll change the set they are called on.' },
      { lines: '25', text: 'Set.of creates an unmodifiable set (Java 9+).' },
      { lines: '26', text: 'Reading is allowed: contains("RED") is true.' },
      { lines: '27-31', text: 'Any change (add, remove, clear) on Set.of throws UnsupportedOperationException, which we catch and report.' },
    ],
  },
  execution: [
    'An empty LinkedHashSet is created. add("Java") → not present → stored → prints true.',
    'add("SQL") → not present → stored → prints true.',
    'add("Java") → hashCode() finds the bucket, equals() finds the existing "Java" → rejected → prints false.',
    'Printing the set shows [Java, SQL] and size=2.',
    'a = [1, 2, 3, 4] and b = [3, 4, 5, 6] are built as sorted TreeSets.',
    'union = copy of a + addAll(b) → [1, 2, 3, 4, 5, 6]. 3 and 4 are not repeated.',
    'common = copy of a, retainAll(b) removes 1 and 2 → [3, 4].',
    'onlyA = copy of a, removeAll(b) removes 3 and 4 → [1, 2].',
    'Set.of("RED", "GREEN") → contains("RED") prints true; add("BLUE") throws UnsupportedOperationException → catch prints the message.',
  ],
  diagram: {
    title: 'Set family and set operations',
    ascii: `                 Collection<E>
                      │
                   Set<E>  ── no duplicates (equals / hashCode)
          ┌───────────┼──────────────────┐
       HashSet    SortedSet ─ NavigableSet
          │                         │
    LinkedHashSet                TreeSet
   (insertion order)        (sorted, red-black tree)

   a = {1,2,3,4}      b = {3,4,5,6}
      ┌───────────┬─────┬───────────┐
      │   1  2    │ 3 4 │   5  6    │
      └───────────┴─────┴───────────┘
       a only       a ∩ b    b only
   union        a.addAll(b)    → {1,2,3,4,5,6}
   intersection a.retainAll(b) → {3,4}
   difference   a.removeAll(b) → {1,2}

 ┌───────────────┬───────────┬──────────────────┬─────────────────┐
 │               │ HashSet   │ LinkedHashSet    │ TreeSet         │
 ├───────────────┼───────────┼──────────────────┼─────────────────┤
 │ Order         │ none      │ insertion        │ sorted          │
 │ Backed by     │ HashMap   │ LinkedHashMap    │ TreeMap (RB)    │
 │ add/contains  │ O(1) avg  │ O(1) avg         │ O(log n)        │
 │ null          │ one null  │ one null         │ not allowed*    │
 │ Duplicate by  │ hash, eq  │ hash, equals     │ compare == 0    │
 └───────────────┴───────────┴──────────────────┴─────────────────┘
  * natural ordering throws NullPointerException for null`,
  },
  mistakes: [
    { mistake: 'Storing custom objects in a HashSet without overriding equals() and hashCode().', fix: 'Two objects with the same data will both be stored, because Object\'s equals() compares references. Override both methods (or use a record, which generates them).' },
    { mistake: 'Expecting a HashSet to print elements in the order you added them.', fix: 'HashSet order is not guaranteed. Use LinkedHashSet for insertion order or TreeSet for sorted order.' },
    { mistake: 'Calling retainAll/removeAll directly on the original set when you still need it.', fix: 'These methods modify the set they are called on. Make a copy first: Set<T> result = new HashSet<>(a); result.retainAll(b);' },
    { mistake: 'Trying to add to a set created with Set.of(...).', fix: 'Set.of is unmodifiable. Wrap it if you need changes: new HashSet<>(Set.of(...)).' },
    { mistake: 'Writing Set.of("A", "A") and expecting it to drop the copy.', fix: 'Set.of throws IllegalArgumentException for duplicate values. Use new HashSet<>(List.of(...)) or Set.copyOf(list) to remove duplicates.' },
    { mistake: 'Getting an element by index, like set.get(0).', fix: 'Set has no index. Iterate it, or use getFirst() on a LinkedHashSet/TreeSet (Java 21), or first() on a TreeSet.' },
  ],
  realTimeUsage: [
    'Spring Security: UserDetails.getAuthorities() returns a Collection<? extends GrantedAuthority>, and implementations such as the built-in User class store authorities in a sorted Set so each role appears only once.',
    'JPA/Hibernate: @ManyToMany relationships (for example Student ↔ Course) are commonly mapped as Set<Course>. Hibernate recommends Set for many-to-many to avoid duplicate rows and the less efficient "bag" semantics of List.',
    'Spring Boot validation of request data: collecting unique IDs from a request with Set<Long> ids = new HashSet<>(request.getIds()) before calling repository.findAllById(ids) avoids loading the same row twice.',
    'Caching and deduplication in batch jobs: a Set<String> of processed order IDs prevents processing the same message twice when a queue redelivers it.',
    'Feature flags and permissions: Set.of("READ", "WRITE") constants describe fixed permission groups that should never change at runtime.',
  ],
  interview: [
    {
      q: 'What is a Set and how does it differ from a List?',
      a: 'A Set is a Collection that does not allow duplicate elements and, in general, has no index. A List allows duplicates, keeps insertion order and supports index-based access (get(i)). Use a List when position or repeats matter, and a Set when uniqueness and fast contains() matter.',
      followUps: ['Can a Set contain null?', 'How would you get the 3rd element of a Set?', 'Which Set keeps insertion order?'],
    },
    {
      q: 'How does a HashSet decide that an element is a duplicate?',
      a: 'It calls hashCode() on the new element to find a bucket. Then, for each element in that bucket, it checks whether the stored hash is equal and the keys are the same reference or equals() returns true. If one matches, the element is a duplicate and add() returns false. So both equals() and hashCode() must be overridden consistently for custom classes.',
      followUps: ['What happens if you override only equals()?', 'What happens if hashCode() always returns 1?', 'How does TreeSet decide duplicates?'],
    },
    {
      q: 'Compare HashSet, LinkedHashSet and TreeSet.',
      a: 'HashSet: backed by HashMap, no order, O(1) average add/contains, allows one null. LinkedHashSet: backed by LinkedHashMap, keeps insertion order, O(1) average, slightly more memory, allows one null. TreeSet: backed by TreeMap (red-black tree), sorted by natural order or a Comparator, O(log n) operations, does not allow null with natural ordering, and decides duplicates using compareTo/compare.',
      followUps: ['When would you pick TreeSet despite it being slower?', 'Which of them implement SequencedSet in Java 21?'],
    },
    {
      q: 'How do you find the union, intersection and difference of two sets?',
      a: 'Copy one set, then use addAll(other) for union, retainAll(other) for intersection and removeAll(other) for difference. They modify the receiving set and return true if it changed. With streams you can also write a.stream().filter(b::contains).collect(Collectors.toSet()) for intersection.',
      followUps: ['What is the time complexity of retainAll with two HashSets?', 'How would you find the symmetric difference?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement about java.util.Set is true?',
      options: ['It keeps elements in insertion order', 'It allows index-based access with get(int)', 'It does not allow duplicate elements', 'It can only store Strings'], answer: 2,
      explanation: 'The defining rule of a Set is "no duplicates". Ordering depends on the implementation.',
      whyWrong: ['Only LinkedHashSet guarantees insertion order; HashSet does not.', 'Set has no get(int) method.', '', 'Set is generic and can store any object type.'],
    },
    {
      difficulty: 'BASIC', question: 'What does set.add(x) return if x is already in the set?',
      options: ['false', 'true', 'It throws an exception', 'null'], answer: 0,
      explanation: 'add() returns true only if the set changed. A duplicate does not change it, so it returns false.',
      whyWrong: ['', 'true means the element was newly added.', 'Adding a duplicate is not an error.', 'add() returns a boolean, never null.'],
    },
    {
      difficulty: 'BASIC', question: 'Which Set implementation keeps its elements sorted?',
      options: ['HashSet', 'LinkedHashSet', 'Set.of', 'TreeSet'], answer: 3,
      explanation: 'TreeSet stores elements in a red-black tree, sorted by natural order or a Comparator.',
      whyWrong: ['HashSet has no guaranteed order.', 'LinkedHashSet keeps insertion order, not sorted order.', 'Set.of has an unspecified iteration order.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Set<String> s = new HashSet<>();
s.add("a");
s.add("A");
s.add("a");
System.out.println(s.size());`,
      options: ['1', '2', '3', '0'], answer: 1,
      explanation: '"a" and "A" are different Strings (equals is case-sensitive). The second "a" is a duplicate, so size is 2.',
      whyWrong: ['"a" and "A" are not equal, so both are kept.', '', 'The second "a" is rejected as a duplicate.', 'Two elements were added successfully.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Set<Integer> x = new TreeSet<>(List.of(1, 2, 3));
x.retainAll(Set.of(2, 3, 4));
System.out.println(x);`,
      options: ['[1, 2, 3, 4]', '[1]', '[4]', '[2, 3]'], answer: 3,
      explanation: 'retainAll keeps only elements that are also in the other collection: the intersection {2, 3}.',
      whyWrong: ['That is the union (addAll).', 'That is the difference x - other (removeAll).', '4 was never in x, and retainAll never adds elements.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this line runs?',
      code: `Set<String> d = Set.of("A", "A");`,
      options: ['d contains only "A"', 'Compilation error', 'IllegalArgumentException at runtime', 'd contains "A" twice'], answer: 2,
      explanation: 'Set.of rejects duplicate arguments with IllegalArgumentException. It is a runtime check, so it compiles.',
      whyWrong: ['Set.of does not silently drop duplicates; HashSet would.', 'The compiler does not check argument values.', '', 'No Set can contain the same element twice.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class K {
    @Override public int hashCode() { return 1; }
}
Set<K> ks = new HashSet<>();
ks.add(new K());
ks.add(new K());
System.out.println(ks.size());`,
      options: ['2', '1', 'Compilation error', 'Runtime exception'], answer: 0,
      explanation: 'Both objects land in the same bucket, but equals() is not overridden, so Object.equals compares references. They are different objects, so both are kept.',
      whyWrong: ['', 'Same hashCode is not enough; equals() must also return true.', 'Overriding only hashCode is legal.', 'Collisions are normal; nothing is thrown.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Set<String> ci = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
ci.add("java");
ci.add("JAVA");
System.out.println(ci + " " + ci.size());`,
      options: ['[JAVA, java] 2', '[java] 1', '[JAVA] 1', '[java, JAVA] 2'], answer: 1,
      explanation: 'TreeSet decides duplicates with the Comparator. The case-insensitive comparator returns 0 for "java" vs "JAVA", so the second add is rejected and the first value stays.',
      whyWrong: ['The comparator treats them as equal, so only one is kept.', '', 'The existing element is kept; add does not replace it.', 'equals() is not used by TreeSet to detect duplicates.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `Set<Integer> h = new HashSet<>(List.of(1, 2));
Set<Integer> t = new TreeSet<>(List.of(2, 1));
System.out.println(h.equals(t));`,
      options: ['false, different classes', 'Compilation error', 'true', 'ClassCastException'], answer: 2,
      explanation: 'The Set contract says two sets are equal if they contain the same elements, no matter which implementation they are.',
      whyWrong: ['Set.equals ignores the implementation class.', 'Both are Set<Integer>, so equals compiles.', '', 'No cast happens in equals.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You store custom Employee objects in a HashSet. What must you do so that two employees with the same id are treated as duplicates?',
      options: ['Implement Comparable', 'Override equals() and hashCode() using id', 'Override toString()', 'Make the class final'], answer: 1,
      explanation: 'HashSet uses hashCode() to find the bucket and equals() to confirm. Both must be based on id and be consistent.',
      whyWrong: ['Comparable is used by TreeSet, not HashSet.', '', 'toString is only for printing.', 'final does not affect equality.'],
    },
  ],
  keyDefinitions: [
    { term: 'Set', meaning: 'Collection interface that does not allow duplicate elements.' },
    { term: 'Duplicate (hash-based sets)', meaning: 'An element whose hashCode matches and equals() returns true for an element already in the set.' },
    { term: 'Union / Intersection / Difference', meaning: 'addAll / retainAll / removeAll on a copy of the first set.' },
    { term: 'Set.of', meaning: 'Java 9 factory for an unmodifiable set; rejects null and duplicate arguments.' },
    { term: 'SequencedSet', meaning: 'Java 21 interface for sets with a defined order (LinkedHashSet, TreeSet) adding getFirst, getLast, reversed.' },
  ],
  importantNotes: [
    'add() returns false for a duplicate; it never throws for that.',
    'HashSet iteration order is not guaranteed and may change after resizing.',
    'TreeSet decides duplicates with compareTo/compare, not equals.',
    'Set.of: unmodifiable, no nulls (NullPointerException), no duplicate arguments (IllegalArgumentException).',
    'addAll, retainAll and removeAll modify the set they are called on.',
  ],
  quickRevision: [
    'Set = no duplicates. List = duplicates + index.',
    'HashSet → fast, unordered. LinkedHashSet → insertion order. TreeSet → sorted, O(log n).',
    'Custom objects in HashSet → override equals() AND hashCode() (or use a record).',
    'Union addAll, intersection retainAll, difference removeAll.',
    'Remove duplicates from a list: new LinkedHashSet<>(list) keeps the order.',
  ],
}
