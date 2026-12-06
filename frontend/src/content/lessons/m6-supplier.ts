import type { Lesson } from '../types'

export const supplier: Lesson = {
  slug: 'm6-supplier',
  javaVersion: 'Java 8+',
  readMinutes: 17,
  kidExplanation:
    'Think of a water tap. You do not give the tap anything. When you turn it, water comes out. If you never turn it, no water is wasted. A Supplier in Java is like that tap: it takes nothing, and when you call get(), it gives you a value. If you never call get(), the work inside it never happens.',
  simplerExplanation:
    'A Supplier is a "give me one when I ask" box. It does not need any input. Another example: a vending machine for paper cups. Each time you press the button, you get a NEW cup. Nobody makes cups in advance, they come out only when someone presses. That "only when asked" idea is called lazy, and it is the main reason Suppliers are useful.',
  definition:
    'java.util.function.Supplier<T> is a functional interface whose abstract method T get() takes no arguments and returns a value. It represents a value or object that is produced on demand, so the code inside runs only when get() is called (lazy evaluation). Primitive versions are BooleanSupplier (getAsBoolean), IntSupplier (getAsInt), LongSupplier (getAsLong) and DoubleSupplier (getAsDouble).',
  why: [
    'Lazy evaluation: an expensive default value, log message or exception is created only if it is really needed.',
    'Factories: ArrayList::new or Employee::new as a Supplier lets a method create fresh objects without knowing their exact class.',
    'Default values: Optional.orElseGet(supplier), Map.computeIfAbsent-style helpers and Objects.requireNonNullElseGet (Java 9) call the supplier only when the value is missing.',
    'Exceptions on demand: Optional.orElseThrow(() -> new NotFoundException(...)) creates the exception only when the Optional is empty.',
    'Building blocks of other APIs: Stream.generate, Collectors.toCollection, ThreadLocal.withInitial and CompletableFuture.supplyAsync all take a Supplier.',
  ],
  realWorld: {
    title: 'A restaurant kitchen that cooks only on order',
    text: 'A good restaurant does not cook 100 plates of biryani in the morning "just in case". The recipe card (Supplier<Biryani>) sits ready, and the chef cooks a fresh plate only when a customer orders (get()). If nobody orders, nothing is wasted. orElse is like cooking a backup plate before you even check whether the customer brought their own food; orElseGet only cooks it if they did not.',
  },
  internal: [
    'Supplier<T> is a @FunctionalInterface with a single abstract method T get(). A lambda with no parameters, () -> value, or a no-argument method / constructor reference (ArrayList::new, this::loadConfig) can target it.',
    'Creating a Supplier does not run its body. The body runs every time get() is called, and only then. Each call runs the body again; Supplier itself does not cache anything.',
    'Optional.orElse(T other) takes an already computed value. Java evaluates method arguments before calling a method, so orElse(loadDefault()) always runs loadDefault(), even when the Optional has a value.',
    'Optional.orElseGet(Supplier<? extends T>) takes the recipe instead of the value, and calls get() only when the Optional is empty. orElseThrow(Supplier<? extends X>) works the same way for exceptions. The no-argument orElseThrow() (Java 10) throws NoSuchElementException.',
    'Memoization means "compute once, then remember". You can wrap a Supplier so the first get() calls the original and stores the result, and later calls return the stored value. A simple version (like the one in the example) is NOT thread-safe; Guava\'s Suppliers.memoize is a thread-safe library version.',
    'Supplier has no default methods like andThen; it is the simplest functional interface. Its primitive cousins (IntSupplier, BooleanSupplier ...) avoid boxing.',
  ],
  syntax: {
    code: `Supplier<T> s = () -> /* create or compute a T */;
T value = s.get();                    // body runs NOW, every time

Supplier<List<String>> f = ArrayList::new;    // constructor reference as factory

optional.orElse(compute());           // compute() ALWAYS runs (eager)
optional.orElseGet(() -> compute());  // runs only if empty (lazy)
optional.orElseThrow(() -> new NotFoundException("..."));

Stream.generate(supplier).limit(n);   // infinite stream, cut with limit
ThreadLocal.withInitial(supplier);    // per-thread initial value

IntSupplier i = () -> 42;             // i.getAsInt()
BooleanSupplier b = () -> true;       // b.getAsBoolean()`,
    note: 'No input, one output, computed when get() is called. Use orElseGet / orElseThrow when the fallback is expensive or has side effects.',
  },
  example: {
    title: 'Lazy defaults, factories, exceptions and memoization',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.BooleanSupplier;
import java.util.function.IntSupplier;
import java.util.function.Supplier;

public class SupplierDemo {
    static String loadDefaultName() {
        System.out.println("  (loadDefaultName ran)");
        return "Guest";
    }

    static <T> Supplier<T> memoize(Supplier<T> original) {
        List<T> cache = new ArrayList<>();
        return () -> {
            if (cache.isEmpty()) {
                cache.add(original.get());
            }
            return cache.get(0);
        };
    }

    public static void main(String[] args) {
        // 1. Supplier<T>: no input, gives back a value when you call get()
        Supplier<String> greeting = () -> "Good morning";
        System.out.println(greeting.get());

        // 2. orElse is EAGER, orElseGet is LAZY
        Optional<String> user = Optional.of("Asha");
        System.out.println("orElse    -> " + user.orElse(loadDefaultName()));
        System.out.println("orElseGet -> " + user.orElseGet(SupplierDemo::loadDefaultName));
        System.out.println("empty + orElseGet -> " + Optional.<String>empty().orElseGet(SupplierDemo::loadDefaultName));

        // 3. Supplier as a factory: every get() makes a NEW object
        Supplier<List<String>> listFactory = ArrayList::new;
        List<String> a = listFactory.get();
        List<String> b = listFactory.get();
        System.out.println("Same list? " + (a == b));

        // 4. Supplier creates the exception only if it is needed
        Optional<String> missing = Optional.empty();
        try {
            missing.orElseThrow(() -> new IllegalStateException("User not found"));
        } catch (IllegalStateException e) {
            System.out.println("Caught: " + e.getMessage());
        }

        // 5. Memoization: run an expensive supplier once, reuse the result
        Supplier<String> config = memoize(() -> {
            System.out.println("  (loading config...)");
            return "timeout=30";
        });
        System.out.println(config.get());
        System.out.println(config.get());

        // 6. Primitive suppliers
        int[] counter = {0};
        IntSupplier nextId = () -> ++counter[0];
        BooleanSupplier isWeekend = () -> false;
        System.out.println("IDs: " + nextId.getAsInt() + ", " + nextId.getAsInt() + ", " + nextId.getAsInt());
        System.out.println("Weekend? " + isWeekend.getAsBoolean());
    }
}`,
    output: `Good morning
  (loadDefaultName ran)
orElse    -> Asha
orElseGet -> Asha
  (loadDefaultName ran)
empty + orElseGet -> Guest
Same list? false
Caught: User not found
  (loading config...)
timeout=30
timeout=30
IDs: 1, 2, 3
Weekend? false`,
    lineByLine: [
      { lines: '9-12', text: 'A helper that prints when it runs, so we can SEE whether a default was computed.' },
      { lines: '14-22', text: 'memoize wraps any Supplier. The first get() calls the original and stores the result in cache; later calls return the stored value. (Simple teaching version, not thread-safe.)' },
      { lines: '26-27', text: 'A Supplier<String> with no parameters. "Good morning" is produced when get() is called.' },
      { lines: '30', text: 'An Optional that already holds "Asha".' },
      { lines: '31', text: 'orElse(loadDefaultName()): Java evaluates the argument first, so loadDefaultName runs and prints, even though "Asha" is returned. This is EAGER.' },
      { lines: '32', text: 'orElseGet(SupplierDemo::loadDefaultName) passes the method as a Supplier. The Optional has a value, so the supplier is never called. This is LAZY.' },
      { lines: '33', text: 'On an empty Optional, orElseGet does call the supplier, which prints and returns "Guest".' },
      { lines: '36', text: 'ArrayList::new is a constructor reference used as a Supplier<List<String>>: a factory.' },
      { lines: '37-39', text: 'Each get() creates a brand new list, so a == b is false.' },
      { lines: '44', text: 'orElseThrow(Supplier) builds the exception only when the Optional is empty, then throws it.' },
      { lines: '45-46', text: 'The exception is caught and its message printed.' },
      { lines: '50-53', text: 'An "expensive" supplier wrapped with memoize. It prints when it really runs.' },
      { lines: '54-55', text: 'First get() loads and prints "(loading config...)". Second get() returns the cached value without loading again.' },
      { lines: '58-59', text: 'IntSupplier returns a primitive int. The one-element array is a workaround for the effectively-final rule; it is fine for a demo but not thread-safe.' },
      { lines: '60', text: 'BooleanSupplier returns a primitive boolean via getAsBoolean().' },
      { lines: '61', text: 'Each getAsInt() call runs the body again, giving 1, 2, 3 (string concatenation evaluates left to right).' },
    ],
  },
  execution: [
    'greeting.get() runs the lambda and prints "Good morning".',
    'user.orElse(loadDefaultName()): before orElse is even called, Java evaluates its argument, so "(loadDefaultName ran)" is printed. orElse then returns "Asha" and throws "Guest" away.',
    'user.orElseGet(...): the Optional has a value, so the supplier is ignored. Nothing extra is printed.',
    'Optional.empty().orElseGet(...): now the supplier is called, so "(loadDefaultName ran)" is printed and "Guest" is returned.',
    'listFactory.get() is called twice and creates two different ArrayList objects; == compares references, so false.',
    'missing.orElseThrow(...) finds the Optional empty, calls the supplier to create the IllegalStateException and throws it; the catch block prints its message.',
    'config.get() #1: cache is empty, so the original supplier runs (prints "(loading config...)") and its result is stored. config.get() #2: cache is not empty, so the stored value is returned immediately.',
    'nextId.getAsInt() runs three times, incrementing the counter each time. isWeekend.getAsBoolean() returns false.',
  ],
  diagram: {
    title: 'Eager orElse vs lazy orElseGet',
    ascii: `  user = Optional.of("Asha")

  user.orElse( loadDefaultName() )
               └──────┬────────┘
                      ▼  argument evaluated FIRST (always)
               prints "(loadDefaultName ran)"
                      ▼
               orElse sees "Asha" → returns "Asha"  (work wasted)

  user.orElseGet( SupplierDemo::loadDefaultName )
                  └────────────┬─────────────┘
                               ▼  only the recipe is passed
               orElseGet sees "Asha" → returns "Asha"
               supplier.get() is NEVER called

  Supplier as a stream source:
  Stream.generate(supplier) ──▶ limit(3) ──▶ toList()
  source (infinite)             intermediate   terminal`,
  },
  mistakes: [
    { mistake: 'Using orElse with an expensive or side-effecting call: repo.findByEmail(e).orElse(repo.save(new User(e))).', fix: 'save() runs every time, even when the user exists, creating duplicates. Use orElseGet(() -> repo.save(new User(e))).' },
    { mistake: 'Thinking a Supplier caches its value.', fix: 'Every get() runs the body again. If you need "compute once", memoize it (for example Guava Suppliers.memoize) or store the value in a field.' },
    { mistake: 'Using orElseGet for a simple constant: orElseGet(() -> "N/A").', fix: 'Not wrong, but orElse("N/A") is simpler. The constant already exists, so there is nothing to save by being lazy.' },
    { mistake: 'Calling Optional.get() and catching NoSuchElementException to send a 404.', fix: 'Use orElseThrow(() -> new ResourceNotFoundException("...")) so the exception type and message are meaningful.' },
    { mistake: 'Using a homemade memoizing Supplier from many threads.', fix: 'The simple version can compute twice or publish a half-built value. Use a thread-safe implementation (Guava Suppliers.memoize, double-checked locking with volatile, or a holder class).' },
    { mistake: 'Using Stream.generate without limit().', fix: 'generate creates an infinite stream; a terminal operation like toList() would never finish. Always add limit(n) or a short-circuiting operation.' },
  ],
  realTimeUsage: [
    'Spring Boot services: employeeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee " + id + " not found")), handled by a @ControllerAdvice that returns 404.',
    'Lazy logging: java.util.logging Logger.fine(Supplier<String>) and Log4j 2 lambda support build the message only when that log level is enabled.',
    'Spring\'s ObjectProvider<T>.getIfAvailable(Supplier<T> defaultSupplier) returns a bean if one exists, otherwise calls the supplier for a default.',
    'Objects.requireNonNull(obj, () -> "Order id must not be null") builds the error message only on failure; Objects.requireNonNullElseGet (Java 9) supplies a default lazily.',
    'CompletableFuture.supplyAsync(() -> paymentClient.charge(order), executor) runs the supplier on another thread and completes the future with its result.',
    'ThreadLocal.withInitial(() -> new SimpleDateFormat("dd-MM-yyyy")) gives each thread its own non-thread-safe formatter, created on first use.',
  ],
  interview: [
    {
      q: 'What is the difference between Optional.orElse() and orElseGet()?',
      a: 'orElse(T value) takes an already computed value, so the expression passed to it is always evaluated, even when the Optional has a value. orElseGet(Supplier<T>) takes a supplier and calls it only if the Optional is empty. For constants, orElse is fine. For anything expensive or with side effects (DB call, object creation, save), use orElseGet, otherwise the work happens every time.',
      followUps: ['Show a bug caused by orElse(repo.save(...)).', 'What does orElseThrow() without arguments throw?'],
    },
    {
      q: 'What is Supplier<T> and where is it used in the JDK?',
      a: 'Supplier<T> has T get(): no input, returns a value, computed on demand. JDK uses: Optional.orElseGet / orElseThrow / or, Stream.generate, Collectors.toCollection(TreeSet::new), Collector.of(supplier, ...), ThreadLocal.withInitial, CompletableFuture.supplyAsync, Objects.requireNonNull(obj, messageSupplier) and Logger methods that take Supplier<String>.',
      followUps: ['Why does Collectors.toCollection take a Supplier and not a Collection?', 'What are the primitive Supplier variants?'],
    },
    {
      q: 'What is lazy evaluation and how does Supplier help?',
      a: 'Lazy evaluation means delaying a computation until its result is actually needed. A Supplier wraps the computation without running it; the caller decides if and when to call get(). This avoids wasted work (building a log string for a disabled level, creating a default object that is not used) and allows things like infinite streams with Stream.generate.',
      followUps: ['How are Stream intermediate operations lazy?', 'How would you make a Supplier compute only once?'],
    },
    {
      q: 'How would you memoize a Supplier?',
      a: 'Wrap it: on the first get(), call the original supplier, store the result, and return it; on later calls, return the stored result. For single-threaded code a field or small cache is enough. For multi-threaded code use a thread-safe approach: Guava\'s Suppliers.memoize, double-checked locking with a volatile field, or the initialisation-on-demand holder idiom for static values. Be careful with memoizing a supplier that can fail or return null.',
      followUps: ['Why is double-checked locking broken without volatile?', 'What is Suppliers.memoizeWithExpiration used for?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the abstract method of Supplier<T>?',
      options: ['T get()', 'void accept(T t)', 'boolean test(T t)', 'T apply()'], answer: 0,
      explanation: 'Supplier has one abstract method, T get(), with no parameters.',
      whyWrong: ['', 'That is Consumer.', 'That is Predicate.', 'Function.apply takes an argument; Supplier\'s method is named get.'],
    },
    {
      difficulty: 'BASIC', question: 'Which functional interface matches the lambda () -> new ArrayList<String>()?',
      options: ['Function<ArrayList<String>, String>', 'Consumer<ArrayList<String>>', 'Supplier<ArrayList<String>>', 'Predicate<ArrayList<String>>'], answer: 2,
      explanation: 'No parameters and a returned value: that is a Supplier.',
      whyWrong: ['A Function needs one input.', 'A Consumer takes an input and returns nothing.', '', 'A Predicate takes an input and returns boolean.'],
    },
    {
      difficulty: 'BASIC', question: 'When does the code inside a Supplier lambda run?',
      options: ['When the lambda is created', 'Each time get() is called', 'Only the first time get() is called', 'When the program starts'], answer: 1,
      explanation: 'Creating a Supplier only stores the code. It runs on every get() call.',
      whyWrong: ['Creating the lambda does not run it.', '', 'Supplier does not cache; every get() runs the body again.', 'Nothing runs until get() is called.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static String fallback() { System.out.print("F "); return "def"; }

Optional<String> o = Optional.of("val");
System.out.println(o.orElse(fallback()));
System.out.println(o.orElseGet(() -> fallback()));`,
      options: ['val / val', 'F val / F val', 'F def / val', 'F val / val'], answer: 3,
      explanation: 'orElse(fallback()) evaluates fallback() before the call, printing "F ", then returns "val". orElseGet never calls the supplier because a value is present.',
      whyWrong: ['orElse still evaluates its argument, so "F " is printed on the first line.', 'orElseGet is lazy, so the second line has no "F ".', 'The Optional has a value, so "def" is never returned.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Supplier<StringBuilder> s = StringBuilder::new;
System.out.println(s.get() == s.get());`,
      options: ['true', 'false', 'Compilation error', 'NullPointerException'], answer: 1,
      explanation: 'A constructor reference used as a Supplier creates a new object on every get(), so the two references are different.',
      whyWrong: ['Two separate objects are created.', '', 'StringBuilder::new fits Supplier<StringBuilder> (no-arg constructor).', 'get() never returns null here.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] n = {0};
Supplier<Integer> next = () -> n[0] += 5;
System.out.println(Stream.generate(next).limit(3).toList());`,
      options: ['[5, 10, 15]', '[5, 5, 5]', '[0, 5, 10]', 'Runs forever'], answer: 0,
      explanation: 'Stream.generate calls the supplier once per element. Each call adds 5 and returns the new value. limit(3) stops after three.',
      whyWrong: ['', 'The array element changes on each call.', 'n[0] += 5 returns the value after adding.', 'limit(3) makes the infinite stream finite.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Optional<String> o = Optional.empty();
String s = o.orElseThrow();`,
      options: ['s is null', 'Compilation error: orElseThrow needs a Supplier', 'NoSuchElementException is thrown', 'IllegalStateException is thrown'], answer: 2,
      explanation: 'Since Java 10, the no-argument orElseThrow() exists and throws NoSuchElementException ("No value present"), just like get().',
      whyWrong: ['An empty Optional never returns null from orElseThrow.', 'The no-arg version was added in Java 10.', '', 'The no-arg version throws NoSuchElementException.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is logger.fine(() -> "State: " + order.toDetailedString()) better than logger.fine("State: " + order.toDetailedString()) when FINE logging is off?',
      options: ['The lambda version logs at a higher level', 'Lambdas are always faster than strings', 'It is not better; both build the string', 'The Supplier is never called when FINE is disabled, so the expensive string is never built'], answer: 3,
      explanation: 'Logger.fine(Supplier<String>) checks the level first and calls get() only if it will log. The String version builds the message before fine() is even called.',
      whyWrong: ['The level is the same: FINE.', 'Speed comes from skipping work, not from lambdas themselves.', 'Only the String version builds the message eagerly.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A teammate wrote: User u = repo.findByEmail(email).orElse(repo.save(new User(email))); What is the bug?',
      options: ['save() runs even when the user already exists, creating duplicates; use orElseGet', 'orElse cannot take a method call', 'findByEmail cannot return Optional', 'There is no bug'], answer: 0,
      explanation: 'orElse\'s argument is evaluated eagerly, so a new user is saved every time. orElseGet(() -> repo.save(new User(email))) saves only when no user is found.',
      whyWrong: ['', 'It compiles; that is exactly why the bug is easy to miss.', 'Spring Data supports Optional<User> findByEmail(String email).', 'A save happens on every call.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does CompletableFuture.supplyAsync take a Supplier<T>?',
      options: ['Because the task must not return anything', 'Because the task needs a boolean result', 'It describes work that takes no input and produces a result later, on another thread', 'Because Supplier is Serializable'], answer: 2,
      explanation: 'supplyAsync runs the supplier\'s get() asynchronously (on the common pool or a given executor) and completes the future with the returned value. runAsync takes a Runnable for tasks with no result.',
      whyWrong: ['That is runAsync(Runnable).', 'The result can be any type T.', '', 'Supplier is not Serializable; that is not the reason.'],
    },
  ],
  keyDefinitions: [
    { term: 'Supplier<T>', meaning: 'Functional interface: T get(). No input, produces a value on demand.' },
    { term: 'Lazy evaluation', meaning: 'Delaying work until the result is actually needed.' },
    { term: 'Eager evaluation', meaning: 'Computing a value immediately, whether or not it is used (e.g. orElse\'s argument).' },
    { term: 'Factory', meaning: 'Something that creates new objects; ArrayList::new as a Supplier is a factory.' },
    { term: 'Memoization', meaning: 'Computing once and caching the result for later calls.' },
    { term: 'BooleanSupplier / IntSupplier', meaning: 'Primitive versions: getAsBoolean(), getAsInt(); also LongSupplier, DoubleSupplier.' },
  ],
  importantNotes: [
    'Supplier runs its body on EVERY get(); it does not cache.',
    'orElse(x) always evaluates x; orElseGet(supplier) only calls it when empty.',
    'orElseThrow(Supplier) is Java 8; orElseThrow() with no arguments is Java 10.',
    'Stream.generate(supplier) is infinite; always limit it.',
    'Simple memoizing wrappers are not thread-safe.',
  ],
  quickRevision: [
    'Supplier<T>: nothing in, T out → get().',
    'Uses: lazy defaults, factories (Type::new), exceptions on demand, Stream.generate, ThreadLocal.withInitial, supplyAsync.',
    'orElse = eager, orElseGet = lazy, orElseThrow(() -> new X()) = lazy exception.',
    'Primitives: BooleanSupplier, IntSupplier, LongSupplier, DoubleSupplier.',
    'Compute once? Memoize (Guava Suppliers.memoize for thread safety).',
  ],
}
