export type PracticeCategory =
  | 'Basic' | 'Number' | 'String' | 'Array' | 'Collections' | 'HashMap' | 'Java 8 / Streams' | 'OOP' | 'Multithreading'

export interface CodingProblem {
  slug: string
  title: string
  category: PracticeCategory
  difficulty: 'Easy' | 'Medium' | 'Hard'
  problem: string
  logic: string
  algorithm: string[]
  code: string
  lineByLine: { lines: string; text: string }[]
  sampleInput: string
  sampleOutput: string
  dryRun: { step: string; state: string }[]
  time: string
  space: string
  alternative?: { title: string; code: string; note: string }
  relatedTopic?: string
}

export const PROBLEMS: CodingProblem[] = [
  {
    slug: 'reverse-a-string',
    title: 'Reverse a String',
    category: 'String', difficulty: 'Easy', relatedTopic: 'm3-string',
    problem: 'Given a string, print it in reverse order. Example: "java" → "avaj". Do not use StringBuilder.reverse() in the main solution.',
    logic: 'Start from the last character and walk backwards to the first, appending each character to a result.',
    algorithm: ['Read the input string s.', 'Create an empty char array of the same length.', 'For i from 0 to n-1, put s.charAt(n-1-i) at position i.', 'Convert the array back to a String and print it.'],
    code: `public class ReverseString {
    static String reverse(String s) {
        char[] out = new char[s.length()];
        int n = s.length();
        for (int i = 0; i < n; i++) {
            out[i] = s.charAt(n - 1 - i);
        }
        return new String(out);
    }

    public static void main(String[] args) {
        System.out.println(reverse("java"));
    }
}`,
    lineByLine: [
      { lines: '2', text: 'A static helper method that receives the input and returns the reversed string.' },
      { lines: '3', text: 'A char array of the same length holds the result (cheaper than string concatenation in a loop).' },
      { lines: '5-7', text: 'Position i of the output takes the character from position n-1-i of the input.' },
      { lines: '8', text: 'new String(char[]) builds the final string.' },
      { lines: '12', text: 'Calls reverse and prints the answer.' },
    ],
    sampleInput: 'java', sampleOutput: 'avaj',
    dryRun: [
      { step: 'n = 4', state: 'out = [_, _, _, _]' },
      { step: 'i=0 → s.charAt(3) = a', state: 'out = [a, _, _, _]' },
      { step: 'i=1 → s.charAt(2) = v', state: 'out = [a, v, _, _]' },
      { step: 'i=2 → s.charAt(1) = a', state: 'out = [a, v, a, _]' },
      { step: 'i=3 → s.charAt(0) = j', state: 'out = [a, v, a, j] → "avaj"' },
    ],
    time: 'O(n)', space: 'O(n)',
    alternative: { title: 'Using StringBuilder', code: `String r = new StringBuilder(s).reverse().toString();`, note: 'Shortest and best for real code. Interviewers often ask you to also write the manual loop.' },
  },
  {
    slug: 'palindrome-number',
    title: 'Check Palindrome Number',
    category: 'Number', difficulty: 'Easy', relatedTopic: 'm1-loops',
    problem: 'Check whether an integer reads the same forwards and backwards. 121 → true, 123 → false.',
    logic: 'Build the reverse of the number digit by digit using % 10 (last digit) and / 10 (remove last digit). Compare the reverse with the original.',
    algorithm: ['If n < 0 return false.', 'Set original = n, rev = 0.', 'While n > 0: digit = n % 10; rev = rev * 10 + digit; n = n / 10.', 'Return rev == original.'],
    code: `public class PalindromeNumber {
    static boolean isPalindrome(int n) {
        if (n < 0) return false;
        int original = n, rev = 0;
        while (n > 0) {
            int digit = n % 10;
            rev = rev * 10 + digit;
            n = n / 10;
        }
        return rev == original;
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome(121));
        System.out.println(isPalindrome(123));
    }
}`,
    lineByLine: [
      { lines: '3', text: 'Negative numbers are not palindromes because of the minus sign.' },
      { lines: '4', text: 'Keep a copy of the original because n will be destroyed by the loop.' },
      { lines: '6', text: 'n % 10 gives the last digit.' },
      { lines: '7', text: 'Shift rev one place left and add the digit.' },
      { lines: '8', text: 'Integer division removes the last digit.' },
      { lines: '10', text: 'Palindrome if the reversed number equals the original.' },
    ],
    sampleInput: '121', sampleOutput: 'true',
    dryRun: [
      { step: 'start', state: 'n=121, rev=0' },
      { step: 'digit=1', state: 'rev=1, n=12' },
      { step: 'digit=2', state: 'rev=12, n=1' },
      { step: 'digit=1', state: 'rev=121, n=0 → loop ends' },
      { step: 'compare', state: '121 == 121 → true' },
    ],
    time: 'O(d) where d = number of digits', space: 'O(1)',
    alternative: { title: 'String approach', code: `String s = String.valueOf(n);\nreturn new StringBuilder(s).reverse().toString().equals(s);`, note: 'Simpler to read but uses extra memory for strings.' },
  },
  {
    slug: 'fibonacci-series',
    title: 'Print Fibonacci Series',
    category: 'Basic', difficulty: 'Easy', relatedTopic: 'm1-loops',
    problem: 'Print the first n Fibonacci numbers. Each number is the sum of the previous two: 0 1 1 2 3 5 8 ...',
    logic: 'Keep two variables a and b holding the last two numbers. Print a, then move forward: next = a + b; a = b; b = next.',
    algorithm: ['a = 0, b = 1.', 'Repeat n times: print a; next = a + b; a = b; b = next.'],
    code: `public class Fibonacci {
    public static void main(String[] args) {
        int n = 7;
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) {
            System.out.print(a + " ");
            long next = a + b;
            a = b;
            b = next;
        }
    }
}`,
    lineByLine: [
      { lines: '3', text: 'How many numbers to print.' },
      { lines: '4', text: 'long is used because Fibonacci numbers grow fast and overflow int around the 47th term.' },
      { lines: '6', text: 'Print the current number.' },
      { lines: '7-9', text: 'Slide the window forward by one position.' },
    ],
    sampleInput: 'n = 7', sampleOutput: '0 1 1 2 3 5 8',
    dryRun: [
      { step: 'i=0', state: 'print 0; a=1, b=1' },
      { step: 'i=1', state: 'print 1; a=1, b=2' },
      { step: 'i=2', state: 'print 1; a=2, b=3' },
      { step: 'i=3', state: 'print 2; a=3, b=5' },
      { step: 'i=4..6', state: 'print 3, 5, 8' },
    ],
    time: 'O(n)', space: 'O(1)',
    alternative: { title: 'Recursion (avoid for large n)', code: `static long fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }`, note: 'Easy to read but O(2^n) time. Mention memoisation to bring it down to O(n).' },
  },
  {
    slug: 'char-frequency-hashmap',
    title: 'Count Character Frequency',
    category: 'HashMap', difficulty: 'Easy', relatedTopic: 'm4-hashmap',
    problem: 'Count how many times each character appears in a string. "banana" → {b=1, a=3, n=2}.',
    logic: 'Use a map from character → count. For each character, increase its count by 1. LinkedHashMap keeps the first-seen order.',
    algorithm: ['Create an empty LinkedHashMap<Character, Integer>.', 'For each char c in the string: map.merge(c, 1, Integer::sum).', 'Print the map.'],
    code: `import java.util.LinkedHashMap;
import java.util.Map;

public class CharFrequency {
    public static void main(String[] args) {
        String s = "banana";
        Map<Character, Integer> freq = new LinkedHashMap<>();
        for (char c : s.toCharArray()) {
            freq.merge(c, 1, Integer::sum);
        }
        System.out.println(freq);
    }
}`,
    lineByLine: [
      { lines: '1-2', text: 'Imports for the map types.' },
      { lines: '7', text: 'LinkedHashMap keeps keys in insertion order so output is predictable.' },
      { lines: '8', text: 'toCharArray() lets us loop over each character.' },
      { lines: '9', text: 'merge: if c is absent, put 1; otherwise put oldValue + 1 (Integer::sum).' },
      { lines: '11', text: 'Map.toString prints {b=1, a=3, n=2}.' },
    ],
    sampleInput: 'banana', sampleOutput: '{b=1, a=3, n=2}',
    dryRun: [
      { step: 'b', state: '{b=1}' }, { step: 'a', state: '{b=1, a=1}' }, { step: 'n', state: '{b=1, a=1, n=1}' },
      { step: 'a', state: '{b=1, a=2, n=1}' }, { step: 'n', state: '{b=1, a=2, n=2}' }, { step: 'a', state: '{b=1, a=3, n=2}' },
    ],
    time: 'O(n)', space: 'O(k) where k = distinct characters',
    alternative: {
      title: 'Java 8 Streams',
      code: `Map<Character, Long> freq = s.chars()
    .mapToObj(c -> (char) c)
    .collect(Collectors.groupingBy(c -> c, LinkedHashMap::new, Collectors.counting()));`,
      note: 'Very common in interviews: "Count character occurrences using streams".',
    },
  },
  {
    slug: 'second-highest-stream',
    title: 'Second Highest Number using Streams',
    category: 'Java 8 / Streams', difficulty: 'Medium', relatedTopic: 'm6-stream-api',
    problem: 'Find the second highest distinct number in a list using the Stream API. [5, 9, 3, 9, 7] → 7.',
    logic: 'Remove duplicates, sort in descending order, skip the first (highest), take the next one.',
    algorithm: ['list.stream()', '.distinct() removes duplicate 9', '.sorted(Comparator.reverseOrder()) → 9, 7, 5, 3', '.skip(1) → 7, 5, 3', '.findFirst() → Optional[7]'],
    code: `import java.util.*;

public class SecondHighest {
    public static void main(String[] args) {
        List<Integer> nums = List.of(5, 9, 3, 9, 7);
        Optional<Integer> second = nums.stream()
                .distinct()
                .sorted(Comparator.reverseOrder())
                .skip(1)
                .findFirst();
        System.out.println(second.orElseThrow());
    }
}`,
    lineByLine: [
      { lines: '5', text: 'List.of creates an immutable list (Java 9+).' },
      { lines: '6', text: 'Start a stream pipeline.' },
      { lines: '7', text: 'distinct() keeps only unique values, so a duplicate highest does not count twice.' },
      { lines: '8', text: 'Sort largest first.' },
      { lines: '9', text: 'Skip the highest.' },
      { lines: '10', text: 'findFirst returns an Optional because the list might have fewer than 2 distinct values.' },
      { lines: '11', text: 'orElseThrow gets the value or throws NoSuchElementException.' },
    ],
    sampleInput: '[5, 9, 3, 9, 7]', sampleOutput: '7',
    dryRun: [
      { step: 'distinct', state: '[5, 9, 3, 7]' }, { step: 'sorted desc', state: '[9, 7, 5, 3]' },
      { step: 'skip(1)', state: '[7, 5, 3]' }, { step: 'findFirst', state: 'Optional[7]' },
    ],
    time: 'O(n log n)', space: 'O(n)',
    alternative: {
      title: 'Single pass, O(n)',
      code: `int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
for (int x : nums) {
    if (x > first) { second = first; first = x; }
    else if (x > second && x != first) second = x;
}`,
      note: 'Better time complexity. Mention both in interviews.',
    },
  },
  {
    slug: 'find-duplicates-array',
    title: 'Find Duplicate Elements in an Array',
    category: 'Array', difficulty: 'Easy', relatedTopic: 'm4-hashset',
    problem: 'Print the elements that appear more than once. [4, 2, 7, 2, 4, 9] → [2, 4].',
    logic: 'A HashSet remembers what we have seen. Set.add returns false if the element already exists — that means it is a duplicate.',
    algorithm: ['seen = empty HashSet, dups = empty LinkedHashSet.', 'For each x: if !seen.add(x) then dups.add(x).', 'Print dups.'],
    code: `import java.util.*;

public class FindDuplicates {
    public static void main(String[] args) {
        int[] arr = {4, 2, 7, 2, 4, 9};
        Set<Integer> seen = new HashSet<>();
        Set<Integer> dups = new LinkedHashSet<>();
        for (int x : arr) {
            if (!seen.add(x)) {
                dups.add(x);
            }
        }
        System.out.println(dups);
    }
}`,
    lineByLine: [
      { lines: '6', text: 'seen stores every value we have visited; lookups are O(1) on average.' },
      { lines: '7', text: 'dups stores duplicates; LinkedHashSet keeps order and avoids printing a value twice.' },
      { lines: '9', text: 'add returns false when the value is already in the set → duplicate.' },
    ],
    sampleInput: '[4, 2, 7, 2, 4, 9]', sampleOutput: '[2, 4]',
    dryRun: [
      { step: '4', state: 'seen={4}' }, { step: '2', state: 'seen={4,2}' }, { step: '7', state: 'seen={4,2,7}' },
      { step: '2', state: 'add→false → dups=[2]' }, { step: '4', state: 'add→false → dups=[2,4]' }, { step: '9', state: 'seen={4,2,7,9}' },
    ],
    time: 'O(n)', space: 'O(n)',
    alternative: { title: 'Sort first', code: `Arrays.sort(arr);\nfor (int i = 1; i < arr.length; i++)\n    if (arr[i] == arr[i-1]) System.out.println(arr[i]);`, note: 'O(n log n) time, O(1) extra space (but may print a value more than once if it repeats 3+ times).' },
  },
]

/** 5 problems for today, rotating deterministically by date. */
export function dailyChallenge(date = new Date()): CodingProblem[] {
  const dayNumber = Math.floor(date.getTime() / 86_400_000)
  const out: CodingProblem[] = []
  for (let i = 0; i < Math.min(5, PROBLEMS.length); i++) out.push(PROBLEMS[(dayNumber + i) % PROBLEMS.length])
  // order easy → hard
  const rank = { Easy: 0, Medium: 1, Hard: 2 }
  return out.sort((a, b) => rank[a.difficulty] - rank[b.difficulty])
}
