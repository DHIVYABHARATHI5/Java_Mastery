import type { Lesson } from '../types'

export const predicate: Lesson = {
  slug: 'm6-predicate',
  javaVersion: 'Java 8+ (Predicate.not in Java 11)',
  readMinutes: 18,
  kidExplanation:
    'Imagine a security guard at a birthday party. The guard has one job: look at each child and answer "Yes, you can come in" or "No, you cannot". The guard does not give out cake or play games, the guard only says yes or no. A Predicate in Java is that guard. You give it something (a name, a number, an order) and it answers true or false.',
  simplerExplanation:
    'A Predicate is a yes/no question you can save and reuse. "Is this number bigger than 10?" "Is this name empty?" You write the question once, give it a name, and then ask it again and again. Another example: a sieve in the kitchen. The sieve lets small grains fall through and keeps the big stones. It decides "pass" or "stay" for each piece. list.removeIf(predicate) is a sieve for a list, and stream.filter(predicate) keeps only the pieces that pass.',
  definition:
    'java.util.function.Predicate<T> is a functional interface (one abstract method) whose method boolean test(T t) takes one value and returns true or false. It also has default methods and(), or() and negate() to combine conditions, and static methods isEqual() and (since Java 11) not(). Variants: BiPredicate<T, U> (two inputs) and IntPredicate, LongPredicate, DoublePredicate (primitive inputs, no boxing).',
  why: [
    'To give a name to a condition ("validEmail", "isActive") so it can be reused instead of copying the same if-condition everywhere.',
    'To pass a condition into a method as data: stream.filter(...), list.removeIf(...), Collectors.partitioningBy(...) all take a Predicate.',
    'To build complex rules from small, tested pieces with and(), or() and negate(), which reads like plain English.',
    'To keep validation logic separate from the code that uses it, so rules can be added or changed without touching loops.',
    'IntPredicate and friends avoid creating Integer objects for every check, which matters in large loops and streams.',
  ],
  realWorld: {
    title: 'Loan eligibility checklist at a bank',
    text: 'A bank officer has a checklist: age is 21 or more, monthly income is at least 25,000, credit score is above 700. Each line is a yes/no check (a Predicate<Applicant>). The officer combines them: ageOk.and(incomeOk).and(scoreOk). Tomorrow the bank adds "not on the blacklist", so the officer just adds .and(Predicate.not(blacklisted)). Nobody rewrites the whole checklist.',
  },
  internal: [
    'Predicate<T> is declared with @FunctionalInterface and has exactly one abstract method: boolean test(T t). That is why a lambda like s -> s.isEmpty() can be assigned to it (see the Lambda and Functional Interface lessons).',
    'and(other) is a default method that returns a NEW Predicate: t -> test(t) && other.test(t). Because it uses &&, it short-circuits: if the first test is false, the second is never called.',
    'or(other) returns t -> test(t) || other.test(t), also short-circuiting: once the first is true, the second is skipped.',
    'negate() returns t -> !test(t). Predicate.not(p) (Java 11) is a static method that simply returns p.negate(); it exists so you can negate a method reference: filter(Predicate.not(String::isBlank)).',
    'Predicate.isEqual(target) returns a predicate that uses Objects.equals semantics, so it is null-safe: isEqual(null).test(null) is true.',
    'None of these methods change the original predicate. Predicates are usually stateless and safe to share as constants (for example, private static final Predicate<Order> IS_PAID).',
    'IntPredicate.test(int) takes a primitive int. Using Predicate<Integer> on an IntStream would force boxing every int into an Integer object first.',
  ],
  syntax: {
    code: `Predicate<T> p = t -> /* boolean expression */;
boolean result = p.test(value);

Predicate<T> both    = p1.and(p2);       // p1 && p2
Predicate<T> either  = p1.or(p2);        // p1 || p2
Predicate<T> flipped = p1.negate();      // !p1
Predicate<T> notP    = Predicate.not(p1);        // Java 11
Predicate<T> equalsX = Predicate.isEqual(x);     // Objects.equals(x, t)

BiPredicate<T, U> bp = (t, u) -> /* boolean */;  // bp.test(t, u)
IntPredicate ip = n -> n > 0;                    // ip.test(5)

list.stream().filter(p);   // keep elements where p is true
list.removeIf(p);          // delete elements where p is true`,
    note: 'filter KEEPS matches, removeIf DELETES matches. Combine with and/or/negate; each returns a new Predicate.',
  },
  example: {
    title: 'Reusable username validation rules',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.function.BiPredicate;
import java.util.function.IntPredicate;
import java.util.function.Predicate;
import java.util.stream.IntStream;

public class PredicateDemo {
    public static void main(String[] args) {
        // 1. Small, reusable rules
        Predicate<String> notBlank = s -> s != null && !s.isBlank();
        Predicate<String> goodLength = s -> s.length() >= 3 && s.length() <= 8;
        Predicate<String> lettersOnly = s -> s.chars().allMatch(Character::isLetter);

        // 2. Combine them into one rule
        Predicate<String> validUsername = notBlank.and(goodLength).and(lettersOnly);

        List<String> inputs = List.of("Asha", "  ", "Al", "Ravi99", "Meenakshi", "Kiran");
        for (String in : inputs) {
            System.out.println("[" + in + "] -> " + validUsername.test(in));
        }

        // 3. filter keeps matches; Predicate.not (Java 11) flips a rule
        List<String> good = inputs.stream().filter(validUsername).toList();
        List<String> bad = inputs.stream().filter(Predicate.not(validUsername)).toList();
        System.out.println("Good: " + good);
        System.out.println("Bad : " + bad);

        // 4. or() and negate()
        Predicate<String> isAdmin = Predicate.isEqual("admin");
        Predicate<String> isRoot = "root"::equals;
        Predicate<String> superUser = isAdmin.or(isRoot);
        System.out.println("root super? " + superUser.test("root")
                + ", asha super? " + superUser.test("asha")
                + ", asha normal? " + superUser.negate().test("asha"));

        // 5. removeIf deletes every element the predicate accepts
        List<Integer> marks = new ArrayList<>(List.of(35, 72, 18, 90, 40));
        marks.removeIf(m -> m < 40);
        System.out.println("Passed marks: " + marks);

        // 6. BiPredicate takes two inputs, IntPredicate avoids boxing
        BiPredicate<String, Integer> hasLength = (s, n) -> s.length() == n;
        IntPredicate even = n -> n % 2 == 0;
        System.out.println("Kiran has 5 letters? " + hasLength.test("Kiran", 5));
        System.out.println("Even 1..10: " + IntStream.rangeClosed(1, 10).filter(even).boxed().toList());
    }
}`,
    output: `[Asha] -> true
[  ] -> false
[Al] -> false
[Ravi99] -> false
[Meenakshi] -> false
[Kiran] -> true
Good: [Asha, Kiran]
Bad : [  , Al, Ravi99, Meenakshi]
root super? true, asha super? false, asha normal? true
Passed marks: [72, 90, 40]
Kiran has 5 letters? true
Even 1..10: [2, 4, 6, 8, 10]`,
    lineByLine: [
      { lines: '1-6', text: 'Imports. All functional interfaces live in java.util.function.' },
      { lines: '11', text: 'Rule 1: not null and not only spaces. isBlank() is Java 11. The null check comes first so && stops before calling isBlank() on null.' },
      { lines: '12', text: 'Rule 2: length between 3 and 8 characters.' },
      { lines: '13', text: 'Rule 3: every character is a letter. chars() gives an IntStream; allMatch takes an IntPredicate (Character::isLetter accepts an int code point).' },
      { lines: '16', text: 'and() chains the three rules into one new Predicate. The originals are unchanged and can still be used alone.' },
      { lines: '18-21', text: 'test() runs the combined rule on each input. "  " fails notBlank, "Al" fails goodLength, "Ravi99" fails lettersOnly, "Meenakshi" (9 letters) fails goodLength.' },
      { lines: '24', text: 'filter() keeps elements where the predicate is true. toList() on a stream is Java 16; in Java 8 use collect(Collectors.toList()).' },
      { lines: '25', text: 'Predicate.not(validUsername) keeps the elements that FAIL the rule. Same as validUsername.negate().' },
      { lines: '30', text: 'Predicate.isEqual("admin") gives a null-safe equality check.' },
      { lines: '31', text: 'A method reference "root"::equals also fits Predicate<String>: it takes a String and returns boolean.' },
      { lines: '32', text: 'or() is true if either rule is true.' },
      { lines: '33-35', text: 'Tests the combined rule and its negate() version.' },
      { lines: '38', text: 'removeIf needs a modifiable list, so List.of(...) is copied into a new ArrayList first.' },
      { lines: '39', text: 'removeIf deletes every element for which the predicate returns true (marks below 40).' },
      { lines: '43', text: 'BiPredicate<String, Integer> takes two arguments: test(s, n).' },
      { lines: '44', text: 'IntPredicate works on primitive int, so IntStream.filter does not box each number.' },
      { lines: '46', text: 'boxed() turns the IntStream into Stream<Integer> so it can be collected into a List.' },
    ],
  },
  execution: [
    'Three small predicates are created. No checking happens yet; a lambda is only a piece of code waiting to be called.',
    'notBlank.and(goodLength).and(lettersOnly) builds one new predicate that will run the three checks left to right.',
    'For "Asha": notBlank → true, goodLength (4) → true, lettersOnly → true. Result true.',
    'For "  ": notBlank → false. Because and() short-circuits, goodLength and lettersOnly are never called. Result false.',
    'For "Meenakshi": notBlank → true, goodLength (9 > 8) → false, so lettersOnly is skipped.',
    'The stream with filter(validUsername) keeps Asha and Kiran; the stream with Predicate.not(...) keeps the other four, in the original order.',
    'superUser.test("root"): isAdmin is false, so or() checks isRoot, which is true. superUser.negate().test("asha") is !false = true.',
    'marks.removeIf(m -> m < 40) walks the ArrayList and removes 35 and 18, leaving [72, 90, 40].',
    'hasLength.test("Kiran", 5) compares 5 == 5. IntStream 1..10 is filtered by the IntPredicate, boxed, and printed.',
  ],
  diagram: {
    title: 'How and / or / negate combine Predicates',
    ascii: `  input "Ravi99"
       │
       ▼
  ┌──────────┐ true  ┌────────────┐ true  ┌─────────────┐
  │ notBlank │──────▶│ goodLength │──────▶│ lettersOnly │──▶ false
  └──────────┘       └────────────┘       └─────────────┘
       │ false             │ false
       ▼                   ▼
     false               false        (and = stop at first false)

  Predicate as a filter in a stream pipeline:

  inputs ──▶ filter(validUsername) ──▶ toList() ──▶ [Asha, Kiran]
  source      intermediate op          terminal op

  list.removeIf(m -> m < 40):
  [35, 72, 18, 90, 40]  ──▶  remove where true  ──▶  [72, 90, 40]`,
  },
  mistakes: [
    { mistake: 'Confusing filter and removeIf: writing list.removeIf(isValid) when you meant to keep the valid items.', fix: 'filter KEEPS elements where the predicate is true; removeIf DELETES them. Use removeIf(Predicate.not(isValid)) or removeIf(isInvalid) to drop bad items.' },
    { mistake: 'Calling removeIf on List.of(...) or Arrays.asList(...) and getting UnsupportedOperationException.', fix: 'Those lists are fixed-size or immutable. Copy into new ArrayList<>(...) first, or use a stream filter to build a new list.' },
    { mistake: 'Writing filter(!String::isBlank) or filter(String::isBlank.negate()).', fix: 'A method reference has no type until it is assigned, so you cannot call negate() on it directly. Use Predicate.not(String::isBlank) (Java 11) or s -> !s.isBlank().' },
    { mistake: 'Putting the expensive or risky check first in and(): rate.and(notNull).', fix: 'and() runs left to right and stops at the first false. Put cheap and null-safe checks first: notNull.and(expensiveCheck).' },
    { mistake: 'Using Predicate<Integer> with IntStream or in tight loops.', fix: 'Use IntPredicate / LongPredicate / DoublePredicate to avoid boxing every value into a wrapper object.' },
    { mistake: 'Writing a predicate that changes state (adds to a list, increments a counter) inside test().', fix: 'Keep predicates pure: same input, same answer, no side effects. Streams may call them in any order, especially in parallel.' },
  ],
  realTimeUsage: [
    'Validation rules in services: private static final Predicate<OrderRequest> HAS_ITEMS = r -> !r.items().isEmpty(); rules are combined with and() and reused across endpoints.',
    'Filtering data after a repository call: orders.stream().filter(Order::isPaid).filter(o -> o.getTotal().compareTo(limit) > 0).toList().',
    'Spring Data JPA Specification<T> follows the same idea (combinable conditions with and/or/not), but it builds SQL WHERE clauses via the Criteria API instead of testing objects in memory.',
    'Spring Cloud Gateway route predicates (Path, Method, Header) decide whether a request matches a route; programmatically they are built as Predicate<ServerWebExchange> (AsyncPredicate under the hood).',
    'Collection clean-up: sessions.removeIf(Session::isExpired) or cache.entrySet().removeIf(e -> e.getValue().isStale()).',
    'Collectors.partitioningBy(predicate) splits a list into Map<Boolean, List<T>>, for example passed vs failed students in a report.',
  ],
  interview: [
    {
      q: 'What is Predicate<T> and which methods does it have?',
      a: 'Predicate<T> is a functional interface in java.util.function with one abstract method, boolean test(T t). Default methods: and(), or(), negate(), which return new combined predicates. Static methods: isEqual(Object) (null-safe equality) and not(Predicate) added in Java 11. It is used wherever a yes/no condition is passed as a value: Stream.filter, Collection.removeIf, Optional.filter, Collectors.partitioningBy.',
      followUps: ['Do and() and or() short-circuit?', 'Why was Predicate.not added in Java 11?', 'What is the difference between Predicate and Function<T, Boolean>?'],
    },
    {
      q: 'What is the difference between filter() and removeIf()?',
      a: 'Stream.filter(p) is an intermediate stream operation that keeps elements where p is true and produces a new stream; the source collection is unchanged. Collection.removeIf(p) modifies the collection in place, deleting elements where p is true, and returns true if anything was removed. removeIf needs a mutable collection; on List.of(...) it throws UnsupportedOperationException.',
      followUps: ['Why is removeIf safer than removing inside a for-each loop?', 'What does removeIf return?'],
    },
    {
      q: 'How would you design reusable validation rules with Predicate?',
      a: 'Create small named predicates for each rule (notBlank, validLength, validEmail), keep them as static final constants or in a rules class, and combine them with and()/or()/negate(). For a dynamic set of rules, store them in a List<Predicate<T>> and reduce: rules.stream().reduce(x -> true, Predicate::and). Each rule can be unit tested on its own, and adding a rule does not change existing code. If you need error messages, pair each predicate with a message (for example a record Rule(Predicate<T> check, String message)).',
      followUps: ['How would you report WHICH rule failed?', 'How is this different from Bean Validation (@NotBlank, @Size)?'],
    },
    {
      q: 'Why do IntPredicate, BiPredicate and similar interfaces exist?',
      a: 'Generics only work with reference types, so Predicate<Integer> needs boxing (int → Integer) for each test, which creates objects and costs time in large streams. IntPredicate, LongPredicate and DoublePredicate accept primitives directly. BiPredicate<T, U> exists because test sometimes needs two inputs, for example (user, permission) -> user.has(permission); Files.find uses BiPredicate<Path, BasicFileAttributes>.',
      followUps: ['Which stream methods take an IntPredicate?', 'Is there a TriPredicate in the JDK?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the abstract method of Predicate<T>?',
      options: ['T get()', 'boolean test(T t)', 'void accept(T t)', 'R apply(T t)'], answer: 1,
      explanation: 'Predicate has exactly one abstract method: boolean test(T t).',
      whyWrong: ['get() belongs to Supplier.', '', 'accept() belongs to Consumer.', 'apply() belongs to Function.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `Predicate<Integer> isPositive = n -> n > 0;
System.out.println(isPositive.negate().test(5));`,
      options: ['true', '5', 'false', '-5'], answer: 2,
      explanation: '5 > 0 is true; negate() flips it to false.',
      whyWrong: ['That would be the result without negate().', 'test() returns a boolean, not the input.', '', 'negate() flips the boolean result, not the number.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method deletes every element of an ArrayList that matches a Predicate?',
      options: ['removeIf(predicate)', 'filter(predicate)', 'remove(predicate)', 'retainAll(predicate)'], answer: 0,
      explanation: 'Collection.removeIf(Predicate) removes all elements for which the predicate returns true.',
      whyWrong: ['', 'filter() is a Stream method and does not change the list.', 'remove() takes an index or an object, not a Predicate.', 'retainAll() takes another Collection, not a Predicate.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Predicate<String> a = s -> s.startsWith("J");
Predicate<String> b = s -> s.length() > 4;
System.out.println(a.and(b).test("Java") + " " + a.or(b).test("Python"));`,
      options: ['true true', 'false false', 'true false', 'false true'], answer: 3,
      explanation: '"Java" starts with J but its length is 4 (not > 4), so and() is false. "Python" does not start with J, but its length 6 > 4, so or() is true.',
      whyWrong: ['"Java" fails b, so a.and(b) is false.', '"Python" passes b, so a.or(b) is true.', 'Both parts are reversed.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Predicate<String> p1 = s -> { System.out.print("p1 "); return false; };
Predicate<String> p2 = s -> { System.out.print("p2 "); return true; };
System.out.println(p1.and(p2).test("x"));`,
      options: ['p1 false', 'p1 p2 false', 'p2 p1 false', 'p1 p2 true'], answer: 0,
      explanation: 'and() short-circuits like &&: p1 returns false, so p2 is never called.',
      whyWrong: ['', 'p2 is skipped because p1 already returned false.', 'Predicates run left to right, and p2 is not run at all.', 'false && anything is false, and p2 does not run.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why was Predicate.not() added in Java 11?',
      options: ['To make predicates faster', 'Because negate() was removed', 'To negate a method reference inline, e.g. filter(Predicate.not(String::isBlank))', 'To negate BiPredicates only'], answer: 2,
      explanation: 'A method reference has no type of its own, so String::isBlank.negate() does not compile. Predicate.not(String::isBlank) gives it a target type and negates it in one step.',
      whyWrong: ['It has no performance benefit; it just calls negate().', 'negate() still exists.', '', 'Predicate.not works on Predicate, not BiPredicate.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `List<Integer> list = List.of(1, 2, 3);
list.removeIf(n -> n > 1);
System.out.println(list);`,
      options: ['[1]', '[2, 3]', 'Compilation error', 'UnsupportedOperationException at runtime'], answer: 3,
      explanation: 'List.of returns an immutable list. Calling removeIf on it compiles fine but throws UnsupportedOperationException.',
      whyWrong: ['That is what you would get with a mutable ArrayList.', 'removeIf removes matches; it does not keep them.', 'The code compiles: List has a removeIf method.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Predicate<String> p = Predicate.isEqual(null);
System.out.println(p.test(null) + " " + p.test("a"));`,
      options: ['NullPointerException', 'true false', 'false false', 'false true'], answer: 1,
      explanation: 'isEqual uses Objects.equals semantics, which is null-safe: null equals null is true, null equals "a" is false.',
      whyWrong: ['isEqual(null) is allowed and null-safe.', '', 'null is considered equal to null.', '"a" is not equal to null.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does this produce?',
      code: `List<Predicate<String>> rules = List.of(s -> !s.isBlank(), s -> s.length() <= 5);
Predicate<String> all = rules.stream().reduce(s -> true, Predicate::and);
System.out.println(all.test("Asha") + " " + all.test("Meenakshi"));`,
      options: ['true true', 'false false', 'true false', 'Compilation error'], answer: 2,
      explanation: 'reduce starts from an "always true" predicate and and()s every rule onto it, giving one predicate that passes only if all rules pass. "Meenakshi" has 9 characters, so it fails the length rule.',
      whyWrong: ['"Meenakshi" is longer than 5 characters.', '"Asha" passes both rules.', '', 'Predicate::and fits BinaryOperator<Predicate<String>>, so it compiles.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why prefer IntStream.filter(IntPredicate) over Stream<Integer>.filter(Predicate<Integer>) for millions of numbers?',
      options: ['IntPredicate can return int values', 'It avoids boxing each int into an Integer object, saving memory and GC work', 'Predicate<Integer> cannot be used in streams', 'IntPredicate runs in parallel automatically'], answer: 1,
      explanation: 'Primitive specialisations work on raw int values, so no wrapper objects are created per element.',
      whyWrong: ['IntPredicate still returns boolean.', '', 'Predicate<Integer> works, it is just slower due to boxing.', 'Parallelism is chosen with parallel(), not by the interface.'],
    },
  ],
  keyDefinitions: [
    { term: 'Predicate<T>', meaning: 'Functional interface: boolean test(T t). A reusable yes/no condition.' },
    { term: 'and / or / negate', meaning: 'Default methods that return a new combined predicate; and/or short-circuit.' },
    { term: 'Predicate.not', meaning: 'Static method (Java 11) that returns the negation of a predicate; handy with method references.' },
    { term: 'Predicate.isEqual', meaning: 'Static method returning a null-safe equality predicate (Objects.equals).' },
    { term: 'BiPredicate<T, U>', meaning: 'Two-argument version: boolean test(T t, U u).' },
    { term: 'IntPredicate', meaning: 'Primitive version: boolean test(int value); avoids boxing. Also LongPredicate, DoublePredicate.' },
  ],
  importantNotes: [
    'Predicate returns primitive boolean, not Boolean.',
    'and/or/negate never modify the original predicate; they return new ones.',
    'and() stops at the first false, or() stops at the first true. Order your checks: cheap and null-safe first.',
    'filter keeps matches, removeIf deletes matches.',
    'removeIf needs a mutable collection (ArrayList, HashSet), not List.of / Set.of.',
    'Predicate.not exists only from Java 11. In Java 8 use p.negate() or a lambda with !.',
  ],
  quickRevision: [
    'Predicate<T>: T in, boolean out → test().',
    'Combine: p1.and(p2), p1.or(p2), p1.negate(), Predicate.not(p), Predicate.isEqual(x).',
    'Used by: Stream.filter, anyMatch/allMatch/noneMatch, Collection.removeIf, Optional.filter, Collectors.partitioningBy.',
    'Two inputs → BiPredicate; primitives → IntPredicate / LongPredicate / DoublePredicate.',
    'Reusable rules: small named predicates + and() or reduce(x -> true, Predicate::and).',
  ],
}
