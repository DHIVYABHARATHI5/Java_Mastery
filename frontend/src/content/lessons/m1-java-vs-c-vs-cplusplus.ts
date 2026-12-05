import type { Lesson } from '../types'

export const javaVsCVsCpp: Lesson = {
  slug: 'm1-java-vs-c-vs-cplusplus',
  readMinutes: 18,
  kidExplanation:
    'Think of three ways to travel. C is like riding a bicycle with no brakes: very fast and light, but if you make a mistake, you fall. C++ is like a motorbike: faster and with more parts, but still easy to crash if you are careless. Java is like a car with seat belts and airbags: it may need a moment to start, but it protects you from many mistakes, and it can drive on roads in any country.',
  simplerExplanation:
    'Imagine three kitchens. In the C kitchen you do everything yourself, including washing every plate (managing memory). In the C++ kitchen you get better tools and recipe books, but you still wash plates yourself. In the Java kitchen a helper washes the plates for you (garbage collector) and stops you if you try to touch a hot stove (runtime checks). All three can cook great food; Java is the safest kitchen for beginners and big teams.',
  definition:
    'C (1972, Dennis Ritchie, Bell Labs) is a procedural, low-level language compiled directly to machine code. C++ (Bjarne Stroustrup, started 1979 as "C with Classes", renamed C++ in 1983) adds object-oriented and generic programming to C while keeping manual memory control. Java (1995, James Gosling, Sun Microsystems) is an object-oriented language compiled to platform-independent bytecode that runs on the JVM, with automatic memory management and no explicit pointers.',
  why: [
    '"Difference between C++ and Java" is a classic interview question, especially for freshers who studied C/C++ in college.',
    'Comparing the three shows WHY Java made its design choices: no pointers, garbage collection, single class inheritance, no operator overloading.',
    'It helps you pick the right tool: C for embedded systems and OS kernels, C++ for games and high-performance engines, Java for enterprise back-ends and Android.',
    'Many C habits (uninitialised variables, sizeof, global variables) do not work in Java — knowing the differences avoids compile errors.',
  ],
  realWorld: {
    title: 'Manual car vs automatic car',
    text: 'C and C++ are like manual cars: you control the clutch and gears (memory) yourself, which gives expert drivers more control and speed, but stalling the engine (crashes, memory leaks) is easy. Java is like an automatic car: the gearbox (JVM and garbage collector) handles the hard parts, so most drivers drive more safely and comfortably, with a small cost in fine control.',
  },
  internal: [
    'Compilation: C and C++ compile to native machine code for one OS + CPU (an .exe on Windows will not run on Linux). Java compiles to bytecode (.class) that runs on any JVM.',
    'Memory: C uses malloc()/free(), C++ uses new/delete (plus destructors and smart pointers). Java uses new to create objects, and the garbage collector frees them — there is no delete and no destructor.',
    'Pointers: C and C++ allow pointers and pointer arithmetic (p++). Java has references only — no address arithmetic, no access to random memory.',
    'Paradigm: C is procedural. C++ is multi-paradigm (procedural + OOP + generic). Java is object-oriented: all code lives inside classes, and there are no global functions or global variables.',
    'Inheritance: C++ supports multiple inheritance of classes (with the "diamond problem"). Java allows only single class inheritance but multiple inheritance of interfaces.',
    'Operator overloading: C++ allows it (you can define + for your own class). Java does not, except the built-in + for String concatenation.',
    'Preprocessor: C/C++ use #include and #define before compilation. Java has no preprocessor; it uses import and constants (static final).',
    'Safety checks: Java checks array bounds, null references and casts at runtime and throws exceptions. C/C++ may silently read or write wrong memory (undefined behaviour).',
    'Parameter passing: C is pass by value (pointers simulate reference). C++ supports pass by value and pass by reference (&). Java is ALWAYS pass by value — for objects, the value of the reference is copied.',
    'Type sizes: in C/C++ the size of int depends on the platform and you use sizeof. In Java every primitive has a fixed size (int = 32 bits) and there is no sizeof operator. Java has no unsigned integer types (char is the only unsigned primitive).',
    'Other differences: Java has no struct/union, no goto (it is a reserved keyword but unused), and generics use type erasure, unlike C++ templates which generate code for each type.',
  ],
  example: {
    title: 'Things Java does differently from C/C++',
    code: `public class JavaVsCDemo {
    static void change(int[] arr, int x) {
        arr[0] = 99;
        x = 99;
    }

    public static void main(String[] args) {
        int[] nums = new int[3];
        System.out.println("Default value: " + nums[1]);

        int value = 5;
        change(nums, value);
        System.out.println("nums[0] = " + nums[0] + ", value = " + value);

        try {
            nums[5] = 10;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught: " + e.getMessage());
        }

        System.out.println("int is always " + Integer.SIZE + " bits");
    }
}`,
    output: `Default value: 0
nums[0] = 99, value = 5
Caught: Index 5 out of bounds for length 3
int is always 32 bits`,
    lineByLine: [
      { lines: '1', text: 'All Java code must be inside a class. There are no free (global) functions like in C.' },
      { lines: '2-5', text: 'change() gets a COPY of the reference to the array and a COPY of the int. Changing arr[0] changes the shared array object; changing x only changes the local copy.' },
      { lines: '8-9', text: 'Array elements are always initialised to default values (0 for int). In C, an uninitialised local array contains garbage values.' },
      { lines: '11-13', text: 'After the call, nums[0] is 99 (the array object was modified) but value is still 5. This proves Java is pass by value — there is no C++-style & reference parameter.' },
      { lines: '15-19', text: 'Writing nums[5] in C could silently overwrite other memory. Java checks the index and throws ArrayIndexOutOfBoundsException. The message format "Index 5 out of bounds for length 3" is used since Java 11 (Java 8 printed just "5").' },
      { lines: '21', text: 'Integer.SIZE is 32 on every machine. Java has no sizeof operator because sizes never change.' },
    ],
  },
  execution: [
    'javac compiles JavaVsCDemo.java into bytecode (JavaVsCDemo.class) — not into a Windows/Linux executable as a C compiler would.',
    'java JavaVsCDemo starts the JVM, which loads and verifies the class, then calls main.',
    'new int[3] allocates an array object on the heap; the JVM fills it with zeros, so nums[1] prints 0.',
    'change(nums, value) copies the reference and the int into the new stack frame. arr[0] = 99 changes the heap array; x = 99 changes only the copy.',
    'nums[5] = 10 fails the JVM bounds check; the exception is caught and its message is printed.',
    'The last line prints Integer.SIZE (32). main returns and the JVM exits; the garbage collector would reclaim the array — no free() needed.',
  ],
  diagram: {
    title: 'C vs C++ vs Java at a glance',
    ascii: `┌──────────────────┬──────────────┬──────────────┬─────────────────┐
│ Point            │ C            │ C++          │ Java            │
├──────────────────┼──────────────┼──────────────┼─────────────────┤
│ Paradigm         │ Procedural   │ Multi (OOP)  │ Object-oriented │
│ Compiles to      │ Machine code │ Machine code │ Bytecode (JVM)  │
│ Platform         │ Dependent    │ Dependent    │ Independent     │
│ Pointers         │ Yes          │ Yes          │ No (references) │
│ Memory freeing   │ free()       │ delete/dtor  │ Garbage coll.   │
│ Multiple inherit.│ N/A          │ Yes (class)  │ Interfaces only │
│ Operator overload│ No           │ Yes          │ No              │
│ Preprocessor     │ Yes          │ Yes          │ No              │
│ Array bounds     │ Not checked  │ Not checked  │ Checked         │
│ Pass by          │ Value        │ Value + ref  │ Value only      │
└──────────────────┴──────────────┴──────────────┴─────────────────┘`,
  },
  mistakes: [
    { mistake: 'Using a local variable before giving it a value, as is common in C.', fix: 'Java refuses to compile: "variable x might not have been initialized". Always assign local variables before use (fields get default values, locals do not).' },
    { mistake: 'Saying "Java is pass by reference for objects".', fix: 'Java is always pass by value. For objects, the reference is copied — you can change the object\'s contents, but reassigning the parameter does not affect the caller.' },
    { mistake: 'Writing sizeof(int) or #define in Java.', fix: 'Neither exists. Use Integer.SIZE / Integer.BYTES and static final constants.' },
    { mistake: 'Expecting a destructor like C++ ~ClassName().', fix: 'Java has no destructors. Use try-with-resources (AutoCloseable) to release files, sockets and DB connections. finalize() is deprecated since Java 9 and deprecated for removal since Java 18.' },
    { mistake: 'Trying to extend two classes: class C extends A, B.', fix: 'Java allows one superclass only. Use interfaces: class C extends A implements B.' },
    { mistake: 'Claiming "Java is always slower than C++".', fix: 'C/C++ start faster and give fine control, but the JIT makes long-running Java code very fast. The right answer depends on the workload.' },
  ],
  realTimeUsage: [
    'C: operating system kernels (Linux), device drivers, embedded systems and microcontrollers.',
    'C++: game engines (Unreal), browsers (Chrome), databases, trading systems needing microsecond latency.',
    'Java: banking and e-commerce back-ends, Spring Boot microservices, Android apps, big data tools (Kafka, Hadoop).',
    'The JVM itself (HotSpot) is written mostly in C++ — Java runs on top of a C++ program.',
    'Java can call C/C++ libraries through JNI (and the newer Foreign Function & Memory API, final in Java 22) when native speed or OS access is needed.',
  ],
  interview: [
    {
      q: 'What are the main differences between C++ and Java?',
      a: 'C++ compiles to platform-specific machine code; Java compiles to bytecode that runs on the JVM. C++ has pointers, manual memory management (new/delete), destructors, operator overloading, multiple class inheritance, a preprocessor and pass by reference. Java has references without pointer arithmetic, garbage collection, no destructors, no operator overloading (except String +), single class inheritance with multiple interfaces, no preprocessor, and is always pass by value.',
      followUps: ['Why did Java remove multiple inheritance of classes?', 'How does Java handle the diamond problem with default methods?'],
    },
    {
      q: 'Why does Java not support multiple inheritance of classes?',
      a: 'To avoid the diamond problem: if class C extends A and B, and both have a method show(), which one should C inherit? This ambiguity makes code complex. Java allows multiple interfaces instead. Since Java 8 interfaces can have default methods; if two interfaces give the same default method, the class MUST override it (it can call a specific one with InterfaceName.super.show()).',
      followUps: ['What is a default method?', 'Can an interface extend multiple interfaces?'],
    },
    {
      q: 'Is Java pass by value or pass by reference?',
      a: 'Always pass by value. For primitives the value is copied. For objects, the reference (address) is copied — so the method can modify the object\'s state through it, but assigning a new object to the parameter does not change the caller\'s variable. C++ supports true pass by reference with &, Java does not.',
      followUps: ['Can you write a swap(int a, int b) method in Java that works for the caller?', 'What happens if you reassign a String parameter?'],
    },
    {
      q: 'Why are there no pointers in Java?',
      a: 'Pointers with arithmetic allow reading or writing any memory address, causing crashes, security bugs and memory corruption. Removing them makes Java simpler and safer, lets the bytecode verifier prove code is safe, and lets the garbage collector move objects in memory (compaction) without breaking programs.',
      followUps: ['Then why do we get NullPointerException?', 'What is a reference in Java?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which language is purely procedural?',
      options: ['Java', 'C', 'C++', 'All three'], answer: 1,
      explanation: 'C is procedural: programs are written as functions, with no classes.',
      whyWrong: ['Java is object-oriented.', '', 'C++ supports OOP.', 'Only C is purely procedural.'],
    },
    {
      difficulty: 'BASIC', question: 'Who created C++?',
      options: ['James Gosling', 'Dennis Ritchie', 'Ken Thompson', 'Bjarne Stroustrup'], answer: 3,
      explanation: 'Bjarne Stroustrup started "C with Classes" in 1979; it was renamed C++ in 1983.',
      whyWrong: ['James Gosling created Java.', 'Dennis Ritchie created C.', 'Ken Thompson co-created Unix and the B language.', ''],
    },
    {
      difficulty: 'BASIC', question: 'How is memory of unused objects released in Java?',
      options: ['Automatically by the garbage collector', 'By calling free()', 'By calling delete', 'By writing a destructor'], answer: 0,
      explanation: 'The JVM garbage collector frees objects that are no longer reachable.',
      whyWrong: ['', 'free() is C.', 'delete is C++.', 'Java has no destructors.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens with this Java code inside main?',
      code: `int x;
System.out.println(x);`,
      options: ['Prints 0', 'Prints a garbage value', 'Compilation error: variable x might not have been initialized', 'Throws NullPointerException'], answer: 2,
      explanation: 'Local variables have no default value in Java, and the compiler forbids reading them before assignment. (Fields and array elements do get defaults.)',
      whyWrong: ['Only fields and array elements default to 0.', 'That can happen in C, not in Java.', '', 'It never compiles, so nothing is thrown; also int is a primitive.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which C++ feature is supported in Java?',
      options: ['Operator overloading for user classes', 'Multiple inheritance of classes', 'Pointer arithmetic', 'Method overloading'], answer: 3,
      explanation: 'Java supports method overloading (same name, different parameters), but not the other three.',
      whyWrong: ['Not allowed in Java (only built-in + for String).', 'Java allows only one superclass.', 'Java has no pointer arithmetic.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A C program compiled on Windows produces an .exe. What is the Java equivalent output of javac?',
      options: ['A platform-independent .class file with bytecode', 'A .exe file', 'An .obj file for the linker', 'A .dll file'], answer: 0,
      explanation: 'javac produces bytecode that any JVM can run, unlike C/C++ compilers which produce machine code for one platform.',
      whyWrong: ['', 'javac does not create executables.', 'Java has no separate linking step like C/C++.', 'DLLs are Windows native libraries.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `static void swap(int a, int b) {
    int t = a; a = b; b = t;
}
// in main:
int x = 1, y = 2;
swap(x, y);
System.out.println(x + " " + y);`,
      options: ['2 1', '1 2', '2 2', 'Compilation error'], answer: 1,
      explanation: 'Java passes copies of x and y. swap changes only its own copies, so x and y stay 1 and 2. In C++ with swap(int& a, int& b) it would print 2 1.',
      whyWrong: ['That needs pass by reference, which Java does not have.', '', 'No assignment gives both the value 2.', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about Java generics vs C++ templates is correct?',
      options: ['Both generate a separate copy of code for each type', 'Java generics work with primitives like List<int>', 'Java generics use type erasure — one compiled class, type checks done at compile time', 'C++ templates are checked only at runtime'], answer: 2,
      explanation: 'Java erases generic types after compilation (List<String> and List<Integer> share one class). C++ templates are instantiated per type at compile time.',
      whyWrong: ['Only C++ templates do that.', 'Java needs wrappers: List<Integer>.', '', 'C++ templates are processed at compile time.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Interviewer: "Does Java have pointers?" Best answer:',
      options: ['Yes, exactly like C', 'No, Java has no way to refer to objects', 'Yes, but only in Android', 'Java has references to objects, but no explicit pointers or pointer arithmetic'], answer: 3,
      explanation: 'Precise wording matters: references exist (that is why NullPointerException exists), but you cannot do arithmetic on them or access raw memory.',
      whyWrong: ['Java has no pointer arithmetic or address-of operator.', 'References are how Java refers to objects.', 'Android Java has the same rules.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does Java solve the diamond problem if two interfaces have the same default method?',
      options: ['The implementing class must override the method (and may call A.super.method())', 'The JVM picks one at random', 'Java does not allow default methods', 'The first interface listed always wins'], answer: 0,
      explanation: 'The compiler reports a conflict unless the class overrides the method; inside it can choose with InterfaceName.super.method().',
      whyWrong: ['', 'Java never chooses randomly; it is a compile-time error.', 'Default methods exist since Java 8.', 'Order in the implements clause does not decide it.'],
    },
  ],
  keyDefinitions: [
    { term: 'Procedural', meaning: 'Programming style based on functions and steps (C).' },
    { term: 'Pointer', meaning: 'A variable that holds a raw memory address and allows arithmetic on it (C/C++).' },
    { term: 'Reference', meaning: 'A safe handle to an object in Java; no arithmetic allowed.' },
    { term: 'Diamond problem', meaning: 'Ambiguity when a class inherits the same method from two parents.' },
    { term: 'Type erasure', meaning: 'Java removes generic type information after compile-time checking.' },
    { term: 'Undefined behaviour', meaning: 'In C/C++, code whose result is not defined by the language (e.g. out-of-bounds access).' },
  ],
  importantNotes: [
    'Java is always pass by value.',
    'Java has no destructors, no sizeof, no preprocessor, no goto (goto and const are reserved but unused).',
    'Local variables must be initialised before use; fields and array elements get default values.',
    'The HotSpot JVM itself is written mostly in C++.',
    'Java has no unsigned int/long types; char is an unsigned 16-bit type.',
  ],
  quickRevision: [
    'C: procedural, pointers, malloc/free, machine code.',
    'C++: C + OOP + templates, pointers, new/delete, multiple inheritance, operator overloading.',
    'Java: OOP, bytecode + JVM, references only, GC, single class inheritance, interfaces.',
    'Java checks array bounds and null at runtime; C/C++ do not.',
  ],
}
