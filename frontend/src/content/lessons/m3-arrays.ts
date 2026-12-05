import type { Lesson } from '../types'

export const arrays: Lesson = {
  slug: 'm3-arrays',
  javaVersion: '17+',
  readMinutes: 20,
  kidExplanation:
    'Think of an egg tray. It has a fixed number of slots, say 6, all in one row, and each slot holds exactly one egg. You cannot squeeze a 7th slot into the tray later. If you want to talk about one egg, you say "the egg in slot 3". An array is an egg tray for data: a fixed number of slots, side by side, all holding the same kind of thing, and every slot has a number. The only funny rule is that Java starts counting slots from 0, not 1.',
  simplerExplanation:
    'Imagine a row of lockers in school, numbered 0, 1, 2, 3, 4. Each locker holds one thing, and all lockers are the same size. To get your bag, you just walk straight to locker number 3; you do not have to open lockers 0, 1 and 2 first. That "walk straight to the number" is why arrays are fast. Another example: a train with 5 coaches joined together. The train is built with 5 coaches and stays 5 coaches. If you need 8, you need a new, longer train. In the same way, an array is created with a size and that size never changes.',
  definition:
    'An array is an object that stores a fixed number of values of the same type, one after another, where each value (element) is reached by an integer index starting at 0. Its size is decided when the array is created (with new or an initializer) and can never change afterwards. The number of elements is available through the final field length.',
  why: [
    'To store many values of the same type under one name instead of creating marks1, marks2, marks3 ... as separate variables.',
    'To read or write any element in constant time, O(1), using its index. No searching is needed to reach arr[i].',
    'To process a group of values with a loop (total salary, highest score, average temperature).',
    'Arrays are the foundation of many other structures: ArrayList, HashMap buckets, String (internally a byte[]) and ArrayDeque all use arrays inside.',
    'They are memory-efficient for primitives: an int[] of 1,000 numbers holds the raw ints, while a List<Integer> holds 1,000 separate Integer objects.',
  ],
  realWorld: {
    title: 'Cinema seats in one row',
    text: 'Row F of a cinema has seats F0 to F9: exactly 10 seats, fixed when the hall was built, placed side by side. The usher can send you directly to seat F7 without checking F0 to F6. A seat can be empty (default value) or taken. Asking for seat F10 makes no sense, because it does not exist; in Java that mistake throws ArrayIndexOutOfBoundsException. If the cinema needs more seats, it has to build a new, longer row.',
  },
  internal: [
    'An array in Java is an object. "new int[5]" asks the JVM to allocate one object on the Heap. The variable (marks) lives on the Stack and holds only a reference to that object.',
    'The array object has a small header (with its type, like int[], and its length) followed by the element slots. In HotSpot, the slots are stored one after another in one block of memory (contiguous).',
    'Because every slot has the same size (4 bytes for int, 8 for long/double, a reference size for objects), the JVM finds element i with simple maths: address = start of data + i × slot size. This is why index access is O(1) and why indexes start at 0 (the first element is 0 slots away from the start).',
    'When the array is created, every slot gets a default value: 0 for byte/short/int/long, 0.0 for float/double, \'\\u0000\' for char, false for boolean, and null for any object type (String, Integer, Employee ...).',
    'The size is stored in the header and exposed as the final field length (no brackets, it is not a method). It cannot be changed, so an array can never grow or shrink.',
    'Every access arr[i] is bounds-checked by the JVM. If i < 0 or i >= length, it throws ArrayIndexOutOfBoundsException instead of reading random memory like C would. This check is part of Java\'s safety.',
    'An array of objects (String[] or Employee[]) does not hold the objects themselves; each slot holds a reference (or null) pointing to an object somewhere else on the Heap.',
    'Arrays are created at runtime, so the size can come from a variable (new int[n]). A negative size compiles fine but throws NegativeArraySizeException when that line runs.',
  ],
  syntax: {
    code: `// 1. Declare, then create (all slots get default values)
int[] marks = new int[5];

// 2. Declare and fill in one step (size = number of values)
String[] cities = {"Chennai", "Pune", "Delhi"};

// 3. Read and write by index (0 to length - 1)
marks[0] = 90;
int first = marks[0];
int size = marks.length;          // a field, not a method

// 4. Helper methods from java.util.Arrays
Arrays.toString(marks);           // "[90, 0, 0, 0, 0]"
Arrays.sort(marks);               // sorts in place
Arrays.fill(marks, -1);           // set every slot
Arrays.equals(a, b);              // compare contents`,
    note: 'Type of every element is the same. Index starts at 0. Size is fixed after creation. Use arr.length (array), str.length() (String), list.size() (collection).',
  },
  example: {
    title: 'Default values, length, bounds checking and the Arrays helper',
    code: `import java.util.Arrays;

public class ArrayBasics {
    public static void main(String[] args) {
        int[] marks = new int[5];
        String[] names = new String[3];
        boolean[] flags = new boolean[2];

        System.out.println("Default int: " + Arrays.toString(marks));
        System.out.println("Default String: " + Arrays.toString(names));
        System.out.println("Default boolean: " + Arrays.toString(flags));

        marks[0] = 90;
        marks[4] = 75;
        System.out.println("Length: " + marks.length);
        System.out.println("First: " + marks[0] + ", Last: " + marks[marks.length - 1]);

        Object obj = marks;
        System.out.println("Is an Object? " + (obj instanceof Object));
        System.out.println("Class name: " + marks.getClass().getSimpleName());

        try {
            marks[5] = 100;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Error: " + e.getMessage());
        }

        int[] scores = {42, 7, 19, 88, 3};
        Arrays.sort(scores);
        System.out.println("Sorted: " + Arrays.toString(scores));
        System.out.println("Index of 19: " + Arrays.binarySearch(scores, 19));
    }
}`,
    output: `Default int: [0, 0, 0, 0, 0]
Default String: [null, null, null]
Default boolean: [false, false]
Length: 5
First: 90, Last: 75
Is an Object? true
Class name: int[]
Error: Index 5 out of bounds for length 5
Sorted: [3, 7, 19, 42, 88]
Index of 19: 2`,
    lineByLine: [
      { lines: '1', text: 'Imports java.util.Arrays, a utility class full of static helper methods for arrays (toString, sort, binarySearch, fill, equals, copyOf ...).' },
      { lines: '5', text: 'Creates an int array with 5 slots on the Heap. marks holds the reference. Every slot starts as 0.' },
      { lines: '6', text: 'A String array with 3 slots. Strings are objects, so each slot starts as null (no String yet).' },
      { lines: '7', text: 'A boolean array with 2 slots, both false by default.' },
      { lines: '9-11', text: 'Arrays.toString() turns an array into readable text like [0, 0, 0]. Printing the array directly would show something like [I@1b6d3586 instead.' },
      { lines: '13-14', text: 'Writes values into the first slot (index 0) and the last slot (index 4). Slots 1 to 3 keep their default 0.' },
      { lines: '15', text: 'length is a final field of every array: 5. Notice there are no brackets.' },
      { lines: '16', text: 'The last index is always length - 1. Using marks.length - 1 instead of a hard-coded 4 keeps the code correct if the size changes.' },
      { lines: '18-19', text: 'An array can be assigned to an Object variable, because every array is an object whose class extends java.lang.Object.' },
      { lines: '20', text: 'The runtime class of an int array is literally named int[].' },
      { lines: '22-26', text: 'Index 5 does not exist in a 5-slot array (valid: 0 to 4). The JVM checks the bounds and throws ArrayIndexOutOfBoundsException, which we catch and print.' },
      { lines: '28', text: 'Array initializer: Java counts the values and creates a 5-slot array filled with them.' },
      { lines: '29', text: 'Arrays.sort() sorts the array in place (ascending). For primitives it uses a fast Dual-Pivot Quicksort.' },
      { lines: '30-31', text: 'Prints the sorted array. binarySearch() finds 19 at index 2. It only works correctly on a sorted array.' },
    ],
  },
  execution: [
    'JVM loads ArrayBasics and calls main().',
    'new int[5]: the JVM allocates one int[] object on the Heap with length 5 and fills all slots with 0. The reference is stored in marks on the Stack.',
    'new String[3] and new boolean[2] create two more array objects, filled with null and false.',
    'The three Arrays.toString() calls print the default values.',
    'marks[0] = 90 and marks[4] = 75: the JVM checks 0 and 4 are inside 0..4, then writes the values. marks is now [90, 0, 0, 0, 75].',
    'marks.length reads the length from the array header: 5. marks[marks.length - 1] reads marks[4] = 75.',
    'obj instanceof Object is true; getClass().getSimpleName() gives "int[]".',
    'marks[5] = 100: the bounds check fails (5 is not < 5), so ArrayIndexOutOfBoundsException is thrown before anything is written. The catch block prints its message.',
    '{42, 7, 19, 88, 3} creates a new 5-element array. Arrays.sort rearranges it to [3, 7, 19, 42, 88]. binarySearch halves the range until it finds 19 at index 2.',
  ],
  diagram: {
    title: 'int[] marks = new int[5] in memory',
    ascii: `   STACK (main)                     HEAP
  ┌───────────────┐      ┌───────────────────────────────────────────┐
  │ marks ────────┼─────▶│ header: type=int[]  length=5              │
  └───────────────┘      ├────────┬────────┬────────┬────────┬───────┤
                         │   90   │    0   │    0   │    0   │   75  │
                         └────────┴────────┴────────┴────────┴───────┘
                  index:     [0]      [1]      [2]      [3]      [4]
                  offset:    +0       +4       +8       +12      +16  bytes

  address of marks[i] = start of data + i × 4      →  O(1) access
  marks[5] or marks[-1]  →  ArrayIndexOutOfBoundsException

  String[] names = new String[3]   (slots hold REFERENCES, not Strings)
  ┌──────┬──────┬──────┐
  │ null │ null │ null │      names[0] = "Asha";  →  slot 0 ──▶ "Asha"
  └──────┴──────┴──────┘`,
  },
  mistakes: [
    { mistake: 'Looping with i <= arr.length, which reads one slot past the end.', fix: 'Valid indexes are 0 to length - 1. Use i < arr.length.' },
    { mistake: 'Writing arr.length() or arr.size().', fix: 'Arrays have a field: arr.length. String has a method: str.length(). Collections have list.size().' },
    { mistake: 'Printing an array with System.out.println(arr) and getting [I@6d06d69c.', fix: 'Arrays do not override toString(). Use Arrays.toString(arr) (or Arrays.deepToString for nested arrays).' },
    { mistake: 'Comparing arrays with == or arr1.equals(arr2) and expecting a content comparison.', fix: 'Both compare references. Use Arrays.equals(a, b) to compare contents.' },
    { mistake: 'Expecting an array to grow when more data arrives.', fix: 'The size is fixed. Create a bigger array (Arrays.copyOf) or use ArrayList, which does this resizing for you.' },
    { mistake: 'Calling a method on an element of a new String[] or Employee[] (names[0].length()).', fix: 'Object array slots start as null, so this throws NullPointerException. Assign an object to the slot first.' },
  ],
  realTimeUsage: [
    'byte[] is the standard way to hold raw binary data: file uploads in Spring Boot (MultipartFile.getBytes()), images, PDFs, encryption keys, and request/response bodies.',
    'Varargs parameters are arrays: String.format(String, Object... args) and SLF4J log.info("{} {} {}", a, b, c) receive an Object[] behind the scenes.',
    'String.split(",") returns a String[]; this is how CSV lines and comma-separated config values are commonly parsed.',
    'main(String[] args) receives command-line arguments as an array, and Spring Boot passes them on via SpringApplication.run(App.class, args).',
    'Batch processing: JdbcTemplate.batchUpdate(...) returns an int[] with the number of rows affected by each statement in the batch.',
    'Performance-sensitive code (buffers in I/O streams, char[] in parsers) uses arrays directly, and ArrayList itself is built on an Object[] that it replaces with a bigger one when full.',
  ],
  interview: [
    {
      q: 'What is an array in Java and what are its main characteristics?',
      a: 'An array is an object that holds a fixed number of elements of one type, accessed by a zero-based index. Its size is fixed at creation, elements get default values, the size is available via the length field, access by index is O(1), and every access is bounds-checked, throwing ArrayIndexOutOfBoundsException for an invalid index. It can hold primitives or references.',
      followUps: ['Why does indexing start at 0?', 'Where are arrays stored, Stack or Heap?', 'Can an array hold elements of different types?'],
    },
    {
      q: 'What is the difference between an array and an ArrayList?',
      a: 'An array has a fixed size, can hold primitives directly (int[]), uses the length field and [] syntax, and is part of the language. An ArrayList is a class from the Collections Framework that resizes automatically, holds only objects (int values are autoboxed to Integer), uses size(), get() and add(), and offers many helper methods. Internally ArrayList is backed by an Object[] that it replaces with a larger copy (about 1.5 times bigger) when it runs out of space.',
      followUps: ['When would you prefer a plain array?', 'How do you convert an array to a List and back?', 'Why is Arrays.asList(...) fixed-size?'],
    },
    {
      q: 'Are arrays objects in Java? How can you prove it?',
      a: 'Yes. They are created with new on the Heap, can be assigned to an Object variable, have a runtime class (int[].class, getClass().getName() returns "[I"), inherit methods from Object such as getClass() and hashCode(), and have a final field length. They do not override equals() or toString(), which is why the java.util.Arrays helpers exist.',
      followUps: ['What does printing an int[] directly show, and why?', 'Do arrays implement any interfaces? (Yes: Cloneable and Serializable.)'],
    },
    {
      q: 'What happens when you access an index outside the array?',
      a: 'The JVM checks every index at runtime. If the index is negative or greater than or equal to length, it throws ArrayIndexOutOfBoundsException (an unchecked RuntimeException), with a message like "Index 5 out of bounds for length 5". Java never silently reads or writes outside the array, unlike C or C++.',
      followUps: ['Is it a checked or unchecked exception?', 'What happens with new int[-1]?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the index of the first element of a Java array?',
      options: ['1', '0', '-1', 'It depends on the array size'], answer: 1,
      explanation: 'Java arrays are zero-indexed: the first element is arr[0] and the last is arr[arr.length - 1].',
      whyWrong: ['Index 1 is the second element.', '', 'Negative indexes are invalid and throw ArrayIndexOutOfBoundsException.', 'The first index is always 0, whatever the size.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int[] a = new int[3];
System.out.println(a[1]);`,
      options: ['null', 'A random garbage value', '0', 'Compilation error'], answer: 2,
      explanation: 'Array slots always get default values. For int the default is 0.',
      whyWrong: ['null is the default only for object arrays, not int[].', 'Java never exposes garbage memory; every slot is initialised.', '', 'The code is valid.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you get the number of elements in an array named arr?',
      options: ['arr.length', 'arr.length()', 'arr.size()', 'arr.count'], answer: 0,
      explanation: 'length is a final field of every array, so it is written without brackets.',
      whyWrong: ['', 'length() is a String method, not an array field.', 'size() belongs to collections such as ArrayList.', 'There is no count member on arrays.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this runs?',
      code: `int[] a = {1, 2, 3};
System.out.println(a[3]);`,
      options: ['Prints 3', 'Prints 0', 'Compilation error', 'ArrayIndexOutOfBoundsException at runtime'], answer: 3,
      explanation: 'Valid indexes are 0, 1, 2. The compiler does not check index values, but the JVM does at runtime and throws.',
      whyWrong: ['3 is the value at index 2, not index 3.', 'Java does not return a default for a missing slot.', 'Index values are not checked by the compiler.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this runs?',
      code: `String[] s = new String[2];
System.out.println(s[0].length());`,
      options: ['NullPointerException at runtime', 'Prints 0', 'Prints null', 'Compilation error'], answer: 0,
      explanation: 'A new String[] contains null references. Calling length() on null throws NullPointerException.',
      whyWrong: ['', 'The slot holds null, not an empty string "".', 'println would print null for s[0], but here a method is called on null first.', 'It compiles; the failure happens at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about the size of an array is true?',
      options: ['It grows automatically when you assign past the end', 'It is fixed once the array is created; to "grow", you create a new array and copy', 'It can be reduced with arr.remove(index)', 'It must always be a compile-time constant'], answer: 1,
      explanation: 'The length is stored in the array object and cannot change. Arrays.copyOf or ArrayList is used when more space is needed.',
      whyWrong: ['Assigning past the end throws ArrayIndexOutOfBoundsException.', '', 'Arrays have no remove() method.', 'The size can come from a variable at runtime, e.g. new int[n].'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[] a = {1, 2, 3};
int[] b = {1, 2, 3};
System.out.println((a == b) + " " + a.equals(b) + " " + Arrays.equals(a, b));`,
      options: ['true true true', 'false true true', 'true false true', 'false false true'], answer: 3,
      explanation: 'a and b are two different objects, so == is false. Arrays inherit equals() from Object, which also compares references, so false. Arrays.equals compares element by element: true.',
      whyWrong: ['Two separate array objects are never == to each other.', 'Arrays do not override equals(); it behaves like ==.', '== compares references, and these are different objects.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens with this code?',
      code: `int[] a = new int[-1];
System.out.println(a.length);`,
      options: ['Compilation error', 'Creates an empty array and prints 0', 'NegativeArraySizeException at runtime', 'ArrayIndexOutOfBoundsException at runtime'], answer: 2,
      explanation: 'The compiler accepts any int expression as a size. When the line runs, the JVM rejects a negative size with NegativeArraySizeException.',
      whyWrong: ['javac does not reject negative size expressions.', 'An empty array is new int[0]; -1 is not allowed.', '', 'No index is being accessed; the failure is during creation.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the most accurate comparison of an array and an ArrayList?',
      options: ['Array: fixed size, can hold primitives or objects; ArrayList: resizable, holds only objects (ints are autoboxed to Integer)', 'ArrayList can store int values without boxing, arrays cannot', 'Index access is O(1) in ArrayList but O(n) in arrays', 'ArrayList does not use an array internally'], answer: 0,
      explanation: 'That is the key difference interviewers look for. ArrayList is backed by an Object[] that it grows by copying into a larger array.',
      whyWrong: ['', 'It is the opposite: ArrayList<Integer> boxes each value; int[] stores raw ints.', 'Both have O(1) index access.', 'ArrayList is backed by an Object[] (elementData).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is reading arr[i] an O(1) operation?',
      options: ['The JVM caches every element in a HashMap', 'All slots have the same size and sit one after another, so the address is computed directly: start + i × slotSize', 'Arrays are always kept sorted', 'The JVM scans from index 0 very quickly'], answer: 1,
      explanation: 'Fixed-size, same-type slots in a contiguous block allow direct address calculation, with no search needed.',
      whyWrong: ['No hashing is involved in array access.', '', 'Arrays are not sorted unless you sort them.', 'Scanning would be O(n), not O(1).'],
    },
  ],
  keyDefinitions: [
    { term: 'Array', meaning: 'Fixed-size object holding elements of one type, accessed by a zero-based index.' },
    { term: 'Element', meaning: 'One value stored in an array slot.' },
    { term: 'Index', meaning: 'Position of an element, from 0 to length - 1.' },
    { term: 'length', meaning: 'Final field of every array giving its number of elements.' },
    { term: 'Default value', meaning: 'Value each slot gets on creation: 0, 0.0, \'\\u0000\', false or null.' },
    { term: 'ArrayIndexOutOfBoundsException', meaning: 'Unchecked exception thrown when an index is < 0 or >= length.' },
    { term: 'java.util.Arrays', meaning: 'Utility class with static helpers: toString, sort, binarySearch, fill, equals, copyOf, asList, stream.' },
  ],
  importantNotes: [
    'Arrays are objects, stored on the Heap; the variable holds a reference.',
    'Size is fixed at creation and can be 0, but never negative.',
    'Indexes run from 0 to length - 1; anything else throws ArrayIndexOutOfBoundsException.',
    'Slots always start with default values. Object arrays start full of null.',
    'Arrays do not override toString() or equals(): use Arrays.toString() and Arrays.equals().',
    'Arrays.binarySearch() needs a sorted array; on an unsorted one the result is undefined.',
  ],
  quickRevision: [
    'Array = fixed size + same type + index from 0 + contiguous slots (in HotSpot) + O(1) access.',
    'arr.length (field) vs str.length() (method) vs list.size() (method).',
    'Defaults: numbers 0, boolean false, char \'\\u0000\', objects null.',
    'Need to grow? Arrays.copyOf to a bigger array, or use ArrayList.',
    'Arrays class: toString, sort, binarySearch, fill, equals, copyOf, asList, stream.',
  ],
}
