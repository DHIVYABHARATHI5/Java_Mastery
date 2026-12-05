import type { Lesson } from '../types'

export const methodOverloading: Lesson = {
  slug: 'm2-method-overloading',
  readMinutes: 20,
  kidExplanation:
    'Your mother says "Cut!" and what you do depends on what you are holding. If you hold paper, you cut it with scissors. If you hold a cake, you cut it with a knife. If you hold vegetables, you chop them on a board. It is the same word "cut", but the action depends on the thing you give it. Method overloading is the same idea: one method name, like add, and Java picks the right version by looking at what you pass in: two numbers, three numbers, or some text.',
  simplerExplanation:
    'Think of a TV remote with one "Play" button. Press it with a DVD inside and it plays the DVD. Press it with a USB stick plugged in and it plays videos from the USB. One button name, different jobs, chosen by what is plugged in. Another example: a shop counter that says "Pay here". You can pay with cash, a card or a UPI QR code. The counter is the same, but the cashier does a different thing for each one. In Java, the "counter" is the method name and the "payment type" is the list of parameters.',
  definition:
    'Method overloading means having two or more methods with the same name in the same class (or inherited into it), but with different parameter lists: a different number of parameters, different parameter types, or a different order of types. The compiler decides which version to call at compile time by matching the arguments to the parameters. The return type alone cannot be used to tell overloads apart.',
  why: [
    'One clear name for one idea: println(int), println(String), println(double) are all "print a line". You do not have to remember printInt, printString, printDouble.',
    'Lets a method accept optional or extra inputs: add(a, b) and add(a, b, c), or a search(name) and a search(name, page, size).',
    'Makes APIs easier to use. Almost every JDK class uses it: String.valueOf(...), Math.max(...), List.of(...), Arrays.sort(...).',
    'Interviewers love the tricky parts: type promotion, boxing, varargs and "reference to method is ambiguous" errors. Knowing the resolution order shows you really understand the compiler.',
  ],
  realWorld: {
    title: 'A courier booking counter',
    text: 'A courier office has one form called "Book shipment". You can book with just an address (standard delivery), with an address and a weight (priced by weight), or with an address, weight and "express" flag. The clerk looks at which fields you filled in and processes the right type of booking. In code this is book(address), book(address, weight) and book(address, weight, express): three overloads of one method.',
  },
  internal: [
    'Overloading is resolved entirely by the compiler (javac). When it sees a call like show(b), it collects every method named show that is visible and applicable, then picks the most specific one. The chosen signature is written into the .class file. The JVM does no choosing at runtime.',
    'The signature that must differ is the method name plus the parameter types in order. Return type, parameter names, access modifiers and throws clauses are NOT part of this signature, so changing only those gives a "method is already defined" compile error.',
    'Resolution happens in three phases (JLS 15.12.2). Phase 1: exact match or widening only (byte → short → int → long → float → double, char → int). Phase 2: also allow boxing and unboxing (int → Integer). Phase 3: also allow varargs. The first phase that finds a match wins, so widening beats boxing, and boxing beats varargs.',
    'Inside one phase, if several methods match, the compiler picks the most specific one: for primitives that is the "closest" wider type (byte prefers int over long), for objects the most specific subclass (String over Object).',
    'If two candidates are equally specific, compilation fails with "reference to m is ambiguous". Classic cases: m(int, double) and m(double, int) called with m(1, 2), or m(Integer) and m(String) called with m(null).',
    'Java never widens and then boxes. An int can become an Integer (boxing) or a long (widening), but never a Long. So m(Long x) called with m(5) is a compile error.',
    'Varargs (int... nums) is compiled as an array parameter (int[] nums). A call show() passes an empty array, show(1, 2, 3) passes new int[]{1, 2, 3}. Because varargs is the last phase, it only wins when nothing else fits.',
    'Overloading also works across inheritance: if a parent has calc(int) and the child adds calc(double), the child now has both overloads. Constructors can be overloaded too (see the Constructors lesson).',
  ],
  syntax: {
    code: `class Printer {
    void print(int value)            { }   // 1 parameter, int
    void print(String text)          { }   // 1 parameter, String
    void print(String text, int n)   { }   // 2 parameters
    void print(int n, String text)   { }   // same types, different order
    void print(String... lines)      { }   // varargs

    // int print(int value) { }     // ERROR: only return type differs
}`,
    note: 'Same name, different parameter list (number, type or order). Return type, parameter names and modifiers do not count.',
  },
  example: {
    title: 'Overloaded show() and add(): exact match, widening and varargs',
    code: `public class OverloadDemo {
    static void show(int x) {
        System.out.println("int: " + x);
    }

    static void show(long x) {
        System.out.println("long: " + x);
    }

    static void show(double x) {
        System.out.println("double: " + x);
    }

    static void show(String s) {
        System.out.println("String: " + s);
    }

    static void show(int... nums) {
        System.out.println("varargs: " + nums.length + " values");
    }

    static int add(int a, int b) {
        return a + b;
    }

    static int add(int a, int b, int c) {
        return a + b + c;
    }

    public static void main(String[] args) {
        byte b = 10;
        char c = 'A';
        show(5);
        show(b);
        show(c);
        show(5L);
        show(3.5f);
        show("Hi");
        show();
        show(1, 2, 3);
        System.out.println(add(2, 3) + " " + add(2, 3, 4));
    }
}`,
    output: `int: 5
int: 10
int: 65
long: 5
double: 3.5
String: Hi
varargs: 0 values
varargs: 3 values
5 9`,
    lineByLine: [
      { lines: '1', text: 'Declares the class. All methods are static so main() can call them directly.' },
      { lines: '2-4', text: 'show(int): the first overload. Same name as the others, parameter type int.' },
      { lines: '6-8', text: 'show(long): same name, parameter type long. This is a different signature, so it is allowed.' },
      { lines: '10-12', text: 'show(double): another overload for decimal values.' },
      { lines: '14-16', text: 'show(String): an overload that takes an object type instead of a primitive.' },
      { lines: '18-20', text: 'show(int... nums): varargs. Inside the method, nums is an int[]. It accepts zero or more ints.' },
      { lines: '22-28', text: 'Two add methods that differ in the number of parameters (2 vs 3).' },
      { lines: '31-32', text: 'A byte and a char. There is no show(byte) or show(char), so the compiler must promote them.' },
      { lines: '33', text: '5 is an int literal: exact match with show(int).' },
      { lines: '34', text: 'byte has no exact match. It can widen to int, long or double; int is the most specific, so show(int) is chosen and prints 10.' },
      { lines: '35', text: 'char widens to int too, so show(int) runs and prints 65, the Unicode value of \'A\'.' },
      { lines: '36', text: '5L is a long literal: exact match with show(long).' },
      { lines: '37', text: '3.5f is a float. There is no show(float), so it widens to double and show(double) prints 3.5.' },
      { lines: '38', text: 'A String literal: exact match with show(String).' },
      { lines: '39', text: 'No arguments: only the varargs overload can accept this, so nums is an empty array (length 0).' },
      { lines: '40', text: 'Three ints: no fixed-arity show takes three ints, so varargs is used with an array of 3 values.' },
      { lines: '41', text: 'add(2, 3) picks the 2-parameter version (5); add(2, 3, 4) picks the 3-parameter version (9).' },
    ],
  },
  execution: [
    'javac compiles the file. For every call to show(...) and add(...), it works out which overload fits and writes that exact signature into the bytecode, e.g. "show:(I)V" for show(int) and "show:([I)V" for the varargs version.',
    'At runtime the JVM starts main(). It does no overload choosing: it simply calls the method the compiler already picked.',
    'show(5) → show(int) prints "int: 5".',
    'show(b) with a byte → compiler chose show(int) via widening → prints "int: 10".',
    'show(c) with a char → compiler chose show(int) via widening → prints "int: 65".',
    'show(5L) → show(long) prints "long: 5". show(3.5f) → show(double) prints "double: 3.5".',
    'show("Hi") → show(String) prints "String: Hi".',
    'show() and show(1, 2, 3) → the compiler built an empty int[] and an int[]{1, 2, 3} and called the varargs version, printing "varargs: 0 values" and "varargs: 3 values".',
    'add(2, 3) returns 5, add(2, 3, 4) returns 9. String concatenation prints "5 9".',
  ],
  diagram: {
    title: 'How the compiler picks an overload for show(b) where b is a byte',
    ascii: `  call: show(b)        b is a byte
          │
          ▼
  ┌───────────────────────────────────────────────┐
  │ Phase 1: exact match or WIDENING only         │
  │   show(byte)?    not defined                  │
  │   byte → int     show(int)    ✔ applicable    │
  │   byte → long    show(long)   ✔ applicable    │
  │   byte → double  show(double) ✔ applicable    │
  │   pick MOST SPECIFIC  →  show(int)            │
  └───────────────────────────────────────────────┘
          │ (found, stop here)
          ▼
  Phase 2: boxing / unboxing   (byte → Byte)   skipped
  Phase 3: varargs             (int...)        skipped

  Widening path:  byte → short → int → long → float → double
                         char  ─┘
  Priority:  exact  >  widening  >  boxing  >  varargs
  Two equally good matches  →  "reference to show is ambiguous"`,
  },
  mistakes: [
    { mistake: 'Trying to overload by changing only the return type: int total() and double total().', fix: 'Not allowed: "method total() is already defined". Change the parameter list, or give the methods different names.' },
    { mistake: 'Thinking parameter names make a difference: find(String name) and find(String city).', fix: 'Both have the signature find(String). Names are ignored, so this is a duplicate. Use findByName / findByCity instead.' },
    { mistake: 'Writing m(int, double) and m(double, int) and then calling m(1, 2).', fix: 'Both need one widening, so the call is ambiguous and fails to compile. Avoid overloads that only swap parameter order, or cast an argument: m(1, 2.0).' },
    { mistake: 'Calling m(null) when both m(String) and m(Integer) exist.', fix: 'null fits both and neither is more specific, so it is ambiguous. Cast it: m((String) null).' },
    { mistake: 'Expecting m(5) to call m(Long x).', fix: 'Java never widens then boxes (int → long → Long). Pass 5L, or declare the parameter as long or Integer.' },
    { mistake: 'Overloading with a boxed and a primitive version (remove(int index) vs remove(Object o)) and getting surprised.', fix: 'list.remove(1) removes the element at index 1, not the value 1, because remove(int) matches in phase 1. Use list.remove(Integer.valueOf(1)) to remove the value.' },
  ],
  realTimeUsage: [
    'JDK APIs are full of overloads: System.out.println has versions for int, long, double, char, boolean, char[], String and Object; String.valueOf has the same set; List.of has fixed-arity overloads for 0 to 10 elements plus a varargs version for speed.',
    'Spring Data JPA repositories inherit overloaded methods: findAll(), findAll(Sort sort) and findAll(Pageable pageable) all come from the repository interfaces you extend.',
    'Spring\'s RestTemplate and JdbcTemplate use overloading heavily, e.g. jdbcTemplate.query(sql, rowMapper) and jdbcTemplate.query(sql, rowMapper, args...) with varargs for SQL parameters.',
    'Logging with SLF4J: log.info(String msg), log.info(String format, Object arg), log.info(String format, Object arg1, Object arg2) and log.info(String format, Object... args). The fixed versions exist to avoid creating an array on every call.',
    'In your own service layer: OrderService.placeOrder(cart) and placeOrder(cart, couponCode), or a builder-style findEmployees(dept) and findEmployees(dept, page, size).',
    'Constructor overloading for entities and DTOs: a no-arg constructor for JPA, plus a convenient constructor with the required fields.',
  ],
  interview: [
    {
      q: 'What is method overloading? Is it compile-time or runtime?',
      a: 'Overloading is defining several methods with the same name but different parameter lists (number, type or order of parameters). It is resolved at compile time: javac picks the most specific applicable method using the static (declared) types of the arguments and writes that choice into the bytecode. That is why it is called compile-time (static) polymorphism.',
      followUps: ['Can you overload static methods?', 'Can you overload methods that differ only in throws clause or access modifier?', 'Is overloading possible across parent and child classes?'],
    },
    {
      q: 'Why can\'t we overload methods by return type alone?',
      a: 'Because a caller is allowed to ignore the return value. For a call like total(); there is nothing that tells the compiler whether you meant int total() or double total(). To keep resolution unambiguous, the Java language defines the method signature as name plus parameter types only, so two methods differing only in return type are duplicates. (Interestingly, the JVM itself includes the return type in a method descriptor, but the Java language does not allow this.)',
      followUps: ['What exactly is part of a method signature in Java?', 'Can overloaded methods have different return types if the parameters also differ?'],
    },
    {
      q: 'Explain the order Java follows when matching an overloaded call: widening, boxing and varargs.',
      a: 'Phase 1 considers only exact matches and primitive widening. Phase 2 also allows boxing and unboxing. Phase 3 also allows varargs. The first phase that finds any applicable method wins, and within that phase the most specific method is chosen. So with m(long), m(Integer) and m(int...), the call m(5) picks m(long). Also, Java will not widen and then box, so m(Long) cannot accept an int.',
      followUps: ['What does list.remove(1) do on a List<Integer>?', 'When do you get "reference to method is ambiguous"?'],
    },
    {
      q: 'Can we overload the main method?',
      a: 'Yes. main is just a static method, so you can add main(int x) or main(String a, String b). The launcher still starts the program through the standard entry point main(String[] args) (newer Java versions also allow a simpler main() when no String[] version exists, but that is a launcher rule, not overloading). Other overloads run only if you call them yourself.',
      followUps: ['Can main be declared final or synchronized?', 'What happens if main is not static?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is method overloading?',
      options: ['Same method name with different parameter lists', 'Same method name and same parameters in a child class', 'Two methods with different names doing the same work', 'A method that calls itself'], answer: 0,
      explanation: 'Overloading = same name, different parameter list (number, type or order of parameters).',
      whyWrong: ['', 'That describes overriding, not overloading.', 'Different names are just different methods.', 'That is recursion.'],
    },
    {
      difficulty: 'BASIC', question: 'Which change alone is NOT enough to overload a method?',
      options: ['Changing the number of parameters', 'Changing the parameter types', 'Changing the order of parameter types', 'Changing only the return type'], answer: 3,
      explanation: 'The return type is not part of the method signature, so changing only the return type gives a "method is already defined" error.',
      whyWrong: ['A different count of parameters is a valid overload.', 'Different types are a valid overload.', 'm(int, String) and m(String, int) are valid overloads.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `static void print(int x)    { System.out.println("int"); }
static void print(double x) { System.out.println("double"); }

print(10);`,
      options: ['double', 'int', 'Compilation error: ambiguous', 'int and then double'], answer: 1,
      explanation: '10 is an int literal, so print(int) is an exact match and is chosen in phase 1.',
      whyWrong: ['Widening to double is only used when there is no exact match.', '', 'An exact match is always more specific, so there is no ambiguity.', 'Only one overload is called per call.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void m(int x)    { System.out.println("int"); }
static void m(double x) { System.out.println("double"); }

m('A');`,
      options: ['Compilation error: no m(char)', 'double', 'int', 'A'], answer: 2,
      explanation: 'There is no m(char). char can widen to int or double; int is the more specific (closer) type, so m(int) is chosen.',
      whyWrong: ['char is promoted automatically, so no error.', 'double is also applicable but less specific than int.', '', 'The methods print "int"/"double", never the character itself.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void m(long x)    { System.out.println("long"); }
static void m(Integer x) { System.out.println("Integer"); }
static void m(int... x)  { System.out.println("varargs"); }

m(5);`,
      options: ['long', 'Integer', 'varargs', 'Compilation error: ambiguous'], answer: 0,
      explanation: 'Phase 1 (widening) finds m(long) before phase 2 (boxing) or phase 3 (varargs) are tried. Widening beats boxing beats varargs.',
      whyWrong: ['', 'Boxing is phase 2; it is only tried if phase 1 finds nothing.', 'Varargs is the last resort (phase 3).', 'The phases make the choice clear, so there is no ambiguity.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `static void m(Integer x) { System.out.println("Integer"); }
static void m(String x)  { System.out.println("String"); }

m(null);`,
      options: ['Integer', 'String', 'NullPointerException at runtime', 'Compilation error: reference to m is ambiguous'], answer: 3,
      explanation: 'null can be assigned to both Integer and String, and neither type is a subtype of the other, so neither is more specific. javac reports an ambiguity error.',
      whyWrong: ['The compiler cannot prefer Integer over String.', 'The compiler cannot prefer String over Integer.', 'The code never compiles, so it never runs.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `static void m(Object x) { System.out.println("Object"); }
static void m(String x) { System.out.println("String"); }

m(null);`,
      options: ['Object', 'String', 'Compilation error: ambiguous', 'NullPointerException'], answer: 1,
      explanation: 'Both overloads accept null, but String is a subclass of Object, so m(String) is more specific and is chosen.',
      whyWrong: ['Object is applicable but less specific than String.', '', 'It is not ambiguous because String IS-A Object.', 'Nothing is dereferenced, so no NPE.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `static void m(int a, double b) { System.out.println("A"); }
static void m(double a, int b) { System.out.println("B"); }

m(1, 2);`,
      options: ['A', 'B', 'Compilation error: reference to m is ambiguous', 'Runtime error'], answer: 2,
      explanation: 'Each overload needs exactly one widening (int → double) and neither is more specific than the other, so the call is ambiguous.',
      whyWrong: ['A is not more specific than B.', 'B is not more specific than A.', '', 'The error is reported at compile time.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Can the main method be overloaded?',
      code: `public class App {
    public static void main(int x) { System.out.println("int main"); }
    public static void main(String[] args) {
        System.out.println("String[] main");
        main(5);
    }
}`,
      options: ['Yes. It prints "String[] main" then "int main"; the launcher starts from main(String[])', 'No, it is a compilation error', 'Yes, and the launcher starts from main(int)', 'It compiles but throws an error at startup'], answer: 0,
      explanation: 'main is an ordinary static method, so overloading is legal. The launcher enters through main(String[] args); main(int) only runs because we call it.',
      whyWrong: ['', 'Overloading main is perfectly legal.', 'The launcher never picks main(int) as the entry point.', 'The standard entry point exists, so startup works.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why does Java not allow overloading by return type alone?',
      options: ['Because the JVM cannot store two methods with the same name', 'Because return types are erased at runtime', 'Because overloaded methods must be static', 'Because a call can ignore the return value, so the compiler could not tell which method you meant'], answer: 3,
      explanation: 'For a call like total(); with no assignment, nothing tells javac whether int total() or double total() is wanted. So the signature is defined as name + parameter types only.',
      whyWrong: ['The JVM can hold many methods with the same name (that is what overloading is).', 'Return types are not erased; generic type erasure is a different topic.', 'Instance methods can be overloaded too.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Method overloading', meaning: 'Several methods with the same name but different parameter lists in the same class.' },
    { term: 'Method signature', meaning: 'Method name + parameter types in order. Return type, parameter names and modifiers are not part of it.' },
    { term: 'Widening (type promotion)', meaning: 'Automatic conversion to a larger primitive type: byte → short → int → long → float → double, and char → int.' },
    { term: 'Varargs', meaning: 'A parameter like int... nums that accepts zero or more values; compiled as an array. Must be the last parameter.' },
    { term: 'Ambiguous call', meaning: 'A call where two overloads are equally specific, so javac refuses to compile it.' },
  ],
  importantNotes: [
    'Overloading is decided at compile time using the declared types of the arguments.',
    'Matching order: exact / widening → boxing / unboxing → varargs. The first phase that matches wins.',
    'Java never widens and then boxes: an int cannot go to a Long parameter.',
    'Return type alone, parameter names alone or access modifiers alone cannot create an overload.',
    'Only one varargs parameter per method, and it must be the last one.',
    'static, private and final methods can all be overloaded (unlike overriding).',
  ],
  quickRevision: [
    'Same name + different parameters = overloading (compile-time polymorphism).',
    'byte/short/char go to int first; float goes to double.',
    'Widening > boxing > varargs.',
    'm(null) with m(String) and m(Object) → String; with m(String) and m(Integer) → ambiguous.',
    'list.remove(1) removes index 1; list.remove(Integer.valueOf(1)) removes the value 1.',
  ],
}
