import type { Lesson } from '../types'

export const reduceOperation: Lesson = {
  slug: 'm6-reduce',
  javaVersion: 'Java 8+',
  readMinutes: 20,
  kidExplanation:
    'You have a jar of coins and want to know how much money is inside. You start with "0 rupees" in your head. You take out one coin, add it: 5. Take the next, add it: 15. And again, and again, until the jar is empty. The number in your head at the end is the total. reduce() does exactly this: it starts with a value (0) and combines it with every item, one by one, until only ONE answer is left.',
  simplerExplanation:
    'Think of making a snowball. You start with a small ball of snow, roll it over the ground, and it picks up more snow each time until you have one big snowball. The small starting ball is the "identity", rolling is the "accumulator", and the big ball is the result. Another example: a cricket scorer. The score starts at 0, and after every ball the scorer adds the runs. At the end of the innings there is one number: the total. reduce() turns many values into one value.',
  definition:
    'reduce() is a terminal operation that combines all elements of a stream into a single result by repeatedly applying a function. It has three forms: reduce(identity, accumulator) returns T; reduce(accumulator) returns Optional<T> (empty if the stream is empty); and reduce(identity, accumulator, combiner) returns U, where the result type can differ from the element type and the combiner merges partial results (used in parallel). The accumulator must be associative and stateless, and the identity must be a true identity for it.',
  why: [
    'To compute a single value from many: total, product, maximum, minimum, a combined string.',
    'It is the general idea behind sum(), max(), min() and count(), so understanding it explains how they work.',
    'It works safely in parallel when the function is associative and the identity is correct: each thread reduces its chunk, then the partial results are combined.',
    'It is a favourite interview topic: identity rules, Optional return, the combiner, and reduce vs collect.',
  ],
  realWorld: {
    title: 'Total amount of a shopping cart',
    text: 'A shopping cart has items with prices. At checkout the app needs ONE number: the total. In Java: cart.stream().map(Item::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add). BigDecimal.ZERO is the starting value (identity) and BigDecimal::add combines each price into the running total.',
  },
  internal: [
    'reduce() is a terminal operation, so calling it starts the pipeline. Elements flow through earlier stages one at a time and are fed into the accumulator.',
    'Sequentially, reduce(identity, acc) works like a loop: result = identity; for each element: result = acc.apply(result, element); return result.',
    'reduce(acc) without an identity uses the first element as the starting value. If the stream is empty there is no first element, so it returns Optional.empty() instead of guessing.',
    'In parallel, the stream is split into chunks. Each chunk starts from the identity and reduces its own elements, then partial results are merged with the combiner (or the accumulator in the 2-argument form). That is why the identity is applied once per chunk, and why a wrong identity gives wrong, run-dependent answers.',
    'Associativity, (a op b) op c == a op (b op c), lets the framework group elements in any way. + , *, max, min and string concat are associative; subtraction and division are not.',
    'reduce() treats values as immutable: each step should return a NEW value. For building containers like lists, maps or StringBuilders, collect() (mutable reduction) is the correct tool.',
  ],
  syntax: {
    code: `// 1) identity + accumulator  → T
T reduce(T identity, BinaryOperator<T> accumulator)
int sum = nums.stream().reduce(0, Integer::sum);

// 2) accumulator only  → Optional<T>
Optional<T> reduce(BinaryOperator<T> accumulator)
Optional<Integer> max = nums.stream().reduce(Integer::max);

// 3) identity + accumulator + combiner  → U
<U> U reduce(U identity,
             BiFunction<U, ? super T, U> accumulator,
             BinaryOperator<U> combiner)
int chars = words.stream().reduce(0, (acc, w) -> acc + w.length(), Integer::sum);`,
    note: 'Rule: combine(identity, x) must equal x. Use 0 for +, 1 for *, "" for concat. On primitive streams prefer sum(), max(), min(), average().',
  },
  example: {
    title: 'All three forms of reduce(), plus the IntStream shortcuts',
    code: `import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public class ReduceDemo {
    public static void main(String[] args) {
        List<Integer> nums = List.of(4, 8, 15, 16, 23, 42);

        int sum = nums.stream().reduce(0, (a, b) -> a + b);
        System.out.println("Sum      : " + sum);

        int product = Stream.of(1, 2, 3, 4, 5).reduce(1, (a, b) -> a * b);
        System.out.println("Product  : " + product);

        Optional<Integer> max = nums.stream().reduce(Integer::max);
        System.out.println("Max      : " + max);

        Optional<Integer> nothing = Stream.<Integer>empty().reduce(Integer::sum);
        System.out.println("Empty    : " + nothing + " -> " + nothing.orElse(0));

        String word = Stream.of("J", "a", "v", "a").reduce("", String::concat);
        System.out.println("Concat   : " + word);

        int totalChars = Stream.of("Asha", "Ravi", "Meena")
                .reduce(0,
                        (acc, name) -> acc + name.length(),  // accumulator: Integer + String
                        Integer::sum);                      // combiner: Integer + Integer
        System.out.println("Chars    : " + totalChars);

        int parallelSum = IntStream.rangeClosed(1, 100).parallel().reduce(0, Integer::sum);
        System.out.println("Parallel : " + parallelSum);

        System.out.println("IntStream: sum=" + IntStream.of(4, 8, 15).sum()
                + ", max=" + IntStream.of(4, 8, 15).max());
    }
}`,
    output: `Sum      : 108
Product  : 120
Max      : Optional[42]
Empty    : Optional.empty -> 0
Concat   : Java
Chars    : 13
Parallel : 5050
IntStream: sum=27, max=OptionalInt[15]`,
    lineByLine: [
      { lines: '8', text: 'Six numbers to reduce. List.of is Java 9+.' },
      { lines: '10-11', text: 'Form 1: identity 0 and an addition lambda. 0 + 4 = 4, 4 + 8 = 12, ... = 108. The result is a plain int (unboxed from Integer).' },
      { lines: '13-14', text: 'Product needs identity 1, because 1 * x = x. With 0 the answer would always be 0. 1*2*3*4*5 = 120.' },
      { lines: '16-17', text: 'Form 2: no identity, so the result is Optional<Integer>. Integer::max keeps the larger of each pair: Optional[42].' },
      { lines: '19-20', text: 'On an empty stream form 2 returns Optional.empty instead of throwing. orElse(0) supplies a default. Stream.<Integer>empty() states the element type explicitly.' },
      { lines: '22-23', text: 'String concatenation with identity "" (the empty string). "" + "J" + "a" + "v" + "a" = "Java".' },
      { lines: '25-28', text: 'Form 3: elements are Strings but the result is an Integer. The accumulator adds a name\'s length to the running Integer; the combiner adds two partial Integers (needed when the stream is parallel). 4 + 4 + 5 = 13.' },
      { lines: '31-32', text: 'A parallel reduce with a correct identity (0) and an associative function (+) always gives the right answer: 5050, no matter how the range is split.' },
      { lines: '34-35', text: 'Primitive streams have ready-made reductions: sum() returns int, max() returns OptionalInt because the stream might be empty.' },
    ],
  },
  execution: [
    'nums.stream().reduce(0, a + b): result starts at 0 → 4 → 12 → 27 → 43 → 66 → 108. Printed as "Sum      : 108".',
    'Product: 1 → 1 → 2 → 6 → 24 → 120.',
    'reduce(Integer::max): starts with the first element 4, then max(4, 8) = 8, 15, 16, 23, 42. Wrapped in Optional: Optional[42].',
    'Empty stream: there is no first element, so the result is Optional.empty; orElse(0) gives 0.',
    'Concat: "" → "J" → "Ja" → "Jav" → "Java".',
    'Three-argument form, sequential: acc = 0 → 0 + 4 = 4 → 4 + 4 = 8 → 8 + 5 = 13. The combiner is not needed sequentially, but it must still be correct for parallel use.',
    'Parallel sum: the range 1..100 is split into chunks; each chunk starts at 0 and sums its part; the combiner adds the partial sums: 5050.',
    'IntStream.of(4, 8, 15).sum() = 27 and max() = OptionalInt[15].',
  ],
  animation: 'stream',
  diagram: {
    title: 'reduce folds many values into one',
    ascii: `  SOURCE                TERMINAL: reduce(0, (a, b) -> a + b)
  [4, 8, 15, 16, 23, 42]
                 identity
                    0
                    │ + 4  ─▶ 4
                    │ + 8  ─▶ 12
                    │ + 15 ─▶ 27
                    │ + 16 ─▶ 43
                    │ + 23 ─▶ 66
                    │ + 42 ─▶ 108   ◀── single result

  PARALLEL (identity used once per chunk, then combined):
   chunk A [4, 8, 15]   0+4+8+15  = 27 ┐
                                       ├─ combiner 27 + 81 = 108
   chunk B [16, 23, 42] 0+16+23+42 = 81 ┘`,
  },
  mistakes: [
    {
      mistake: 'Using a value that is not a true identity, e.g. reduce(10, Integer::sum) to mean "start from 10".',
      fix: 'In parallel, 10 is added once per chunk, so the result changes with the number of chunks. Use the real identity (0) and add the extra value outside: 10 + stream.reduce(0, Integer::sum).',
    },
    {
      mistake: 'Using a non-associative function such as subtraction: reduce(0, (a, b) -> a - b).',
      fix: 'Results depend on grouping and are wrong in parallel. Only use associative operations (+, *, max, min, concat), or rethink the calculation.',
    },
    {
      mistake: 'Calling .get() on the Optional from reduce(accumulator) without checking for an empty stream.',
      fix: 'Use orElse(default), orElseThrow() or ifPresent(). Or use the identity form when a sensible default exists.',
    },
    {
      mistake: 'Building a List with reduce: reduce(new ArrayList<>(), (list, x) -> { list.add(x); return list; }, ...).',
      fix: 'That mutates the shared identity object and breaks in parallel. Use collect(Collectors.toList()) or Stream.toList() (Java 16+). collect is designed for mutable containers.',
    },
    {
      mistake: 'Concatenating many strings with reduce("", String::concat) on large streams.',
      fix: 'Each step creates a new String (O(n²) copying). Use Collectors.joining(), which uses a StringBuilder internally.',
    },
  ],
  realTimeUsage: [
    'Money totals in Spring Boot services: orderLines.stream().map(OrderLine::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add). BigDecimal is preferred over double for currency, and there is no BigDecimal stream with sum(), so reduce is the common choice.',
    'Combining predicates or specifications: a list of Predicate<Order> combined with filters.stream().reduce(x -> true, Predicate::and). Spring Data JPA Specifications can be combined the same way using Specification::and.',
    'Merging configuration or permission objects: roles.stream().map(Role::getPermissions).reduce(Permissions.NONE, Permissions::merge) when the merge is associative.',
    'For simple numeric totals, code reviews usually prefer mapToInt(...).sum() or Collectors.summingInt/summarizingDouble, which are clearer than a hand-written reduce.',
    'Finding the latest record in memory: events.stream().reduce((a, b) -> a.getTime().isAfter(b.getTime()) ? a : b), although max(Comparator.comparing(Event::getTime)) says the same thing more clearly.',
  ],
  interview: [
    {
      q: 'Explain the three forms of reduce() and when to use each.',
      a: 'reduce(identity, accumulator) returns T and is used when there is a natural starting value (0 for sum, 1 for product). reduce(accumulator) has no identity and returns Optional<T>, because an empty stream has no result (used for max/min-style reductions). reduce(identity, accumulator, combiner) returns U, which may be a different type from the elements; the accumulator folds an element into a partial U, and the combiner merges two partial U results, which is needed for parallel streams. Example: summing String lengths into an Integer.',
      followUps: [
        'Why does the one-argument form return Optional?',
        'Is the combiner called in a sequential stream?',
        'What are the rules the combiner must follow?',
      ],
    },
    {
      q: 'What does "identity" mean in reduce(), and what goes wrong if it is not a real identity?',
      a: 'The identity is a value that does not change other values when combined: combine(identity, x) == x. For + it is 0, for * it is 1, for string concat it is "". In a parallel stream, each chunk starts from the identity, so it is used several times. With a wrong identity, e.g. reduce(10, Integer::sum) on 1, 2, 3, the sequential result is 16, but in parallel 10 is added once per chunk and you might get 36. The result depends on how the stream was split, which is a bug.',
      followUps: ['What is the identity for max() on integers?', 'Why must the accumulator also be associative?'],
    },
    {
      q: 'What is the difference between reduce() and collect()?',
      a: 'reduce() is immutable reduction: each step combines two values and returns a new value (numbers, Strings, BigDecimal, immutable objects). collect() is mutable reduction: it creates a container (supplier), adds elements to it (accumulator), and merges containers (combiner) in parallel. Collecting into a List, Map, Set or StringBuilder should use collect(), because reusing a mutable identity object in reduce() is unsafe in parallel and creating a new collection at each step is slow.',
      followUps: ['Write collect() with supplier, accumulator, combiner for an ArrayList.', 'How is Collectors.joining() implemented?'],
    },
    {
      q: 'How would you sum salaries of employees using streams? Show more than one way.',
      a: 'For int/long/double salaries: emps.stream().mapToDouble(Employee::getSalary).sum() is the clearest. With reduce: emps.stream().map(Employee::getSalary).reduce(0.0, Double::sum). With a collector: collect(Collectors.summingDouble(Employee::getSalary)). For money as BigDecimal: emps.stream().map(Employee::getSalary).reduce(BigDecimal.ZERO, BigDecimal::add). In Spring Data JPA you might push it to the database with a query such as SELECT SUM(e.salary) FROM Employee e.',
      followUps: ['Why is double a poor choice for money?', 'What does summarizingDouble give you?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What is printed?',
      code: `System.out.println(Stream.of(1, 2, 3).reduce(0, Integer::sum));`,
      options: ['0', '123', '6', 'Optional[6]'],
      answer: 2,
      explanation: '0 + 1 + 2 + 3 = 6. With an identity, reduce returns T (here Integer), not Optional.',
      whyWrong: [
        '0 is only the starting value.',
        'Integer::sum adds numbers; it does not join digits.',
        '',
        'The identity form returns a plain value, not Optional.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What does reduce(BinaryOperator<T> accumulator) (no identity) return?',
      options: ['T', 'Optional<T>', 'void', 'Stream<T>'],
      answer: 1,
      explanation: 'Without an identity there is nothing to return for an empty stream, so the result is wrapped in Optional.',
      whyWrong: [
        'Only the identity form returns T directly.',
        '',
        'reduce produces a result.',
        'reduce is terminal; it does not return a Stream.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What is the correct identity when reducing with multiplication?',
      options: ['0', '-1', 'null', '1'],
      answer: 3,
      explanation: '1 * x = x, so 1 does not change the product.',
      whyWrong: [
        '0 * x = 0, so every product would be 0.',
        '-1 flips the sign.',
        'null would cause a NullPointerException when unboxed.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.of("a", "b", "c").reduce("", (x, y) -> y + x));`,
      options: ['cba', 'abc', '"" (empty)', 'Compilation error'],
      answer: 0,
      explanation: 'Each new element is put in FRONT of the running result: "a", then "ba", then "cba".',
      whyWrong: [
        '',
        'That would be (x, y) -> x + y.',
        'The elements are combined, so the result is not empty.',
        'The lambda is a valid BinaryOperator<String>.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.<Integer>empty().reduce(5, Integer::sum));`,
      options: ['0', '5', 'Optional.empty', 'NoSuchElementException'],
      answer: 1,
      explanation: 'With no elements, the identity form simply returns the identity: 5. (Note: 5 is not a true identity for +; this only shows the empty-stream behaviour.)',
      whyWrong: [
        'The identity given is 5, not 0.',
        '',
        'The identity form never returns Optional.',
        'No exception: the identity is returned.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.of(3, 9, 4).reduce(Integer::min).get());`,
      options: ['9', '4', 'Optional[3]', '3'],
      answer: 3,
      explanation: 'Integer::min keeps the smaller value: min(3, 9) = 3, min(3, 4) = 3. get() unwraps the Optional.',
      whyWrong: [
        'That is the maximum.',
        'That is the last element, not the minimum.',
        'get() unwraps the Optional, so only 3 is printed.',
        '',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What can you say about the output?',
      code: `System.out.println(
    Stream.of(1, 2, 3).parallel().reduce(10, Integer::sum));`,
      options: [
        'Always 16',
        'Always 6',
        'Not reliably 16: 10 is not an identity for +, so it is added once per chunk (a typical run prints 36)',
        'Compilation error: parallel streams need the 3-argument reduce',
      ],
      answer: 2,
      explanation: 'Each parallel chunk starts from the identity. With three single-element chunks you get (10+1) + (10+2) + (10+3) = 36. The exact value depends on splitting, which is why the identity must be a true identity.',
      whyWrong: [
        '16 is the sequential result; in parallel the "identity" is used several times.',
        'The 10 is added at least once.',
        '',
        'The 2-argument form works on parallel streams.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'Why does the 3-argument reduce(identity, accumulator, combiner) exist?',
      options: [
        'So the result type U can differ from the element type T, with the combiner merging partial U results (e.g. in parallel)',
        'To make sequential streams faster',
        'Because the 2-argument form cannot handle empty streams',
        'To sort elements before reducing',
      ],
      answer: 0,
      explanation: 'The accumulator is BiFunction<U, T, U>, so it cannot merge two U values. The combiner (BinaryOperator<U>) does that when partial results from chunks are joined.',
      whyWrong: [
        '',
        'It is not about speed in sequential streams.',
        'The 2-argument form returns the identity for an empty stream.',
        'reduce does not sort.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which is the idiomatic way to total BigDecimal order amounts?',
      options: [
        'orders.stream().mapToInt(Order::getAmount).sum()',
        'orders.stream().map(Order::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add)',
        'orders.stream().map(Order::getAmount).reduce(BigDecimal.ONE, BigDecimal::add)',
        'orders.stream().forEach(o -> total.add(o.getAmount()))',
      ],
      answer: 1,
      explanation: 'BigDecimal.ZERO is the identity for addition, and BigDecimal::add returns a new BigDecimal at each step.',
      whyWrong: [
        'getAmount returns BigDecimal, not int; this does not compile and would lose precision anyway.',
        '',
        'ONE is not the identity for addition; the total would be off by 1 (and by more in parallel).',
        'BigDecimal is immutable: add() returns a new object, so total never changes (and a lambda cannot reassign a local variable).',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'An interviewer asks: "Why not use reduce() to build a List?" The best answer:',
      options: [
        'reduce() cannot return a List type',
        'Lists are not allowed in streams',
        'reduce() is only for numbers',
        'reduce() is meant for immutable values; building a container means mutating a shared identity, which breaks in parallel or is slow. collect() is mutable reduction designed for containers',
      ],
      answer: 3,
      explanation: 'collect() gives each thread its own container (supplier) and merges them (combiner). Mutating one identity list from many threads is a bug.',
      whyWrong: [
        'reduce can return any type U with the 3-argument form; the problem is mutation.',
        'Streams work fine with lists.',
        'reduce works on any type: Strings, BigDecimal, custom objects.',
        '',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'reduce()', meaning: 'Terminal operation that combines all elements into one result.' },
    { term: 'Identity', meaning: 'Starting value that leaves other values unchanged: 0 for +, 1 for *, "" for concat.' },
    { term: 'Accumulator', meaning: 'Function that folds the next element into the running result.' },
    { term: 'Combiner', meaning: 'Function that merges two partial results (used by parallel streams in the 3-argument form).' },
    { term: 'Associative', meaning: '(a op b) op c == a op (b op c). Required so the stream can group elements in any way.' },
    { term: 'Mutable reduction', meaning: 'Reduction into a container (List, Map, StringBuilder) using collect().' },
  ],
  importantNotes: [
    'reduce(identity, acc) → T; reduce(acc) → Optional<T>; reduce(identity, acc, combiner) → U.',
    'The identity must truly be an identity; otherwise parallel results are wrong.',
    'The accumulator must be associative, stateless and side-effect free.',
    'Use collect() for containers, Collectors.joining() for strings.',
    'For primitives prefer sum(), max(), min(), average(), summaryStatistics() on IntStream/LongStream/DoubleStream.',
  ],
  quickRevision: [
    'Sum: reduce(0, Integer::sum) or mapToInt(...).sum().',
    'Max without identity: reduce(Integer::max) → Optional.',
    'Empty stream: identity form returns identity; Optional form returns Optional.empty().',
    'Different result type → 3-argument form with a combiner.',
    'Money: reduce(BigDecimal.ZERO, BigDecimal::add).',
  ],
}
