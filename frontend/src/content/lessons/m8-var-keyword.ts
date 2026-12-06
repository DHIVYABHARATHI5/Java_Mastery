import type { Lesson } from '../types'

export const varKeyword: Lesson = {
  slug: 'm8-var-keyword',
  javaVersion: 'Java 10+ (var in lambda parameters: Java 11+)',
  readMinutes: 18,
  kidExplanation:
    'Imagine a lunch box with a sticker that says what is inside: "SANDWICH". Usually you write the sticker yourself. With var, you just put the sandwich in the box and the teacher looks inside and writes "SANDWICH" on the sticker for you. The sticker is still there, and it can never change: you cannot later put soup in the sandwich box. var only saves you from writing the sticker yourself.',
  simplerExplanation:
    'var means: "Java, you look at what I am putting in and work out the type." If you write var age = 10, Java sees 10 and decides age is an int, forever. Another example: when you hand a parcel to the post office, the clerk weighs it and writes the weight on the label. You did not write it, but the label is real and the parcel keeps that label for the whole journey. Java is the clerk, the type is the label, and it is fixed the moment the variable is created.',
  definition:
    'var (Java 10, JEP 286) is local-variable type inference. Instead of writing the type of a local variable, you write var and the compiler infers the type from the initializer on the right-hand side. Java is still statically typed: the inferred type is fixed at compile time and is written into the .class file exactly as if you had typed it. var is a reserved type name, not a keyword, and it only works for local variables that have an initializer (plus for-loop variables, try-with-resources variables, and since Java 11 lambda parameters, JEP 323).',
  why: [
    'Removes noise when the type is already obvious: var orders = new HashMap<String, List<Order>>() instead of writing the long generic type twice.',
    'Makes code that uses long generic types (Map.Entry<String, List<Integer>>, iterators, builders) easier to read.',
    'Encourages good variable names, because the name now carries the meaning instead of the type.',
    'Lets you write lambda parameters as (var a, var b) so you can put annotations on them, e.g. (@NonNull var a, var b) -> ... (Java 11).',
    'Interviewers like it because it tests whether you understand that Java is still statically typed (var is NOT JavaScript\'s var).',
  ],
  realWorld: {
    title: 'A school ID card printed from your admission form',
    text: 'When you join a school you fill the admission form once. The office then prints your ID card from that form: name, class, roll number. You never wrote the ID card yourself, but it is official and cannot be changed by you later. With var x = new Student(...), the right-hand side is the admission form and the compiler prints the "type card" (Student) for x. After that, x is a Student for its whole life.',
  },
  internal: [
    'var is resolved entirely by javac. When it sees var name = expression;, it computes the static type of the expression and uses that as the variable\'s declared type.',
    'The .class file contains no trace of var. Decompile the bytecode and you see int count, long big, LinkedHashMap<String, Integer> scores, and so on. There is zero runtime cost and no dynamic typing.',
    'Literal rules decide the type: 10 is int, 10L is long, 9.99 is double, 9.99f is float, \'A\' is char, "Hi" is String. var count = 10 is an int, never a long or Integer.',
    'With the diamond operator the compiler has nothing to infer from, so var list = new ArrayList<>() becomes ArrayList<Object>. Write new ArrayList<String>() when you use var.',
    'The inferred type is the type of the concrete expression, not an interface: var list = new ArrayList<String>() gives ArrayList<String>, not List<String>.',
    'var is a reserved type name (JLS 3.9), not a keyword. That is why var var = 1 and a method called var() still compile (old code keeps working), but a class named var is rejected since Java 10.',
    'var cannot be used where there is nothing to infer from (no initializer, null, {1, 2}, a lambda or a method reference) or where the type is part of an API (fields, method parameters, return types).',
  ],
  syntax: {
    code: `// Allowed: local variables with an initializer
var count = 10;                          // int
var names = new ArrayList<String>();     // ArrayList<String>

// Allowed: loop variables
for (var i = 0; i < 5; i++) { }
for (var name : names) { }

// Allowed: try-with-resources
try (var in = new FileInputStream("a.txt")) { }

// Allowed (Java 11+): lambda parameters, all or nothing
BiFunction<Integer, Integer, Integer> add = (var a, var b) -> a + b;

// NOT allowed
// var x;                  no initializer
// var y = null;           null initializer
// var arr = {1, 2};       array initializer
// var a = 1, b = 2;       compound declaration
// class A { var f = 1; }  field
// void m(var p) { }       method parameter
// var get() { ... }       return type`,
    note: 'Rule of thumb: var is allowed only where the compiler can see the value right there, and only for local variables.',
  },
  example: {
    title: 'Where var works, what type it infers, and the diamond trap',
    code: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.function.BiFunction;

public class VarDemo {
    static String type(int x)    { return "int"; }
    static String type(long x)   { return "long"; }
    static String type(double x) { return "double"; }
    static String type(Object x) { return x.getClass().getSimpleName(); }

    public static void main(String[] args) throws IOException {
        var count = 10;
        var big = 10L;
        var price = 9.99;
        var name = "Asha";
        System.out.println(type(count) + " " + type(big) + " " + type(price) + " " + type(name));

        var scores = new LinkedHashMap<String, Integer>();
        scores.put("Asha", 91);
        scores.put("Ravi", 78);
        for (var entry : scores.entrySet()) {
            System.out.println(entry.getKey() + " -> " + entry.getValue());
        }

        for (var i = 0; i < 3; i++) {
            System.out.print("[" + i + "]");
        }
        System.out.println();

        try (var reader = new BufferedReader(new StringReader("first line"))) {
            System.out.println("Read: " + reader.readLine());
        }

        BiFunction<Integer, Integer, Integer> add = (var a, var b) -> a + b;
        System.out.println("add = " + add.apply(count, 5));

        var mixed = new ArrayList<>();
        mixed.add("text");
        mixed.add(42);
        System.out.println("mixed = " + mixed);

        var var = "var is a reserved type name, not a keyword";
        System.out.println(var);
    }
}`,
    output: `int long double String
Asha -> 91
Ravi -> 78
[0][1][2]
Read: first line
add = 15
mixed = [text, 42]
var is a reserved type name, not a keyword`,
    lineByLine: [
      { lines: '1-6', text: 'Normal imports. var needs no import: it is part of the language.' },
      { lines: '9-12', text: 'Overloaded helper methods. Overload resolution happens at compile time using the STATIC type, so calling type(count) proves which type the compiler inferred.' },
      { lines: '15', text: '10 is an int literal, so count is an int.' },
      { lines: '16', text: 'The L suffix makes 10L a long literal, so big is a long. Without L it would be an int.' },
      { lines: '17-18', text: '9.99 is a double literal; "Asha" is a String.' },
      { lines: '19', text: 'The compiler picks type(int), type(long), type(double) and type(Object). Output: int long double String.' },
      { lines: '21', text: 'The type arguments are on the right-hand side, so scores is LinkedHashMap<String, Integer>. No need to write the generic type twice.' },
      { lines: '24-26', text: 'In a for-each loop, entry is inferred as Map.Entry<String, Integer>, a type that is long to write by hand.' },
      { lines: '28-30', text: 'var also works for the classic for-loop counter: i is an int.' },
      { lines: '33-35', text: 'try-with-resources: reader is a BufferedReader and is closed automatically at the end of the block.' },
      { lines: '37', text: 'Java 11 (JEP 323): var in lambda parameters. Either all parameters use var or none do. Compiling this with --release 10 fails.' },
      { lines: '38', text: 'count (10) + 5 = 15.' },
      { lines: '40', text: 'The trap: diamond <> with var has nothing to infer from, so mixed is ArrayList<Object>.' },
      { lines: '41-43', text: 'Because the element type is Object, both a String and an Integer are accepted, and type safety is lost.' },
      { lines: '45-46', text: 'var is only a reserved type name, so it can still be used as a variable name. Legal, but never do this in real code.' },
    ],
  },
  execution: [
    'javac reads each var declaration, evaluates the static type of its initializer and records that type as if you had written it.',
    'Line 19: overload resolution sees int, long, double and String and picks the matching type(...) method. Output: "int long double String".',
    'scores is built as a LinkedHashMap, which keeps insertion order, so the loop prints "Asha -> 91" then "Ravi -> 78".',
    'The counting loop prints [0][1][2] on one line, then println() ends the line.',
    'The BufferedReader reads "first line" from the StringReader; the try block closes it automatically.',
    'add.apply(10, 5) runs the lambda and prints "add = 15".',
    'mixed is an ArrayList<Object>; it accepts "text" and 42 and prints "[text, 42]".',
    'The variable named var prints its message. Program ends.',
  ],
  diagram: {
    title: 'var is resolved at compile time and disappears from the bytecode',
    ascii: `  Source code (.java)            javac infers              Bytecode (.class)
 ┌───────────────────────┐                             ┌──────────────────────────┐
 │ var count = 10;       │ ──▶ 10 is int literal  ──▶  │ int count = 10;          │
 │ var big   = 10L;      │ ──▶ 10L is long        ──▶  │ long big = 10L;          │
 │ var map = new         │ ──▶ type args on RHS   ──▶  │ LinkedHashMap<String,    │
 │   LinkedHashMap<      │                             │   Integer> map = ...     │
 │   String,Integer>();  │                             │                          │
 │ var list = new        │ ──▶ diamond, nothing   ──▶  │ ArrayList<Object> list   │
 │   ArrayList<>();      │     to infer from           │                 (trap!)  │
 └───────────────────────┘                             └──────────────────────────┘

  Allowed:  local var with initializer | for / for-each | try-with-resources | lambda params (11)
  Rejected: field | method param | return type | no initializer | = null | = {1,2} | var a=1, b=2`,
  },
  mistakes: [
    { mistake: 'Thinking var makes Java dynamically typed like JavaScript: var x = 10; x = "hello";', fix: 'x is an int forever. The second line fails with "incompatible types: String cannot be converted to int". var only removes typing, not type checking.' },
    { mistake: 'var list = new ArrayList<>(); then String s = list.get(0);', fix: 'The list is ArrayList<Object>, so this fails with "Object cannot be converted to String". Put the type argument on the right: new ArrayList<String>(), or declare List<String> list = new ArrayList<>().' },
    { mistake: 'var total = 0; then later total += 2_500_000_000L; expecting a long.', fix: 'var total = 0 is an int, so a big long value is silently narrowed by the compound assignment. Write var total = 0L (or long total = 0) when you need a long.' },
    { mistake: 'Declaring a field or method parameter with var: private var name = "x"; or void save(var dto).', fix: 'Compile error "\'var\' is not allowed here". var is only for local variables; fields, parameters and return types are part of the class\'s contract and must be written explicitly.' },
    { mistake: 'var x; x = 5;  or  var y = null;  or  var arr = {1, 2};', fix: 'The compiler needs an initializer with a type: "cannot use \'var\' on variable without initializer", "variable initializer is \'null\'", "array initializer needs an explicit target-type". Use var arr = new int[]{1, 2}.' },
    { mistake: 'Using var where the right-hand side hides the type: var result = service.process(request);', fix: 'A reader cannot tell what result is without opening another file. Use var only when the type is obvious from the right-hand side (new, a literal, a clear factory like List.of), otherwise write the type.' },
    { mistake: 'var a = 1, b = 2;', fix: 'Compile error "\'var\' is not allowed in a compound declaration". Declare each variable on its own line.' },
  ],
  realTimeUsage: [
    'Spring Boot service and test code often uses var for local results where the type is obvious: var response = restTemplate.getForEntity(url, String.class); or var mvcResult = mockMvc.perform(get("/api/orders")).andReturn();',
    'Iterating over maps: for (var entry : ordersByCustomer.entrySet()) avoids writing Map.Entry<String, List<OrderDto>> in batch jobs and report builders.',
    'try-with-resources in JDBC or file processing code: try (var conn = dataSource.getConnection(); var ps = conn.prepareStatement(sql)) { ... }.',
    'Many teams add a rule to their style guide (and to code review) such as "use var only when the type is clear from the right-hand side". The OpenJDK "Local Variable Type Inference: Style Guidelines" document (by Stuart Marks) recommends exactly this kind of rule.',
    'Lambda parameters with var are mainly used to attach annotations, e.g. (@NonNull var id, var name) -> ... with validation or null-checking tools.',
    'var is never seen in entity fields, DTO fields, controller method parameters or repository signatures, because it is not allowed there.',
  ],
  interview: [
    {
      q: 'Does var make Java a dynamically typed language?',
      a: 'No. var is local-variable type inference done by the compiler. The type is inferred once from the initializer and then fixed; the bytecode contains the real type, exactly as if you had written it. Assigning a value of a different type later is a compile error. Java remains statically and strongly typed.',
      followUps: ['What does var x = 10; x = "hi"; give?', 'Is there any runtime cost to var?', 'How is Java\'s var different from JavaScript\'s var?'],
    },
    {
      q: 'Where can you use var and where can you not?',
      a: 'Allowed: local variables with an initializer, the index variable of a classic for loop, the variable of a for-each loop, try-with-resources variables, and since Java 11 lambda parameters (all of them or none). Not allowed: fields, method parameters, constructor parameters, return types, catch parameters, a local without an initializer, a null initializer, an array initializer like {1, 2}, a lambda or method reference on the right-hand side, and compound declarations like var a = 1, b = 2.',
      followUps: ['Why are fields and parameters excluded?', 'Why does var x = null fail?', 'Can you write var arr = new int[]{1, 2}?'],
    },
    {
      q: 'What type does var list = new ArrayList<>() have, and why is that a problem?',
      a: 'ArrayList<Object>. The diamond operator normally infers type arguments from the target type on the left, but with var there is no target type, so the compiler falls back to Object. The list then accepts anything, and reading from it needs casts. Write var list = new ArrayList<String>() or List<String> list = new ArrayList<>().',
      followUps: ['What type does var list = List.of("a", "b") have?', 'Does var infer the interface type or the class type?'],
    },
    {
      q: 'Is var a keyword? Why does var var = 1; compile?',
      a: 'var is a reserved type name, not a keyword. The language designers chose this so existing code that used var as a variable, method or package name would keep compiling. You cannot use var as a class or interface name (since Java 10), but you can still use it as a variable or method name, so var var = 1 is legal, though terrible style.',
      followUps: ['Name other restricted identifiers added later (yield, record, sealed, permits).', 'What happens to an old class named var when you upgrade to Java 10?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In which Java version was var for local variables introduced?',
      options: ['Java 8', 'Java 9', 'Java 10', 'Java 11'], answer: 2,
      explanation: 'JEP 286 delivered local-variable type inference in Java 10. Java 11 (JEP 323) extended it to lambda parameters.',
      whyWrong: ['Java 8 brought lambdas and streams, not var.', 'Java 9 brought modules and List.of, not var. javac --release 9 rejects var.', '', 'Java 11 only added var for lambda parameters.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens?',
      code: `var x = 10;
x = "hello";`,
      options: ['Compilation error: String cannot be converted to int', 'x becomes "hello"', 'ClassCastException at runtime', 'x becomes 0'], answer: 0,
      explanation: 'x is inferred as int at compile time and stays an int. Assigning a String is rejected: "incompatible types: String cannot be converted to int".',
      whyWrong: ['', 'var does not make a variable dynamically typed.', 'The error is caught by the compiler, before the program runs.', 'There is no silent conversion.'],
    },
    {
      difficulty: 'BASIC', question: 'Which declaration compiles?',
      options: ['var a;', 'var b = new int[]{1, 2};', 'var c = null;', 'var d = {1, 2};'], answer: 1,
      explanation: 'new int[]{1, 2} has a clear type (int[]). The others give "cannot infer type" errors.',
      whyWrong: ['No initializer: "cannot use \'var\' on variable without initializer".', '', 'null has no usable type: "variable initializer is \'null\'".', 'An array initializer alone has no type: "array initializer needs an explicit target-type".'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `var x = 'A' + 1;
var y = 7 / 2;
var z = 7 / 2.0;
System.out.println(x + " " + y + " " + z);`,
      options: ['B 3 3.5', 'A1 3.5 3.5', '66 3.5 3.5', '66 3 3.5'], answer: 3,
      explanation: '\'A\' + 1 is int arithmetic (65 + 1 = 66), so x is int. 7 / 2 is integer division (3). 7 / 2.0 is double (3.5). var just takes whatever type the expression has.',
      whyWrong: ['\'A\' + 1 is an int (66), not a char.', 'char + int is numeric addition, not concatenation.', '7 / 2 with two ints is 3, not 3.5.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `var list = new ArrayList<>();
list.add("a");
String s = list.get(0);`,
      options: ['Compiles and s is "a"', 'Compilation error: Object cannot be converted to String', 'ClassCastException at runtime', 'Compilation error on line 1: cannot infer type'], answer: 1,
      explanation: 'With var and the diamond, the list is ArrayList<Object>, so get(0) returns Object and needs a cast.',
      whyWrong: ['The element type is Object, not String.', '', 'It fails at compile time, not runtime.', 'Line 1 compiles; it simply infers ArrayList<Object>.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which use of var is NOT allowed?',
      options: ['private var name = "Asha"; (a field)', 'for (var s : list) { }', 'try (var in = new FileInputStream(f)) { }', '(var a, var b) -> a + b (Java 11+)'], answer: 0,
      explanation: 'var is only for local variables. A field gives "\'var\' is not allowed here".',
      whyWrong: ['', 'for-each variables are allowed.', 'try-with-resources variables are allowed.', 'Lambda parameters with var are allowed since Java 11.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `var n = 10;
n = 10L;`,
      options: ['n becomes a long', 'Compiles; n is 10', 'Compilation error: possible lossy conversion from long to int', 'Runtime ArithmeticException'], answer: 2,
      explanation: '10 is an int literal, so n is an int. Assigning a long to an int needs an explicit cast.',
      whyWrong: ['A variable\'s type never changes after it is inferred.', 'int = long without a cast does not compile.', '', 'Nothing reaches runtime; the compiler rejects it.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which line compiles?',
      options: ['var f = () -> 42;', 'var g = System.out::println;', 'var a = 1, b = 2;', 'var var = 1;'], answer: 3,
      explanation: 'var is a reserved type name, not a keyword, so it can still be a variable name. Lambdas and method references need an explicit target type, and compound declarations are rejected.',
      whyWrong: ['"lambda expression needs an explicit target-type".', '"method reference needs an explicit target-type".', '"\'var\' is not allowed in a compound declaration".', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A teammate writes var result = orderService.process(request);. What is the best review comment?',
      options: ['It will not compile because var cannot hold method results', 'It is slower at runtime than an explicit type', 'The type is not obvious from the right-hand side; write the real type (e.g. OrderResult) for readability', 'It is fine because var makes result dynamically typed'], answer: 2,
      explanation: 'It compiles and has no runtime cost, but the reader cannot see the type. The usual guideline: use var when the right-hand side makes the type obvious (new, literals, clear factories).',
      whyWrong: ['It compiles; var can hold any expression with a type.', 'var has no runtime cost; the bytecode is identical.', '', 'var never makes anything dynamically typed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why can var not be used for method parameters, return types or fields?',
      options: ['They are part of the class\'s API, so their types should be stated explicitly, and they often have no single initializer to infer from', 'Because var is slower for fields', 'Because the JVM does not support inferred types in .class files', 'It is allowed, but only for private methods'], answer: 0,
      explanation: 'JEP 286 limited var to locals on purpose: signatures and fields form a contract that other code depends on, and changing an initializer should not silently change an API type.',
      whyWrong: ['', 'There is no performance difference anywhere.', 'The .class file never contains var at all; javac always writes the real type.', 'It is never allowed for parameters, return types or fields.'],
    },
  ],
  keyDefinitions: [
    { term: 'Local-variable type inference', meaning: 'The compiler works out a local variable\'s type from its initializer (var, Java 10, JEP 286).' },
    { term: 'Reserved type name', meaning: 'An identifier like var that cannot name a type but can still name a variable or method. Not a keyword.' },
    { term: 'Static typing', meaning: 'Every variable has a type fixed at compile time. var keeps this; it only saves typing.' },
    { term: 'Initializer', meaning: 'The expression after = in a declaration. var requires one, and it must not be null or {...}.' },
    { term: 'Diamond trap', meaning: 'var x = new ArrayList<>() infers ArrayList<Object> because there is no target type.' },
  ],
  importantNotes: [
    'var: Java 10 (JEP 286). var in lambda parameters: Java 11 (JEP 323). javac --release 10 rejects (var a, var b) -> a + b.',
    'Only for locals with an initializer, for/for-each variables, try-with-resources variables and lambda parameters.',
    'Never for fields, method/constructor parameters, return types or catch parameters.',
    'The type is fixed at compile time; the .class file contains the real type.',
    'Literal suffixes matter: var n = 10 is int, 10L is long, 9.99 is double, 9.99f is float.',
    'In lambdas, all parameters use var or none: (var a, b) -> ... is a compile error.',
  ],
  quickRevision: [
    'var = compiler writes the type for you; Java is still statically typed.',
    'Needs an initializer; not null, not {1, 2}, not a lambda or method reference.',
    'Not for fields, parameters, return types; not in compound declarations.',
    'var list = new ArrayList<>() → ArrayList<Object>. Put the type on the right.',
    'var is a reserved type name: var var = 1 compiles, class var {} does not.',
    'Use it when the right-hand side makes the type obvious; avoid it for unclear method results.',
  ],
}
