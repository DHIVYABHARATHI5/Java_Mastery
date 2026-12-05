import type { Lesson } from '../types'

export const twoDimensionalArrays: Lesson = {
  slug: 'm3-two-dimensional-arrays',
  javaVersion: '17+',
  readMinutes: 22,
  kidExplanation:
    'Look at a chocolate bar with little squares: 2 rows and 3 columns. To point at one square you need two numbers: which row, and which column in that row. "Row 1, column 2" is the last square of the bottom row (remember, Java counts from 0). A two-dimensional array is that chocolate bar for data. And here is a secret: Java actually builds it as a box of rows, where each row is its own little strip of squares.',
  simplerExplanation:
    'Think of a classroom seating chart: rows of benches, and seats on each bench. To find Ravi you say "row 2, seat 1". In Java that is seats[2][1]: first the row, then the seat. Another example: a block of flats. The building (outer array) has floors (rows). Each floor is a corridor of flats (an inner 1D array). To deliver a parcel, you first go to the floor, then to the flat number on that floor. A 2D array works the same way: an array of floors, where each floor is an array of flats.',
  definition:
    'A two-dimensional (2D) array in Java is an array whose elements are themselves arrays: int[][] m is an "array of int arrays". It is used to represent tables and matrices, and each element is accessed with two indexes, m[row][col]. new int[r][c] creates one outer array of length r plus r separate inner arrays of length c. m.length gives the number of rows and m[i].length gives the number of columns in row i.',
  why: [
    'Tables and grids are everywhere: marks of many students in many subjects, seats in a theatre, pixels in an image, cells in a spreadsheet, a chess or tic-tac-toe board.',
    'Matrix operations (addition, multiplication, transpose, rotation) are classic interview and coding-test questions.',
    'Dynamic programming problems (longest common subsequence, knapsack, grid paths) store their results in a 2D table.',
    'Understanding that Java builds a 2D array as an "array of arrays" explains m.length vs m[0].length, row swapping, shared rows, and why rows can even have different lengths (the next lesson, jagged arrays).',
  ],
  realWorld: {
    title: 'An Excel sheet of student marks',
    text: 'Rows are students and columns are subjects. marks[2][1] means "third student, second subject". The teacher adds up each row to get a student\'s total (row-wise traversal) and adds up each column to get the class average for a subject (column-wise traversal). Turning the sheet so subjects become rows and students become columns is exactly a matrix transpose.',
  },
  internal: [
    'Java does not have true multi-dimensional arrays like C\'s int m[2][3] stored as one block. It has arrays of arrays. int[][] m = new int[2][3]; creates 3 objects: one outer array of 2 references, and two int[] rows of 3 ints each.',
    'The outer array\'s slots hold references to row arrays. Each row is contiguous in memory, but different rows can be anywhere on the Heap.',
    'm.length is the number of rows (length of the outer array). m[i].length is the length of row i. For a rectangular matrix, every row has the same length, so m[0].length is commonly used as "number of columns".',
    'm[i][j] is evaluated in two steps: m[i] fetches the reference to row i (bounds-checked against m.length), then [j] reads element j of that row (bounds-checked against m[i].length).',
    'Because m[i] is a normal int[], you can pass a single row to a method expecting int[], swap two rows by swapping references, or accidentally make two rows share the same array (m[1] = m[0]).',
    'Row-by-row traversal (outer loop on i, inner loop on j) walks along each contiguous row, which is friendly to the CPU cache. Column-by-column traversal jumps between rows for every element and is noticeably slower on large matrices.',
    'Arrays.toString(m) prints the row references (like [[I@1b6d3586, ...]); Arrays.deepToString(m) walks into nested arrays and prints the actual values. Similarly use Arrays.deepEquals for content comparison.',
    'clone() on a 2D array is shallow: you get a new outer array, but its rows are the same row objects. A deep copy must clone each row.',
  ],
  syntax: {
    code: `// Declaration (int[][] m is the preferred style)
int[][] m;

// Create 2 rows x 3 columns, all zeros
int[][] grid = new int[2][3];

// Create and fill with a nested initializer
int[][] a = {
    {1, 2, 3},     // row 0
    {4, 5, 6}      // row 1
};

// Access: first row index, then column index
a[1][2] = 60;
int rows = a.length;        // 2
int cols = a[0].length;     // 3

// Nested loops: outer = rows, inner = columns
for (int i = 0; i < a.length; i++) {
    for (int j = 0; j < a[i].length; j++) {
        System.out.print(a[i][j] + " ");
    }
    System.out.println();
}

// Print the whole matrix
System.out.println(Arrays.deepToString(a));`,
    note: 'Read m[i][j] as "row i, column j". Use a[i].length in the inner loop so it also works for non-rectangular arrays.',
  },
  example: {
    title: 'Matrix addition, transpose and multiplication',
    code: `import java.util.Arrays;

public class MatrixDemo {
    public static void main(String[] args) {
        int[][] a = {
            {1, 2, 3},
            {4, 5, 6}
        };
        int[][] b = {
            {7, 8},
            {9, 10},
            {11, 12}
        };
        int[][] c = {
            {10, 20, 30},
            {40, 50, 60}
        };
        int rows = a.length, cols = a[0].length;
        System.out.println("a is " + rows + " x " + cols + ", a[1][2] = " + a[1][2]);

        int[][] sum = new int[rows][cols];
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                sum[i][j] = a[i][j] + c[i][j];
            }
        }
        System.out.println("a + c = " + Arrays.deepToString(sum));

        int[][] t = new int[cols][rows];
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                t[j][i] = a[i][j];
            }
        }
        System.out.println("transpose(a) = " + Arrays.deepToString(t));

        int[][] product = new int[rows][b[0].length];
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < b[0].length; j++) {
                for (int k = 0; k < cols; k++) {
                    product[i][j] += a[i][k] * b[k][j];
                }
            }
        }
        System.out.println("a x b = " + Arrays.deepToString(product));
    }
}`,
    output: `a is 2 x 3, a[1][2] = 6
a + c = [[11, 22, 33], [44, 55, 66]]
transpose(a) = [[1, 4], [2, 5], [3, 6]]
a x b = [[58, 64], [139, 154]]`,
    lineByLine: [
      { lines: '5-8', text: 'A 2 x 3 matrix created with a nested initializer. Each inner {...} becomes one row array.' },
      { lines: '9-13', text: 'b is 3 x 2. Its row count (3) equals a\'s column count (3), so a x b is allowed.' },
      { lines: '14-17', text: 'c is 2 x 3, the same shape as a, so a + c is allowed.' },
      { lines: '18', text: 'a.length = number of rows (2). a[0].length = length of row 0 = number of columns (3).' },
      { lines: '19', text: 'a[1][2] means row 1, column 2: the last element of the second row, which is 6.' },
      { lines: '21', text: 'Result of addition has the same shape as the inputs: rows x cols.' },
      { lines: '22-26', text: 'Nested loops: outer loop picks a row, inner loop visits each column of that row. Each result cell is the sum of the matching cells.' },
      { lines: '27', text: 'Arrays.deepToString prints nested arrays with their values.' },
      { lines: '29', text: 'The transpose of a rows x cols matrix is cols x rows, so the dimensions are swapped.' },
      { lines: '30-34', text: 'Element at (i, j) moves to (j, i): rows become columns.' },
      { lines: '37', text: 'Product of (2 x 3) and (3 x 2) is 2 x 2: rows of a by columns of b.' },
      { lines: '38-44', text: 'Three loops: for each cell (i, j), k walks along row i of a and down column j of b, adding the products. This is O(n³) for square matrices.' },
      { lines: '45', text: 'Prints the 2 x 2 product.' },
    ],
  },
  execution: [
    'main() starts. a creates 3 objects: an outer array of 2 references plus two int[3] rows. b creates an outer array of 3 plus three int[2] rows. c is like a.',
    'rows = 2, cols = 3. a[1] fetches the second row {4, 5, 6}; [2] reads 6.',
    'sum = new int[2][3] creates an outer array and two zero-filled rows. The nested loops fill sum[0] = {11, 22, 33}, sum[1] = {44, 55, 66}.',
    't = new int[3][2]. For i=0: t[0][0]=1, t[1][0]=2, t[2][0]=3. For i=1: t[0][1]=4, t[1][1]=5, t[2][1]=6. So t = [[1, 4], [2, 5], [3, 6]].',
    'product = new int[2][2]. product[0][0] = 1*7 + 2*9 + 3*11 = 58; product[0][1] = 1*8 + 2*10 + 3*12 = 64.',
    'product[1][0] = 4*7 + 5*9 + 6*11 = 139; product[1][1] = 4*8 + 5*10 + 6*12 = 154.',
    'deepToString prints each result matrix row by row.',
  ],
  diagram: {
    title: 'int[][] a = new int[2][3]  →  an array of arrays',
    ascii: `   STACK            HEAP
  ┌────────┐      outer array (int[][], length 2)
  │ a ─────┼────▶ ┌──────────┐
  └────────┘      │ [0]  ────┼────▶ ┌───┬───┬───┐  row 0 (int[], length 3)
                  │          │      │ 1 │ 2 │ 3 │
                  │ [1]  ────┼──┐   └───┴───┴───┘
                  └──────────┘  │   ┌───┬───┬───┐  row 1 (int[], length 3)
                                └──▶│ 4 │ 5 │ 6 │
                                    └───┴───┴───┘
                                     [0] [1] [2]   ← column index

  a.length    = 2  (rows)          a[1]     = reference to row 1
  a[0].length = 3  (columns)       a[1][2]  = 6

  Logical view (table):      col0 col1 col2
                      row0 [  1    2    3  ]
                      row1 [  4    5    6  ]

  Objects created by new int[2][3]: 1 outer + 2 rows = 3 objects`,
  },
  mistakes: [
    { mistake: 'Mixing up the order: writing m[col][row].', fix: 'Always think "row first, then column": m[i][j] where i is the row.' },
    { mistake: 'Using m.length for the inner loop as well: for (j = 0; j < m.length; j++).', fix: 'm.length is the row count. The inner loop must use m[i].length (or m[0].length for rectangular matrices).' },
    { mistake: 'Printing a matrix with Arrays.toString(m) and seeing [[I@...].', fix: 'Use Arrays.deepToString(m), or loop over rows and use Arrays.toString(m[i]).' },
    { mistake: 'Copying with m.clone() and then being surprised when changing the copy changes the original.', fix: 'clone() copies only the outer array. Clone each row: copy[i] = m[i].clone().' },
    { mistake: 'Multiplying matrices without checking dimensions.', fix: 'A (r1 x c1) times B (r2 x c2) is valid only when c1 == r2. The result is r1 x c2.' },
    { mistake: 'Comparing two matrices with Arrays.equals(a, b).', fix: 'That compares row references. Use Arrays.deepEquals(a, b).' },
  ],
  realTimeUsage: [
    'Report and export code (CSV/Excel generation with libraries like Apache POI) often prepares data as rows and columns, a String[][] or Object[][], before writing cells.',
    'Image processing works on pixel grids, e.g. int[height][width] of RGB values from BufferedImage.',
    'Games and simulations store boards (tic-tac-toe, chess, Sudoku, seat-booking layouts) as char[][] or int[][].',
    'Dynamic programming solutions in algorithmic services (string similarity for fuzzy search, route costs) use a 2D dp table.',
    'Test data: JUnit 5 parameterized tests often build their argument sets as Object[][] or a Stream of rows.',
  ],
  interview: [
    {
      q: 'How is a 2D array stored in memory in Java?',
      a: 'As an array of arrays. The outer array holds references, one per row, and each row is a separate 1D array object on the Heap. new int[3][4] creates 4 objects: 1 outer array plus 3 row arrays of 4 ints. Each row is contiguous, but rows are not necessarily next to each other. This differs from C, where int m[3][4] is one contiguous block.',
      followUps: ['How many objects does new int[3][4] create?', 'What does m[1] return?', 'Why is row-wise traversal faster than column-wise?'],
    },
    {
      q: 'Write the logic to multiply two matrices. What is the time complexity?',
      a: 'Check that columns of A equal rows of B. Create result[rowsA][colsB]. For each i in rows of A and j in columns of B, sum A[i][k] * B[k][j] for k from 0 to colsA - 1. With three nested loops, multiplying two n x n matrices takes O(n³) time and O(n²) space for the result.',
      followUps: ['What happens if the dimensions do not match?', 'Can you transpose a square matrix in place?'],
    },
    {
      q: 'How do you print and compare 2D arrays?',
      a: 'Use Arrays.deepToString(m) to print and Arrays.deepEquals(a, b) to compare contents. Arrays.toString and Arrays.equals only look one level deep, so they print or compare the row references, not the numbers.',
      followUps: ['How do you deep copy a 2D array?', 'What would a == b compare?'],
    },
    {
      q: 'How do you rotate a square matrix by 90 degrees clockwise?',
      a: 'A common approach is two steps: transpose the matrix (swap m[i][j] with m[j][i] for j > i), then reverse each row. Both steps can be done in place, giving O(n²) time and O(1) extra space.',
      followUps: ['How would you rotate anticlockwise?', 'How do you print a matrix in spiral order?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How many int elements does new int[3][4] hold?',
      options: ['7', '12', '3', '4'], answer: 1,
      explanation: '3 rows, each with 4 columns: 3 × 4 = 12 elements.',
      whyWrong: ['The dimensions are multiplied, not added.', '', '3 is only the number of rows.', '4 is only the number of columns.'],
    },
    {
      difficulty: 'BASIC', question: 'For int[][] m = new int[3][4], what is m.length?',
      options: ['4', '12', '3', '7'], answer: 2,
      explanation: 'm.length is the length of the outer array, which is the number of rows.',
      whyWrong: ['4 is m[0].length, the number of columns.', 'length is not the total element count.', '', 'length never adds the dimensions.'],
    },
    {
      difficulty: 'BASIC', question: 'How do you access the element in the second row, third column of m?',
      options: ['m[1][2]', 'm[2][3]', 'm[2][1]', 'm[1, 2]'], answer: 0,
      explanation: 'Indexes start at 0: second row is index 1, third column is index 2. Row comes first.',
      whyWrong: ['', 'That is the third row and fourth column.', 'The row and column are swapped and still off by one.', 'Java does not use comma syntax for array indexes.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[][] m = {{1, 2}, {3, 4}, {5, 6}};
System.out.println(m.length + " " + m[0].length);`,
      options: ['2 3', '6 1', '3 3', '3 2'], answer: 3,
      explanation: 'There are 3 inner arrays (rows), each of length 2.',
      whyWrong: ['Rows and columns are swapped.', 'length is not the total count.', 'Each row has 2 elements, not 3.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this print?',
      code: `int[][] m = {{1, 2}, {3, 4}};
System.out.println(Arrays.toString(m));`,
      options: ['[[1, 2], [3, 4]]', '[1, 2, 3, 4]', 'Something like [[I@55f96302, [I@3d4eac69]', 'Compilation error'], answer: 2,
      explanation: 'Arrays.toString only goes one level deep, so it prints each row array\'s default toString(). Use Arrays.deepToString for values.',
      whyWrong: ['That is the output of Arrays.deepToString.', 'Nothing flattens the matrix.', '', 'Arrays.toString(Object[]) accepts an int[][], since int[] is an Object.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int s = 0;
for (int i = 0; i < m.length; i++) s += m[i][i];
System.out.println(s);`,
      options: ['15', '45', '12', '24'], answer: 0,
      explanation: 'm[i][i] is the main diagonal: 1 + 5 + 9 = 15.',
      whyWrong: ['', '45 is the sum of all elements.', '12 would mean a wrong cell was picked; the diagonal is 1, 5 and 9.', '24 is the sum of the last row (7 + 8 + 9), not the diagonal.'],
    },
    {
      difficulty: 'ADVANCED', question: 'When can matrix A be multiplied by matrix B (A × B)?',
      options: ['When A and B have the same number of rows', 'When the columns of A equal the rows of B; the result is rows(A) × cols(B)', 'Only when both are square', 'When the columns of A equal the columns of B'], answer: 1,
      explanation: 'Each result cell pairs a row of A with a column of B, so their lengths (cols of A, rows of B) must match.',
      whyWrong: ['Equal rows is the rule for addition shapes, not multiplication.', '', 'Non-square matrices can be multiplied, e.g. 2×3 by 3×2.', 'Columns of A must match rows of B, not columns.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `int[][] m = new int[2][2];
m[1] = m[0];
m[0][0] = 7;
System.out.println(m[1][0]);`,
      options: ['0', 'Compilation error', 'ArrayStoreException', '7'], answer: 3,
      explanation: 'm[1] = m[0] makes both outer slots point to the same row array. Writing through m[0] is visible through m[1].',
      whyWrong: ['Row 1 is no longer a separate array.', 'Assigning an int[] to m[1] is legal.', 'The types match (int[] into an int[][] slot).', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is traversing a large 2D array row by row usually faster than column by column?',
      options: ['Java stores 2D arrays column by column', 'There is never any difference', 'Each row is a contiguous array, so row-wise access uses the CPU cache well; column-wise access jumps to a different row object for each element', 'Column-wise loops are not allowed by the compiler'], answer: 2,
      explanation: 'Memory locality: consecutive elements in a row sit next to each other, and caches load nearby memory together.',
      whyWrong: ['Rows are the inner arrays, not columns.', 'On large arrays, cache misses make a measurable difference.', '', 'Both loop orders compile.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which code correctly makes a deep (independent) copy of int[][] m?',
      options: ['int[][] copy = m;', 'int[][] copy = m.clone();', 'int[][] copy = Arrays.copyOf(m, m.length);', 'Clone every row: copy[i] = m[i].clone() in a loop (or Arrays.stream(m).map(int[]::clone).toArray(int[][]::new))'], answer: 3,
      explanation: 'The row arrays must be copied too. clone() and copyOf only copy the outer array of references.',
      whyWrong: ['That copies only the reference to the same matrix.', 'Shallow: the new outer array shares the same rows.', 'Also shallow: it copies row references.', ''],
    },
  ],
  keyDefinitions: [
    { term: '2D array', meaning: 'An array whose elements are arrays; used for tables and matrices.' },
    { term: 'Row', meaning: 'One inner array, m[i].' },
    { term: 'Column', meaning: 'The j-th element of every row, m[0][j], m[1][j], ...' },
    { term: 'Rectangular matrix', meaning: 'A 2D array where every row has the same length.' },
    { term: 'Transpose', meaning: 'A new matrix where rows become columns: t[j][i] = m[i][j].' },
    { term: 'Arrays.deepToString', meaning: 'Prints nested arrays with their actual values.' },
    { term: 'Arrays.deepEquals', meaning: 'Compares nested arrays element by element at every level.' },
  ],
  importantNotes: [
    'Java 2D arrays are arrays of arrays, not one flat block of memory.',
    'm.length = rows; m[i].length = columns of row i.',
    'new int[r][c] creates 1 + r objects.',
    'Use deepToString / deepEquals for nested arrays.',
    'clone() of a 2D array is shallow; clone each row for a deep copy.',
    'Matrix multiplication needs cols(A) == rows(B); result is rows(A) × cols(B).',
  ],
  quickRevision: [
    'Access: m[row][col], both from 0.',
    'Traverse: outer loop over rows, inner loop up to m[i].length.',
    'Add: same shapes, cell by cell. Transpose: t[j][i] = m[i][j], shape swaps.',
    'Multiply: three loops, sum a[i][k] * b[k][j]; O(n³).',
    'Print with Arrays.deepToString(m).',
  ],
}
