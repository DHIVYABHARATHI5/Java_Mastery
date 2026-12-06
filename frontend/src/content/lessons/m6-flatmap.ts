import type { Lesson } from '../types'

export const flatMapOperation: Lesson = {
  slug: 'm6-flatmap',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'Your class has three lunch boxes. One box has 2 cookies, one has 1 cookie, and one is empty. The teacher says: "Put ALL the cookies on one plate." You open each box, tip the cookies out onto the plate, and throw the boxes away. Now the plate has 3 cookies in a single row, no boxes. flatMap does exactly that: it opens every "box" (a list inside a list), pours everything out, and gives you one flat line of items.',
  simplerExplanation:
    'Think of a bag of mixed sweet packets. Each packet holds a few sweets. If you only "map", you still have a bag of packets. If you "flatMap", you tear every packet open and pour all the sweets into one bowl. Another example: a library with shelves, and each shelf has books. "Give me all the books" means going shelf by shelf and taking every book down into one big pile. The shelves disappear; only books remain.',
  definition:
    'flatMap(Function<? super T, ? extends Stream<? extends R>> mapper) is an intermediate, lazy stream operation that maps each element to a stream of zero or more elements and then flattens all those streams into one Stream<R>. It is a one-to-many transformation followed by flattening, so a Stream<List<T>> or Stream<Department> (each with many employees) becomes a single Stream<T>. Primitive variants exist: flatMapToInt, flatMapToLong, flatMapToDouble.',
  why: [
    'Real data is often nested: orders have items, departments have employees, sentences have words. flatMap gives you one stream of the inner items.',
    'map alone gives you a Stream<List<T>> (a stream of boxes), which you cannot directly filter, count or sort by inner values.',
    'It replaces nested for loops (for each order → for each item → add) with one readable line.',
    'Elements that map to an empty stream simply disappear, which is a neat way to drop "nothing" results.',
    'The same idea exists in Optional.flatMap, where it avoids Optional<Optional<T>>.',
  ],
  realWorld: {
    title: 'Unloading delivery trucks',
    text: 'A warehouse receives three trucks. Each truck carries several parcels; one truck arrives empty. The workers do not stack trucks on the shelves; they unload every parcel from every truck onto a single conveyor belt. Trucks → parcels is the "one-to-many" step, and putting all parcels on one belt is the "flatten" step. Counting parcels on the belt is now easy: 0 from the empty truck, and everything else in one line.',
  },
  internal: [
    'flatMap adds a stage that holds your mapper function. As always, nothing runs until a terminal operation.',
    'For each incoming element, the stage calls mapper.apply(element), which returns a Stream (for example list.stream()).',
    'The stage then pushes every element of that inner stream, in order, to the next stage, and closes the inner stream afterwards.',
    'If the mapper returns an empty stream, nothing is passed on for that element; if it returns null, the result is treated as an empty stream (documented behaviour), though returning Stream.empty() is clearer.',
    'Order is preserved: all elements from the first outer element come before those of the second, and so on.',
    'Because the number of output elements cannot be known in advance, the stream loses its known size after flatMap.',
    'Java 16 added mapMulti(BiConsumer<T, Consumer<R>>), an alternative where you push zero or more results into a consumer instead of creating a small Stream for each element. It can be more efficient when each element produces only a few results.',
  ],
  syntax: {
    code: `// List<List<T>> → List<T>
List<T> flat = listOfLists.stream()
        .flatMap(List::stream)
        .toList();

// object → its child collection
orders.stream().flatMap(o -> o.getItems().stream())

// String → words
lines.stream().flatMap(line -> Arrays.stream(line.split(" ")))

// to a primitive stream
words.stream().flatMapToInt(String::chars)   // IntStream of char codes

// Optional.flatMap: function returns Optional, no nesting
Optional<String> city = findUser(id).flatMap(User::getAddress)
                                    .map(Address::getCity);

// Java 16+: mapMulti
Stream.of(1, 2, 3).<Integer>mapMulti((n, sink) -> {
    sink.accept(n);
    sink.accept(n * 10);
});`,
    note: 'The function you pass to flatMap must return a Stream, not a List. Convert with .stream() or Arrays.stream(...).',
  },
  example: {
    title: 'Flattening nested lists, departments, sentences and Optionals',
    code: `import java.util.*;
import java.util.stream.*;

public class FlatMapDemo {
    record Department(String name, List<String> employees) {}

    public static void main(String[] args) {
        List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3), List.of(4, 5, 6));
        List<Integer> flat = nested.stream()
            .flatMap(List::stream)
            .toList();
        System.out.println("Nested: " + nested);
        System.out.println("Flat:   " + flat);

        List<Department> depts = List.of(
            new Department("IT", List.of("Asha", "Meena")),
            new Department("HR", List.of("Ravi")),
            new Department("Sales", List.of()));

        List<List<String>> withMap = depts.stream()
            .map(Department::employees)
            .toList();
        System.out.println("map:     " + withMap);

        List<String> withFlatMap = depts.stream()
            .flatMap(d -> d.employees().stream())
            .toList();
        System.out.println("flatMap: " + withFlatMap);

        List<String> sentences = List.of("Java streams are lazy", "streams are single use");
        List<String> words = sentences.stream()
            .flatMap(s -> Arrays.stream(s.split(" ")))
            .distinct()
            .toList();
        System.out.println("Unique words: " + words);

        List<String> variants = Stream.of("S", "M")
            .flatMap(size -> Stream.of("Red", "Blue").map(c -> size + "-" + c))
            .toList();
        System.out.println("Variants: " + variants);

        Optional<String> firstInIt = depts.stream()
            .filter(d -> d.name().equals("IT"))
            .findFirst()
            .flatMap(d -> d.employees().stream().findFirst());
        System.out.println("First IT employee: " + firstInIt.orElse("none"));
    }
}`,
    output: `Nested: [[1, 2], [3], [4, 5, 6]]
Flat:   [1, 2, 3, 4, 5, 6]
map:     [[Asha, Meena], [Ravi], []]
flatMap: [Asha, Meena, Ravi]
Unique words: [Java, streams, are, lazy, single, use]
Variants: [S-Red, S-Blue, M-Red, M-Blue]
First IT employee: Asha`,
    lineByLine: [
      { lines: '5', text: 'A Department record (Java 16+) holds a name and a list of employee names: a typical one-to-many relationship.' },
      { lines: '8', text: 'A list of lists: three inner lists of different sizes.' },
      { lines: '9-11', text: 'flatMap(List::stream) turns each inner list into a stream and joins them. Stream<List<Integer>> becomes Stream<Integer>.' },
      { lines: '12-13', text: 'Prints the nested structure and the flattened one side by side.' },
      { lines: '15-18', text: 'Three departments; Sales has no employees (an empty list).' },
      { lines: '20-22', text: 'With map, each Department becomes its List, so the result is a List<List<String>>: still boxes inside a box.' },
      { lines: '25-27', text: 'With flatMap, each Department becomes a stream of names and the streams are merged: a flat List<String>. Sales contributes nothing.' },
      { lines: '30-34', text: 'Classic word example: split each sentence into an array, Arrays.stream turns the array into a stream, flatMap merges them, distinct() removes repeats while keeping first-seen order.' },
      { lines: '37-39', text: 'flatMap with an inner map creates every combination of size and colour (like a nested loop). Each size produces two variants.' },
      { lines: '42-44', text: 'filter + findFirst gives Optional<Department> for IT.' },
      { lines: '45', text: 'Optional.flatMap: the function returns an Optional<String> (first employee), and flatMap avoids getting Optional<Optional<String>>.' },
      { lines: '46', text: 'orElse provides a default if the department or the employee is missing.' },
    ],
  },
  execution: [
    'nested.stream().flatMap(List::stream): [1, 2] is opened → 1, 2 pass on; [3] → 3; [4, 5, 6] → 4, 5, 6. toList() gives [1, 2, 3, 4, 5, 6].',
    'The departments list is created.',
    'map(Department::employees) gives three lists → [[Asha, Meena], [Ravi], []].',
    'flatMap(d -> d.employees().stream()): IT gives Asha, Meena; HR gives Ravi; Sales gives an empty stream, so nothing. Result [Asha, Meena, Ravi].',
    'Sentences are split into words: Java, streams, are, lazy, streams, are, single, use. distinct() drops the second "streams" and "are". Result [Java, streams, are, lazy, single, use].',
    '"S" becomes S-Red, S-Blue; "M" becomes M-Red, M-Blue. Order is preserved: all S variants first.',
    'filter finds IT, findFirst wraps it in Optional, Optional.flatMap takes the first employee as Optional<String> → Asha.',
  ],
  diagram: {
    title: 'map vs flatMap: nested result vs flat result',
    ascii: `  SOURCE: Stream<Department>
   IT    [Asha, Meena]
   HR    [Ravi]
   Sales []

  ── map(Department::employees) ─────────▶  Stream<List<String>>
       ┌───────────────┐ ┌────────┐ ┌────┐
       │ [Asha, Meena] │ │ [Ravi] │ │ [] │      3 elements (boxes)
       └───────────────┘ └────────┘ └────┘

  ── flatMap(d -> d.employees().stream()) ▶  Stream<String>
       Asha ─ Meena ─ Ravi                       3 elements (contents)
        ▲      ▲       ▲
        └─IT───┘       └─HR     (Sales: empty stream, contributes nothing)

  Pipeline:  depts.stream() → flatMap(...) → distinct()/filter()… → toList()
              source           intermediate                       terminal`,
  },
  mistakes: [
    { mistake: 'Returning a List from the flatMap function: flatMap(d -> d.employees()).', fix: 'The function must return a Stream. Write flatMap(d -> d.employees().stream()) or map(Department::employees) then flatMap(List::stream).' },
    { mistake: 'Using map when the function returns a collection, then wondering why the result is List<List<T>> or why filter does not see inner items.', fix: 'Rule of thumb: function returns ONE value → map; function returns MANY values (a stream) → flatMap.' },
    { mistake: 'Using Stream.of(array) inside flatMap for a String[]: flatMap(s -> Stream.of(s.split(" "))).', fix: 'This actually works because Stream.of(T...) accepts an array, but Arrays.stream(array) is clearer. For an int[] you must use Arrays.stream, since Stream.of(intArray) gives a Stream<int[]> with one element.' },
    { mistake: 'Calling flatMap on a child collection that may be null → NullPointerException at .stream().', fix: 'Initialise collections to empty lists (best practice in entities), or use Stream.ofNullable(list).flatMap(List::stream) (Java 9+).' },
    { mistake: 'Using Optional.map with a function that already returns Optional, ending with Optional<Optional<T>>.', fix: 'Use Optional.flatMap when the function returns Optional.' },
    { mistake: 'Flattening JPA lazy collections outside a transaction (e.g. orders.stream().flatMap(o -> o.getItems().stream()) in a controller).', fix: 'Access lazy relationships inside a @Transactional service method, or fetch them with JOIN FETCH / an entity graph, otherwise LazyInitializationException can occur.' },
  ],
  realTimeUsage: [
    'E-commerce services: orders.stream().flatMap(o -> o.getItems().stream()).mapToDouble(OrderItem::getTotal).sum() to total all line items across orders.',
    'Spring Security: users.stream().flatMap(u -> u.getRoles().stream()).map(Role::getName).distinct() to list all distinct roles in use.',
    'Text and log processing: Files.lines(path).flatMap(line -> Arrays.stream(line.split("\\\\s+"))) to get every word in a file for counting or indexing.',
    'Aggregating API responses: pages.stream().flatMap(page -> page.getContent().stream()).toList() to merge the content of several Spring Data Page results.',
    'Optional chaining in services: userRepository.findById(id).flatMap(User::getManager) when the getter itself returns Optional.',
  ],
  interview: [
    {
      q: 'What is the difference between map and flatMap?',
      a: 'map applies a T → R function and gives exactly one output per input, so if the function returns a List you end up with Stream<List<R>>. flatMap applies a T → Stream<R> function and flattens all the resulting streams into one Stream<R>, so each input can produce zero, one or many outputs. Example: departments.stream().map(Department::getEmployees) gives Stream<List<Employee>>, while flatMap(d -> d.getEmployees().stream()) gives Stream<Employee>.',
      followUps: ['Can flatMap reduce the number of elements?', 'How would you flatten a List<List<List<Integer>>>?', 'What does flatMap do with an empty inner stream?'],
    },
    {
      q: 'How do you find all unique words in a list of sentences using streams?',
      a: 'sentences.stream().flatMap(s -> Arrays.stream(s.split("\\\\s+"))).map(String::toLowerCase).distinct().toList(). flatMap turns each sentence into a stream of words and merges them; map normalises case; distinct removes duplicates while keeping first-seen order. To count occurrences, replace distinct/toList with collect(Collectors.groupingBy(w -> w, Collectors.counting())).',
      followUps: ['How would you get the top 3 most frequent words?', 'How do you split on any whitespace?'],
    },
    {
      q: 'What is Optional.flatMap and when do you use it instead of Optional.map?',
      a: 'Optional.map(f) wraps the function result in an Optional, so if f already returns Optional you get Optional<Optional<T>>. Optional.flatMap(f) expects f to return an Optional and returns it directly, without extra wrapping. Use flatMap when chaining getters or lookups that themselves return Optional, e.g. findUser(id).flatMap(User::getAddress).map(Address::getCity).',
      followUps: ['What does Optional.stream() (Java 9) return?', 'Why should getters avoid returning null collections?'],
    },
    {
      q: 'What is mapMulti in Java 16 and how does it compare to flatMap?',
      a: 'mapMulti(BiConsumer<T, Consumer<R>>) lets you push zero or more results for each element into a consumer, instead of returning a Stream. It is useful when each element produces only a few results or when the logic is imperative (if/else), because it avoids creating a small Stream object per element. flatMap remains the more common and readable choice for flattening existing collections.',
      followUps: ['Why do you often need a type witness like .<Integer>mapMulti(...)?', 'Is mapMulti lazy?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does flatMap do?',
      options: ['Maps each element to a stream of elements and flattens them into one stream', 'Sorts the stream', 'Removes null elements', 'Maps each element to exactly one new element'], answer: 0,
      explanation: 'flatMap is one-to-many plus flattening: Stream<T> → many small streams → one Stream<R>.',
      whyWrong: ['', 'That is sorted().', 'That is filter(Objects::nonNull).', 'That describes map.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println(
    List.of(List.of(1, 2), List.of(3)).stream()
        .flatMap(List::stream)
        .toList());`,
      options: ['[[1, 2], [3]]', '3', '[1, 2, 3]', '[3, 2, 1]'], answer: 2,
      explanation: 'flatMap(List::stream) opens each inner list and merges the elements into one list, keeping order.',
      whyWrong: ['That is the nested input; map would keep it nested.', 'toList returns the elements, not their count.', '', 'flatMap keeps encounter order.'],
    },
    {
      difficulty: 'BASIC', question: 'What must the function passed to Stream.flatMap return?',
      options: ['A boolean', 'A single value', 'A List', 'A Stream'], answer: 3,
      explanation: 'flatMap needs a Function<T, Stream<R>>. If you have a List, call .stream() on it.',
      whyWrong: ['A boolean-returning function belongs to filter.', 'A single value is what map expects.', 'A List does not compile; convert it with .stream().', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `long a = Stream.of("a b", "c").map(s -> s.split(" ")).count();
long b = Stream.of("a b", "c").flatMap(s -> Arrays.stream(s.split(" "))).count();
System.out.println(a + " " + b);`,
      options: ['3 3', '2 3', '2 2', '3 2'], answer: 1,
      explanation: 'map gives two arrays (one per string). flatMap merges the words: a, b, c → 3.',
      whyWrong: ['map does not flatten; it produces 2 arrays.', '', 'flatMap produces the 3 individual words.', 'The values are reversed.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Given record Department(String name, List<String> employees), what is the type of depts.stream().map(Department::employees)?',
      options: ['Stream<List<String>>', 'Stream<String>', 'List<String>', 'Stream<Department>'], answer: 0,
      explanation: 'map turns each Department into its List<String>, so you get a stream of lists. flatMap would give Stream<String>.',
      whyWrong: ['', 'You would need flatMap to get Stream<String>.', 'map returns a Stream, not a List.', 'The elements are no longer Departments after map.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(
    List.of(List.of("a"), List.<String>of(), List.of("b")).stream()
        .flatMap(List::stream)
        .count());`,
      options: ['3', 'Throws an exception', '2', '1'], answer: 2,
      explanation: 'The empty inner list becomes an empty stream and contributes no elements. Only "a" and "b" remain.',
      whyWrong: ['3 is the number of inner lists, not elements.', 'An empty list is perfectly fine.', '', 'Both "a" and "b" are counted.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println(
    Optional.of("java").map(s -> Optional.of(s.length())));`,
      options: ['Optional[4]', '4', 'Compilation error', 'Optional[Optional[4]]'], answer: 3,
      explanation: 'Optional.map wraps the result again, giving Optional<Optional<Integer>>. Optional.flatMap would print Optional[4].',
      whyWrong: ['That is what flatMap would give.', 'The value is wrapped in Optional (twice).', 'It compiles; the type is just nested.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'On Java 16+, what is printed?',
      code: `System.out.println(
    Stream.of(1, 2, 3).<Integer>mapMulti((n, sink) -> {
        if (n != 2) {
            sink.accept(n);
            sink.accept(n * 10);
        }
    }).toList());`,
      options: ['[1, 2, 3]', '[1, 10, 3, 30]', '[1, 10, 2, 20, 3, 30]', '[10, 30]'], answer: 1,
      explanation: 'mapMulti pushes zero or more values per element. 1 → 1, 10; 2 → nothing; 3 → 3, 30.',
      whyWrong: ['mapMulti replaces each element with what is pushed to the sink.', '', 'Nothing is pushed for 2.', 'The original n is also pushed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `System.out.println(
    Stream.of("ab", "ca")
          .flatMap(w -> w.chars().mapToObj(ch -> (char) ch))
          .distinct()
          .toList());`,
      options: ['[ab, ca]', '[a, b, c, a]', '[a, b, c]', '[97, 98, 99]'], answer: 2,
      explanation: 'Each word becomes a stream of Characters, flatMap merges them (a, b, c, a), and distinct removes the second a.',
      whyWrong: ['The words were split into characters.', 'distinct removes the duplicate a.', '', 'The int codes were cast to char before boxing, so Characters are printed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Each Order has List<OrderItem> getItems(). Which expression gives a Stream<OrderItem> of all items across all orders?',
      options: ['orders.stream().flatMap(o -> o.getItems().stream())', 'orders.stream().map(Order::getItems)', 'orders.stream().filter(o -> !o.getItems().isEmpty())', 'orders.stream().flatMap(Order::getItems)'], answer: 0,
      explanation: 'flatMap with a function returning a Stream merges all item lists into one Stream<OrderItem>.',
      whyWrong: ['', 'map gives Stream<List<OrderItem>>.', 'filter keeps orders, it does not extract items.', 'getItems returns a List, not a Stream, so this does not compile.'],
    },
  ],
  keyDefinitions: [
    { term: 'flatMap(Function<T, Stream<R>>)', meaning: 'Maps each element to a stream and merges all of them into one stream.' },
    { term: 'Flattening', meaning: 'Removing one level of nesting: List<List<T>> → List<T>.' },
    { term: 'flatMapToInt / Long / Double', meaning: 'flatMap variants producing primitive streams, e.g. words.stream().flatMapToInt(String::chars).' },
    { term: 'Optional.flatMap', meaning: 'Chains a function that returns Optional, without producing Optional<Optional<T>>.' },
    { term: 'mapMulti (Java 16)', meaning: 'Pushes zero or more results per element into a Consumer; an alternative to flatMap.' },
  ],
  importantNotes: [
    'One value per element → map. Many (or zero) values per element → flatMap.',
    'The flatMap function must return a Stream: use list.stream() or Arrays.stream(array).',
    'Empty inner streams simply contribute nothing.',
    'Order is preserved: all items from the first element, then the second, and so on.',
    'flatMap removes one level of nesting; apply it again for deeper nesting.',
    'Optional.flatMap and Stream.flatMap follow the same idea: avoid nested wrappers.',
    'mapMulti is Java 16+; Stream.ofNullable is Java 9+.',
  ],
  quickRevision: [
    'flatMap = map to many + flatten.',
    'List<List<T>> → listOfLists.stream().flatMap(List::stream).toList().',
    'Words from sentences: flatMap(s -> Arrays.stream(s.split(" "))).',
    'map gives Stream<List<T>>; flatMap gives Stream<T>.',
    'Optional.flatMap for functions returning Optional.',
  ],
}
