import type { Lesson } from '../types'

export const jvmMemoryArchitecture: Lesson = {
  slug: 'm7-jvm-memory-architecture',
  javaVersion: 'Java 8+ (Metaspace), examples on Java 21/25',
  readMinutes: 22,
  kidExplanation:
    'Imagine a big school building. There is one huge playground that every class shares (the heap): all the toys (objects) are kept there. There is one library that stores the rule books for every game (Metaspace: the class information). And every student gets their own small desk with a stack of notebooks (the stack): each time the teacher gives a new task, the student puts a fresh notebook on top, and when the task is done, that notebook is thrown away. The JVM divides its memory in exactly this way, so it knows what is shared and what belongs to only one worker.',
  simplerExplanation:
    'Think of a kitchen in a restaurant. The big fridge is shared by every cook (heap: shared objects). The recipe book on the wall is shared too (Metaspace: how each class works). Each cook has their own cutting board (stack): they put down a plate for each step and clear it when the step is finished. Second example: a hotel. The lobby and dining hall are shared by all guests (heap), the hotel rule book is at the front desk (Metaspace), but each guest has a private room (thread stack) that nobody else enters. If the dining hall is full you get one problem (OutOfMemoryError); if one guest piles too many suitcases in their room you get another (StackOverflowError).',
  definition:
    'JVM memory architecture is the set of runtime data areas the JVM creates to run a program. Shared by all threads: the Heap (all objects and arrays, split by HotSpot into a Young generation with Eden and two Survivor spaces and an Old generation) and the Method Area (implemented in HotSpot since Java 8 as Metaspace in native memory, holding class metadata). Created per thread: the JVM Stack (one frame per method call, each with a local variable array and an operand stack), the PC Register (address of the current bytecode instruction) and the Native Method Stack. HotSpot also keeps a Code Cache for JIT-compiled machine code.',
  why: [
    'Every OutOfMemoryError and StackOverflowError message names the area that ran out. You can only fix the error if you know what lives in that area.',
    'Knowing which areas are shared (heap, Metaspace) and which are per thread (stack, PC register) is the base of thread safety: local variables are private, objects on the heap can be seen by many threads.',
    'Production tuning flags (-Xms, -Xmx, -Xss, -XX:MaxMetaspaceSize) each control one area. Setting the wrong one wastes memory or crashes the service.',
    'In Docker/Kubernetes, the container limit must fit the heap PLUS Metaspace, thread stacks, code cache and other native memory. Teams that only think about -Xmx get their pods OOM-killed.',
    'It is one of the most frequently asked Java interview topics for 2–8 years of experience.',
  ],
  realWorld: {
    title: 'A shared office building',
    text: 'The open-plan floor with shared cupboards is the heap: anybody can put files in or take them out, and a cleaning crew (the garbage collector) clears out files nobody is using. New files land on the "new arrivals" table (Eden); files that keep being used get moved to the long-term archive (Old generation). The building manual describing every department is Metaspace. Each employee has a personal in-tray (stack) where task sheets pile up and get removed when each task is done, plus a bookmark showing which line of the current task they are on (PC register). Some work is outsourced to a contractor with their own tray (native method stack), and frequently used procedures are printed as quick-reference cards (code cache).',
  },
  internal: [
    'HEAP (shared, created at JVM start): every object and array created with new lives here. -Xms sets the starting size and -Xmx the maximum. If the GC cannot free enough space you get "java.lang.OutOfMemoryError: Java heap space".',
    'YOUNG GENERATION (HotSpot, generational collectors): new objects are allocated in Eden, usually via a per-thread TLAB (Thread-Local Allocation Buffer) so allocation is just a pointer bump. When Eden fills, a minor GC copies the live objects into one Survivor space (S0 or S1, called "from" and "to"); the other survivor stays empty. Objects that survive several minor GCs (the tenuring threshold, at most 15) are promoted to the Old generation.',
    'OLD GENERATION: long-lived objects such as caches, Spring singletons and connection pools. It is collected less often. G1 (the default collector) does not use one fixed block per generation: it splits the heap into equal regions, and each region is tagged Eden, Survivor, Old or Humongous (for very large objects).',
    'METASPACE (shared, native memory, Java 8+): class metadata such as method bytecode, field and method descriptions, the runtime constant pool and annotations. It replaced PermGen, which was part of the heap and had a fixed size (-XX:MaxPermSize). Metaspace grows automatically and has no limit by default; cap it with -XX:MaxMetaspaceSize. When it runs out: "OutOfMemoryError: Metaspace". Since Java 8, static variables and the interned String pool are stored in the heap, not in Metaspace.',
    'JVM STACK (one per thread, created with the thread): each method call pushes a FRAME, and the frame is popped when the method returns or throws. A frame contains the local variable array (this, parameters, locals; long and double take two slots), the operand stack (scratch space for bytecode such as iadd) and a reference to the class\'s runtime constant pool. The size is fixed by -Xss (commonly 1 MB on 64-bit Linux). Too deep a call chain gives "StackOverflowError". If the JVM cannot even create a new thread\'s stack you get "OutOfMemoryError: unable to create native thread".',
    'PC REGISTER (per thread): holds the address of the bytecode instruction the thread is executing now. It is undefined while the thread runs a native method. This is how each thread can be paused and resumed at the exact spot.',
    'NATIVE METHOD STACK (per thread): used when Java calls C/C++ code through JNI (for example some I/O and thread methods). HotSpot actually combines the Java and native stacks into one thread stack, which is an implementation detail.',
    'CODE CACHE (shared, native memory, HotSpot): machine code produced by the JIT compilers (C1 and C2). It has a fixed maximum (-XX:ReservedCodeCacheSize, about 240 MB by default with tiered compilation). If it fills up, the JIT stops compiling and the application slows down, with the warning "CodeCache is full. Compiler has been disabled".',
    'OTHER NATIVE MEMORY: direct ByteBuffers (used by Netty and NIO, limited by -XX:MaxDirectMemorySize), GC bookkeeping structures and the thread stacks all live outside the heap. Native Memory Tracking (-XX:NativeMemoryTracking=summary, then jcmd <pid> VM.native_memory) shows how much each part uses.',
  ],
  syntax: {
    code: `# Heap: start at 512 MB, never grow above 2 GB
java -Xms512m -Xmx2g -jar app.jar

# Thread stack size (per thread), e.g. for deep recursion
java -Xss2m -jar app.jar

# Cap Metaspace (class metadata, native memory)
java -XX:MaxMetaspaceSize=256m -jar app.jar

# In containers: size the heap as a % of the container limit
java -XX:MaxRAMPercentage=75.0 -jar app.jar

# Write a heap dump file when the heap runs out
java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp -jar app.jar`,
    note: 'Inside a program, Runtime.getRuntime().maxMemory() / totalMemory() / freeMemory() report heap sizes, but the numbers differ from machine to machine, so this lesson does not print them.',
  },
  example: {
    title: 'Shared heap vs per-thread stacks, and the two classic errors',
    code: `public class MemoryAreas {
    static int depth = 0;                      // class data, shared
    static final int[] shared = new int[2];    // one array on the heap

    static void recurse() {
        depth++;                               // each call pushes a new frame
        recurse();
    }

    public static void main(String[] args) throws InterruptedException {
        Runnable work = () -> {
            int local = 0;                     // lives in THIS thread's frame
            for (int i = 0; i < 1000; i++) local++;
            int slot = Thread.currentThread().getName().equals("T1") ? 0 : 1;
            shared[slot] = local;              // write into the shared heap array
        };
        Thread t1 = new Thread(work, "T1");
        Thread t2 = new Thread(work, "T2");
        t1.start(); t2.start();
        t1.join();  t2.join();
        System.out.println("Each thread counted its own local: "
                + shared[0] + " and " + shared[1]);

        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("Caught " + e.getClass().getSimpleName());
            System.out.println("Frames pushed before overflow > 1000? " + (depth > 1000));
        }

        try {
            int[] huge = new int[Integer.MAX_VALUE];
        } catch (OutOfMemoryError e) {
            System.out.println("Caught OutOfMemoryError: " + e.getMessage());
        }
        System.out.println("main thread is still alive");
    }
}`,
    output: `Each thread counted its own local: 1000 and 1000
Caught StackOverflowError
Frames pushed before overflow > 1000? true
Caught OutOfMemoryError: Requested array size exceeds VM limit
main thread is still alive`,
    lineByLine: [
      { lines: '2', text: 'A static field. Its description (name, type) is class metadata in Metaspace; in HotSpot (Java 8+) the value itself is stored with the Class object in the heap. Every thread sees the same depth.' },
      { lines: '3', text: 'The array object is created on the heap once. The static field shared holds a reference to it, so both threads can reach the same array.' },
      { lines: '5-8', text: 'recurse() calls itself with no base case. Each call pushes a new frame on the current thread\'s stack and nothing is ever popped.' },
      { lines: '11-16', text: 'The lambda body runs once in each thread. Its variable local lives in the local variable array of a frame on that thread\'s OWN stack, so the two threads cannot disturb each other\'s counter.' },
      { lines: '14-15', text: 'Each thread writes its result into a different slot of the shared heap array. Writing different slots and then join()-ing keeps the output deterministic.' },
      { lines: '17-20', text: 'Creating a Thread object puts it on the heap; start() makes the JVM allocate a new stack (size -Xss) and PC register for it. join() waits for both threads to finish, which also makes their writes visible to main.' },
      { lines: '21-22', text: 'Both counts are 1000: each thread had a private stack frame. Prints "Each thread counted its own local: 1000 and 1000".' },
      { lines: '24-29', text: 'The main thread\'s stack fills up with recurse() frames until the JVM throws StackOverflowError. The exact depth depends on -Xss and the frame size, so we only print the reliable fact that it is more than 1000.' },
      { lines: '26', text: 'Catching an Error is normally bad practice. We do it here only to show that once the error unwinds the stack, all those frames are popped and main can continue.' },
      { lines: '31-35', text: 'Asking for an array with Integer.MAX_VALUE elements is bigger than HotSpot ever allows for one array, so it throws OutOfMemoryError straight away with the message "Requested array size exceeds VM limit". A normal heap exhaustion would say "Java heap space", but how much memory that needs depends on the machine.' },
      { lines: '36', text: 'Both errors were thrown and caught in this thread, so the JVM is still running.' },
    ],
  },
  execution: [
    'JVM starts: it reserves the heap (initial size -Xms), Metaspace, and the code cache, then creates the main thread with its own stack and PC register.',
    'MemoryAreas is loaded: its metadata goes into Metaspace. Static initialization creates the int[2] array in Eden and sets depth = 0.',
    'main() gets frame #1 on the main thread\'s stack. The lambda object and the two Thread objects are allocated on the heap.',
    't1.start() and t2.start(): the JVM creates two new native threads, each with its own stack and PC register. In each one the lambda gets a frame with its own local and i.',
    'Each thread counts to 1000 in its own frame and writes into its own slot of the shared heap array, then its stack is freed when the thread ends.',
    'main waits at join() for both, then prints "1000 and 1000".',
    'recurse() pushes frame after frame on the main stack. When the stack (fixed size from -Xss) is full, the JVM throws StackOverflowError. It travels up and pops every recurse() frame until the catch block in main is reached.',
    'new int[Integer.MAX_VALUE] is rejected before any allocation because it is above the VM\'s array size limit, so OutOfMemoryError is thrown with that message and caught.',
    'main prints the last line, returns, and the JVM exits.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'JVM runtime data areas (HotSpot, Java 8+)',
    ascii: `┌──────────────────────────────── JVM PROCESS ─────────────────────────────────┐
│                                                                              │
│  SHARED BY ALL THREADS                                                       │
│  ┌──────────────────────────── HEAP (-Xms / -Xmx) ────────────────────────┐  │
│  │  YOUNG GENERATION                         │  OLD GENERATION            │  │
│  │  ┌──────────────────┬────────┬────────┐   │  ┌──────────────────────┐  │  │
│  │  │      EDEN        │   S0   │   S1   │   │  │ long-lived objects   │  │  │
│  │  │ new objects here │ (from) │  (to)  │ ──┼─▶│ caches, singletons   │  │  │
│  │  └──────────────────┴────────┴────────┘   │  └──────────────────────┘  │  │
│  │   minor GC: Eden + S0 ──copy──▶ S1        │   promoted after N GCs     │  │
│  │   statics + String pool live here (8+)    │                            │  │
│  └───────────────────────────────────────────┴────────────────────────────┘  │
│   OOM: "Java heap space"                                                     │
│                                                                              │
│  NATIVE MEMORY (outside the heap)                                            │
│  ┌───────────────────────────────┐  ┌──────────────────────────────────┐     │
│  │ METASPACE (MaxMetaspaceSize)  │  │ CODE CACHE (JIT machine code)    │     │
│  │ class metadata, bytecode,     │  │ ReservedCodeCacheSize            │     │
│  │ runtime constant pool         │  │ full → "Compiler has been        │     │
│  │ OOM: "Metaspace"              │  │         disabled"                │     │
│  └───────────────────────────────┘  └──────────────────────────────────┘     │
│                                                                              │
│  PER THREAD (created with each platform thread)                              │
│  ┌─── Thread main ────────┐  ┌─── Thread T1 ──────────┐  ┌─── Thread T2 ───┐ │
│  │ PC register            │  │ PC register            │  │ PC register     │ │
│  │ JVM STACK (-Xss)       │  │ JVM STACK              │  │ JVM STACK       │ │
│  │ ┌────────────────────┐ │  │ ┌────────────────────┐ │  │ ┌─────────────┐ │ │
│  │ │ recurse()  ◀── top │ │  │ │ lambda frame       │ │  │ │ lambda frame│ │ │
│  │ │ locals | operands  │ │  │ │ locals: local, i   │ │  │ │ local, i    │ │ │
│  │ ├────────────────────┤ │  │ │ operand stack      │ │  │ └─────────────┘ │ │
│  │ │ main()             │ │  │ └────────────────────┘ │  │                 │ │
│  │ │ locals: args, t1.. │ │  │                        │  │                 │ │
│  │ └────────────────────┘ │  │ Native method stack    │  │ Native method   │ │
│  │ too deep → SOE         │  │                        │  │ stack           │ │
│  └────────────────────────┘  └────────────────────────┘  └─────────────────┘ │
│   SOE = StackOverflowError (one thread's stack is full)                      │
└──────────────────────────────────────────────────────────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Saying "PermGen space" errors still happen in modern Java and fixing them with -XX:MaxPermSize.', fix: 'PermGen was removed in Java 8. The flag is ignored (with a warning). Class metadata now lives in Metaspace; the error to look for is "OutOfMemoryError: Metaspace" and the flag is -XX:MaxMetaspaceSize.' },
    { mistake: 'Fixing every OutOfMemoryError by raising -Xmx.', fix: 'Read the message first. "Java heap space" may be a leak (take a heap dump and analyse it in Eclipse MAT). "Metaspace" points to class loading (redeploys, generated proxies). "unable to create native thread" means too many threads or too little native memory. -Xmx fixes only the first, and only when it is not a leak.' },
    { mistake: 'Setting -Xmx equal to the container memory limit (e.g. -Xmx2g in a 2 GB pod).', fix: 'The JVM also needs Metaspace, thread stacks, code cache, GC structures and direct buffers. Leave headroom: use -XX:MaxRAMPercentage=70–75 or an -Xmx well below the limit. Modern JVMs are container-aware and read the cgroup limit.' },
    { mistake: 'Raising -Xss for everyone to "fix" a StackOverflowError.', fix: 'Usually the real cause is infinite recursion (a missing base case, or toString()/equals()/JSON serialisation of two entities that reference each other). Fix the code. A bigger -Xss also multiplies memory per thread.' },
    { mistake: 'Believing each thread has its own heap, or that the stack holds objects.', fix: 'There is one heap, shared by all threads. A stack holds only primitives and references in frames. (TLABs are private slices of Eden used for fast allocation, but objects in them are still normal shared heap objects.)' },
  ],
  realTimeUsage: [
    'Spring Boot services in Kubernetes are typically started with -XX:MaxRAMPercentage (the JVM is container-aware since Java 10, backported to 8u191) instead of a hard-coded -Xmx, so the heap scales with the pod limit.',
    'Production JVMs run with -XX:+HeapDumpOnOutOfMemoryError so that when a "Java heap space" error happens the dump can be analysed in Eclipse MAT or VisualVM to find the leaking object graph.',
    'Apps that generate a lot of classes at runtime (Spring AOP/CGLIB proxies, Hibernate bytecode enhancement, Groovy scripts) and app servers with frequent hot redeploys are the usual source of "OutOfMemoryError: Metaspace". Teams cap it with -XX:MaxMetaspaceSize so the leak shows up early instead of eating all the host memory.',
    'StackOverflowError in Spring/JPA apps is very often caused by bidirectional @OneToMany/@ManyToOne entities whose Lombok @ToString/@EqualsAndHashCode, or Jackson serialisation, call each other forever. The fix is @ToString.Exclude or @JsonManagedReference/@JsonBackReference, or returning DTOs instead of entities.',
    'Thread-per-request servers (classic Tomcat with 200 threads) reserve a stack for every thread. Java 21 virtual threads (spring.threads.virtual.enabled=true in Spring Boot 3.2+) keep their small, growable stacks on the heap, so thousands of concurrent requests no longer need thousands of 1 MB platform stacks.',
  ],
  interview: [
    {
      q: 'Explain the JVM memory areas. Which are shared and which are per thread?',
      a: 'Shared: the heap (all objects and arrays, split in HotSpot into young (Eden, S0, S1) and old generations) and the method area, which HotSpot implements as Metaspace in native memory since Java 8 (class metadata, bytecode, runtime constant pool). Per thread: the JVM stack (one frame per method call holding local variables and the operand stack), the PC register (current instruction) and the native method stack. HotSpot also has a shared code cache for JIT-compiled code. Because stacks are private, local variables are thread-safe; heap objects can be accessed by several threads and need synchronisation.',
      followUps: ['Where are static variables stored in Java 8+?', 'What is inside a stack frame?', 'What is a TLAB?'],
    },
    {
      q: 'Why was PermGen replaced by Metaspace?',
      a: 'PermGen was a fixed-size part of the heap for class metadata and interned strings. It was hard to size: apps that loaded many classes or redeployed often hit "OutOfMemoryError: PermGen space". Java 8 (JEP 122) removed it. Class metadata moved to Metaspace in native memory, which grows on demand (cap it with -XX:MaxMetaspaceSize), and interned strings and static fields moved into the normal heap. It also helped the merge of the JRockit and HotSpot JVMs, because JRockit never had a PermGen.',
      followUps: ['Can you still get an OutOfMemoryError in Metaspace? How?', 'What is a class loader leak?'],
    },
    {
      q: 'Your service crashes with OutOfMemoryError. How do you approach it?',
      a: 'First read the exact message. "Java heap space" or "GC overhead limit exceeded": get a heap dump (-XX:+HeapDumpOnOutOfMemoryError or jcmd <pid> GC.heap_dump), open it in Eclipse MAT, look at the dominator tree and the path to GC roots to find what is holding memory (often a static map, a cache with no eviction or a huge query result). If it is just under-provisioned, raise -Xmx. "Metaspace": look for class loader leaks or runaway proxy generation. "unable to create native thread": too many threads or a ulimit/native memory limit; use a bounded pool or virtual threads. "Direct buffer memory": check NIO/Netty buffers and -XX:MaxDirectMemorySize. If the container is killed with no Java error at all, it is native memory outside the heap: lower -Xmx or MaxRAMPercentage and use Native Memory Tracking.',
      followUps: ['What is the difference between an OOM inside the JVM and the pod being OOMKilled?', 'What does GC overhead limit exceeded mean?'],
    },
    {
      q: 'What do -Xms, -Xmx, -Xss and -XX:MaxMetaspaceSize control?',
      a: '-Xms is the initial heap size and -Xmx the maximum heap size. Servers often set them equal to avoid resizing pauses and to claim the memory up front. -Xss is the stack size for each thread (for example 1 MB); it limits recursion depth, and the total is multiplied by the number of threads. -XX:MaxMetaspaceSize caps the native memory used for class metadata, which is unlimited by default. None of these limits the code cache, direct memory or GC overhead, so total process memory is always more than -Xmx.',
      followUps: ['What happens if you set -Xss very small?', 'Why might you set -Xms equal to -Xmx?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JVM memory area is shared by ALL threads and stores objects created with new?',
      options: ['JVM Stack', 'PC Register', 'Heap', 'Native Method Stack'], answer: 2,
      explanation: 'There is one heap per JVM, shared by every thread. All objects and arrays live there.',
      whyWrong: ['Every thread has its own stack, and it holds frames, not objects.', 'Each thread has its own PC register holding the current instruction address.', '', 'The native method stack is per thread and is used for JNI calls.'],
    },
    {
      difficulty: 'BASIC', question: 'In Java 8, PermGen was replaced by which area?',
      options: ['Metaspace', 'Code Cache', 'Survivor space', 'Old generation'], answer: 0,
      explanation: 'Java 8 removed PermGen. Class metadata now lives in Metaspace, which uses native memory and grows on demand.',
      whyWrong: ['', 'The code cache holds JIT-compiled machine code; it existed before Java 8 too.', 'Survivor spaces are part of the young generation in the heap.', 'The old generation holds long-lived objects, not class metadata.'],
    },
    {
      difficulty: 'BASIC', question: 'Which flag sets the MAXIMUM heap size?',
      options: ['-Xss', '-Xms', '-XX:MaxMetaspaceSize', '-Xmx'], answer: 3,
      explanation: '-Xmx sets the maximum heap; -Xms sets the initial heap.',
      whyWrong: ['-Xss is the per-thread stack size.', '-Xms is the initial (starting) heap size.', 'This caps Metaspace, which is outside the heap.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this runs?',
      code: `public class Loop {
    static int count(int n) {
        return count(n + 1);
    }
    public static void main(String[] args) {
        System.out.println(count(0));
    }
}`,
      options: ['It prints a very large number', 'java.lang.StackOverflowError', 'OutOfMemoryError: Java heap space', 'It runs forever without any error'], answer: 1,
      explanation: 'Each call adds a frame to the thread\'s stack and no call ever returns. When the fixed-size stack is full, the JVM throws StackOverflowError.',
      whyWrong: ['count never returns, so nothing is printed.', '', 'No objects are allocated; the stack, not the heap, runs out.', 'The stack has a fixed size (-Xss), so it fails quickly. (In theory a JIT could turn tail calls into a loop, but HotSpot does not do that.)'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In HotSpot with a generational collector, where is a newly created small object normally allocated first?',
      options: ['Old generation', 'Survivor space S1', 'Eden space', 'Metaspace'], answer: 2,
      explanation: 'New objects are allocated in Eden (usually inside the thread\'s TLAB). Survivors of a minor GC are copied to a survivor space, and long-lived ones are promoted to old.',
      whyWrong: ['Objects reach the old generation by promotion (or when they are very large), not by default.', 'Survivor spaces receive objects that survived a minor GC.', '', 'Metaspace holds class metadata, never ordinary objects.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about the PC register is correct?',
      options: ['There is one per thread, holding the address of the current bytecode instruction', 'It is shared by all threads and counts how many objects were created', 'It stores the values of local variables', 'It is part of the heap'], answer: 0,
      explanation: 'Each thread has its own PC register so it can pause and resume at the exact instruction. Its value is undefined while a native method runs.',
      whyWrong: ['', 'It is per thread and has nothing to do with counting objects.', 'Local variables are in the local variable array of a stack frame.', 'It is a tiny per-thread area, not part of the heap.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this print?',
      code: `public class Q {
    static int count(int n) { return count(n + 1); }
    public static void main(String[] args) {
        try { count(0); }
        catch (StackOverflowError e) {
            System.out.println(e instanceof VirtualMachineError);
            System.out.println(e instanceof Error);
        }
    }
}`,
      options: ['false, then true', 'true, then false', 'Compilation error', 'true, then true'], answer: 3,
      explanation: 'StackOverflowError and OutOfMemoryError both extend VirtualMachineError, which extends Error. They are not Exceptions; writing e instanceof Exception here would not even compile.',
      whyWrong: ['StackOverflowError extends VirtualMachineError.', 'Every VirtualMachineError is an Error.', 'Catching an Error is legal (though rarely a good idea).', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'An app server redeploys a web app 50 times without restarting. Each time, an old class loader stays referenced by a leftover thread. Which error is most likely in the end?',
      options: ['StackOverflowError', 'OutOfMemoryError: Metaspace', 'ClassCastException', 'OutOfMemoryError: Requested array size exceeds VM limit'], answer: 1,
      explanation: 'Each leaked class loader keeps all the classes it loaded, and their metadata stays in Metaspace. After enough redeploys Metaspace (or MaxMetaspaceSize) is used up. This is the classic class loader leak.',
      whyWrong: ['Nothing here makes a call chain too deep.', '', 'Leaked loaders waste memory; they do not cause cast failures on their own.', 'That message only appears when one array request is bigger than the VM limit.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Boot pod has a 1 GB memory limit and is started with -Xmx1g. It gets OOMKilled by Kubernetes, but no Java OutOfMemoryError is logged. Why?',
      options: ['The heap leaked', 'The JVM process also uses native memory (Metaspace, thread stacks, code cache, GC structures, direct buffers) beyond -Xmx, so the process exceeds the container limit', 'Kubernetes ignores -Xmx', 'Spring Boot always uses double the configured heap'], answer: 1,
      explanation: 'Total JVM memory = heap + non-heap native memory. With the heap allowed to use the whole limit, the process grows past 1 GB and the kernel kills it before the JVM can report anything. Use -XX:MaxRAMPercentage=70–75 or a smaller -Xmx.',
      whyWrong: ['A heap leak would end with OutOfMemoryError: Java heap space inside the JVM.', '', 'Kubernetes does not read JVM flags at all; it limits the whole process.', 'There is no such rule.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A team creates 10,000 platform threads and gets "OutOfMemoryError: unable to create native thread", even though the heap is mostly empty. What is the best explanation and fix?',
      options: ['The heap is too small; raise -Xmx', 'Metaspace is full; raise MaxMetaspaceSize', 'Each platform thread needs its own native stack (-Xss) and an OS thread; use a bounded pool or Java 21 virtual threads', 'The PC register overflowed; lower -Xss to 0'], answer: 2,
      explanation: 'Thread stacks are native memory outside the heap, and the OS limits thread counts. Bound the pool, or use virtual threads, whose small stacks are kept on the heap and grow only as needed.',
      whyWrong: ['The heap is not involved; raising -Xmx even takes memory away from the native side.', 'Thread creation does not use Metaspace.', '', 'PC registers do not overflow, and -Xss cannot be 0.'],
    },
  ],
  keyDefinitions: [
    { term: 'Heap', meaning: 'Shared runtime area holding all objects and arrays; managed by the garbage collector; sized by -Xms/-Xmx.' },
    { term: 'Eden / Survivor (S0, S1)', meaning: 'Young-generation spaces: new objects go to Eden; objects that survive a minor GC are copied between the two survivor spaces.' },
    { term: 'Old generation', meaning: 'Heap area for long-lived objects promoted from the young generation.' },
    { term: 'Metaspace', meaning: 'Native-memory area (Java 8+) holding class metadata; replaced PermGen; capped with -XX:MaxMetaspaceSize.' },
    { term: 'Stack frame', meaning: 'Per-call block on a thread\'s stack with the local variable array and operand stack; popped when the method ends.' },
    { term: 'PC register', meaning: 'Per-thread pointer to the bytecode instruction currently being executed.' },
    { term: 'Code cache', meaning: 'HotSpot native-memory area storing JIT-compiled machine code.' },
    { term: 'TLAB', meaning: 'Thread-Local Allocation Buffer: a private slice of Eden that lets a thread allocate objects without locking.' },
  ],
  importantNotes: [
    'Shared: heap, Metaspace (method area), code cache. Per thread: JVM stack, PC register, native method stack.',
    'Java 8+: static variables and the String pool are in the heap; class metadata is in Metaspace.',
    'StackOverflowError = one thread\'s stack is too deep. OutOfMemoryError = an area ran out; the message tells you which.',
    'Total JVM memory is always more than -Xmx.',
    'The generation layout (Eden/S0/S1/Old) describes HotSpot\'s generational collectors; G1 uses regions with the same roles. The JVM specification itself only requires "a heap".',
  ],
  quickRevision: [
    'Heap = objects (young: Eden + S0 + S1, old). Metaspace = classes. Stack = frames. PC = current instruction.',
    '-Xms/-Xmx heap, -Xss stack per thread, -XX:MaxMetaspaceSize class metadata, -XX:MaxRAMPercentage for containers.',
    '"Java heap space" → heap. "Metaspace" → class metadata. "unable to create native thread" → threads/native memory. StackOverflowError → recursion depth.',
    'Frame = local variable array + operand stack + constant pool reference.',
    'PermGen is gone since Java 8.',
  ],
}
