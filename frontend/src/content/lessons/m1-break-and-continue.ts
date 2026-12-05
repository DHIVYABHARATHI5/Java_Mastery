import type { Lesson } from '../types'

export const breakAndContinue: Lesson = {
  slug: 'm1-break-and-continue',
  readMinutes: 14,
  kidExplanation:
    'Imagine you are eating grapes from a bowl one by one. If you find a bad grape, you throw it away and take the next one — that is "continue" (skip this one, keep going). If your mom calls "Dinner is ready!", you stop eating grapes completely and leave — that is "break" (stop the whole thing now).',
  simplerExplanation:
    'Think of a bus going from stop to stop. If nobody is waiting at a stop, the bus skips it and goes to the next stop — that is continue. If the bus breaks down, the whole trip ends right there — that is break. And if there are many buses in a convoy and the leader shouts "Everyone stop!", all of them stop — that is a labeled break, which stops an outer loop, not just the inner one.',
  definition:
    'break and continue are jump statements that change the normal flow of loops. break immediately exits the nearest enclosing loop or switch. continue skips the rest of the current iteration and moves to the next iteration of the nearest loop. Both can be used with a label (break outer; continue outer;) to act on an outer loop in nested loops.',
  why: [
    'Searching: once you find what you are looking for, break stops wasting time on the rest of the data.',
    'Filtering: continue lets you skip invalid or unwanted records cleanly without deep nested if blocks.',
    'Labeled break is the clean way to exit two nested loops at once (for example, searching a 2D grid).',
    'break is essential in a classic switch to stop fall-through.',
    'Interviewers test whether you know exactly which loop break/continue affect, especially in nested loops and switch.',
  ],
  realWorld: {
    title: 'Checking exam answer sheets',
    text: 'A teacher checks a pile of answer sheets. If a sheet has no name on it, she puts it aside and picks the next one (continue). If the bell rings, she stops checking completely (break). If she is checking pages inside each sheet and finds that the whole pile belongs to the wrong class, she stops checking all sheets at once, not just the current sheet (labeled break).',
  },
  internal: [
    'break without a label exits the innermost enclosing for, while, do-while or switch. Execution continues at the first statement after that loop or switch.',
    'continue without a label jumps to the next iteration of the innermost loop. In a for loop, the update part (i++) still runs before the condition is checked again. In a while loop, it jumps straight to the condition — so if the increment is after continue, you may get an infinite loop.',
    'A label is an identifier followed by a colon placed before a statement, e.g. outer: for (...). break outer; exits the labeled statement. continue outer; jumps to the next iteration of the labeled loop.',
    'continue can only be used inside a loop. break can be used in a loop, a switch, or (with a label) any labeled block.',
    'Inside a switch that is inside a loop, a plain break exits only the switch, not the loop. Use a label to exit the loop.',
    'If break or continue is inside a try block that has a finally, the finally block still runs before the jump happens.',
    'Java has no goto. Labeled break/continue are the structured replacement — they can only jump out of enclosing blocks, never into them.',
  ],
  syntax: {
    code: `for (int i = 0; i < n; i++) {
    if (skipThis) continue;     // go to next iteration
    if (done) break;            // leave the loop
}

outer:                          // label
for (int i = 0; i < rows; i++) {
    for (int j = 0; j < cols; j++) {
        if (found) break outer;      // leave BOTH loops
        if (skipRow) continue outer; // next i
    }
}`,
    note: 'Labels are usually written in lower case (outer, search) and placed on the line just before the loop.',
  },
  example: {
    title: 'Processing orders with break, continue and labels',
    code: `public class BreakContinueDemo {
    public static void main(String[] args) {
        int[] orders = {101, 0, 205, -1, 330};
        for (int id : orders) {
            if (id == 0) {
                System.out.println("Skipping invalid order");
                continue;
            }
            if (id < 0) {
                System.out.println("End marker found, stopping");
                break;
            }
            System.out.println("Processing order " + id);
        }

        outer:
        for (int i = 1; i <= 3; i++) {
            for (int j = 1; j <= 3; j++) {
                if (j == 2) {
                    continue outer;
                }
                if (i == 3) {
                    break outer;
                }
                System.out.println("i=" + i + " j=" + j);
            }
        }
        System.out.println("Done");
    }
}`,
    output: `Processing order 101
Skipping invalid order
Processing order 205
End marker found, stopping
i=1 j=1
i=2 j=1
Done`,
    lineByLine: [
      { lines: '3', text: 'An array of order IDs. 0 means an invalid order and -1 is an "end of data" marker.' },
      { lines: '4', text: 'A for-each loop visits each order ID.' },
      { lines: '5-8', text: 'For an invalid order (0), print a message and continue — the rest of the body (line 13) is skipped and the loop moves to the next ID.' },
      { lines: '9-12', text: 'When the end marker (-1) is found, break exits the loop immediately. Order 330 is never processed.' },
      { lines: '13', text: 'Only valid orders reach this line.' },
      { lines: '16', text: 'outer: is a label attached to the outer for loop.' },
      { lines: '19-21', text: 'When j reaches 2, continue outer skips the rest of the inner loop AND moves to the next i. So for each i, only j = 1 is printed.' },
      { lines: '22-24', text: 'When i is 3, break outer exits both loops at once.' },
      { lines: '25', text: 'Reached only when j is 1 and i is not 3, so it prints "i=1 j=1" and "i=2 j=1".' },
      { lines: '28', text: 'Runs after the labeled loop ends.' },
    ],
  },
  execution: [
    'id = 101: not 0, not negative → "Processing order 101".',
    'id = 0: continue → "Skipping invalid order", line 13 is skipped.',
    'id = 205 → "Processing order 205".',
    'id = -1: break → "End marker found, stopping". The loop ends; 330 is never visited.',
    'Labeled loop, i = 1, j = 1: j == 2 is false, i == 3 is false → prints "i=1 j=1".',
    'i = 1, j = 2: continue outer → jump to i = 2.',
    'i = 2, j = 1 → prints "i=2 j=1". j = 2 → continue outer → i = 3.',
    'i = 3, j = 1: j == 2 false, i == 3 true → break outer. Both loops end. "Done" is printed.',
  ],
  diagram: {
    title: 'Where break and continue jump to',
    ascii: `  outer: for (i ...) {  <───────────────── continue outer
             for (j ...) {  <────────── continue
                 ...
                 continue;        ──┘ (next j)
                 continue outer;  ──┘ (next i)
                 break;           ──┐ (leave inner loop)
                 break outer;     ──┼──┐ (leave both loops)
             }                      │  │
             // after inner loop <──┘  │
         }                             │
         // after outer loop  <────────┘`,
  },
  mistakes: [
    { mistake: 'Expecting break inside a switch to also exit the surrounding loop.', fix: 'break exits only the nearest loop or switch. Use a labeled break (break loopName;) or a flag/return to exit the loop.' },
    { mistake: 'Placing the increment after continue in a while loop, causing an infinite loop.', fix: 'Increment before continue, or use a for loop where the update always runs.' },
    { mistake: 'Using continue inside a switch that is not in a loop.', fix: 'continue is only valid inside loops; the compiler reports "continue outside of loop".' },
    { mistake: 'Writing code right after break or continue in the same block.', fix: 'That code can never run, so the compiler reports "unreachable statement". Remove it or move it before the jump.' },
    { mistake: 'Overusing labels and jumps, making code hard to follow.', fix: 'Often a separate method with return is cleaner than a labeled break. Use labels only for genuine nested-loop exits.' },
  ],
  realTimeUsage: [
    'Linear search: loop through customers and break as soon as the matching ID is found.',
    'Data import jobs: continue past blank or invalid rows in a CSV file and log them.',
    'Searching a 2D grid (seat booking, matrix, game board) and using break outer when a match is found.',
    'Menu loops: while (true) { read choice; if (choice == 0) break; ... }.',
    'Retry loops: break out once an API call succeeds.',
  ],
  interview: [
    {
      q: 'What is the difference between break and continue?',
      a: 'break stops the loop completely and control goes to the first statement after the loop. continue stops only the current iteration and goes to the next one (in a for loop, the update i++ runs first). break can also be used in switch; continue can only be used in loops.',
      followUps: ['What is the difference between break and return?', 'Can break be used in an if statement that is not in a loop?'],
    },
    {
      q: 'What is a labeled break and when would you use it?',
      a: 'A labeled break (break label;) exits the loop or block marked with that label, not just the innermost loop. It is used in nested loops — for example, when searching a 2D array, once the element is found you want to exit both loops. Without a label you would need a boolean flag checked in the outer loop.',
      followUps: ['Does Java support goto?', 'How would you rewrite it without labels? (Extract a method and return.)'],
    },
    {
      q: 'Does a finally block run if break or continue is used inside try?',
      a: 'Yes. When break, continue or return leaves a try block, the finally block runs first, then the jump completes. Only System.exit() or the JVM crashing prevents finally from running.',
      followUps: ['What happens if finally also contains a return?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `for (int i = 1; i <= 5; i++) {
    if (i == 3) break;
    System.out.print(i + " ");
}`,
      options: ['1 2', '1 2 3', '1 2 4 5', '3 4 5'], answer: 0,
      explanation: 'When i becomes 3, break exits the loop before printing. Only 1 and 2 are printed.',
      whyWrong: ['', 'break runs before the print for i = 3.', 'That is what continue would print, not break.', 'Printing stops at 3, it does not start there.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `for (int i = 1; i <= 5; i++) {
    if (i == 3) continue;
    System.out.print(i + " ");
}`,
      options: ['1 2', '1 2 3 4 5', '1 2 4 5', '3'], answer: 2,
      explanation: 'continue skips only the iteration where i is 3. All other values are printed.',
      whyWrong: ['That is the break behaviour; continue does not exit the loop.', 'i = 3 is skipped by continue.', '', 'continue skips 3, it does not print only 3.'],
    },
    {
      difficulty: 'BASIC', question: 'Where can an unlabeled break statement be used?',
      options: ['Only inside if statements', 'Inside loops and switch statements', 'Only inside switch statements', 'Anywhere in a method'], answer: 1,
      explanation: 'An unlabeled break exits the nearest for, while, do-while or switch.',
      whyWrong: ['An if alone (not in a loop/switch) cannot contain break.', '', 'break is also very common in loops.', 'Outside a loop/switch the compiler reports "break outside switch or loop".'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (j == 1) break outer;
        System.out.print(i + "" + j + " ");
    }
}`,
      options: ['00 10 20', '00 01 02', '00 10', '00'], answer: 3,
      explanation: 'Only i = 0, j = 0 is printed. At j = 1, break outer exits both loops.',
      whyWrong: ['That would happen with a plain break (exits only the inner loop).', 'The inner loop stops at j = 1.', 'The outer loop never reaches i = 1.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code runs?',
      code: `int i = 0;
while (i < 5) {
    if (i == 2) continue;
    System.out.print(i + " ");
    i++;
}`,
      options: ['Prints 0 1 3 4', 'Prints 0 1 2 3 4', 'Prints 0 1 and then loops forever', 'Compilation error'], answer: 2,
      explanation: 'When i is 2, continue jumps back to the condition without running i++. i stays 2 forever, so the program hangs after printing "0 1 ".',
      whyWrong: ['In a while loop, continue skips the i++ below it, so i never reaches 3.', 'continue prevents 2 from being printed, and the loop then gets stuck.', '', 'The code is valid; the bug appears only at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `for (int i = 0; i < 3; i++) {
    switch (i) {
        case 1: break;
        default: System.out.print(i + " ");
    }
}`,
      options: ['0', '0 2', '0 1 2', 'Nothing'], answer: 1,
      explanation: 'break inside the switch exits only the switch, not the for loop. So i = 1 prints nothing, but the loop continues to i = 2.',
      whyWrong: ['The break does not stop the for loop.', '', 'case 1 breaks before reaching default, so 1 is not printed.', 'i = 0 and i = 2 go to default and print.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `outer:
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == i) continue outer;
        System.out.print(i + "" + j + " ");
    }
}`,
      options: ['12 13 23', '21 31 32', '11 22 33', '21 32'], answer: 1,
      explanation: 'For each i, the inner loop prints until j equals i, then moves to the next i. i=1: nothing. i=2: "21". i=3: "31 32".',
      whyWrong: ['Those are pairs with j > i; the loop stops before j reaches i.', '', 'Pairs with j == i are exactly the ones skipped.', '31 is printed before j reaches 3.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `block: {
    System.out.print("A");
    if (true) break block;
    System.out.print("B");
}
System.out.print("C");`,
      options: ['ABC', 'Compilation error', 'A', 'AC'], answer: 3,
      explanation: 'A labeled break can exit any labeled block, not just loops. "A" is printed, break block skips "B", then "C" is printed. if (true) is intentionally not treated as unreachable code by the compiler.',
      whyWrong: ['break block skips the print of B.', 'Labeled break works on any labeled block.', 'The code after the block still runs.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `for (int i = 0; i < 3; i++) {
    try {
        if (i == 1) continue;
        System.out.print(i + " ");
    } finally {
        System.out.print("F ");
    }
}`,
      options: ['0 F F 2 F', '0 F 2 F', '0 2 F', '0 F 1 F 2 F'], answer: 0,
      explanation: 'finally always runs, even when continue leaves the try block. i=0: "0 F ", i=1: only "F ", i=2: "2 F ".',
      whyWrong: ['', 'finally also runs when continue is executed for i = 1.', 'finally runs in every iteration, not once at the end.', 'continue skips printing 1.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens when this code is compiled?',
      code: `int x = 2;
switch (x) {
    case 2:
        System.out.println("Two");
        continue;
}`,
      options: ['Prints Two', 'Prints Two forever', 'Compilation error: continue outside of loop', 'Runtime exception'], answer: 2,
      explanation: 'continue only makes sense inside a loop. A switch is not a loop, so the compiler rejects it.',
      whyWrong: ['The code does not compile.', 'There is no loop to repeat.', '', 'The problem is caught at compile time.'],
    },
  ],
  keyDefinitions: [
    { term: 'break', meaning: 'Exits the nearest enclosing loop or switch immediately.' },
    { term: 'continue', meaning: 'Skips the rest of the current iteration and starts the next one.' },
    { term: 'Label', meaning: 'A name followed by a colon (outer:) placed before a loop or block.' },
    { term: 'Labeled break', meaning: 'break label; — exits the labeled loop/block, even from inside nested loops.' },
    { term: 'Labeled continue', meaning: 'continue label; — jumps to the next iteration of the labeled loop.' },
  ],
  importantNotes: [
    'break inside a switch inside a loop exits only the switch.',
    'In a while loop, continue skips any increment written after it.',
    'continue cannot be used outside loops; break needs a loop, switch or labeled block.',
    'finally blocks still run when break/continue leave a try.',
    'Java has no goto; labeled jumps can only exit enclosing blocks.',
  ],
  quickRevision: [
    'break = stop the loop; continue = skip to the next iteration.',
    'Labels: outer: for (...) { ... break outer; / continue outer; }',
    'break is also used to stop switch fall-through.',
    'Prefer a method with return over complex labeled jumps.',
  ],
}
