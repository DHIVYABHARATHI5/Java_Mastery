import type { Lesson } from '../types'

export const queueInterface: Lesson = {
  slug: 'm4-queue',
  javaVersion: 'Java 5+ (Queue), Java 6+ (Deque, ArrayDeque)',
  readMinutes: 18,
  kidExplanation:
    'Think of the line at the school canteen. The first child who joins the line is the first child who gets food. New children join at the back, and food is served at the front. Nobody jumps the line. A Queue in Java is exactly this line: you add things at the back and take things from the front. First in, first out.',
  simplerExplanation:
    'A Queue is a waiting line. Join at the back, leave from the front. That is all. Another example: a printer in the office. Five people press "Print". The printer prints the first page sent, then the second, then the third, in the order they arrived. The printer\'s list of jobs is a Queue. In Java you "offer" a job to the back of the line and "poll" the next job from the front.',
  definition:
    'java.util.Queue<E> is an interface in the Collections Framework (it extends Collection<E>) that holds elements waiting to be processed. Most implementations order elements FIFO (first-in, first-out): elements are inserted at the tail and removed from the head. Queue offers two families of methods for insert, remove and examine. One family throws an exception when the operation fails (add, remove, element). The other returns a special value instead (offer returns false, poll and peek return null).',
  why: [
    'Many real problems are "process things in the order they arrived": print jobs, support tickets, incoming orders, messages, requests.',
    'A Queue states your intent clearly. A reader who sees Queue<Order> knows you will add at the back and take from the front, which a plain List does not say.',
    'Breadth-first search (BFS) on trees and graphs needs a FIFO queue. It is one of the most common interview coding patterns.',
    'The concurrent versions (BlockingQueue) solve the producer-consumer problem: one thread adds work, another thread takes it, and the queue handles waiting and thread safety.',
    'Different implementations give different behaviour behind one interface: ArrayDeque for a fast plain FIFO, PriorityQueue for "most important first", LinkedBlockingQueue for thread-safe hand-off.',
  ],
  realWorld: {
    title: 'A customer support ticket desk',
    text: 'Customers raise tickets all day. Each new ticket goes to the end of the pending list. Support agents always pick the oldest ticket first, so nobody waits forever. If the list is empty, the agent simply finds "no ticket" and waits. That pending list is a Queue: offer(ticket) when a ticket is raised, poll() when an agent is free, and peek() to see who is next without taking the ticket.',
  },
  internal: [
    'Queue is only an interface. It declares six core methods: add(e), offer(e), remove(), poll(), element(), peek(). The behaviour (FIFO, priority, blocking) comes from the implementation you choose.',
    'Insert: add(e) throws IllegalStateException if a capacity-restricted queue is full; offer(e) returns false instead. For unbounded queues like ArrayDeque and LinkedList both simply succeed and return true.',
    'Remove the head: remove() throws NoSuchElementException if the queue is empty; poll() returns null instead.',
    'Examine the head without removing: element() throws NoSuchElementException if empty; peek() returns null instead.',
    'ArrayDeque stores elements in a resizable circular array with head and tail indices. offer and poll are amortized O(1) and there are no per-element node objects, so it is usually the fastest general-purpose FIFO queue. It does not allow null.',
    'LinkedList implements Queue (through Deque) using a doubly linked list of Node objects. offer and poll are O(1), but every element costs an extra node object with two pointers. It allows null, which makes poll() returning null ambiguous.',
    'PriorityQueue is a Queue that is NOT FIFO: it orders elements by natural order or a Comparator using a binary heap. offer and poll are O(log n), peek is O(1).',
    'BlockingQueue (java.util.concurrent) extends Queue with put(e), which waits while the queue is full, and take(), which waits while it is empty. Implementations include ArrayBlockingQueue (bounded array), LinkedBlockingQueue (optionally bounded linked nodes), PriorityBlockingQueue and SynchronousQueue.',
    'Queue is not a List: there is no get(index). Iteration order of ArrayDeque and LinkedList is head to tail (FIFO order). For PriorityQueue the iterator order is not sorted order.',
  ],
  syntax: {
    code: `Queue<Type> queue = new ArrayDeque<>();   // plain FIFO queue

// Returns a special value on failure
queue.offer(item);      // add at tail   -> false if full
Type head = queue.poll(); // remove head   -> null if empty
Type next = queue.peek(); // look at head  -> null if empty

// Throws an exception on failure
queue.add(item);        // IllegalStateException if full
queue.remove();         // NoSuchElementException if empty
queue.element();        // NoSuchElementException if empty`,
    note: 'Declare the variable as Queue (the interface) and pick the implementation on the right side. Prefer offer/poll/peek when "empty" or "full" is a normal situation.',
  },
  example: {
    title: 'A support ticket queue with both method families',
    code: `import java.util.ArrayDeque;
import java.util.NoSuchElementException;
import java.util.Queue;

public class QueueDemo {
    public static void main(String[] args) {
        Queue<String> tickets = new ArrayDeque<>();

        tickets.offer("T1-Login issue");
        tickets.offer("T2-Payment failed");
        tickets.add("T3-Reset password");
        System.out.println("Queue: " + tickets);
        System.out.println("Size: " + tickets.size());

        System.out.println("peek(): " + tickets.peek());
        System.out.println("poll(): " + tickets.poll());
        System.out.println("remove(): " + tickets.remove());
        System.out.println("After two removals: " + tickets);

        while (!tickets.isEmpty()) {
            System.out.println("Handling " + tickets.poll());
        }

        System.out.println("poll() on empty: " + tickets.poll());
        System.out.println("peek() on empty: " + tickets.peek());

        try {
            tickets.remove();
        } catch (NoSuchElementException e) {
            System.out.println("remove() on empty threw " + e.getClass().getSimpleName());
        }
        try {
            tickets.element();
        } catch (NoSuchElementException e) {
            System.out.println("element() on empty threw " + e.getClass().getSimpleName());
        }
    }
}`,
    output: `Queue: [T1-Login issue, T2-Payment failed, T3-Reset password]
Size: 3
peek(): T1-Login issue
poll(): T1-Login issue
remove(): T2-Payment failed
After two removals: [T3-Reset password]
Handling T3-Reset password
poll() on empty: null
peek() on empty: null
remove() on empty threw NoSuchElementException
element() on empty threw NoSuchElementException`,
    lineByLine: [
      { lines: '1-3', text: 'Imports: ArrayDeque is the implementation, Queue is the interface, NoSuchElementException is what the throwing methods throw on an empty queue.' },
      { lines: '7', text: 'Variable type is the Queue interface; the object is an ArrayDeque. This is the recommended plain FIFO queue.' },
      { lines: '9-10', text: 'offer() adds each ticket at the tail. On an unbounded ArrayDeque it always returns true.' },
      { lines: '11', text: 'add() also inserts at the tail. On an unbounded queue it behaves the same as offer().' },
      { lines: '12-13', text: 'toString() prints head to tail, so the order matches the arrival order. size() is 3.' },
      { lines: '15', text: 'peek() returns the head ("T1-Login issue") but does not remove it.' },
      { lines: '16', text: 'poll() removes and returns the head. T1 leaves the queue.' },
      { lines: '17', text: 'remove() also removes and returns the head, now T2. On a non-empty queue it acts like poll().' },
      { lines: '18', text: 'Only T3 is left.' },
      { lines: '20-22', text: 'The classic processing loop: keep taking the head until the queue is empty.' },
      { lines: '24-25', text: 'On an empty queue poll() and peek() do not throw; they return null.' },
      { lines: '27-31', text: 'remove() on an empty queue throws NoSuchElementException, which we catch and print.' },
      { lines: '32-36', text: 'element() is the throwing version of peek(); it also throws NoSuchElementException when empty.' },
    ],
  },
  execution: [
    'main() starts and creates an empty ArrayDeque with a small internal array; head and tail indices both point to slot 0.',
    'offer("T1..."), offer("T2..."), add("T3...") each store the element at the tail index and move the tail forward. The queue is now [T1, T2, T3].',
    'Printing the queue walks from head to tail, so it shows T1, T2, T3. size() returns 3.',
    'peek() reads the element at the head index and returns T1 without changing anything.',
    'poll() reads T1, clears that slot (sets it to null so it can be garbage collected), moves head forward, and returns T1.',
    'remove() does the same for T2 because the queue is not empty.',
    'The while loop polls T3 and prints "Handling T3-Reset password". Now head == tail, so isEmpty() is true and the loop stops.',
    'poll() and peek() on the empty queue return null, which prints as "null".',
    'remove() and element() on the empty queue throw NoSuchElementException. Each catch block prints the exception\'s simple name.',
  ],
  diagram: {
    title: 'FIFO queue and its two method families',
    ascii: `            remove from HEAD                    insert at TAIL
                  ▲                                    │
                  │                                    ▼
   poll()/remove()   ┌──────┬──────┬──────┬──────┐   offer()/add()
   peek()/element()  │  T1  │  T2  │  T3  │      │
                     └──────┴──────┴──────┴──────┘
                      head                  tail

  ┌───────────┬──────────────────────────┬──────────────────────────┐
  │ Operation │ Throws exception         │ Returns special value    │
  ├───────────┼──────────────────────────┼──────────────────────────┤
  │ Insert    │ add(e)   IllegalState... │ offer(e)  -> false       │
  │ Remove    │ remove() NoSuchElement.. │ poll()    -> null        │
  │ Examine   │ element() NoSuchElement. │ peek()    -> null        │
  └───────────┴──────────────────────────┴──────────────────────────┘

  BlockingQueue adds:  put(e) waits while full,  take() waits while empty`,
  },
  mistakes: [
    { mistake: 'Calling remove() or element() in a loop without checking isEmpty(), and getting NoSuchElementException at the end.', fix: 'Use poll()/peek() and check for null, or check !queue.isEmpty() before calling remove().' },
    { mistake: 'Putting null into a queue: ArrayDeque.offer(null) and PriorityQueue.offer(null) throw NullPointerException.', fix: 'Never store null in a queue. poll() uses null to mean "empty", so null elements would be ambiguous anyway (LinkedList allows them, but avoid it).' },
    { mistake: 'Using java.util.Stack or a List and calling list.remove(0) as a queue. ArrayList.remove(0) shifts every element, which is O(n).', fix: 'Use ArrayDeque for a FIFO queue: offer and poll are amortized O(1).' },
    { mistake: 'Expecting a PriorityQueue to be FIFO, or expecting System.out.println(priorityQueue) to show sorted order.', fix: 'PriorityQueue removes the smallest (or highest-priority) element first. Only poll() order is sorted; its toString/iterator shows internal heap order.' },
    { mistake: 'Sharing an ArrayDeque or LinkedList between producer and consumer threads.', fix: 'They are not thread-safe. Use a BlockingQueue such as LinkedBlockingQueue or ArrayBlockingQueue, with put() and take().' },
    { mistake: 'Writing a consumer that spins on while (queue.poll() == null) {} and burns CPU.', fix: 'Use BlockingQueue.take(), which parks the thread until an element arrives, or poll(timeout, unit).' },
  ],
  realTimeUsage: [
    'Thread pools: ThreadPoolExecutor, which sits behind Spring\'s ThreadPoolTaskExecutor and @Async, keeps waiting tasks in a BlockingQueue (by default a LinkedBlockingQueue whose capacity you can set with queueCapacity).',
    'Producer-consumer pipelines in backend services: one thread reads records from a file or Kafka topic and put()s them into a LinkedBlockingQueue; worker threads take() and process them, for example batching inserts into the database.',
    'Breadth-first traversal: walking a category tree or an org chart level by level (for example to build a menu or a reporting hierarchy from JPA entities) uses an ArrayDeque as a FIFO queue.',
    'Message brokers such as RabbitMQ, ActiveMQ and Amazon SQS apply the same queue idea across servers. Spring Boot apps use them through @RabbitListener or @JmsListener, while java.util.Queue is the in-memory version.',
    'Rate limiting and retry buffers: a bounded ArrayBlockingQueue with offer() lets a service reject extra work (offer returns false) instead of running out of memory.',
  ],
  interview: [
    {
      q: 'What is the difference between offer() and add(), and between poll() and remove()?',
      a: 'They do the same job but fail differently. add() throws IllegalStateException when a capacity-restricted queue is full; offer() returns false. remove() throws NoSuchElementException when the queue is empty; poll() returns null. Likewise element() throws on empty while peek() returns null. On unbounded queues like ArrayDeque, add and offer both always succeed. Use the offer/poll/peek family when full or empty is a normal, expected situation, and the throwing family when it would be a bug.',
      followUps: ['What does offer() return on an ArrayBlockingQueue that is full?', 'Why does a queue usually not allow null elements?'],
    },
    {
      q: 'Which Queue implementation would you choose and why: ArrayDeque, LinkedList or PriorityQueue?',
      a: 'For a plain FIFO queue, ArrayDeque: it is backed by a circular array, offer and poll are amortized O(1), it has good cache locality and no node objects. LinkedList is also O(1) but allocates a node per element and is generally slower; its main reason to exist is the List API and allowing null. PriorityQueue is for when the next element must be the smallest or highest-priority one rather than the oldest; offer and poll are O(log n). None of these is thread-safe.',
      followUps: ['What is the time complexity of contains() on ArrayDeque?', 'Can you use ArrayDeque as a stack too?'],
    },
    {
      q: 'How would you implement producer-consumer in Java?',
      a: 'Use a BlockingQueue, for example new LinkedBlockingQueue<>(100) or new ArrayBlockingQueue<>(100). The producer calls put(item), which blocks while the queue is full; the consumer calls take(), which blocks while it is empty. The queue handles locking and waiting internally, so you do not write wait()/notify() yourself. A bounded queue also gives back-pressure: a fast producer slows down instead of filling memory.',
      followUps: ['How do you stop the consumer cleanly? (poison pill or interrupt)', 'Difference between ArrayBlockingQueue and LinkedBlockingQueue?', 'What is a SynchronousQueue?'],
    },
    {
      q: 'Is Queue always FIFO?',
      a: 'No. The Queue interface only says elements wait at a head to be removed. ArrayDeque, LinkedList and LinkedBlockingQueue are FIFO. PriorityQueue orders by priority (natural order or a Comparator). A Deque used with push/pop behaves as LIFO. Every Queue implementation must specify its ordering, but the interface does not force FIFO.',
      followUps: ['How does PriorityQueue decide the order?', 'What does DelayQueue do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does FIFO mean for a Queue?',
      options: ['The first element added is the first element removed', 'The last element added is the first element removed', 'The smallest element is removed first', 'Elements can be removed from any position'], answer: 0,
      explanation: 'FIFO = First In, First Out. Elements are added at the tail and removed from the head, like a waiting line.',
      whyWrong: ['', 'That is LIFO, the behaviour of a stack.', 'That is how a PriorityQueue with natural order behaves, not FIFO.', 'A queue only removes from the head.'],
    },
    {
      difficulty: 'BASIC', question: 'What does poll() return when the queue is empty?',
      options: ['It throws NoSuchElementException', 'null', '0', 'It waits until an element arrives'], answer: 1,
      explanation: 'poll() belongs to the "special value" family: on an empty queue it returns null instead of throwing.',
      whyWrong: ['That is remove() (and element()).', '', 'Queues hold objects; there is no default 0.', 'Waiting is take() on a BlockingQueue.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these classes does NOT implement the Queue interface?',
      options: ['LinkedList', 'ArrayDeque', 'PriorityQueue', 'ArrayList'], answer: 3,
      explanation: 'ArrayList implements List only. LinkedList and ArrayDeque implement Deque (which extends Queue), and PriorityQueue implements Queue.',
      whyWrong: ['LinkedList implements both List and Deque, so it is a Queue.', 'ArrayDeque implements Deque, which extends Queue.', 'PriorityQueue implements Queue.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Queue<Integer> q = new LinkedList<>();
q.offer(1); q.offer(2); q.offer(3);
q.poll();
q.offer(4);
System.out.println(q.peek() + " " + q);`,
      options: ['1 [1, 2, 3, 4]', '4 [2, 3, 4]', '2 [2, 3, 4]', '3 [4, 3, 2]'], answer: 2,
      explanation: 'poll() removes the head 1. offer(4) adds at the tail. The head is now 2 and the queue prints head to tail: [2, 3, 4].',
      whyWrong: ['poll() already removed 1.', 'peek() returns the head, not the last element added.', '', 'A FIFO queue prints head to tail, not reversed, and 2 is the head.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this runs?',
      code: `Queue<Integer> q = new ArrayDeque<>();
System.out.println(q.element());`,
      options: ['Prints null', 'Compilation error', 'Throws NoSuchElementException', 'Prints 0'], answer: 2,
      explanation: 'element() is the throwing version of peek(). On an empty queue it throws NoSuchElementException.',
      whyWrong: ['peek() would print null; element() throws.', 'The code compiles fine; element() is part of Queue.', '', 'Queues never return a default 0.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `ArrayBlockingQueue<String> q = new ArrayBlockingQueue<>(2);
System.out.println(q.offer("a") + " " + q.offer("b") + " " + q.offer("c"));`,
      options: ['true true false', 'true true true', 'Throws IllegalStateException', 'The program waits forever'], answer: 0,
      explanation: 'The queue has capacity 2. The third offer() fails, and offer() reports failure by returning false. add("c") would have thrown IllegalStateException: Queue full.',
      whyWrong: ['', 'Capacity is fixed at 2; the third element does not fit.', 'Only add() throws when full; offer() returns false.', 'Only put() waits when the queue is full.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Queue<String> q = new ArrayDeque<>();
q.offer(null);`,
      options: ['null is added and size() becomes 1', 'offer() returns false', 'Compilation error', 'Throws NullPointerException'], answer: 3,
      explanation: 'ArrayDeque does not permit null elements; offer(null) throws NullPointerException. This keeps poll()/peek() returning null unambiguous.',
      whyWrong: ['LinkedList would allow this, but ArrayDeque does not.', 'offer() returns false only for capacity problems, not for null.', 'It compiles; the check happens at runtime.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'A consumer thread calls take() on an empty LinkedBlockingQueue. What happens?',
      options: ['It returns null immediately', 'It blocks until another thread adds an element (or the thread is interrupted)', 'It throws NoSuchElementException', 'It throws IllegalStateException'], answer: 1,
      explanation: 'take() waits while the queue is empty. When a producer adds an element, the consumer wakes up and receives it. It throws InterruptedException if interrupted while waiting.',
      whyWrong: ['That is poll().', '', 'That is remove() on a non-blocking queue.', 'IllegalStateException is thrown by add() on a full bounded queue.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is ArrayDeque usually preferred over LinkedList as a FIFO queue?',
      options: ['ArrayDeque is thread-safe', 'ArrayDeque uses a circular array: no node object per element and better cache locality, with amortized O(1) offer/poll', 'LinkedList cannot be used as a Queue', 'ArrayDeque keeps elements sorted'], answer: 1,
      explanation: 'Both give O(1) queue operations, but ArrayDeque stores elements in one array, avoiding per-node allocations and pointer chasing. The ArrayDeque Javadoc says it is likely faster than LinkedList when used as a queue.',
      whyWrong: ['Neither is thread-safe.', '', 'LinkedList implements Deque, so it is a Queue.', 'ArrayDeque keeps insertion order, not sorted order.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a producer-consumer design, which approach is the standard, safest choice in modern Java?',
      options: ['A shared ArrayList with synchronized blocks', 'A shared ArrayDeque polled in a busy loop', 'A shared LinkedList with wait()/notify()', 'A BlockingQueue with put() in the producer and take() in the consumer'], answer: 3,
      explanation: 'BlockingQueue implementations handle locking and waiting internally. put() blocks when full and take() blocks when empty, which gives thread safety and back-pressure with no manual wait/notify code.',
      whyWrong: ['Possible, but you must hand-write all the waiting logic, and ArrayList.remove(0) is O(n).', 'ArrayDeque is not thread-safe, and busy-waiting wastes CPU.', 'It can work but is error-prone; BlockingQueue already does this correctly.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Queue', meaning: 'Interface for a collection that holds elements before processing; usually FIFO, with insertion at the tail and removal at the head.' },
    { term: 'FIFO', meaning: 'First In, First Out: elements leave in the same order they arrived.' },
    { term: 'Head / Tail', meaning: 'The head is the next element to be removed; the tail is where new elements are added.' },
    { term: 'offer / poll / peek', meaning: 'Insert, remove-head, examine-head methods that return false or null on failure.' },
    { term: 'add / remove / element', meaning: 'The same operations, but they throw IllegalStateException or NoSuchElementException on failure.' },
    { term: 'BlockingQueue', meaning: 'Thread-safe Queue from java.util.concurrent with put() and take(), which wait when the queue is full or empty.' },
  ],
  importantNotes: [
    'Queue is an interface. Common implementations: ArrayDeque (FIFO), LinkedList (FIFO), PriorityQueue (priority order), and BlockingQueue implementations for threads.',
    'offer/poll/peek return false/null; add/remove/element throw exceptions.',
    'ArrayDeque and PriorityQueue reject null with NullPointerException. LinkedList accepts null, but then poll() returning null is ambiguous.',
    'ArrayDeque, LinkedList and PriorityQueue are not thread-safe. Use java.util.concurrent queues when threads share a queue.',
    'Do not use ArrayList.remove(0) as a queue: it is O(n) because every element shifts left.',
  ],
  quickRevision: [
    'Queue = waiting line: offer at the tail, poll at the head.',
    'Special-value family: offer → false, poll → null, peek → null.',
    'Exception family: add → IllegalStateException, remove/element → NoSuchElementException.',
    'Default choice: Queue<T> q = new ArrayDeque<>(); amortized O(1) offer and poll.',
    'Producer-consumer: BlockingQueue with put() and take().',
  ],
}
