import type { Lesson } from '../types'

export const stringVsStringBuilderVsStringBuffer: Lesson = {
  slug: 'm3-string-vs-stringbuilder-vs-stringbuffer',
  javaVersion: '17+',
  readMinutes: 22,
  kidExplanation:
    'Imagine writing a story. With a String, you write on a card, and every time you want to add a word you must copy the whole story onto a fresh card with the new word at the end. With a StringBuilder, you write in a notebook with a pencil: you just keep adding words on the same page, and when the page is full you move to a bigger notebook. A StringBuffer is the same notebook, but with a lock, so only one child can write in it at a time.',
  simplerExplanation:
    'String = cannot change. StringBuilder = can change, fast. StringBuffer = can change, safe for many threads at once, a bit slower. Second example: a whiteboard (StringBuilder) lets you keep adding and erasing. A whiteboard in a classroom where only the student holding the marker may write (StringBuffer) is safe when many students want to write, but everyone has to wait for the marker. A printed poster (String) cannot be changed at all.',
  definition:
    'String is an immutable sequence of characters. StringBuilder (Java 5+) and StringBuffer (Java 1.0) are mutable sequences of characters: methods like append, insert, delete, replace and reverse change the same object in place and return it. Both extend AbstractStringBuilder and keep characters in an internal resizable array. The difference: StringBuffer\'s public methods are synchronized (thread-safe, slower), while StringBuilder\'s are not (faster, meant for use by a single thread).',
  why: [
    'Building text step by step (CSV rows, SQL, HTML, report lines) with String creates a new object and copies all previous characters on every step. In a loop this becomes O(n²) work.',
    'StringBuilder changes one internal buffer in place, so appending is amortised O(1) per character.',
    'StringBuffer exists for the rare case where several threads must append to the same buffer. It came first (Java 1.0); StringBuilder was added in Java 5 as the unsynchronised, faster alternative.',
    'Choosing correctly is a standard interview question and a common code-review comment.',
  ],
  realWorld: {
    title: 'Packing a suitcase',
    text: 'Using String is like buying a new suitcase every time you add one shirt and moving everything into it. StringBuilder is one suitcase you keep filling; when it gets full you move to a bigger one, but only occasionally. StringBuffer is the same suitcase with a padlock: only one person can open it at a time, which matters only if many people are packing it together.',
  },
  internal: [
    'Both builders store characters in a byte[] value plus a count of used characters (length). Like String, they use Latin-1 (1 byte per char) when possible and switch to UTF-16 when a non-Latin-1 character is added.',
    'capacity() = size of the internal array; length() = characters actually used. new StringBuilder() starts with capacity 16; new StringBuilder("abc") starts with 16 + 3 = 19; new StringBuilder(100) starts with 100.',
    'When an append does not fit, the buffer grows to (oldCapacity * 2) + 2. If even that is too small, it grows to exactly the needed length. The old array is copied into the new one. So 16 → 34 → 70 → 142...',
    'append, insert, delete, replace and reverse modify the buffer and return this, which is why calls can be chained: sb.append("a").append(1).append(\'x\').',
    'StringBuffer marks its public methods synchronized, so each call takes the object\'s monitor lock. That costs time even when only one thread uses it (modern JVMs make uncontended locks cheap, but they are still not free).',
    'Being synchronized per method does not make sequences of calls atomic: two threads doing if (buf.length() < 10) buf.append(x) can still interleave.',
    'toString() on a builder copies the characters into a new immutable String. Later changes to the builder do not affect that String.',
    'StringBuilder and StringBuffer do NOT override equals() or hashCode(); they use Object\'s identity versions. Since Java 11 both implement Comparable, so compareTo() compares content.',
    'For a single expression like "Hi " + name + "!", javac (Java 9+) emits invokedynamic to StringConcatFactory, which sizes the result once. Manual StringBuilder there gives no benefit. In a loop, though, each iteration is a separate expression and creates a new String.',
  ],
  syntax: {
    code: `StringBuilder sb = new StringBuilder();      // capacity 16
StringBuilder sb2 = new StringBuilder(256);  // pre-sized
StringBuilder sb3 = new StringBuilder("Hi"); // capacity 16 + 2

sb.append("text").append(42).append('!');   // chainable
sb.insert(0, "Start: ");
sb.replace(0, 5, "Begin");
sb.delete(0, 6);
sb.deleteCharAt(sb.length() - 1);
sb.reverse();
sb.setLength(0);                             // clear and reuse
String result = sb.toString();               // immutable snapshot

StringBuffer buf = new StringBuffer();       // same API, synchronized`,
    note: 'Same API for both builders. Pick StringBuilder unless the same instance is truly shared between threads.',
  },
  example: {
    title: 'StringBuilder in action: capacity, in-place changes, and a CSV row',
    code: `public class BuilderDemo {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        System.out.println(sb.length() + " / " + sb.capacity());
        sb.append("Hello");
        sb.append(' ').append("World").append(2025);
        System.out.println(sb + " -> " + sb.length() + " / " + sb.capacity());

        sb.insert(0, ">> ");
        System.out.println(sb + " -> " + sb.length() + " / " + sb.capacity());
        sb.reverse();
        System.out.println(sb);
        sb.reverse().setLength(8);
        System.out.println(sb);

        StringBuffer safe = new StringBuffer("Safe");
        safe.append("-Buffer");
        System.out.println(safe);

        System.out.println(buildCsv(new String[]{"id", "name", "salary"}));
    }

    static String buildCsv(String[] cols) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < cols.length; i++) {
            if (i > 0) out.append(',');
            out.append(cols[i]);
        }
        return out.toString();
    }
}`,
    output: `0 / 16
Hello World2025 -> 15 / 16
>> Hello World2025 -> 18 / 34
5202dlroW olleH >>
>> Hello
Safe-Buffer
id,name,salary`,
    lineByLine: [
      { lines: '3-4', text: 'An empty builder: length 0, but an internal array with room for 16 characters.' },
      { lines: '5', text: 'append adds to the same object. No new String is created for "Hello" being added.' },
      { lines: '6', text: 'Chaining: each append returns the same builder, so we can add a char, a String and an int in one statement.' },
      { lines: '7', text: '15 characters used, still fits in capacity 16, so no resizing has happened yet.' },
      { lines: '9-10', text: 'insert at index 0 needs 18 characters, more than 16. The buffer grows to 16 * 2 + 2 = 34 and the content is copied once.' },
      { lines: '11-12', text: 'reverse() flips the characters in place. (String has no reverse method; this is the usual way to reverse text.)' },
      { lines: '13-14', text: 'reverse() again restores the order and returns the builder, then setLength(8) cuts it to the first 8 characters: ">> Hello".' },
      { lines: '16-18', text: 'StringBuffer has the same methods. The difference is invisible here: each of its methods is synchronized.' },
      { lines: '23-30', text: 'The typical real-world pattern: a local StringBuilder inside a method, appending in a loop, and returning toString() at the end. Local variables are confined to one thread, so StringBuilder is safe here.' },
      { lines: '26', text: 'A separator is added before every element except the first.' },
    ],
  },
  execution: [
    'Line 3: one StringBuilder object on the heap with a 16-slot array and length 0.',
    'Lines 5-6: characters are copied into the same array; length becomes 15. No intermediate String objects are created for the pieces.',
    'Line 7: printing sb calls sb.toString() implicitly through concatenation.',
    'Line 9: the insert needs 18 slots. A new 34-slot array is allocated, the old content copied, then shifted to make space for ">> ".',
    'Lines 11-14: reverse and setLength work on the same object; no new builder is created.',
    'Lines 16-18: StringBuffer behaves the same, acquiring and releasing its lock on each method call.',
    'Line 20: buildCsv appends 3 values and 2 commas to one builder and returns a single String "id,name,salary".',
  ],
  diagram: {
    title: 'String concatenation in a loop vs StringBuilder',
    ascii: `  String s = "";  for (x : [A,B,C,D]) s += x;

  HEAP after the loop
  ┌────┐ ┌─────┐ ┌──────┐ ┌───────┐ ┌────────┐
  │ "" │ │ "A" │ │ "AB" │ │ "ABC" │ │ "ABCD" │ ◀── s
  └────┘ └─────┘ └──────┘ └───────┘ └────────┘
   garbage garbage garbage  garbage   result
   (each step copies ALL previous characters → O(n²))

  StringBuilder sb = new StringBuilder();  ... sb.append(x);

  HEAP
  ┌──────────────────────────────────────────┐
  │ StringBuilder  length=4  capacity=16      │ ◀── sb
  │ [A][B][C][D][ ][ ][ ][ ][ ][ ][ ][ ]...   │
  └──────────────────────────────────────────┘
   one object, filled in place; when full → new array (old*2+2), copy once

  ┌─────────────┬───────────┬──────────────────┬──────────────────┐
  │             │  String   │  StringBuilder   │  StringBuffer    │
  ├─────────────┼───────────┼──────────────────┼──────────────────┤
  │ Mutable     │  No       │  Yes             │  Yes             │
  │ Thread-safe │  Yes*     │  No              │  Yes (sync)      │
  │ Speed       │  slow in  │  fastest         │  slower (locks)  │
  │             │  loops    │                  │                  │
  │ Since       │  1.0      │  1.5             │  1.0             │
  │ equals()    │  content  │  identity        │  identity        │
  └─────────────┴───────────┴──────────────────┴──────────────────┘
   * thread-safe because immutable`,
  },
  mistakes: [
    { mistake: 'Using s += x inside a loop that runs many times.', fix: 'Create one StringBuilder before the loop, append inside it, call toString() once after.' },
    { mistake: 'Choosing StringBuffer "to be safe" for a local variable.', fix: 'A local variable is never shared between threads. StringBuilder is correct and faster.' },
    { mistake: 'Comparing builders with equals(): sb1.equals(sb2).', fix: 'Builders do not override equals. Use sb1.toString().equals(sb2.toString()), or sb1.compareTo(sb2) == 0 (Java 11+), or String.contentEquals(sb).' },
    { mistake: 'Replacing every single-line "a" + b + "c" with a manual StringBuilder.', fix: 'Not needed. Since Java 9 the compiler generates efficient code for a single concatenation expression. Use StringBuilder for loops and multi-step building.' },
    { mistake: 'Assuming StringBuffer makes multi-step logic thread-safe.', fix: 'Only individual method calls are synchronized. A check-then-append sequence still needs external synchronisation.' },
    { mistake: 'Using StringBuilder as a HashMap key or in a HashSet.', fix: 'It is mutable and uses identity hashCode. Convert to String first.' },
  ],
  realTimeUsage: [
    'Building dynamic JPQL/SQL fragments or search filters in a Spring Data repository implementation or JdbcTemplate DAO (with bind parameters for values, never concatenated user input).',
    'CSV and report export endpoints in Spring Boot that loop over thousands of rows and append each line to a StringBuilder (or write directly to a Writer for very large files).',
    'Spring\'s own utilities, such as StringUtils and UriComponentsBuilder, use StringBuilder internally to assemble strings and URLs.',
    'toString() implementations (hand-written or generated by Lombok/IDEs) and logging helpers that format complex objects.',
    'Legacy code and APIs from Java 1.4 times still use StringBuffer, e.g. java.util.regex.Matcher.appendReplacement(StringBuffer, ...) (Java 9 added a StringBuilder overload).',
    'For joining collections, enterprise code often uses String.join, StringJoiner or Collectors.joining(","), which use a builder internally.',
  ],
  interview: [
    {
      q: 'What are the differences between String, StringBuilder and StringBuffer?',
      a: 'String is immutable, so every modification creates a new object; it is inherently thread-safe. StringBuilder and StringBuffer are mutable and change their internal buffer in place. StringBuffer\'s methods are synchronized, so it is thread-safe but slower; StringBuilder is not synchronized and is the fastest. Neither builder overrides equals/hashCode. Use String for values that do not change, StringBuilder for building text in a single thread (almost always), and StringBuffer only when one instance is genuinely shared between threads.',
      followUps: ['Why was StringBuilder added if StringBuffer already existed?', 'Is StringBuilder ever used implicitly by the compiler?'],
    },
    {
      q: 'Why is concatenation with + inside a loop slow?',
      a: 'Each s += x creates a new String and copies all existing characters plus the new ones. For n iterations the total copying is roughly 1 + 2 + ... + n characters, i.e. O(n²), and it creates n temporary objects for the garbage collector. A StringBuilder appends into one growing buffer (amortised O(1) per append), so the whole loop is O(n). A single expression like "a" + b + "c" is fine because the compiler generates efficient code for it.',
      followUps: ['Does the JIT optimise += in loops away?', 'How would you join a List<String> with commas?'],
    },
    {
      q: 'What is the capacity of a StringBuilder and how does it grow?',
      a: 'Capacity is the size of the internal array; length is the number of characters used. The default capacity is 16; with a String argument it is 16 + the String\'s length; you can also pass an int. When an append needs more room, the new capacity is (old * 2) + 2, or the exact required size if that is still too small, and the content is copied into the new array. If you know the approximate final size, pre-size the builder to avoid repeated copying; trimToSize() can shrink it afterwards.',
      followUps: ['What is the capacity after appending 17 characters to a new StringBuilder()?', 'What does ensureCapacity do?'],
    },
    {
      q: 'Is StringBuffer always thread-safe?',
      a: 'Each single method call is atomic because it is synchronized. But a sequence of calls is not atomic: two threads can both check length() and then both append. For compound operations you still need external locking. In practice shared mutable text buffers are rare; usually each thread builds its own String with a StringBuilder.',
      followUps: ['What does "thread confinement" mean?', 'Why is String thread-safe without any synchronisation?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which mutable class has synchronized methods and is thread-safe?',
      options: ['StringBuilder', 'StringBuffer', 'String', 'StringJoiner'], answer: 1,
      explanation: 'StringBuffer\'s public methods are synchronized.',
      whyWrong: ['StringBuilder is not synchronized.', '', 'String is thread-safe but immutable, not mutable.', 'StringJoiner is not synchronized.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the initial capacity of new StringBuilder()?',
      options: ['10', '0', '8', '16'], answer: 3,
      explanation: 'The no-arg constructor creates an internal array with room for 16 characters.',
      whyWrong: ['10 is the default capacity of ArrayList, not StringBuilder.', 'length() is 0, but capacity is 16.', 'There is no such default.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Inside one method you build a String from 10,000 values in a loop. What should you use?',
      options: ['StringBuilder', 'String with +=', 'StringBuffer', 'String.concat in the loop'], answer: 0,
      explanation: 'A local builder is used by one thread only, so the unsynchronised, fastest option is right.',
      whyWrong: ['', 'Creates 10,000 temporary Strings and O(n²) copying.', 'Works, but pays for locking it does not need.', 'Same problem as += : a new String every iteration.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `StringBuilder r = new StringBuilder("Java");
r.append("21").reverse();
System.out.println(r);`,
      options: ['Java21', 'avaJ12', '12avaJ', '21Java'], answer: 2,
      explanation: 'append makes "Java21" and reverse flips the same object in place to "12avaJ".',
      whyWrong: ['reverse() changes the builder itself, even though its return value is not stored.', 'The whole content is reversed, not each part separately.', '', 'Characters are reversed individually, not swapped as chunks.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `StringBuilder a = new StringBuilder("x");
StringBuilder b = new StringBuilder("x");
System.out.println(a.equals(b));`,
      options: ['true', 'false', 'Compilation error', 'ClassCastException'], answer: 1,
      explanation: 'StringBuilder does not override equals(), so Object.equals compares references. a and b are different objects.',
      whyWrong: ['That would be true for Strings, not for builders.', '', 'equals(Object) exists on every object.', 'No cast happens.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is new StringBuilder("abc").capacity()?',
      options: ['19', '3', '16', '32'], answer: 0,
      explanation: 'Capacity = 16 + initial String length = 16 + 3 = 19.',
      whyWrong: ['', '3 is the length.', 'Extra room for the initial content is added to 16.', 'No doubling happens at construction.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `StringBuilder g = new StringBuilder();
g.append("12345678901234567");   // 17 characters
System.out.println(g.capacity());`,
      options: ['17', '32', '34', '33'], answer: 2,
      explanation: '17 characters do not fit in 16, so capacity grows to 16 * 2 + 2 = 34 (enough for 17).',
      whyWrong: ['It grows by the doubling rule, not to the exact length, because 34 is already enough.', 'The formula is old*2 + 2, not old*2.', '', 'There is no +1 in the formula.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `StringBuilder p = new StringBuilder("ab");
StringBuilder q = p.append("c");
System.out.println((p == q) + " " + p);`,
      options: ['false abc', 'true ab', 'false ab', 'true abc'], answer: 3,
      explanation: 'append modifies p in place and returns this, so q is the very same object, and p now contains "abc".',
      whyWrong: ['append returns the same builder, not a copy.', 'p was modified in place.', 'Both parts are wrong: same object, modified content.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring @Service method builds a CSV line in a local variable. Spring beans are singletons used by many threads. Which is right?',
      options: ['StringBuffer, because the bean is used by many threads', 'StringBuilder, because a local variable is confined to the thread executing the method', 'String +=, because the JIT removes all copies', 'StringBuilder wrapped in synchronized(this)'], answer: 1,
      explanation: 'Each call gets its own local variables on its own thread stack, so the builder is never shared. Thread safety matters only for shared state such as fields of the singleton.',
      whyWrong: ['The bean is shared, but the local builder is not.', '', 'Do not rely on that for loops; repeated += is still costly.', 'Locking the whole bean would needlessly serialise all requests.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Is String msg = "Hello " + name + ", id " + id; slow in modern Java?',
      options: ['Yes, always rewrite it with StringBuilder', 'Yes, it uses StringBuffer internally', 'No: a single expression is compiled efficiently (invokedynamic + StringConcatFactory since Java 9); the problem is repeated += in loops', 'It does not compile when id is an int'], answer: 2,
      explanation: 'javac turns one concatenation expression into a single optimised call. Manual StringBuilder adds noise there without benefit.',
      whyWrong: ['Unnecessary for a single expression.', 'javac stopped using StringBuffer for + in Java 5 (Java 5-8 used StringBuilder, Java 9+ uses invokedynamic).', '', 'String + int is legal.'],
    },
  ],
  keyDefinitions: [
    { term: 'StringBuilder', meaning: 'Mutable, unsynchronised character sequence (Java 5+). Default choice for building text.' },
    { term: 'StringBuffer', meaning: 'Mutable character sequence with synchronized methods (Java 1.0).' },
    { term: 'Capacity', meaning: 'Size of a builder\'s internal array; grows to old*2 + 2 when full.' },
    { term: 'Method chaining', meaning: 'append/insert/... return this, so calls can be written one after another.' },
    { term: 'StringConcatFactory', meaning: 'Java 9+ bootstrap used by invokedynamic to implement + concatenation efficiently.' },
  ],
  importantNotes: [
    'String: immutable. StringBuilder: mutable, not synchronized. StringBuffer: mutable, synchronized.',
    'Default capacity 16; with a String: 16 + length; growth: old*2 + 2 (or exact need if larger).',
    'Builders do not override equals()/hashCode(); compare via toString() or compareTo() (Java 11+).',
    'Use StringBuilder in loops; single-line + is fine.',
    'Local variables are thread-confined, so StringBuilder is safe inside methods of Spring singletons.',
    'String has no reverse(); use new StringBuilder(s).reverse().toString().',
  ],
  quickRevision: [
    'Need to change text many times → StringBuilder.',
    'Shared across threads (rare) → StringBuffer (still not atomic for multi-step logic).',
    'Value that does not change / map key → String.',
    '16 → 34 → 70 → 142 capacity growth.',
    'sb.append() returns the same sb (p == p.append("x") is true).',
  ],
}
