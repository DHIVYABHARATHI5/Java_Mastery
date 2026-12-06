import type { Lesson } from '../types'

export const functionInterface: Lesson = {
  slug: 'm6-function',
  javaVersion: 'Java 8+',
  readMinutes: 19,
  kidExplanation:
    'Think of a juice machine. You put an orange in, and orange juice comes out. You put an apple in, and apple juice comes out. The machine always takes one thing in and gives one (changed) thing back. A Function in Java is that machine: you give it a value, it gives you back a new value.',
  simplerExplanation:
    'A Function is a "turn this into that" box. Give it a name like "asha" and it can give back "Asha" or the length 4. Another example: a photocopier set to "enlarge 200%". Put in a small picture, get back a bigger one. If you connect two machines in a line (first enlarge, then colour), that is andThen. The order you connect them changes the final result, just like it does in Java.',
  definition:
    'java.util.function.Function<T, R> is a functional interface whose abstract method R apply(T t) takes one input of type T and returns a result of type R. Default methods andThen() and compose() join functions into a chain, and the static method Function.identity() returns a function that gives back its input. Related types: BiFunction<T, U, R> (two inputs), UnaryOperator<T> (input and output are the same type), and primitive versions such as ToIntFunction<T>, IntFunction<R> and IntUnaryOperator that avoid boxing.',
  why: [
    'To describe a transformation (entity → DTO, String → length, price → price with tax) as a value you can pass to other methods.',
    'Stream.map, Optional.map, Map.computeIfAbsent, Collectors.toMap and Collectors.groupingBy all take a Function, so you need it to use those APIs.',
    'To build pipelines from small steps with andThen/compose instead of writing one big method.',
    'To swap behaviour at runtime: a pricing service can choose between different Function<Order, BigDecimal> strategies.',
    'Primitive specialisations (ToIntFunction, IntFunction, IntUnaryOperator) let you transform numbers without creating wrapper objects.',
  ],
  realWorld: {
    title: 'Currency converter at the airport',
    text: 'The exchange counter takes rupees and returns dollars: Function<Rupees, Dollars>. A second counter adds a service fee: Function<Dollars, Dollars>. convert.andThen(addFee) means "convert first, then add the fee". addFee.compose(convert) means the same chain written from the other side. Swapping the order (fee first, then convert) gives a different amount, which is why andThen and compose matter.',
  },
  internal: [
    'Function<T, R> is a @FunctionalInterface with one abstract method, R apply(T t). Any lambda or method reference with one parameter and a return value can target it, for example String::length as Function<String, Integer>.',
    'f.andThen(g) returns a new function x -> g.apply(f.apply(x)): f runs FIRST, then g gets f\'s result.',
    'f.compose(g) returns x -> f.apply(g.apply(x)): g runs FIRST, then f. In maths notation this is f(g(x)).',
    'Function.identity() returns t -> t. It is mostly used where an API demands a Function but you want the element itself, for example as the key mapper in Collectors.toMap.',
    'UnaryOperator<T> extends Function<T, T>. List.replaceAll takes a UnaryOperator because each element must stay the same type. BinaryOperator<T> extends BiFunction<T, T, T> and is used by reduce.',
    'BiFunction<T, U, R> has R apply(T t, U u) and an andThen(Function) method, but no compose, because compose would need to produce two inputs from one.',
    'Generics cannot use primitive types, so Function<Integer, Integer> boxes every int. ToIntFunction<T> (int applyAsInt(T)), IntFunction<R> (R apply(int)), IntUnaryOperator (int → int) and IntToLongFunction etc. work directly with primitives. Stream.mapToInt takes a ToIntFunction.',
    'Map.computeIfAbsent(key, mappingFunction) calls the Function only when the key is missing (or mapped to null). If the function returns null, nothing is stored.',
  ],
  syntax: {
    code: `Function<T, R> f = t -> /* value of type R */;
R result = f.apply(input);

f.andThen(g)        // first f, then g   → g(f(x))
f.compose(g)        // first g, then f   → f(g(x))
Function.identity() // x -> x

BiFunction<T, U, R> bf = (t, u) -> ...;   // bf.apply(t, u)
UnaryOperator<T> op = t -> ...;           // same type in and out

ToIntFunction<T> toInt = t -> ...;        // toInt.applyAsInt(t) returns int
IntFunction<R> fromInt = n -> ...;        // fromInt.apply(5) returns R

stream.map(f);                            // transform each element
map.computeIfAbsent(key, k -> newValue);  // build value only if key missing`,
    note: 'Remember the order: andThen = "this, then that"; compose = "that, then this".',
  },
  example: {
    title: 'Function, andThen/compose, BiFunction, UnaryOperator and computeIfAbsent',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.ToIntFunction;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;

public class FunctionDemo {
    public static void main(String[] args) {
        // 1. Function<T, R>: one input, one output
        Function<Integer, Integer> doubleIt = x -> x * 2;
        Function<Integer, Integer> addTen = x -> x + 10;
        System.out.println("apply:   " + doubleIt.apply(5));
        System.out.println("andThen: " + doubleIt.andThen(addTen).apply(5));
        System.out.println("compose: " + doubleIt.compose(addTen).apply(5));

        // 2. Function used inside Stream.map
        List<String> names = List.of("asha", "ravi", "meena", "arun");
        Function<String, String> capitalize =
                s -> Character.toUpperCase(s.charAt(0)) + s.substring(1);
        System.out.println(names.stream().map(capitalize).toList());

        // 3. UnaryOperator<T>: input and output are the same type
        UnaryOperator<String> shout = s -> s.toUpperCase() + "!";
        System.out.println(shout.apply("hello"));

        // 4. BiFunction<T, U, R>: two inputs, one output
        BiFunction<Double, Integer, Double> bonus = (salary, rating) -> salary * rating / 100;
        System.out.println("Bonus: " + bonus.apply(50000.0, 8));

        // 5. Primitive specialisations avoid boxing
        ToIntFunction<String> len = String::length;
        IntFunction<String> stars = n -> "*".repeat(n);
        System.out.println("meena -> " + len.applyAsInt("meena") + " " + stars.apply(len.applyAsInt("meena")));

        // 6. Function.identity() in toMap: key = the element itself
        Map<String, Integer> lengths = names.stream()
                .collect(Collectors.toMap(Function.identity(), String::length, (a, b) -> a, TreeMap::new));
        System.out.println(lengths);

        // 7. computeIfAbsent takes a Function<K, V> that builds a missing value
        Map<Character, List<String>> byLetter = new TreeMap<>();
        for (String n : names) {
            byLetter.computeIfAbsent(n.charAt(0), k -> new ArrayList<>()).add(n);
        }
        System.out.println(byLetter);
    }
}`,
    output: `apply:   10
andThen: 20
compose: 30
[Asha, Ravi, Meena, Arun]
HELLO!
Bonus: 4000.0
meena -> 5 *****
{arun=4, asha=4, meena=5, ravi=4}
{a=[asha, arun], m=[meena], r=[ravi]}`,
    lineByLine: [
      { lines: '1-10', text: 'Imports. Function, BiFunction, UnaryOperator and the primitive versions are all in java.util.function.' },
      { lines: '15-16', text: 'Two Function<Integer, Integer> lambdas: one doubles, one adds 10.' },
      { lines: '17', text: 'apply(5) runs doubleIt: 5 * 2 = 10.' },
      { lines: '18', text: 'andThen: doubleIt runs first (10), then addTen (20).' },
      { lines: '19', text: 'compose: addTen runs first (15), then doubleIt (30). Same two functions, different order, different answer.' },
      { lines: '22-24', text: 'A Function<String, String> that capitalises the first letter.' },
      { lines: '25', text: 'Stream.map takes a Function and applies it to every element. toList() is Java 16; use collect(Collectors.toList()) in Java 8.' },
      { lines: '28-29', text: 'UnaryOperator<String> is a Function<String, String> with a shorter name.' },
      { lines: '32-33', text: 'BiFunction takes two inputs (salary, rating) and returns one result: 50000.0 * 8 / 100 = 4000.0.' },
      { lines: '36', text: 'ToIntFunction<String> returns a primitive int via applyAsInt, so no Integer object is created.' },
      { lines: '37', text: 'IntFunction<String> takes a primitive int and returns a String. String.repeat is Java 11.' },
      { lines: '38', text: 'Uses both primitive functions together: length 5 → "*****".' },
      { lines: '41-42', text: 'Collectors.toMap(keyMapper, valueMapper, mergeFunction, mapFactory). Function.identity() makes each name its own key; TreeMap::new keeps keys sorted.' },
      { lines: '46', text: 'TreeMap so the printed order is sorted and predictable.' },
      { lines: '47-49', text: 'computeIfAbsent creates a new list only the first time a letter is seen, then add(n) appends to the list it returns. No null checks needed.' },
    ],
  },
  execution: [
    'doubleIt and addTen are created; nothing is calculated until apply() is called.',
    'doubleIt.apply(5) → 10. doubleIt.andThen(addTen) builds x -> addTen(doubleIt(x)), so 5 → 10 → 20.',
    'doubleIt.compose(addTen) builds x -> doubleIt(addTen(x)), so 5 → 15 → 30.',
    'names.stream().map(capitalize) passes each name through capitalize when the terminal operation toList() pulls them.',
    'shout.apply("hello") → "HELLO!". bonus.apply(50000.0, 8) → 4000.0 (a double, so it prints with .0).',
    'len.applyAsInt("meena") → 5; stars.apply(5) → "*****".',
    'toMap: each name becomes a key (identity) with its length as value, stored in a TreeMap, so keys print alphabetically.',
    'Loop: "asha" → key \'a\' missing, new list created, "asha" added. "ravi" → new list for \'r\'. "meena" → new list for \'m\'. "arun" → key \'a\' exists, the existing list is returned and "arun" is added.',
  ],
  diagram: {
    title: 'andThen vs compose, and Function inside map',
    ascii: `  doubleIt.andThen(addTen).apply(5)
     5 ──▶ [ doubleIt ] ──▶ 10 ──▶ [ addTen ] ──▶ 20

  doubleIt.compose(addTen).apply(5)
     5 ──▶ [ addTen ] ──▶ 15 ──▶ [ doubleIt ] ──▶ 30

  Function as a stream step:
  names ──▶ map(capitalize) ──▶ toList() ──▶ [Asha, Ravi, Meena, Arun]
  source     intermediate op     terminal op

  computeIfAbsent('a', k -> new ArrayList<>())
     key present? ── yes ──▶ return existing list
          │ no
          ▼
     call function ──▶ store result ──▶ return new list`,
  },
  mistakes: [
    { mistake: 'Mixing up andThen and compose and getting the wrong result.', fix: 'f.andThen(g) = f first, then g. f.compose(g) = g first, then f. Most people find andThen easier to read, so prefer it.' },
    { mistake: 'Using map.get(key) + null check + put to build grouped lists.', fix: 'Use map.computeIfAbsent(key, k -> new ArrayList<>()).add(value). Or Collectors.groupingBy if you are already in a stream.' },
    { mistake: 'Returning null from a Function used in computeIfAbsent and expecting the key to be stored.', fix: 'computeIfAbsent stores nothing when the function returns null. Return a real value (for example an empty list).' },
    { mistake: 'Using Function<Integer, Integer> or Stream<Integer>.map for heavy number crunching.', fix: 'Use IntUnaryOperator, ToIntFunction and mapToInt / IntStream to avoid boxing.' },
    { mistake: 'Collectors.toMap(Function.identity(), ...) on a list with duplicates, causing IllegalStateException: Duplicate key.', fix: 'Pass a merge function as the third argument, for example (a, b) -> a, or deduplicate first.' },
    { mistake: 'Writing a Function with side effects (saving to DB, printing) and using it in map().', fix: 'A Function should transform, not act. Use Consumer/forEach for actions; keep map functions pure.' },
  ],
  realTimeUsage: [
    'Entity → DTO mapping in Spring Boot services: repository.findAll().stream().map(EmployeeMapper::toDto).toList(), where toDto is a Function<Employee, EmployeeDto> method reference.',
    'Optional.map in service code: repo.findById(id).map(EmployeeMapper::toDto).orElseThrow(...).',
    'Spring Data Page.map(Function) converts Page<Entity> into Page<Dto> while keeping paging information.',
    'Caching by hand: cache.computeIfAbsent(key, k -> loadFromDb(k)) on a ConcurrentHashMap. Caffeine\'s cache.get(key, mappingFunction) uses the same Function shape.',
    'Collectors.groupingBy(Order::getStatus) and Collectors.toMap(User::getId, Function.identity()) build lookup maps from query results.',
    'Spring WebFlux: Mono.map / Flux.map take a java.util.function.Function to transform each emitted value.',
  ],
  interview: [
    {
      q: 'What is the difference between andThen() and compose() in Function?',
      a: 'Both join two functions into one. f.andThen(g) runs f first and passes its result to g: g(f(x)). f.compose(g) runs g first and passes its result to f: f(g(x)). With f = x * 2 and g = x + 10, f.andThen(g).apply(5) = 20 while f.compose(g).apply(5) = 30. BiFunction only has andThen.',
      followUps: ['Why does BiFunction not have compose?', 'Does Predicate have andThen?'],
    },
    {
      q: 'What is Function.identity() and where is it used?',
      a: 'It is a static method that returns a function that returns its input unchanged (t -> t). It is used where an API needs a Function but you want the element itself, most commonly Collectors.toMap(Function.identity(), ...) or Collectors.groupingBy(Function.identity(), Collectors.counting()) to count occurrences.',
      followUps: ['Is Function.identity() the same as writing x -> x?', 'How would you count word frequencies with groupingBy?'],
    },
    {
      q: 'What are UnaryOperator and BiFunction, and how do they relate to Function?',
      a: 'UnaryOperator<T> is a sub-interface of Function<T, T> for transformations where the input and output types are the same (List.replaceAll uses it). BiFunction<T, U, R> takes two arguments and returns one result; Map.merge and Map.compute use it. BinaryOperator<T> extends BiFunction<T, T, T> and is used by Stream.reduce.',
      followUps: ['Which Map methods take a BiFunction?', 'What is BinaryOperator.minBy?'],
    },
    {
      q: 'Why do primitive specialisations like ToIntFunction and IntFunction exist?',
      a: 'Generics only accept reference types, so Function<Integer, Integer> must box each int into an Integer and unbox it later. In large streams this creates many short-lived objects and extra GC work. ToIntFunction<T> returns a primitive int (used by mapToInt and Comparator.comparingInt), IntFunction<R> takes a primitive int (used by IntStream.mapToObj), and IntUnaryOperator maps int to int.',
      followUps: ['What does IntStream.sum() avoid compared with reduce on Stream<Integer>?', 'Name the function interface for long → double.'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method do you call to run a Function<T, R>?',
      options: ['test()', 'accept()', 'get()', 'apply()'], answer: 3,
      explanation: 'Function\'s single abstract method is R apply(T t).',
      whyWrong: ['test() belongs to Predicate.', 'accept() belongs to Consumer.', 'get() belongs to Supplier.', ''],
    },
    {
      difficulty: 'BASIC', question: 'UnaryOperator<T> is the same as which type?',
      options: ['Function<T, T>', 'Function<T, Boolean>', 'Supplier<T>', 'BiFunction<T, T, T>'], answer: 0,
      explanation: 'UnaryOperator<T> extends Function<T, T>: input and output are the same type.',
      whyWrong: ['', 'That would be closer to a Predicate.', 'Supplier takes no input.', 'That is BinaryOperator<T>.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Function<String, Integer> f = String::length;
System.out.println(f.apply("Spring"));`,
      options: ['Spring', '6', '5', 'Compilation error'], answer: 1,
      explanation: 'String::length fits Function<String, Integer>. "Spring" has 6 characters.',
      whyWrong: ['apply returns the length, not the string.', '', '"Spring" has 6 letters.', 'String::length matches Function<String, Integer>.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Function<Integer, Integer> plus2 = x -> x + 2;
Function<Integer, Integer> times3 = x -> x * 3;
System.out.println(plus2.andThen(times3).apply(4) + " " + plus2.compose(times3).apply(4));`,
      options: ['14 18', '18 18', '18 14', '14 14'], answer: 2,
      explanation: 'andThen: plus2 first → 6, then times3 → 18. compose: times3 first → 12, then plus2 → 14.',
      whyWrong: ['The two orders are swapped.', 'compose runs times3 first, giving 14.', '', 'andThen runs plus2 first, giving 18.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does Function.identity() return?',
      options: ['A function that always returns null', 'A function that returns its input unchanged', 'The hashCode of the input', 'A copy (clone) of the input'], answer: 1,
      explanation: 'Function.identity() is t -> t.',
      whyWrong: ['It returns the input, not null.', '', 'It does not compute a hash.', 'It returns the same reference, not a copy.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;
Function<Integer, String> label = n -> "Total=" + n;
System.out.println(add.andThen(label).apply(3, 4));`,
      options: ['Total=7', 'Total=34', '7', 'Compilation error'], answer: 0,
      explanation: 'BiFunction.andThen(Function) first adds 3 + 4 = 7, then label turns it into "Total=7".',
      whyWrong: ['', 'a and b are Integers, so + adds them (7) before the label is built.', 'label runs after add, producing a String.', 'BiFunction has andThen(Function), so it compiles.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Map<String, Integer> m = new HashMap<>();
m.computeIfAbsent("a", k -> null);
System.out.println(m.containsKey("a") + " " + m.size());`,
      options: ['true 1', 'NullPointerException', 'true 0', 'false 0'], answer: 3,
      explanation: 'If the mapping function returns null, computeIfAbsent records no mapping, so the map stays empty.',
      whyWrong: ['A null result is not stored.', 'Returning null is allowed; it just means "no value".', 'size() and containsKey() always agree.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line fails to compile?',
      code: `BiFunction<Integer, Integer, Integer> add = (x, y) -> x + y;  // line 1
Function<Integer, Integer> sq = x -> x * x;                    // line 2
System.out.println(add.andThen(sq).apply(2, 3));               // line 3
System.out.println(add.compose(sq).apply(2, 3));               // line 4`,
      options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], answer: 3,
      explanation: 'BiFunction has andThen but no compose method, so line 4 does not compile. (Line 3 alone would print 25.)',
      whyWrong: ['A two-parameter lambda fits BiFunction.', 'A normal Function lambda.', 'BiFunction.andThen(Function) exists.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need the total of all employee ages. Which is best for performance?',
      options: ['employees.stream().map(Employee::getAge).reduce(0, Integer::sum)', 'employees.stream().map(e -> e.getAge()).count()', 'employees.stream().mapToInt(Employee::getAge).sum()', 'employees.forEach(e -> total += e.getAge())'], answer: 2,
      explanation: 'mapToInt takes a ToIntFunction, producing an IntStream of primitive ints, so sum() runs without boxing.',
      whyWrong: ['Works, but boxes every age into an Integer.', 'count() counts elements, it does not add ages.', '', 'Does not compile if total is a local variable (it must be effectively final).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the cleanest way to add an order to a Map<String, List<Order>> grouped by customer?',
      options: ['if (map.get(c) == null) map.put(c, new ArrayList<>()); map.get(c).add(o);', 'map.computeIfAbsent(c, k -> new ArrayList<>()).add(o);', 'map.put(c, List.of(o));', 'map.putIfAbsent(c, o);'], answer: 1,
      explanation: 'computeIfAbsent creates the list only when the key is missing and returns the (new or existing) list, so add() can be chained.',
      whyWrong: ['Works, but is longer and does several lookups.', '', 'Replaces the list every time with an immutable one.', 'Type mismatch: the value must be a List<Order>, not an Order.'],
    },
  ],
  keyDefinitions: [
    { term: 'Function<T, R>', meaning: 'Functional interface: R apply(T t). Transforms one value into another.' },
    { term: 'andThen', meaning: 'f.andThen(g): run f, then g on the result.' },
    { term: 'compose', meaning: 'f.compose(g): run g, then f on the result.' },
    { term: 'Function.identity()', meaning: 'Static method returning t -> t.' },
    { term: 'BiFunction<T, U, R>', meaning: 'Two inputs, one output: R apply(T t, U u).' },
    { term: 'UnaryOperator<T>', meaning: 'Function<T, T>; BinaryOperator<T> is BiFunction<T, T, T>.' },
    { term: 'ToIntFunction / IntFunction', meaning: 'Primitive versions: T → int and int → R, avoiding boxing.' },
  ],
  importantNotes: [
    'andThen = this then that. compose = that then this.',
    'BiFunction has andThen only, no compose.',
    'computeIfAbsent calls the function only when the key is absent; a null result stores nothing.',
    'Collectors.toMap throws IllegalStateException on duplicate keys unless you pass a merge function.',
    'Prefer mapToInt / mapToLong / mapToDouble and the primitive function types for numeric work.',
  ],
  quickRevision: [
    'Function<T, R>: T in, R out → apply().',
    'Chains: f.andThen(g) = g(f(x)); f.compose(g) = f(g(x)).',
    'Function.identity() = x -> x (toMap / groupingBy keys).',
    'Two inputs → BiFunction; same type in/out → UnaryOperator; two same-type inputs → BinaryOperator.',
    'Primitive: ToIntFunction, IntFunction, IntUnaryOperator, ToLongFunction, ToDoubleFunction.',
    'Used by: Stream.map, Optional.map, Map.computeIfAbsent, Collectors.toMap / groupingBy.',
  ],
}
