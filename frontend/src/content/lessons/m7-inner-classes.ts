import type { Lesson } from '../types'

export const innerClasses: Lesson = {
  slug: 'm7-inner-classes',
  readMinutes: 21,
  kidExplanation:
    'Think of a house and the rooms inside it. A bedroom only exists because the house exists, and anyone in the bedroom can use the house\'s things: the lights, the water and the Wi-Fi. An inner class is a room inside a class. It belongs to one particular house (one outer object) and can use everything in it, even the private things. You cannot build a bedroom floating in the air. First you need a house.',
  simplerExplanation:
    'A kangaroo carries its baby in a pouch. The baby is always attached to ONE particular mother kangaroo, and it can reach whatever the mother has. An inner class object is the baby: it is always attached to one outer object. Another example: the SIM card slot inside your phone. It makes no sense without the phone, and it uses the phone\'s battery directly. A one-time helper, like a stranger you ask to take one photo of you, is an anonymous class: you never learn their name and you use them just once.',
  definition:
    'An inner class is a class declared inside another class WITHOUT the static keyword. There are three kinds: (1) a member inner class, declared at class level; (2) a local class, declared inside a method or block; (3) an anonymous class, declared and instantiated in a single expression with no name. Every inner-class instance created in a non-static context is tied to an instance of the enclosing class, so it can use that object\'s fields and methods, including private ones. (Static nested classes are covered in the next lesson.)',
  why: [
    'Logical grouping: a helper that only makes sense together with one outer object (an iterator over a custom list, an Account inside a Bank) lives right next to it.',
    'Direct access to the outer object\'s private state without getters and without passing the outer object around.',
    'Better encapsulation: the inner class can itself be private, so outside code never sees it.',
    'Local and anonymous classes let you write a small one-off implementation exactly where it is used (an event listener, a Comparator, a Runnable).',
    'Understanding them explains a lot of legacy code (pre-Java 8 callbacks) and JDK internals (ArrayList.Itr is a private inner class).',
  ],
  realWorld: {
    title: 'ArrayList and its iterator',
    text: 'When you call list.iterator() on an ArrayList, the JDK returns an object of a private inner class (ArrayList.Itr in OpenJDK). Each iterator must know WHICH list it walks over and must read that list\'s private elementData array and modCount (to throw ConcurrentModificationException). An inner class gets exactly that: an automatic link to its own ArrayList object and access to its private fields.',
  },
  internal: [
    'javac compiles every nested or inner class into its own .class file. A member class becomes Outer$Inner.class, anonymous classes become Outer$1.class, Outer$2.class and so on, and local classes become Outer$1Local.class (a number is added because two methods could each have a local class with the same name).',
    'For a member inner class, the compiler adds a hidden constructor parameter that carries the outer instance. If the inner class uses the outer object, it also adds a synthetic field, usually named this$0. Outer.this inside the inner class reads that reference.',
    'This is why you need an outer object to create one: outer.new Inner(). Inside an instance method of Outer, plain new Inner() works because "this" is supplied automatically. Inside static main there is no "this", so new Inner() is a compile error.',
    'Local and anonymous classes can use local variables of the enclosing method only if those variables are final or effectively final (never reassigned). The compiler copies their values into hidden fields of the class (val$prefix, for example), so a later change could never be seen, and the language forbids it to avoid confusion.',
    'The hidden outer reference keeps the outer object reachable. If an inner object lives longer than its outer (it is stored in a static cache, registered as a long-lived listener, or handed to a thread pool), the outer object and everything it references cannot be garbage collected. This is a classic memory leak. (Since JDK 18, javac leaves out the this$0 field when the inner class never uses the outer instance, but you should not rely on that.)',
    'Shadowing: if inner and outer both have a field x, then x and this.x mean the inner one and Outer.this.x means the outer one.',
    'Since Java 16 (JEP 395, finalised with records), inner classes may also declare static members. Before Java 16 only static final compile-time constants were allowed.',
    'A lambda is not an inner class. It does not create a new scope for "this" ("this" inside a lambda is the enclosing object), it does not get its own .class file at compile time (it is linked at runtime via invokedynamic), and it captures the outer instance only if it actually uses it.',
  ],
  syntax: {
    code: `class Outer {
    private int x = 10;

    class Inner {                       // 1. member inner class
        void show() { System.out.println(x); }   // reads Outer's private x
    }

    void method() {
        int limit = 5;                  // effectively final
        class Local {                   // 2. local class
            boolean ok(int v) { return v < limit; }
        }
        Runnable r = new Runnable() {   // 3. anonymous class
            public void run() { System.out.println(x + limit); }
        };
    }
}

Outer o = new Outer();
Outer.Inner in = o.new Inner();         // needs an Outer instance
Outer.Inner in2 = new Outer().new Inner();`,
    note: 'Inside the inner class: this = the inner object, Outer.this = the enclosing outer object.',
  },
  example: {
    title: 'Bank with a member inner class, a local class and an anonymous Comparator',
    code: `import java.util.*;

public class Bank {
    private String name = "JavaBank";
    private int interestRate = 7;

    class Account {
        private String name;
        private int balance;

        Account(String name, int balance) {
            this.name = name;
            this.balance = balance;
        }

        void show() {
            int interest = balance * interestRate / 100;
            System.out.println(name + " @ " + Bank.this.name + ", interest = " + interest);
        }
    }

    List<String> sortedHolders(List<String> holders, String prefix) {
        class Tagger {
            String tag(String h) { return prefix + h; }
        }
        Tagger tagger = new Tagger();

        List<String> copy = new ArrayList<>(holders);
        copy.sort(new Comparator<String>() {
            @Override
            public int compare(String a, String b) {
                return Integer.compare(a.length(), b.length());
            }
        });
        List<String> result = new ArrayList<>();
        for (String h : copy) result.add(tagger.tag(h));
        return result;
    }

    public static void main(String[] args) {
        Bank bank = new Bank();
        Bank.Account acc = bank.new Account("Ravi", 10000);
        acc.show();
        System.out.println(bank.sortedHolders(List.of("Meenakshi", "Ravi", "Anu"), "#"));
    }
}`,
    output: `Ravi @ JavaBank, interest = 700
[#Anu, #Ravi, #Meenakshi]`,
    lineByLine: [
      { lines: '3-5', text: 'The outer class Bank with two PRIVATE fields.' },
      { lines: '7', text: 'Account is a member inner class: declared inside Bank, without static. Every Account belongs to one Bank object.' },
      { lines: '8-9', text: 'Account has its own name field, which shadows Bank\'s name inside Account.' },
      { lines: '17', text: 'interestRate is Bank\'s private field, used directly. The compiler turns it into Bank.this.interestRate.' },
      { lines: '18', text: 'name alone means Account\'s name ("Ravi"). Bank.this.name reaches the shadowed outer field ("JavaBank").' },
      { lines: '22', text: 'prefix is a parameter that is never reassigned, so it is effectively final and local/anonymous classes may capture it.' },
      { lines: '23-25', text: 'A local class: visible only inside this method. It captures prefix, and the compiler copies it into a hidden field.' },
      { lines: '29-34', text: 'An anonymous class: implements Comparator<String> and creates one object, all in one expression. This is how comparators were written before Java 8 lambdas.' },
      { lines: '32', text: 'Sorts by string length: "Anu"(3), "Ravi"(4), "Meenakshi"(9).' },
      { lines: '36', text: 'Uses the local class object to add the prefix to each holder.' },
      { lines: '41', text: 'Creates the outer object first.' },
      { lines: '42', text: 'bank.new Account(...) is special syntax: it creates an inner object bound to bank. The type is written Bank.Account.' },
      { lines: '44', text: 'Calls the method that uses the local and anonymous classes.' },
    ],
  },
  execution: [
    'javac produces four class files: Bank.class, Bank$Account.class (member), Bank$1.class (the anonymous Comparator) and Bank$1Tagger.class (the local class). Running javap -p on Bank$Account shows a synthetic field "final Bank this$0" and the constructor Bank$Account(Bank, String, int).',
    'main creates a Bank: name="JavaBank", interestRate=7.',
    'bank.new Account("Ravi", 10000) passes bank as the hidden first constructor argument, which is stored in this$0, and then sets name and balance.',
    'acc.show(): interest = 10000 * 7 / 100 = 700, reading interestRate through this$0. It prints "Ravi @ JavaBank, interest = 700".',
    'sortedHolders: a Tagger object is created with the captured prefix "#".',
    'A copy of the list is sorted using the anonymous Comparator, giving [Anu, Ravi, Meenakshi].',
    'Each name is tagged, giving [#Anu, #Ravi, #Meenakshi], and the list is printed.',
  ],
  diagram: {
    title: 'An inner object carries a hidden reference to its outer object',
    ascii: `   STACK (main)                 HEAP
  ┌─────────────┐     ┌────────────────────────────┐
  │ bank ───────┼────▶│ Bank                       │◀──────┐
  │             │     │   name = "JavaBank"        │       │ this$0
  │ acc  ───────┼──┐  │   interestRate = 7         │       │ (hidden,
  └─────────────┘  │  └────────────────────────────┘       │  added by javac)
                   │  ┌────────────────────────────┐       │
                   └─▶│ Bank$Account               │───────┘
                      │   name = "Ravi"            │
                      │   balance = 10000          │
                      └────────────────────────────┘

  Compiled files:  Bank.class   Bank$Account.class   Bank$1.class   Bank$1Tagger.class
                   (outer)      (member inner)       (anonymous)    (local class)

  LEAK: static List cache ──▶ Bank$Account ──this$0──▶ Bank (+ everything it holds)
        Bank can never be garbage collected while the cache keeps the inner object.`,
  },
  mistakes: [
    { mistake: 'Writing new Inner() inside static main() and getting "non-static variable this cannot be referenced from a static context".', fix: 'Create it through an outer object: outer.new Inner(). If the class does not need the outer instance, make it a static nested class instead.' },
    { mistake: 'Modifying a local variable that an anonymous class or lambda uses (count++ after capturing count).', fix: 'Captured locals must be effectively final. Use a field, an AtomicInteger or a one-element array, or better, restructure the code.' },
    { mistake: 'Storing inner-class objects (listeners, callbacks, tasks) in long-lived static collections or caches.', fix: 'The hidden this$0 keeps the whole outer object alive and leaks memory. Use a static nested class (holding a WeakReference if needed) or unregister the listener.' },
    { mistake: 'Expecting "this" inside an anonymous class to refer to the outer object.', fix: 'Inside an anonymous class, this is the anonymous object itself. Use Outer.this, or use a lambda, where this means the enclosing instance.' },
    { mistake: 'Writing a five-line anonymous class to implement a functional interface (Comparator, Runnable).', fix: 'Use a lambda or method reference: list.sort(Comparator.comparingInt(String::length)). Keep anonymous classes for abstract classes, interfaces with several methods, or when you need state.' },
  ],
  realTimeUsage: [
    'JDK collections: ArrayList.Itr and HashMap.KeySet/Values/EntrySet (in OpenJDK) are inner classes, because they must reach the private data of their own collection object.',
    'Legacy and test code: anonymous TimerTask, Runnable, Callable and Comparator implementations written before Java 8. Spring\'s TransactionTemplate.execute(new TransactionCallback<>() { ... }) was a common sight before lambdas.',
    'Swing/JavaFX and Android: anonymous listeners (button.addActionListener(new ActionListener() { ... })). Android lint warns about non-static inner Handler classes because of this exact memory-leak risk.',
    'Spring and Jackson type tokens use anonymous subclasses to capture generic types: new ParameterizedTypeReference<List<Employee>>() {} and new TypeReference<List<Employee>>() {}. These work because an anonymous subclass keeps its generic superclass type in the class file.',
    'JUnit 5 @Nested test classes must be non-static inner classes, so they share the outer test instance\'s setup.',
  ],
  interview: [
    {
      q: 'What is the difference between an inner class and a static nested class?',
      a: 'An inner (non-static) class is tied to an instance of the outer class. It holds a hidden reference to it, can access the outer instance\'s fields directly (including private ones), and is created with outer.new Inner(). A static nested class has no outer instance. It is created with new Outer.Nested() and can access only the outer class\'s static members directly (or instance members through an explicit reference). Prefer static nested unless you really need the outer instance.',
      followUps: ['How does an inner class access the outer\'s private fields at the bytecode level?', 'Why can a non-static inner class cause a memory leak?'],
    },
    {
      q: 'Why must local variables captured by an anonymous class or lambda be effectively final?',
      a: 'The class or lambda receives a copy of the value when it is created, stored in a hidden field. Local variables live on the stack frame, which may disappear before the object is used (it could run later on another thread). If reassignment were allowed, the copy and the original could differ, so the language forbids it. Fields of the outer object are not copied (they are reached through the outer reference), so they can be modified.',
      followUps: ['How would you count something inside a lambda?', 'What does "effectively final" mean exactly?'],
    },
    {
      q: 'Anonymous class vs lambda: what are the differences?',
      a: 'A lambda can only implement a functional interface (one abstract method). An anonymous class can extend a class, implement interfaces with many methods, and hold state in fields. In an anonymous class, "this" refers to the anonymous object. In a lambda, "this" refers to the enclosing instance. Anonymous classes create their own scope, so they can shadow local names, while lambdas cannot redeclare an enclosing local. Each anonymous class is a separate Outer$N.class file. Lambdas are linked at runtime via invokedynamic. And an anonymous class created in an instance context always receives the outer instance, while a lambda captures it only if it uses it.',
      followUps: ['When would you still choose an anonymous class today?', 'What is the class name of a lambda at runtime?'],
    },
    {
      q: 'What .class files are generated for a class with an inner class, a local class and two anonymous classes?',
      a: 'Outer.class, Outer$Inner.class, Outer$1Local.class (local classes get a number plus their name), and Outer$1.class plus Outer$2.class for the anonymous classes, numbered in order of appearance. You can confirm this by compiling and listing the directory, and javap -p Outer$Inner shows the synthetic this$0 field.',
      followUps: ['Does a lambda produce a .class file at compile time?', 'How does reflection report an anonymous class\'s simple name? (It is the empty string.)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Given class Outer { class Inner { } }, how do you create an Inner object in static main?',
      options: ['Outer.Inner i = new Outer.Inner();', 'Outer.Inner i = new Outer().new Inner();', 'Inner i = Inner.new();', 'Outer.Inner i = Outer.create(Inner);'], answer: 1,
      explanation: 'A non-static inner class needs an enclosing instance: outerRef.new Inner().',
      whyWrong: ['That syntax is for static nested classes; here it is a compile error.', '', 'Not valid Java.', 'Not valid Java.'],
    },
    {
      difficulty: 'BASIC', question: 'Can a member inner class access a private field of its outer class?',
      options: ['Yes, directly', 'No, never', 'Only through a public getter', 'Only if the field is static'], answer: 0,
      explanation: 'Inner classes are part of the outer class body, so they can use all its members, including private ones.',
      whyWrong: ['', 'It can.', 'No getter is needed.', 'Instance fields work too, through the hidden outer reference.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the compiled file name of the first anonymous class inside class Shop?',
      options: ['Shop$Anonymous.class', 'Anonymous$Shop.class', 'Shop$1.class', 'Shop.anon1.class'], answer: 2,
      explanation: 'Anonymous classes are numbered in order of appearance: Shop$1, Shop$2, and so on.',
      whyWrong: ['They have no name to use.', 'The outer name comes first.', '', 'javac uses $ and a number.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Outer {
    int x = 1;
    class Inner {
        int x = 2;
        void print() {
            int x = 3;
            System.out.println("" + x + this.x + Outer.this.x);
        }
    }
    public static void main(String[] args) {
        new Outer().new Inner().print();
    }
}`,
      options: ['123', '333', '321', 'Compilation error'], answer: 2,
      explanation: 'x is the local variable (3), this.x is Inner\'s field (2) and Outer.this.x is the outer field (1).',
      whyWrong: ['The order is reversed.', 'this.x and Outer.this.x reach the shadowed fields.', '', 'Shadowing is legal.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `public static void main(String[] args) {
    int count = 0;
    Runnable r = new Runnable() {
        public void run() { System.out.println(count); }
    };
    count++;
    r.run();
}`,
      options: ['Prints 0', 'Prints 1', 'Runtime exception', 'Compilation error'], answer: 3,
      explanation: 'count is reassigned (count++), so it is not effectively final. javac reports: local variables referenced from an inner class must be final or effectively final.',
      whyWrong: ['It does not compile.', 'It does not compile.', 'The error is at compile time.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Inside an anonymous class, what does the keyword this refer to?',
      options: ['The enclosing outer object', 'The anonymous class instance itself', 'The interface being implemented', 'It cannot be used'], answer: 1,
      explanation: 'An anonymous class is a real class, so this is its own instance. To reach the outer object use Outer.this. (In a lambda, this is the enclosing object.)',
      whyWrong: ['That is Outer.this, or this inside a lambda.', '', 'Interfaces have no instances.', 'It can be used.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Demo {
    public static void main(String[] args) {
        Runnable r = new Runnable() {
            public void run() {
                System.out.println(this.getClass().getName());
            }
        };
        r.run();
    }
}`,
      options: ['Demo$1', 'Runnable', 'Demo', 'java.lang.Runnable$1'], answer: 0,
      explanation: 'The anonymous class is compiled as Demo$1, and this is its instance.',
      whyWrong: ['', 'Runnable is the interface, not the runtime class.', 'this is not a Demo object (and main is static anyway).', 'Anonymous classes are named after the enclosing class.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A Screen object registers new Listener() { ... } (an anonymous class that uses Screen fields) with a static, application-wide EventBus and never unregisters it. What is the consequence?',
      options: ['Nothing; anonymous classes hold no references', 'A StackOverflowError', 'Every Screen stays reachable through the listener\'s hidden outer reference, so Screens are never garbage collected', 'The listener is collected immediately'], answer: 2,
      explanation: 'The anonymous class keeps a reference to its enclosing Screen. The static EventBus keeps the listener, so the Screen and everything it references leak.',
      whyWrong: ['It holds the enclosing instance, plus any captured locals.', 'There is no recursion.', '', 'The static bus keeps it reachable.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Since Java 16, can a non-static inner class declare a static method?',
      options: ['No, never', 'Only static final constants are allowed', 'Only if the outer class is final', 'Yes, JEP 395 relaxed the rule so inner classes can declare static members'], answer: 3,
      explanation: 'Java 16 (the same JEP that finalised records) allowed static members in inner classes, so that local records and similar constructs could exist.',
      whyWrong: ['That was the rule before Java 16.', 'Also the pre-16 rule.', 'Not related.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which is the best modern replacement for new Comparator<Employee>() { public int compare(Employee a, Employee b) { return a.getName().compareTo(b.getName()); } }?',
      options: ['A static nested class', 'Comparator.comparing(Employee::getName)', 'A local class', 'Implementing Comparable in every caller'], answer: 1,
      explanation: 'Comparator is a functional interface, so a lambda or method reference is shorter, clearer and does not capture the outer instance unnecessarily.',
      whyWrong: ['It works, but adds a whole class for one expression.', '', 'Still more code than needed.', 'Comparable defines one natural order on the class itself, which is not the same thing.'],
    },
  ],
  keyDefinitions: [
    { term: 'Inner class', meaning: 'A non-static class declared inside another class. Its instances are tied to an outer instance.' },
    { term: 'Member inner class', meaning: 'An inner class declared at class level; created with outer.new Inner().' },
    { term: 'Local class', meaning: 'A named class declared inside a method or block; visible only there.' },
    { term: 'Anonymous class', meaning: 'An unnamed class declared and instantiated in one expression; compiled as Outer$1.class.' },
    { term: 'Outer.this', meaning: 'Expression giving the enclosing instance from inside an inner class.' },
    { term: 'Effectively final', meaning: 'A local variable never reassigned after initialisation; required for capture.' },
  ],
  importantNotes: [
    'Inner (non-static) classes need an outer instance: outer.new Inner().',
    'They can use all outer members, including private ones, and they hold a hidden reference to the outer object.',
    'That hidden reference can cause memory leaks when inner objects outlive the outer object.',
    'Captured locals must be effectively final.',
    'File names: Outer$Inner.class, Outer$1.class (anonymous), Outer$1Local.class (local).',
    'For functional interfaces, prefer lambdas over anonymous classes.',
  ],
  quickRevision: [
    'Member inner: class Outer { class Inner {} }, created with outer.new Inner().',
    'Local: a class inside a method. Anonymous: new Interface() { ... } in one expression.',
    'this = the inner object; Outer.this = the outer object.',
    'Hidden this$0 field = access to the outer object, plus a leak risk.',
    'Lambda instead of anonymous class when the target is a functional interface.',
  ],
}
