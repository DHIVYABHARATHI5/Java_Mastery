import type { Lesson } from '../types'

export const deque: Lesson = {
  slug: 'm4-deque',
  javaVersion: 'Java 6+ (Deque, ArrayDeque); Java 21 adds SequencedCollection',
  readMinutes: 20,
  kidExplanation:
    'Think of a long train with doors at both ends. People can get on at the front door or the back door, and they can get off at the front door or the back door. A normal queue is like a bus with one door to get in at the back and one to get out at the front. A Deque (say "deck") is the train: you can add and remove at BOTH ends.',
  simplerExplanation:
    'A Deque is a line that is open at both ends. Add at the front or the back, take from the front or the back. Another example: a stack of plates in a narrow open tube. You can push a plate in from the top or from the bottom, and pull one out from the top or the bottom. If you only use the top, it acts like a stack of plates. If you put in at the bottom and take from the top, it acts like a waiting line.',
  definition:
    'java.util.Deque<E> ("double-ended queue") is an interface that extends Queue<E> and supports inserting, removing and examining elements at both ends: addFirst/addLast, offerFirst/offerLast, removeFirst/removeLast, pollFirst/pollLast, getFirst/getLast and peekFirst/peekLast. It also has stack methods push, pop and peek, which work on the front. ArrayDeque (a resizable circular array) and LinkedList (a doubly linked list) are the main implementations. In Java 21, Deque also extends SequencedCollection.',
  why: [
    'One data structure covers both stack (LIFO) and queue (FIFO) needs, so you do not need the old java.util.Stack class.',
    'Some algorithms need both ends: the sliding-window maximum, palindrome checks, 0-1 BFS, undo/redo with a size limit, and work-stealing schedulers.',
    'ArrayDeque gives amortized O(1) operations at both ends with no node objects, so it is usually faster than both Stack and LinkedList.',
    'The Javadoc for java.util.Stack itself says a Deque should be used in preference: Deque<Integer> stack = new ArrayDeque<>();',
  ],
  realWorld: {
    title: 'Browser history with a limited size',
    text: 'Your browser remembers the last 50 pages you visited. Each new page goes on the front (most recent). When you press Back, the page at the front is taken off. When the history grows past 50, the oldest page is dropped from the back. Adding at the front, removing from the front AND removing from the back: that needs a double-ended queue.',
  },
  internal: [
    'Deque defines each operation for both ends, and in two styles like Queue: throwing (addFirst, removeFirst, getFirst...) and special-value (offerFirst, pollFirst, peekFirst... which return false or null).',
    'Queue methods map to Deque methods: offer = offerLast, poll = pollFirst, peek = peekFirst. So a Deque used as a queue adds at the back and removes from the front.',
    'Stack methods map to the front: push = addFirst, pop = removeFirst, peek = peekFirst. So a Deque used as a stack adds and removes at the front, and toString() shows the top of the stack first.',
    'ArrayDeque stores elements in an Object[] used as a circular buffer, with two indices: head (the first element) and tail (the slot where the next addLast will go).',
    'addLast writes at tail and moves tail forward, wrapping to 0 at the end of the array. addFirst moves head backward (wrapping to the last slot) and writes there. No elements are shifted, so both are O(1).',
    'When the array fills up, ArrayDeque allocates a bigger array (it doubles while small and grows by about 50% when large) and copies the elements, so additions are amortized O(1).',
    'ArrayDeque does not allow null: null slots are how it marks empty positions, and pollFirst() uses null to mean "empty". Adding null throws NullPointerException.',
    'LinkedList implements Deque with a doubly linked list: O(1) at both ends, but one Node object (item, prev, next) per element. It allows null and also implements List.',
    'java.util.Stack extends Vector: every method is synchronized, it allows index access that breaks the stack idea, and it iterates from bottom to top. It is a legacy class.',
    'None of ArrayDeque, LinkedList is thread-safe. For threads use ConcurrentLinkedDeque (non-blocking) or LinkedBlockingDeque (blocking).',
  ],
  syntax: {
    code: `Deque<Type> dq = new ArrayDeque<>();

dq.addFirst(x);   dq.offerFirst(x);   // insert at front
dq.addLast(x);    dq.offerLast(x);    // insert at back
dq.removeFirst(); dq.pollFirst();     // remove front (throw / null)
dq.removeLast();  dq.pollLast();      // remove back  (throw / null)
dq.getFirst();    dq.peekFirst();     // look at front
dq.getLast();     dq.peekLast();      // look at back

// As a STACK (LIFO): all at the front
dq.push(x);  dq.pop();  dq.peek();

// As a QUEUE (FIFO): add at back, remove at front
dq.offer(x); dq.poll(); dq.peek();`,
    note: 'Pick one style per use: either stack methods (push/pop) or queue methods (offer/poll). Mixing them on the same deque is legal but confusing.',
  },
  example: {
    title: 'Deque at both ends, as a stack, as a queue, and the sliding-window maximum',
    code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class DequeDemo {
    public static void main(String[] args) {
        Deque<String> deque = new ArrayDeque<>();
        deque.addLast("B");
        deque.addLast("C");
        deque.addFirst("A");
        deque.offerLast("D");
        System.out.println("Deque: " + deque);
        System.out.println("peekFirst: " + deque.peekFirst() + ", peekLast: " + deque.peekLast());
        System.out.println("pollFirst: " + deque.pollFirst() + ", pollLast: " + deque.pollLast());
        System.out.println("Now: " + deque);

        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(1);
        stack.push(2);
        stack.push(3);
        System.out.println("Stack: " + stack + ", pop: " + stack.pop());

        Deque<Integer> queue = new ArrayDeque<>();
        queue.offer(1);
        queue.offer(2);
        queue.offer(3);
        System.out.println("Queue: " + queue + ", poll: " + queue.poll());

        int[] prices = {1, 3, -1, -3, 5, 3, 6, 7};
        System.out.println("Window max (k=3): " + Arrays.toString(maxSlidingWindow(prices, 3)));
    }

    static int[] maxSlidingWindow(int[] nums, int k) {
        int[] result = new int[nums.length - k + 1];
        Deque<Integer> window = new ArrayDeque<>();
        for (int i = 0; i < nums.length; i++) {
            if (!window.isEmpty() && window.peekFirst() <= i - k) {
                window.pollFirst();
            }
            while (!window.isEmpty() && nums[window.peekLast()] <= nums[i]) {
                window.pollLast();
            }
            window.offerLast(i);
            if (i >= k - 1) {
                result[i - k + 1] = nums[window.peekFirst()];
            }
        }
        return result;
    }
}`,
    output: `Deque: [A, B, C, D]
peekFirst: A, peekLast: D
pollFirst: A, pollLast: D
Now: [B, C]
Stack: [3, 2, 1], pop: 3
Queue: [1, 2, 3], poll: 1
Window max (k=3): [3, 3, 5, 5, 6, 7]`,
    lineByLine: [
      { lines: '7', text: 'Declare the variable as Deque and use ArrayDeque, the recommended implementation.' },
      { lines: '8-9', text: 'addLast puts B, then C, at the back: [B, C].' },
      { lines: '10', text: 'addFirst puts A at the front: [A, B, C].' },
      { lines: '11', text: 'offerLast is the non-throwing version of addLast: [A, B, C, D].' },
      { lines: '12', text: 'toString() prints from first to last.' },
      { lines: '13', text: 'peekFirst and peekLast look at both ends without removing: A and D.' },
      { lines: '14', text: 'pollFirst removes A from the front; pollLast removes D from the back.' },
      { lines: '15', text: 'Only [B, C] is left.' },
      { lines: '17-20', text: 'Using the deque as a stack. push() is addFirst(), so each new number goes on the front (the top).' },
      { lines: '21', text: 'String concatenation is evaluated left to right: the stack is printed first as [3, 2, 1] (top first), then pop() removes and returns 3.' },
      { lines: '23-26', text: 'Using the deque as a queue. offer() is offerLast(), so the numbers line up in arrival order.' },
      { lines: '27', text: 'Queue prints [1, 2, 3]; poll() is pollFirst(), so it returns 1, the oldest.' },
      { lines: '29-30', text: 'Run the sliding-window maximum with window size 3.' },
      { lines: '33-35', text: 'The result has one entry per window. The deque stores INDEXES, kept so that their values are in decreasing order from front to back.' },
      { lines: '37-39', text: 'If the index at the front has slid out of the window (index <= i - k), drop it from the front.' },
      { lines: '40-42', text: 'Drop from the back every index whose value is <= the new value. Those can never be a window maximum again, because nums[i] is bigger and stays longer.' },
      { lines: '43', text: 'Add the current index at the back.' },
      { lines: '44-46', text: 'Once the first full window is reached, the front of the deque holds the index of the window maximum.' },
      { lines: '48', text: 'Each index is added once and removed at most once, so the whole algorithm is O(n).' },
    ],
  },
  execution: [
    'An empty ArrayDeque is created. addLast("B"), addLast("C") fill slots at the tail. addFirst("A") moves head one step backward (wrapping to the end of the array) and stores A there. offerLast("D") stores D at the tail.',
    'Printing walks from head to tail: [A, B, C, D]. peekFirst reads A, peekLast reads D.',
    'pollFirst returns A and clears its slot; pollLast returns D and clears its slot. [B, C] remains.',
    'Stack: push(1), push(2), push(3) each add at the front, so the deque is [3, 2, 1]. The print shows that, then pop() returns 3.',
    'Queue: offer(1), offer(2), offer(3) add at the back: [1, 2, 3]. poll() returns 1 from the front.',
    'Sliding window: i=0 deque [0]. i=1 value 3 removes index 0 (value 1): [1]. i=2 value -1 is added: [1, 2], first window max = nums[1] = 3.',
    'i=3 value -3 is added: [1, 2, 3], max 3. i=4: index 1 is out of the window and is removed from the front; value 5 removes indexes 3 and 2 from the back: [4], max 5.',
    'i=5 value 3 is added: [4, 5], max 5. i=6 value 6 removes 5 and 4: [6], max 6. i=7 value 7 removes 6: [7], max 7.',
    'Result [3, 3, 5, 5, 6, 7] is printed with Arrays.toString.',
  ],
  diagram: {
    title: 'ArrayDeque circular array internals',
    ascii: `  Deque view:      addFirst ─▶ [ A | B | C | D ] ◀─ addLast
                  pollFirst ◀─                   ─▶ pollLast

  Internal circular array (simplified to capacity 8), after addLast B, C, D then addFirst A:

   index:   0    1    2    3    4    5    6    7
          ┌────┬────┬────┬────┬────┬────┬────┬────┐
          │ B  │ C  │ D  │null│null│null│null│ A  │
          └────┴────┴────┴────┴────┴────┴────┴────┘
                          ▲                     ▲
                        tail                  head
   addFirst: head = (head - 1) wraps from 0 to 7     O(1)
   addLast:  write at tail, tail = (tail + 1) % len  O(1)
   full?  -> allocate bigger array, copy in order    amortized O(1)

  As STACK:  push/pop/peek  -> front     [3, 2, 1]  top = 3
  As QUEUE:  offer -> back, poll -> front [1, 2, 3]  next = 1`,
  },
  mistakes: [
    { mistake: 'Using java.util.Stack for a stack in new code.', fix: 'Use Deque<T> stack = new ArrayDeque<>(); with push/pop/peek. Stack is synchronized (slower) and exposes Vector methods like get(index).' },
    { mistake: 'Expecting a Deque used as a stack to print bottom-to-top like Stack does.', fix: 'push() adds at the front, so toString() and iteration show the top first: [3, 2, 1]. java.util.Stack prints [1, 2, 3].' },
    { mistake: 'Adding null to an ArrayDeque.', fix: 'ArrayDeque throws NullPointerException for null. Use LinkedList if you truly must store null, or better, avoid null.' },
    { mistake: 'Calling pop() or removeFirst() on an empty deque.', fix: 'They throw NoSuchElementException. Check isEmpty() first or use pollFirst(), which returns null.' },
    { mistake: 'Storing values instead of indexes in the sliding-window deque.', fix: 'Store indexes so you can tell when the front element has left the window (index <= i - k).' },
    { mistake: 'Sharing an ArrayDeque between threads.', fix: 'It is not thread-safe. Use ConcurrentLinkedDeque or LinkedBlockingDeque.' },
  ],
  realTimeUsage: [
    'Expression parsing and validation in enterprise code (for example, checking balanced brackets in a rule expression or evaluating a formula) uses Deque<Character> or Deque<Integer> as a stack.',
    'Tree and graph traversal over JPA entity hierarchies (categories, org charts, bill of materials): an ArrayDeque serves as a stack for depth-first search or as a queue for breadth-first search, avoiding deep recursion.',
    'ForkJoinPool, which runs parallel streams and CompletableFuture async tasks by default, uses per-worker double-ended work queues: a worker takes its own tasks from one end and idle workers steal from the other end. (It uses its own internal array-based queue, not java.util.ArrayDeque, but the idea is the same.)',
    'Keeping the last N items: recent audit events, the last N request latencies for a moving average, or a bounded undo history, using addFirst plus pollLast when the size limit is exceeded.',
    'LinkedBlockingDeque is used where producers and consumers need blocking access at both ends, for example Apache Commons Pool 2 (which backs JDBC pools such as DBCP2) keeps idle objects in its own LinkedBlockingDeque implementation.',
  ],
  interview: [
    {
      q: 'Why should you use ArrayDeque instead of Stack?',
      a: 'Stack extends Vector, so every method is synchronized (overhead you rarely need), and it inherits List methods like get(i) and add(i, e) that let code break the LIFO rule. ArrayDeque is not synchronized, has amortized O(1) push/pop on a circular array, and only exposes deque operations. The Stack Javadoc itself recommends Deque. One visible difference: ArrayDeque iterates from top to bottom, Stack from bottom to top.',
      followUps: ['What if you need a thread-safe stack?', 'Why does ArrayDeque not allow null?'],
    },
    {
      q: 'How does ArrayDeque work internally?',
      a: 'It uses an Object[] as a circular buffer with a head index (first element) and a tail index (next free slot at the back). addLast writes at tail and advances it; addFirst moves head back by one, wrapping around the array. No shifting happens, so both ends are O(1). When full, it grows (doubling while small, about 50% when large) and copies elements in order, giving amortized O(1). Removing from the middle (remove(Object)) is O(n).',
      followUps: ['What is the time complexity of contains()?', 'How is this different from LinkedList?'],
    },
    {
      q: 'ArrayDeque vs LinkedList as a Deque: which is better?',
      a: 'Usually ArrayDeque. Both have O(1) operations at the ends, but ArrayDeque stores elements in one contiguous array, uses less memory and is more cache-friendly. LinkedList allocates a Node per element and chases pointers. LinkedList is useful when you also need List methods, need to remove elements during iteration with a ListIterator, or must store null.',
      followUps: ['Is removing from the middle cheaper in LinkedList?', 'What is the memory overhead of a LinkedList node?'],
    },
    {
      q: 'Solve the sliding-window maximum problem in O(n).',
      a: 'Use a deque of indexes whose values are in decreasing order. For each i: remove the front index if it is outside the window (front <= i - k); remove from the back all indexes with value <= nums[i]; add i at the back; once i >= k - 1, the window maximum is nums[front]. Each index enters and leaves the deque at most once, so total time is O(n) and extra space O(k). A heap would give O(n log n) or O(n log k).',
      followUps: ['Why store indexes instead of values?', 'How would you change it for the sliding-window minimum?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does "Deque" stand for?',
      options: ['Double-ended queue', 'Delayed queue', 'Dequeue operation', 'Dynamic queue'], answer: 0,
      explanation: 'Deque = double-ended queue: elements can be added and removed at both ends.',
      whyWrong: ['', 'DelayQueue is a different class in java.util.concurrent.', '"Dequeue" is the name of the remove operation, not the interface.', 'There is no "dynamic queue" in the JDK.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method inserts an element at the front of a Deque?',
      options: ['offer(e)', 'addLast(e)', 'addFirst(e)', 'add(e)'], answer: 2,
      explanation: 'addFirst (and offerFirst, push) insert at the front.',
      whyWrong: ['offer(e) is offerLast(e): it adds at the back.', 'addLast inserts at the back.', '', 'add(e) is addLast(e).'],
    },
    {
      difficulty: 'BASIC', question: 'Which class does the Java documentation recommend for a LIFO stack?',
      options: ['java.util.Stack', 'java.util.Vector', 'java.util.PriorityQueue', 'java.util.ArrayDeque'], answer: 3,
      explanation: 'The Stack Javadoc says a Deque should be used in preference, for example Deque<Integer> stack = new ArrayDeque<>().',
      whyWrong: ['Stack is a legacy, synchronized class.', 'Vector is a legacy synchronized list, not a stack.', 'PriorityQueue orders by priority, not LIFO.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Deque<Integer> d = new ArrayDeque<>();
d.push(1); d.push(2); d.push(3);
System.out.println(d.pop() + " " + d);`,
      options: ['1 [2, 3]', '3 [2, 1]', '3 [1, 2]', '1 [3, 2]'], answer: 1,
      explanation: 'push() adds at the front, so the deque is [3, 2, 1]. pop() removes the front (3), leaving [2, 1], printed front to back.',
      whyWrong: ['pop() removes the most recently pushed element, not the first.', '', 'A deque prints from the front (top), so it is [2, 1].', 'pop() returns 3, the top.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Deque<Integer> d = new ArrayDeque<>();
d.offerFirst(1);
d.offerLast(2);
d.offerFirst(3);
System.out.println(d);`,
      options: ['[3, 1, 2]', '[1, 2, 3]', '[2, 1, 3]', '[3, 2, 1]'], answer: 0,
      explanation: 'After offerFirst(1): [1]. offerLast(2): [1, 2]. offerFirst(3): [3, 1, 2].',
      whyWrong: ['', 'That is insertion order, ignoring which end was used.', 'That is the reverse of the real order.', '2 was added at the back, so it stays last.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens on deque.addFirst(null) when deque is an ArrayDeque?',
      options: ['null is added at the front', 'It returns false', 'NullPointerException is thrown', 'Compilation error'], answer: 2,
      explanation: 'ArrayDeque prohibits null elements, since null marks empty slots and is the "empty" return value of pollFirst().',
      whyWrong: ['LinkedList would allow it, but ArrayDeque does not.', 'addFirst returns void; offerFirst returns boolean, and it would throw NPE too.', '', 'It compiles; the check happens at runtime.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why are addFirst and addLast amortized O(1) in ArrayDeque?',
      options: ['Because elements are kept in a linked list', 'Because ArrayDeque is backed by a HashMap', 'Because elements are shifted right on each addFirst', 'Because it uses a circular array with head and tail indices, and only occasionally resizes'], answer: 3,
      explanation: 'Head and tail move around a circular buffer, so no shifting is needed. Resizing copies all elements, but it happens rarely enough that the average cost per add stays O(1).',
      whyWrong: ['That describes LinkedList, not ArrayDeque.', 'No hashing is involved.', 'Shifting would make addFirst O(n); the circular buffer avoids it.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the time complexity of the deque-based sliding-window maximum for an array of n elements and window size k?',
      options: ['O(n * k)', 'O(n)', 'O(n log k)', 'O(k log n)'], answer: 1,
      explanation: 'Each index is offered once and polled at most once from either end, so the total work is O(n), regardless of k.',
      whyWrong: ['That is the brute-force approach that scans each window.', '', 'That is the heap-based approach.', 'This does not describe either approach.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about java.util.Stack versus ArrayDeque is correct?',
      options: ['Stack extends Vector and is synchronized; ArrayDeque is unsynchronized and generally faster', 'Stack allows only push and pop; ArrayDeque allows index access', 'ArrayDeque is thread-safe; Stack is not', 'Both iterate from bottom to top'], answer: 0,
      explanation: 'Stack inherits Vector\'s synchronized methods and its index-based List API. ArrayDeque has no locking and no index access.',
      whyWrong: ['', 'It is the opposite: Stack inherits get(i) from Vector; ArrayDeque has no index access.', 'ArrayDeque is not thread-safe.', 'Stack iterates bottom to top; ArrayDeque used with push iterates top to bottom.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'To use a Deque as a FIFO queue, which pair of methods do you use?',
      options: ['push() and pop()', 'offerFirst() and pollFirst()', 'offerLast() and pollLast()', 'offerLast() and pollFirst()'], answer: 3,
      explanation: 'FIFO means add at one end and remove from the other. offerLast + pollFirst is exactly what offer() and poll() do on a Deque.',
      whyWrong: ['push/pop both use the front: that is LIFO.', 'Same end for add and remove: that is LIFO.', 'Same end again: LIFO.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Deque', meaning: 'Double-ended queue interface: insert, remove and examine at both the first and last positions.' },
    { term: 'ArrayDeque', meaning: 'Resizable circular-array implementation of Deque; amortized O(1) at both ends; no nulls; not thread-safe.' },
    { term: 'Circular buffer', meaning: 'An array whose indices wrap around from the end to the start, so head and tail can move without shifting elements.' },
    { term: 'LIFO / FIFO', meaning: 'LIFO (stack): last in, first out. FIFO (queue): first in, first out.' },
    { term: 'Monotonic deque', meaning: 'A deque whose values are kept in increasing or decreasing order; used for sliding-window min/max in O(n).' },
  ],
  importantNotes: [
    'Deque extends Queue. offer/poll/peek = offerLast/pollFirst/peekFirst.',
    'Stack methods push/pop/peek all work on the FRONT of the deque.',
    'Prefer ArrayDeque over Stack (legacy, synchronized) and over LinkedList (node overhead) for stacks and queues.',
    'ArrayDeque rejects null; LinkedList accepts it.',
    'Throwing methods (addFirst, removeFirst, getFirst, pop) vs special-value methods (offerFirst, pollFirst, peekFirst).',
    'Java 21: Deque is a SequencedCollection, so it also has reversed(), and getFirst/getLast/removeFirst/removeLast come from that interface too.',
  ],
  quickRevision: [
    'Deque = add/remove at both ends.',
    'Stack: Deque<T> s = new ArrayDeque<>(); push / pop / peek.',
    'Queue: Deque<T> q = new ArrayDeque<>(); offer / poll / peek.',
    'ArrayDeque = circular array, head + tail, amortized O(1), no null.',
    'Sliding-window max: deque of indexes in decreasing value order → O(n).',
  ],
}
