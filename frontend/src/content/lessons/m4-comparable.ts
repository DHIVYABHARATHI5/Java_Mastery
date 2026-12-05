import type { Lesson } from '../types'

export const comparable: Lesson = {
  slug: 'm4-comparable',
  javaVersion: '17',
  readMinutes: 20,
  kidExplanation:
    'When children line up in a school assembly, there is one usual rule everybody knows: line up by roll number. Nobody has to tell you again every day. That "usual rule" is built into the class. In Java, when a class implements Comparable, it carries its own usual rule for "who comes first", so Java can line its objects up (sort them) without being told how.',
  simplerExplanation:
    'Numbers already know how to line up: 1 before 2 before 3. Words already know too: "apple" before "banana", like in a dictionary. Comparable lets your own objects know it as well. You write one method, compareTo, that answers one question: "Do I come before, at the same place as, or after this other object?" Another example: coins in a piggy bank sorted by value. The rule "smaller value first" is the natural order of coins. Write that rule once inside the Coin class, and every sort uses it.',
  definition:
    'Comparable<T> is an interface in java.lang with a single method, int compareTo(T other). A class that implements it defines its natural ordering. compareTo returns a negative number if this object comes before other, zero if they are equal in ordering, and a positive number if this object comes after other. Collections.sort, Arrays.sort, List.sort(null), TreeSet and TreeMap use it when no Comparator is given.',
  why: [
    'Sorting needs a rule. Java cannot guess whether Employees should be ordered by id, name or salary, so the class states its default rule.',
    'Once a class is Comparable, Collections.sort(list), Arrays.sort(array), stream.sorted(), TreeSet and TreeMap work with no extra code.',
    'Many JDK classes are already Comparable: String, Integer, Long, Double, Character, BigDecimal, LocalDate, LocalDateTime, enums and more.',
    'One central rule avoids repeating the same comparison logic in many places.',
    'For any other ordering (by salary, by name descending) you keep Comparable as the default and add Comparators.',
  ],
  realWorld: {
    title: 'Train coaches in their usual order',
    text: 'Indian Railways coaches have a standard order: engine, general, sleeper (S1, S2...), AC (B1, A1...). Everyone at the station knows this default order without asking. If a Coach class implements Comparable using that order, any list of coaches can be sorted into the standard train layout with Collections.sort(coaches).',
  },
  internal: [
    'Comparable is a generic functional-style interface: public interface Comparable<T> { int compareTo(T o); } in the java.lang package, so no import is needed.',
    'Only the sign of the result matters: negative → this comes first, zero → same position, positive → this comes after. -1, 0, 1 are common, but -32 or 5 are equally valid.',
    'Contract part 1 (anti-symmetry): sign(x.compareTo(y)) must equal -sign(y.compareTo(x)). If x.compareTo(y) throws, y.compareTo(x) must also throw.',
    'Contract part 2 (transitivity): if x > y and y > z, then x > z. Also, if x.compareTo(y) == 0, then x and y must compare the same way with every z.',
    'Strongly recommended: consistent with equals, meaning (x.compareTo(y) == 0) == x.equals(y). Sorted collections (TreeSet/TreeMap) use compareTo to decide duplicates, while HashSet/HashMap use equals and hashCode. If the two disagree, these collections behave differently. BigDecimal is the famous inconsistent example: new BigDecimal("1.0") and new BigDecimal("1.00") are not equal, but compareTo returns 0.',
    'x.compareTo(null) should throw NullPointerException (equals(null) returns false instead).',
    'Collections.sort(list) calls list.sort(null). For objects this uses TimSort, a stable merge-sort variant: O(n log n) comparisons in the worst case, and equal elements keep their original relative order.',
    'TreeSet/TreeMap call compareTo every time they walk the tree. A key class that is not Comparable (and no Comparator) causes a ClassCastException when the comparison is attempted.',
    'Collections.sort(List<T>) is declared with <T extends Comparable<? super T>>, so sorting a List of a non-Comparable type with it does not even compile.',
  ],
  syntax: {
    code: `public class Employee implements Comparable<Employee> {
    private int id;

    @Override
    public int compareTo(Employee other) {
        return Integer.compare(this.id, other.id);   // ascending by id
        // descending:  return Integer.compare(other.id, this.id);
        // by String:   return this.name.compareTo(other.name);
    }
}

Collections.sort(employees);           // uses compareTo
TreeSet<Employee> set = new TreeSet<>(employees);`,
    note: 'Use Integer.compare, Long.compare, Double.compare or a field\'s own compareTo. Never "return this.id - other.id".',
  },
  example: {
    title: 'Employee with a natural ordering by id',
    code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.TreeSet;

public class ComparableDemo {

    static class Employee implements Comparable<Employee> {
        private final int id;
        private final String name;
        private final double salary;

        Employee(int id, String name, double salary) {
            this.id = id;
            this.name = name;
            this.salary = salary;
        }

        @Override
        public int compareTo(Employee other) {
            return Integer.compare(this.id, other.id);
        }

        @Override
        public boolean equals(Object o) {
            return o instanceof Employee e && e.id == this.id;
        }

        @Override
        public int hashCode() {
            return Integer.hashCode(id);
        }

        @Override
        public String toString() {
            return id + ":" + name;
        }
    }

    public static void main(String[] args) {
        List<Employee> staff = new ArrayList<>();
        staff.add(new Employee(103, "Ravi", 52000));
        staff.add(new Employee(101, "Asha", 61000));
        staff.add(new Employee(102, "Kiran", 48000));

        Collections.sort(staff);
        System.out.println("Sorted by id: " + staff);

        TreeSet<Employee> set = new TreeSet<>(staff);
        System.out.println("First in TreeSet: " + set.first());

        Employee a = staff.get(0);
        Employee b = staff.get(1);
        System.out.println("a.compareTo(b) < 0 ? " + (a.compareTo(b) < 0));

        int big = Integer.MAX_VALUE;
        int small = -1;
        System.out.println("Subtraction trick: " + (big - small));
        System.out.println("Integer.compare: " + Integer.compare(big, small));

        List<String> words = new ArrayList<>(List.of("mango", "Apple", "banana"));
        Collections.sort(words);
        System.out.println("Strings: " + words);
    }
}`,
    output: `Sorted by id: [101:Asha, 102:Kiran, 103:Ravi]
First in TreeSet: 101:Asha
a.compareTo(b) < 0 ? true
Subtraction trick: -2147483648
Integer.compare: 1
Strings: [Apple, banana, mango]`,
    lineByLine: [
      { lines: '1-4', text: 'Imports. Comparable itself is in java.lang, so it needs no import.' },
      { lines: '8', text: 'Employee implements Comparable<Employee>: "Employees know how to compare themselves with other Employees".' },
      { lines: '9-11', text: 'Fields. salary is not part of the natural order; ordering by salary is a job for a Comparator (next lesson).' },
      { lines: '19-22', text: 'compareTo: the natural ordering is ascending id. Integer.compare returns negative, zero or positive safely, with no overflow.' },
      { lines: '24-32', text: 'equals and hashCode also use id, so compareTo is consistent with equals: compareTo == 0 exactly when equals is true.' },
      { lines: '34-37', text: 'toString prints "id:name" so the lists are easy to read.' },
      { lines: '41-44', text: 'Employees are added in the order 103, 101, 102.' },
      { lines: '46', text: 'Collections.sort uses compareTo because Employee is Comparable. The list is sorted in place.' },
      { lines: '47', text: 'Prints [101:Asha, 102:Kiran, 103:Ravi].' },
      { lines: '49-50', text: 'TreeSet keeps elements sorted using compareTo. first() is the smallest: 101:Asha.' },
      { lines: '52-54', text: 'Calling compareTo directly: 101 vs 102 gives a negative number, so the check prints true.' },
      { lines: '56-58', text: 'The subtraction trap: MAX_VALUE - (-1) overflows and wraps around to -2147483648, a negative number, wrongly saying MAX_VALUE is smaller.' },
      { lines: '59', text: 'Integer.compare(MAX_VALUE, -1) correctly returns 1 (positive).' },
      { lines: '61-63', text: 'String\'s natural order is by Unicode value, so capital "Apple" (A = 65) comes before lowercase "banana" (b = 98).' },
    ],
  },
  execution: [
    'Three Employee objects are created and added: 103, 101, 102.',
    'Collections.sort(staff) calls staff.sort(null). With no Comparator, TimSort casts each element to Comparable and calls compareTo.',
    'Comparisons such as 101.compareTo(103) return negative, so 101 moves before 103. The final list is 101, 102, 103.',
    'new TreeSet<>(staff) inserts each employee into a red-black tree, comparing with compareTo. first() walks to the leftmost node, 101:Asha.',
    'a = 101, b = 102. a.compareTo(b) = Integer.compare(101, 102) = -1, and -1 < 0 is true.',
    'big - small = 2147483647 + 1, which does not fit in an int, so it wraps to -2147483648.',
    'Integer.compare(big, small) uses (x < y) ? -1 : ((x == y) ? 0 : 1), so it returns 1 with no arithmetic overflow.',
    'Strings sort by compareTo, character by character using UTF-16 values: "Apple" < "banana" < "mango".',
  ],
  diagram: {
    title: 'compareTo: one question, three answers',
    ascii: `   this.compareTo(other)

      result < 0          result == 0          result > 0
   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
   │ this  other │     │ this = other│     │ other  this │
   │  ▲  before  │     │ same place  │     │  this after │
   └─────────────┘     └─────────────┘     └─────────────┘

   Collections.sort(staff)   (no Comparator given)
        [103, 101, 102]
            │  calls  e1.compareTo(e2)  again and again (TimSort)
            ▼
        [101, 102, 103]

   Subtraction trap (int overflow):
     Integer.MAX_VALUE - (-1)  =  -2147483648   ✗  says "smaller"
     Integer.compare(MAX, -1)  =   1            ✓  says "bigger"`,
  },
  mistakes: [
    { mistake: 'Writing "return this.id - other.id;" in compareTo.', fix: 'For large positive and negative values the subtraction overflows and gives the wrong sign. Use Integer.compare(this.id, other.id) (or Long.compare, Double.compare).' },
    { mistake: 'Implementing the raw type: "class Employee implements Comparable" with compareTo(Object o).', fix: 'Use the generic form Comparable<Employee> and compareTo(Employee other). You get type safety and no casts.' },
    { mistake: 'compareTo uses id but equals uses name (or is not overridden at all).', fix: 'Keep compareTo consistent with equals, or at least document it. Otherwise a TreeSet and a HashSet holding the same objects can have different sizes.' },
    { mistake: 'Comparing doubles with ==, < and > inside compareTo.', fix: 'Use Double.compare, which also handles NaN and -0.0 correctly.' },
    { mistake: 'Adding objects of a non-Comparable class to a TreeSet with no Comparator.', fix: 'This fails at runtime with ClassCastException. Implement Comparable or pass a Comparator to the TreeSet constructor.' },
    { mistake: 'Putting a business-specific order (e.g. by salary for one report) into compareTo.', fix: 'compareTo should be the one obvious, natural order. Other orders belong in Comparators.' },
  ],
  realTimeUsage: [
    'Value types that are Comparable in the JDK are everywhere in Spring Boot code: String, Integer, Long, BigDecimal, LocalDate, LocalDateTime, Instant, UUID and enums (ordered by declaration order).',
    'Domain value objects such as Version, Money or a semantic version string ("1.10.0" after "1.9.3") commonly implement Comparable so they can be sorted and used as TreeMap keys.',
    'Spring\'s Ordered/@Order mechanism for beans, filters and interceptors works with an OrderComparator, not Comparable. That is the "external rule" idea covered in the Comparator lesson.',
    'For JPA entities, sorting is usually done in the database with ORDER BY or Spring Data Sort. Implementing Comparable on an entity is optional and must agree with equals if the entity goes into a TreeSet.',
    'BigDecimal\'s compareTo is used for money comparisons in enterprise code: amount.compareTo(BigDecimal.ZERO) > 0, because equals also compares scale (1.0 vs 1.00).',
  ],
  interview: [
    {
      q: 'What is the Comparable interface and what does compareTo return?',
      a: 'Comparable<T> in java.lang lets a class define its natural ordering through int compareTo(T other). It returns a negative number if this object should come before other, zero if they are equal for ordering, and a positive number if this should come after. Collections.sort, Arrays.sort, TreeSet and TreeMap use it when no Comparator is supplied.',
      followUps: ['Which JDK classes implement Comparable?', 'What happens if you sort a list of objects that are not Comparable?'],
    },
    {
      q: 'What does "compareTo consistent with equals" mean and why does it matter?',
      a: 'It means x.compareTo(y) == 0 exactly when x.equals(y) is true. Sorted collections decide duplicates with compareTo, hash-based ones with equals/hashCode. If they disagree, behaviour differs: new BigDecimal("1.0") and new BigDecimal("1.00") are two elements in a HashSet but one element in a TreeSet. The Javadoc strongly recommends consistency but does not strictly require it.',
      followUps: ['Give a JDK class whose natural ordering is inconsistent with equals.', 'Which methods should you override together?'],
    },
    {
      q: 'Why is "return a - b" a bad compareTo implementation?',
      a: 'Because int subtraction can overflow. For example Integer.MAX_VALUE - (-1) wraps around to Integer.MIN_VALUE, which is negative, so the larger value is reported as smaller and sorting breaks silently. Integer.compare(a, b) compares without arithmetic, so it is always correct. For doubles use Double.compare.',
      followUps: ['Where else does integer overflow show up in interviews?', 'How does Integer.compare work internally?'],
    },
    {
      q: 'What are the rules (contract) of compareTo?',
      a: '1) Anti-symmetry: sign(x.compareTo(y)) == -sign(y.compareTo(x)). 2) Transitivity: x > y and y > z means x > z. 3) If x.compareTo(y) == 0, x and y compare the same way against every z. 4) Recommended: consistent with equals. compareTo(null) should throw NullPointerException. Breaking the contract can make TimSort throw "Comparison method violates its general contract!".',
      followUps: ['What causes "Comparison method violates its general contract"?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which package contains the Comparable interface?',
      options: ['java.util', 'java.io', 'java.lang', 'java.util.function'], answer: 2,
      explanation: 'Comparable is in java.lang (imported automatically). Comparator is in java.util.',
      whyWrong: ['java.util holds Comparator, not Comparable.', 'java.io is for input/output.', '', 'java.util.function holds Function, Predicate and similar.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method must a class implement to be Comparable?',
      options: ['compareTo(T o)', 'compare(T a, T b)', 'equals(Object o)', 'sort()'], answer: 0,
      explanation: 'Comparable has one abstract method: int compareTo(T o).',
      whyWrong: ['', 'compare(a, b) belongs to Comparator.', 'equals comes from Object and is not part of Comparable.', 'There is no sort() in Comparable.'],
    },
    {
      difficulty: 'BASIC', question: 'x.compareTo(y) returns -5. What does it mean?',
      options: ['x is equal to y', 'x comes before y', 'x comes after y', 'An error occurred'], answer: 1,
      explanation: 'Any negative value means x comes before y. Only the sign matters, not the size.',
      whyWrong: ['Zero would mean equal.', '', 'A positive value would mean after.', 'Negative values are normal results, not errors.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class Pt { int x; Pt(int x) { this.x = x; } }

List<Pt> list = new ArrayList<>();
list.add(new Pt(2));
list.add(new Pt(1));
Collections.sort(list);`,
      options: ['Sorts by x', 'ClassCastException at runtime', 'List stays unchanged', 'Compilation error'], answer: 3,
      explanation: 'Collections.sort(List<T>) requires T extends Comparable<? super T>. Pt does not implement Comparable, so the call does not compile.',
      whyWrong: ['Java does not guess the field to sort by.', 'The generic bound catches it at compile time already.', 'It does not compile, so it never runs.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens? (Pt does not implement Comparable)',
      code: `TreeSet<Object> set = new TreeSet<>();
set.add(new Pt(1));`,
      options: ['Compilation error', 'ClassCastException at runtime', 'The element is added', 'NullPointerException'], answer: 1,
      explanation: 'TreeSet<Object> compiles, but adding casts the element to Comparable to compare it, which fails with ClassCastException.',
      whyWrong: ['TreeSet<Object> has no compile-time Comparable bound.', '', 'Even the first element is compared (with itself) to check its type.', 'No null is involved.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println("Apple".compareTo("apple"));`,
      options: ['-32', '32', '0', '1'], answer: 0,
      explanation: 'String.compareTo returns the difference of the first differing characters: \'A\' (65) - \'a\' (97) = -32.',
      whyWrong: ['', 'The sign is wrong: uppercase comes first.', 'compareTo is case-sensitive; compareToIgnoreCase would give 0.', 'String.compareTo returns the character difference, not just 1.'],
    },
    {
      difficulty: 'ADVANCED', question: 'compareTo is written as "return this.x - other.x;". What does it return for x = Integer.MIN_VALUE and other.x = 1?',
      options: ['A negative number (correct)', 'Zero', 'A positive number (wrong order)', 'It throws ArithmeticException'], answer: 2,
      explanation: 'MIN_VALUE - 1 overflows to 2147483647, a positive number, so the smallest int is reported as larger. Integer.compare would return -1.',
      whyWrong: ['That would be correct, but overflow flips the sign.', 'The values are different.', '', 'int overflow never throws in Java; it wraps around silently.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `List<BigDecimal> v = List.of(new BigDecimal("1.0"), new BigDecimal("1.00"));
Set<BigDecimal> hs = new HashSet<>(v);
Set<BigDecimal> ts = new TreeSet<>(v);
System.out.println(hs.size() + " " + ts.size());`,
      options: ['1 1', '2 2', '1 2', '2 1'], answer: 3,
      explanation: 'BigDecimal.equals compares value and scale, so 1.0 and 1.00 are different in a HashSet. compareTo ignores scale and returns 0, so TreeSet keeps only one. BigDecimal\'s natural ordering is inconsistent with equals.',
      whyWrong: ['HashSet uses equals, which says they differ.', 'TreeSet uses compareTo, which says they are equal.', 'It is the other way round.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which compareTo implementation is correct for a long field "amount"?',
      options: ['return Long.compare(this.amount, other.amount);', 'return (int) (this.amount - other.amount);', 'return this.amount > other.amount ? 1 : -1;', 'return this.amount == other.amount;'], answer: 0,
      explanation: 'Long.compare is safe for all values and returns 0 for equal amounts.',
      whyWrong: ['', 'Subtraction can overflow and the cast to int can cut off the sign.', 'It never returns 0, so equal values break the contract.', 'It returns a boolean, which does not compile.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about the compareTo contract is TRUE?',
      options: ['It must return exactly -1, 0 or 1', 'sign(x.compareTo(y)) must equal -sign(y.compareTo(x))', 'compareTo(null) must return 0', 'It must use hashCode()'], answer: 1,
      explanation: 'Anti-symmetry is part of the contract, along with transitivity. Any negative or positive value is allowed.',
      whyWrong: ['Any negative/positive value is fine; only the sign matters.', '', 'It should throw NullPointerException.', 'hashCode is unrelated to ordering.'],
    },
  ],
  keyDefinitions: [
    { term: 'Comparable<T>', meaning: 'java.lang interface with int compareTo(T o); defines a class\'s natural ordering.' },
    { term: 'Natural ordering', meaning: 'The default sort order of a class, defined by its compareTo method.' },
    { term: 'compareTo result', meaning: 'Negative: this before other. Zero: same position. Positive: this after other.' },
    { term: 'Consistent with equals', meaning: '(x.compareTo(y) == 0) has the same truth value as x.equals(y).' },
    { term: 'Integer.compare', meaning: 'Static helper that compares two ints without overflow; the safe way to write compareTo.' },
  ],
  importantNotes: [
    'Comparable is in java.lang; Comparator is in java.util.',
    'Only the sign of compareTo matters.',
    'Never subtract to compare; use Integer.compare, Long.compare, Double.compare.',
    'Keep compareTo consistent with equals (and override hashCode with equals).',
    'Collections.sort on a non-Comparable type: compile error. TreeSet<Object> with a non-Comparable element: ClassCastException.',
    'Object sorting (TimSort) is stable and O(n log n).',
  ],
  quickRevision: [
    'Comparable = the class sorts itself = one natural order.',
    'compareTo: negative / zero / positive.',
    'Used by Collections.sort, Arrays.sort, TreeSet, TreeMap, stream.sorted().',
    'Contract: anti-symmetric, transitive, ideally consistent with equals.',
    'Need another order? Use a Comparator.',
  ],
}
