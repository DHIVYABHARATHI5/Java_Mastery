import type { Lesson } from '../types'

export const arrayBasedCodingProblems: Lesson = {
  slug: 'm3-array-based-coding-problems',
  javaVersion: 'Java 17+',
  readMinutes: 30,
  kidExplanation:
    'Think of a row of lockers in a school corridor, each with a number inside. Your teacher gives you puzzles: "Find the second biggest number", "Flip the row so the last locker is first", "Push all the empty lockers to the end", "Which number from 1 to 6 is missing?". You could open every locker again and again for each question, but clever kids use tricks: two friends walking from both ends towards each other, keeping a running total in your head, or writing down what you have already seen in a notebook. Array coding problems are these locker puzzles, and the tricks are called patterns.',
  simplerExplanation:
    'Array problems are like puzzles with a row of numbered boxes. You can only open boxes and move numbers around. The trick is to solve the puzzle by walking along the row as few times as possible. Example 1: to reverse a row of books on a shelf, take the first and last book and swap them, then the second and second-last, and keep going until you meet in the middle (two pointers). Example 2: to find which roll number is missing from a class of 1 to 30, add up all roll numbers present and subtract from the total 1+2+...+30 = 465. The difference is the missing number (sum formula).',
  definition:
    'Array-based coding problems are interview questions where you transform or query an array efficiently. Most of them are solved with a small set of reusable patterns: two pointers (indices moving towards each other or at different speeds), running totals and prefix sums, hashing (HashMap/HashSet for O(1) lookups), sliding window (a fixed or variable range moving across the array) and dynamic programming ideas like Kadane\'s algorithm. The goal is usually O(n) time and, where possible, O(1) extra space.',
  why: [
    'Arrays are the most common topic in coding rounds at service and product companies, from campus drives to senior interviews.',
    'The same few patterns solve dozens of questions, so learning patterns is far more useful than memorising answers.',
    'Interviewers judge you on moving from a brute-force O(n²) solution to an optimal O(n) one and explaining the trade-off.',
    'Writing these in-place forces careful index handling: off-by-one errors and edge cases (empty array, one element, all duplicates, negatives) are exactly what interviewers check.',
    'These patterns reappear with Strings, linked lists and real data processing, such as moving averages over time series (sliding window).',
  ],
  realWorld: {
    title: 'A cricket score app',
    text: 'Runs scored in each over are stored in an array. "Best 5-over spell" is a sliding window problem. "Best continuous stretch of the innings" is maximum subarray (Kadane). "Which over number is missing from the data feed?" is the missing-number problem. "Two overs that together made exactly 30 runs" is two-sum with a HashMap. The same patterns appear in stock price apps, fitness trackers and sales dashboards.',
  },
  internal: [
    'Two pointers (opposite ends): left starts at 0, right at n-1, and they move towards each other. Used for reverse in place, palindrome checks and pair-sum on a sorted array. O(n) time, O(1) space.',
    'Two pointers (slow and fast, same direction): a "write" index trails a "read" index. Used for remove duplicates from a sorted array and move zeros to the end: the read pointer scans everything, the write pointer marks where the next kept element goes. Both are O(n) time, O(1) space and keep the relative order.',
    'Running variables: second largest keeps first and second as it scans once; Kadane keeps current (best sum ending here) and best (best overall). Each element updates them in O(1), so one pass is enough.',
    'Math tricks: the sum of 1..n is n(n+1)/2, so missing = expected sum - actual sum. Watch for int overflow when n is large (use long). XOR also works: x ^ x = 0 and x ^ 0 = x, so XOR-ing 1..n with every array element leaves only the missing number, with no overflow risk.',
    'Hashing: two-sum stores each value and its index in a HashMap. For each element, it asks "have I already seen target - a[i]?" in O(1) average time. This turns the O(n²) double loop into O(n) time at the cost of O(n) extra space.',
    'Reversal trick: rotating right by k = reverse the whole array, then reverse the first k elements, then reverse the rest. Three O(n) passes, O(1) space. Always take k % n first, since rotating by n gives back the same array.',
    'Sliding window: for "max sum of k consecutive elements", compute the first window sum, then slide: add the element entering on the right and subtract the element leaving on the left. O(n) instead of O(n·k). Prefix sums are a related idea: prefix[i] = a[0] + ... + a[i-1], so any range sum is prefix[r+1] - prefix[l] in O(1).',
  ],
  syntax: {
    code: `// Two pointers from both ends
int l = 0, r = a.length - 1;
while (l < r) { /* use a[l], a[r] */ l++; r--; }

// Slow (write) / fast (read) pointers
int write = 0;
for (int read = 0; read < a.length; read++)
    if (keep(a[read])) a[write++] = a[read];

// Hashing: have I seen the complement?
Map<Integer, Integer> seen = new HashMap<>();
seen.containsKey(target - x);

// Sliding window of size k
window += a[i] - a[i - k];`,
    note: 'Before coding, say the brute force and its complexity, then name the pattern that improves it. Interviewers care about that reasoning as much as the code.',
  },
  example: {
    title: 'Nine classic array problems in one program',
    code: `import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

public class ArrayProblems {

    static int secondLargest(int[] a) {
        int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
        for (int x : a) {
            if (x > first) { second = first; first = x; }
            else if (x > second && x != first) second = x;
        }
        return second;
    }

    static void reverse(int[] a, int l, int r) {
        while (l < r) {
            int t = a[l]; a[l] = a[r]; a[r] = t;
            l++; r--;
        }
    }

    static int removeDuplicates(int[] a) {
        if (a.length == 0) return 0;
        int k = 1;
        for (int i = 1; i < a.length; i++) {
            if (a[i] != a[k - 1]) a[k++] = a[i];
        }
        return k;
    }

    static void moveZeros(int[] a) {
        int pos = 0;
        for (int x : a) if (x != 0) a[pos++] = x;
        while (pos < a.length) a[pos++] = 0;
    }

    static int missingNumber(int[] a, int n) {
        int expected = n * (n + 1) / 2;
        int actual = 0;
        for (int x : a) actual += x;
        return expected - actual;
    }

    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);
        }
        return new int[]{-1, -1};
    }

    static int maxSubarray(int[] a) {
        int current = a[0], best = a[0];
        for (int i = 1; i < a.length; i++) {
            current = Math.max(a[i], current + a[i]);
            best = Math.max(best, current);
        }
        return best;
    }

    static void rotateRight(int[] a, int k) {
        int n = a.length;
        k = k % n;
        reverse(a, 0, n - 1);
        reverse(a, 0, k - 1);
        reverse(a, k, n - 1);
    }

    static int maxSumWindow(int[] a, int k) {
        int window = 0;
        for (int i = 0; i < k; i++) window += a[i];
        int best = window;
        for (int i = k; i < a.length; i++) {
            window += a[i] - a[i - k];
            best = Math.max(best, window);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println("1. Second largest: " + secondLargest(new int[]{12, 35, 1, 35, 10, 34}));

        int[] rev = {1, 2, 3, 4, 5};
        reverse(rev, 0, rev.length - 1);
        System.out.println("2. Reversed: " + Arrays.toString(rev));

        int[] dup = {1, 1, 2, 3, 3, 3, 4};
        int k = removeDuplicates(dup);
        System.out.println("3. Unique count " + k + ": " + Arrays.toString(Arrays.copyOf(dup, k)));

        int[] z = {0, 1, 0, 3, 12};
        moveZeros(z);
        System.out.println("4. Zeros moved: " + Arrays.toString(z));

        System.out.println("5. Missing number: " + missingNumber(new int[]{1, 2, 4, 5, 6}, 6));

        int[] pair = twoSum(new int[]{2, 7, 11, 15}, 18);
        System.out.println("6. Two-sum indices: " + Arrays.toString(pair));

        System.out.println("7. Max subarray sum: " + maxSubarray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));

        int[] rot = {1, 2, 3, 4, 5, 6, 7};
        rotateRight(rot, 3);
        System.out.println("8. Rotated by 3: " + Arrays.toString(rot));

        System.out.println("9. Max sum of 3 in a row: " + maxSumWindow(new int[]{2, 1, 5, 1, 3, 2}, 3));
    }
}`,
    output: `1. Second largest: 34
2. Reversed: [5, 4, 3, 2, 1]
3. Unique count 4: [1, 2, 3, 4]
4. Zeros moved: [1, 3, 12, 0, 0]
5. Missing number: 3
6. Two-sum indices: [1, 2]
7. Max subarray sum: 6
8. Rotated by 3: [5, 6, 7, 1, 2, 3, 4]
9. Max sum of 3 in a row: 9`,
    lineByLine: [
      { lines: '1-3', text: 'Imports: Arrays for toString/copyOf, HashMap and Map for the two-sum problem.' },
      { lines: '7-8', text: 'Second largest in one pass. Both trackers start at Integer.MIN_VALUE so any real value beats them.' },
      { lines: '10', text: 'New maximum: the old first becomes second, x becomes first.' },
      { lines: '11', text: 'Otherwise x can still be the new second, but only if it is not equal to first. That is why the duplicate 35 is ignored and the answer is 34.' },
      { lines: '16-21', text: 'Reverse in place with two pointers: swap a[l] and a[r], move both inwards, stop when they meet. Taking l and r lets rotateRight reuse it on part of the array.' },
      { lines: '23-25', text: 'Remove duplicates from a SORTED array. k is the write pointer: a[0..k-1] holds the unique values so far. An empty array has 0 unique values.' },
      { lines: '26-28', text: 'i is the read pointer. If a[i] differs from the last kept value a[k-1], it is new: write it at a[k] and advance k. This works only because duplicates are adjacent in a sorted array.' },
      { lines: '29', text: 'Returns the count of unique elements. Elements after index k-1 are leftovers and should be ignored.' },
      { lines: '32-36', text: 'Move zeros: copy every non-zero value forward to pos (keeping their order), then fill the remaining slots with 0.' },
      { lines: '38-43', text: 'Missing number from 1..n: the expected sum n(n+1)/2 minus the actual sum. For very large n, use long to avoid int overflow, or use XOR.' },
      { lines: '45-46', text: 'Two-sum with hashing. The map stores value → index for elements already visited.' },
      { lines: '48-49', text: 'If the complement (target - a[i]) was seen earlier, we have the pair: its index j and the current index i.' },
      { lines: '50', text: 'Store the current value after checking, so an element is never paired with itself.' },
      { lines: '55-56', text: 'Kadane\'s algorithm. current = best sum of a subarray that ends at the current index; best = best seen anywhere. Starting from a[0] makes it work for all-negative arrays.' },
      { lines: '58', text: 'Either extend the previous subarray (current + a[i]) or start fresh at a[i], whichever is bigger.' },
      { lines: '59', text: 'Record the best value so far.' },
      { lines: '64-70', text: 'Rotate right by k using three reversals. k % n handles k larger than the array length.' },
      { lines: '72-75', text: 'Sliding window: sum the first k elements once.' },
      { lines: '76-79', text: 'Slide one step at a time: add the element entering (a[i]) and subtract the one leaving (a[i - k]). O(n) total.' },
      { lines: '84', text: 'Problem 1 with duplicates of the maximum: prints 34, not 35.' },
      { lines: '86-88', text: 'Problem 2: reverse [1..5] in place.' },
      { lines: '90-92', text: 'Problem 3: Arrays.copyOf(dup, k) prints only the unique prefix.' },
      { lines: '94-96', text: 'Problem 4: zeros moved to the end, non-zeros keep their order.' },
      { lines: '98', text: 'Problem 5: numbers 1 to 6 with one missing. Expected 21, actual 18, missing 3.' },
      { lines: '100-101', text: 'Problem 6: 7 + 11 = 18, at indices 1 and 2.' },
      { lines: '103', text: 'Problem 7: the classic Kadane input. Best subarray is [4, -1, 2, 1] with sum 6.' },
      { lines: '105-107', text: 'Problem 8: rotate right by 3.' },
      { lines: '109', text: 'Problem 9: windows of size 3 have sums 8, 7, 9, 6; the best is 9 (5 + 1 + 3).' },
    ],
  },
  execution: [
    'Second largest on [12, 35, 1, 35, 10, 34]: 12 → first=12; 35 → second=12, first=35; 1 skipped; 35 equals first, skipped; 10 skipped (10 < 12); 34 → second=34. Prints 34.',
    'Reverse [1,2,3,4,5]: swap(0,4) → [5,2,3,4,1]; swap(1,3) → [5,4,3,2,1]; l=2, r=2 so the loop stops.',
    'Remove duplicates on [1,1,2,3,3,3,4]: k=1; i=1 (1 = a[0]) skip; i=2 (2) write a[1]=2, k=2; i=3 (3) write a[2]=3, k=3; i=4,5 skip; i=6 (4) write a[3]=4, k=4. Prints count 4 and [1, 2, 3, 4].',
    'Move zeros on [0,1,0,3,12]: non-zeros 1, 3, 12 are written to positions 0, 1, 2; positions 3 and 4 become 0 → [1, 3, 12, 0, 0].',
    'Missing number: expected = 6 × 7 / 2 = 21, actual = 1+2+4+5+6 = 18, so 21 - 18 = 3.',
    'Two-sum target 18: i=0 (2) needs 16, not seen, store 2→0; i=1 (7) needs 11, not seen, store 7→1; i=2 (11) needs 7, seen at index 1 → returns [1, 2].',
    'Kadane on [-2,1,-3,4,-1,2,1,-5,4]: current goes -2, 1, -2, 4, 3, 5, 6, 1, 5; best ends at 6.',
    'Rotate [1..7] by 3: reverse all → [7,6,5,4,3,2,1]; reverse first 3 → [5,6,7,4,3,2,1]; reverse the rest → [5,6,7,1,2,3,4].',
    'Sliding window k=3 on [2,1,5,1,3,2]: first window 2+1+5=8; +1-2 = 7; +3-1 = 9; +2-5 = 6. Best = 9.',
  ],
  diagram: {
    title: 'The four core patterns, drawn out',
    ascii: `1) TWO POINTERS (opposite ends)  reverse [1 2 3 4 5]
     L               R
    [1   2   3   4   5]   swap -> [5 2 3 4 1]
         L       R
    [5   2   3   4   1]   swap -> [5 4 3 2 1]
             LR           L == R -> stop

2) SLOW / FAST POINTERS   move zeros in [0 1 0 3 12]
    x=0   skip            pos=0
    x=1   a[0]=1          pos=1
    x=0   skip            pos=1
    x=3   a[1]=3          pos=2
    x=12  a[2]=12         pos=3
    array now [1 3 12 3 12] -> fill from pos 3 with 0 -> [1 3 12 0 0]

3) HASHING   two-sum, target = 18, a = [2 7 11 15]
    i=0  x=2   need 16  map {}            -> put 2:0
    i=1  x=7   need 11  map {2:0}         -> put 7:1
    i=2  x=11  need 7   map {2:0, 7:1}    -> FOUND (1, 2)

4) SLIDING WINDOW   max sum of 3 consecutive in [2 1 5 1 3 2]
    [2 1 5] 1 3 2      sum = 8
     2 [1 5 1] 3 2     8 + 1 - 2 = 7
     2 1 [5 1 3] 2     7 + 3 - 1 = 9   <- best
     2 1 5 [1 3 2]     9 + 2 - 5 = 6

  Problem                 Brute force        Optimal            Pattern
  Second largest          sort O(n log n)    O(n), O(1)         running variables
  Reverse in place        extra array O(n)   O(n), O(1)         two pointers
  Remove dups (sorted)    new list O(n)      O(n), O(1)         slow/fast pointers
  Move zeros              extra array O(n)   O(n), O(1)         slow/fast pointers
  Missing number          nested O(n²)       O(n), O(1)         sum formula / XOR
  Two-sum                 O(n²)              O(n), O(n) space   hashing
  Max subarray            O(n²)              O(n), O(1)         Kadane
  Rotate by k             k shifts O(n·k)    O(n), O(1)         3 reversals
  Max sum of k in a row   O(n·k)             O(n), O(1)         sliding window`,
  },
  mistakes: [
    { mistake: 'Finding the second largest by sorting and taking a[n-2].', fix: 'That is O(n log n) and fails with duplicates ([5, 5, 3] gives 5). Use one pass with first/second and skip values equal to first.' },
    { mistake: 'Using the remove-duplicates two-pointer trick on an unsorted array.', fix: 'It relies on duplicates being adjacent. For unsorted input use a LinkedHashSet (keeps order) or sort first.' },
    { mistake: 'Computing n * (n + 1) / 2 with int for large n.', fix: 'For n = 100,000 the product overflows int and gives 705082704 instead of 5000050000. Use long, or the XOR method.' },
    { mistake: 'Putting a[i] into the HashMap before checking for the complement in two-sum.', fix: 'Then target = 2 × a[i] would pair an element with itself. Check first, then put.' },
    { mistake: 'Initialising Kadane with current = 0, best = 0.', fix: 'For an all-negative array like [-3, -1, -2] that wrongly returns 0. Start both at a[0] (the answer is -1).' },
    { mistake: 'Rotating by k without k % n, or forgetting the empty array.', fix: 'k > n makes reverse(a, 0, k - 1) go out of bounds, and n = 0 makes k % n throw ArithmeticException. Handle these edge cases first.' },
  ],
  realTimeUsage: [
    'HashMap-based lookups (the two-sum idea) are everywhere in backend code: grouping orders by customer id, detecting duplicate requests, joining two lists in memory instead of a nested loop.',
    'Sliding windows are used in rate limiters (count requests in the last N seconds) and moving averages in monitoring dashboards such as response-time charts.',
    'Prefix sums power fast range queries such as "total sales between day 10 and day 20" in reporting code, and cumulative columns in analytics.',
    'Removing duplicates from sorted data is what the classic Unix uniq command does: it only removes adjacent duplicates, which is why it is usually run after sort.',
    'These exact problems (second largest, missing number, move zeros, two-sum, Kadane, rotate array) are among the most frequently asked questions in Java developer interviews and appear on practice sites like LeetCode, HackerRank and GeeksforGeeks.',
  ],
  interview: [
    {
      q: 'Find two numbers in an array that add up to a target. Walk me from brute force to optimal.',
      a: 'Brute force: two nested loops checking every pair, O(n²) time and O(1) space. If the array is sorted (or you sort it), use two pointers from both ends: if the sum is too small move left forward, if too large move right back; O(n log n) because of the sort, O(1) extra space, but original indices are lost unless you store them. Optimal for unsorted input: one pass with a HashMap of value → index; for each element check whether target - a[i] is already in the map. O(n) average time, O(n) space.',
      followUps: ['What if there can be several pairs? Return all of them without duplicates.', 'What if the array is already sorted?', 'How would you solve three-sum?'],
    },
    {
      q: 'Explain Kadane\'s algorithm.',
      a: 'It finds the maximum sum of a contiguous subarray in O(n) time and O(1) space. At each index keep current = max(a[i], current + a[i]): either extend the best subarray ending at the previous index or start a new one here, because a negative running sum can only hurt. Keep best = max(best, current). Initialise both with a[0] so all-negative arrays return the largest element. It is a simple form of dynamic programming.',
      followUps: ['How do you also return the start and end indices?', 'What changes for maximum product subarray?', 'What is the brute-force complexity? (O(n²) with running sums, O(n³) naive)'],
    },
    {
      q: 'How do you find the missing number in an array containing 1 to n with one number missing?',
      a: 'Sum method: missing = n(n+1)/2 - sum(array), O(n) time, O(1) space; use long to avoid overflow for large n. XOR method: XOR all numbers from 1 to n and all array elements; pairs cancel (x ^ x = 0) and only the missing number remains, with no overflow risk. Sorting and scanning also works but is O(n log n). A HashSet works but uses O(n) space.',
      followUps: ['What if two numbers are missing?', 'What if one number is missing and one is duplicated?', 'What if the array is sorted? (binary search on a[i] != i + 1)'],
    },
    {
      q: 'How do you rotate an array by k positions in O(n) time and O(1) space?',
      a: 'Use the reversal algorithm. For a right rotation: k = k % n, reverse the whole array, reverse the first k elements, then reverse the remaining n - k. Example [1..7], k = 3: [7,6,5,4,3,2,1] → [5,6,7,4,3,2,1] → [5,6,7,1,2,3,4]. Alternatives: a copy into a new array at (i + k) % n is O(n) time but O(n) space; shifting by one, k times, is O(n·k).',
      followUps: ['How would you rotate left instead?', 'Why do we need k % n?', 'How does Collections.rotate do it?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What are the time and extra-space complexities of reversing an array in place with two pointers?',
      options: ['O(n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(log n) time, O(1) space'], answer: 0,
      explanation: 'About n/2 swaps, using only two index variables and one temp variable.',
      whyWrong: ['', 'In place means no second array is needed.', 'Each element is touched once; there is no nested loop.', 'Every element must be moved, so it cannot be faster than linear.'],
    },
    {
      difficulty: 'BASIC', question: 'Which formula gives the sum of the numbers 1 to n?',
      options: ['n²', 'n(n - 1)', '2n + 1', 'n(n + 1) / 2'], answer: 3,
      explanation: 'Pair 1 with n, 2 with n-1, and so on: each pair sums to n+1, and there are n/2 pairs.',
      whyWrong: ['n² is the sum of the first n odd numbers.', 'That is twice the sum of 0..n-1.', 'That is not a sum formula.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which pattern is best for "maximum sum of any k consecutive elements"?',
      options: ['Binary search', 'Sliding window', 'Sorting', 'Recursion'], answer: 1,
      explanation: 'Keep the sum of the current window and slide it: add the new element, subtract the old one. O(n).',
      whyWrong: ['There is nothing sorted to search.', '', 'Sorting destroys the "consecutive" positions.', 'Recursion adds nothing here; a simple loop with a window is optimal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed by this Kadane implementation?',
      code: `int[] k = {-3, -1, -2};
int cur = k[0], best = k[0];
for (int i = 1; i < k.length; i++) {
    cur = Math.max(k[i], cur + k[i]);
    best = Math.max(best, cur);
}
System.out.println(best);`,
      options: ['0', '-6', '-1', '-3'], answer: 2,
      explanation: 'With all negatives, the best subarray is the single largest element, -1. Starting from k[0] (not 0) makes this work.',
      whyWrong: ['0 would come from initialising with 0, which assumes an empty subarray is allowed.', 'That is the sum of the whole array.', '', 'cur becomes -1 at i = 1, which beats -3.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Two-sum with a HashMap: what are the time and space complexities?',
      options: ['O(n²) time, O(1) space', 'O(n) average time, O(n) space', 'O(n log n) time, O(1) space', 'O(log n) time, O(n) space'], answer: 1,
      explanation: 'One pass with O(1) average HashMap get/put, storing up to n entries.',
      whyWrong: ['That is the brute-force nested loop.', '', 'That is sort + two pointers.', 'Every element must be looked at, so time is at least O(n).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'After rotating [1, 2, 3, 4, 5] to the right by k = 2 with the reversal method, what is the array?',
      options: ['[3, 4, 5, 1, 2]', '[2, 1, 5, 4, 3]', '[5, 4, 3, 2, 1]', '[4, 5, 1, 2, 3]'], answer: 3,
      explanation: 'Reverse all → [5,4,3,2,1]; reverse first 2 → [4,5,3,2,1]; reverse the rest → [4,5,1,2,3].',
      whyWrong: ['That is a LEFT rotation by 2.', 'That reverses the two parts without the first full reversal.', 'That is only the first step.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int n = 100_000;
System.out.println(n * (n + 1) / 2);`,
      options: ['5000050000', '705082704', 'ArithmeticException', '-5000050000'], answer: 1,
      explanation: '100000 × 100001 = 10,000,100,000 does not fit in an int, wraps to 1,410,165,408, and dividing by 2 gives 705082704. Use long for the missing-number formula.',
      whyWrong: ['That is the mathematically correct answer, which needs long arithmetic.', '', 'Integer overflow never throws in Java (unless you use Math.multiplyExact).', 'Overflow does not just flip the sign of the correct answer.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int x = 0;
for (int i = 1; i <= 5; i++) x ^= i;
for (int v : new int[]{1, 2, 4, 5}) x ^= v;
System.out.println(x);`,
      options: ['0', '15', '3', '5'], answer: 2,
      explanation: 'Every number present in both loops cancels (v ^ v = 0). Only 3, which appears once, remains.',
      whyWrong: ['It would be 0 only if no number were missing.', '15 is 1+2+3+4+5; XOR is not addition.', '', '5 appears in both loops and cancels out.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the best approach to find the second largest element of an unsorted array (which may contain duplicates)?',
      options: ['Sort ascending and return a[n - 2]', 'One pass tracking first and second, ignoring values equal to first', 'Use two nested loops comparing every pair', 'Convert to a TreeSet and take the last element'], answer: 1,
      explanation: 'One pass is O(n) time and O(1) space and handles duplicates of the maximum correctly.',
      whyWrong: ['O(n log n), and with duplicates like [5, 5, 3] it returns 5.', '', 'O(n²) for a problem solvable in O(n).', 'The last element of a TreeSet is the largest, not the second largest, and the set costs O(n log n) time and O(n) space.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Remove duplicates from a SORTED array in place and return the new length. Which approach does the interviewer expect?',
      options: ['Copy into a HashSet and back', 'Slow/fast two pointers: write each new value at index k when it differs from a[k - 1]', 'Shift the rest of the array left every time a duplicate is found', 'Binary search each element'], answer: 1,
      explanation: 'Because the array is sorted, duplicates are adjacent; one read pointer and one write pointer give O(n) time and O(1) space.',
      whyWrong: ['That uses O(n) extra space and a HashSet loses the order.', '', 'Shifting is O(n) per duplicate, so O(n²) overall.', 'Binary search does not remove anything and wastes the sorted, adjacent structure.'],
    },
  ],
  keyDefinitions: [
    { term: 'Two pointers', meaning: 'Two indices that move through the array (towards each other or at different speeds) to solve a problem in one pass.' },
    { term: 'Sliding window', meaning: 'A range [l, r] that moves across the array while its sum or state is updated in O(1) per step.' },
    { term: 'Prefix sum', meaning: 'prefix[i] = sum of a[0..i-1]; any range sum becomes prefix[r+1] - prefix[l].' },
    { term: 'Hashing', meaning: 'Using a HashMap/HashSet for O(1) average lookups of previously seen values.' },
    { term: 'Kadane\'s algorithm', meaning: 'O(n) maximum subarray sum: extend the current subarray or start fresh, keeping the best.' },
    { term: 'In place', meaning: 'Modifying the input array with only O(1) extra memory.' },
  ],
  importantNotes: [
    'Always clarify: sorted or not? duplicates? negatives? can I modify the input? expected output for an empty array?',
    'State brute force first, then optimise, and give time and space complexity for both.',
    'Sum formulas overflow int for large n; use long or XOR.',
    'Two-pointer duplicate removal works only on sorted arrays.',
    'Kadane must start from a[0] to handle all-negative arrays.',
    'Rotate: use k % n and guard against an empty array.',
  ],
  quickRevision: [
    'Pairs/reverse → two pointers from both ends.',
    'Compact or filter in place → slow (write) and fast (read) pointers.',
    '"Have I seen X before?" → HashMap/HashSet.',
    'Consecutive k elements → sliding window. Range sums → prefix sums.',
    'Max subarray → Kadane. Missing number → n(n+1)/2 or XOR. Rotate → three reversals.',
  ],
}
