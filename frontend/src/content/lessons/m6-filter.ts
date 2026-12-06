import type { Lesson } from '../types'

export const filterOperation: Lesson = {
  slug: 'm6-filter',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'Your mum gives you a basket of apples and says: "Keep only the red ones." You pick up each apple, look at it, and ask one yes-or-no question: "Is it red?" If yes, it goes into your bowl. If no, you put it aside. You never change the apples, you only decide which ones to keep. That is exactly what filter does in a Java stream: it asks a yes/no question about every element and lets through only the ones that answer "yes".',
  simplerExplanation:
    'Think of a security guard at a party door with a guest list. Each person walks up, the guard checks one rule ("Is your name on the list?"), and only people who pass get in. The guard does not change anyone; he only lets some in. Another example: a coin-sorting machine with a slot that only fits 5-rupee coins. You pour in all the coins, and only the 5-rupee coins fall through. The slot is the filter; the size rule is the Predicate.',
  definition:
    'filter(Predicate<? super T> predicate) is an intermediate, stateless, lazy stream operation that returns a new Stream containing only the elements for which the predicate returns true. A Predicate<T> is a functional interface with one method, boolean test(T t). filter never changes elements and never changes the source; it only decides which elements continue down the pipeline.',
  why: [
    'It replaces the "loop + if + add to a new list" pattern with one readable line.',
    'The condition is a Predicate, so it can be stored in a variable, reused, combined with and/or/negate, and unit-tested separately.',
    'It works well with terminal operations: filter + count, filter + findFirst, filter + collect.',
    'Because it is lazy, elements that fail early filters never reach the expensive later stages.',
    'It is the stream way to clean data, for example removing nulls with filter(Objects::nonNull) before calling methods on elements.',
  ],
  realWorld: {
    title: 'Online shopping filters',
    text: 'On a shopping site you tick "In stock" and "Category: Electronics". The site shows only products that match every tick box; the full catalogue in the warehouse is untouched. Each tick box is a Predicate, ticking two boxes is like chaining two filters (or joining them with &&), and the result page is the terminal operation that collects what survived.',
  },
  internal: [
    'filter(p) creates a new stateless pipeline stage that holds a reference to your Predicate. Nothing is tested when filter() is called; it is lazy.',
    'When the terminal operation runs, each element arrives at the filter stage. The stage calls predicate.test(element). If true, the element is passed (accept) to the next stage; if false, it is simply dropped and the next element is pulled.',
    'filter keeps the encounter order of the elements that pass. It needs no memory of other elements, which makes it stateless and cheap.',
    'Several filters in a row do NOT loop the data several times. Each element goes through filter 1, then filter 2, then the next stage, all in one pass.',
    'If a later stage is short-circuiting (findFirst, anyMatch, limit), the filter stops being called as soon as that stage has its answer.',
    'Because filter can remove any number of elements, the stream loses its "known size" after a filter. That is why count() after filter must actually walk the elements.',
    'Predicate has default methods and(other), or(other), negate(), and the static methods Predicate.isEqual(x) and Predicate.not(p) (Java 11) to build combined conditions.',
  ],
  syntax: {
    code: `// lambda
stream.filter(e -> e.getSalary() > 50000)

// method reference (returns boolean)
stream.filter(Product::isInStock)
stream.filter(Objects::nonNull)

// stored and combined Predicates
Predicate<Product> inStock = Product::isInStock;
Predicate<Product> cheap   = p -> p.getPrice() < 1000;
stream.filter(inStock.and(cheap))
stream.filter(inStock.or(cheap))
stream.filter(inStock.negate())
stream.filter(Predicate.not(String::isBlank))   // Java 11+

// common terminal partners
long n            = stream.filter(p).count();
Optional<T> first = stream.filter(p).findFirst();
boolean any       = stream.anyMatch(p);   // no filter needed`,
    note: 'filter keeps elements where the predicate is true. It never changes or reorders them.',
  },
  example: {
    title: 'Filtering a product catalogue',
    code: `import java.util.*;
import java.util.function.Predicate;

public class FilterDemo {
    record Product(String name, String category, double price, boolean inStock) {}

    public static void main(String[] args) {
        List<Product> products = Arrays.asList(
            new Product("Laptop", "Electronics", 75000, true),
            new Product("Mouse", "Electronics", 800, true),
            null,
            new Product("Desk", "Furniture", 12000, false),
            new Product("Phone", "Electronics", 45000, false),
            new Product("Chair", "Furniture", 6500, true));

        List<Product> clean = products.stream()
            .filter(Objects::nonNull)
            .toList();
        System.out.println("Non-null products: " + clean.size());

        Predicate<Product> inStock = Product::inStock;
        Predicate<Product> electronics = p -> p.category().equals("Electronics");

        clean.stream()
            .filter(inStock)
            .filter(electronics)
            .forEach(p -> System.out.println("Chained: " + p.name()));

        clean.stream()
            .filter(p -> p.inStock() && p.category().equals("Electronics"))
            .forEach(p -> System.out.println("Combined: " + p.name()));

        long cheap = clean.stream().filter(p -> p.price() < 10000).count();
        System.out.println("Under 10000: " + cheap);

        Optional<Product> firstFurniture = clean.stream()
            .filter(p -> p.category().equals("Furniture"))
            .findFirst();
        System.out.println("First furniture: "
            + firstFurniture.map(Product::name).orElse("none"));

        boolean hasFurniture = clean.stream()
            .peek(p -> System.out.println("  testing " + p.name()))
            .anyMatch(p -> p.category().equals("Furniture"));
        System.out.println("Any furniture? " + hasFurniture);

        List<String> outOfStock = clean.stream()
            .filter(inStock.negate())
            .map(Product::name)
            .toList();
        System.out.println("Out of stock: " + outOfStock);
    }
}`,
    output: `Non-null products: 5
Chained: Laptop
Chained: Mouse
Combined: Laptop
Combined: Mouse
Under 10000: 2
First furniture: Desk
  testing Laptop
  testing Mouse
  testing Desk
Any furniture? true
Out of stock: [Desk, Phone]`,
    lineByLine: [
      { lines: '2', text: 'Predicate lives in java.util.function, the package of Java 8 functional interfaces.' },
      { lines: '5', text: 'A record (Java 16+) with accessors name(), category(), price() and inStock(). In Java 8 style it would be a class with getters.' },
      { lines: '8-14', text: 'Arrays.asList is used because it allows a null element (List.of would throw NullPointerException). Real data from files or APIs often contains nulls.' },
      { lines: '16-18', text: 'filter(Objects::nonNull) drops the null so later lambdas can safely call p.category(). Objects.nonNull(obj) returns true when obj != null.' },
      { lines: '21', text: 'A method reference stored as a Predicate: for each product it returns product.inStock().' },
      { lines: '22', text: 'A lambda stored as a Predicate. Named predicates make pipelines read like English and can be reused.' },
      { lines: '24-27', text: 'Two filters chained. Each element passes filter(inStock), then filter(electronics), in a single pass. Laptop and Mouse survive.' },
      { lines: '29-31', text: 'The same condition written as one filter with &&. Same result as the chained version; pick whichever reads better.' },
      { lines: '33', text: 'filter + count: how many products cost under 10000? Mouse (800) and Chair (6500) → 2.' },
      { lines: '36-38', text: 'filter + findFirst: the first Furniture item in encounter order. Returns Optional<Product> because there might be none.' },
      { lines: '39-40', text: 'Optional.map turns Optional<Product> into Optional<String>; orElse gives a default when nothing was found.' },
      { lines: '42-44', text: 'anyMatch takes a Predicate directly, so no separate filter is needed. peek shows which elements were tested: it stops at Desk, the first Furniture item. Phone and Chair are never tested.' },
      { lines: '47-50', text: 'inStock.negate() reverses the predicate (true becomes false). filter + map + toList gives the names of out-of-stock products.' },
    ],
  },
  execution: [
    'The list of six entries (one is null) is created.',
    'filter(Objects::nonNull) tests each entry; the null is dropped. toList() collects five products. "Non-null products: 5" is printed.',
    'Chained pipeline: Laptop → in stock ✔ → electronics ✔ → printed. Mouse ✔ ✔ → printed. Desk fails inStock (the second filter is never called for it). Phone fails inStock. Chair passes inStock but fails electronics.',
    'Combined pipeline: the && condition gives the same two results, Laptop and Mouse. && also short-circuits: for Desk, category() is never called because inStock() is already false.',
    'count pipeline: only Mouse and Chair are under 10000 → "Under 10000: 2".',
    'findFirst pipeline: Laptop ✘, Mouse ✘, Desk ✔ → stop. "First furniture: Desk".',
    'anyMatch pipeline: peek prints "testing Laptop", "testing Mouse", "testing Desk"; Desk matches, anyMatch returns true immediately. "Any furniture? true".',
    'negate pipeline: Desk and Phone are not in stock → mapped to names → "Out of stock: [Desk, Phone]".',
  ],
  animation: 'stream',
  diagram: {
    title: 'filter keeps only the elements where the Predicate is true',
    ascii: `  SOURCE              INTERMEDIATE                       TERMINAL
 ┌─────────┐   ┌───────────────┐   ┌─────────────────┐   ┌──────────┐
 │ clean   │──▶│filter(inStock)│──▶│filter(electron.)│──▶│ forEach  │
 │.stream()│   └───────────────┘   └─────────────────┘   └──────────┘
 └─────────┘
   Laptop  ──▶  true  ──▶ true  ──▶ printed
   Mouse   ──▶  true  ──▶ true  ──▶ printed
   Desk    ──▶  false ✘ (filter 2 never called)
   Phone   ──▶  false ✘
   Chair   ──▶  true  ──▶ false ✘

 Short-circuit: anyMatch(isFurniture)
   Laptop ✘ → Mouse ✘ → Desk ✔ → STOP   (Phone, Chair never tested)`,
  },
  mistakes: [
    { mistake: 'Expecting filter to remove elements from the original list.', fix: 'filter returns a new stream; the list is unchanged. Collect the result, or use list.removeIf(predicate) to modify a mutable list in place.' },
    { mistake: 'Reversing the meaning: writing filter(p -> p.price() > 1000) when you wanted to REMOVE expensive items.', fix: 'filter KEEPS elements for which the predicate is true. To remove, negate it: filter(p -> p.price() <= 1000) or filter(expensive.negate()).' },
    { mistake: 'Calling methods on elements when the list may contain nulls → NullPointerException inside the lambda.', fix: 'Put filter(Objects::nonNull) first, or fix the data source.' },
    { mistake: 'Writing filter(...).findFirst().isPresent() or filter(...).count() > 0 to check existence.', fix: 'Use anyMatch(predicate). It is shorter, says what you mean, and stops at the first match.' },
    { mistake: 'Comparing strings with == inside the predicate: filter(p -> p.category() == "Furniture").', fix: 'Use equals: filter(p -> "Furniture".equals(p.category())). Putting the literal first is also null-safe.' },
    { mistake: 'Changing external state inside filter, e.g. filter(p -> { counter++; return true; }).', fix: 'Predicates should be pure (no side effects). Lambdas cannot modify local variables anyway; use count() or other terminals for results.' },
  ],
  realTimeUsage: [
    'Spring Boot services filter in-memory lists after mapping or merging data from several sources, e.g. users.stream().filter(User::isActive).map(mapper::toDto).toList().',
    'Spring Security code checks authorities with streams, e.g. authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")).',
    'Validation: errors.stream().filter(e -> e.getField().equals("email")).findFirst() to pick a specific field error from a BindingResult.',
    'Batch jobs and file processing: Files.lines(path).filter(line -> !line.isBlank()).filter(line -> !line.startsWith("#")) to skip empty and comment lines.',
    'When the data is in a database, prefer a JPA query (findByActiveTrue(), WHERE clause) over findAll() + filter, so the database does the filtering.',
  ],
  interview: [
    {
      q: 'What does filter() do and what does it take as a parameter?',
      a: 'filter is a lazy, stateless intermediate operation. It takes a Predicate<? super T> (a function T → boolean) and returns a new Stream containing only the elements for which the predicate returns true, in the same order. It does not modify elements or the source collection.',
      followUps: ['What is a Predicate? Name its default methods.', 'Is filter stateful or stateless?', 'What happens to the stream size after filter?'],
    },
    {
      q: 'Is it better to chain several filter() calls or combine conditions with && in one filter?',
      a: 'Both give the same result and both are a single pass over the data: streams fuse the stages, so chaining does not loop the list twice. Chained filters with well-named predicates (filter(isActive).filter(isAdult)) are often more readable and reusable; a single && filter has slightly fewer method calls. Pick readability; the performance difference is negligible in practice. Predicate.and() is a third option that builds one combined predicate.',
      followUps: ['Does the order of filters matter?', 'How would you build a filter from optional search parameters?'],
    },
    {
      q: 'Explain short-circuiting with filter and findFirst / anyMatch.',
      a: 'Because streams are lazy and process elements one at a time, a short-circuiting terminal operation stops pulling elements once it has the answer. With filter(p).findFirst(), the predicate runs only until the first match; with anyMatch(p) it stops at the first true. Elements after that are never tested. That is why anyMatch is preferred over filter(p).count() > 0, which must check every element.',
      followUps: ['What does allMatch return for an empty stream?', 'Which operations are short-circuiting?'],
    },
    {
      q: 'How do you remove null values from a stream, and how is that different from Stream.ofNullable?',
      a: 'Use filter(Objects::nonNull): Objects.nonNull returns true for non-null references, so nulls are dropped. Stream.ofNullable(x) (Java 9) is different: it creates a stream of zero or one element from a single value that may be null, often used with flatMap, e.g. list.stream().flatMap(Stream::ofNullable).',
      followUps: ['Why does List.of reject null elements?', 'What does Optional.filter do?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which functional interface does filter() accept?',
      options: ['Function<T, R>', 'Predicate<T>', 'Consumer<T>', 'Supplier<T>'], answer: 1,
      explanation: 'filter needs a yes/no answer for each element, so it takes a Predicate<T> whose method is boolean test(T t).',
      whyWrong: ['Function transforms values; that is what map takes.', '', 'Consumer returns nothing; forEach and peek take it.', 'Supplier takes no input; Stream.generate takes it.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println(
    Stream.of(1, 2, 3, 4, 5, 6)
          .filter(n -> n % 2 == 0)
          .toList());`,
      options: ['[1, 3, 5]', '[1, 2, 3, 4, 5, 6]', '3', '[2, 4, 6]'], answer: 3,
      explanation: 'filter keeps the elements for which the predicate is true: the even numbers.',
      whyWrong: ['These are the elements that were removed.', 'filter removes the odd numbers.', 'toList returns a list, not a count.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What does filter() return?',
      options: ['A new Stream containing only the matching elements', 'A boolean', 'A List of matching elements', 'Nothing; it removes elements from the original list'], answer: 0,
      explanation: 'filter is an intermediate operation, so it returns a Stream<T>. You still need a terminal operation to get a List or count.',
      whyWrong: ['', 'The predicate returns boolean, but filter itself returns a Stream.', 'You need collect/toList for a List.', 'Streams never modify their source.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about list.stream().filter(a).filter(b) compared with list.stream().filter(x -> a.test(x) && b.test(x)) is true?',
      options: ['The chained version loops over the list twice', 'The && version is always several times faster', 'Both give the same result in a single pass; choose for readability', 'Chaining filter calls is not allowed'], answer: 2,
      explanation: 'Stream stages are fused: each element goes through filter a and then filter b before the next element starts.',
      whyWrong: ['Streams do not run a separate loop per stage.', 'The difference is a method call per element, negligible in practice.', '', 'You can chain as many intermediate operations as you like.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `boolean r = Stream.of(5, 12, 8, 20)
                  .peek(System.out::print)
                  .anyMatch(n -> n > 10);
System.out.println(" " + r);`,
      options: ['512 true', '512820 true', '12 true', '5 false'], answer: 0,
      explanation: 'anyMatch short-circuits: 5 fails, 12 passes, so it stops. 8 and 20 are never pulled, so peek prints only 5 and 12.',
      whyWrong: ['', 'anyMatch does not look at 8 and 20 after finding a match.', 'peek also printed 5, which was tested first.', '12 > 10, so the result is true.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `long c = Arrays.asList("a", null, "b").stream()
                .filter(s -> s.length() > 0)
                .count();
System.out.println(c);`,
      options: ['Prints 2', 'Prints 3', 'Prints 0', 'Throws NullPointerException'], answer: 3,
      explanation: 'The predicate calls s.length() on the null element. Add filter(Objects::nonNull) before it.',
      whyWrong: ['filter does not skip nulls automatically.', 'The pipeline fails before it can count.', 'Nothing is counted; an exception is thrown.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Optional<String> f = Stream.of("apple", "bob", "cat", "dog")
    .filter(s -> { System.out.print(s + " "); return s.length() == 3; })
    .findFirst();
System.out.println(f.get());`,
      options: ['bob', 'apple bob bob', 'apple bob cat dog bob', 'apple bob cat dog dog'], answer: 1,
      explanation: 'The filter runs for "apple" (false) and "bob" (true); findFirst then stops. The last "bob" comes from f.get().',
      whyWrong: ['The filter also printed the elements it tested.', '', 'findFirst stops after the first match; cat and dog are never tested.', 'The first match is bob, not dog, and cat/dog are never tested.'],
    },
    {
      difficulty: 'ADVANCED', question: 'On Java 11+, what does this print?',
      code: `System.out.println(
    Stream.of("a", "", "b")
          .filter(Predicate.not(String::isEmpty))
          .count());`,
      options: ['3', '1', '2', 'Compilation error'], answer: 2,
      explanation: 'Predicate.not (Java 11) negates a predicate, which is handy with method references. The empty string is removed.',
      whyWrong: ['The empty string is filtered out.', 'Only the empty string is removed, not the non-empty ones.', '', 'Predicate.not exists since Java 11 and accepts a method reference.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `System.out.println(
    Stream.<Integer>empty().allMatch(n -> n > 100) + " " +
    Stream.<Integer>empty().anyMatch(n -> n > 100));`,
      options: ['true false', 'false false', 'true true', 'false true'], answer: 0,
      explanation: 'On an empty stream allMatch is true ("no element breaks the rule", called vacuous truth) and anyMatch is false (no element matches). noneMatch is also true.',
      whyWrong: ['', 'allMatch on an empty stream is true, not false.', 'anyMatch needs at least one matching element.', 'Both answers are reversed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `System.out.println(
    Stream.of(1, 3).filter(n -> n > 5).findFirst());`,
      options: ['null', 'It throws NoSuchElementException', '0', 'Optional.empty'], answer: 3,
      explanation: 'When filter lets nothing through, findFirst returns an empty Optional, never null. Calling get() on it would throw NoSuchElementException.',
      whyWrong: ['Stream terminals that may find nothing return Optional, not null.', 'Only calling get() on the empty Optional would throw.', 'There is no default value; Optional.empty is printed.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'filter(Predicate)', meaning: 'Intermediate, lazy, stateless operation that keeps elements whose predicate returns true.' },
    { term: 'Predicate<T>', meaning: 'Functional interface with boolean test(T t); has and, or, negate, and static isEqual and not (Java 11).' },
    { term: 'Short-circuit', meaning: 'Stopping as soon as the result is known (findFirst, anyMatch, allMatch, noneMatch, limit).' },
    { term: 'Objects::nonNull', meaning: 'Method reference to Objects.nonNull, used to drop nulls: filter(Objects::nonNull).' },
    { term: 'Stateless operation', meaning: 'An operation that decides for each element without remembering other elements (filter, map).' },
  ],
  importantNotes: [
    'filter KEEPS matches; it does not remove them. Negate to remove.',
    'Multiple filters are still a single pass over the data.',
    'Use anyMatch / noneMatch instead of filter(...).count() > 0 or == 0.',
    'findFirst after filter returns Optional; it is empty when nothing matches.',
    'Empty stream: allMatch → true, noneMatch → true, anyMatch → false.',
    'Keep predicates free of side effects.',
    'Related Java 9+ operations: takeWhile / dropWhile stop or start at the first failing element (useful on ordered data), unlike filter which checks every element.',
  ],
  quickRevision: [
    'stream.filter(x -> condition) → only elements where condition is true continue.',
    'Takes Predicate<T>; combine with and / or / negate / Predicate.not.',
    'Remove nulls: filter(Objects::nonNull).',
    'filter + count / findFirst / collect; anyMatch for "is there any?".',
    'Lazy, stateless, order preserving, never touches the source.',
  ],
}
