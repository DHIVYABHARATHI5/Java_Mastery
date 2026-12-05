import type { Lesson } from '../types'

export const conditionalStatements: Lesson = {
  slug: 'm1-conditional-statements',
  javaVersion: '14+ for switch expressions',
  readMinutes: 18,
  kidExplanation:
    'Every morning your mom says: "If it is raining, take an umbrella. Otherwise, take a cap." You look outside and decide. A computer program also has to make choices like this. Conditional statements (if, else, switch) let the program look at something, ask a yes/no question, and pick which instructions to follow.',
  simplerExplanation:
    'Think of a road that splits into two. A signboard says "If you want the beach, go left. Else, go right." You follow only one road, never both. That is if-else. Now think of a lift (elevator) with buttons 1, 2, 3, 4: you press one number and the lift goes straight to that floor. That is switch — one value, many possible destinations.',
  definition:
    'Conditional statements control the flow of a program by executing a block of code only when a boolean condition is true. Java provides if, if-else, else-if ladders, nested if, the switch statement (with case labels, break and default) and, since Java 14, switch expressions that use -> labels and can return a value with yield.',
  why: [
    'Almost every business rule is a condition: "if balance is enough, allow withdrawal; else show an error".',
    'Without conditions, a program would do the same thing every time, no matter the input.',
    'switch makes code with many fixed choices (menu options, status codes, days) cleaner than a long else-if chain.',
    'Interviewers ask about switch fall-through, which types switch supports, and the new switch expressions in Java 14+.',
  ],
  realWorld: {
    title: 'An ATM machine',
    text: 'When you put your card in an ATM, it checks: if the PIN is wrong, show "Invalid PIN"; else if the balance is less than the amount, show "Insufficient funds"; else give the cash. Then it shows a menu: 1 = Withdraw, 2 = Balance, 3 = Mini statement. Pressing a number jumps to that option — that is a switch.',
  },
  internal: [
    'The condition inside if (...) must be a boolean expression. Java does not treat 0/1 as false/true like C does, so if (1) is a compile error.',
    'In an else-if ladder, conditions are checked from top to bottom. The first true condition runs, and the rest are skipped — even if they are also true.',
    'An else always belongs to the nearest unmatched if above it (the "dangling else" rule). Use braces {} to avoid confusion.',
    'A classic switch evaluates the expression once and jumps to the matching case label. Execution then continues downward through later cases ("fall-through") until it hits break or the end of the switch.',
    'default runs when no case matches. It can be placed anywhere, but it is usually last.',
    'switch works with byte, short, char, int, their wrapper classes, String (Java 7+) and enum. It does NOT work with long, float, double or boolean.',
    'switch on String uses hashCode() and then equals() internally. If the String is null, a NullPointerException is thrown.',
    'Switch expressions (Java 14+) use case X -> ... with no fall-through, allow multiple labels (case 1, 2 ->), return a value, and must be exhaustive (usually need default). A block on the right side returns its value with yield.',
  ],
  syntax: {
    code: `if (condition) {
    // runs when condition is true
} else if (otherCondition) {
    // runs when the first is false and this one is true
} else {
    // runs when all conditions are false
}

switch (value) {            // classic switch statement
    case 1:
        // ...
        break;              // stop here, no fall-through
    default:
        // ...
}

String size = switch (code) {   // switch expression (Java 14+)
    case 1, 2 -> "Small";
    case 3 -> "Medium";
    default -> {
        System.out.println("Unknown code");
        yield "Large";              // yield returns a value from a block
    }
};`,
    note: 'Always use braces {} with if/else, even for one line. Always ask yourself "do I need break?" in a classic switch.',
  },
  example: {
    title: 'Grade calculator with if, nested if, switch and a switch expression',
    code: `public class GradeCalculator {
    public static void main(String[] args) {
        int marks = 78;
        int attendance = 80;
        char grade;

        if (marks >= 90) {
            grade = 'A';
        } else if (marks >= 75) {
            grade = 'B';
        } else if (marks >= 50) {
            grade = 'C';
        } else {
            grade = 'F';
        }
        System.out.println("Grade: " + grade);

        if (grade != 'F') {
            if (attendance >= 75) {
                System.out.println("Allowed to sit for the final exam");
            } else {
                System.out.println("Low attendance - not allowed");
            }
        }

        switch (grade) {
            case 'A':
            case 'B':
                System.out.println("Eligible for scholarship");
                break;
            case 'C':
                System.out.println("Passed");
                break;
            default:
                System.out.println("Try again next term");
        }

        String day = "SUN";
        switch (day) {
            case "SAT":
            case "SUN":
                System.out.println(day + " is a holiday");
                break;
            default:
                System.out.println(day + " is a working day");
        }

        int month = 2;
        int days = switch (month) {
            case 2 -> 28;
            case 4, 6, 9, 11 -> 30;
            default -> {
                System.out.println("Checking a 31-day month");
                yield 31;
            }
        };
        System.out.println("Days in month " + month + ": " + days);
    }
}`,
    output: `Grade: B
Allowed to sit for the final exam
Eligible for scholarship
SUN is a holiday
Days in month 2: 28`,
    lineByLine: [
      { lines: '3-5', text: 'Stores marks and attendance. grade is declared but not yet given a value.' },
      { lines: '7-15', text: 'An else-if ladder. 78 >= 90 is false, 78 >= 75 is true, so grade = \'B\' and the remaining checks are skipped.' },
      { lines: '16', text: 'Prints "Grade: B".' },
      { lines: '18-24', text: 'A nested if: the inner check on attendance only happens when the outer condition (grade is not F) is true. 80 >= 75, so the student is allowed.' },
      { lines: '26-36', text: 'A classic switch on a char. case \'A\' has no statements, so it falls through to case \'B\' — both grades share the same message. break stops the switch.' },
      { lines: '38-46', text: 'A switch on a String (Java 7+). "SUN" matches case "SUN", which shares its code with "SAT" through fall-through.' },
      { lines: '48-56', text: 'A switch expression (Java 14+). Each -> label gives a value directly with no break needed. case 4, 6, 9, 11 groups several labels. The default block uses yield to return 31.' },
      { lines: '57', text: 'month is 2, so days = 28 and the default block is never run.' },
    ],
  },
  execution: [
    'main starts. marks = 78, attendance = 80.',
    'Line 7: 78 >= 90 is false → jump to line 9. 78 >= 75 is true → grade = \'B\'. Lines 11-14 are skipped.',
    'Line 18: \'B\' != \'F\' is true, so enter the block. Line 19: 80 >= 75 is true → print the "Allowed" message.',
    'Line 26: switch evaluates grade once (\'B\') and jumps directly to case \'B\'. It prints the scholarship message and break exits the switch.',
    'Line 39: switch on "SUN" — Java computes its hashCode, finds the matching case, confirms with equals(), and prints "SUN is a holiday".',
    'Line 49: the switch expression matches case 2 and evaluates to 28, which is stored in days.',
    'Line 57 prints the result and main ends.',
  ],
  diagram: {
    title: 'else-if ladder vs switch fall-through',
    ascii: `   else-if ladder                 classic switch (value = 2)
   ──────────────                 ──────────────────────────
   [marks>=90]--yes--> A          case 1:  print "One"
       | no                       case 2:  print "Two"   <-- jump here
   [marks>=75]--yes--> B  STOP    case 3:  print "Three" <-- falls through
       | no                                break;        <-- stops here
   [marks>=50]--yes--> C          default: print "Other"
       | no
       +-------------> F          Output: Two Three

   switch expression (Java 14+):  case 2 -> "Two";   no fall-through`,
  },
  mistakes: [
    { mistake: 'Forgetting break in a classic switch, so the next cases also run.', fix: 'Add break at the end of each case, or use the arrow form (case X ->) which never falls through.' },
    { mistake: 'Writing if (x = 5) instead of if (x == 5).', fix: '= is assignment. For an int this is a compile error; for a boolean variable (if (flag = true)) it silently compiles and is always true. Use ==, or just if (flag).' },
    { mistake: 'Putting a semicolon after if: if (age > 18); { ... }', fix: 'The ; ends the if with an empty statement, so the block always runs. Remove the semicolon.' },
    { mistake: 'Comparing Strings with == inside if.', fix: 'Use "YES".equals(input). Putting the literal first also avoids NullPointerException when input is null.' },
    { mistake: 'Ordering else-if conditions wrongly, e.g. checking marks >= 50 before marks >= 90.', fix: 'Check the most specific (highest) condition first, because only the first true branch runs.' },
    { mistake: 'Using switch on a long or double value.', fix: 'switch supports int-like types, String and enum only. Use if-else for long, float, double and boolean.' },
  ],
  realTimeUsage: [
    'Login flows: if the password is wrong show an error, else if the account is locked show a message, else log in.',
    'Order status handling: switch (status) { case PLACED, SHIPPED, DELIVERED, CANCELLED } using an enum.',
    'REST APIs: return 404 if the record is not found, 403 if the user has no access, else 200 with the data.',
    'Pricing rules: if the cart total is above a limit, apply free delivery; nested ifs for member discounts.',
    'Command menus in CLI tools: switch on the user\'s menu choice.',
  ],
  interview: [
    {
      q: 'What is fall-through in a switch statement?',
      a: 'In a classic switch, after the matching case runs, execution continues into the next case labels until a break (or the end of the switch) is reached. This is called fall-through. It is useful when several values share the same code (case \'A\': case \'B\': ...), but it is a common bug when break is forgotten. The arrow form (case X ->) introduced in Java 14 never falls through.',
      followUps: ['Is break needed after default?', 'Can you have two case labels with the same value? (No — compile error.)'],
    },
    {
      q: 'Which data types can be used in a switch?',
      a: 'byte, short, char, int, their wrappers (Byte, Short, Character, Integer), String (since Java 7) and enum. long, float, double and boolean are not allowed. Since Java 21, pattern matching for switch also allows any reference type with type patterns.',
      followUps: ['Why is long not allowed?', 'What happens if the String passed to switch is null?'],
    },
    {
      q: 'What is the difference between a switch statement and a switch expression?',
      a: 'A switch statement only executes code; a switch expression (standard since Java 14) produces a value that can be assigned or returned. Switch expressions use case X -> with no fall-through, allow comma-separated labels, must be exhaustive (cover every possible value, usually with default), and use yield to return a value from a block of code.',
      followUps: ['What is the difference between yield and return?', 'Can you use the arrow syntax in a switch statement too? (Yes.)'],
    },
    {
      q: 'When would you choose switch over if-else?',
      a: 'Use switch when comparing one variable against many fixed constant values (menu choices, enum states, status codes) — it is easier to read and the compiler can optimise it with a jump table. Use if-else for ranges (marks >= 75), for complex conditions with && / ||, or for types switch does not support.',
      followUps: ['What is a tableswitch / lookupswitch in bytecode?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What happens when this code is compiled?',
      code: `int x = 10;
if (x = 5) {
    System.out.println("Five");
}`,
      options: ['Prints Five', 'Prints nothing', 'Compilation error', 'Runtime exception'], answer: 2,
      explanation: 'x = 5 is an assignment whose result is an int. Java requires a boolean in if, so this fails with "incompatible types: int cannot be converted to boolean".',
      whyWrong: ['Java does not treat a non-zero int as true like C does.', 'The code never runs because it does not compile.', '', 'The error is caught at compile time, not runtime.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `int n = 15;
if (n > 10) {
    System.out.println("A");
} else if (n > 5) {
    System.out.println("B");
} else {
    System.out.println("C");
}`,
      options: ['A', 'A and B', 'B', 'C'], answer: 0,
      explanation: 'The first true condition (n > 10) runs and the rest of the ladder is skipped, even though n > 5 is also true.',
      whyWrong: ['', 'Only one branch of an else-if ladder ever runs.', 'n > 5 is never checked because n > 10 was already true.', 'C runs only when all conditions are false.'],
    },
    {
      difficulty: 'BASIC', question: 'Which type can NOT be used as a switch selector?',
      options: ['int', 'String', 'enum', 'long'], answer: 3,
      explanation: 'switch supports byte, short, char, int (and wrappers), String and enum. long is not supported.',
      whyWrong: ['int is the most common switch type.', 'String is allowed since Java 7.', 'enum is allowed and very common.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int day = 2;
switch (day) {
    case 1: System.out.print("One ");
    case 2: System.out.print("Two ");
    case 3: System.out.print("Three ");
            break;
    default: System.out.print("Other");
}`,
      options: ['Two', 'Two Three', 'Two Three Other', 'One Two Three'], answer: 1,
      explanation: 'Execution jumps to case 2, prints "Two ", falls through to case 3 (no break), prints "Three ", then break stops the switch.',
      whyWrong: ['There is no break after case 2, so it falls through.', '', 'The break after case 3 stops before default.', 'Execution starts at the matching case, not at the top.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int a = 5;
if (a > 10)
    if (a > 20)
        System.out.println("X");
else
    System.out.println("Y");`,
      options: ['X', 'Y', 'Nothing is printed', 'Compilation error'], answer: 2,
      explanation: 'The else belongs to the nearest if (a > 20), not the outer one — indentation does not matter. Since a > 10 is false, the whole inner if-else is skipped.',
      whyWrong: ['a is not greater than 20.', 'The else is attached to the inner if, which never runs.', '', 'This "dangling else" code is legal Java.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int k = 5;
switch (k) {
    default: System.out.print("D ");
    case 1:  System.out.print("One ");
             break;
    case 2:  System.out.print("Two ");
}`,
      options: ['D', 'D One', 'D One Two', 'Compilation error'], answer: 1,
      explanation: 'No case matches 5, so execution jumps to default. default has no break, so it falls through into case 1, prints "One " and then breaks.',
      whyWrong: ['default does not stop by itself; it falls through.', '', 'The break after case 1 stops before case 2.', 'default may appear anywhere in a switch.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed? (Java 14+)',
      code: `int code = 3;
String s = switch (code) {
    case 1, 2 -> "Low";
    case 3 -> {
        String t = "Mid";
        yield t + "!";
    }
    default -> "High";
};
System.out.println(s);`,
      options: ['Mid', 'High', 'Mid!', 'Compilation error'], answer: 2,
      explanation: 'code is 3, so the block for case 3 runs and yield returns "Mid!" as the value of the switch expression.',
      whyWrong: ['The yielded value is t + "!", not just t.', 'Arrow cases do not fall through into default.', '', 'yield inside a block is the correct way to return a value from a switch expression.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this code runs?',
      code: `String cmd = null;
switch (cmd) {
    case "start": System.out.println("Starting"); break;
    default:      System.out.println("Unknown");
}`,
      options: ['Prints Unknown', 'Prints nothing', 'Compilation error', 'Throws NullPointerException'], answer: 3,
      explanation: 'A switch on a String calls cmd.hashCode() internally. With null, this throws NullPointerException — default does not catch null (unless you write case null in Java 21+).',
      whyWrong: ['default does not handle null in a classic switch.', 'The program crashes before any case is checked.', 'switch on String is valid since Java 7.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed? (Java 14+)',
      code: `int n = 1;
switch (n) {
    case 1 -> System.out.print("One ");
    case 2 -> System.out.print("Two ");
    default -> System.out.print("Other");
}`,
      options: ['One Two Other', 'One', 'One Two', 'Compilation error'], answer: 1,
      explanation: 'With arrow labels there is no fall-through. Only the matching case runs, so just "One " is printed — no break needed.',
      whyWrong: ['That would be classic fall-through, which arrows do not have.', '', 'Arrow cases never continue into the next case.', 'Arrow labels can be used in switch statements, not only in expressions.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What happens when this Java 17 code is compiled?',
      code: `int level = 2;
String name = switch (level) {
    case 1 -> "Junior";
    case 2 -> "Senior";
};`,
      options: ['name is "Senior"', 'Compilation error: the switch expression does not cover all possible values', 'name is null', 'Throws an exception at runtime'], answer: 1,
      explanation: 'A switch expression must be exhaustive. An int has many possible values, so without default the compiler rejects it.',
      whyWrong: ['It would be "Senior" only after adding default.', '', 'Switch expressions never silently produce null for missing cases.', 'The problem is detected at compile time.'],
    },
  ],
  keyDefinitions: [
    { term: 'Condition', meaning: 'An expression that evaluates to true or false.' },
    { term: 'else-if ladder', meaning: 'A chain of if / else if / else where only the first true branch runs.' },
    { term: 'Nested if', meaning: 'An if statement placed inside another if or else block.' },
    { term: 'Fall-through', meaning: 'In a classic switch, continuing into the next case because there is no break.' },
    { term: 'Switch expression', meaning: 'A switch (Java 14+) that produces a value, using -> labels and yield.' },
    { term: 'yield', meaning: 'Returns a value from a block inside a switch expression.' },
  ],
  importantNotes: [
    'The if condition must be boolean; Java has no "truthy" ints.',
    'Only the first true branch in an else-if ladder runs.',
    'else pairs with the nearest unmatched if — always use braces.',
    'switch on String throws NullPointerException for null.',
    'Arrow-form switch (->) never falls through; switch expressions must be exhaustive.',
  ],
  quickRevision: [
    'if → if-else → else-if ladder → nested if.',
    'switch types: byte, short, char, int, wrappers, String, enum (not long/float/double/boolean).',
    'Classic switch: case + break; missing break = fall-through; default runs when nothing matches.',
    'Java 14+: case A, B -> value; yield for blocks; must be exhaustive.',
  ],
}
