import type { Lesson } from '../types'

export const stackVsHeap: Lesson = {
  slug: 'm7-stack-vs-heap',
  readMinutes: 20,
  kidExplanation:
    'Imagine you have a stack of sticky notes on your desk and a big toy box in the corner of the room. When you start a game, you write small things on a sticky note: your score, and "my red car is in the toy box, on the left". The note is the stack. The red car itself is in the toy box, which is the heap. When the game ends you throw the sticky note away, but the car stays in the box. If you give your friend a copy of your note, they can find the same red car and paint it blue, and you will see a blue car too. But if they scribble a different address on their copy, your note does not change.',
  simplerExplanation:
    'Think of a house address written on a piece of paper. The paper is small and cheap (a reference on the stack); the house is big (the object on the heap). If you photocopy the paper and give it to a painter, the painter can go and paint the house, and you will see the new colour. If the painter crosses out the address on HIS copy and writes another one, your paper still shows the old address. Second example: a library card (stack) and the library book (heap). Two people can hold cards for the same book; when the last card is thrown away, the librarian (garbage collector) can put the book away.',
  definition:
    'The stack is per-thread memory that holds one frame per active method call. A frame stores the method\'s primitive local variables and reference variables, and it is freed automatically, in LIFO order, when the method returns. The heap is memory shared by all threads where every object and array lives. Heap objects are freed only by the garbage collector, once nothing can reach them. Java always passes arguments BY VALUE: for a primitive the value is copied, and for an object the reference (the "address") is copied, never the object itself.',
  why: [
    'It explains the most famous Java trick question: why a swap(a, b) method never swaps the caller\'s variables, while changing a field through a parameter does work.',
    'It explains thread safety: local variables live in a thread\'s own frame and cannot be seen by other threads, but the objects they point to can be shared.',
    'It explains performance: stack allocation and cleanup are almost free, heap objects cost allocation and GC work. That is why boxing millions of Integers is slower than using int.',
    'It tells you which error you are facing: StackOverflowError (one thread\'s call chain is too deep) or OutOfMemoryError (the shared heap cannot fit any more live objects).',
    'Interviewers ask "Is Java pass-by-value or pass-by-reference?" in almost every Java interview.',
  ],
  realWorld: {
    title: 'Hotel key cards',
    text: 'The hotel rooms are on the heap: big, long-lived and shared by the building. A key card is a reference: small, cheap and copyable. The reception (a method call) writes a copy of the card for you. With your copy you can enter the room and move the furniture, and anybody else with a card for that room will see the change. If you re-program your card to open room 305, the other card-holders still open room 201. When you check out (the method returns), your card is destroyed, but the room stays until housekeeping (the GC) sees that no valid card points to it any more.',
  },
  internal: [
    'Each thread gets its own stack when it starts (its size comes from -Xss). Every method call pushes a FRAME; return or an uncaught exception pops it. A frame holds the local variable array (this, parameters, locals) and an operand stack. The memory areas themselves were covered in the previous lesson; here we focus on what goes where.',
    'ON THE STACK: primitive local variables and parameters (int, long, double, boolean ...) and reference variables (the "address" of an object, typically 4 bytes with compressed oops or 8 bytes). The javac compiler knows the size of each frame in advance, so pushing a frame is just moving a pointer.',
    'ON THE HEAP: every object and array, including the fields inside them, whether primitive or reference. An int field of an object is therefore on the heap, even though an int local variable is on the stack. String literals are interned in the String pool, which is also in the heap (since Java 7).',
    'STATIC FIELDS are neither in a frame nor in an instance: in HotSpot (Java 8+) they are stored with the Class object in the heap.',
    'PASS-BY-VALUE: when you call deposit(x, amount), the JVM copies the value of x (a reference) and the value of amount (an int) into the new frame. The callee can follow its copied reference to mutate the SAME heap object, but assigning a new value to the parameter changes only its own copy.',
    'FRAME LIFECYCLE: call → frame pushed with parameters copied in → locals created as the code runs → return value placed on the caller\'s operand stack → frame popped and its slots reused. Objects created inside the method stay on the heap as long as something (a return value, a field, a collection) still refers to them.',
    'ESCAPE ANALYSIS (HotSpot JIT, an optimisation, not a language rule): if the C2 compiler proves an object never escapes a method (it is not returned, stored in a field, or passed to unknown code), it may "scalar-replace" it: the fields become plain locals in registers/the frame and no heap allocation happens at all. It can also remove locks on such objects. You cannot control or observe this from Java code; the semantics stay "objects are on the heap".',
    'ERRORS: StackOverflowError when one thread\'s frames exceed its stack size (usually unbounded recursion). OutOfMemoryError: Java heap space when live objects no longer fit in -Xmx even after GC.',
  ],
  syntax: {
    code: `void demo() {
    int count = 5;                 // stack: the value 5
    double rate = 2.5;             // stack: the value 2.5
    Employee e = new Employee();   // stack: reference e  → heap: Employee object
    int[] scores = {90, 80};       // stack: reference    → heap: int[2] object
    String s = "Hi";               // stack: reference    → heap: "Hi" in String pool
}                                  // frame popped: count, rate, e, scores, s gone
                                   // objects stay until the GC finds them unreachable`,
    note: 'Rule of thumb: a variable declared INSIDE a method is on the stack; anything created with new (and its fields) is on the heap.',
  },
  example: {
    title: 'Pass-by-value of references: mutation works, swap and replace do not',
    code: `public class StackHeapDemo {
    static class Account {
        String owner;
        int balance;
        Account(String owner, int balance) {
            this.owner = owner;
            this.balance = balance;
        }
        public String toString() { return owner + ":" + balance; }
    }

    static void deposit(Account acc, int amount) {
        acc.balance += amount;      // follows the copied reference to the heap
        amount = 0;                 // changes only the local copy
    }

    static void swap(Account a, Account b) {
        Account temp = a;
        a = b;
        b = temp;                   // only the local copies are swapped
    }

    static void replace(Account acc) {
        acc = new Account("Ghost", 999);   // new heap object, caller never sees it
    }

    public static void main(String[] args) {
        int amount = 500;
        Account x = new Account("Asha", 1000);
        Account y = new Account("Ravi", 2000);

        deposit(x, amount);
        System.out.println("After deposit: " + x + ", amount = " + amount);

        swap(x, y);
        System.out.println("After swap:    x = " + x + ", y = " + y);

        replace(x);
        System.out.println("After replace: x = " + x);

        Account alias = x;
        alias.balance = 0;
        System.out.println("Via alias:     x = " + x + ", same object? " + (alias == x));
    }
}`,
    output: `After deposit: Asha:1500, amount = 500
After swap:    x = Asha:1500, y = Ravi:2000
After replace: x = Asha:1500
Via alias:     x = Asha:0, same object? true`,
    lineByLine: [
      { lines: '2-10', text: 'Account objects will live on the heap. Their fields owner (a reference to a String) and balance (an int) are stored INSIDE the object, so they are on the heap too.' },
      { lines: '12', text: 'deposit receives COPIES: acc is a copy of the caller\'s reference, amount is a copy of the caller\'s int.' },
      { lines: '13', text: 'acc points to the same heap object as x, so balance really changes from 1000 to 1500.' },
      { lines: '14', text: 'Changes deposit\'s own copy of amount. main\'s amount (in main\'s frame) is still 500.' },
      { lines: '17-21', text: 'a, b and temp are locals in swap\'s frame. Swapping them swaps only those three slots; x and y in main\'s frame are untouched. When swap returns, its frame is popped.' },
      { lines: '23-25', text: 'A new Account is created on the heap and acc now points to it, but acc is a local copy. When replace returns, nothing refers to "Ghost" any more, so it becomes eligible for GC.' },
      { lines: '28', text: 'amount is a primitive local: the value 500 sits directly in main\'s frame.' },
      { lines: '29-30', text: 'Two Account objects are created on the heap. x and y in main\'s frame hold only references to them.' },
      { lines: '32-33', text: 'Prints "After deposit: Asha:1500, amount = 500": the object changed, the primitive did not.' },
      { lines: '35-36', text: 'Prints "After swap:    x = Asha:1500, y = Ravi:2000": the swap had no effect on main.' },
      { lines: '38-39', text: 'Prints "After replace: x = Asha:1500": reassigning a parameter never changes the caller\'s variable.' },
      { lines: '41-43', text: 'alias = x copies the reference, not the object. Both point to one Account, so setting balance through alias shows up through x, and alias == x compares the addresses: true.' },
    ],
  },
  execution: [
    'main() frame pushed: slots for args, amount, x, y, alias. amount = 500 is stored directly in the frame.',
    'new Account("Asha", 1000) allocates object #1 on the heap; x holds its reference. new Account("Ravi", 2000) allocates object #2; y holds its reference.',
    'deposit(x, amount): a new frame is pushed with acc = copy of x (→ #1) and amount = 500. acc.balance += 500 changes #1 to 1500. amount = 0 changes only deposit\'s slot. Frame popped.',
    'swap(x, y): frame with a → #1, b → #2. After the three assignments a → #2, b → #1, temp → #1. Frame popped; main still has x → #1, y → #2.',
    'replace(x): frame with acc → #1. new Account("Ghost", 999) creates object #3 on the heap and acc → #3. Frame popped; #3 is now unreachable and can be collected at the next GC.',
    'alias = x puts a second reference to #1 in main\'s frame. alias.balance = 0 writes to #1, so printing x shows Asha:0.',
    'main returns, its frame is popped, the program ends and the JVM releases the whole heap.',
  ],
  diagram: {
    title: 'Memory pictures step by step',
    ascii: `STEP 1: after line 30                    HEAP (shared)
  main frame (stack)               ┌───────────────────────────┐
  ┌──────────────────┐             │ #1 Account owner="Asha"   │
  │ amount = 500     │      ┌─────▶│            balance=1000   │
  │ x  ──────────────┼──────┘      ├───────────────────────────┤
  │ y  ──────────────┼────────────▶│ #2 Account owner="Ravi"   │
  └──────────────────┘             │            balance=2000   │
                                   └───────────────────────────┘
STEP 2: inside deposit(x, amount), line 13
  ┌ deposit frame ───┐   (top)
  │ acc ─────────────┼──────▶ #1 balance=1500   ← same object as x
  │ amount = 500 → 0 │        (copy; main's amount stays 500)
  ├ main frame ──────┤
  │ amount = 500     │
  │ x ───────────────┼──────▶ #1
  └──────────────────┘

STEP 3: inside swap(x, y), after line 20
  ┌ swap frame ──────┐
  │ a ───────────────┼──────▶ #2      the COPIES are swapped
  │ b ───────────────┼──────▶ #1
  ├ main frame ──────┤
  │ x ───────────────┼──────▶ #1      main is unchanged
  │ y ───────────────┼──────▶ #2
  └──────────────────┘

STEP 4: replace(x) returned
  main frame: x ──▶ #1           #3 "Ghost" ◀── nobody  → eligible for GC

┌──────────────┬──────────────────────────┬───────────────────────────────┐
│              │ STACK                    │ HEAP                          │
├──────────────┼──────────────────────────┼───────────────────────────────┤
│ Owner        │ one per thread           │ one per JVM, shared           │
│ Holds        │ frames: primitives,      │ objects, arrays and all       │
│              │ references, operands     │ their fields, String pool     │
│ Order        │ LIFO (push/pop)          │ no order                      │
│ Freed        │ when the method returns  │ by the GC when unreachable    │
│ Speed        │ very fast (pointer move) │ fast alloc (TLAB) + GC cost   │
│ Size flag    │ -Xss (per thread)        │ -Xms / -Xmx                   │
│ Thread-safe? │ yes, private             │ no, needs care when shared    │
│ Error        │ StackOverflowError       │ OutOfMemoryError: heap space  │
└──────────────┴──────────────────────────┴───────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Saying "Java passes objects by reference".', fix: 'Java passes the reference BY VALUE. The method gets a copy of the address. It can change the object at that address, but it cannot make the caller\'s variable point somewhere else. That is why swap(a, b) cannot work in Java.' },
    { mistake: 'Thinking all primitives are on the stack.', fix: 'Only primitive LOCAL variables and parameters are in a frame. A primitive field of an object (balance above) is inside the object on the heap. Static fields are stored with the class (in the heap in HotSpot 8+).' },
    { mistake: 'Expecting a String parameter change to show up in the caller: void change(String s) { s = s + "!"; }', fix: 'String is immutable, so s + "!" creates a NEW String and only the local copy s points to it. Return the new value instead: name = change(name).' },
    { mistake: 'Assuming that because a local variable is thread-safe, the object it refers to is thread-safe.', fix: 'The reference in the frame is private, but if the same object is also reachable from a field, a collection or another thread, several threads can change it. Shared mutable objects still need synchronisation or immutability.' },
    { mistake: 'Writing code that relies on escape analysis ("this object will be on the stack, so it is free").', fix: 'Escape analysis is a HotSpot JIT optimisation that may or may not happen. Write clear code; measure with a profiler (JFR, async-profiler) before optimising allocations.' },
  ],
  realTimeUsage: [
    'Spring singleton beans (@Service, @RestController) are single heap objects shared by every request thread. Request data must stay in method parameters and local variables (each request thread has its own frames), never in instance fields of the bean.',
    'JPA/Hibernate: passing an entity into a service method and calling setters on it changes the same managed heap object, so dirty checking writes it to the database at commit, even though you never "returned" it. Reassigning the parameter to a new entity does not do that.',
    'Mapping layers (MapStruct, manual DTO mappers) return new objects instead of trying to "fill in" a parameter variable, because reassigning a parameter is invisible to the caller.',
    'High-throughput code (Kafka consumers, trading systems) avoids creating millions of short-lived boxed objects (Integer, Long in collections) to reduce heap allocation and GC pressure, using primitive arrays or primitive streams (IntStream) instead.',
    'A StackOverflowError in Spring apps often comes from a bidirectional JPA relation serialised by Jackson or printed by Lombok @ToString: each object calls the other forever, adding frames until the stack is full.',
  ],
  interview: [
    {
      q: 'Is Java pass-by-value or pass-by-reference?',
      a: 'Always pass-by-value. For primitives the value is copied. For objects, the value of the reference is copied, so the method and the caller hold two references to the same heap object. The method can therefore mutate the object (acc.balance += 10 is visible to the caller), but if it assigns a new object to the parameter, only its own copy changes. The proof is that a swap(Account a, Account b) method cannot swap the caller\'s variables.',
      followUps: ['Why does modifying a StringBuilder parameter work but modifying a String parameter does not?', 'How would you "return" two values from a method in Java?'],
    },
    {
      q: 'What is stored on the stack and what is stored on the heap?',
      a: 'Stack (per thread): one frame per active method call, holding primitive local variables, parameters and references, plus the operand stack. It is LIFO and freed automatically when the method returns. Heap (shared): all objects and arrays together with their fields, including primitive fields, and the String pool. It is managed by the garbage collector. Static fields are stored with the Class object, which in HotSpot 8+ is on the heap.',
      followUps: ['Where is an int field of an object stored?', 'Where are local variables of a lambda stored?'],
    },
    {
      q: 'Why are local variables thread-safe but instance variables are not?',
      a: 'Each thread has its own stack, so a local variable in one thread\'s frame cannot be read or written by another thread. Instance variables are part of an object on the shared heap, so any thread with a reference can access them at the same time. Note that a local REFERENCE is thread-safe only as a variable: if the object it points to is shared, that object still needs protection.',
      followUps: ['Is a Spring @Service bean with a mutable field thread-safe?', 'Why must variables used in a lambda be effectively final?'],
    },
    {
      q: 'What is escape analysis?',
      a: 'An optimisation in the HotSpot C2 JIT compiler. It checks whether an object can be seen outside the method or thread that created it. If not, the JIT may scalar-replace it (keep its fields in registers or the frame and skip the heap allocation) and remove locks taken on it. It is enabled by default (-XX:+DoEscapeAnalysis), only applies to compiled hot code, and is not guaranteed by the Java language, so the official model is still "all objects are on the heap".',
      followUps: ['Does Java have stack allocation like C++?', 'What is lock elision?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Where is the local variable count stored in: void run() { int count = 10; }',
      options: ['In the heap', 'In the current thread\'s stack frame for run()', 'In Metaspace', 'In the String pool'], answer: 1,
      explanation: 'Primitive local variables live in the local variable array of the method\'s frame on the thread\'s stack.',
      whyWrong: ['Only objects and arrays (and their fields) are on the heap.', '', 'Metaspace holds class metadata, not variable values.', 'The String pool holds interned String objects only.'],
    },
    {
      difficulty: 'BASIC', question: 'Where is the object created by new Employee() stored?',
      options: ['Heap', 'Stack', 'PC register', 'Code cache'], answer: 0,
      explanation: 'Every object created with new lives on the heap; the variable that holds its reference may be on the stack.',
      whyWrong: ['', 'The stack holds only the reference variable, not the object.', 'The PC register holds the current instruction address.', 'The code cache holds JIT-compiled machine code.'],
    },
    {
      difficulty: 'BASIC', question: 'How does Java pass arguments to methods?',
      options: ['Primitives by value, objects by reference', 'Always by reference', 'By name', 'Always by value (for objects, the reference is copied)'], answer: 3,
      explanation: 'Java is strictly pass-by-value. For object arguments the value that gets copied is the reference.',
      whyWrong: ['A popular myth: objects are not passed by reference, their references are passed by value.', 'If that were true, swap(a, b) would work.', 'Java has no pass-by-name.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void swap(int a, int b) { int t = a; a = b; b = t; }

int x = 1, y = 2;
swap(x, y);
System.out.println(x + " " + y);`,
      options: ['2 1', '1 2', '2 2', 'Compilation error'], answer: 1,
      explanation: 'swap gets copies of 1 and 2 in its own frame. Swapping the copies does not touch x and y in the caller\'s frame.',
      whyWrong: ['The caller\'s variables are not affected by changes to the copies.', '', 'Nothing assigns 2 to x.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void add(StringBuilder sb) {
    sb.append("!");
    sb = new StringBuilder("new");
    sb.append("?");
}

StringBuilder sb = new StringBuilder("Hi");
add(sb);
System.out.println(sb);`,
      options: ['Hi', 'new?', 'Hi!', 'Hi!new?'], answer: 2,
      explanation: 'append("!") mutates the caller\'s object through the copied reference. After that, the parameter is pointed at a new StringBuilder, so "?" goes to an object the caller never sees.',
      whyWrong: ['The first append changes the shared object.', 'Reassigning the parameter does not change the caller\'s variable.', '', 'The two appends go to two different objects.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void change(String s) { s = s + "World"; }

String s = "Hello";
change(s);
System.out.println(s);`,
      options: ['HelloWorld', 'World', 'null', 'Hello'], answer: 3,
      explanation: 'Strings are immutable. s + "World" creates a new String, and only change\'s local copy refers to it.',
      whyWrong: ['The new String is assigned only to the local parameter.', 'Nothing produces just "World".', 'The caller\'s s is never set to null.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `static void f(int[] a) {
    a[0] = 9;
    a = new int[]{7};
    a[0] = 8;
}

int[] arr = {1};
f(arr);
System.out.println(arr[0]);`,
      options: ['1', '9', '7', '8'], answer: 1,
      explanation: 'Arrays are heap objects. a[0] = 9 writes into the caller\'s array. Then a is pointed at a new array, so the writes of 7 and 8 go to that new array.',
      whyWrong: ['The first write goes into the shared array.', '', '7 is in the new array, which the caller cannot see.', '8 is written to the new array too.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What can the HotSpot JIT do with an object that, by escape analysis, never leaves the method that created it?',
      options: ['Scalar-replace it: keep its fields in registers/the frame and skip the heap allocation', 'Store it permanently in Metaspace', 'Move it to the old generation immediately', 'Nothing: the JVM specification forbids any optimisation'], answer: 0,
      explanation: 'C2 can scalar-replace non-escaping objects and remove their locks. It is an optimisation the program cannot observe; the language model still says objects live on the heap.',
      whyWrong: ['', 'Metaspace holds class metadata, never instances.', 'Promotion to old only happens to long-lived heap objects.', 'The specification allows any optimisation that keeps the program\'s visible behaviour the same.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring @Service bean stores the current request\'s customerId in an instance field before processing. Under load, customers see each other\'s data. Why?',
      options: ['Instance fields are stored on each thread\'s stack', 'Spring creates a new bean for every request', 'The singleton bean is one heap object shared by all request threads, so they overwrite one field', 'The garbage collector clears the field between requests'], answer: 2,
      explanation: 'Request threads have their own stacks, but they all share the single bean object on the heap. Keep per-request data in parameters or local variables.',
      whyWrong: ['Fields are part of the object on the heap, not part of any stack.', 'Singleton is the default scope; one instance serves every request.', '', 'The GC never clears fields of reachable objects.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement correctly contrasts StackOverflowError and OutOfMemoryError?',
      options: ['StackOverflowError means a thread\'s call chain is too deep for its stack; OutOfMemoryError means a memory area such as the heap cannot satisfy an allocation', 'Both mean the heap is full', 'StackOverflowError is a checked exception you must catch', 'OutOfMemoryError only happens in multi-threaded programs'], answer: 0,
      explanation: 'StackOverflowError is about one thread\'s stack (usually runaway recursion). OutOfMemoryError is about a shared area such as the heap or Metaspace running out. Both are Errors, not checked exceptions.',
      whyWrong: ['', 'StackOverflowError has nothing to do with the heap.', 'Both are unchecked Errors (VirtualMachineError).', 'A single-threaded program can fill the heap just as easily.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stack', meaning: 'Per-thread LIFO memory of frames, one per active method call; freed automatically on return.' },
    { term: 'Heap', meaning: 'Shared memory holding all objects and arrays; reclaimed by the garbage collector.' },
    { term: 'Reference', meaning: 'A value that points to an object on the heap; copying it copies the pointer, not the object.' },
    { term: 'Pass-by-value', meaning: 'The callee receives a copy of each argument\'s value; for objects that value is the reference.' },
    { term: 'Escape analysis', meaning: 'HotSpot JIT analysis that may scalar-replace objects which never leave their method.' },
    { term: 'Aliasing', meaning: 'Two or more references pointing to the same object, so a change through one is visible through the others.' },
  ],
  importantNotes: [
    'Local primitives and references → stack. Objects, arrays and ALL their fields → heap.',
    'Java is ALWAYS pass-by-value. Mutating through a parameter works; reassigning a parameter does not affect the caller.',
    'When a frame is popped its variables vanish; the objects they pointed to stay until they become unreachable.',
    'Local variables are thread-safe; shared heap objects are not automatically.',
    'Escape analysis is a HotSpot optimisation, not a guarantee.',
  ],
  quickRevision: [
    'Stack = per thread, frames, fast, auto-freed. Heap = shared, objects, GC-managed.',
    'swap(a, b) fails, a.setX() works, a = new X() is invisible to the caller.',
    'String parameters look "unchangeable" because String is immutable.',
    '== on references compares addresses: alias == x is true when both point to one object.',
    'Deep recursion → StackOverflowError; too many live objects → OutOfMemoryError: Java heap space.',
  ],
}
