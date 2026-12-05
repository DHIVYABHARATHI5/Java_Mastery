import type { Lesson } from '../types'

export const compileTimeAndRuntimePolymorphism: Lesson = {
  slug: 'm2-compile-time-and-runtime-polymorphism',
  readMinutes: 22,
  kidExplanation:
    'Imagine planning a school trip. Some things are decided the night before, when you pack your bag: "I will take the blue water bottle." That never changes on the day. Other things are decided only when you reach the place: "Which ride should I go on?" depends on what is actually there. Java works the same way. Some choices are made early, by the compiler, while it reads your code (compile time). Other choices are made late, by the JVM, while the program is running and it can see the real object (runtime).',
  simplerExplanation:
    'Think of a letter with an address written on the envelope. The post office sorts it by the address on the envelope. That is decided before anyone opens it (compile time: the compiler only reads the "label", the reference type). But when the letter is opened, what it actually says depends on what is inside (runtime: the JVM looks at the real object). Another example: a restaurant menu says "Today\'s special". The menu was printed in the morning (fixed), but what you actually get depends on what the chef cooks when you order (decided at runtime).',
  definition:
    'Compile-time (static) polymorphism is when the method to call is chosen by the compiler, using the declared (reference) types. Method overloading is resolved this way, and so are static, private and final methods and all field accesses (static or early binding). Runtime (dynamic) polymorphism is when the JVM chooses the method while the program runs, using the actual object\'s class. Overridden instance methods are dispatched this way (dynamic or late binding, also called dynamic method dispatch).',
  why: [
    'It explains "surprising" outputs that interviewers love: why a field prints the parent value, why a static method ignores the object, why an overload with a more specific parameter is not chosen.',
    'Knowing what is fixed at compile time and what is decided at runtime helps you predict code behaviour without running it.',
    'It explains framework behaviour: Spring proxies and Hibernate lazy-loading proxies work only because instance method calls are dynamically dispatched.',
    'It connects Java code to the JVM: bytecode instructions (invokevirtual, invokestatic, invokespecial, invokeinterface) and method tables.',
  ],
  realWorld: {
    title: 'A call centre with a fixed menu and a live agent',
    text: 'When you call customer care, the IVR menu ("press 1 for billing, 2 for technical support") was recorded long before your call. Pressing 1 always goes to "billing". That is compile time: the choice depends only on what you pressed (the declared types), not on who you are. But WHICH billing agent picks up, and how they handle you, is decided live when the call connects. That is runtime: the actual object answering the call decides what happens.',
  },
  internal: [
    'Step 1, at compile time: javac looks at the reference type of the target and the declared types of the arguments, and picks ONE method signature (this is where overload resolution happens). It writes that signature into the bytecode, e.g. "invokevirtual Parent.greet:()V". After this, the signature never changes.',
    'Step 2, at runtime: for invokevirtual and invokeinterface the JVM takes the real object on the heap, looks at its class, and finds the implementation of that exact signature, starting from the object\'s class and moving up the hierarchy. If the child overrides it, the child\'s code runs.',
    'Bytecode instructions (check with javap -c): invokestatic for static methods (bound at compile time); invokespecial for constructors and super.method() calls (exact target, no dispatch); invokevirtual for normal instance methods on a class type; invokeinterface for calls through an interface type. Since Java 11, javac emits invokevirtual even for private methods called inside their own class, but because private methods cannot be overridden the target is still effectively fixed.',
    'HotSpot implements fast dispatch with a virtual method table (vtable) per class: an array of method pointers where an overriding method takes the same slot as the method it overrides. A virtual call becomes "load object\'s class, load slot N, jump". Interface calls use a similar itable. The JVM specification does not require vtables; it is an implementation technique.',
    'The JIT compiler often removes even this small cost. If only one implementation has been seen at a call site (monomorphic), HotSpot can inline it directly, guarded by a cheap type check, and deoptimise if a new subclass appears later. That is why virtual calls are rarely a performance concern.',
    'Fields are NOT polymorphic. A field access is compiled as getfield Parent.name, using the reference type. If a child declares a field with the same name, it hides the parent field; both exist in the object. Same for static methods: the class named at compile time wins (method hiding).',
    'Overloading and overriding combine: first the compiler picks the signature using the reference type (only methods visible in that type count), then the JVM picks the implementation of that signature using the object type. A more specific overload that exists only in the child is never considered through a parent reference.',
    'Because dispatch is dynamic even inside constructors, a parent constructor that calls an overridable method will run the child\'s version before the child\'s fields are initialised. Avoid calling overridable methods from constructors.',
  ],
  syntax: {
    code: `// COMPILE TIME (static binding): decided by declared types
calc.add(2, 3);           // overloading: compiler picks add(int,int)
Utils.format(x);          // static method   → invokestatic
ref.name;                 // field access    → getfield on reference type
super.greet();            // super call      → invokespecial

// RUNTIME (dynamic binding): decided by the object on the heap
Parent ref = new Child();
ref.greet();              // overridden method → invokevirtual
                          // JVM runs Child.greet()

// See it yourself:
//   javac BindingDemo.java
//   javap -c BindingDemo`,
    note: 'Compiler picks the signature; JVM picks the implementation (only for overridable instance methods).',
  },
  example: {
    title: 'Static vs dynamic binding side by side',
    code: `class Parent {
    String name = "Parent field";

    void greet() {
        System.out.println("Parent.greet()");
    }

    static void info() {
        System.out.println("Parent.info()");
    }
}

class Child extends Parent {
    String name = "Child field";

    @Override
    void greet() {
        System.out.println("Child.greet()");
    }

    static void info() {
        System.out.println("Child.info()");
    }
}

public class BindingDemo {
    static void print(Parent p) {
        System.out.println("print(Parent)");
    }

    static void print(Child c) {
        System.out.println("print(Child)");
    }

    public static void main(String[] args) {
        Parent ref = new Child();

        ref.greet();
        print(ref);
        print((Child) ref);
        System.out.println(ref.name);
        System.out.println(((Child) ref).name);
        Parent.info();
        Child.info();
    }
}`,
    output: `Child.greet()
print(Parent)
print(Child)
Parent field
Child field
Parent.info()
Child.info()`,
    lineByLine: [
      { lines: '1-2', text: 'Parent has a field called name.' },
      { lines: '4-6', text: 'An instance method that Child will override.' },
      { lines: '8-10', text: 'A static method: bound at compile time, can only be hidden.' },
      { lines: '13-14', text: 'Child declares ANOTHER field called name. It hides Parent.name; the object now holds both fields.' },
      { lines: '16-19', text: 'Overrides greet(). This is the method that runtime dispatch will find.' },
      { lines: '21-23', text: 'Static method with the same signature: hides Parent.info(), does not override it.' },
      { lines: '27-33', text: 'Two overloads of print(). The compiler must choose between them using declared argument types.' },
      { lines: '36', text: 'Reference type Parent, object type Child.' },
      { lines: '38', text: 'Dynamic binding: compiled as invokevirtual Parent.greet, but at runtime the JVM sees a Child object and runs Child.greet().' },
      { lines: '39', text: 'Static binding: the declared type of ref is Parent, so the compiler picks print(Parent), even though the object is a Child.' },
      { lines: '40', text: 'The cast changes the compile-time type to Child, so the compiler picks print(Child).' },
      { lines: '41', text: 'Fields are not polymorphic: compiled as getfield Parent.name, so "Parent field" is printed.' },
      { lines: '42', text: 'With a cast to Child, the access is compiled as getfield Child.name: "Child field".' },
      { lines: '43-44', text: 'Static methods called by class name: invokestatic, each class\'s own version runs.' },
    ],
  },
  execution: [
    'javac compiles main() and fixes every choice it can. Running javap -c BindingDemo on this exact code shows: invokevirtual Parent.greet:()V, invokestatic print:(LParent;)V, checkcast Child + invokestatic print:(LChild;)V, getfield Parent.name, checkcast Child + getfield Child.name, invokestatic Parent.info:()V, invokestatic Child.info:()V.',
    'At runtime, new Child() creates one object on the heap that contains both name fields ("Parent field" and "Child field").',
    'invokevirtual Parent.greet: the JVM loads the object\'s class (Child), finds greet() in Child\'s method table, and runs it → "Child.greet()".',
    'invokestatic print(Parent): no runtime decision; the compiler already chose it → "print(Parent)".',
    'checkcast Child succeeds (the object really is a Child), then print(Child) runs → "print(Child)".',
    'getfield Parent.name reads the parent\'s slot → "Parent field". After the cast, getfield Child.name reads the child\'s slot → "Child field".',
    'invokestatic Parent.info and Child.info run their own class\'s method → "Parent.info()", "Child.info()".',
  ],
  diagram: {
    title: 'Two-step method selection: compiler picks the signature, JVM picks the body',
    ascii: `  SOURCE:   Parent ref = new Child();   ref.greet();
                                          │
  ┌───────────── COMPILE TIME (javac) ────┼──────────────────────────────┐
  │ look at REFERENCE type: Parent        ▼                              │
  │ overload resolution → signature greet()                              │
  │ emit bytecode:  invokevirtual  Parent.greet:()V                      │
  └──────────────────────────────────────┬───────────────────────────────┘
                                         │
  ┌────────────── RUNTIME (JVM) ─────────┼───────────────────────────────┐
  │ look at OBJECT on heap  →  class Child                               │
  │                                                                      │
  │   Parent vtable                 Child vtable                         │
  │   ┌────┬────────────────┐       ┌────┬────────────────┐              │
  │   │ 0  │ Object methods │       │ 0  │ Object methods │              │
  │   │ .. │ ...            │       │ .. │ ...            │              │
  │   │ 5  │ Parent.greet   │       │ 5  │ Child.greet  ◀─┼── same slot, │
  │   └────┴────────────────┘       └────┴────────────────┘   overridden │
  │                                                                      │
  │ jump to slot 5 of Child  →  prints "Child.greet()"                   │
  └──────────────────────────────────────────────────────────────────────┘

  STATIC binding : overloads, static, private, final methods, fields, super.m()
  DYNAMIC binding: overridable instance methods (invokevirtual / invokeinterface)
  (slot numbers are illustrative)`,
  },
  mistakes: [
    { mistake: 'Expecting ref.name to print the child field because the object is a Child.', fix: 'Fields are bound to the reference type. Do not declare same-named fields in subclasses; make fields private and expose them through overridable getters.' },
    { mistake: 'Expecting print(ref) to choose print(Child) because the object is a Child.', fix: 'Overload choice uses declared types only. Cast the argument, or replace the overloads with one overridden method on the object (double dispatch / visitor pattern if needed).' },
    { mistake: 'Calling an overridable method from a constructor.', fix: 'The child\'s override runs before the child\'s fields are set, so it sees default values (0, null). Call only private or final methods from constructors.' },
    { mistake: 'Believing static methods are "overridden" because the child has the same signature.', fix: 'It is hiding. The class named at compile time wins. Always call static methods as ClassName.method().' },
    { mistake: 'Making methods final "for performance".', fix: 'The JIT already inlines monomorphic virtual calls. Use final for design reasons (preventing overriding), not speed.' },
  ],
  realTimeUsage: [
    'Spring AOP (@Transactional, @Cacheable, @Async) depends on runtime binding: your bean is replaced by a proxy, and the call controller → service.save() is dynamically dispatched to the proxy, which starts a transaction and then calls your method.',
    'Hibernate lazy loading: employee.getDepartment() may return a proxy subclass of Department. Calling department.getName() is dispatched at runtime to the proxy, which loads the row on first access. Accessing a field directly would bypass the proxy, which is one reason JPA entities should use getters.',
    'Overload resolution at compile time is visible in SLF4J and JdbcTemplate calls: the compiler decides between log.info(String, Object) and log.info(String, Object...) based on the argument count.',
    'Mockito mocks are runtime subclasses (or instrumented classes) whose overridden methods return stubbed values. Static and final methods historically could not be mocked for this reason; newer Mockito uses the inline mock maker (default since Mockito 5) to work around it with bytecode instrumentation.',
    'In production debugging, javap -c and stack traces help confirm which method was actually bound, for example when a static utility method "ignores" a subclass.',
  ],
  interview: [
    {
      q: 'What is the difference between compile-time and runtime polymorphism?',
      a: 'Compile-time polymorphism (static binding) is resolved by the compiler using reference and argument types. Method overloading is the main example; static, private and final methods and field accesses are also statically bound. Runtime polymorphism (dynamic binding) is resolved by the JVM using the actual object\'s class; it applies to overridden instance methods called through a parent or interface reference. Static binding is fixed in the bytecode; dynamic binding uses invokevirtual / invokeinterface and the object\'s method table.',
      followUps: ['Why is overloading not considered "true" runtime polymorphism?', 'Is a final method call statically or dynamically bound?'],
    },
    {
      q: 'How does the JVM decide which overridden method to call?',
      a: 'The compiler records a symbolic reference such as invokevirtual Parent.greet:()V. At runtime the JVM reads the receiver object\'s class and selects the method with that name and descriptor, searching from that class upward. HotSpot speeds this up with a vtable: each class has a table of method pointers where overrides reuse the parent\'s slot, so dispatch is just an indexed lookup. The JIT can go further and inline the target when the call site is monomorphic.',
      followUps: ['What is the difference between invokevirtual, invokespecial, invokestatic and invokeinterface?', 'What is an inline cache?'],
    },
    {
      q: 'Are fields polymorphic in Java? What about static methods?',
      a: 'No. Both are resolved at compile time using the reference type. If Parent and Child both declare a field name, ((Parent) child).name gives the parent value; this is field hiding. Similarly, static methods with the same signature are hidden, and the class used at compile time decides which runs. Only instance methods are overridden and dispatched at runtime.',
      followUps: ['How would you make the child value visible through a parent reference?', 'Why is calling a static method on an instance reference considered bad style?'],
    },
    {
      q: 'Given P with m(Object), and C extends P with m(Object) overridden plus a new m(String): P p = new C(); p.m("hi"); what prints and why?',
      a: 'C\'s m(Object) runs. At compile time javac only sees type P, where the only candidate is m(Object), so it fixes the signature m(Object). At runtime the JVM dispatches that signature on the actual C object and runs C.m(Object). The more specific C.m(String) is never considered, because overload resolution happened against P. Casting, ((C) p).m("hi"), would call m(String).',
      followUps: ['How does the visitor pattern solve this (double dispatch)?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'When is method overloading resolved?',
      options: ['At compile time', 'At runtime', 'During class loading', 'During garbage collection'], answer: 0,
      explanation: 'The compiler picks the overload using the declared argument types and writes the chosen signature into the bytecode.',
      whyWrong: ['', 'Runtime dispatch is for overridden methods.', 'Class loading does not choose methods.', 'GC is unrelated to method selection.'],
    },
    {
      difficulty: 'BASIC', question: 'Runtime polymorphism is also called...',
      options: ['Static binding', 'Early binding', 'Dynamic method dispatch', 'Method hiding'], answer: 2,
      explanation: 'The JVM dispatches the call dynamically to the object\'s implementation, so it is called dynamic method dispatch or late binding.',
      whyWrong: ['Static binding is compile-time.', 'Early binding is another name for static binding.', '', 'Method hiding is about static methods, which are statically bound.'],
    },
    {
      difficulty: 'BASIC', question: 'Which methods are always bound at compile time?',
      options: ['Public instance methods', 'Overridden methods', 'Abstract methods', 'static, private and final methods'], answer: 3,
      explanation: 'These cannot be overridden, so there is nothing to decide at runtime.',
      whyWrong: ['Non-final public instance methods are dynamically bound.', 'Overridden methods are the very definition of dynamic binding.', 'Abstract methods must be overridden and are dispatched at runtime.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class P { int x = 10; }
class C extends P { int x = 20; }

P p = new C();
System.out.println(p.x);`,
      options: ['20', '10', 'Compilation error', '30'], answer: 1,
      explanation: 'Fields are not polymorphic. p.x is compiled against the reference type P, so P\'s field (10) is read.',
      whyWrong: ['That would require dynamic binding of fields, which Java does not do.', '', 'Declaring a field with the same name (field hiding) is legal.', 'Fields are not added together.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void m(Object o) { System.out.println("Object"); }
static void m(String s) { System.out.println("String"); }

Object o = "hello";
m(o);`,
      options: ['String', 'Compilation error', 'Object', 'ClassCastException'], answer: 2,
      explanation: 'Overload resolution uses the declared type of the argument (Object), not the runtime type (String).',
      whyWrong: ['The compiler does not know the object is a String.', 'm(Object) is a perfect match, so it compiles.', '', 'No cast happens anywhere.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class P {
    int x = 1;
    int getX() { return x; }
}
class C extends P {
    int x = 2;
    @Override int getX() { return x; }
}

P p = new C();
System.out.println(p.x + " " + p.getX());`,
      options: ['1 2', '2 2', '1 1', '2 1'], answer: 0,
      explanation: 'p.x is a field access, bound to P at compile time → 1. p.getX() is an overridden method, dispatched to C at runtime, and inside C, x means C.x → 2.',
      whyWrong: ['', 'The field access is not polymorphic.', 'The method call is polymorphic.', 'It is the other way round.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed by new C()?',
      code: `class P {
    P() { show(); }
    void show() { System.out.println("P"); }
}
class C extends P {
    int v = 5;
    @Override void show() { System.out.println("C " + v); }
}

new C();`,
      options: ['P', 'C 5', 'Compilation error', 'C 0'], answer: 3,
      explanation: 'P\'s constructor runs first and calls show(). Dispatch is dynamic even here, so C.show() runs, but C\'s field initialiser (v = 5) has not run yet, so v is still 0.',
      whyWrong: ['Dynamic dispatch picks C.show(), even inside P\'s constructor.', 'v = 5 is assigned only after super() returns.', 'Calling an overridable method from a constructor is legal (just dangerous).', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which bytecode instruction does javac emit for super.greet() inside an overriding method?',
      options: ['invokevirtual', 'invokespecial', 'invokestatic', 'invokedynamic'], answer: 1,
      explanation: 'super calls (and constructors) use invokespecial, which calls an exact implementation without virtual dispatch. Otherwise super.greet() would just dispatch back to the child.',
      whyWrong: ['invokevirtual would dispatch to the child\'s override and loop forever.', '', 'invokestatic is for static methods.', 'invokedynamic is used for lambdas and string concatenation, not super calls.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is printed?',
      code: `class P {
    void m(Object o) { System.out.println("P-Object"); }
}
class C extends P {
    @Override void m(Object o) { System.out.println("C-Object"); }
    void m(String s) { System.out.println("C-String"); }
}

P p = new C();
p.m("hi");`,
      options: ['C-String', 'P-Object', 'C-Object', 'Compilation error'], answer: 2,
      explanation: 'Compile time: through type P, only m(Object) is visible, so that signature is fixed. Runtime: the object is a C, so C\'s override of m(Object) runs.',
      whyWrong: ['m(String) exists only in C and is not visible through a P reference.', 'C overrides m(Object), and the object is a C.', '', 'The call is valid: "hi" is an Object.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about the performance of virtual method calls in HotSpot is correct?',
      options: ['Every virtual call searches methods by name in a hash table', 'The JIT can inline monomorphic call sites, so virtual calls are usually very cheap', 'Methods must be final to be inlined', 'Static binding is always ten times faster than dynamic binding'], answer: 1,
      explanation: 'HotSpot uses vtables, inline caches and class hierarchy analysis to devirtualise and inline calls where only one target is seen, deoptimising if that changes.',
      whyWrong: ['Dispatch uses precomputed vtable/itable slots, not name lookups.', '', 'Non-final methods are inlined routinely when the call site is monomorphic.', 'There is no such fixed ratio; after JIT the difference is usually negligible.'],
    },
  ],
  keyDefinitions: [
    { term: 'Static (early) binding', meaning: 'Method or field chosen by the compiler using declared types.' },
    { term: 'Dynamic (late) binding', meaning: 'Method chosen by the JVM at runtime using the actual object\'s class.' },
    { term: 'Dynamic method dispatch', meaning: 'The mechanism that runs the overriding method through a parent reference.' },
    { term: 'vtable', meaning: 'Per-class table of method pointers that HotSpot uses for fast virtual calls; overrides reuse the parent\'s slot.' },
    { term: 'invokevirtual / invokestatic / invokespecial / invokeinterface', meaning: 'Bytecode instructions for instance calls on classes, static calls, constructor/super calls, and calls through interfaces.' },
    { term: 'Field hiding', meaning: 'A subclass field with the same name as a parent field; chosen by the reference type.' },
  ],
  importantNotes: [
    'Compiler picks the signature (reference type); JVM picks the implementation (object type).',
    'Static binding: overloads, static, private, final methods, fields, super calls.',
    'Dynamic binding: overridable instance methods via invokevirtual / invokeinterface.',
    'Fields and static methods are never polymorphic.',
    'Do not call overridable methods from constructors.',
    'Use javap -c to see exactly what was bound at compile time.',
  ],
  quickRevision: [
    'Overloading = compile time; overriding = runtime.',
    'Parent ref = new Child(): ref.method() → Child version; ref.field → Parent value.',
    'm(Object) vs m(String) with Object o = "x" → m(Object).',
    'super.m() → invokespecial (no dispatch).',
    'Spring and Hibernate proxies depend on dynamic dispatch.',
  ],
}
