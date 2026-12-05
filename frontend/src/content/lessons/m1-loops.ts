import type { Lesson } from '../types'

export const loops: Lesson = {
  slug: 'm1-loops',
  readMinutes: 18,
  kidExplanation:
    'Imagine your teacher says "Write \'I will not talk in class\' 100 times." Writing it 100 times by hand is boring! A loop is like telling the computer: "Write this line, and keep doing it again and again until you have done it 100 times." The computer never gets tired, so it repeats the work for you.',
  simplerExplanation:
    'Think of running laps around a school ground. The coach says "Run until you complete 5 laps." After each lap you count: 1, 2, 3, 4, 5 — then you stop. That counting and stopping is exactly a for loop. Another example: you keep eating from a plate of biscuits while there are biscuits left — that is a while loop. And when a shopkeeper says "taste it once, then decide if you want more", you always taste at least once — that is a do-while loop.',
  definition:
    'A loop is a control structure that repeatedly executes a block of statements while a condition is true. Java has four loops: for (when the number of iterations is known), while (checks the condition before each iteration), do-while (checks the condition after, so it runs at least once) and the enhanced for / for-each loop (Java 5+) for iterating over arrays and collections.',
  why: [
    'Repeating work is the main reason we use computers: processing 10 lakh bank transactions, sending 1000 emails, reading every line in a file.',
    'Loops avoid copy-pasting the same code, keeping programs short and easy to change.',
    'Nested loops are the basis of pattern programs, matrix operations and searching — classic interview coding rounds.',
    'Choosing the right loop (for vs while vs do-while) and avoiding off-by-one or infinite loops shows interviewers you write correct code.',
  ],
  realWorld: {
    title: 'A washing machine',
    text: 'A washing machine runs a "rotate the drum" step again and again until the timer finishes (while loop). It rinses exactly 3 times (for loop). It always does at least one spin before checking if the clothes are dry (do-while). And it washes every cloth inside the drum, one by one (for-each loop).',
  },
  internal: [
    'for (init; condition; update) { body }: init runs once; then condition is checked; if true, the body runs, then update runs; then the condition is checked again. When the condition is false, the loop ends.',
    'while (condition) { body }: the condition is checked first. If it is false at the start, the body runs zero times.',
    'do { body } while (condition); — the body runs first, then the condition is checked. So the body always runs at least once. Note the semicolon after while(...).',
    'Enhanced for: for (Type x : arrayOrCollection). For arrays the compiler turns it into an index-based loop; for collections it uses an Iterator. The loop variable is a copy — assigning to it does not change the array.',
    'A variable declared in the for header (int i) exists only inside the loop. Using i after the loop is a compile error.',
    'Nested loops: the inner loop runs completely for every single iteration of the outer loop. Outer 3 × inner 4 = 12 executions of the inner body.',
    'Infinite loops: for (;;) or while (true) never end on their own; you exit them with break or return. They are used in servers and game loops.',
    'The compiler reports "unreachable statement" if code comes after an infinite loop that has no break.',
  ],
  syntax: {
    code: `for (int i = 0; i < n; i++) {    // known number of times
    // body
}

while (condition) {               // repeat while condition is true
    // body (may run 0 times)
}

do {                              // runs at least once
    // body
} while (condition);              // note the semicolon

for (String name : names) {       // enhanced for / for-each
    // use name
}`,
    note: 'Use for when you know how many times, while when you do not, do-while when the body must run at least once, and for-each when you just need every element.',
  },
  example: {
    title: 'All four loops plus a nested pattern',
    code: `public class LoopsDemo {
    public static void main(String[] args) {
        // 1. for loop: table of 3
        for (int i = 1; i <= 3; i++) {
            System.out.println("3 x " + i + " = " + (3 * i));
        }

        // 2. while loop: sum of digits of 472
        int num = 472, sum = 0;
        while (num > 0) {
            sum += num % 10;
            num /= 10;
        }
        System.out.println("Sum of digits = " + sum);

        // 3. do-while: body runs once even though condition is false
        int count = 10;
        do {
            System.out.println("do-while ran with count = " + count);
            count++;
        } while (count < 5);

        // 4. enhanced for: total of a cart
        int[] prices = {120, 80, 50};
        int total = 0;
        for (int p : prices) {
            total += p;
        }
        System.out.println("Cart total = " + total);

        // 5. nested loops: right-angled star pattern
        for (int row = 1; row <= 4; row++) {
            for (int col = 1; col <= row; col++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}`,
    output: `3 x 1 = 3
3 x 2 = 6
3 x 3 = 9
Sum of digits = 13
do-while ran with count = 10
Cart total = 250
*
**
***
****`,
    lineByLine: [
      { lines: '4-6', text: 'A for loop: i starts at 1, runs while i <= 3, and increases by 1 after each round. It prints the table of 3 for 1, 2 and 3.' },
      { lines: '9', text: 'num holds the number whose digits we will add; sum starts at 0.' },
      { lines: '10-13', text: 'A while loop: num % 10 gives the last digit (2, then 7, then 4) and num /= 10 removes it. When num becomes 0 the condition is false and the loop ends. 2 + 7 + 4 = 13.' },
      { lines: '17-21', text: 'A do-while loop: count is 10, so count < 5 is false — but the body still runs once because the condition is checked only at the end.' },
      { lines: '24-28', text: 'The enhanced for loop picks each price in turn (120, 80, 50) and adds it to total = 250. No index is needed.' },
      { lines: '32-37', text: 'Nested loops: for each row, the inner loop prints "row" stars on the same line with print, then println() moves to the next line.' },
    ],
  },
  execution: [
    'for loop: i = 1 → 1 <= 3 true → print → i++ (2) → true → print → i++ (3) → true → print → i++ (4) → 4 <= 3 false → exit.',
    'while loop: num 472 → sum 2, num 47 → sum 9, num 4 → sum 13, num 0 → 0 > 0 false → exit.',
    'do-while: body prints once with count = 10, count becomes 11, then 11 < 5 is false → exit.',
    'for-each: p = 120 → total 120; p = 80 → 200; p = 50 → 250; no more elements → exit.',
    'Nested: row 1 → inner runs 1 time; row 2 → 2 times; row 3 → 3 times; row 4 → 4 times. Total 10 stars.',
  ],
  diagram: {
    title: 'How a for loop flows',
    ascii: `          ┌─────────────┐
          │  init: i=1  │   (runs once)
          └──────┬──────┘
                 ▼
          ┌─────────────┐   false
   ┌────▶ │ i <= 3 ?    │ ───────────▶  exit loop
   │      └──────┬──────┘
   │             │ true
   │             ▼
   │      ┌─────────────┐
   │      │    body     │
   │      └──────┬──────┘
   │             ▼
   │      ┌─────────────┐
   └───── │ update: i++ │
          └─────────────┘

   while: check → body → check ...   (0 or more times)
   do-while: body → check → body ... (1 or more times)`,
  },
  mistakes: [
    { mistake: 'Off-by-one errors: using i <= arr.length instead of i < arr.length.', fix: 'Array indexes go from 0 to length - 1. Use i < arr.length, or a for-each loop.' },
    { mistake: 'Putting a semicolon after the loop header: while (i < 5); { i++; }', fix: 'The ; becomes an empty body, so the loop never changes i and runs forever. Remove the semicolon.' },
    { mistake: 'Forgetting to update the loop variable in a while loop.', fix: 'Make sure something inside the body moves the condition towards false (i++, num /= 10, etc.).' },
    { mistake: 'Trying to change array elements through the for-each variable (for (int x : arr) x = 0;).', fix: 'x is a copy. Use an index-based loop: for (int i = 0; i < arr.length; i++) arr[i] = 0;' },
    { mistake: 'Removing items from a List inside a for-each loop.', fix: 'This throws ConcurrentModificationException. Use an Iterator with iterator.remove() or list.removeIf(...).' },
    { mistake: 'Using a loop variable outside the loop where it was declared.', fix: 'Declare the variable before the loop if you need its value afterwards.' },
  ],
  realTimeUsage: [
    'Batch jobs: looping over thousands of records from a database to calculate salaries or interest.',
    'Reading files line by line with while ((line = reader.readLine()) != null).',
    'Retry logic: do { call the API } while (failed && attempts < 3).',
    'Server main loops: while (true) { accept a connection; handle it; } — an intentional infinite loop.',
    'Building reports and tables with nested loops (rows × columns).',
  ],
  interview: [
    {
      q: 'What is the difference between while and do-while?',
      a: 'while checks the condition before running the body, so the body may run zero times. do-while runs the body first and checks the condition afterwards, so the body always runs at least once. do-while is useful for menus and input validation ("ask at least once, repeat while the input is invalid"). Also, do-while ends with a semicolon after the condition.',
      followUps: ['Give a real use case of do-while.', 'Can any do-while be rewritten as a while loop?'],
    },
    {
      q: 'When would you use a for-each loop and when a normal for loop?',
      a: 'Use for-each when you only need to read every element in order — it is shorter and avoids index errors. Use a normal for loop when you need the index, want to modify array elements, iterate backwards, skip elements (i += 2), or loop over two arrays together. for-each also cannot safely remove elements from a collection.',
      followUps: ['How does for-each work internally for a List? (Iterator)', 'What is ConcurrentModificationException?'],
    },
    {
      q: 'How do you write an infinite loop, and why would you want one?',
      a: 'for (;;) { } or while (true) { }. They are used where a program must keep running until something external stops it — web servers waiting for requests, message consumers (Kafka listeners), game loops, or background schedulers. They must have a way out: break, return, an exception, or the program being shut down.',
      followUps: ['What happens if code is placed after while(true) without a break? (Compile error: unreachable statement.)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `for (int i = 0; i < 3; i++) {
    System.out.print(i + " ");
}`,
      options: ['1 2 3', '0 1 2 3', '0 1 2', '0 1'], answer: 2,
      explanation: 'i starts at 0 and the loop runs while i < 3, so i takes the values 0, 1 and 2.',
      whyWrong: ['i starts at 0, not 1.', 'When i becomes 3, 3 < 3 is false, so 3 is not printed.', '', 'i = 2 still satisfies 2 < 3.'],
    },
    {
      difficulty: 'BASIC', question: 'Which loop always executes its body at least once?',
      options: ['for', 'do-while', 'while', 'for-each'], answer: 1,
      explanation: 'do-while checks its condition after running the body, so the body runs at least once.',
      whyWrong: ['for checks the condition before the first iteration.', '', 'while checks the condition first and may run zero times.', 'for-each runs zero times on an empty array or collection.'],
    },
    {
      difficulty: 'BASIC', question: 'How many times does this loop body run?',
      code: `for (int i = 10; i > 0; i -= 3) {
    System.out.print(i + " ");
}`,
      options: ['3', '10', '5', '4'], answer: 3,
      explanation: 'i takes the values 10, 7, 4, 1 (4 times). Next i would be -2, and -2 > 0 is false.',
      whyWrong: ['It misses i = 1, which is still greater than 0.', 'i decreases by 3 each time, not by 1.', 'Only four values (10, 7, 4, 1) are greater than 0.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code runs?',
      code: `int i = 0;
while (i < 3); {
    i++;
}
System.out.println(i);`,
      options: ['Prints 3', 'Prints 0', 'The loop runs forever and nothing is printed', 'Compilation error'], answer: 2,
      explanation: 'The ; after while (i < 3) is an empty loop body. i never changes, so i < 3 stays true forever. The { i++; } block is a separate block that is never reached.',
      whyWrong: ['The block with i++ is not the loop body because of the semicolon.', 'println is never reached.', '', 'An empty statement as a loop body is legal Java.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `for (int i = 0; i < 5; i++) {
}
System.out.println(i);`,
      options: ['Prints 5', 'Prints 4', 'Prints 0', 'Compilation error'], answer: 3,
      explanation: 'i is declared in the for header, so its scope is only the loop. Outside the loop, i does not exist: "cannot find symbol".',
      whyWrong: ['i is not visible after the loop.', 'i is not visible after the loop.', 'i is not visible after the loop.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int count = 0;
for (int i = 0; i < 3; i++) {
    for (int j = 0; j <= i; j++) {
        count++;
    }
}
System.out.println(count);`,
      options: ['6', '9', '3', '4'], answer: 0,
      explanation: 'The inner loop runs i + 1 times: 1 (i=0) + 2 (i=1) + 3 (i=2) = 6.',
      whyWrong: ['', '9 would be 3 × 3, but the inner loop depends on i.', '3 counts only the outer loop.', 'It ignores the inner loop\'s growing range.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[] arr = {1, 2, 3};
for (int x : arr) {
    x = x * 2;
}
System.out.println(arr[0] + arr[1] + arr[2]);`,
      options: ['12', '6', '246', '123'], answer: 1,
      explanation: 'x is a copy of each element, so the array is not changed. The println adds three ints: 1 + 2 + 3 = 6.',
      whyWrong: ['12 would mean the elements were doubled, but x is only a copy.', '', 'The elements are ints, so + adds them instead of joining them, and they were not doubled.', 'The elements are ints, so + adds them instead of joining them.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int x = 0;
for (int i = 0; i < 5; i++) {
    x += i++;
}
System.out.println(x);`,
      options: ['10', '4', '6', '15'], answer: 2,
      explanation: 'i is incremented twice per round (once in the body, once in the header). x adds 0 (i=0), then 2 (i=2), then 4 (i=4). 0 + 2 + 4 = 6.',
      whyWrong: ['10 would be 0+1+2+3+4, but odd values of i are skipped.', 'That is only the last value added.', '', '15 would be 1+2+3+4+5.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Is the following a valid Java loop?',
      code: `for (;;) {
    System.out.println("Running");
}`,
      options: ['No, compilation error: missing condition', 'Yes, it runs exactly once', 'No, runtime error', 'Yes, it is an infinite loop'], answer: 3,
      explanation: 'All three parts of the for header are optional. A missing condition is treated as true, so for (;;) loops forever.',
      whyWrong: ['The condition is optional in a for loop.', 'A missing condition means true, not "run once".', 'It compiles and runs; it just never stops.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens when this code is compiled?',
      code: `while (true) {
    System.out.println("Working");
}
System.out.println("Done");`,
      options: ['Prints Working forever, never Done', 'Compilation error: unreachable statement', 'Prints Working once, then Done', 'Prints Done only'], answer: 1,
      explanation: 'while (true) without a break can never finish, so the compiler knows the next statement can never run and reports "unreachable statement".',
      whyWrong: ['It would behave like this only if the code compiled; it does not.', '', 'The loop has no exit, so it never reaches Done.', 'The loop body would run first anyway.'],
    },
  ],
  keyDefinitions: [
    { term: 'Iteration', meaning: 'One execution of the loop body.' },
    { term: 'Loop condition', meaning: 'The boolean expression that decides whether the loop continues.' },
    { term: 'Enhanced for (for-each)', meaning: 'for (Type x : items) — visits every element without using an index.' },
    { term: 'Nested loop', meaning: 'A loop inside another loop; the inner loop completes fully for each outer iteration.' },
    { term: 'Infinite loop', meaning: 'A loop whose condition never becomes false, e.g. while (true).' },
    { term: 'Off-by-one error', meaning: 'A bug where a loop runs one time too many or too few.' },
  ],
  importantNotes: [
    'while may run 0 times; do-while runs at least once.',
    'A semicolon right after for(...) or while(...) creates an empty body.',
    'The for-each variable is a copy; it cannot modify array elements.',
    'Do not remove from a collection inside a for-each loop.',
    'Code after while (true) with no break is a compile error.',
  ],
  quickRevision: [
    'for: init → condition → body → update → condition ...',
    'while: condition first; do-while: body first, ends with ;',
    'for-each: for (int x : arr), read-only access to elements.',
    'Nested loops: outer × inner iterations; basis of pattern programs.',
    'Infinite: for (;;) / while (true), exit with break or return.',
  ],
}
