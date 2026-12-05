import type { Lesson } from '../types'

export const linkedList: Lesson = {
  slug: 'm4-linkedlist',
  javaVersion: 'Java 1.2+ (Deque methods since Java 6, SequencedCollection since Java 21)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a train. Every coach is joined to the coach in front of it and the coach behind it. The engine driver knows the first coach and the guard knows the last coach. To add a new coach at the front or the back, you just hook it on. Easy! But if someone asks "Which coach is number 7?", you have to walk from the front, coach by coach, counting 1, 2, 3... until you reach 7. A LinkedList is exactly this train: every item holds hands with the item before it and the item after it.',
  simplerExplanation:
    'Think of children standing in a line, each holding the hand of the child in front and the child behind. The teacher remembers who is first and who is last. A new child can join at either end in one second: just hold hands. But to find the 5th child, the teacher must walk down the line counting. Another example: a treasure hunt. Each clue tells you where the next clue is (and in our case, where the previous one was too). To reach clue number 10 you must visit clues 1 to 9 first. There is no shortcut, unlike a numbered locker (ArrayList) where you can open locker 10 directly.',
  definition:
    'java.util.LinkedList<E> is a doubly linked list implementation of both the List and Deque interfaces. Each element is stored in a separate Node object that holds the element plus references to the previous and next nodes. The list keeps references to the first and last nodes, so adding or removing at either end is O(1), while accessing an element by index is O(n). It allows duplicates and null, keeps insertion order, and is not synchronized.',
  why: [
    'You need fast insertion and removal at both ends: it works as a List, a Queue (FIFO) and a Stack (LIFO) at the same time because it implements Deque.',
    'You need to insert or remove elements in the middle while you are already there with an iterator (ListIterator.add/remove are O(1) on a LinkedList, because no elements have to shift).',
    'It never needs to resize: there is no backing array, so there is no "grow and copy" pause like ArrayList has when its array becomes full.',
    'It is one of the most common interview topics: "ArrayList vs LinkedList" is asked in almost every Java interview, and you must answer it honestly.',
  ],
  realWorld: {
    title: 'A music playlist with Previous and Next buttons',
    text: 'In a music player, each song knows the song before it and the song after it. Pressing Next or Previous is instant. Adding a song to the start ("play next") or the end ("add to queue") is instant too. But jumping straight to song number 250 means moving through the songs one by one. That is a doubly linked list: great at the ends and at moving step by step, slow at jumping to a numbered position.',
  },
  internal: [
    'LinkedList has three main fields: int size, Node<E> first and Node<E> last. An empty list has first = last = null and size = 0.',
    'Each element lives inside a private static class Node<E> { E item; Node<E> next; Node<E> prev; }. The first node has prev = null and the last node has next = null.',
    'addLast(e) / add(e): creates a new Node whose prev is the old last, sets oldLast.next = newNode, and moves last to the new node. If the list was empty, first also points to it. This is O(1): no loop, no copying.',
    'addFirst(e) / push(e): the mirror image: new node\'s next is the old first, oldFirst.prev = newNode, and first moves to the new node. O(1).',
    'removeFirst() / removeLast() / poll() / pop(): unlink the end node by moving first (or last) one step and setting the new end\'s prev (or next) to null. The old node\'s fields are nulled so the GC can reclaim it. O(1).',
    'get(index) calls a helper node(index). If index < size / 2 it walks forward from first, otherwise it walks backward from last. So it touches at most n/2 nodes, but that is still O(n).',
    'add(index, e) and remove(index) must first find the node with node(index) (O(n)), then relinking is O(1). So the total cost is O(n), dominated by the search, not by shifting.',
    'Memory: every element costs an extra Node object (object header + 3 references, roughly 24 bytes with compressed references on a 64-bit JVM) on top of the element itself. An ArrayList only costs one array slot (about 4 bytes) per element.',
    'The nodes are scattered around the heap. Walking the list jumps from one memory address to another, which causes CPU cache misses. An ArrayList keeps references in one contiguous array that the CPU can prefetch. This "cache locality" is why ArrayList is usually faster in real programs, even for some operations where LinkedList looks better on paper.',
    'Since Java 21, LinkedList is a SequencedCollection (through List and Deque), so it also has reversed(), and List itself now declares getFirst(), getLast(), addFirst(), addLast(), removeFirst() and removeLast().',
  ],
  syntax: {
    code: `LinkedList<String> list = new LinkedList<>();     // empty list
LinkedList<String> copy = new LinkedList<>(otherCollection);

// As a List
list.add("A");            // add at end            O(1)
list.add(1, "B");         // add at index          O(n)
list.get(0);              // read by index         O(n)
list.remove(0);           // remove by index       O(n)

// As a Deque (both ends)
list.addFirst("X");  list.addLast("Y");             // O(1)
list.getFirst();     list.getLast();                // O(1)
list.removeFirst();  list.removeLast();             // O(1)

// As a Queue (FIFO)
list.offer("Q");  list.poll();  list.peek();        // O(1)

// As a Stack (LIFO)
list.push("S");   list.pop();                       // O(1), at the front`,
    note: 'Prefer declaring by interface: List<String> l = new LinkedList<>() when you use it as a list, or Deque<String> d = new LinkedList<>() when you use it as a queue/stack.',
  },
  example: {
    title: 'A to-do list using LinkedList as a List, a Queue and a Stack',
    code: `import java.util.LinkedList;

public class LinkedListDemo {
    public static void main(String[] args) {
        LinkedList<String> tasks = new LinkedList<>();
        tasks.add("Email");
        tasks.add("Meeting");
        tasks.addFirst("Coffee");
        tasks.addLast("Report");
        System.out.println("Tasks: " + tasks);

        System.out.println("First: " + tasks.getFirst());
        System.out.println("Last: " + tasks.getLast());
        System.out.println("Index 2: " + tasks.get(2));

        tasks.add(1, "Standup");
        System.out.println("After add(1): " + tasks);

        String done = tasks.removeFirst();
        System.out.println("Removed first: " + done);
        tasks.removeLast();
        System.out.println("Now: " + tasks);

        tasks.offer("Lunch");
        System.out.println("poll(): " + tasks.poll());
        System.out.println("peek(): " + tasks.peek());

        tasks.push("Urgent call");
        System.out.println("pop(): " + tasks.pop());
        System.out.println("Final: " + tasks + " size=" + tasks.size());
    }
}`,
    output: `Tasks: [Coffee, Email, Meeting, Report]
First: Coffee
Last: Report
Index 2: Meeting
After add(1): [Coffee, Standup, Email, Meeting, Report]
Removed first: Coffee
Now: [Standup, Email, Meeting]
poll(): Standup
peek(): Email
pop(): Urgent call
Final: [Email, Meeting, Lunch] size=3`,
    lineByLine: [
      { lines: '1', text: 'LinkedList lives in the java.util package.' },
      { lines: '5', text: 'Creates an empty list: first = null, last = null, size = 0.' },
      { lines: '6-7', text: 'add() appends at the end (same as addLast). Each call creates one new Node and links it after the current last node.' },
      { lines: '8', text: 'addFirst() links a new node before the current first node. O(1), nothing shifts.' },
      { lines: '9', text: 'addLast() links a new node after the current last node. O(1).' },
      { lines: '10', text: 'toString() walks the nodes from first to last and prints them in order.' },
      { lines: '12-13', text: 'getFirst() and getLast() read the first/last fields directly. O(1). They throw NoSuchElementException on an empty list.' },
      { lines: '14', text: 'get(2) must walk node by node. Index 2 is in the second half of a 4-element list, so it walks backward from last. O(n).' },
      { lines: '16', text: 'add(1, "Standup") first finds the node at index 1 (O(n) walk), then relinks prev/next pointers to insert before it (O(1)).' },
      { lines: '19-20', text: 'removeFirst() unlinks the first node and returns its item ("Coffee").' },
      { lines: '21-22', text: 'removeLast() unlinks the last node ("Report"). The return value is ignored here.' },
      { lines: '24', text: 'offer() is the Queue way to add at the tail. Returns true.' },
      { lines: '25', text: 'poll() is the Queue way to remove from the head. It returns null (instead of throwing) if the list is empty.' },
      { lines: '26', text: 'peek() looks at the head without removing it.' },
      { lines: '28-29', text: 'push() and pop() treat the list as a stack whose top is the FRONT of the list. push adds at the head, pop removes from the head.' },
      { lines: '30', text: 'Prints the remaining elements and the size field (kept up to date, so size() is O(1)).' },
    ],
  },
  execution: [
    'An empty LinkedList is created: first = null, last = null, size = 0.',
    'add("Email"): a Node(Email) is created; because the list was empty, both first and last point to it. size = 1.',
    'add("Meeting"): Node(Meeting).prev = Email, Email.next = Meeting, last = Meeting. size = 2.',
    'addFirst("Coffee"): Node(Coffee).next = Email, Email.prev = Coffee, first = Coffee. addLast("Report") links after Meeting. List: Coffee <-> Email <-> Meeting <-> Report.',
    'getFirst() and getLast() read the first and last fields: "Coffee" and "Report". get(2): 2 >= 4/2, so the walk starts from last: Report (3) -> Meeting (2). Returns "Meeting".',
    'add(1, "Standup"): node(1) walks from first to Email, then Standup is linked between Coffee and Email. List: [Coffee, Standup, Email, Meeting, Report].',
    'removeFirst() moves first to Standup, sets Standup.prev = null, returns "Coffee". removeLast() moves last to Meeting, sets Meeting.next = null. List: [Standup, Email, Meeting].',
    'offer("Lunch") appends at the tail. poll() removes the head "Standup". peek() returns the new head "Email" without removing it.',
    'push("Urgent call") adds at the head; pop() immediately removes it from the head. Final list: [Email, Meeting, Lunch], size = 3.',
  ],
  diagram: {
    title: 'Doubly linked list internals (after line 9)',
    ascii: `  LinkedList object
  ┌───────────────────────────┐
  │ size  = 4                 │
  │ first ──┐        last ──┐ │
  └─────────┼───────────────┼─┘
            ▼               ▼
  ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌────────────┐
  │prev: null  │◀──┤prev        │◀──┤prev        │◀──┤prev        │
  │item:Coffee │   │item: Email │   │item:Meeting│   │item: Report│
  │next  ──────┼──▶│next  ──────┼──▶│next  ──────┼──▶│next: null  │
  └────────────┘   └────────────┘   └────────────┘   └────────────┘
     index 0          index 1          index 2          index 3

  addFirst / addLast / removeFirst / removeLast : O(1)  (just relink)
  get(i) / add(i, e) / remove(i)                : O(n)  (walk from the nearer end)

  ArrayList for comparison: one contiguous array, cache friendly
  ┌────────┬────────┬────────┬────────┬────────┬────────┐
  │ Coffee │ Email  │Meeting │ Report │  null  │  null  │  get(i): O(1)
  └────────┴────────┴────────┴────────┴────────┴────────┘`,
  },
  mistakes: [
    {
      mistake: 'Looping over a LinkedList with for (int i = 0; i < list.size(); i++) { list.get(i); }.',
      fix: 'Each get(i) walks the list, so the loop becomes O(n²). Use a for-each loop or an Iterator, which moves one node at a time (O(n) total).',
    },
    {
      mistake: 'Choosing LinkedList "because inserting in the middle is O(1)".',
      fix: 'Only the relinking is O(1). Finding the position by index is O(n). Unless you are already at the position with a ListIterator, add(index, e) is O(n) on both lists, and ArrayList is usually faster because System.arraycopy on a contiguous array is very cache friendly.',
    },
    {
      mistake: 'Using LinkedList as the default queue or stack in new code.',
      fix: 'ArrayDeque is usually faster and uses less memory for queue and stack work. Use LinkedList as a Deque only when you need null elements or need it to also be a List.',
    },
    {
      mistake: 'Calling getFirst(), removeFirst() or pop() on an empty LinkedList and being surprised by NoSuchElementException.',
      fix: 'Use the null-returning versions peekFirst(), pollFirst() or poll() when the list may be empty, or check isEmpty() first.',
    },
    {
      mistake: 'Sharing one LinkedList between threads.',
      fix: 'LinkedList is not thread-safe. Use Collections.synchronizedList(...), or a concurrent queue such as ConcurrentLinkedQueue or LinkedBlockingQueue.',
    },
  ],
  realTimeUsage: [
    'In Spring Boot services, List fields and JPA query results are almost always ArrayList; you will rarely see LinkedList in business code. Knowing why (cache locality, lower memory) is what interviewers want to hear.',
    'LinkedList is sometimes used as a simple in-memory Queue or Deque, for example a bounded "last N events" buffer: addLast(event) and removeFirst() when size exceeds N. Many teams use ArrayDeque for the same job.',
    'The JDK\'s LinkedHashMap (used for LRU caches via removeEldestEntry) keeps a doubly linked list of entries internally. The same first/last/prev/next idea you learn here powers it.',
    'Hibernate and JPA return their own collection wrappers (such as PersistentBag) for entity collections. Declaring a field as List<Order> lets the framework pick the implementation; you code against the interface, not LinkedList or ArrayList.',
    'Breadth-first traversals (for example walking a category tree or an org chart in a REST endpoint) use a Queue; Queue<Node> q = new LinkedList<>() appears in a lot of older code, while newer code prefers new ArrayDeque<>().',
  ],
  interview: [
    {
      q: 'What is the difference between ArrayList and LinkedList?',
      a: 'ArrayList is backed by a resizable array: get(i) is O(1), add at the end is amortized O(1), and insert/remove in the middle is O(n) because elements shift. LinkedList is a doubly linked list: add/remove at either end is O(1), get(i) is O(n) because it walks nodes, and insert/remove by index is O(n) because it must first find the node. LinkedList also implements Deque, and it uses much more memory per element (one Node object each). In practice ArrayList wins for most workloads because its contiguous array is cache friendly, while LinkedList nodes are scattered across the heap.',
      followUps: ['When would you still choose LinkedList?', 'What does "amortized O(1)" mean for ArrayList.add?', 'Why is ArrayDeque usually preferred over LinkedList as a queue?'],
    },
    {
      q: 'How does LinkedList.get(index) work internally?',
      a: 'It calls node(index). If index is in the first half (index < size >> 1) it starts at first and follows next pointers; otherwise it starts at last and follows prev pointers. In the worst case it visits n/2 nodes, so the complexity is O(n).',
      followUps: ['Does LinkedList implement RandomAccess? Why does that matter?', 'What is the cost of a for loop with get(i) over a LinkedList?'],
    },
    {
      q: 'Which interfaces does LinkedList implement, and why is that useful?',
      a: 'It implements List, Deque (and therefore Queue), Cloneable and Serializable. It does not implement RandomAccess. Because it is both a List and a Deque, the same object can be used as an ordered list, a FIFO queue (offer/poll) or a LIFO stack (push/pop). Since Java 21 it is also a SequencedCollection, so reversed() is available.',
      followUps: ['What is the difference between poll() and remove() on a queue?', 'Where is the "top" of the stack when you call push() on a LinkedList?'],
    },
    {
      q: 'Is inserting into the middle of a LinkedList really O(1)?',
      a: 'Only if you already hold a reference to the position, for example with a ListIterator that you have moved there. Then add() or remove() just relinks pointers in O(1). With add(index, e) the list must first walk to that index, which is O(n). So by index, both ArrayList and LinkedList are O(n) for middle insertion, and benchmarks usually show ArrayList being faster.',
      followUps: ['How would you remove all even numbers from a large LinkedList efficiently?', 'What is a cache miss?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What data structure does java.util.LinkedList use internally?',
      options: ['A resizable array', 'A singly linked list', 'A doubly linked list', 'A hash table'],
      answer: 2,
      explanation: 'Each Node has both prev and next references, and the list keeps both first and last pointers.',
      whyWrong: ['That is ArrayList.', 'Java\'s LinkedList nodes also have a prev pointer, so it is doubly linked.', '', 'Hash tables are used by HashMap and HashSet.'],
    },
    {
      difficulty: 'BASIC',
      question: 'Which pair of interfaces does LinkedList implement?',
      options: ['List and Deque', 'List and Set', 'List and RandomAccess', 'Map and Queue'],
      answer: 0,
      explanation: 'LinkedList implements List and Deque (Deque extends Queue), so it can be a list, a queue and a stack.',
      whyWrong: ['', 'A class cannot sensibly be both a List (duplicates allowed) and a Set; LinkedList is not a Set.', 'LinkedList deliberately does not implement RandomAccess because get(i) is O(n).', 'LinkedList is not a Map.'],
    },
    {
      difficulty: 'BASIC',
      question: 'What is the time complexity of addFirst(e) on a LinkedList?',
      options: ['O(n)', 'O(1)', 'O(log n)', 'Amortized O(1), sometimes O(n)'],
      answer: 1,
      explanation: 'It creates one node and relinks the first pointer. No loop, no resizing.',
      whyWrong: ['No elements need to be visited or shifted.', '', 'There is no tree or binary search involved.', 'That describes ArrayList.add, which sometimes resizes. LinkedList never resizes.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `LinkedList<Integer> l = new LinkedList<>();
l.add(1);
l.addFirst(2);
l.addLast(3);
l.push(4);
System.out.println(l);`,
      options: ['[1, 2, 3, 4]', '[2, 1, 3, 4]', '[4, 3, 2, 1]', '[4, 2, 1, 3]'],
      answer: 3,
      explanation: 'add(1) → [1]; addFirst(2) → [2, 1]; addLast(3) → [2, 1, 3]; push(4) adds at the FRONT → [4, 2, 1, 3].',
      whyWrong: ['addFirst and push both insert at the head, not the tail.', 'push adds at the head, not the tail.', 'addLast(3) put 3 at the end, after 1.', ''],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'How does LinkedList.get(index) find the element?',
      options: ['Directly computes the memory address like an array', 'Uses binary search over the nodes', 'Walks from first or from last, whichever end is nearer', 'Always walks from first'],
      answer: 2,
      explanation: 'node(index) starts from first if index < size/2, otherwise from last. Still O(n) overall.',
      whyWrong: ['Nodes are scattered in the heap, so there is no address formula.', 'Binary search needs random access, which a linked list lacks.', '', 'The JDK optimises by starting from the nearer end.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `LinkedList<String> q = new LinkedList<>();
System.out.println(q.poll());
System.out.println(q.removeFirst());`,
      options: ['Prints null, then throws NoSuchElementException', 'Prints null twice', 'Throws NoSuchElementException on the first call', 'Throws NullPointerException'],
      answer: 0,
      explanation: 'poll() returns null on an empty list; removeFirst() throws NoSuchElementException.',
      whyWrong: ['', 'removeFirst() does not return null; it throws.', 'poll() is the safe version that returns null.', 'No null is dereferenced here.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Benchmarks often show ArrayList beating LinkedList even for many inserts. What is the main reason?',
      options: ['LinkedList is synchronized and slow', 'ArrayList stores references in one contiguous array, which is cache friendly; LinkedList nodes are scattered and each node is an extra object', 'ArrayList inserts are O(1) everywhere', 'The JIT compiler cannot optimise LinkedList'],
      answer: 1,
      explanation: 'Contiguous memory lets the CPU prefetch and use fast bulk copies (System.arraycopy). Pointer-chasing through scattered nodes causes cache misses and more GC work.',
      whyWrong: ['LinkedList is not synchronized.', '', 'ArrayList inserts in the middle are O(n) because of shifting.', 'This is not about the JIT; it is about memory layout.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `LinkedList<String> l = new LinkedList<>();
l.add(null);
l.add(null);
System.out.println(l.size() + " " + l.peekFirst());`,
      options: ['Compilation error', 'NullPointerException', '2 null', '1 null'],
      answer: 2,
      explanation: 'LinkedList allows null elements and duplicates. Note: this makes poll()/peek() returning null ambiguous, which is one reason ArrayDeque forbids null.',
      whyWrong: ['Adding null to a List<String> compiles fine.', 'LinkedList accepts null (ArrayDeque would throw NPE).', '', 'Duplicates are allowed, so both nulls are stored.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'For a new FIFO queue used inside a single thread, what is the usual recommendation?',
      options: ['LinkedList, always', 'Vector', 'Stack', 'ArrayDeque (unless you need null elements or List methods)'],
      answer: 3,
      explanation: 'The ArrayDeque Javadoc says it is likely faster than LinkedList when used as a queue. It is a circular array with good cache locality.',
      whyWrong: ['LinkedList works, but is usually slower and heavier.', 'Vector is a legacy synchronized list, not a queue.', 'Stack is LIFO, not FIFO, and is legacy.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'In which situation does LinkedList genuinely beat ArrayList?',
      options: ['Removing many elements in the middle while already walking the list with an Iterator', 'Reading elements by index in a loop', 'Sorting a large list', 'Storing millions of small objects with minimal memory'],
      answer: 0,
      explanation: 'iterator.remove() on a LinkedList is O(1) per removal (just relinking), while on an ArrayList each removal shifts the rest of the array. (For bulk removal, ArrayList.removeIf is also efficient because it compacts in one pass.)',
      whyWrong: ['', 'get(i) is O(n) on LinkedList.', 'List.sort copies to an array either way; LinkedList gains nothing.', 'LinkedList uses much more memory per element.'],
    },
  ],
  keyDefinitions: [
    { term: 'Node', meaning: 'Private inner object of LinkedList that stores item, prev and next.' },
    { term: 'Doubly linked list', meaning: 'A list where each node points to both its previous and its next node.' },
    { term: 'Deque', meaning: 'Double-ended queue: insert and remove at both ends (addFirst, addLast, pollFirst, pollLast...).' },
    { term: 'Cache locality', meaning: 'Data stored close together in memory is read faster because the CPU loads nearby memory into its cache.' },
    { term: 'RandomAccess', meaning: 'Marker interface for lists with fast O(1) get(i). ArrayList has it; LinkedList does not.' },
  ],
  importantNotes: [
    'O(1): add/remove/get at the first or last position. O(n): get(i), set(i), add(i, e), remove(i), contains(o).',
    'push/pop on a LinkedList work at the FRONT (head) of the list.',
    'Allows null and duplicates; keeps insertion order; not synchronized; iterators are fail-fast.',
    'Never loop with get(i) over a LinkedList; use for-each or an Iterator.',
    'Honest rule of thumb: default to ArrayList for lists and ArrayDeque for queues/stacks. Reach for LinkedList only with a measured reason.',
  ],
  quickRevision: [
    'LinkedList = doubly linked Nodes + first + last + size.',
    'Implements List + Deque → list, queue and stack in one class.',
    'Ends: O(1). By index: O(n) (walks from the nearer end).',
    'More memory per element and poor cache locality → ArrayList usually faster in practice.',
    'Java 21: SequencedCollection → reversed(), getFirst(), getLast().',
  ],
}
