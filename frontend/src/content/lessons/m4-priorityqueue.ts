import type { Lesson } from '../types'

export const priorityQueue: Lesson = {
  slug: 'm4-priorityqueue',
  javaVersion: 'Java 5+',
  readMinutes: 20,
  kidExplanation:
    'Imagine a hospital waiting room. People do not see the doctor in the order they arrived. A child with a broken arm goes before someone with a small scratch, even if the scratch person came first. The nurse always calls the most urgent patient next. A PriorityQueue is that waiting room: whatever is "most important" (in Java, the smallest by default) always comes out first.',
  simplerExplanation:
    'A PriorityQueue is a line where the most important item always jumps to the front. You can put things in any order, but when you take one out, you always get the most important one. Another example: a bag of numbered balls where your hand magically always pulls out the smallest number. Put in 40, 10, 30, 5, 20 in any order, and you will pull out 5, then 10, then 20, then 30, then 40.',
  definition:
    'java.util.PriorityQueue<E> is an unbounded Queue implementation that orders its elements by their natural ordering (Comparable) or by a Comparator given at construction. The head is always the least element according to that ordering, so by default it is a min-heap. It is implemented as a binary heap stored in an array: offer() and poll() are O(log n), peek() is O(1). It does not allow null elements and is not thread-safe.',
  why: [
    'Many problems need "always give me the next most important item": task scheduling by priority, the cheapest path in Dijkstra\'s algorithm, the earliest deadline, the next event in a simulation.',
    'Fully sorting a list every time a new item arrives costs O(n log n). A heap only costs O(log n) per insert or removal, and O(1) to look at the top.',
    'Top-K problems (the 10 highest scores, the 5 most frequent words) can be solved in O(n log k) with a heap of size k, without sorting all n elements.',
    'Merging K sorted lists or streams, finding a running median, and "K closest points" are classic interview problems built on PriorityQueue.',
  ],
  realWorld: {
    title: 'An airline boarding gate',
    text: 'Passengers arrive at the gate at random times, but boarding is by priority: first class, then business, then priority members, then economy. The gate agent does not sort the whole crowd again whenever someone arrives. They just know who is next. A PriorityQueue works the same way: offer() adds a passenger in O(log n), peek() tells you who boards next in O(1), and poll() boards them in O(log n).',
  },
  internal: [
    'A PriorityQueue keeps its elements in an Object[] array called queue that represents a complete binary tree (a binary heap). There are no node objects.',
    'For an element at index i, its children are at 2*i + 1 and 2*i + 2, and its parent is at (i - 1) / 2. The root (the smallest element) is always at index 0.',
    'Heap property: every parent is less than or equal to its children (according to the Comparator or compareTo). Siblings are NOT ordered relative to each other, which is why the array is not sorted.',
    'offer(e): put e in the first free slot at the end of the array, then "sift up": while e is smaller than its parent, swap them. At most about log2(n) swaps, so O(log n).',
    'poll(): take the root (index 0), move the last element into the root slot, then "sift down": swap it with its smaller child until neither child is smaller. Also O(log n).',
    'peek() just returns queue[0], so it is O(1). remove(Object) and contains(Object) scan the array linearly, so they are O(n).',
    'The default initial capacity is 11. When the array is full, it grows (roughly doubling while small, then by about 50%), so offer is O(log n) amortized.',
    'toString() and iterator() walk the array from index 0 to the end, so they show heap order, not sorted order. Only repeated poll() gives sorted order.',
    'Constructing a PriorityQueue from an existing collection (new PriorityQueue<>(collection)) uses heapify, which builds the heap in O(n).',
    'null is rejected with NullPointerException. Elements that are not Comparable (and no Comparator given) cause ClassCastException when they are added.',
  ],
  syntax: {
    code: `// Min-heap: natural order, smallest first
PriorityQueue<Integer> minHeap = new PriorityQueue<>();

// Max-heap: reverse of natural order, largest first
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());

// Custom objects with a Comparator
PriorityQueue<Task> tasks =
    new PriorityQueue<>(Comparator.comparingInt(Task::priority));

minHeap.offer(42);           // O(log n)
Integer smallest = minHeap.peek();  // O(1), null if empty
Integer removed = minHeap.poll();   // O(log n), null if empty`,
    note: 'The head is always the LEAST element by the ordering. To get "largest first", reverse the ordering with Collections.reverseOrder() or comparator.reversed().',
  },
  example: {
    title: 'Min-heap, max-heap and top-K scores',
    code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.PriorityQueue;

public class PriorityQueueDemo {
    public static void main(String[] args) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int n : new int[] {40, 10, 30, 5, 20}) {
            minHeap.offer(n);
        }
        System.out.println("Printed (heap array order): " + minHeap);
        System.out.println("peek(): " + minHeap.peek());

        StringBuilder sorted = new StringBuilder();
        while (!minHeap.isEmpty()) {
            sorted.append(minHeap.poll()).append(" ");
        }
        System.out.println("poll() order: " + sorted.toString().trim());

        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
        maxHeap.addAll(List.of(40, 10, 30, 5, 20));
        System.out.println("Max-heap peek(): " + maxHeap.peek());

        int[] scores = {72, 95, 61, 88, 99, 54, 90};
        System.out.println("Top 3 scores: " + topK(scores, 3));
    }

    static List<Integer> topK(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int n : nums) {
            heap.offer(n);
            if (heap.size() > k) {
                heap.poll();
            }
        }
        List<Integer> result = new ArrayList<>(heap);
        result.sort(Collections.reverseOrder());
        return result;
    }
}`,
    output: `Printed (heap array order): [5, 10, 30, 40, 20]
peek(): 5
poll() order: 5 10 20 30 40
Max-heap peek(): 40
Top 3 scores: [99, 95, 90]`,
    lineByLine: [
      { lines: '1-4', text: 'Imports. PriorityQueue is in java.util; Collections gives reverseOrder().' },
      { lines: '8', text: 'A PriorityQueue with no Comparator uses natural order (Integer.compareTo), so it is a min-heap.' },
      { lines: '9-11', text: 'offer() each number. Every offer adds at the end of the array and sifts the element up to its correct place.' },
      { lines: '12', text: 'Printing shows the internal array: [5, 10, 30, 40, 20]. It is a valid heap, but it is NOT sorted (40 comes before 20).' },
      { lines: '13', text: 'peek() returns the root, queue[0], which is the smallest element: 5. O(1).' },
      { lines: '15-18', text: 'Repeatedly poll() until empty. Each poll removes the current smallest and re-heapifies in O(log n).' },
      { lines: '19', text: 'The poll order is sorted: 5 10 20 30 40. This is heap sort in action.' },
      { lines: '21', text: 'Collections.reverseOrder() flips the comparison, so the "least" element by this comparator is the largest number: a max-heap.' },
      { lines: '22-23', text: 'addAll offers each element. peek() now returns the largest value, 40.' },
      { lines: '25-26', text: 'Find the 3 highest scores using the topK helper.' },
      { lines: '29-30', text: 'topK keeps a MIN-heap of at most k elements. Its root is the smallest of the current top k.' },
      { lines: '31-35', text: 'Add each number. If the heap grows beyond k, poll() throws away the smallest. What survives are the k largest values.' },
      { lines: '37-39', text: 'Copy the heap into a list (heap order is not sorted), sort it in descending order, and return [99, 95, 90].' },
    ],
  },
  execution: [
    'offer(40): array [40]. offer(10): placed at index 1, smaller than parent 40, so they swap: [10, 40].',
    'offer(30): placed at index 2, parent is 10, no swap: [10, 40, 30].',
    'offer(5): placed at index 3, parent index 1 holds 40, swap: [10, 5, 30, 40]; parent index 0 holds 10, swap again: [5, 10, 30, 40].',
    'offer(20): placed at index 4, parent index 1 holds 10, 20 > 10 so it stays: [5, 10, 30, 40, 20]. That is exactly what println prints.',
    'peek() reads index 0 and prints 5.',
    'poll() removes 5, moves the last element (20) to the root, then sifts it down: compare with children 10 and 30, swap with 10. Array becomes [10, 20, 30, 40]. Repeating gives 10, 20, 30, 40.',
    'The max-heap uses the reversed comparator, so its root holds 40 and peek() prints 40.',
    'topK: after 72, 95, 61 the heap holds {61, 72, 95}. Adding 88 makes 4 elements, so poll() drops 61. Adding 99 drops 72. Adding 54 drops 54 itself (it is the smallest). Adding 90 drops 88. Left: {90, 95, 99}.',
    'The result list is sorted in reverse order and printed as [99, 95, 90].',
  ],
  diagram: {
    title: 'Binary min-heap stored in an array',
    ascii: `   Tree view (heap property: parent <= children)

                    [0] 5
                   /      \\
              [1] 10      [2] 30
              /    \\
          [3] 40  [4] 20

   Array view (what toString() prints):
   index:   0    1    2    3    4
          ┌────┬────┬────┬────┬────┐
   queue  │ 5  │ 10 │ 30 │ 40 │ 20 │   <- valid heap, NOT sorted
          └────┴────┴────┴────┴────┘
   parent(i) = (i-1)/2     left(i) = 2i+1     right(i) = 2i+2

   offer(x): put at end  -> sift UP   (swap with parent)        O(log n)
   poll():   take [0], move last to [0] -> sift DOWN (smaller child)  O(log n)
   peek():   return [0]                                         O(1)`,
  },
  mistakes: [
    { mistake: 'Printing or iterating a PriorityQueue and expecting sorted output.', fix: 'toString() and for-each show heap array order. To get sorted order, poll() repeatedly, or copy to a list and sort it.' },
    { mistake: 'Expecting the default PriorityQueue to return the largest element first.', fix: 'The default is a min-heap. Use new PriorityQueue<>(Collections.reverseOrder()) or comparator.reversed() for a max-heap.' },
    { mistake: 'Writing a comparator as (a, b) -> a - b for int values.', fix: 'Subtraction can overflow for large or negative numbers. Use Integer.compare(a, b) or Comparator.comparingInt(...).' },
    { mistake: 'Adding objects that are not Comparable without passing a Comparator.', fix: 'This throws ClassCastException at runtime when the element is added. Implement Comparable or pass a Comparator to the constructor.' },
    { mistake: 'Changing a field used by the comparator after the object is inside the queue.', fix: 'The heap does not re-order itself. Remove the object, change it, and offer it again.' },
    { mistake: 'Adding null.', fix: 'PriorityQueue throws NullPointerException for null. Use an Optional or a sentinel object instead.' },
    { mistake: 'Using PriorityQueue from several threads.', fix: 'It is not thread-safe. Use PriorityBlockingQueue from java.util.concurrent.' },
  ],
  realTimeUsage: [
    'java.util.concurrent uses heaps internally: ScheduledThreadPoolExecutor (behind Spring\'s @Scheduled with a ThreadPoolTaskScheduler) keeps scheduled tasks in a delay-ordered heap queue so the next task to run is always at the head.',
    'PriorityBlockingQueue can be given to a ThreadPoolExecutor so that urgent jobs (for example, password-reset emails) are processed before bulk jobs (newsletters) in a backend service.',
    'Leaderboards and reports: computing the top N customers, products or error codes from a large result set in a Spring Boot service with a size-N min-heap instead of sorting everything in memory.',
    'Routing and recommendation code uses PriorityQueue for Dijkstra\'s shortest path and A* search, and for merging several sorted result streams (k-way merge).',
    'When the data lives in a database, ORDER BY ... LIMIT N in SQL (or a Spring Data method like findTop10ByOrderByScoreDesc) is usually better; PriorityQueue is for data already in memory or arriving as a stream.',
  ],
  interview: [
    {
      q: 'How does PriorityQueue work internally?',
      a: 'It is a binary heap stored in an array. The element at index 0 is the least according to natural order or the Comparator. For index i, children are at 2i+1 and 2i+2, parent at (i-1)/2. offer() adds at the end and sifts up; poll() removes the root, moves the last element to the root and sifts down. Both are O(log n). peek() is O(1). contains() and remove(Object) are O(n) because they scan the array.',
      followUps: ['Why is iterating a PriorityQueue not in sorted order?', 'What is the complexity of building a heap from n elements?'],
    },
    {
      q: 'How do you create a max-heap in Java?',
      a: 'Pass a reversed comparator: new PriorityQueue<>(Collections.reverseOrder()) for natural-order types, or new PriorityQueue<>(Comparator.comparing(Employee::getSalary).reversed()) for custom types. The heap still puts the "least" element at the head, but the reversed comparator makes the largest value the least.',
      followUps: ['Why is (a, b) -> b - a a risky comparator?', 'How would you order by salary descending, then name ascending?'],
    },
    {
      q: 'Find the K largest elements in an array of n numbers. What is the best approach?',
      a: 'Use a min-heap of size k. For each number, offer it; if the size exceeds k, poll() the smallest. At the end the heap holds the k largest. Time O(n log k), extra space O(k). This beats sorting (O(n log n)) when k is much smaller than n and works for streams where you cannot hold all data. Quickselect gives average O(n) but modifies the array and is worst case O(n^2).',
      followUps: ['Why a MIN-heap for the K LARGEST?', 'How would you find the K most frequent words?', 'How do you find a running median? (two heaps)'],
    },
    {
      q: 'PriorityQueue vs TreeSet: when would you use each?',
      a: 'Both keep elements ordered. PriorityQueue allows duplicates, gives O(1) access only to the minimum, and is simpler and faster for "take the next smallest" work. TreeSet is a red-black tree: no duplicates (by comparator), O(log n) add, remove and contains, both first() and last(), range views like headSet/tailSet, and sorted iteration. Use PriorityQueue for scheduling/top-K, TreeSet when you need sorted iteration, uniqueness or lookups.',
      followUps: ['What is the complexity of remove(Object) in each?', 'Which one is thread-safe? (neither; PriorityBlockingQueue / ConcurrentSkipListSet)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'With the default constructor, which element does a PriorityQueue<Integer> return from poll()?',
      options: ['The first element added', 'The smallest element', 'The largest element', 'A random element'], answer: 1,
      explanation: 'With natural ordering the head is the least element, so PriorityQueue is a min-heap by default.',
      whyWrong: ['That is FIFO, like ArrayDeque.', '', 'You need a reversed comparator for a max-heap.', 'The order is fully determined by the comparison.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the time complexity of peek() on a PriorityQueue?',
      options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 2,
      explanation: 'The head is always stored at index 0 of the heap array, so peek() just reads it.',
      whyWrong: ['No scanning is needed.', 'O(log n) is offer() and poll(), which must re-heapify.', '', 'That is the cost of sorting all elements.'],
    },
    {
      difficulty: 'BASIC', question: 'Which line creates a max-heap of integers?',
      options: ['new PriorityQueue<Integer>(Collections.reverseOrder())', 'new PriorityQueue<Integer>(true)', 'new PriorityQueue<Integer>().reverse()', 'new MaxPriorityQueue<Integer>()'], answer: 0,
      explanation: 'A reversed comparator makes the largest value the "least", so it sits at the head.',
      whyWrong: ['', 'There is no boolean constructor.', 'PriorityQueue has no reverse() method.', 'No such class exists in the JDK.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(3); pq.offer(1); pq.offer(2);
System.out.println(pq);`,
      options: ['[1, 2, 3]', '[3, 1, 2]', '[1, 3, 2]', '[3, 2, 1]'], answer: 2,
      explanation: 'offer(3): [3]. offer(1): 1 sifts up above 3: [1, 3]. offer(2): placed at index 2, parent is 1, no swap: [1, 3, 2]. toString() shows the heap array, which is not sorted.',
      whyWrong: ['toString() does not sort; it prints the heap array.', 'That is insertion order; offer(1) moved 1 to the root.', '', 'This is neither the heap order nor a min-heap.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 4));
while (!pq.isEmpty()) System.out.print(pq.poll() + " ");`,
      options: ['5 1 4', '5 4 1', '1 5 4', '1 4 5'], answer: 3,
      explanation: 'Each poll() returns the current smallest, so the output is in ascending order.',
      whyWrong: ['That is insertion order; PriorityQueue is not FIFO.', 'That would be a max-heap.', 'poll() always takes the smallest remaining, so 4 comes before 5.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when you call pq.offer(null) on a PriorityQueue<Integer>?',
      options: ['null is stored at the end', 'NullPointerException is thrown', 'offer returns false', 'null becomes the head'], answer: 1,
      explanation: 'PriorityQueue does not permit null elements, because null cannot be compared.',
      whyWrong: ['null is never stored.', '', 'offer() does not report null by returning false; it throws.', 'null cannot be compared, so it can never be the head.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `class Task { }
PriorityQueue<Task> pq = new PriorityQueue<>();
pq.add(new Task());`,
      options: ['Throws ClassCastException at runtime', 'Compilation error', 'Works; the single task becomes the head', 'Throws NullPointerException'], answer: 0,
      explanation: 'With no Comparator, PriorityQueue casts each added element to Comparable. Task does not implement Comparable, so add() throws ClassCastException, even for the first element.',
      whyWrong: ['', 'The generic type has no Comparable bound, so it compiles.', 'The cast to Comparable happens even for the first element.', 'Nothing here is null.'],
    },
    {
      difficulty: 'ADVANCED', question: 'You keep a min-heap of size k to find the k largest of n numbers. What is the time complexity?',
      options: ['O(n)', 'O(k log n)', 'O(n log n)', 'O(n log k)'], answer: 3,
      explanation: 'Each of the n numbers costs at most one offer and one poll on a heap of size about k, so each is O(log k). Total O(n log k), with O(k) space.',
      whyWrong: ['A heap cannot do this in linear time; average O(n) needs quickselect.', 'The heap size is k, not n, and we process all n elements.', 'That is the cost of sorting everything; the heap is smaller than n.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does iterating a PriorityQueue with for-each not give sorted order?',
      options: ['Because of hash collisions', 'Because PriorityQueue stores elements in insertion order', 'Because the iterator walks the heap array, where only parent <= child is guaranteed, not full sorting', 'Because the iterator is fail-safe'], answer: 2,
      explanation: 'A heap is only partially ordered. The iterator returns array slots in index order. Only poll(), which re-heapifies after each removal, gives elements in sorted order.',
      whyWrong: ['PriorityQueue does not use hashing.', 'Elements are moved during sift-up and sift-down, so it is not insertion order either.', '', 'The PriorityQueue iterator is fail-fast, and that has nothing to do with ordering.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Several worker threads need to take jobs in priority order from a shared queue. Which class fits?',
      options: ['PriorityQueue', 'PriorityBlockingQueue', 'ArrayDeque', 'TreeMap'], answer: 1,
      explanation: 'PriorityBlockingQueue is thread-safe, orders by priority like PriorityQueue, and its take() blocks while the queue is empty. It can be passed to a ThreadPoolExecutor.',
      whyWrong: ['PriorityQueue is not thread-safe.', '', 'ArrayDeque is FIFO and not thread-safe.', 'TreeMap is a sorted map, not thread-safe, and has no blocking take().'],
    },
  ],
  keyDefinitions: [
    { term: 'PriorityQueue', meaning: 'Unbounded Queue whose head is always the least element by natural order or a Comparator.' },
    { term: 'Binary heap', meaning: 'A complete binary tree stored in an array where every parent is <= its children (min-heap).' },
    { term: 'Sift up / sift down', meaning: 'Swapping an element with its parent (after insert) or with its smaller child (after removing the root) to restore the heap property.' },
    { term: 'Min-heap / Max-heap', meaning: 'Min-heap: smallest at the root (default). Max-heap: largest at the root (use a reversed comparator).' },
    { term: 'Comparator', meaning: 'An object that defines the order of two elements; passed to the PriorityQueue constructor to override natural ordering.' },
    { term: 'Top-K pattern', meaning: 'Keep a heap of size k to find the k largest (min-heap) or k smallest (max-heap) elements in O(n log k).' },
  ],
  importantNotes: [
    'Default PriorityQueue is a MIN-heap. Use Collections.reverseOrder() or comparator.reversed() for a max-heap.',
    'offer/poll: O(log n). peek: O(1). contains/remove(Object): O(n). Building from a collection: O(n).',
    'toString() and iterator() are NOT sorted. Only poll() returns elements in priority order.',
    'No null elements (NullPointerException). Non-Comparable elements without a Comparator give ClassCastException.',
    'Duplicates are allowed. Ties have no guaranteed order; PriorityQueue is not stable.',
    'Not thread-safe. Use PriorityBlockingQueue for concurrent access.',
  ],
  quickRevision: [
    'PriorityQueue = binary heap in an array; head = smallest.',
    'children of i: 2i+1, 2i+2; parent: (i-1)/2.',
    'Max-heap: new PriorityQueue<>(Collections.reverseOrder()).',
    'Printing shows heap order; poll() shows sorted order.',
    'K largest → min-heap of size k → O(n log k).',
  ],
}
