import type { Lesson } from '../types'

export const primitiveAndNonPrimitive: Lesson = {
  slug: 'm1-primitive-and-non-primitive-data-types',
  readMinutes: 18,
  kidExplanation:
    'Imagine you have a pencil in your hand. That pencil is the real thing — if you give a copy to your friend, they get their own pencil. That is a primitive: the box holds the real value. Now imagine your house. You cannot carry your house in your pocket, so you carry a paper with your address on it. If you give your friend a copy of that address paper, both of you can go to the SAME house. If your friend paints the door red, you will also see a red door! That is a non-primitive (reference) type: the variable holds the address, not the house.',
  simplerExplanation:
    'Think of a TV and its remote. A primitive is like a small coin in your pocket — the value itself. A non-primitive is like a TV remote: the remote is not the TV, it just points to the TV. If two people hold two remotes for the same TV and one changes the channel, both see the new channel. The remote is the reference (stored on the stack), the TV is the object (stored on the heap).',
  definition:
    'Primitive data types (byte, short, int, long, float, double, char, boolean) store actual values directly in the variable. Non-primitive (reference) data types — classes, interfaces, arrays, String, enums and records — store a reference (an address-like handle) to an object that lives on the heap. Primitives cannot be null and have no methods; references can be null and allow calling methods on the object. Each primitive has a wrapper class (Integer, Double, Character...) that lets it be used as an object.',
  why: [
    'It explains why changing one variable sometimes changes another (two references to the same object) and sometimes does not (copying a primitive).',
    'Collections like ArrayList and HashMap store only objects — you must understand wrapper classes and autoboxing to use them.',
    '== vs equals() is one of the most asked Java interview questions, and it only makes sense once you know about references.',
    'The Integer cache (-128 to 127) causes real bugs when people compare Integer objects with ==.',
    'NullPointerException — the most common runtime error in Java — can only happen with reference types (including unboxing null).',
  ],
  realWorld: {
    title: 'Cash vs a bank card',
    text: 'A ₹500 note in your wallet is a primitive: you hold the value itself. If you give a friend a copy (well, another ₹500 note), spending theirs does not affect yours. A debit card is a reference: the card is not the money — it points to your bank account (the object on the heap). If you give your partner a second card for the same account, money spent with either card reduces the same balance. And a card that is not linked to any account is like a null reference — using it fails.',
  },
  internal: [
    'Local primitive variables store their value directly in the method\'s stack frame. int a = 10; puts 10 right in the frame.',
    'For a reference type, new creates the object on the heap. The variable (on the stack for a local) holds only a reference to that object.',
    'Assignment always copies what is in the variable. For a primitive that is the value; for a reference that is the reference — so both variables now point to the SAME object.',
    'Wrapper classes: byte→Byte, short→Short, int→Integer, long→Long, float→Float, double→Double, char→Character, boolean→Boolean. They are immutable objects.',
    'Autoboxing is the automatic conversion from primitive to wrapper (Integer x = 5; becomes Integer.valueOf(5)). Unboxing is the reverse (int y = x; becomes x.intValue()). Unboxing null throws NullPointerException.',
    'Integer.valueOf caches Integer objects from -128 to 127. Autoboxing the same small value returns the same cached object, so == returns true; outside that range new objects are created and == usually returns false. Byte, Short, Long and Character have similar caches; Float and Double do not.',
    '== compares what is stored in the variables: values for primitives, references (same object?) for objects. equals() compares content, if the class overrides it (String, Integer and other wrappers do).',
  ],
  syntax: {
    code: `int count = 10;                 // primitive: value stored directly
Integer boxed = count;          // autoboxing   -> Integer.valueOf(count)
int back = boxed;               // unboxing     -> boxed.intValue()

String name = "Asha";           // reference to a String object
int[] marks = {90, 85};         // reference to an array object
Student s = new Student();      // reference to a Student object
Student none = null;            // reference pointing to nothing`,
    note: 'Primitive type names start with lowercase letters; reference types (classes) start with uppercase letters by convention.',
  },
  example: {
    title: 'Values vs references, wrappers and == vs equals',
    code: `public class PrimVsRef {
    public static void main(String[] args) {
        int a = 10;
        int b = a;          // copies the value
        b = 20;
        System.out.println("a = " + a + ", b = " + b);

        int[] arr1 = {1, 2, 3};
        int[] arr2 = arr1;  // copies the reference
        arr2[0] = 99;
        System.out.println("arr1[0] = " + arr1[0]);

        Integer x = 100, y = 100;
        Integer p = 200, q = 200;
        System.out.println(x == y);
        System.out.println(p == q);
        System.out.println(p.equals(q));

        String s1 = "hi";
        String s2 = new String("hi");
        System.out.println(s1 == s2);
        System.out.println(s1.equals(s2));
    }
}`,
    output: `a = 10, b = 20
arr1[0] = 99
true
false
true
false
true`,
    lineByLine: [
      { lines: '3-6', text: 'b gets a COPY of the value 10. Changing b to 20 does not affect a, so a is still 10.' },
      { lines: '8-9', text: 'arr2 gets a copy of the REFERENCE. Both arr1 and arr2 point to the same array object on the heap.' },
      { lines: '10-11', text: 'Changing the array through arr2 is visible through arr1, so arr1[0] is 99.' },
      { lines: '13', text: 'Autoboxing: 100 is inside the Integer cache (-128..127), so x and y refer to the same cached object.' },
      { lines: '14', text: '200 is outside the cache, so p and q are two different Integer objects.' },
      { lines: '15', text: 'x == y is true — same cached object.' },
      { lines: '16', text: 'p == q is false — == compares references, and these are different objects.' },
      { lines: '17', text: 'equals compares the values inside: both are 200, so true.' },
      { lines: '19-20', text: 's1 refers to the pooled literal "hi". new String("hi") forces a brand-new object on the heap.' },
      { lines: '21-22', text: '== is false (different objects) but equals is true (same characters).' },
    ],
  },
  execution: [
    'main\'s stack frame stores a = 10, then b = 10 (a separate copy). b becomes 20; a is untouched.',
    'new int[]{1, 2, 3} is created on the heap. arr1 holds its reference; arr2 = arr1 copies that reference.',
    'arr2[0] = 99 follows the reference to the heap array and changes it. arr1 sees the same array.',
    'Integer x = 100 is compiled to Integer.valueOf(100), which returns the cached object. y gets the same one.',
    'Integer.valueOf(200) creates a new object each time, so p and q point to different objects.',
    '"hi" comes from the String pool; new String("hi") creates another object, so == is false and equals is true.',
  ],
  diagram: {
    title: 'Stack holds values and references; heap holds objects',
    ascii: `      STACK (main)                    HEAP
 ┌────────────────────┐
 │ a = 10             │   (value stored directly)
 │ b = 20             │
 │ arr1 ──────────────┼──┐   ┌─────────────┐
 │ arr2 ──────────────┼──┴──▶│ [99, 2, 3]  │  one shared array
 │ p ─────────────────┼─────▶│ Integer 200 │
 │ q ─────────────────┼─────▶│ Integer 200 │  different object
 └────────────────────┘      └─────────────┘
  p == q      → false (different references)
  p.equals(q) → true  (same value inside)`,
  },
  mistakes: [
    { mistake: 'Comparing Strings or wrapper objects with ==.', fix: 'Use equals() to compare content. Use == only for primitives, enums, or when you truly mean "same object".' },
    { mistake: 'Relying on Integer a == b because it "worked in testing" with small numbers.', fix: 'It works only due to the -128..127 cache. With real data (e.g. IDs above 127) it fails. Use equals() or compare int values.' },
    { mistake: 'Unboxing a null wrapper: Integer qty = map.get("x"); int q = qty;', fix: 'Check for null first, or use getOrDefault. Unboxing null throws NullPointerException.' },
    { mistake: 'Thinking b = a for arrays/objects makes a copy.', fix: 'It copies only the reference. Use arr.clone(), Arrays.copyOf, or a copy constructor for a real copy.' },
    { mistake: 'Using wrapper types in heavy loops: Long sum = 0L; for (...) sum += i;', fix: 'Each += creates a new Long object. Use primitive long for calculations.' },
  ],
  realTimeUsage: [
    'List<Integer>, Map<String, Long> in every Spring Boot service — generics work only with reference types, so wrappers are required.',
    'Entity fields often use wrappers (Integer, Long) so that a database NULL can be represented as null.',
    'Code reviews and SonarQube flag "==" comparisons on Strings and boxed types as bugs.',
    'Passing objects to methods: the method can modify the shared object (e.g. add items to a list passed in).',
    'Performance-sensitive code (batch processing, analytics) uses primitive arrays and primitive streams (IntStream) to avoid boxing overhead.',
  ],
  interview: [
    {
      q: 'What is the difference between primitive and non-primitive data types?',
      a: 'Primitives (8 types) store the actual value, have fixed sizes, cannot be null and have no methods; local primitives live on the stack. Non-primitives (classes, arrays, interfaces, String, enums) store a reference to an object on the heap, can be null, have methods, and their default value as a field is null.',
      followUps: ['Is String primitive?', 'Is an array a primitive or an object?'],
    },
    {
      q: 'What is autoboxing and unboxing?',
      a: 'Autoboxing is the automatic conversion of a primitive to its wrapper object (int → Integer), done by the compiler using Integer.valueOf. Unboxing is the reverse (Integer → int) using intValue(). It was added in Java 5 so primitives can be used with collections easily. Unboxing a null reference throws NullPointerException.',
      followUps: ['What is the performance cost of autoboxing?', 'Where can unboxing cause an NPE unexpectedly?'],
    },
    {
      q: 'Integer a = 127, b = 127; Integer c = 128, d = 128; why is a == b true but c == d false?',
      a: 'Autoboxing uses Integer.valueOf, which returns cached objects for values from -128 to 127. a and b get the same cached object, so == (reference comparison) is true. 128 is outside the cache, so c and d are different objects and == is false. Always use equals() to compare wrapper values. The upper limit can be raised with -XX:AutoBoxCacheMax.',
      followUps: ['Does new Integer(127) use the cache?', 'Does Double have a cache?'],
    },
    {
      q: 'Is Java pass-by-value or pass-by-reference?',
      a: 'Java is always pass-by-value. For primitives the value is copied. For objects the reference is copied — so the method can change the object\'s contents through its copy of the reference, but reassigning the parameter to a new object does not affect the caller\'s variable.',
      followUps: ['Can a method swap two Integer variables of the caller?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is a non-primitive data type?',
      options: ['int', 'char', 'String', 'boolean'], answer: 2,
      explanation: 'String is a class, so it is a reference (non-primitive) type.',
      whyWrong: ['int is primitive.', 'char is primitive.', '', 'boolean is primitive.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default value of a reference-type instance variable (e.g. String name;)?',
      options: ['"" (empty string)', 'null', '0', 'undefined'], answer: 1,
      explanation: 'All reference-type fields default to null, meaning they point to no object.',
      whyWrong: ['An empty string is an actual object; fields are not given one automatically.', '', '0 is the default for numeric primitives.', 'Java has no undefined.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the wrapper class for char?',
      options: ['Char', 'Character', 'String', 'CharWrapper'], answer: 1,
      explanation: 'char → Character and int → Integer are the two wrappers whose names are not just the capitalised primitive name.',
      whyWrong: ['There is no class named Char in java.lang.', '', 'String represents text, not a single char wrapper.', 'No such class exists.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`,
      options: ['true true', 'false false', 'false true', 'true false'], answer: 3,
      explanation: 'Values -128..127 come from the Integer cache (same object, == true). 128 creates two separate objects (== false).',
      whyWrong: ['128 is outside the cache.', '127 is inside the cache, so a and b are the same object.', 'It is the other way round.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `int[] a = {1, 2};
int[] b = a;
b[1] = 50;
System.out.println(a[1]);`,
      options: ['50', '2', '1', 'Compilation error'], answer: 0,
      explanation: 'b = a copies the reference, so both variables point to the same array. Changing b[1] changes a[1].',
      whyWrong: ['', 'No new array was created, so a sees the change.', 'Index 1 holds the second element.', 'Assigning one array reference to another is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the line Integer x = 10; an example of?',
      options: ['Unboxing', 'Narrowing', 'Autoboxing', 'Explicit casting'], answer: 2,
      explanation: 'The compiler converts the primitive 10 into an Integer object via Integer.valueOf(10).',
      whyWrong: ['Unboxing is Integer → int.', 'Narrowing is converting to a smaller primitive type.', '', 'No cast is written in the code.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `Integer n = null;
int m = n;
System.out.println(m);`,
      options: ['Prints 0', 'Prints null', 'Compilation error', 'NullPointerException at runtime'], answer: 3,
      explanation: 'int m = n; is compiled to n.intValue(). Calling a method on null throws NullPointerException.',
      whyWrong: ['null is not converted to 0.', 'An int can never hold null.', 'The compiler allows unboxing; the problem appears only at runtime.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `Long l = 10L;
System.out.println(l.equals(10));`,
      options: ['false', 'true', 'Compilation error', 'ClassCastException'], answer: 0,
      explanation: '10 is autoboxed to an Integer, not a Long. Long.equals returns true only if the argument is also a Long, so the result is false. Use l.equals(10L).',
      whyWrong: ['', 'Different wrapper types are never equal, even with the same number.', 'equals takes an Object, so passing an Integer compiles.', 'equals checks the type with instanceof; it does not cast.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Where are a local primitive variable and an object created with new stored?',
      options: ['Both on the stack', 'Both on the heap', 'Primitive on the stack; object on the heap (the variable on the stack holds its reference)', 'Primitive on the heap; object on the stack'], answer: 2,
      explanation: 'Local primitives live in the stack frame. Objects always live on the heap; local reference variables on the stack point to them.',
      whyWrong: ['Objects are not created on the stack.', 'Local primitives live in the stack frame.', '', 'It is the other way round.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `String s1 = "hi";
String s2 = new String("hi");
System.out.println((s1 == s2) + " " + s1.equals(s2));`,
      options: ['true true', 'false true', 'false false', 'true false'], answer: 1,
      explanation: 'new String creates a separate heap object, so == (reference check) is false. equals compares characters, so it is true.',
      whyWrong: ['new String always creates a new object, not the pooled one.', '', 'The contents are the same, so equals is true.', 'equals compares content, which is identical.'],
    },
  ],
  keyDefinitions: [
    { term: 'Primitive type', meaning: 'Stores the actual value; one of the 8 built-in types.' },
    { term: 'Reference type', meaning: 'Stores a reference to an object on the heap (classes, arrays, interfaces, String).' },
    { term: 'Wrapper class', meaning: 'An object version of a primitive: Integer, Double, Character, Boolean, etc.' },
    { term: 'Autoboxing / Unboxing', meaning: 'Automatic primitive → wrapper conversion and back (Java 5+).' },
    { term: 'Integer cache', meaning: 'Integer.valueOf reuses objects for values -128 to 127.' },
    { term: 'null', meaning: 'A reference that points to no object; only reference types can be null.' },
  ],
  importantNotes: [
    'String is NOT a primitive — it is a class in java.lang.',
    'Arrays are objects, even arrays of primitives (int[]).',
    '== on objects compares references; equals() compares content.',
    'Integer cache: -128 to 127. Never rely on == for wrappers.',
    'Unboxing null → NullPointerException.',
    'Java is always pass-by-value (references are passed by value).',
  ],
  quickRevision: [
    '8 primitives store values; everything else stores references.',
    'Stack: local variables and references. Heap: objects.',
    'Wrappers: Byte, Short, Integer, Long, Float, Double, Character, Boolean.',
    'Integer x = 5 → Integer.valueOf(5) (autoboxing); int y = x → x.intValue() (unboxing).',
    'Use equals() for Strings and wrappers.',
  ],
}
