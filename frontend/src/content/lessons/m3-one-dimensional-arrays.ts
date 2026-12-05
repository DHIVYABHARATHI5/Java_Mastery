import type { Lesson } from '../types'

export const oneDimensionalArrays: Lesson = {
  slug: 'm3-one-dimensional-arrays',
  javaVersion: '17+',
  readMinutes: 22,
  kidExplanation:
    'Imagine a row of 5 piggy banks on a shelf, each with a number sticker 0 to 4. To find out how much money you have, you go along the row and add up each piggy bank: that is traversal. To find the richest piggy bank, you remember the biggest one you have seen so far as you walk. Now, if your friend writes down "the shelf in my bedroom" on a note, they did not get new piggy banks; they just know where yours are. If they take a coin out, your piggy bank loses it. But if you buy a second shelf and copy every amount into new piggy banks, that is a real copy, and your friend can change it without touching yours.',
  simplerExplanation:
    'A one-dimensional array is just a single straight line of boxes. You visit them one by one from left to right. Example 1: a cricket scoreboard showing the runs of each over in one row; adding them gives the total score. Example 2: a photocopy versus a shared Google Doc link. Writing "int[] b = a;" is like sharing the link: both people edit the same document. Calling a.clone() or Arrays.copyOf(a, ...) is like making a photocopy: changes on the copy do not affect the original.',
  definition:
    'A one-dimensional (1D) array is a single, linear list of elements of the same type, accessed with one index, arr[i]. It can be declared as int[] a or int a[], created with new int[size] or an initializer {..}, traversed with a classic for loop (when you need the index) or an enhanced for-each loop (when you only need the values), and copied with clone(), Arrays.copyOf(), Arrays.copyOfRange() or System.arraycopy(). Assigning one array variable to another copies only the reference, not the elements.',
  why: [
    'Most everyday data is a simple list: monthly sales, marks of one student, prices in a cart, readings from a sensor.',
    'Classic algorithms that interviewers ask (sum, max, min, average, reverse, search, second largest, move zeros, two-sum) are all written on 1D arrays.',
    'Knowing the difference between "copying the reference" and "copying the elements" prevents some of the most common bugs in Java code.',
    'Passing arrays to methods lets you write reusable helpers like sum(int[]) or reverse(int[]) once and use them anywhere.',
  ],
  realWorld: {
    title: 'A shop\'s weekly sales register',
    text: 'A shopkeeper writes daily sales in one row: Mon 120, Tue 45, Wed 300, Thu 80, Fri 210. At the end of the week the accountant walks along the row to find the total, the best day and the worst day. If the accountant wants to experiment (for example, apply a discount), she makes a photocopy first so the original register is not spoiled. If she simply points at the original register and starts writing, the shopkeeper\'s numbers change too. That is exactly the difference between b = a and b = a.clone().',
  },
  internal: [
    'Declaration (int[] sales;) only creates a reference variable on the Stack. No array exists yet, and a local variable like this cannot be used until it is assigned.',
    'int[] a and int a[] mean exactly the same thing. int[] a is the preferred style because the type "int array" stays together. Writing a size in the declaration (int a[5];) is a compile error in Java.',
    'An initializer such as {120, 45, 300} is shorthand for new int[]{120, 45, 300}. The short form is only allowed in the declaration line; later you must write sales = new int[]{...}.',
    'The enhanced for loop (for (int x : arr)) is compiled into a normal index loop. The loop variable x is a copy of each element, so assigning x = 0 does not change the array.',
    'b = a copies the reference: a and b now point to the same array object. a == b is true and a change through b is visible through a.',
    'a.clone(), Arrays.copyOf(a, n) and Arrays.copyOfRange(a, from, to) each create a NEW array. copyOf can also make it longer (extra slots get default values) or shorter (truncates).',
    'System.arraycopy(src, srcPos, dest, destPos, length) does not create anything; it copies a range into an existing array. It is a native, highly optimised method and is what copyOf uses inside.',
    'All of these copies are shallow. For an int[] that does not matter (ints are values), but for an Employee[] the new array holds the same Employee references, so the objects themselves are shared.',
    'Java is always pass-by-value. When you pass an array to a method, the value copied is the reference. The method can change the elements (the caller sees it) but if it reassigns its parameter to a new array, the caller\'s variable is not affected.',
  ],
  syntax: {
    code: `// Declaration styles
int[] a;            // preferred
int b[];            // C-style, also legal
// int c[5];        // compile error: size is not part of the type

// Creation / initialisation
int[] d = new int[5];               // 5 zeros
int[] e = {10, 20, 30};             // initializer, only at declaration
e = new int[]{40, 50};              // anonymous array, allowed anywhere

// Traversal
for (int i = 0; i < e.length; i++) { /* use i and e[i] */ }
for (int x : e) { /* read-only use of x */ }

// Copying
int[] same  = e;                          // reference copy (shared!)
int[] c1    = e.clone();                  // new array, same length
int[] c2    = Arrays.copyOf(e, 4);        // new array, new length
int[] c3    = Arrays.copyOfRange(e, 0, 1);// new array from a range
System.arraycopy(e, 0, d, 0, e.length);   // into existing array`,
    note: 'Use the classic for loop when you need the index or want to modify elements; use for-each when you only read values.',
  },
  example: {
    title: 'Sum, max, min, reverse and four ways to "copy"',
    code: `import java.util.Arrays;

public class OneDArrayDemo {
    static int sum(int[] a) {
        int total = 0;
        for (int x : a) {
            total += x;
        }
        return total;
    }

    static void reverse(int[] a) {
        for (int i = 0, j = a.length - 1; i < j; i++, j--) {
            int temp = a[i];
            a[i] = a[j];
            a[j] = temp;
        }
    }

    public static void main(String[] args) {
        int[] sales = {120, 45, 300, 80, 210};

        int max = sales[0], min = sales[0];
        for (int i = 1; i < sales.length; i++) {
            if (sales[i] > max) max = sales[i];
            if (sales[i] < min) min = sales[i];
        }
        System.out.println("Sum=" + sum(sales) + " Max=" + max + " Min=" + min);

        int[] alias = sales;
        int[] cloned = sales.clone();
        int[] bigger = Arrays.copyOf(sales, 7);
        int[] part = new int[3];
        System.arraycopy(sales, 1, part, 0, 3);

        reverse(sales);
        System.out.println("sales  : " + Arrays.toString(sales));
        System.out.println("alias  : " + Arrays.toString(alias));
        System.out.println("cloned : " + Arrays.toString(cloned));
        System.out.println("bigger : " + Arrays.toString(bigger));
        System.out.println("part   : " + Arrays.toString(part));
        System.out.println("alias == sales? " + (alias == sales));
        System.out.println("cloned == sales? " + (cloned == sales));
    }
}`,
    output: `Sum=755 Max=300 Min=45
sales  : [210, 80, 300, 45, 120]
alias  : [210, 80, 300, 45, 120]
cloned : [120, 45, 300, 80, 210]
bigger : [120, 45, 300, 80, 210, 0, 0]
part   : [45, 300, 80]
alias == sales? true
cloned == sales? false`,
    lineByLine: [
      { lines: '4-10', text: 'sum() receives an array reference and adds every element using a for-each loop. We only read values, so for-each is the cleanest choice.' },
      { lines: '12-18', text: 'reverse() swaps elements from both ends moving inwards: i starts at 0, j at the last index, and they stop when they meet. It changes the caller\'s array because it works on the same object.' },
      { lines: '14-16', text: 'Classic three-step swap using a temporary variable.' },
      { lines: '21', text: 'Array initializer: creates a 5-element int array on the Heap.' },
      { lines: '23', text: 'Start max and min with the first element (not 0), so the logic also works for all-negative arrays.' },
      { lines: '24-27', text: 'Classic for loop from index 1, because index 0 is already used. Each element updates max or min when it beats the current value.' },
      { lines: '28', text: 'Prints Sum=755 Max=300 Min=45. sum(sales) passes a copy of the reference, not a copy of the array.' },
      { lines: '30', text: 'Reference copy: alias and sales point to the SAME array object.' },
      { lines: '31', text: 'clone() creates a new array with the same length and values.' },
      { lines: '32', text: 'Arrays.copyOf with a bigger length: new 7-slot array, the last two slots get the default 0.' },
      { lines: '33-34', text: 'System.arraycopy copies 3 elements starting at sales[1] into part starting at part[0]. part must already exist.' },
      { lines: '36', text: 'Reverses sales in place, after all the copies were made.' },
      { lines: '37-38', text: 'sales and alias both show the reversed order, because they are the same object.' },
      { lines: '39-41', text: 'cloned, bigger and part were independent arrays, so they keep the original order.' },
      { lines: '42-43', text: '== compares references: alias is the same object (true), cloned is a different object (false).' },
    ],
  },
  execution: [
    'main() starts. sales points to [120, 45, 300, 80, 210] on the Heap.',
    'max = min = 120. i=1: 45 < 120 so min=45. i=2: 300 > 120 so max=300. i=3: 80 changes nothing. i=4: 210 changes nothing.',
    'sum(sales): a new stack frame gets parameter a pointing to the same array. total becomes 120+45+300+80+210 = 755 and is returned.',
    'alias = sales: no new array; just a second arrow to the same object.',
    'clone() and Arrays.copyOf(sales, 7) each allocate a brand-new array and copy values into it. part is allocated as [0, 0, 0], and System.arraycopy fills it with 45, 300, 80.',
    'reverse(sales): i=0, j=4 swap 120↔210; i=1, j=3 swap 45↔80; i=2, j=2 stop. The shared array is now [210, 80, 300, 45, 120].',
    'Printing shows sales and alias reversed (same object), while cloned, bigger and part are unchanged.',
    'alias == sales is true, cloned == sales is false.',
  ],
  diagram: {
    title: 'Reference copy vs real copy',
    ascii: `   STACK (main)                         HEAP
  ┌──────────────┐
  │ sales  ──────┼──┐     ┌─────┬────┬─────┬────┬─────┐
  │              │  ├────▶│ 210 │ 80 │ 300 │ 45 │ 120 │   (reversed)
  │ alias  ──────┼──┘     └─────┴────┴─────┴────┴─────┘
  │              │        ┌─────┬────┬─────┬────┬─────┐
  │ cloned ──────┼───────▶│ 120 │ 45 │ 300 │ 80 │ 210 │   (independent)
  │              │        └─────┴────┴─────┴────┴─────┘
  │ bigger ──────┼───────▶[ 120 | 45 | 300 | 80 | 210 | 0 | 0 ]
  │ part   ──────┼───────▶[ 45 | 300 | 80 ]
  └──────────────┘

  Passing to a method:   reverse(sales)
  main: sales ──┐
                ├──▶ same array  → element changes are visible to main
  reverse: a ───┘    a = new int[3]  → only moves reverse's own arrow`,
  },
  mistakes: [
    { mistake: 'Thinking int[] b = a; makes a copy.', fix: 'It copies only the reference. Use a.clone() or Arrays.copyOf(a, a.length) for a new array.' },
    { mistake: 'Trying to modify elements inside a for-each loop: for (int x : arr) x = x * 2;', fix: 'x is a copy of the element. Use an index loop: arr[i] = arr[i] * 2;' },
    { mistake: 'Starting max at 0: int max = 0;', fix: 'For an array of negative numbers, 0 would be wrongly reported. Start with arr[0] (or Integer.MIN_VALUE).' },
    { mistake: 'Using the short initializer after declaration: arr = {1, 2, 3};', fix: 'That is a compile error. Write arr = new int[]{1, 2, 3};' },
    { mistake: 'Calling System.arraycopy with a destination that is too small or null.', fix: 'The destination must already exist and be large enough, otherwise you get ArrayIndexOutOfBoundsException or NullPointerException.' },
    { mistake: 'Assuming clone() of an Employee[] copies the Employee objects.', fix: 'It is a shallow copy; both arrays point to the same Employee objects. Copy each object yourself for a deep copy.' },
  ],
  realTimeUsage: [
    'Varargs methods receive a 1D array: a method declared as void notifyUsers(String... emails) is really void notifyUsers(String[] emails), and you loop over it like any array.',
    'Reading a file or HTTP body in chunks uses a byte[] buffer with read(buffer) in a loop, and System.arraycopy / Arrays.copyOf to assemble the result.',
    'Defensive copying in DTOs and entities: a getter returns data.clone() (or Arrays.copyOf) so callers cannot change the object\'s internal byte[] or String[].',
    'ArrayList.add() uses Arrays.copyOf to move its elements into a larger internal array when it is full, and ArrayList.remove(index) uses System.arraycopy to shift elements left.',
    'Batch jobs often take a String[] of IDs (from split(",") or a request parameter) and loop over it to process each record.',
  ],
  interview: [
    {
      q: 'What is the difference between b = a, a.clone(), Arrays.copyOf() and System.arraycopy()?',
      a: 'b = a copies only the reference, so both variables share one array. clone() creates a new array of the same length with the same elements. Arrays.copyOf(a, n) creates a new array of length n, padding with defaults or truncating. System.arraycopy(src, srcPos, dest, destPos, len) copies a range into an array that already exists and is the fastest low-level option. All three real copies are shallow.',
      followUps: ['What is a shallow copy vs a deep copy?', 'Which one would you use to grow an array?', 'How does ArrayList use these internally?'],
    },
    {
      q: 'Is Java pass-by-value or pass-by-reference when passing arrays?',
      a: 'Always pass-by-value. The value that gets copied is the reference to the array. So a method can change elements of the caller\'s array (both references point to the same object), but if the method assigns a new array to its parameter, the caller\'s variable still points to the original array.',
      followUps: ['Write a method that "returns" two values using an array.', 'How would you prevent a method from changing your array?'],
    },
    {
      q: 'How do you reverse an array in place? What is its complexity?',
      a: 'Use two pointers: i from the start and j from the end; swap a[i] and a[j], then move i forward and j backward until they meet. It takes O(n) time (n/2 swaps) and O(1) extra space.',
      followUps: ['How would you find the second largest element in one pass?', 'How do you rotate an array by k positions?'],
    },
    {
      q: 'When should you use a for-each loop instead of a normal for loop on an array?',
      a: 'Use for-each when you only need to read every element in order: it is shorter and avoids off-by-one mistakes. Use the indexed for loop when you need the index, want to modify elements, iterate backwards, skip elements, or compare neighbouring elements such as a[i] and a[i + 1].',
      followUps: ['What does the compiler turn a for-each over an array into?', 'Can you use for-each on a null array?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these declarations is NOT valid Java?',
      options: ['int[] a;', 'int a[];', 'int[] a = new int[5];', 'int a[5];'], answer: 3,
      explanation: 'In Java the size belongs to the creation expression (new int[5]), not to the declaration.',
      whyWrong: ['This is the preferred style.', 'C-style declaration is legal.', 'Declares and creates a 5-element array.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int[] a = {2, 4, 6};
int s = 0;
for (int x : a) s += x;
System.out.println(s);`,
      options: ['12', '6', '246', '0'], answer: 0,
      explanation: 'The for-each loop visits 2, 4 and 6 and adds them: 12.',
      whyWrong: ['', '6 is only the last element.', 'These are int additions, not String concatenation.', 'The loop does run and adds the values.'],
    },
    {
      difficulty: 'BASIC', question: 'Which loop should you use when you need each element\'s index?',
      options: ['Enhanced for-each loop', 'do-while loop only', 'Classic for loop with an index i', 'You cannot get the index of an element'], answer: 2,
      explanation: 'for (int i = 0; i < arr.length; i++) gives you both i and arr[i].',
      whyWrong: ['for-each hides the index.', 'A do-while could work, but it is not the natural or required choice.', '', 'The index is simply the loop counter.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] a = {1, 2, 3};
int[] b = a;
b[0] = 99;
System.out.println(a[0]);`,
      options: ['1', '99', '0', 'Compilation error'], answer: 1,
      explanation: 'b = a copies the reference; a and b point to the same array, so the change through b is seen through a.',
      whyWrong: ['That would be true only if b were a separate copy.', '', 'Nothing resets the array to defaults.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] a = {1, 2, 3};
for (int x : a) x = x * 10;
System.out.println(Arrays.toString(a));`,
      options: ['[10, 20, 30]', 'Compilation error', '[0, 0, 0]', '[1, 2, 3]'], answer: 3,
      explanation: 'x is a local copy of each element. Changing x never writes back into the array.',
      whyWrong: ['That needs a[i] = a[i] * 10 in an index loop.', 'Assigning to the loop variable is legal.', 'Nothing sets the elements to 0.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] a = {1, 2, 3};
System.out.println(Arrays.toString(Arrays.copyOf(a, 5)));`,
      options: ['ArrayIndexOutOfBoundsException', '[1, 2, 3, 0, 0]', '[1, 2, 3]', '[1, 2, 3, 3, 3]'], answer: 1,
      explanation: 'copyOf creates a new array of length 5; extra slots get the default value 0.',
      whyWrong: ['copyOf may make the array longer; it pads instead of failing.', '', 'The new length is 5, not 3.', 'Padding uses default values, not the last element.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `static void change(int[] arr) {
    arr[0] = 50;
    arr = new int[]{7, 8, 9};
    arr[1] = 60;
}
// in main:
int[] a = {1, 2, 3};
change(a);
System.out.println(Arrays.toString(a));`,
      options: ['[1, 2, 3]', '[7, 60, 9]', '[50, 2, 3]', '[50, 60, 3]'], answer: 2,
      explanation: 'arr[0] = 50 changes the shared array. Then arr is pointed at a new array, so arr[1] = 60 changes only that new array. main still sees the original, now [50, 2, 3].',
      whyWrong: ['The first line did modify the caller\'s array.', 'Reassigning the parameter does not change main\'s variable a.', '', 'After reassignment, arr no longer refers to main\'s array.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `StringBuilder[] a = { new StringBuilder("x") };
StringBuilder[] b = a.clone();
b[0].append("y");
System.out.println(a[0] + " " + (a == b));`,
      options: ['xy false', 'x false', 'xy true', 'x true'], answer: 0,
      explanation: 'clone() makes a new array (a != b) but copies the references inside it (shallow copy). a[0] and b[0] are the same StringBuilder, so "y" is visible through a.',
      whyWrong: ['', 'The StringBuilder object is shared, so the append is visible.', 'clone() returns a different array object.', 'Both parts are wrong: the object is shared and the arrays are different.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about copying arrays is correct?',
      options: ['clone(), Arrays.copyOf() and System.arraycopy() all make deep copies', 'clone() is deep, while the other two are shallow', 'Arrays.copyOf() cannot change the length of the array', 'System.arraycopy() copies into an existing array; clone() and Arrays.copyOf() create a new one; all three are shallow'], answer: 3,
      explanation: 'Only arraycopy needs a destination array. None of them copy the objects that object-array slots point to.',
      whyWrong: ['None of them copy the referenced objects.', 'clone() on an array is also shallow.', 'copyOf takes a new length and pads or truncates.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How are arrays passed to methods in Java?',
      options: ['By value: a copy of the reference is passed, so element changes are visible to the caller but reassigning the parameter is not', 'By reference, exactly like C++ references', 'The whole array is copied, so the caller never sees changes', 'Primitive arrays by value, object arrays by reference'], answer: 0,
      explanation: 'Java has only pass-by-value. For arrays, the value is the reference.',
      whyWrong: ['', 'With a true reference, reassigning the parameter would change the caller\'s variable; in Java it does not.', 'Only the reference is copied, never the elements.', 'All arrays behave the same way: the reference is passed by value.'],
    },
  ],
  keyDefinitions: [
    { term: '1D array', meaning: 'A single linear list of same-type elements accessed with one index.' },
    { term: 'Array initializer', meaning: '{v1, v2, ...} used at declaration to create and fill an array.' },
    { term: 'Anonymous array', meaning: 'new int[]{...} created without a variable, e.g. passed directly to a method.' },
    { term: 'Traversal', meaning: 'Visiting every element of an array, usually with a for or for-each loop.' },
    { term: 'Reference copy', meaning: 'b = a; both variables point to the same array object.' },
    { term: 'Shallow copy', meaning: 'New array, but object elements are the same references as the original.' },
    { term: 'System.arraycopy', meaning: 'Native method that copies a range from one existing array into another.' },
  ],
  importantNotes: [
    'int[] a and int a[] are the same; prefer int[] a. int a[5] does not compile.',
    'The short initializer {..} is only allowed in a declaration; elsewhere use new int[]{..}.',
    'for-each loop variable is a copy: you cannot modify elements through it.',
    '= copies the reference; clone/copyOf/copyOfRange create new arrays; arraycopy fills an existing one.',
    'All built-in array copies are shallow.',
    'Arrays are passed to methods by value-of-reference: element changes are visible, reassignment is not.',
  ],
  quickRevision: [
    'Declare: int[] a;  Create: new int[n];  Init: {1, 2, 3}.',
    'Sum/avg: one loop with a running total. Max/min: start with a[0].',
    'Reverse in place: two pointers i and j, swap, O(n) time, O(1) space.',
    'Copy tools: clone() (same size), Arrays.copyOf (new size), copyOfRange (slice), System.arraycopy (into existing).',
    'Pass-by-value of the reference: method can change contents, not the caller\'s variable.',
  ],
}
