import type { Lesson } from '../types'

export const stack: Lesson = {
  slug: 'm4-stack',
  javaVersion: 'Java 1.0+ (legacy class; ArrayDeque recommended since Java 6)',
  readMinutes: 20,
  kidExplanation:
    'Think of a pile of plates in the kitchen. When you wash a plate, you put it on TOP of the pile. When you need a plate, you take it from the TOP. The plate you put last is the plate you take first. You never pull a plate from the bottom, or the pile would crash! A Stack in Java works just like that pile of plates: Last In, First Out.',
  simplerExplanation:
    'Imagine stacking books on your desk: Maths, then Science, then English on top. To read Maths, you must first lift English, then Science. The last book you put down is the first one you can pick up. Another example: the Undo button in a drawing app. Every action you do is placed on top of a pile. Undo takes away the LAST thing you did, then the one before that, and so on. That is a stack: push to put on top, pop to take from the top, peek to just look at the top.',
  definition:
    'A stack is a LIFO (Last In, First Out) data structure: elements are added and removed only at one end, called the top. java.util.Stack<E> is a legacy class (Java 1.0) that extends Vector and adds push(), pop(), peek(), empty() and search(). Because it inherits all of Vector\'s index-based methods, it breaks the stack rules, and its methods are synchronized. The Javadoc recommends using the Deque interface instead, typically Deque<E> stack = new ArrayDeque<>().',
  why: [
    'Many problems are naturally LIFO: undo/redo, browser back button, matching brackets, evaluating expressions, depth-first search and backtracking.',
    'The JVM itself uses a stack: every method call pushes a frame onto the thread\'s call stack and every return pops it. Too-deep recursion causes StackOverflowError.',
    'Balanced parentheses, next greater element and expression evaluation are among the most common coding-interview questions, and all are solved with a stack.',
    'Knowing why java.util.Stack is flawed (it extends Vector) is a favourite interview question about inheritance versus composition.',
  ],
  realWorld: {
    title: 'The browser Back button',
    text: 'Every time you open a new page, the browser pushes the current page onto a "back" stack. Pressing Back pops the most recent page and shows it. You can only go back one step at a time, in reverse order of visiting. You never jump to the third page you visited without passing the later ones. Text editors\' Undo works the same way.',
  },
  internal: [
    'class Stack<E> extends Vector<E>. So the elements are stored in Vector\'s Object[] elementData array, and the TOP of the stack is the LAST index of that array.',
    'push(item) calls addElement(item): stores it at index size and increments the size. Amortized O(1); when the array is full, Vector doubles it.',
    'peek() returns elementAt(size - 1) without removing it. pop() reads that element, then removes the last element. Both are O(1). On an empty stack both throw EmptyStackException.',
    'empty() returns size() == 0 (Stack also inherits isEmpty() from Vector, which does the same thing).',
    'search(o) returns the 1-based distance from the top: the top element is 1, the one below it is 2, and so on. It returns -1 if the object is not found. It uses equals() and is O(n).',
    'Design flaw: because Stack IS-A Vector, you can call add(0, x), get(i), remove(i), insertElementAt(...) and so on, which reach into the middle of the "stack". A stack should only expose the top. This is the textbook example of misusing inheritance where composition was needed.',
    'Every method is synchronized (inherited from Vector), which adds locking cost even in single-threaded code.',
    'Recommended replacement: Deque<E> stack = new ArrayDeque<>(). ArrayDeque is a resizable circular array; push() adds at the head, pop() removes from the head, peek() reads the head. All are amortized O(1). It is not synchronized, it rejects null elements, and its toString() lists elements from the top down.',
  ],
  syntax: {
    code: `// Legacy (still works)
Stack<Integer> s = new Stack<>();
s.push(10);            // put on top, returns the item
s.peek();              // look at top      (EmptyStackException if empty)
s.pop();               // remove top       (EmptyStackException if empty)
s.empty();             // true if no elements
s.search(10);          // 1-based position from top, -1 if absent

// Recommended
Deque<Integer> stack = new ArrayDeque<>();
stack.push(10);        // addFirst
stack.peek();          // peekFirst, returns null if empty
stack.pop();           // removeFirst, NoSuchElementException if empty
stack.isEmpty();`,
    note: 'Declare it as Deque<E>, and only call push/pop/peek/isEmpty on it, so it behaves like a pure stack.',
  },
  example: {
    title: 'Stack basics, then balanced brackets with ArrayDeque',
    code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Stack;

public class StackDemo {
    static boolean isBalanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else if (c == ')' || c == ']' || c == '}') {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[')
                        || (c == '}' && open != '{')) return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        Stack<String> plates = new Stack<>();
        plates.push("Red");
        plates.push("Green");
        plates.push("Blue");
        System.out.println("Stack: " + plates);
        System.out.println("peek(): " + plates.peek());
        System.out.println("search(\\"Red\\"): " + plates.search("Red"));
        System.out.println("pop(): " + plates.pop());
        System.out.println("After pop: " + plates);
        System.out.println("empty(): " + plates.empty());

        System.out.println("{[()]} -> " + isBalanced("{[()]}"));
        System.out.println("([)] -> " + isBalanced("([)]"));
        System.out.println("((x) -> " + isBalanced("((x)"));
    }
}`,
    output: `Stack: [Red, Green, Blue]
peek(): Blue
search("Red"): 3
pop(): Blue
After pop: [Red, Green]
empty(): false
{[()]} -> true
([)] -> false
((x) -> false`,
    lineByLine: [
      { lines: '1-3', text: 'Imports the modern ArrayDeque/Deque and the legacy Stack.' },
      { lines: '6-7', text: 'isBalanced uses the recommended stack: a Deque backed by ArrayDeque. Character is the boxed type of char.' },
      { lines: '8', text: 'Visits each character of the input string.' },
      { lines: '9-10', text: 'Every opening bracket is pushed onto the stack. It waits there until its partner arrives.' },
      { lines: '11-12', text: 'For a closing bracket, an empty stack means there is no opener to match, so the string is unbalanced.' },
      { lines: '13', text: 'pop() takes the most recent opener: the LAST unclosed bracket must be the FIRST one closed.' },
      { lines: '14-15', text: 'If the popped opener is not the matching type, e.g. "(" closed by "]", the string is unbalanced.' },
      { lines: '18', text: 'At the end, leftover openers mean some brackets were never closed. Balanced only if the stack is empty.' },
      { lines: '22', text: 'Creates a legacy java.util.Stack (internally a Vector).' },
      { lines: '23-25', text: 'push() adds each plate to the top. Red is at the bottom, Blue on top.' },
      { lines: '26', text: 'toString() comes from Vector and prints from index 0 (bottom) to the last index (top): [Red, Green, Blue].' },
      { lines: '27', text: 'peek() returns the top (Blue) without removing it.' },
      { lines: '28', text: 'search("Red") returns the 1-based distance from the top: Blue=1, Green=2, Red=3. The \\" inside the string prints a double quote.' },
      { lines: '29-30', text: 'pop() removes and returns Blue. Two plates remain.' },
      { lines: '31', text: 'empty() is the Stack method that checks for zero elements. It is false here.' },
      { lines: '33-35', text: 'Three test strings: correctly nested, wrongly interleaved, and one with an unclosed "(". Non-bracket characters like x are ignored.' },
    ],
  },
  execution: [
    'main starts. push("Red"), push("Green"), push("Blue") store the values at indexes 0, 1, 2 of the inherited Vector array. Top = index 2.',
    'Printing the stack shows the array from bottom to top: [Red, Green, Blue]. peek() reads index 2: Blue.',
    'search("Red") finds Red at index 0 and returns size - index = 3 - 0 = 3.',
    'pop() returns Blue and removes index 2. The stack is [Red, Green]; empty() is false.',
    'isBalanced("{[()]}"): push {, push [, push (. Then ")" pops "(" (match), "]" pops "[" (match), "}" pops "{" (match). Stack empty → true.',
    'isBalanced("([)]"): push (, push [. Then ")" pops "[" which does not match "(" → return false immediately.',
    'isBalanced("((x)"): push (, push (, x is ignored, ")" pops one "(". End of string: one "(" is still on the stack → false.',
  ],
  diagram: {
    title: 'Stack (extends Vector) vs ArrayDeque used as a stack',
    ascii: `   push Red, Green, Blue                       pop() → Blue

        │  push  ▲ pop/peek
        ▼        │
     ┌────────────┐  ◀── top
     │    Blue    │
     ├────────────┤
     │   Green    │
     ├────────────┤
     │    Red     │  ◀── bottom
     └────────────┘

  java.util.Stack (extends Vector)       ArrayDeque as a stack
  index: 0     1      2                  head
       ┌─────┬──────┬──────┬────┐        ┌──────┬──────┬─────┐
       │ Red │Green │ Blue │    │        │ Blue │Green │ Red │
       └─────┴──────┴──────┴────┘        └──────┴──────┴─────┘
                      ▲ top = last index   ▲ top = head
  toString: [Red, Green, Blue]           toString: [Blue, Green, Red]
  synchronized, allows get(i)/add(0,x)   not synchronized, only deque ops`,
  },
  mistakes: [
    {
      mistake: 'Calling pop() or peek() on an empty java.util.Stack.',
      fix: 'Both throw EmptyStackException. Check empty() / isEmpty() first. With ArrayDeque, peek() returns null and pop() throws NoSuchElementException.',
    },
    {
      mistake: 'Using Stack in new code.',
      fix: 'Use Deque<E> stack = new ArrayDeque<>(); it is faster (no locking) and only exposes deque operations through the Deque type.',
    },
    {
      mistake: 'Using stack.get(i), add(index, x) or remove(index) on a Stack because they compile.',
      fix: 'They break LIFO order. If you need index access, you need a List, not a stack.',
    },
    {
      mistake: 'Expecting a Stack and an ArrayDeque with the same pushes to print the same thing.',
      fix: 'Stack prints bottom-to-top ([1, 2, 3]); ArrayDeque prints top-to-bottom ([3, 2, 1]). The pop order is the same: 3, 2, 1.',
    },
    {
      mistake: 'Pushing null onto an ArrayDeque.',
      fix: 'ArrayDeque throws NullPointerException for null elements (null is reserved to mean "empty" for peek/poll). Use a sentinel value or Optional instead.',
    },
  ],
  realTimeUsage: [
    'Every Java thread has a call stack. When a Spring Boot request fails, the stack trace you read in the logs is literally that stack of method frames, printed from the top (most recent call) down.',
    'Expression and template engines (SpEL in Spring, JSON and XML parsers such as Jackson\'s streaming parser) track nested contexts with stack-like structures: entering an object or array pushes a context, leaving it pops.',
    'Backtracking and depth-first algorithms (walking a folder tree, a menu hierarchy or a dependency graph without recursion) use Deque<Node> stack = new ArrayDeque<>() to avoid StackOverflowError on deep data.',
    'Undo/redo features in web editors and workflow tools keep two stacks: undoStack and redoStack.',
    'Validation utilities that check balanced brackets or HTML/XML tag nesting use exactly the algorithm from this lesson.',
  ],
  interview: [
    {
      q: 'Why is java.util.Stack considered a poor design, and what should you use instead?',
      a: 'Stack extends Vector, so a stack IS-A Vector and inherits methods like get(i), add(index, e) and remove(i) that let callers break LIFO order. It also inherits Vector\'s synchronization, which costs performance when it is not needed. A stack should have-a list internally (composition), not be one. The Javadoc recommends Deque, typically Deque<E> stack = new ArrayDeque<>(), using push, pop and peek.',
      followUps: ['Explain composition over inheritance with another example.', 'What does ArrayDeque do with null elements?', 'Is ArrayDeque thread-safe? What would you use if it must be?'],
    },
    {
      q: 'How do you check whether a string of brackets is balanced?',
      a: 'Scan left to right. Push every opening bracket. For a closing bracket, if the stack is empty return false; otherwise pop and check that the popped opener matches the closer type; if not, return false. At the end, return true only if the stack is empty. Time O(n), extra space O(n) in the worst case.',
      followUps: ['How would you return the index of the first unmatched bracket?', 'Can you solve it with a counter instead of a stack if there is only one bracket type?'],
    },
    {
      q: 'What does Stack.search() return?',
      a: 'The 1-based position of the object counted from the top of the stack: the top element returns 1. If the object is not present it returns -1. It uses equals() and walks the elements, so it is O(n).',
      followUps: ['Does search() remove the element?', 'Does ArrayDeque have an equivalent method?'],
    },
    {
      q: 'What is the difference between the JVM stack and java.util.Stack?',
      a: 'The JVM stack is per-thread memory that holds stack frames (local variables, operand stack, return address) for method calls; it is managed by the JVM and overflows with StackOverflowError. java.util.Stack is an ordinary collection object that lives on the heap. Both follow the LIFO idea, but they are completely different things.',
      followUps: ['What causes StackOverflowError?', 'Where are objects created with new stored?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'Which principle does a stack follow?',
      options: ['LIFO (Last In, First Out)', 'FIFO (First In, First Out)', 'Sorted order', 'Random order'],
      answer: 0,
      explanation: 'The last element pushed is the first popped.',
      whyWrong: ['', 'FIFO describes a queue.', 'A stack does not sort; that is PriorityQueue or TreeSet.', 'Order is strictly defined by push order.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What does peek() do on a java.util.Stack?',
      options: ['Removes and returns the top element', 'Returns the bottom element', 'Returns the top element without removing it', 'Returns the number of elements'],
      answer: 2,
      explanation: 'peek() only looks at the top; pop() removes it.',
      whyWrong: ['That is pop().', 'Stacks work at the top, not the bottom.', '', 'That is size().'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `Stack<Integer> s = new Stack<>();
s.push(1);
s.push(2);
s.push(3);
s.pop();
System.out.println(s.peek());`,
      options: ['3', '2', '1', '[1, 2]'],
      answer: 1,
      explanation: 'pop() removes 3, so the new top is 2.',
      whyWrong: ['3 was popped.', '', '1 is at the bottom.', 'peek() returns a single element, not the whole stack.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `Stack<Integer> s = new Stack<>();
s.pop();`,
      options: ['Returns null', 'Returns 0', 'Throws NoSuchElementException', 'Throws EmptyStackException'],
      answer: 3,
      explanation: 'java.util.Stack.pop() and peek() throw EmptyStackException when the stack is empty.',
      whyWrong: ['Stack never returns null for an empty pop.', 'There is no default value.', 'That is what ArrayDeque.pop() throws.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `Stack<String> s = new Stack<>();
s.push("a");
s.push("b");
s.push("c");
System.out.println(s.search("a") + " " + s.search("z"));`,
      options: ['3 -1', '0 -1', '1 -1', '2 null'],
      answer: 0,
      explanation: 'search() is 1-based from the top: c=1, b=2, a=3. Missing elements give -1.',
      whyWrong: ['', 'search() counts from 1, not 0.', '1 would be the top element ("c").', 'search() returns an int; -1 for missing.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Which class does java.util.Stack extend?',
      options: ['ArrayList', 'LinkedList', 'Vector', 'AbstractQueue'],
      answer: 2,
      explanation: 'Stack extends Vector, which is why its methods are synchronized and it exposes index-based methods.',
      whyWrong: ['ArrayList came later (Java 1.2) and is not Stack\'s parent.', 'LinkedList is unrelated.', '', 'Stack is not a Queue.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `Stack<Integer> s = new Stack<>();
s.push(10);
s.push(20);
s.push(30);
s.add(0, 5);
System.out.println(s);`,
      options: ['Compilation error', '[5, 10, 20, 30]', '[10, 20, 30, 5]', 'UnsupportedOperationException'],
      answer: 1,
      explanation: 'add(int, E) is inherited from Vector, so it compiles and inserts at the bottom. This is exactly the design flaw: a "stack" that lets you insert anywhere.',
      whyWrong: ['add(index, e) is a public Vector method, so it compiles.', '', 'Index 0 is the bottom, printed first.', 'Vector supports this operation.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `Stack<Integer> s = new Stack<>();
Deque<Integer> d = new ArrayDeque<>();
for (int i = 1; i <= 3; i++) {
    s.push(i);
    d.push(i);
}
System.out.println(s + " " + d);`,
      options: ['[1, 2, 3] [1, 2, 3]', '[3, 2, 1] [3, 2, 1]', '[3, 2, 1] [1, 2, 3]', '[1, 2, 3] [3, 2, 1]'],
      answer: 3,
      explanation: 'Stack stores the top at the end of its array and prints bottom-to-top. ArrayDeque.push adds at the head and prints head (top) first. Both would pop 3, 2, 1.',
      whyWrong: ['ArrayDeque.push adds at the front, so it prints 3 first.', 'Stack prints from index 0 (the bottom).', 'This is the reverse of the real behaviour.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'What does the Java documentation recommend for a LIFO stack in new code?',
      options: ['java.util.Stack', 'Vector with add/remove at the end', 'The Deque interface, e.g. ArrayDeque', 'LinkedList used through the List interface'],
      answer: 2,
      explanation: 'The Stack Javadoc says a more complete and consistent set of LIFO operations is provided by Deque and its implementations, such as ArrayDeque.',
      whyWrong: ['Stack is legacy and flawed.', 'Vector is legacy and synchronized.', '', 'Through List you lose push/pop and can break LIFO.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'In the balanced-brackets algorithm, why must you check that the stack is empty at the very end?',
      options: ['To free memory', 'Leftover opening brackets mean some were never closed, e.g. "((x)"', 'Because pop() might return null', 'It is not necessary'],
      answer: 1,
      explanation: 'Every closer was matched, but an opener can still be waiting. "((x)" leaves one "(" on the stack, so it is unbalanced.',
      whyWrong: ['The garbage collector handles memory.', '', 'The empty check at the end is about correctness, not pop() behaviour.', 'Without it, "((x)" would be reported as balanced.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stack (data structure)', meaning: 'LIFO collection where elements are added and removed only at the top.' },
    { term: 'push / pop / peek', meaning: 'Add to the top / remove from the top / read the top without removing.' },
    { term: 'EmptyStackException', meaning: 'Runtime exception thrown by Stack.pop() and peek() when the stack is empty.' },
    { term: 'ArrayDeque', meaning: 'Resizable circular-array Deque; the recommended stack and queue implementation.' },
    { term: 'Composition over inheritance', meaning: 'Prefer having an object as a field over extending its class; Stack extending Vector is the classic counter-example.' },
  ],
  importantNotes: [
    'Stack methods: push, pop, peek, empty, search (1-based from top, -1 if absent).',
    'Stack extends Vector → synchronized and exposes get(i), add(i, e) and other non-stack methods.',
    'Stack prints bottom-to-top; ArrayDeque prints top-to-bottom.',
    'ArrayDeque does not allow null elements and is not thread-safe.',
    'Balanced brackets: push openers, pop and match on closers, empty at the end.',
  ],
  quickRevision: [
    'LIFO: last in, first out.',
    'java.util.Stack = Vector + push/pop/peek/empty/search. Legacy.',
    'Empty pop/peek → EmptyStackException.',
    'Use Deque<E> stack = new ArrayDeque<>() instead.',
    'Uses: undo, back button, bracket matching, DFS, call stack.',
  ],
}
