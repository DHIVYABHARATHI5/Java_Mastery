import type { Lesson } from '../types'

export const mapOperation: Lesson = {
  slug: 'm6-map',
  javaVersion: 'Java 8+',
  readMinutes: 18,
  kidExplanation:
    'Imagine a juice machine. You drop in one orange, one glass of orange juice comes out. Drop in an apple, one glass of apple juice comes out. Every fruit that goes in turns into exactly one glass. The machine does not throw fruit away and does not add extra glasses; it just changes each thing into something new. In Java streams, map is that juice machine: every element goes in, and exactly one changed element comes out.',
  simplerExplanation:
    'Think of a photocopier that prints every page in a bigger size. Ten pages go in, ten bigger pages come out, in the same order, and your original pages are still on the table unchanged. Another example: a teacher turning marks into grades. 92 becomes "A", 75 becomes "B", 40 becomes "D". One mark in, one grade out. The rule "mark → grade" is the Function you give to map.',
  definition:
    'map(Function<? super T, ? extends R> mapper) is an intermediate, stateless, lazy stream operation that applies the function to every element and returns a Stream<R> of the results. It is a one-to-one transformation: the number and order of elements stay the same, but the type can change (for example Stream<Employee> → Stream<String>). Primitive versions mapToInt, mapToLong and mapToDouble produce IntStream/LongStream/DoubleStream, while mapToObj goes from a primitive stream back to objects and boxed() turns int into Integer.',
  why: [
    'It is the stream way to transform data: extract a field, change format, calculate a value or convert one object type into another.',
    'It replaces "create a new list, loop, convert, add" with one line, such as map(Employee::name).',
    'It lets you change the element type in the middle of a pipeline, so later steps work with the new type.',
    'mapToInt/mapToDouble unlock numeric terminals like sum(), average(), max() and avoid boxing overhead.',
    'In layered applications it is the standard way to convert entities into DTOs before returning them from an API.',
  ],
  realWorld: {
    title: 'A currency exchange counter',
    text: 'Travellers queue at an airport exchange counter. Each person hands over rupees and gets back dollars: one person in, one person out, same order, nobody skipped. The exchange rate is the function; the type of money changes (INR → USD) but the number of travellers does not. Picking only travellers with more than 10000 rupees would be a filter; giving each traveller dollars is a map.',
  },
  internal: [
    'map(f) adds a stateless stage to the pipeline holding your Function. Like all intermediate operations it does nothing until a terminal operation runs.',
    'For each element that reaches the stage, Java calls f.apply(element) and passes the returned value to the next stage. Exactly one output per input.',
    'The returned Stream has a new type parameter R. That is why after map(Employee::name) the compiler knows the next stage receives Strings.',
    'map keeps encounter order and does not change the stream size, which is why Java can still know the size after a map on a sized source.',
    'Stream<Integer> stores Integer objects (boxing). mapToInt(f) uses a ToIntFunction and produces an IntStream of raw int values, which is cheaper and provides sum(), average(), min(), max() and summaryStatistics().',
    'Going back: IntStream.mapToObj(f) produces a Stream<R>, and IntStream.boxed() is a shortcut for mapToObj(Integer::valueOf).',
    'The mapping function should not modify the input element or external state. map is for producing new values, not for side effects.',
  ],
  syntax: {
    code: `// Stream<T> → Stream<R>
stream.map(e -> e.getName())          // lambda
stream.map(Employee::getName)         // method reference
stream.map(String::toUpperCase)       // same type, new value
stream.map(EmployeeMapper::toDto)     // entity → DTO

// object stream → primitive stream
IntStream    ints    = stream.mapToInt(Employee::getAge);
DoubleStream doubles = stream.mapToDouble(Employee::getSalary);
double total = doubles.sum();
OptionalDouble avg = stream.mapToDouble(Employee::getSalary).average();

// primitive stream → object stream
Stream<String>  s  = IntStream.range(0, 3).mapToObj(i -> "ID-" + i);
Stream<Integer> bx = IntStream.range(0, 3).boxed();

// primitive → primitive
IntStream doubled = IntStream.of(1, 2, 3).map(x -> x * 2);`,
    note: 'map = one in, one out. filter decides IF an element continues; map decides WHAT it becomes.',
  },
  example: {
    title: 'Transforming employees: fields, numbers and DTOs',
    code: `import java.util.*;
import java.util.stream.*;

public class MapDemo {
    record Employee(int id, String name, String dept, double salary) {}
    record EmployeeDto(int id, String displayName) {}

    public static void main(String[] args) {
        List<Employee> employees = List.of(
            new Employee(1, "asha", "IT", 72000),
            new Employee(2, "ravi", "HR", 45000),
            new Employee(3, "meena", "IT", 90000));

        List<String> names = employees.stream()
            .map(Employee::name)
            .toList();
        System.out.println("Names: " + names);

        List<Integer> lengths = names.stream().map(String::length).toList();
        System.out.println("Lengths: " + lengths);

        double total = employees.stream().mapToDouble(Employee::salary).sum();
        double avg = employees.stream().mapToDouble(Employee::salary).average().orElse(0);
        System.out.println("Total: " + total + ", Average: " + avg);

        List<String> codes = IntStream.rangeClosed(1, 3)
            .mapToObj(i -> "EMP-" + i)
            .toList();
        System.out.println("Codes: " + codes);

        List<Integer> ids = employees.stream().mapToInt(Employee::id).boxed().toList();
        System.out.println("Ids: " + ids);

        List<EmployeeDto> dtos = employees.stream()
            .map(MapDemo::toDto)
            .toList();
        dtos.forEach(System.out::println);
        System.out.println("Source unchanged: " + employees.get(0).name());
    }

    static EmployeeDto toDto(Employee e) {
        String nice = Character.toUpperCase(e.name().charAt(0)) + e.name().substring(1);
        return new EmployeeDto(e.id(), nice + " (" + e.dept() + ")");
    }
}`,
    output: `Names: [asha, ravi, meena]
Lengths: [4, 4, 5]
Total: 207000.0, Average: 69000.0
Codes: [EMP-1, EMP-2, EMP-3]
Ids: [1, 2, 3]
EmployeeDto[id=1, displayName=Asha (IT)]
EmployeeDto[id=2, displayName=Ravi (HR)]
EmployeeDto[id=3, displayName=Meena (IT)]
Source unchanged: asha`,
    lineByLine: [
      { lines: '5', text: 'Employee plays the role of an entity (what you would load from the database). record is Java 16+; in Java 8 this would be a class with getters.' },
      { lines: '6', text: 'EmployeeDto is what we want to send to a client: only an id and a display name, no salary.' },
      { lines: '9-12', text: 'The source list of three employees. Names are lower case on purpose so we can transform them.' },
      { lines: '14-16', text: 'map(Employee::name) turns Stream<Employee> into Stream<String>. Three employees in, three names out.' },
      { lines: '19', text: 'map(String::length) turns Stream<String> into Stream<Integer>. The type changes again.' },
      { lines: '22', text: 'mapToDouble gives a DoubleStream of raw doubles; sum() adds them: 72000 + 45000 + 90000 = 207000.0.' },
      { lines: '23', text: 'average() returns OptionalDouble (an empty stream has no average); orElse(0) unwraps it. A new stream is created because the previous one was already consumed.' },
      { lines: '26-28', text: 'IntStream.rangeClosed(1, 3) gives 1, 2, 3. mapToObj converts each int into a String object, giving a Stream<String>.' },
      { lines: '31', text: 'mapToInt extracts the int ids; boxed() converts int → Integer so toList() can build a List<Integer>.' },
      { lines: '34-36', text: 'Entity → DTO conversion with a method reference to a static mapper method. This is the most common map in real Spring services.' },
      { lines: '37', text: 'Records have a generated toString, so each DTO prints as EmployeeDto[id=..., displayName=...].' },
      { lines: '38', text: 'Proof that map did not modify the source: the first employee is still "asha".' },
      { lines: '41-44', text: 'The mapper method: capitalises the first letter and builds the display name. It creates a new object instead of changing e.' },
    ],
  },
  execution: [
    'The list of three Employee records is created.',
    'map(Employee::name) + toList(): each employee is turned into its name → [asha, ravi, meena].',
    'map(String::length) on the names → [4, 4, 5].',
    'mapToDouble(...).sum() adds the salaries → 207000.0. A fresh stream with average() → 69000.0.',
    'IntStream.rangeClosed(1, 3).mapToObj(...) produces "EMP-1", "EMP-2", "EMP-3".',
    'mapToInt(Employee::id).boxed().toList() produces [1, 2, 3] as Integer objects.',
    'map(MapDemo::toDto) calls toDto for each employee in order; each call builds a new EmployeeDto. The three DTOs are printed using the record toString.',
    'employees.get(0).name() is still "asha": streams never modify the source.',
  ],
  animation: 'stream',
  diagram: {
    title: 'map: one element in, one (possibly different type) element out',
    ascii: `  SOURCE                 INTERMEDIATE                    TERMINAL
 ┌────────────┐   ┌──────────────────────┐   ┌──────────┐
 │ employees  │──▶│ map(MapDemo::toDto)  │──▶│ toList() │──▶ List<EmployeeDto>
 │ .stream()  │   └──────────────────────┘   └──────────┘
 └────────────┘
 Stream<Employee>                Stream<EmployeeDto>
   Employee(1,"asha",IT)   ──▶  EmployeeDto(1,"Asha (IT)")
   Employee(2,"ravi",HR)   ──▶  EmployeeDto(2,"Ravi (HR)")
   Employee(3,"meena",IT)  ──▶  EmployeeDto(3,"Meena (IT)")
   3 in                          3 out (same order)

 Primitive bridges:
   Stream<T> ──mapToInt──▶ IntStream ──sum()/average()
   IntStream ──mapToObj / boxed()──▶ Stream<R>`,
  },
  mistakes: [
    { mistake: 'Calling sum() or average() on a Stream<Integer> after map(): Stream.of(1, 2, 3).map(x -> x * 2).sum() does not compile.', fix: 'Use mapToInt(x -> x * 2).sum(). Only primitive streams have sum() and average().' },
    { mistake: 'Using map for side effects, e.g. map(e -> { e.setSalary(0); return e; }).', fix: 'map should create new values, not mutate input. For side effects use forEach; for updated copies create new objects (e.g. a new record).' },
    { mistake: 'Expecting map to remove elements (returning null for unwanted ones).', fix: 'Returning null just puts nulls in the stream. Use filter to remove elements, then map to transform.' },
    { mistake: 'Using map when the function returns a collection or stream, ending up with Stream<List<String>>.', fix: 'Use flatMap when one element should become many elements (see the flatMap lesson).' },
    { mistake: 'Trying IntStream.collect(Collectors.toList()) or IntStream.toList().', fix: 'Primitive streams do not support Collectors or toList(). Call boxed() (or mapToObj) first.' },
    { mistake: 'Calling get() on the OptionalDouble from average() without checking.', fix: 'An empty stream gives OptionalDouble.empty. Use orElse(0) or orElseThrow() deliberately.' },
  ],
  realTimeUsage: [
    'Spring Boot REST services: return repository.findAll().stream().map(employeeMapper::toDto).toList(); so controllers never expose JPA entities directly.',
    'MapStruct generates mapper implementations (EmployeeMapper.toDto); service code then calls them inside stream().map(...) for lists.',
    'Spring Data projections and DTO queries can also do the mapping in the database (SELECT new com.x.EmployeeDto(e.id, e.name) ...), which avoids loading full entities.',
    'Reporting: orders.stream().mapToDouble(Order::getAmount).sum() for totals; mapToInt(...).summaryStatistics() for min/max/average in one pass.',
    'Converting request data: ids.stream().map(Long::valueOf).toList() to turn query-string values into numbers before calling repository.findAllById(ids).',
  ],
  interview: [
    {
      q: 'What does map() do in the Stream API?',
      a: 'map is a lazy, stateless intermediate operation that takes a Function<T, R>, applies it to each element and returns a Stream<R>. It is one-to-one: the number and order of elements stay the same while the values (and possibly the type) change. Example: employees.stream().map(Employee::getName) turns Stream<Employee> into Stream<String>.',
      followUps: ['What is the difference between map and filter?', 'Can map change the stream size?', 'What happens if the mapper returns null?'],
    },
    {
      q: 'What is the difference between map, mapToInt and mapToObj?',
      a: 'map works on an object stream and returns an object stream (Stream<R>). mapToInt (and mapToLong/mapToDouble) converts an object stream into a primitive IntStream using a ToIntFunction, avoiding boxing and giving numeric operations such as sum and average. mapToObj goes the other way: from a primitive stream to a Stream<R>. boxed() is a shortcut that turns IntStream into Stream<Integer>. IntStream also has its own map(IntUnaryOperator) that stays int → int.',
      followUps: ['Why does IntStream not have collect(Collectors.toList())?', 'What does summaryStatistics() return?'],
    },
    {
      q: 'Why do Spring applications map entities to DTOs instead of returning entities from controllers?',
      a: 'DTOs decouple the API contract from the database model, hide sensitive or internal fields (passwords, salaries, audit columns), avoid Jackson serialisation problems such as infinite recursion on bidirectional relationships and LazyInitializationException on lazy collections, and let the API evolve without changing the schema. The mapping is typically repository result .stream().map(mapper::toDto).toList(), often with MapStruct-generated mappers.',
      followUps: ['Where should the mapping happen: controller or service?', 'What are interface-based projections in Spring Data?'],
    },
    {
      q: 'Explain the difference between map and flatMap in one sentence each.',
      a: 'map transforms each element into exactly one new element (T → R), so a function returning a List gives Stream<List<R>>. flatMap transforms each element into a stream of zero or more elements and flattens them all into one stream (T → Stream<R>), giving Stream<R>.',
      followUps: ['Give a real example where you need flatMap.', 'What is Optional.map vs Optional.flatMap?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which functional interface does Stream.map() accept?',
      options: ['Predicate<T>', 'Consumer<T>', 'Supplier<R>', 'Function<T, R>'], answer: 3,
      explanation: 'map needs to turn a T into an R, which is exactly what Function<T, R>.apply does.',
      whyWrong: ['Predicate returns boolean; filter uses it.', 'Consumer returns nothing; forEach uses it.', 'Supplier takes no input.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `System.out.println(
    Stream.of("a", "bb", "ccc").map(String::length).toList());`,
      options: ['[1, 2, 3]', '[a, bb, ccc]', '6', '3'], answer: 0,
      explanation: 'Each string is replaced by its length. Stream<String> becomes Stream<Integer>.',
      whyWrong: ['', 'map replaced the strings with their lengths.', 'That would need a sum; toList keeps each value.', '3 is the count of elements, not the result.'],
    },
    {
      difficulty: 'BASIC', question: 'A stream has 5 elements. How many elements are there after .map(x -> x * 10)?',
      options: ['Fewer than 5', 'More than 5', 'Exactly 5', 'Always 1'], answer: 2,
      explanation: 'map is one-to-one: each input element produces exactly one output element.',
      whyWrong: ['Only filter (or similar) removes elements.', 'Only flatMap (or mapMulti) can produce more elements.', '', 'Reducing to one value is what reduce or sum do.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `System.out.println(
    Stream.of(1, 2, 3).map(x -> x * 2).sum());`,
      options: ['Prints 12', 'Compilation error', 'Prints 6', 'Runtime exception'], answer: 1,
      explanation: 'map returns Stream<Integer>, and Stream has no sum() method. Use mapToInt(x -> x * 2).sum() to get 12.',
      whyWrong: ['It would print 12 with mapToInt, but this code does not compile.', '', 'Neither value is printed because it does not compile.', 'The error is caught by the compiler, not at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(IntStream.of(2, 4).average());`,
      options: ['3.0', '3', '6.0', 'OptionalDouble[3.0]'], answer: 3,
      explanation: 'average() returns an OptionalDouble because an empty stream has no average. Printing it shows OptionalDouble[3.0].',
      whyWrong: ['You would need getAsDouble() or orElse to get the plain 3.0.', 'The average of an IntStream is a double, wrapped in OptionalDouble.', '6 is the sum, not the average.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `List<String> names = new ArrayList<>(List.of("a", "b"));
List<String> up = names.stream().map(String::toUpperCase).toList();
System.out.println(names + " " + up);`,
      options: ['[a, b] [A, B]', '[A, B] [A, B]', '[a, b] [a, b]', 'Compilation error'], answer: 0,
      explanation: 'map produces new values in a new list. The source list is not modified (and String is immutable anyway).',
      whyWrong: ['', 'The original list is never changed by a stream.', 'The new list contains the upper-case values.', 'The code is valid Java 16+.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line compiles and produces [x0, x1, x2] (Java 16+)?',
      options: ['IntStream.range(0, 3).map(i -> "x" + i).toList()', 'IntStream.range(0, 3).toList()', 'IntStream.range(0, 3).mapToObj(i -> "x" + i).toList()', 'IntStream.range(0, 3).mapToInt(i -> "x" + i).toList()'], answer: 2,
      explanation: 'IntStream.map must return an int. To produce objects you need mapToObj, which returns a Stream<String> that has toList().',
      whyWrong: ['IntStream.map takes an IntUnaryOperator; returning a String is a compile error.', 'IntStream has no toList() method.', '', 'IntStream has no mapToInt; that method belongs to object streams, and it must return an int.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line fails to compile?',
      code: `List<Integer> a = IntStream.of(3, 1, 2).boxed().collect(Collectors.toList());   // Line 1
List<Integer> b = IntStream.of(3, 1, 2).collect(Collectors.toList());           // Line 2`,
      options: ['Line 1', 'Line 2', 'Both lines', 'Neither line'], answer: 1,
      explanation: 'IntStream.collect takes three arguments (supplier, accumulator, combiner), not a Collector. boxed() first turns it into a Stream<Integer>.',
      whyWrong: ['boxed() gives Stream<Integer>, which accepts Collectors.toList().', '', 'Line 1 is correct.', 'Line 2 does not compile.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is employees.stream().mapToDouble(Employee::getSalary).sum() preferred over employees.stream().map(Employee::getSalary).reduce(0.0, Double::sum)?',
      options: ['It avoids boxing every salary into a Double and reads more clearly', 'reduce gives a wrong answer', 'map cannot be used with getters', 'mapToDouble runs in parallel automatically'], answer: 0,
      explanation: 'Both give the same total for normal data, but the primitive DoubleStream works on raw doubles and has a ready-made sum().',
      whyWrong: ['', 'reduce gives the correct result; it is just less efficient and less clear.', 'map works fine with getters via method references.', 'Streams are sequential unless you ask for parallel.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot service, what is the main reason to write repository.findAll().stream().map(mapper::toDto).toList()?',
      options: ['It makes the database query faster', 'map is required by Spring Data', 'It returns DTOs so the API does not expose JPA entities, internal fields or lazy relationships', 'It caches the results'], answer: 2,
      explanation: 'The stream maps each entity to a DTO after the query has run. The benefit is a clean API contract, not speed.',
      whyWrong: ['The query has already executed; mapping happens in memory afterwards.', 'Spring Data does not require it; it is a design choice.', '', 'Streams do not cache anything.'],
    },
  ],
  keyDefinitions: [
    { term: 'map(Function)', meaning: 'Intermediate one-to-one transformation: Stream<T> → Stream<R>.' },
    { term: 'Function<T, R>', meaning: 'Functional interface with R apply(T t).' },
    { term: 'mapToInt / mapToLong / mapToDouble', meaning: 'Convert an object stream into a primitive stream (no boxing, numeric terminals).' },
    { term: 'mapToObj', meaning: 'Convert a primitive stream into an object stream.' },
    { term: 'boxed()', meaning: 'Wrap each primitive into its wrapper type: IntStream → Stream<Integer>.' },
    { term: 'DTO', meaning: 'Data Transfer Object: a simple object shaped for an API response, built from an entity.' },
  ],
  importantNotes: [
    'map never changes the number of elements or their order.',
    'map can change the element type: Stream<Employee> → Stream<String>.',
    'sum()/average() exist only on primitive streams: use mapToInt/mapToDouble.',
    'average(), max(), min() on primitive streams return OptionalDouble/OptionalInt.',
    'Primitive streams cannot use Collectors directly; call boxed() first.',
    'Keep mapper functions pure: return new objects, do not mutate input.',
    'Function returns a collection? You probably want flatMap.',
  ],
  quickRevision: [
    'map = transform each element, one in → one out.',
    'stream.map(Employee::getName) → Stream<String>.',
    'mapToInt / mapToDouble → sum(), average(), max().',
    'mapToObj / boxed() → back to objects.',
    'Spring: entities.stream().map(mapper::toDto).toList().',
    'filter decides IF, map decides WHAT.',
  ],
}
