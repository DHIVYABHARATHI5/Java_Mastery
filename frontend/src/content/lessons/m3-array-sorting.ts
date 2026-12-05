import type { Lesson } from '../types'

export const arraySorting: Lesson = {
  slug: 'm3-array-sorting',
  javaVersion: 'Java 17+',
  readMinutes: 25,
  kidExplanation:
    'Imagine your class lining up for a photo, shortest to tallest. The teacher can do it in different ways. She can walk down the line and swap any two neighbours who are in the wrong order, again and again, until nobody needs swapping (bubble sort). She can find the shortest child and send them to the front, then the next shortest, and so on (selection sort). Or she can take one child at a time and slide them into the right place in the part of the line that is already sorted, like putting a card into your hand of cards (insertion sort). Sorting in Java is the same job: putting numbers or objects into order.',
  simplerExplanation:
    'Sorting just means "put things in order". Think of arranging story books on a shelf from book 1 to book 10. You look, compare two books, and move them so the smaller number comes first. Do that enough times and the shelf is in order. Another example: sorting playing cards in your hand. You pick up one card at a time and push it in between the cards where it belongs. That is exactly insertion sort. In real Java programs you rarely write these loops yourself: you call Arrays.sort(array) and Java does the sorting for you with a much faster method.',
  definition:
    'Sorting is rearranging the elements of an array into a defined order (ascending by default). Simple algorithms such as bubble, selection and insertion sort take O(n²) time. Java\'s built-in Arrays.sort() uses a tuned Dual-Pivot Quicksort for primitive arrays and TimSort (a stable merge/insertion hybrid) for object arrays, both O(n log n). Objects are ordered by their natural order (Comparable) or by a Comparator you pass in.',
  why: [
    'Sorted data is much faster to search: binary search needs a sorted array and finds an item in O(log n) instead of O(n).',
    'Reports and screens need ordered data: employees by salary, orders by date, products by price.',
    'Many problems become easy after sorting: finding duplicates, the median, closest pairs, merging intervals.',
    'Interviewers use bubble/selection/insertion sort to test whether you can write and dry-run nested loops, and ask about Arrays.sort internals to test real-world Java knowledge.',
    'Knowing stability matters when sorting by one field after another (for example by department, then by salary).',
  ],
  realWorld: {
    title: 'An online shop\'s "Sort by: Price low to high" button',
    text: 'When you click "Price: Low to High" on a shopping site, the server takes the list of products and sorts them with a comparator on price. If two products have the same price, a stable sort keeps them in the order they were in before (for example, by relevance). In Java this is one line: products.sort(Comparator.comparing(Product::price)), which uses TimSort under the hood.',
  },
  internal: [
    'Bubble sort: compare neighbours a[j] and a[j+1] and swap if they are in the wrong order. After pass 1 the largest element has "bubbled" to the end; after pass i, the last i elements are final. If a pass makes no swap, the array is already sorted and we can stop early.',
    'Selection sort: for each position i, scan the unsorted part to find the index of the minimum, then swap it into position i. It always does about n²/2 comparisons but at most n-1 swaps. It is not stable.',
    'Insertion sort: treat a[0..i-1] as a sorted hand of cards. Take key = a[i], shift bigger elements one step right, and drop key into the gap. It is O(n) on already-sorted data, stable, and very fast for small arrays, which is why the JDK uses it for small sub-arrays inside its big sorts.',
    'Arrays.sort(int[]/long[]/double[] ...): uses DualPivotQuicksort. Since JDK 14 it is a hybrid: insertion sort for tiny ranges, merging of already-sorted runs, dual-pivot partitioning, and a heap sort fallback if recursion gets too deep, so the worst case is O(n log n). byte, short and char arrays can use counting sort. It is not stable, but for primitives stability does not matter because equal values are indistinguishable.',
    'Arrays.sort(Object[]) and Arrays.sort(T[], Comparator): use TimSort (ComparableTimSort when no comparator). TimSort finds naturally ordered "runs", extends short runs with binary insertion sort and merges them. It is stable, O(n log n) worst case and O(n) on already-sorted input. List.sort() and Collections.sort() also end up in TimSort.',
    'Arrays.sort(a, fromIndex, toIndex) sorts only the half-open range [fromIndex, toIndex): fromIndex is included, toIndex is excluded. Elements outside the range are untouched.',
    'Arrays.parallelSort() splits big arrays across the ForkJoin common pool. It only goes parallel above a size threshold of a few thousand elements; below that it behaves like Arrays.sort.',
  ],
  syntax: {
    code: `import java.util.Arrays;
import java.util.Comparator;

int[] nums = {5, 3, 9};
Arrays.sort(nums);                         // ascending, primitives
Arrays.sort(nums, 0, 2);                   // only indices 0..1 (toIndex excluded)

String[] names = {"Ravi", "Asha"};
Arrays.sort(names);                        // natural order (Comparable)
Arrays.sort(names, Comparator.reverseOrder());

Employee[] emps = ...;
Arrays.sort(emps, Comparator.comparingInt(Employee::salary)
                            .thenComparing(Employee::name));`,
    note: 'Primitive arrays cannot take a Comparator. To sort an int[] in descending order, sort ascending and reverse, or use an Integer[] with Comparator.reverseOrder().',
  },
  example: {
    title: 'Bubble, selection, insertion sort and Arrays.sort with Comparators',
    code: `import java.util.Arrays;
import java.util.Comparator;

public class SortingDemo {
    record Employee(String name, int salary) { }

    static void bubbleSort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < a.length - 1 - i; j++) {
                if (a[j] > a[j + 1]) {
                    int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }

    static void selectionSort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < a.length; j++) {
                if (a[j] < a[min]) min = j;
            }
            int t = a[i]; a[i] = a[min]; a[min] = t;
        }
    }

    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
        }
    }

    public static void main(String[] args) {
        int[] data = {5, 1, 4, 2, 8};

        int[] b = data.clone(); bubbleSort(b);
        int[] s = data.clone(); selectionSort(s);
        int[] in = data.clone(); insertionSort(in);
        System.out.println("Bubble:    " + Arrays.toString(b));
        System.out.println("Selection: " + Arrays.toString(s));
        System.out.println("Insertion: " + Arrays.toString(in));

        int[] range = {9, 7, 5, 3, 1};
        Arrays.sort(range, 1, 4);
        System.out.println("Range 1-4: " + Arrays.toString(range));

        Employee[] team = {
            new Employee("Ravi", 50000),
            new Employee("Asha", 70000),
            new Employee("Kiran", 50000)
        };
        Arrays.sort(team, Comparator.comparingInt(Employee::salary));
        System.out.println("By salary: " + Arrays.toString(team));

        Arrays.sort(team, Comparator.comparingInt(Employee::salary).reversed()
                .thenComparing(Employee::name));
        System.out.println("Sal desc, name: " + Arrays.toString(team));
    }
}`,
    output: `Bubble:    [1, 2, 4, 5, 8]
Selection: [1, 2, 4, 5, 8]
Insertion: [1, 2, 4, 5, 8]
Range 1-4: [9, 3, 5, 7, 1]
By salary: [Employee[name=Ravi, salary=50000], Employee[name=Kiran, salary=50000], Employee[name=Asha, salary=70000]]
Sal desc, name: [Employee[name=Asha, salary=70000], Employee[name=Kiran, salary=50000], Employee[name=Ravi, salary=50000]]`,
    lineByLine: [
      { lines: '1-2', text: 'Imports Arrays (sort, toString) and Comparator (to describe a custom order).' },
      { lines: '5', text: 'A record (Java 16+) with name and salary. Records get a constructor, accessors (name(), salary()) and a readable toString() for free.' },
      { lines: '7-8', text: 'Bubble sort. The outer loop runs n-1 passes; after pass i, the last i elements are already in their final place.' },
      { lines: '9', text: 'swapped tracks whether this pass changed anything.' },
      { lines: '10', text: 'Inner loop stops at a.length - 1 - i, because the tail is already sorted. j + 1 must stay inside the array.' },
      { lines: '11-14', text: 'If two neighbours are in the wrong order, swap them using a temporary variable t, and remember that a swap happened.' },
      { lines: '16', text: 'Early exit: a pass with no swaps means the array is sorted. This gives bubble sort its O(n) best case.' },
      { lines: '20-22', text: 'Selection sort. For each position i, assume the minimum of the unsorted part is at i.' },
      { lines: '23-25', text: 'Scan the rest of the array and remember the index of the smallest value.' },
      { lines: '26', text: 'One swap per pass puts the minimum into position i. Selection sort does at most n-1 swaps in total.' },
      { lines: '30-32', text: 'Insertion sort. a[0..i-1] is already sorted. key is the card we are inserting; j starts just left of it.' },
      { lines: '34-37', text: 'While the element on the left is bigger than key, shift it one step right to make room.' },
      { lines: '38', text: 'Drop key into the gap. Equal elements are never shifted past each other (a[j] > key, not >=), so insertion sort is stable.' },
      { lines: '43', text: 'The input array used for all three hand-written sorts.' },
      { lines: '45-47', text: 'clone() gives each algorithm its own copy, so sorting one copy does not affect the others.' },
      { lines: '48-50', text: 'Arrays.toString prints an array as [a, b, c]. Printing the array directly would show something like [I@1b6d3586.' },
      { lines: '52-54', text: 'Arrays.sort(range, 1, 4) sorts only indices 1, 2 and 3 (7, 5, 3 → 3, 5, 7). Index 4 is excluded, and index 0 is untouched.' },
      { lines: '56-60', text: 'An object array. Ravi and Kiran have the same salary; Ravi comes first in the original order.' },
      { lines: '61-62', text: 'Sorting objects uses TimSort, which is stable: Ravi stays ahead of Kiran because they are equal by salary.' },
      { lines: '64-66', text: 'Chained comparator: salary descending, then name ascending as a tie-breaker, so Kiran now comes before Ravi.' },
    ],
  },
  execution: [
    'main() starts. data = [5, 1, 4, 2, 8].',
    'Bubble sort on a copy. Pass 1: (5,1) swap → [1,5,4,2,8]; (5,4) swap → [1,4,5,2,8]; (5,2) swap → [1,4,2,5,8]; (5,8) ok. 8 is now final.',
    'Pass 2: (1,4) ok; (4,2) swap → [1,2,4,5,8]; (4,5) ok. Pass 3: no swaps, so swapped is false and the loop breaks early.',
    'Selection sort on a fresh copy: i=0 finds min 1 at index 1 → swap → [1,5,4,2,8]; i=1 finds 2 → [1,2,4,5,8]; i=2 and i=3 swap elements with themselves.',
    'Insertion sort on a fresh copy: key=1 shifts 5 → [1,5,4,2,8]; key=4 shifts 5 → [1,4,5,2,8]; key=2 shifts 5 and 4 → [1,2,4,5,8]; key=8 stays.',
    'All three print [1, 2, 4, 5, 8].',
    'Arrays.sort(range, 1, 4) sorts only [7, 5, 3] inside [9, 7, 5, 3, 1], giving [9, 3, 5, 7, 1].',
    'Arrays.sort(team, comparingInt(salary)) runs TimSort. Ravi(50000) and Kiran(50000) compare equal, so their original order is kept: Ravi, Kiran, Asha.',
    'The second sort compares salary in reverse first (Asha 70000 wins), then breaks the Ravi/Kiran tie by name: Asha, Kiran, Ravi.',
  ],
  diagram: {
    title: 'Bubble sort dry run on [5, 1, 4, 2, 8]',
    ascii: `Pass 1   compare neighbours, swap if left > right
  [5  1] 4  2  8   swap  -> 1 5 4 2 8
   1 [5  4] 2  8   swap  -> 1 4 5 2 8
   1  4 [5  2] 8   swap  -> 1 4 2 5 8
   1  4  2 [5  8]  ok    -> 1 4 2 5 | 8     8 is final
Pass 2
  [1  4] 2  5 | 8  ok
   1 [4  2] 5 | 8  swap  -> 1 2 4 5 | 8
   1  2 [4  5]| 8  ok    -> 1 2 4 | 5 8     5 is final
Pass 3
  [1  2] 4 | 5 8   ok
   1 [2  4]| 5 8   ok    -> no swaps -> STOP early

Insertion sort: slide each key into the sorted left part
  [5] 1 4 2 8    key=1 -> [1 5] 4 2 8
  [1 5] 4 2 8    key=4 -> [1 4 5] 2 8
  [1 4 5] 2 8    key=2 -> [1 2 4 5] 8
  [1 2 4 5] 8    key=8 -> [1 2 4 5 8]

  Algorithm        Best        Average     Worst       Space     Stable
  Bubble (flag)    O(n)        O(n²)       O(n²)       O(1)      Yes
  Selection        O(n²)       O(n²)       O(n²)       O(1)      No
  Insertion        O(n)        O(n²)       O(n²)       O(1)      Yes
  Arrays.sort(int[])  DualPivotQuicksort    O(n log n)  O(log n)* No
  Arrays.sort(T[])    TimSort    O(n)..O(n log n)       O(n)      Yes
  * extra memory can be larger when it merges pre-sorted runs`,
  },
  mistakes: [
    { mistake: 'Writing the bubble sort inner loop as j < a.length and then reading a[j + 1].', fix: 'That throws ArrayIndexOutOfBoundsException on the last index. Use j < a.length - 1 - i.' },
    { mistake: 'Thinking Arrays.sort(a, 1, 4) sorts indices 1 to 4.', fix: 'toIndex is exclusive: it sorts indices 1, 2 and 3. This matches substring(), subList() and other JDK ranges.' },
    { mistake: 'Trying Arrays.sort(intArray, Collections.reverseOrder()).', fix: 'Comparators work only on object arrays. Use Integer[] with Comparator.reverseOrder(), or sort the int[] ascending and reverse it.' },
    { mistake: 'Writing a comparator as (a, b) -> a - b.', fix: 'Subtraction can overflow for large or negative values and give the wrong order. Use Integer.compare(a, b) or Comparator.comparingInt(...).' },
    { mistake: 'Expecting Arrays.sort to return a new sorted array.', fix: 'It returns void and sorts the array in place. Clone the array first if you still need the original order.' },
    { mistake: 'Sorting String[] and being surprised that "Zebra" comes before "apple".', fix: 'Natural String order compares UTF-16 char values, so uppercase letters come before lowercase. Use String.CASE_INSENSITIVE_ORDER if you want case-insensitive order.' },
  ],
  realTimeUsage: [
    'Spring Data repositories accept a Sort object (Sort.by("salary").descending()), which is translated into an SQL ORDER BY, so large sorting usually happens in the database, not in Java.',
    'In-memory sorting of DTO lists before returning them from a REST endpoint uses list.sort(Comparator.comparing(...)) or stream().sorted(...), both backed by TimSort.',
    'Chained comparators (comparing(...).thenComparing(...)) are the standard way to implement multi-column sorting for reports and admin tables.',
    'Hand-written bubble, selection and insertion sorts are almost never used in production code. They appear in interviews and teaching. Insertion sort does live inside the JDK, used on small ranges by both DualPivotQuicksort and TimSort.',
    'Arrays.parallelSort is used for very large primitive arrays (millions of elements) in data-processing jobs, where using all CPU cores pays off.',
  ],
  interview: [
    {
      q: 'Explain bubble, selection and insertion sort and compare them.',
      a: 'Bubble sort repeatedly swaps adjacent out-of-order elements; with a "swapped" flag its best case is O(n), otherwise O(n²); stable. Selection sort selects the minimum of the unsorted part and swaps it into place; always O(n²) comparisons but only O(n) swaps; not stable. Insertion sort inserts each element into the sorted left part by shifting; O(n) best case, O(n²) worst; stable and the best of the three for small or nearly sorted data. All three sort in place with O(1) extra space.',
      followUps: ['Which one would you choose for an almost-sorted array and why?', 'Why is selection sort not stable? Give an example.', 'How many swaps does selection sort do in the worst case?'],
    },
    {
      q: 'Which algorithm does Arrays.sort() use internally?',
      a: 'It depends on the array type. For primitive arrays (int[], long[], double[] and others) it uses Dual-Pivot Quicksort (Yaroslavskiy, Bentley, Bloch). The modern version (JDK 14+) is a hybrid with insertion sort for small parts, run merging for nearly sorted input and a heap sort fallback, so the worst case is O(n log n). For object arrays it uses TimSort, a stable hybrid of merge sort and binary insertion sort, which is O(n log n) worst case and O(n) on already-sorted data. Collections.sort and List.sort use TimSort as well.',
      followUps: ['Why not use quicksort for objects too?', 'What is the space complexity of TimSort?', 'What does Arrays.parallelSort do differently?'],
    },
    {
      q: 'What is a stable sort and why does it matter?',
      a: 'A stable sort keeps equal elements in their original relative order. It matters when you sort objects by one key after another: sort employees by name, then stable-sort by department, and each department stays in name order. For primitives stability is invisible (two 5s look the same), which is why Java can use an unstable quicksort for them. For objects Java guarantees stability by using TimSort.',
      followUps: ['Is quicksort stable? Is merge sort?', 'How would you sort by department, then by salary, in one call?'],
    },
    {
      q: 'How do you sort a list of objects by multiple fields in Java?',
      a: 'Pass a chained Comparator: list.sort(Comparator.comparing(Employee::department).thenComparing(Employee::salary, Comparator.reverseOrder())). The alternative is to implement Comparable for a single natural order. Avoid subtraction-based comparators (a.salary - b.salary) because of integer overflow; use Integer.compare or comparingInt.',
      followUps: ['Comparable vs Comparator: what is the difference?', 'How do you handle null fields while sorting? (Comparator.nullsFirst/nullsLast)', 'Why does a broken comparator sometimes throw "Comparison method violates its general contract!"?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which sorting algorithm repeatedly compares adjacent elements and swaps them if they are in the wrong order?',
      options: ['Bubble sort', 'Selection sort', 'Binary sort', 'Merge sort'], answer: 0,
      explanation: 'Bubble sort works only with neighbouring pairs; the largest value "bubbles" to the end in each pass.',
      whyWrong: ['', 'Selection sort finds the minimum and swaps it into place; it does not keep swapping neighbours.', 'There is no standard algorithm called binary sort in Java (binary search is a searching algorithm).', 'Merge sort splits the array and merges halves.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int[] a = {3, 1, 2};
Arrays.sort(a);
System.out.println(Arrays.toString(a));`,
      options: ['[3, 1, 2]', '[3, 2, 1]', '[1, 2, 3]', 'Compilation error: sort returns void'], answer: 2,
      explanation: 'Arrays.sort sorts the array in place in ascending order; Arrays.toString prints it as [1, 2, 3].',
      whyWrong: ['Arrays.sort changes the array itself, so the original order is gone.', 'The default order is ascending, not descending.', '', 'The code never uses the return value, so void is fine.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the best-case time complexity of insertion sort (input already sorted)?',
      options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'], answer: 1,
      explanation: 'On sorted input the inner while loop never shifts anything, so each element costs one comparison: O(n).',
      whyWrong: ['Every element must still be looked at least once.', '', 'Insertion sort does not split the array; its best case is linear.', 'O(n²) is the average and worst case, not the best case.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which algorithm does Arrays.sort(int[]) use in modern JDKs?',
      options: ['TimSort', 'Bubble sort', 'Plain merge sort', 'Dual-Pivot Quicksort'], answer: 3,
      explanation: 'Primitive arrays are sorted by DualPivotQuicksort (with insertion sort, run merging and a heap sort fallback inside).',
      whyWrong: ['TimSort is used for object arrays and Lists.', 'Bubble sort is far too slow for a library.', 'Plain merge sort was the old Object[] algorithm (legacy merge sort), never the int[] one.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] b = {50, 40, 30, 20, 10};
Arrays.sort(b, 0, 3);
System.out.println(Arrays.toString(b));`,
      options: ['[10, 20, 30, 40, 50]', '[30, 40, 50, 20, 10]', '[20, 30, 40, 50, 10]', '[40, 50, 30, 20, 10]'], answer: 1,
      explanation: 'The range is [0, 3): only indices 0, 1, 2 (50, 40, 30) are sorted to 30, 40, 50. Indices 3 and 4 are untouched.',
      whyWrong: ['That would be sorting the whole array.', '', 'That treats toIndex 3 as inclusive and sorts four elements.', 'That sorts only two elements.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is a stable sort?',
      options: ['Selection sort', 'Arrays.sort(int[]) (Dual-Pivot Quicksort)', 'Heap sort', 'Arrays.sort(Object[]) (TimSort)'], answer: 3,
      explanation: 'TimSort is stable, which is why Java uses it for objects, where the original order of equal elements can be seen.',
      whyWrong: ['Selection sort\'s long-distance swap can jump an element over an equal one.', 'Quicksort partitioning is not stable (and for primitives it does not matter).', 'Heap sort is not stable.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String[] w = {"b", "C", "a"};
Arrays.sort(w);
System.out.println(Arrays.toString(w));`,
      options: ['[a, b, C]', '[C, a, b]', '[a, C, b]', '[b, C, a]'], answer: 1,
      explanation: 'String natural order compares char codes. \'C\' is 67, \'a\' is 97, \'b\' is 98, so uppercase C comes first.',
      whyWrong: ['That is case-insensitive order (String.CASE_INSENSITIVE_ORDER).', '', 'That order matches no comparison rule.', 'The array is sorted in place, so the original order is not kept.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Integer[] o = {Integer.MIN_VALUE, 1};
Arrays.sort(o, (x, y) -> x - y);
System.out.println(Arrays.toString(o));`,
      options: ['[-2147483648, 1]', 'ArithmeticException', '[1, -2147483648]', 'Compilation error'], answer: 2,
      explanation: '1 - Integer.MIN_VALUE overflows to a negative number, so the comparator claims 1 < MIN_VALUE. The result is wrong: [1, -2147483648]. Use Integer.compare(x, y).',
      whyWrong: ['That would be the correct order, but the overflowing comparator produces the opposite.', 'Integer overflow in Java wraps around silently; it never throws.', '', 'The lambda is a valid Comparator<Integer>.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Java use Dual-Pivot Quicksort for primitives but TimSort for objects?',
      options: ['Quicksort cannot sort objects', 'Objects need a stable sort because equal objects can be told apart; primitives do not, and quicksort is fast and needs little extra memory', 'TimSort only works on Strings', 'Primitives are always nearly sorted'], answer: 1,
      explanation: 'Stability is visible only for objects. For primitives Java picks the fastest in-place algorithm; for objects it guarantees stability with TimSort.',
      whyWrong: ['Quicksort can sort anything comparable; the choice is about stability.', '', 'TimSort sorts any Comparable or Comparator-ordered objects.', 'No such assumption is made; DualPivotQuicksort just detects sorted runs when they exist.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer gives you an array that is already almost sorted (only a few elements out of place). Which simple algorithm performs best?',
      options: ['Insertion sort', 'Selection sort', 'Bubble sort without the swapped flag', 'All three take exactly the same time'], answer: 0,
      explanation: 'Insertion sort runs in O(n + d), where d is the number of inversions, so it is close to O(n) on nearly sorted data.',
      whyWrong: ['', 'Selection sort always scans the whole unsorted part: O(n²) regardless of input.', 'Without the early-exit flag bubble sort always does every pass.', 'Their behaviour on nearly sorted input is very different.'],
    },
  ],
  keyDefinitions: [
    { term: 'In-place sort', meaning: 'Sorts using only O(1) (or small) extra memory by rearranging the same array.' },
    { term: 'Stable sort', meaning: 'Keeps equal elements in their original relative order.' },
    { term: 'Pass', meaning: 'One full sweep of the outer loop over the unsorted part of the array.' },
    { term: 'Dual-Pivot Quicksort', meaning: 'Quicksort variant that partitions around two pivots into three parts; used by Arrays.sort for primitive arrays.' },
    { term: 'TimSort', meaning: 'Stable hybrid of merge sort and binary insertion sort that exploits existing sorted runs; used for object arrays and Lists.' },
    { term: 'Comparator', meaning: 'An object (often a lambda) that defines a custom order: compare(a, b) returns negative, zero or positive.' },
  ],
  importantNotes: [
    'Arrays.sort returns void and sorts in place.',
    'Range sort: Arrays.sort(a, from, to) includes from and excludes to.',
    'Primitive arrays: Dual-Pivot Quicksort, not stable, O(n log n). Object arrays and Lists: TimSort, stable, O(n log n).',
    'Comparators work only on object arrays, never on int[].',
    'Never write comparators with subtraction; use Integer.compare or Comparator.comparingInt.',
    'Bubble, selection and insertion sort are O(n²): good for learning and interviews, not for production.',
  ],
  quickRevision: [
    'Bubble: swap neighbours, largest goes to the end each pass; flag gives O(n) best case.',
    'Selection: pick the minimum, swap into place; O(n²) always, at most n-1 swaps, not stable.',
    'Insertion: slide each key into the sorted left part; O(n) best case, stable, great for small or nearly sorted data.',
    'Arrays.sort(int[]) → Dual-Pivot Quicksort. Arrays.sort(Object[]) / Collections.sort → TimSort (stable).',
    'Multi-field order: comparing(...).thenComparing(...); reverse with .reversed() or Comparator.reverseOrder().',
  ],
}
