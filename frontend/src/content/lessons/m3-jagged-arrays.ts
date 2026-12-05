import type { Lesson } from '../types'

export const jaggedArrays: Lesson = {
  slug: 'm3-jagged-arrays',
  javaVersion: '17+',
  readMinutes: 18,
  kidExplanation:
    'Imagine a bookshelf where every shelf is a different length. The top shelf fits 1 book, the next fits 2, the next fits 3. Nobody forces all the shelves to be the same size; each shelf is just as long as it needs to be. A jagged array is that bookshelf: a list of rows, and every row can have its own length. If one shelf has not been put up yet, there is just an empty gap, and if you try to put a book on that missing shelf, the book falls on the floor. In Java, that "falling book" is a NullPointerException.',
  simplerExplanation:
    'Think of a school with 3 classes. Class A has 2 students, class B has 5 students, class C has 3 students. If you made a perfect rectangle table, you would need 3 rows of 5 seats and waste many empty seats. Instead you give each class a row of exactly its size: that is a jagged array. Another example: a restaurant bill book where each table\'s bill has a different number of items. Table 1 ordered 2 items, table 2 ordered 6. Each bill (row) is just as long as that table\'s order.',
  definition:
    'A jagged array (also called a ragged array) is a 2D array whose rows have different lengths. Because Java builds 2D arrays as arrays of arrays, you can create only the outer array first (new int[3][]) and then create each row separately with its own size (arr[0] = new int[2]; arr[1] = new int[5];). Until a row is created, its slot in the outer array is null.',
  why: [
    'To save memory when data is naturally uneven: you allocate exactly what each row needs instead of a rectangle sized for the longest row.',
    'Many real structures are triangular or variable-length: Pascal\'s triangle, the lower half of a distance table, students per class, orders per customer, words per line.',
    'Adjacency lists for graphs (each node has a different number of neighbours) can be stored as int[][] with rows of different lengths.',
    'It is a favourite interview topic for checking whether you really understand that Java 2D arrays are arrays of arrays and how null rows behave.',
  ],
  realWorld: {
    title: 'Cinema hall with curved rows',
    text: 'In many theatres the front row has fewer seats than the back rows because the hall gets wider. Row A has 8 seats, row B has 10, row C has 12. A booking system can store this as seats[row][seat] where seats[0].length is 8 and seats[2].length is 12. If the theatre has not installed row D yet, asking for any seat in row D is an error: there is no row there at all.',
  },
  internal: [
    'new int[3][] creates only ONE object: an outer int[][] with 3 slots, all null. No row arrays exist yet. Only the first dimension must be given; new int[][3] is a compile error.',
    'Each row is created later with its own length: arr[i] = new int[size]. Each row is an independent int[] object on the Heap, so lengths can differ freely.',
    'A nested initializer with rows of different sizes ({{1}, {2, 3}, {4, 5, 6}}) also creates a jagged array directly. You can even write null as a row in an initializer.',
    'arr.length is the number of rows. arr[i].length is the length of THAT row, which is why traversal must use arr[i].length (or a for-each over rows) and never a fixed arr[0].length.',
    'Reading arr[i][j] first loads arr[i]. If that row is null, the JVM throws NullPointerException before even looking at j. If the row exists but j >= arr[i].length, it throws ArrayIndexOutOfBoundsException.',
    'Arrays.deepToString prints null for a row that was never created, which is handy for debugging.',
    'Memory: a rectangular new int[1000][1000] holds 1,000,000 ints. A triangular jagged array of 1000 rows holds 1 + 2 + ... + 1000 = 500,500 ints, roughly half (plus a small header per row).',
  ],
  syntax: {
    code: `// 1. Outer array first, rows later
int[][] jag = new int[3][];   // 3 null rows
jag[0] = new int[2];          // row 0 has 2 slots
jag[1] = new int[4];          // row 1 has 4 slots
jag[2] = new int[1];          // row 2 has 1 slot

// 2. Initializer with rows of different lengths
int[][] tri = {
    {1},
    {1, 1},
    {1, 2, 1}
};

// 3. Safe traversal: always use the row's own length
for (int i = 0; i < jag.length; i++) {
    for (int j = 0; j < jag[i].length; j++) {
        System.out.print(jag[i][j] + " ");
    }
    System.out.println();
}

// or with for-each (no index needed)
for (int[] row : tri) {
    for (int v : row) System.out.print(v + " ");
}`,
    note: 'Only the first dimension is required when creating. The inner loop bound is jag[i].length, never jag[0].length.',
  },
  example: {
    title: 'Pascal\'s triangle and handling a missing (null) row',
    code: `public class PascalTriangle {
    public static void main(String[] args) {
        int n = 5;
        int[][] pascal = new int[n][];

        for (int i = 0; i < n; i++) {
            pascal[i] = new int[i + 1];
            pascal[i][0] = 1;
            pascal[i][i] = 1;
            for (int j = 1; j < i; j++) {
                pascal[i][j] = pascal[i - 1][j - 1] + pascal[i - 1][j];
            }
        }

        for (int[] row : pascal) {
            StringBuilder line = new StringBuilder();
            for (int value : row) {
                line.append(value).append(' ');
            }
            System.out.println(line.toString().trim() + "   (length " + row.length + ")");
        }

        int[][] marks = new int[3][];
        marks[0] = new int[]{80, 90};
        marks[2] = new int[]{70, 60, 50, 40};
        for (int i = 0; i < marks.length; i++) {
            if (marks[i] == null) {
                System.out.println("Row " + i + " not created yet");
                continue;
            }
            System.out.println("Row " + i + " has " + marks[i].length + " marks");
        }

        try {
            System.out.println(marks[1][0]);
        } catch (NullPointerException e) {
            System.out.println("NullPointerException: row 1 is null");
        }
    }
}`,
    output: `1   (length 1)
1 1   (length 2)
1 2 1   (length 3)
1 3 3 1   (length 4)
1 4 6 4 1   (length 5)
Row 0 has 2 marks
Row 1 not created yet
Row 2 has 4 marks
NullPointerException: row 1 is null`,
    lineByLine: [
      { lines: '4', text: 'Creates only the outer array with 5 slots. All 5 rows are null at this point.' },
      { lines: '6-7', text: 'Row i gets exactly i + 1 slots: 1, 2, 3, 4, 5. This is what makes the array jagged (triangular).' },
      { lines: '8-9', text: 'The first and last value of every Pascal row is 1. For row 0 both lines write the same slot, which is fine.' },
      { lines: '10-12', text: 'Every inner value is the sum of the two values above it in the previous row. Since row i - 1 was created in the previous iteration, it is safe to read.' },
      { lines: '15', text: 'for-each over the outer array: each row is an int[] of its own length.' },
      { lines: '16-19', text: 'Builds one text line per row, visiting only the values that row really has.' },
      { lines: '20', text: 'Prints the row and its length to show the lengths really differ.' },
      { lines: '23', text: 'Another jagged array: 3 rows, none created yet.' },
      { lines: '24-25', text: 'Rows 0 and 2 are created with anonymous arrays of different sizes. Row 1 is deliberately left null.' },
      { lines: '26-32', text: 'Safe traversal: check for a null row before using marks[i].length. continue skips to the next row.' },
      { lines: '34-38', text: 'marks[1] is null, so marks[1][0] throws NullPointerException. We catch it here only to demonstrate; in real code you would check for null or make sure every row is created.' },
    ],
  },
  execution: [
    'n = 5. new int[5][] allocates one outer array: [null, null, null, null, null].',
    'i = 0: row 0 = new int[1]; set [0] = 1. The inner j loop does not run.',
    'i = 1: row 1 = new int[2]; set both ends to 1 → [1, 1].',
    'i = 2: row 2 = new int[3] → [1, ?, 1]; j = 1: pascal[1][0] + pascal[1][1] = 2 → [1, 2, 1].',
    'i = 3 gives [1, 3, 3, 1]; i = 4 gives [1, 4, 6, 4, 1]. The triangle now holds 15 ints instead of the 25 a 5 x 5 rectangle would need.',
    'The for-each loop prints each row with its own length (1 to 5).',
    'marks = new int[3][] → [null, null, null]. Rows 0 and 2 are created with 2 and 4 elements; row 1 stays null.',
    'The checking loop prints the length of rows 0 and 2 and reports that row 1 is not created.',
    'marks[1][0]: loading marks[1] gives null, and indexing into null throws NullPointerException, which is caught and printed.',
  ],
  diagram: {
    title: 'Jagged array: rows of different lengths, and a missing row',
    ascii: `  int[][] marks = new int[3][];  then rows 0 and 2 are created

   STACK             HEAP
  ┌─────────┐       outer (int[][], length 3)
  │ marks ──┼─────▶ ┌──────────┐
  └─────────┘       │ [0] ─────┼────▶ ┌────┬────┐                 length 2
                    │          │      │ 80 │ 90 │
                    │ [1] null │      └────┴────┘
                    │          │      ┌────┬────┬────┬────┐       length 4
                    │ [2] ─────┼────▶ │ 70 │ 60 │ 50 │ 40 │
                    └──────────┘      └────┴────┴────┴────┘

  marks[0][1]  → 90
  marks[2][3]  → 40
  marks[0][2]  → ArrayIndexOutOfBoundsException (row 0 has only 2)
  marks[1][0]  → NullPointerException (row 1 was never created)

  Pascal's triangle (int[5][], row i has i + 1 slots):
  [1]
  [1, 1]
  [1, 2, 1]
  [1, 3, 3, 1]
  [1, 4, 6, 4, 1]          15 ints instead of 25`,
  },
  mistakes: [
    { mistake: 'Using arr[0].length as the inner loop limit for every row.', fix: 'Rows have different lengths. Use arr[i].length, or a for-each over each row.' },
    { mistake: 'Creating the outer array with new int[3][] and then writing arr[0][0] = 5 immediately.', fix: 'The rows do not exist yet (null). Create each row first: arr[0] = new int[size].' },
    { mistake: 'Writing new int[][3] to fix the column count.', fix: 'Only the first (leftmost) dimension may be given alone. new int[][3] does not compile.' },
    { mistake: 'Assuming every row in an array from an external source is non-null.', fix: 'Check if (arr[i] != null) before using it, or make sure every row is created when building the array.' },
    { mistake: 'Treating a jagged array as a matrix in matrix operations (transpose, multiply).', fix: 'Matrix operations assume all rows have the same length. Validate row lengths first, or use a rectangular array.' },
  ],
  realTimeUsage: [
    'Grouped data from a query: for example, an array of departments where each row holds that department\'s employee IDs, and every department has a different headcount.',
    'Graph algorithms in route-planning or dependency-resolution code store adjacency lists compactly as int[][] where row i lists the neighbours of node i.',
    'Batch processing: a large list of records is split into chunks, and the last chunk is usually smaller than the others, giving naturally ragged batches.',
    'Text processing: splitting each line of a file with line.split(" ") produces a String[] per line, and collecting them gives a String[][] with rows of different lengths.',
    'In everyday Spring Boot code, List<List<T>> is more common than jagged arrays because it is easier to grow; jagged arrays appear more in performance-sensitive or algorithmic code.',
  ],
  interview: [
    {
      q: 'What is a jagged array and how is it different from a rectangular 2D array?',
      a: 'A jagged array is a 2D array whose rows have different lengths. In a rectangular array, created with new int[r][c], every row has length c. Both are arrays of arrays in Java; the difference is only whether every row has the same length. A jagged array is usually created with new int[r][] and then each row is created separately, or with an initializer whose rows have different sizes.',
      followUps: ['Does Java have true multi-dimensional arrays?', 'Can a 3D array be jagged too?'],
    },
    {
      q: 'What happens when you access an element of a row that was never created?',
      a: 'After new int[3][], every row reference is null. Accessing arr[1][0] first loads arr[1] (null) and then tries to index into it, which throws NullPointerException. Accessing an index beyond an existing row\'s length throws ArrayIndexOutOfBoundsException instead.',
      followUps: ['How would you traverse safely?', 'What does Arrays.deepToString print for a null row?'],
    },
    {
      q: 'Write code to generate Pascal\'s triangle using a jagged array.',
      a: 'Create int[][] p = new int[n][]. For each row i, allocate p[i] = new int[i + 1], set p[i][0] and p[i][i] to 1, and for 1 <= j < i compute p[i][j] = p[i - 1][j - 1] + p[i - 1][j]. The total storage is n(n + 1)/2 ints instead of n², and the time is O(n²).',
      followUps: ['How would you print it centred like a triangle?', 'Can you compute a single row using O(n) space?'],
    },
    {
      q: 'When would you use a jagged array, and when a List<List<Integer>>?',
      a: 'Use a jagged array when the number of rows and each row\'s size are known once created and you want low memory use and fast primitive access (algorithms, DP tables, graph adjacency). Use List<List<Integer>> when rows must grow or shrink, when you need collection methods, or when the data comes from and goes to APIs that use collections, as in most Spring Boot service code.',
      followUps: ['What is the memory cost of List<Integer> compared with int[]?', 'How do you convert a List<List<Integer>> into int[][]?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is a jagged array?',
      options: ['A 2D array whose rows can have different lengths', 'An array that supports negative indexes', 'An array of char values only', 'An array that resizes automatically'], answer: 0,
      explanation: 'Jagged (ragged) arrays are arrays of arrays where each inner array can have its own length.',
      whyWrong: ['', 'Java never supports negative indexes.', 'It can hold any type.', 'No Java array resizes itself.'],
    },
    {
      difficulty: 'BASIC', question: 'Which statement correctly creates a jagged array with 3 rows whose sizes are decided later?',
      options: ['int[][] a = new int[][3];', 'int[][] a = new int[3][];', 'int a[3][];', 'int[][] a = new int[][];'], answer: 1,
      explanation: 'Only the first dimension is required. The rows are created later with a[i] = new int[size].',
      whyWrong: ['The first dimension cannot be left empty while a later one is given: compile error.', '', 'Sizes cannot appear in a declaration: compile error.', 'At least the first dimension is required: compile error.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int[][] a = new int[3][];
System.out.println(a[0]);`,
      options: ['0', '[]', 'null', 'Compilation error'], answer: 2,
      explanation: 'The outer array holds int[] references, and the default for references is null. No row was created.',
      whyWrong: ['a[0] is a row reference, not an int.', 'No empty array was created; the slot is null.', '', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[][] a = {{1}, {2, 3}, {4, 5, 6}};
System.out.println(a[2].length + a.length);`,
      options: ['33', '5', '9', '6'], answer: 3,
      explanation: 'a[2].length is 3 and a.length is 3. Both are ints, so + adds them: 6.',
      whyWrong: ['There is no String in the expression, so no concatenation happens.', 'Neither length is 2.', '9 would be a multiplication, and the total element count is 6 anyway.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this runs?',
      code: `int[][] a = new int[2][];
a[0] = new int[2];
System.out.println(a[1].length);`,
      options: ['Prints 0', 'NullPointerException at runtime', 'Prints 2', 'ArrayIndexOutOfBoundsException at runtime'], answer: 1,
      explanation: 'Row 1 was never created, so a[1] is null. Reading .length on null throws NullPointerException.',
      whyWrong: ['A missing row is null, not an empty array.', '', 'Only row 0 has length 2.', 'Index 1 is valid for the outer array; the problem is the null row.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[][] a = {{1, 2}, {3}, {4, 5, 6}};
int count = 0;
for (int[] row : a) count += row.length;
System.out.println(count + " " + a[1][0]);`,
      options: ['6 3', '3 3', '6 2', '9 3'], answer: 0,
      explanation: 'Row lengths are 2 + 1 + 3 = 6. a[1] is {3}, so a[1][0] is 3.',
      whyWrong: ['', '3 is the number of rows, not elements.', 'a[1][0] is 3, the only element of row 1.', 'There are 6 elements, not 9 (this is not a 3 x 3 matrix).'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this runs?',
      code: `int[][] a = {{1, 2, 3}, {4}};
int s = 0;
for (int i = 0; i < a.length; i++)
    for (int j = 0; j < a[0].length; j++)
        s += a[i][j];
System.out.println(s);`,
      options: ['Prints 10', 'Prints 6', 'ArrayIndexOutOfBoundsException at runtime', 'Prints 5'], answer: 2,
      explanation: 'The inner loop always runs to a[0].length (3). For i = 1, row {4} has only index 0, so a[1][1] throws.',
      whyWrong: ['10 would need the loop to use a[i].length.', 'The loop does not stop after row 0.', '', 'The exception happens before anything is printed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[][] a = new int[][]{ {1}, null, {2, 3} };
System.out.println(a.length + " " + Arrays.deepToString(a));`,
      options: ['Compilation error', '2 [[1], [2, 3]]', 'NullPointerException', '3 [[1], null, [2, 3]]'], answer: 3,
      explanation: 'null is a legal value for a row. The outer array still has 3 slots, and deepToString prints null for the missing row.',
      whyWrong: ['null is allowed as an element of an int[][] initializer.', 'The null slot still counts toward length.', 'deepToString handles null elements safely.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the main advantage of a jagged array over a rectangular one?',
      options: ['It is always faster to access', 'It saves memory when rows naturally have different sizes, such as triangular data or a variable number of items per group', 'It allows negative indexes', 'It is required for Arrays.sort to work'], answer: 1,
      explanation: 'Each row is allocated with exactly the size it needs, avoiding the empty slots of a rectangle sized for the longest row.',
      whyWrong: ['Access speed is about the same; the benefit is memory and modelling.', '', 'Java arrays never allow negative indexes.', 'Arrays.sort works on any 1D array, including each row.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How many array objects are created by new int[3][]?',
      options: ['3 int arrays', '4 objects (1 outer + 3 rows)', '1 object: the outer array, holding 3 null references', '0 objects until a row is used'], answer: 2,
      explanation: 'Only the outer array is allocated. Rows exist only after you assign arr[i] = new int[...]. Compare: new int[3][4] creates 4 objects.',
      whyWrong: ['No row arrays are created by this expression.', 'That is what new int[3][4] creates.', '', 'The outer array is created immediately when the line runs.'],
    },
  ],
  keyDefinitions: [
    { term: 'Jagged (ragged) array', meaning: 'A 2D array whose rows have different lengths.' },
    { term: 'Outer array', meaning: 'The array of row references, arr; its length is the number of rows.' },
    { term: 'Row length', meaning: 'arr[i].length, which can differ for each row.' },
    { term: 'Null row', meaning: 'A slot in the outer array that has not been assigned a row; indexing into it throws NullPointerException.' },
    { term: 'Pascal\'s triangle', meaning: 'Triangle of numbers where each value is the sum of the two above it; a classic jagged array example.' },
  ],
  importantNotes: [
    'Only the first dimension is required: new int[3][] is valid, new int[][3] is not.',
    'new int[3][] creates one object; every row is null until created.',
    'Always use arr[i].length in the inner loop.',
    'Null row + index → NullPointerException. Existing row + bad index → ArrayIndexOutOfBoundsException.',
    'Arrays.deepToString prints null rows as null.',
  ],
  quickRevision: [
    'Jagged = array of arrays with unequal row lengths.',
    'Create: int[][] j = new int[n][]; j[i] = new int[len];',
    'Or: int[][] j = {{1}, {2, 3}, {4, 5, 6}};',
    'Traverse: for (int[] row : j) for (int v : row) ...',
    'Pascal\'s triangle: row i has i + 1 values; n(n + 1)/2 ints total.',
  ],
}
