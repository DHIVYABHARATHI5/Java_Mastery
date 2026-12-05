import type { Lesson } from '../types'

export const searchingAlgorithms: Lesson = {
  slug: 'm3-searching-algorithms',
  javaVersion: 'Java 17+',
  readMinutes: 22,
  kidExplanation:
    'Imagine you lost your red pencil in a messy box of pencils. The only way to find it is to pick up pencils one by one until you see the red one. That is linear search. Now imagine a dictionary. To find the word "monkey", you do not read page 1, page 2, page 3... You open the middle, see "lion", and know "monkey" comes later, so you throw away the first half. You open the middle of what is left, and keep halving until you land on "monkey". That is binary search. It only works because the dictionary is in alphabetical order.',
  simplerExplanation:
    'Play the "guess my number" game. I think of a number between 1 and 100. If you guess 1, 2, 3, 4... it can take 100 guesses (linear search). If you guess 50 and I say "higher", then 75, "lower", then 62... you halve the range each time and need at most 7 guesses (binary search). Another example: finding a friend\'s seat in a cinema. If seats are numbered in order, you go straight to the right row (binary search idea). If people sat anywhere, you must check every seat (linear search).',
  definition:
    'Searching is finding the position of a target value in a collection. Linear search checks elements one by one: O(n) time, works on any array. Binary search works only on a sorted array: it compares the target with the middle element and discards half of the remaining range each step, giving O(log n) time. Java provides Arrays.binarySearch() and Collections.binarySearch(), which return the index if found, or (-(insertion point) - 1) if not found.',
  why: [
    'Searching is one of the most common operations in any program: find a user by id, a product by code, a word in a list.',
    'Choosing the right search makes a huge difference: on 1 million sorted items, linear search may need 1,000,000 comparisons, binary search needs about 20.',
    'Binary search is a core interview topic, and its variants (first/last occurrence, search in rotated array, square root, "minimum capacity" problems) appear constantly.',
    'Understanding the overflow bug in (low + high) / 2 shows attention to detail that interviewers love.',
    'The idea of halving a sorted range is behind database B-tree indexes, TreeMap lookups and git bisect.',
  ],
  realWorld: {
    title: 'Finding a name in a phone contact list',
    text: 'Your phone keeps contacts sorted alphabetically. When you type "Pr", it does not scan all 2,000 contacts from the top; a sorted structure lets it jump straight to the right area, the same halving idea as binary search. But if you search your photo gallery for "photos with a dog", there is no order to exploit, so every photo must be checked: that is linear search.',
  },
  internal: [
    'Linear search: loop i from 0 to n-1 and compare a[i] with the target. Return i on the first match, or -1 after the loop. Best case O(1) (first element), worst case O(n) (last element or missing). No sorting needed.',
    'Binary search keeps two indices, low and high, that mark the part of the array where the target can still be. Each step computes mid, compares a[mid] with the target and moves low to mid + 1 or high to mid - 1. The loop condition is low <= high; when low passes high, the range is empty and the target is not present.',
    'Each step halves the range, so after k steps about n / 2^k elements remain. The search ends when that reaches 1, so k ≈ log₂ n. For n = 1,000,000 that is about 20 comparisons.',
    'The overflow bug: mid = (low + high) / 2 can overflow when low + high exceeds Integer.MAX_VALUE (2,147,483,647), giving a negative mid and an ArrayIndexOutOfBoundsException. This bug sat in the JDK\'s own Arrays.binarySearch for years until it was fixed in 2006. Safe forms are low + (high - low) / 2, or (low + high) >>> 1 (unsigned shift), which the JDK uses.',
    'Recursive binary search passes low and high as parameters. It uses O(log n) stack frames, while the iterative version uses O(1) extra space, so iterative is preferred in production.',
    'Arrays.binarySearch(a, key) returns the index of key if present. If not, it returns -(insertionPoint) - 1, where insertionPoint is the index where key would be inserted to keep the array sorted. The "- 1" guarantees the result is negative even when the insertion point is 0. Recover the insertion point with -result - 1.',
    'If the array is not sorted, the result of Arrays.binarySearch is undefined: it may return a wrong index or a negative number even though the key is in the array. With duplicates, it may return any one of the matching indices, not necessarily the first.',
  ],
  syntax: {
    code: `// Linear search: any array
for (int i = 0; i < a.length; i++)
    if (a[i] == target) return i;
return -1;

// Binary search: array must be sorted ascending
int low = 0, high = a.length - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;   // or (low + high) >>> 1
    if (a[mid] == target) return mid;
    if (a[mid] < target) low = mid + 1; else high = mid - 1;
}
return -1;

// Library versions
int i = Arrays.binarySearch(sortedArray, key);        // index, or -(ins) - 1
int j = Collections.binarySearch(sortedList, key);`,
    note: 'Sort first (Arrays.sort) if the data is not sorted, but only if you will search many times. For a single lookup, linear search O(n) beats sort + search O(n log n).',
  },
  example: {
    title: 'Linear search, iterative and recursive binary search, and Arrays.binarySearch',
    code: `import java.util.Arrays;

public class SearchDemo {

    static int linearSearch(int[] a, int target) {
        for (int i = 0; i < a.length; i++) {
            if (a[i] == target) return i;
        }
        return -1;
    }

    static int binarySearch(int[] a, int target) {
        int low = 0, high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (a[mid] == target) return mid;
            else if (a[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    static int binaryRec(int[] a, int target, int low, int high) {
        if (low > high) return -1;
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) return binaryRec(a, target, mid + 1, high);
        return binaryRec(a, target, low, mid - 1);
    }

    public static void main(String[] args) {
        int[] unsorted = {42, 7, 19, 3, 25};
        System.out.println("Linear 19 -> " + linearSearch(unsorted, 19));
        System.out.println("Linear 99 -> " + linearSearch(unsorted, 99));

        int[] sorted = {3, 8, 15, 23, 42, 56, 71, 89};
        System.out.println("Iterative 56 -> " + binarySearch(sorted, 56));
        System.out.println("Recursive 8  -> " + binaryRec(sorted, 8, 0, sorted.length - 1));
        System.out.println("Iterative 50 -> " + binarySearch(sorted, 50));

        System.out.println("Arrays.binarySearch 23 -> " + Arrays.binarySearch(sorted, 23));
        int r = Arrays.binarySearch(sorted, 50);
        System.out.println("Arrays.binarySearch 50 -> " + r
                + " (insert at " + (-r - 1) + ")");

        int low = 2_000_000_000, high = 2_100_000_000;
        System.out.println("(low+high)/2       = " + (low + high) / 2);
        System.out.println("low+(high-low)/2   = " + (low + (high - low) / 2));
    }
}`,
    output: `Linear 19 -> 2
Linear 99 -> -1
Iterative 56 -> 5
Recursive 8  -> 1
Iterative 50 -> -1
Arrays.binarySearch 23 -> 3
Arrays.binarySearch 50 -> -6 (insert at 5)
(low+high)/2       = -97483648
low+(high-low)/2   = 2050000000`,
    lineByLine: [
      { lines: '1', text: 'Imports Arrays for the library binarySearch method.' },
      { lines: '5-10', text: 'Linear search: check each index in order; return the first matching index, or -1 if the loop finishes without a match.' },
      { lines: '12-13', text: 'Iterative binary search. low and high are the first and last index of the range still being searched.' },
      { lines: '14', text: 'low <= high (not <): when low == high there is still one element to check.' },
      { lines: '15', text: 'Overflow-safe middle. high - low never overflows because both are valid non-negative indices.' },
      { lines: '16', text: 'Found: return the index.' },
      { lines: '17', text: 'Target is bigger than the middle, so it can only be on the right: move low past mid.' },
      { lines: '18', text: 'Target is smaller, so it can only be on the left: move high before mid. Using mid instead of mid ± 1 can cause an infinite loop.' },
      { lines: '20', text: 'Range became empty (low > high): the target is not in the array.' },
      { lines: '23-24', text: 'Recursive version. The base case low > high means "not found".' },
      { lines: '25-28', text: 'Same comparison as the loop, but instead of moving low/high we call ourselves on the left or right half. Each call uses a stack frame, so space is O(log n).' },
      { lines: '32-34', text: 'Linear search works on unsorted data: 19 is at index 2; 99 is missing, so -1.' },
      { lines: '36', text: 'Binary search requires sorted input; this array is ascending.' },
      { lines: '37-39', text: '56 is found at index 5, 8 at index 1 (recursive), and 50 is missing, so -1.' },
      { lines: '41', text: 'The JDK method finds 23 at index 3.' },
      { lines: '42-44', text: '50 is missing. It would belong at index 5 (between 42 and 56), so the method returns -(5) - 1 = -6. -r - 1 recovers 5.' },
      { lines: '46-48', text: 'Two valid int indices whose sum (4,100,000,000) is bigger than Integer.MAX_VALUE. (low + high) / 2 wraps around to a negative number; low + (high - low) / 2 gives the correct 2,050,000,000.' },
    ],
  },
  execution: [
    'linearSearch(unsorted, 19): compares 42, 7, 19 → match at i = 2. linearSearch(unsorted, 99): checks all 5 elements, no match, returns -1.',
    'binarySearch(sorted, 56): low=0, high=7, mid=3 (23 < 56) → low=4; mid=5 (56) → found, returns 5.',
    'binaryRec(sorted, 8, 0, 7): mid=3 (23 > 8) → recurse on (0, 2); mid=1 (8) → found, returns 1 back up the call chain.',
    'binarySearch(sorted, 50): mid=3 (23) → low=4; mid=5 (56 > 50) → high=4; mid=4 (42 < 50) → low=5; now low (5) > high (4), loop ends, returns -1.',
    'Arrays.binarySearch(sorted, 23) returns 3.',
    'Arrays.binarySearch(sorted, 50) ends with low = 5, the insertion point, and returns -(5 + 1) = -6. The program prints -6 and the recovered insertion point 5.',
    'low + high = 4,100,000,000 does not fit in an int; it wraps to -194,967,296, and dividing by 2 gives -97,483,648. The safe formula computes 2,000,000,000 + 50,000,000 = 2,050,000,000.',
  ],
  diagram: {
    title: 'Binary search narrowing: find 50 in a sorted array',
    ascii: `index:   0   1   2   3   4   5   6   7
value:   3   8  15  23  42  56  71  89

Step 1   L           M               H      a[3]=23 < 50  -> L = 4
        [3   8  15  23  42  56  71  89]
Step 2                   L   M       H      a[5]=56 > 50  -> H = 4
                        [42  56  71  89]
Step 3                   LMH                a[4]=42 < 50  -> L = 5
                        [42]
Step 4                   H   L              L > H  -> not found
         insertion point = L = 5  ->  Arrays.binarySearch returns -(5) - 1 = -6

Range size each step:  8 -> 4 -> 2 -> 1 -> 0      about log2(n) steps

             Linear search     Binary search
  Needs      any order         sorted array
  Best       O(1)              O(1)
  Worst      O(n)              O(log n)
  Space      O(1)              O(1) iterative, O(log n) recursive
  n = 1e6    up to 1,000,000   about 20 comparisons`,
  },
  mistakes: [
    { mistake: 'Running binary search on an unsorted array.', fix: 'The result is undefined (wrong index or "not found" for an element that exists). Sort first, or use linear search.' },
    { mistake: 'Using while (low < high) with high = a.length - 1.', fix: 'That skips the last remaining element. With an inclusive high, the condition must be low <= high.' },
    { mistake: 'Writing low = mid or high = mid.', fix: 'The range may stop shrinking and loop forever. Use low = mid + 1 and high = mid - 1 (mid has already been checked).' },
    { mistake: 'Computing mid = (low + high) / 2 on huge arrays or index ranges.', fix: 'low + high can overflow int. Use low + (high - low) / 2 or (low + high) >>> 1.' },
    { mistake: 'Treating any negative result of Arrays.binarySearch as -1.', fix: 'It returns -(insertionPoint) - 1, which can be -1, -6, etc. Check result < 0, and use -result - 1 to get the insertion point.' },
    { mistake: 'Expecting Arrays.binarySearch to return the first occurrence among duplicates.', fix: 'It returns any matching index. Write a lower-bound binary search (keep searching left after a match) for the first occurrence.' },
  ],
  realTimeUsage: [
    'Database indexes (B-trees/B+ trees in MySQL InnoDB and PostgreSQL) use the same "narrow down a sorted range" idea, which is why WHERE id = ? on an indexed column is fast while an unindexed column needs a full table scan (a linear search).',
    'TreeMap and TreeSet keep keys in a red-black tree, giving O(log n) get/floorKey/ceilingKey, the tree version of binary search.',
    'git bisect binary-searches through commit history to find the commit that introduced a bug.',
    'Arrays.binarySearch with the insertion point is used to insert into a sorted array or to map a value into a bucket (for example, finding which tax slab or price band a number falls into).',
    'Linear search is still the right choice for small or unsorted collections, and it is what List.contains(), List.indexOf() and String.indexOf() do.',
  ],
  interview: [
    {
      q: 'Explain binary search. What is its precondition and complexity?',
      a: 'Binary search finds a target in a sorted array by comparing it with the middle element: if equal, done; if the target is larger, search the right half; otherwise the left half. Each step halves the range, so time is O(log n). The iterative version uses O(1) space; the recursive version uses O(log n) stack space. The precondition is that the array is sorted in the same order the comparison assumes; otherwise the result is undefined.',
      followUps: ['How many comparisons are needed for 1 billion elements? (about 30)', 'Can you binary search a linked list efficiently?', 'Iterative or recursive: which do you prefer and why?'],
    },
    {
      q: 'What is wrong with mid = (low + high) / 2?',
      a: 'If low + high exceeds Integer.MAX_VALUE, the int sum overflows to a negative number, mid becomes negative and the array access throws ArrayIndexOutOfBoundsException. Joshua Bloch described this bug in 2006; it existed in java.util.Arrays.binarySearch for about nine years. The fix is mid = low + (high - low) / 2, or mid = (low + high) >>> 1, which treats the sum as unsigned.',
      followUps: ['Why does >>> 1 work but >> 1 does not?', 'Can this overflow happen with arrays of normal size?'],
    },
    {
      q: 'What does Arrays.binarySearch return when the key is not found?',
      a: 'It returns -(insertionPoint) - 1, where insertionPoint is the index of the first element greater than the key (or a.length if every element is smaller). The extra -1 makes sure the value is negative even when the insertion point is 0. So a return value >= 0 means found, and -result - 1 tells you where to insert the key to keep the array sorted.',
      followUps: ['What does it return for key 5 in [10, 20, 30]? (-1)', 'What happens if the array has duplicates?', 'What happens if the array is unsorted?'],
    },
    {
      q: 'How do you find the first occurrence of a target in a sorted array with duplicates?',
      a: 'Modify binary search: when a[mid] == target, record mid as the answer and continue searching the left half (high = mid - 1) instead of returning. When the loop ends, the recorded index is the first occurrence. For the last occurrence, record and continue right (low = mid + 1). Both are still O(log n). The count of the target is last - first + 1.',
      followUps: ['Find the position of the smallest element in a rotated sorted array.', 'Find the integer square root of n without Math.sqrt.', 'What are lower bound and upper bound?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the precondition for binary search?',
      options: ['The array must be sorted', 'The array must contain only positive numbers', 'The array size must be a power of 2', 'The array must have no duplicates'], answer: 0,
      explanation: 'Binary search decides which half to discard by comparing with the middle; that only makes sense if the array is sorted.',
      whyWrong: ['', 'Negative numbers are fine as long as the array is sorted.', 'Any size works; mid is computed with integer division.', 'Duplicates are allowed; you just may get any one of their indices.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the worst-case time complexity of linear search on n elements?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2,
      explanation: 'If the target is last or missing, every one of the n elements is compared once.',
      whyWrong: ['O(1) is the best case (target at index 0).', 'O(log n) is binary search on sorted data.', '', 'There is only one loop over the array.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int[] a = {10, 20, 30, 40};
System.out.println(Arrays.binarySearch(a, 30));`,
      options: ['3', '2', '-3', '30'], answer: 1,
      explanation: '30 is at index 2 (indices start at 0), and the method returns the index.',
      whyWrong: ['That is the position counting from 1.', '', 'A negative value means "not found", but 30 is present.', 'The method returns an index, not the value.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] a = {10, 20, 30, 40};
System.out.println(Arrays.binarySearch(a, 25));`,
      options: ['-1', '-2', '2', '-3'], answer: 3,
      explanation: '25 would be inserted at index 2 (before 30). The return value is -(2) - 1 = -3.',
      whyWrong: ['The method does not simply return -1 for every missing key.', 'That forgets the extra -1 (or uses insertion point 1).', 'A non-negative result would mean 25 was found.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'About how many comparisons does binary search need, in the worst case, on a sorted array of 1,000,000 elements?',
      options: ['20', '1,000', '500,000', '1,000,000'], answer: 0,
      explanation: '2^20 = 1,048,576, so after about 20 halvings only one element remains: log₂(1,000,000) ≈ 20.',
      whyWrong: ['', 'That is roughly √n, which is not how binary search scales.', 'That is the average for linear search.', 'That is the worst case for linear search.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why do we write mid = low + (high - low) / 2 instead of (low + high) / 2?',
      options: ['It is faster to compute', 'It avoids int overflow when low + high exceeds Integer.MAX_VALUE', 'It rounds up instead of down', 'It is required for recursive binary search'], answer: 1,
      explanation: 'high - low cannot overflow for valid indices, while low + high can wrap to a negative number.',
      whyWrong: ['It uses an extra subtraction; speed is not the reason.', '', 'Both forms round down for non-negative values.', 'It applies equally to iterative and recursive versions.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[] a = {40, 10, 30, 20};   // not sorted!
System.out.println(Arrays.binarySearch(a, 40));`,
      options: ['0', 'IllegalArgumentException', '3', '-5'], answer: 3,
      explanation: 'mid=1 (10 < 40) → low=2; mid=2 (30 < 40) → low=3; mid=3 (20 < 40) → low=4. Not found: -(4) - 1 = -5, even though 40 is at index 0. Unsorted input gives undefined results.',
      whyWrong: ['Binary search never looks at index 0 here because every comparison sends it right.', 'Arrays.binarySearch does not check whether the array is sorted.', 'Index 3 holds 20, and the method returns a negative value.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the space complexity of a recursive binary search compared to the iterative version?',
      options: ['Both O(1)', 'Recursive O(n), iterative O(1)', 'Recursive O(log n), iterative O(1)', 'Both O(log n)'], answer: 2,
      explanation: 'The recursion depth equals the number of halvings, about log₂ n stack frames. The loop version only keeps low, high and mid.',
      whyWrong: ['Java does not eliminate tail calls, so each recursive call keeps a stack frame.', 'The depth is logarithmic, not linear, because the range halves each time.', '', 'The iterative version needs only a few variables.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a sorted array with duplicates, how do you find the FIRST index of the target in O(log n)?',
      options: ['Call Arrays.binarySearch; it always returns the first index', 'Binary search; on a match save mid and continue with high = mid - 1', 'Binary search to any match, then walk left one step at a time', 'Sort the array again in descending order'], answer: 1,
      explanation: 'Continuing left after each match narrows down to the leftmost match while keeping O(log n).',
      whyWrong: ['The JDK documents that with duplicates there is no guarantee which index is found.', '', 'Walking left is O(n) in the worst case (all elements equal).', 'Re-sorting does not help find the first occurrence.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need to look up 10,000 different values in an unsorted array of 1,000,000 numbers. What is the best plan?',
      options: ['Run linear search 10,000 times', 'Sort once (O(n log n)), then binary search each value (O(log n) each)', 'Run binary search on the unsorted array', 'Search is impossible without a database'], answer: 1,
      explanation: 'Sorting once costs about n log n ≈ 2×10⁷ steps; 10,000 binary searches add about 2×10⁵. 10,000 linear searches cost up to 10¹⁰. (A HashSet would also give O(1) average lookups.)',
      whyWrong: ['That is up to 10,000 × 1,000,000 comparisons.', '', 'Binary search on unsorted data gives undefined results.', 'Plain Java arrays plus sorting or hashing handle this easily.'],
    },
  ],
  keyDefinitions: [
    { term: 'Linear search', meaning: 'Check every element in order until the target is found; O(n); works on unsorted data.' },
    { term: 'Binary search', meaning: 'Repeatedly compare with the middle element of a sorted range and discard half; O(log n).' },
    { term: 'low / high / mid', meaning: 'Boundaries of the current search range and its middle index.' },
    { term: 'Insertion point', meaning: 'The index where a missing key would be inserted to keep the array sorted.' },
    { term: 'Integer overflow', meaning: 'When an int result exceeds 2,147,483,647 it silently wraps around to a negative value.' },
  ],
  importantNotes: [
    'Binary search needs sorted data; on unsorted data the result is undefined, not an exception.',
    'Loop condition is low <= high; updates are low = mid + 1 and high = mid - 1.',
    'Use low + (high - low) / 2 or (low + high) >>> 1 for mid.',
    'Arrays.binarySearch returns index if found, otherwise -(insertionPoint) - 1. Any negative value means not found.',
    'With duplicates, Arrays.binarySearch can return any matching index.',
    'For one lookup on unsorted data, linear search beats sorting first.',
  ],
  quickRevision: [
    'Linear: O(n), any order. Binary: O(log n), sorted only.',
    'Iterative binary search: O(1) space. Recursive: O(log n) stack.',
    'mid = low + (high - low) / 2 avoids overflow.',
    'Not found → -(ins) - 1; insertion point = -result - 1.',
    'First occurrence: on match, save and go left. Last occurrence: save and go right.',
  ],
}
