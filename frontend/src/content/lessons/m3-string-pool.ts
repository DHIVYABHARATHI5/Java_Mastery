import type { Lesson } from '../types'

export const stringPool: Lesson = {
  slug: 'm3-string-pool',
  javaVersion: '17+',
  readMinutes: 20,
  kidExplanation:
    'Imagine a classroom with one big box of name cards. When the teacher needs a card that says "Ravi", she first looks in the box. If a "Ravi" card is already there, she uses that same card instead of writing a new one. If it is not there, she writes it once and puts it in the box for next time. The String pool is that box. Java keeps one copy of each literal word and lets everyone share it.',
  simplerExplanation:
    'The String pool is a "reuse shelf" for text. When your code writes "hello" ten times, Java keeps only one "hello" on the shelf and hands out that same one each time. Second example: a library keeps one copy of a popular dictionary on the reference desk, and every student reads that same copy instead of each getting a new one. That works because nobody is allowed to write in it, and Strings can never be changed either.',
  definition:
    'The String pool (also called the String constant pool or intern pool) is a JVM-managed table of unique String instances. Every string literal and every compile-time constant String expression refers to an instance from this pool, so equal literals share one object. Strings created at runtime (new String(...), concatenation with non-constant values, reading input) are not pooled unless you call intern(). Since Java 7 the pooled String objects live in the normal heap, not in PermGen.',
  why: [
    'Memory saving: real applications repeat the same text thousands of times ("SUCCESS", "id", "application/json"). Pooling stores one copy.',
    'Speed: reusing an existing object avoids allocating and later garbage-collecting duplicates.',
    'It is only safe because Strings are immutable. If one user could change a shared "hello", every other user of it would see the change.',
    'Interview favourite: questions like "how many objects does new String("a") create?" or "what does s1 == s2 print?" all test your understanding of the pool.',
  ],
  realWorld: {
    title: 'A company stamp',
    text: 'An office does not carve a new "APPROVED" stamp every time a document needs approval. There is one stamp in a drawer and everyone uses it. Carving a personal copy (new String("APPROVED")) is possible but wasteful. And because the stamp can never be altered, sharing it is completely safe.',
  },
  internal: [
    'HotSpot implements the pool as a native hash table called the StringTable. The table holds references; the String objects themselves are ordinary heap objects.',
    'Java 6 and earlier: pooled Strings lived in PermGen, a small fixed-size area. Programs that interned many Strings hit "OutOfMemoryError: PermGen space". Java 7 moved pooled Strings to the main heap, and Java 8 removed PermGen entirely (replaced by Metaspace for class metadata).',
    'Because pooled Strings are on the heap, unreferenced ones can be garbage collected like any other object.',
    'Literals are resolved lazily: the first time an ldc instruction for "hello" runs, the JVM looks it up in the StringTable, adds it if missing, and from then on that literal always yields the same instance. The JLS guarantees that identical literals, even in different classes, refer to the same String.',
    'Compile-time constant expressions are folded by javac. "hel" + "lo" and FINAL_CONST + "lo" (where FINAL_CONST is a final variable initialised with a constant) become the single literal "hello" in the class file, so they are pooled.',
    'Any concatenation involving a non-constant value happens at runtime and, per the JLS, produces a newly created String. It is never the pooled object.',
    'new String("hello") involves the pooled literal "hello" (created on first use if absent) plus one new String object outside the pool. In current JDKs the new object shares the internal byte[] of the original rather than copying it, but it is still a distinct String object.',
    's.intern() returns the pooled String equal to s. If none exists, the String is added to the pool. In HotSpot since Java 7, intern() stores a reference to the existing heap object instead of copying it; this is an implementation detail, so only rely on the spec guarantee: s.intern() == t.intern() is true whenever s.equals(t).',
    'The table size can be tuned with -XX:StringTableSize and inspected with -XX:+PrintStringTableStatistics. Do not confuse the pool with G1/ZGC String Deduplication (-XX:+UseStringDeduplication), which only shares the internal byte arrays of equal Strings and never makes == true.',
  ],
  syntax: {
    code: `String a = "text";              // pooled literal
String b = new String("text");  // new object outside the pool
String c = b.intern();          // the pooled "text" (same as a)

String d = "te" + "xt";         // compile-time constant → pooled

final String PREFIX = "te";
String e = PREFIX + "xt";       // still a constant → pooled

String part = "te";
String f = part + "xt";         // runtime concatenation → new object`,
    note: 'Only literals and compile-time constant expressions are pooled automatically. Everything computed at runtime is a new object unless you intern() it.',
  },
  example: {
    title: 'Which references point to the pooled "hello"?',
    code: `public class StringPoolDemo {
    public static void main(String[] args) {
        String s1 = "hello";
        String s2 = "hello";
        String s3 = new String("hello");
        String s4 = s3.intern();

        System.out.println(s1 == s2);
        System.out.println(s1 == s3);
        System.out.println(s1 == s4);

        String s5 = "hel" + "lo";
        System.out.println(s1 == s5);

        String part = "hel";
        String s6 = part + "lo";
        System.out.println(s1 == s6);
        System.out.println(s1 == s6.intern());

        final String fixed = "hel";
        String s7 = fixed + "lo";
        System.out.println(s1 == s7);
        System.out.println(s1.equals(s6));
    }
}`,
    output: `true
false
true
true
false
true
true
true`,
    lineByLine: [
      { lines: '3', text: 'First use of the literal "hello": the JVM puts it in the pool (if not already there) and s1 refers to it.' },
      { lines: '4', text: 'Same literal → same pooled object. No new String is created.' },
      { lines: '5', text: 'new always creates a fresh object outside the pool, so s3 is a different reference.' },
      { lines: '6', text: 'intern() looks up "hello" in the pool and returns the pooled instance, the one s1 holds.' },
      { lines: '8-10', text: 'true (same pooled object), false (s3 is a separate object), true (s4 is the pooled object).' },
      { lines: '12-13', text: '"hel" + "lo" uses only literals, so javac folds it into the literal "hello" at compile time. s5 is the pooled object: true.' },
      { lines: '15-17', text: 'part is a normal (non-final) variable, so part + "lo" is computed at runtime and creates a new String: false.' },
      { lines: '18', text: 's6.intern() returns the pooled "hello": true.' },
      { lines: '20-22', text: 'fixed is final and initialised with a literal, which makes it a constant variable. fixed + "lo" is therefore a constant expression, folded at compile time: true.' },
      { lines: '23', text: 'equals() ignores where objects live and compares text: always true here. This is what real code should use.' },
    ],
  },
  execution: [
    'javac compiles the class. It folds "hel" + "lo" and fixed + "lo" into the constant "hello", so the class file holds the literal "hello" and "hel" but no code to build s5 or s7.',
    'At runtime, line 3 resolves "hello" through the StringTable; s1 and s2 get the same reference.',
    'Line 5 allocates one new String on the heap (outside the pool) with the content "hello".',
    'Line 6: intern() finds "hello" already in the table and returns s1\'s object.',
    'Line 16 runs the concatenation code at runtime and gets a new String object, so s1 == s6 is false.',
    'Line 18 interns s6: the pool already contains "hello", so the pooled reference is returned and s6 itself is left for the garbage collector once unused.',
    'Lines 21-22 just use the pooled constant, so == is true. Line 23 compares content: true.',
  ],
  diagram: {
    title: 'Heap with the String pool (Java 7+)',
    ascii: `  STACK (main)                          HEAP
 ┌─────────────┐   ┌─────────────────────────────────────────────┐
 │ s1 ─────────┼─┐ │  STRING POOL (StringTable → references)      │
 │ s2 ─────────┼─┤ │   ┌───────────────┐   ┌──────────────┐       │
 │ s4 ─────────┼─┼─┼──▶│ "hello" @A    │   │ "hel"  @B    │◀──┐   │
 │ s5 ─────────┼─┤ │   └───────────────┘   └──────────────┘   │   │
 │ s7 ─────────┼─┘ │          ▲                                │   │
 │             │   │          └─── all literals / constants    │   │
 │ part ───────┼───┼───────────────────────────────────────────┘   │
 │ s3 ─────────┼───┼──▶ "hello" @C   (new String → outside pool)   │
 │ s6 ─────────┼───┼──▶ "hello" @D   (runtime concat → new object) │
 └─────────────┘   └─────────────────────────────────────────────┘
  Compile time: "hel" + "lo"  → "hello" (folded)   → pool
  Runtime:      part + "lo"   → new String          → NOT pool
  s3.intern() / s6.intern()   → returns @A`,
  },
  mistakes: [
    { mistake: 'Believing the pool is still in PermGen (or "in the method area") in modern Java.', fix: 'Since Java 7 pooled String objects are on the heap. PermGen does not exist at all since Java 8.' },
    { mistake: 'Assuming every concatenation result is pooled.', fix: 'Only compile-time constant expressions are folded and pooled. Concatenation with a non-final variable or a method call result creates a new String at runtime.' },
    { mistake: 'Using == because "it worked in my test with literals".', fix: 'It worked only because both sides were pooled literals. Data from users, files, JSON or the DB is not pooled. Use equals().' },
    { mistake: 'Calling intern() on every String "to save memory".', fix: 'intern() costs a hash-table lookup and keeps strings reachable through the table. Use it only for a limited set of highly repeated values, and measure first. Usually a Map or plain equals() is the better tool.' },
    { mistake: 'Thinking a final variable always makes concatenation a constant.', fix: 'Only if it is initialised with a compile-time constant. final String x = getName(); is not a constant, so x + "!" is computed at runtime.' },
  ],
  realTimeUsage: [
    'Spring and Jackson reuse the same literal Strings for header names, JSON field names and media types (MediaType.APPLICATION_JSON_VALUE is a public static final String constant), which the pool stores once.',
    'Constants classes in enterprise code (public static final String ROLE_ADMIN = "ROLE_ADMIN") are compile-time constants: they are pooled and even inlined into the classes that use them, which is why changing such a constant requires recompiling dependent modules.',
    'Jackson can intern JSON field names while parsing (JsonFactory.Feature.INTERN_FIELD_NAMES, enabled by default in Jackson 2.x) so that repeated keys across millions of documents share one String.',
    'For large heaps with many duplicate Strings (e.g. cached DB rows), teams enable -XX:+UseStringDeduplication with G1 instead of interning manually, because it needs no code change.',
    'Heap dump analysis (Eclipse MAT, VisualVM) has a "duplicate strings" report that is used in production tuning to find memory wasted by non-pooled copies.',
  ],
  interview: [
    {
      q: 'How many objects are created by String s = new String("hello");?',
      a: 'Up to two String objects. If "hello" is not yet in the pool, the literal creates one pooled String when that line first runs. Then new creates a second String object outside the pool, and s refers to that one. If "hello" is already pooled (because the literal was used before), only one new object is created. In current JDKs the new String shares the internal byte[] with the literal, so there is no second character array, but there are still two distinct String objects.',
      followUps: ['How many objects for String s = "a" + "b" + "c"?', 'How many for String s = x + "b" where x is a variable?'],
    },
    {
      q: 'Where is the String pool stored, and why was it moved?',
      a: 'In Java 6 and earlier the pooled Strings were in PermGen, a fixed-size non-heap area, so interning many Strings caused OutOfMemoryError: PermGen space and the pool could not grow with the application. Java 7 moved the pooled Strings to the main heap, where they are garbage collected normally and can use all available heap. Java 8 then removed PermGen and introduced Metaspace for class metadata.',
      followUps: ['Can pooled Strings be garbage collected?', 'What is Metaspace?'],
    },
    {
      q: 'What does intern() do? When would you use it?',
      a: 'intern() returns the canonical pooled String with the same content, adding this String to the pool if no equal String is there. After interning, equal Strings are the same object, so they can be compared with == and duplicates take no extra memory. It is useful only for a bounded set of values that repeat a lot (for example country codes or status values parsed from a huge file). For general code, prefer equals(); interning unbounded user input can bloat the StringTable.',
      followUps: ['Is the result of intern() guaranteed to be == to the literal with the same text?', 'What is the difference between intern() and String Deduplication?'],
    },
    {
      q: 'Explain compile-time constant folding with Strings.',
      a: 'If every operand of a + expression is a compile-time constant (a literal, or a final variable of primitive/String type initialised with a constant expression), javac evaluates the concatenation itself and stores the result as a single literal. So "a" + "b" and A + "b" (with final String A = "a") both become "ab" and are pooled. If any operand is not constant, such as a normal variable or a method call, the concatenation runs at runtime and produces a new, non-pooled String.',
      followUps: ['Is "a" + 1 a compile-time constant?', 'Why does a static final String constant get inlined into other classes?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Since Java 7, where do the pooled String objects live?',
      options: ['PermGen', 'Thread stack', 'Heap', 'CPU registers'], answer: 2,
      explanation: 'Java 7 moved interned Strings from PermGen to the main heap. PermGen was removed completely in Java 8.',
      whyWrong: ['That was Java 6 and earlier.', 'Stacks hold local variables and references, not pooled objects.', '', 'Registers are a CPU concept, not a place for Java objects.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `String s1 = "java";
String s2 = "java";
System.out.println(s1 == s2);`,
      options: ['true', 'false', 'Compilation error', 'It depends on the operating system'], answer: 0,
      explanation: 'Identical string literals always refer to the same pooled instance. The JLS guarantees this.',
      whyWrong: ['', 'Both literals resolve to one pooled object, so the references are equal.', 'Comparing references with == is legal.', 'The behaviour is defined by the Java Language Specification, not the OS.'],
    },
    {
      difficulty: 'BASIC', question: 'What does s.intern() return?',
      options: ['A new copy of s outside the pool', 'The number of characters in s', 's in upper case', 'The pooled String with the same content as s (adding s to the pool if needed)'], answer: 3,
      explanation: 'intern() gives you the canonical pooled instance for that text.',
      whyWrong: ['It returns the pooled instance, not a new copy.', 'That is length().', 'That is toUpperCase().', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'If "abc" has not been used anywhere before, how many String objects does this line create?',
      code: `String s = new String("abc");`,
      options: ['1', '2', '3', '0'], answer: 1,
      explanation: 'One pooled String for the literal "abc", plus one new String object outside the pool that s refers to.',
      whyWrong: ['That would be true only if "abc" was already in the pool.', '', 'There is no third String object.', 'new always creates at least one object.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `final String x = "x";
String xy = x + "y";
System.out.println(xy == "xy");`,
      options: ['false', 'Compilation error', 'true', 'It depends on the JVM'], answer: 2,
      explanation: 'x is a final variable initialised with a literal, so it is a constant variable. x + "y" is a compile-time constant expression, folded to "xy" and pooled.',
      whyWrong: ['That would be the result without final.', 'Everything here is valid Java.', '', 'Constant folding is required by the JLS, so it is the same on every JVM.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String x = "x";
String xy = x + "y";
System.out.println(xy == "xy");`,
      options: ['true', 'false', 'Compilation error', 'NullPointerException'], answer: 1,
      explanation: 'x is not final, so x + "y" is evaluated at runtime and the JLS says runtime concatenation creates a new String. It is a different object from the pooled "xy".',
      whyWrong: ['Only constant expressions are pooled automatically.', '', 'The code is valid.', 'Nothing is null here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String j = new String("ja") + new String("va");
String j3 = j.intern();
System.out.println(j3 == "java");`,
      options: ['false', 'Compilation error', 'It depends on the JVM', 'true'], answer: 3,
      explanation: 'intern() always returns the pooled instance for "java", and the literal "java" also refers to the pooled instance. So j3 == "java" is guaranteed true. (Whether j itself == "java" is NOT guaranteed: it depends on whether "java" was already in the pool, so never rely on that.)',
      whyWrong: ['j3 is the interned result, not the runtime-built j.', 'The code is valid.', 'For j3 the result is guaranteed by the intern() contract. It is j itself whose identity is implementation-dependent.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `String s = "a1";
System.out.println(("a" + 1) == s);`,
      options: ['false', 'true', 'Compilation error: cannot add int to String', 'ClassCastException'], answer: 1,
      explanation: '"a" + 1 has only constant operands (a String literal and an int literal), so it is a compile-time constant folded to "a1", the same pooled object as s.',
      whyWrong: ['It would be false if the 1 came from a non-final variable.', '', 'String + int is legal concatenation.', 'No casting happens.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why was the String pool moved out of PermGen in Java 7?',
      options: ['PermGen was small and fixed in size, so interning many Strings caused OutOfMemoryError; on the heap the pool can grow and be garbage collected normally', 'To make == work for all Strings', 'Because Strings became mutable in Java 7', 'To store Strings on the thread stack for speed'], answer: 0,
      explanation: 'PermGen had a fixed maximum and was collected rarely. Moving pooled Strings to the heap fixed "PermGen space" errors.',
      whyWrong: ['', '== still only works for identical references.', 'Strings have always been immutable.', 'Objects are never stored on the stack in this way.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How many String objects are created at runtime by this statement?',
      code: `String s = "a" + "b" + "c";`,
      options: ['3', '5', '1', '4'], answer: 2,
      explanation: 'All operands are literals, so javac folds the expression into the single literal "abc". At runtime only the pooled "abc" exists (created on first use). "a", "b" and "c" never appear in the class file.',
      whyWrong: ['"a", "b" and "c" are not created; they are folded away.', 'There are no intermediate "ab" objects either.', '', 'Folding leaves just one constant.'],
    },
  ],
  keyDefinitions: [
    { term: 'String pool', meaning: 'JVM table of unique, shared String instances used for literals, constants and interned Strings.' },
    { term: 'StringTable', meaning: 'HotSpot\'s native hash table that implements the pool; it holds references to heap String objects.' },
    { term: 'intern()', meaning: 'Returns the canonical pooled instance for a String\'s content, adding it if absent.' },
    { term: 'Compile-time constant', meaning: 'An expression javac can evaluate itself: literals and final variables initialised with constants.' },
    { term: 'Constant folding', meaning: 'javac replacing "a" + "b" with "ab" in the class file.' },
    { term: 'PermGen / Metaspace', meaning: 'PermGen: old fixed-size area that held the pool until Java 6. Metaspace: Java 8+ native memory for class metadata.' },
  ],
  importantNotes: [
    'Pool location: PermGen up to Java 6 → heap since Java 7. PermGen removed in Java 8.',
    'Guaranteed by the JLS: identical literals are ==; constant expressions are pooled; runtime concatenation creates new Strings.',
    'new String("x") → the pooled "x" (if not already there) + 1 new object.',
    'final + constant initialiser = constant variable → folded. final + method call = not constant.',
    'intern() identity of the original object (whether s.intern() == s) is implementation-specific; only rely on s.intern() == t.intern() when s.equals(t).',
    'The pool works only because Strings are immutable.',
  ],
  quickRevision: [
    '"hello" == "hello" → true (same pooled object).',
    'new String("hello") == "hello" → false.',
    '"hel" + "lo" == "hello" → true (folded). var + "lo" == "hello" → false (runtime).',
    'x.intern() == "hello" → true when x.equals("hello").',
    'Pool = heap (Java 7+), GC-able, tunable with -XX:StringTableSize.',
  ],
}
