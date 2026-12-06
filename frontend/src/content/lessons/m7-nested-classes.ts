import type { Lesson } from '../types'

export const nestedClasses: Lesson = {
  slug: 'm7-nested-classes',
  javaVersion: 'Java 1.1+ (nestmates: Java 11)',
  readMinutes: 20,
  kidExplanation:
    'A school has a "School Rules" booklet kept in the school office. The booklet belongs with the school, so it is kept there, but you do not need to be a particular student to read it, and it does not know anything about any one student. A static nested class is like that booklet: it lives inside another class because they belong together, but it does not need an object of the outer class to exist.',
  simplerExplanation:
    'Think of a toolbox with a small screwdriver set clipped inside the lid. The screwdriver set is stored with the toolbox, but you can unclip it and use it on its own. That is a static nested class. A non-static inner class is more like the toolbox\'s handle: it only exists as part of one particular toolbox. Another example: a restaurant menu has an order form attached. The form (Builder) lives with the menu (Pizza), and you fill it in first. Only when you hand it over does the kitchen make the pizza.',
  definition:
    'A nested class is any class declared inside another class or interface. Java has four kinds: (1) static nested classes, declared with static at member level; (2) inner member classes, which are non-static; (3) local classes, declared inside a block; (4) anonymous classes. The last three are called inner classes. A static nested class behaves like a top-level class that happens to live inside another class\'s namespace: it has no enclosing instance, is created with new Outer.Nested(), and can still access the outer class\'s private (including private static) members.',
  why: [
    'Grouping: a helper class that is used only by, or only together with, one class lives inside it (Pizza.Builder, Map.Entry, a private Node of a linked list).',
    'Encapsulation: a private static nested class is invisible outside, and it can still use the outer class\'s private members, and the outer class can use its private members.',
    'No hidden outer reference: unlike inner classes, a static nested class does not keep any outer object alive, so there is less memory and no leak risk.',
    'Readable names: Pizza.Builder or Map.Entry tells you immediately what the class belongs to.',
    'It is the standard way to implement the Builder pattern, which you will see in almost every Spring/Lombok codebase.',
  ],
  realWorld: {
    title: 'Map.Entry in the JDK',
    text: 'Every Map is made of key-value pairs. The JDK models a pair as Map.Entry<K, V>, an interface nested inside Map (member interfaces are always implicitly static). You never need a particular Map object to talk about the type Map.Entry, which is why it is nested and static. When you loop with for (Map.Entry<String, Integer> e : map.entrySet()), you are using a nested type. Similarly, in OpenJDK, HashMap stores its data in a static nested class HashMap.Node.',
  },
  internal: [
    'Taxonomy: nested classes are either static nested classes or inner classes. Inner classes are member inner, local or anonymous classes. See the tree in the diagram.',
    'A static nested class compiles to its own file, Outer$Nested.class, exactly like an inner class, but it has no hidden this$0 field and no extra constructor parameter.',
    'It can access the outer class\'s static members directly, including private ones. To use instance members it needs an explicit Outer reference (b.size in our example works because the Builder object is passed in). Referring to an instance field such as count directly gives "non-static variable count cannot be referenced from a static context".',
    'Nested interfaces, enums and records (and annotation types) are implicitly static. You may write static, but it is redundant. A record nested in a class never captures an outer instance.',
    'Nestmates (Java 11, JEP 181): the outer class and all its nested classes form a "nest". The JVM records this in the NestHost and NestMembers class-file attributes and lets nestmates access each other\'s private members directly. Before Java 11, javac generated synthetic package-private bridge methods (access$000) to make this work, which weakened encapsulation and made the classes slightly bigger. You can ask at runtime: Pizza.Builder.class.getNestHost() returns Pizza.class.',
    'Access modifiers: a nested class can be public, protected, package-private or private (a top-level class can only be public or package-private).',
    'Loading: a static nested class is loaded and initialised separately from its outer class, only when it is first used. The "initialisation-on-demand holder" singleton idiom relies on this lazy initialisation.',
    'Effective Java (Item 24): "If you declare a member class that does not require access to an enclosing instance, always put the static modifier in its declaration." In other words, choose static nested by default.',
  ],
  syntax: {
    code: `public class Outer {
    private static int created = 0;
    private int id = 1;

    public static class Nested {          // static nested class
        void show(Outer o) {
            System.out.println(created);  // OK: outer static member (even private)
            System.out.println(o.id);     // OK: instance member via a reference
            // System.out.println(id);    // ERROR: no enclosing instance
        }
    }

    interface Callback { void done(); }   // implicitly static
    enum Mode { FAST, SAFE }              // implicitly static
    record Pair(int a, int b) { }         // implicitly static
}

Outer.Nested n = new Outer.Nested();      // no Outer object needed
Outer.Mode m = Outer.Mode.FAST;`,
    note: 'Inner class: outer.new Inner(). Static nested class: new Outer.Nested().',
  },
  example: {
    title: 'Builder pattern with a static nested Builder, plus Map.Entry and nestmates',
    code: `import java.util.*;

public class Pizza {
    private final String size;
    private final boolean cheese;
    private final List<String> toppings;

    private Pizza(Builder b) {
        this.size = b.size;
        this.cheese = b.cheese;
        this.toppings = List.copyOf(b.toppings);
    }

    public static Builder builder(String size) {
        return new Builder(size);
    }

    @Override
    public String toString() {
        return size + " pizza, cheese=" + cheese + ", toppings=" + toppings;
    }

    public static class Builder {
        private final String size;
        private boolean cheese;
        private final List<String> toppings = new ArrayList<>();

        private Builder(String size) {
            this.size = size;
        }

        public Builder cheese() {
            this.cheese = true;
            return this;
        }

        public Builder topping(String t) {
            toppings.add(t);
            return this;
        }

        public Pizza build() {
            return new Pizza(this);
        }
    }

    public static void main(String[] args) {
        Pizza p = Pizza.builder("Large").cheese().topping("Corn").topping("Olives").build();
        System.out.println(p);

        Map<String, Integer> menu = new TreeMap<>(Map.of("Margherita", 199, "Farmhouse", 349));
        for (Map.Entry<String, Integer> e : menu.entrySet()) {
            System.out.println(e.getKey() + " = " + e.getValue());
        }
        System.out.println(Pizza.Builder.class.getNestHost().getSimpleName());
    }
}`,
    output: `Large pizza, cheese=true, toppings=[Corn, Olives]
Farmhouse = 349
Margherita = 199
Pizza`,
    lineByLine: [
      { lines: '3-6', text: 'Pizza is immutable: all fields are final and there are no setters.' },
      { lines: '8', text: 'The constructor is private, so the ONLY way to build a Pizza is through the Builder.' },
      { lines: '9-10', text: 'Reads b.size and b.cheese, which are PRIVATE fields of the nested Builder. That is legal because Pizza and Pizza.Builder are nestmates.' },
      { lines: '11', text: 'List.copyOf makes an unmodifiable copy, so later changes to the builder cannot affect the pizza.' },
      { lines: '14-16', text: 'A static factory method that starts a builder. It takes the required value (size) up front.' },
      { lines: '23', text: 'public static class Builder: a static nested class. It needs no Pizza instance, which is exactly right, because the Pizza does not exist yet while you are building it.' },
      { lines: '24-26', text: 'The builder holds the values being collected. Optional values have defaults (cheese=false, an empty toppings list).' },
      { lines: '28-30', text: 'The private Builder constructor can still be called by Pizza.builder(), again thanks to nestmate access.' },
      { lines: '32-40', text: 'Each setter-like method returns this, which makes the fluent chain .cheese().topping(...) possible.' },
      { lines: '42-44', text: 'build() calls the private Pizza constructor, passing itself.' },
      { lines: '48', text: 'Fluent usage: required size first, then optional parts, then build().' },
      { lines: '51-54', text: 'Map.Entry is a nested (implicitly static) interface of Map. TreeMap keeps the keys sorted, so the order is deterministic.' },
      { lines: '55', text: 'Java 11 nestmate API: the nest host of Pizza.Builder is Pizza.' },
    ],
  },
  execution: [
    'javac produces Pizza.class and Pizza$Builder.class. Pizza$Builder has no this$0 field, because it is static.',
    'Pizza.builder("Large") calls the private Builder constructor; size="Large", cheese=false, toppings=[].',
    '.cheese() sets cheese=true and returns the same builder. .topping("Corn") and .topping("Olives") add to the list.',
    '.build() calls new Pizza(this). The private constructor copies the values, making the toppings list unmodifiable.',
    'println(p) calls toString(): "Large pizza, cheese=true, toppings=[Corn, Olives]".',
    'The TreeMap sorts the keys alphabetically. Each entry is a Map.Entry, printed as "Farmhouse = 349", then "Margherita = 199".',
    'getNestHost() on Pizza$Builder returns Pizza.class, and getSimpleName() prints "Pizza".',
  ],
  diagram: {
    title: 'Taxonomy of nested classes',
    ascii: `                      Nested class (declared inside another type)
                                     │
               ┌─────────────────────┴────────────────────────┐
               │                                              │
     Static nested class                         Inner class (non-static)
     static class Builder {}                                  │
                                         ┌────────────────────┼───────────────────┐
                                         │                    │                   │
                                  Member inner           Local class         Anonymous class
                                  class Itr {}           (inside a method)   new Runnable(){..}

 ┌──────────────────┬──────────────┬──────────────┬──────────────┬──────────────────┐
 │                  │ Static nested│ Member inner │ Local        │ Anonymous        │
 ├──────────────────┼──────────────┼──────────────┼──────────────┼──────────────────┤
 │ Outer instance?  │ No           │ Yes          │ Yes if in an │ Yes if in an     │
 │                  │              │              │ instance ctx │ instance ctx     │
 │ Create with      │ new O.N()    │ o.new I()    │ new L() in   │ at declaration   │
 │                  │              │              │ the method   │                  │
 │ Outer instance   │ Via a ref    │ Directly     │ Directly     │ Directly         │
 │ members          │ only         │              │              │                  │
 │ Has a name       │ Yes          │ Yes          │ Yes          │ No               │
 │ Access modifiers │ All four     │ All four     │ None         │ None             │
 │ .class file      │ O$N          │ O$I          │ O$1L         │ O$1              │
 │ Typical use      │ Builder,     │ Iterator     │ One-method   │ Pre-Java-8       │
 │                  │ Node, Entry  │ over outer   │ helper       │ callbacks        │
 └──────────────────┴──────────────┴──────────────┴──────────────┴──────────────────┘`,
  },
  mistakes: [
    { mistake: 'Declaring a helper member class without static "by habit" (class Node { ... } inside a LinkedList).', fix: 'If it never uses the outer instance, add static. That saves a reference per object and avoids leaks (Effective Java, Item 24).' },
    { mistake: 'Trying to use an outer instance field directly from a static nested class.', fix: 'There is no enclosing instance. Pass the outer object in (as Pizza does with Builder) or make the field static if it really is shared.' },
    { mistake: 'Making the Builder\'s target class constructor public as well.', fix: 'Keep the target constructor private so the Builder is the only entry point and validation in build() cannot be bypassed.' },
    { mistake: 'Confusing "static nested class" with "a class whose objects are shared". You can create as many Pizza.Builder objects as you like.', fix: 'Here static only means "not tied to an outer instance". It is not a singleton.' },
    { mistake: 'Writing static on a nested interface, enum or record and thinking it changes something.', fix: 'They are already implicitly static. Writing static is allowed, but redundant.' },
  ],
  realTimeUsage: [
    'Lombok @Builder generates exactly this pattern: a public static nested class EmployeeBuilder with fluent methods and build(). Lombok @Value/@Data DTOs are often paired with it.',
    'Spring and JDK APIs built this way: ResponseEntity.BodyBuilder (a nested interface), UriComponentsBuilder, HttpClient.newBuilder() and HttpRequest.newBuilder() (which return the nested HttpClient.Builder / HttpRequest.Builder interfaces), and AbstractMap.SimpleEntry.',
    'JDK data structures: HashMap.Node and LinkedList.Node in OpenJDK are private static nested classes, and Map.Entry is a nested interface.',
    'Spring Boot @ConfigurationProperties classes often use static nested classes for sub-sections (e.g. AppProperties.Security for app.security.*).',
    'DTO grouping: OrderDto.Request and OrderDto.Response as nested records keep related API shapes in one file.',
    'Lazy, thread-safe singleton: the holder idiom private static class Holder { static final Service INSTANCE = new Service(); } is initialised only when Holder is first accessed.',
  ],
  interview: [
    {
      q: 'Explain the four kinds of nested classes.',
      a: 'Static nested: declared static at member level, no outer instance, created with new Outer.Nested(). Member inner: non-static at member level, bound to an outer instance, created with outer.new Inner(), can use outer instance members directly. Local: declared inside a method or block, visible only there, can capture effectively-final locals. Anonymous: no name, declared and instantiated in one expression, often used for one-off implementations. The last three are collectively called inner classes.',
      followUps: ['Which of these can declare access modifiers?', 'Which compile to Outer$1.class?'],
    },
    {
      q: 'Why is the Builder implemented as a static nested class?',
      a: 'You create the builder BEFORE the object exists, so it cannot be tied to an instance of the outer class. Nesting keeps it next to the class it builds (Pizza.Builder), and because they are nestmates, the builder can call the outer class\'s private constructor and the constructor can read the builder\'s private fields. The target class stays immutable, and the builder handles optional parameters without telescoping constructors.',
      followUps: ['How does Lombok @Builder implement it?', 'Where would you put validation: in build() or in the constructor?'],
    },
    {
      q: 'What are nestmates in Java 11?',
      a: 'JEP 181 introduced the NestHost and NestMembers class-file attributes so the JVM itself knows that an outer class and its nested classes belong to one nest and may access each other\'s private members. Before Java 11, the JVM treated them as unrelated classes, so javac generated synthetic package-private access$NNN bridge methods. Nestmates removed those bridges and the encapsulation hole they created, and added the reflection methods Class.getNestHost(), getNestMembers() and isNestmateOf().',
      followUps: ['Did nestmates change the Java language rules for private access? (No: the language already allowed it; the JVM now supports it directly.)'],
    },
    {
      q: 'When should you choose a static nested class over an inner class?',
      a: 'By default. Use an inner class only when each nested object really needs to work with a specific outer object (an iterator over its collection, for example). A static nested class avoids the hidden outer reference, uses less memory per instance, has no leak risk, and can be created without an outer object. This is the advice in Effective Java, Item 24.',
      followUps: ['Give an example of a memory leak caused by an inner class.', 'Is Map.Entry static or inner?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Given class Outer { static class Nested { } }, how do you create a Nested object from outside?',
      options: ['new Outer().new Nested()', 'Outer.Nested.create()', 'new Outer.Nested()', 'Nested.new()'], answer: 2,
      explanation: 'A static nested class has no enclosing instance, so it is created just like a top-level class, using its qualified name.',
      whyWrong: ['That syntax is for inner classes. With a static nested class it does not compile.', 'There is no such method.', '', 'Not valid Java.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is NOT an inner class?',
      options: ['A static nested class', 'An anonymous class', 'A local class', 'A non-static member class'], answer: 0,
      explanation: 'The term "inner class" means non-static nested classes: member inner, local and anonymous. Static nested classes are not inner classes.',
      whyWrong: ['', 'Anonymous classes are inner classes.', 'Local classes are inner classes.', 'This is the classic inner class.'],
    },
    {
      difficulty: 'BASIC', question: 'In the Builder pattern, how is the Builder usually declared?',
      options: ['As a separate top-level class in another package', 'As a non-static inner class', 'As an anonymous class', 'As a public static nested class'], answer: 3,
      explanation: 'The builder must exist before the target object, so it cannot depend on an outer instance: public static class Builder.',
      whyWrong: ['Possible, but you lose nestmate access to the private constructor.', 'An inner class would need an existing Pizza, which defeats the purpose.', 'You need to name it to call its methods.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `public class Outer {
    private int count = 5;
    static class Helper {
        int twice() { return count * 2; }
    }
    public static void main(String[] args) {
        System.out.println(new Helper().twice());
    }
}`,
      options: ['Prints 10', 'Compilation error: non-static variable count cannot be referenced from a static context', 'Prints 0', 'Runtime NullPointerException'], answer: 1,
      explanation: 'Helper is static, so it has no Outer instance to read count from.',
      whyWrong: ['It does not compile.', '', 'There is no default instance.', 'The error happens at compile time.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Library {
    static class Book {
        private String title = "Clean Code";
    }
    public static void main(String[] args) {
        Book b = new Book();
        System.out.println(b.title.length());
    }
}`,
      options: ['Compilation error: title has private access', '0', '10', 'Runtime IllegalAccessError'], answer: 2,
      explanation: 'The outer class can access private members of its nested class (they are nestmates). "Clean Code" has 10 characters.',
      whyWrong: ['Private members are accessible within the whole top-level class body.', 'The field is initialised.', '', 'Since Java 11 the JVM allows nestmate private access directly.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'An interface declared inside a class (class A { interface Listener { } }) is implicitly...',
      options: ['static', 'an inner class needing an A instance', 'private', 'final'], answer: 0,
      explanation: 'Member interfaces, enums, records and annotation types are implicitly static.',
      whyWrong: ['', 'Interfaces cannot be tied to an outer instance.', 'Its default access is package-private, not private.', 'Interfaces cannot be final.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What did nestmates (Java 11, JEP 181) change?',
      options: ['Nested classes can now be declared private', 'Static nested classes can now access outer instance fields directly', 'The JVM directly allows private access between classes in the same nest, removing javac\'s synthetic access$ bridge methods', 'Inner classes no longer produce separate .class files'], answer: 2,
      explanation: 'The NestHost and NestMembers attributes let the JVM recognise nests. Language rules did not change, but the bridge methods disappeared.',
      whyWrong: ['They could always be private.', 'Still impossible: there is no enclosing instance.', '', 'Each nested class is still its own .class file.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Main {
    record Point(int x, int y) { }
    public static void main(String[] args) {
        Point p = new Point(1, 2);
        System.out.println(p);
    }
}`,
      options: ['Compilation error: no enclosing instance of Main', 'Point@1b6d3586', 'Main$Point[x=1, y=2]', 'Point[x=1, y=2]'], answer: 3,
      explanation: 'A nested record is implicitly static, so it can be created from static main. Record toString uses the simple name: Point[x=1, y=2].',
      whyWrong: ['Nested records are implicitly static, so no Main instance is needed.', 'Records generate a readable toString.', 'toString uses the simple class name.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Effective Java says you should prefer static member classes over non-static ones. Why?',
      options: ['Static classes run faster because they are compiled to native code', 'Non-static ones hold a hidden reference to the outer instance, which costs memory and can prevent garbage collection', 'Non-static nested classes are deprecated', 'Static nested classes can extend multiple classes'], answer: 1,
      explanation: 'Every inner instance stores a reference to its enclosing instance. If you do not need it, that is wasted space and a potential memory leak.',
      whyWrong: ['There is no native compilation difference.', '', 'Inner classes are fully supported.', 'Java has single inheritance for all classes.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What kind of type is Map.Entry?',
      options: ['A top-level class in java.util', 'A non-static inner class of HashMap', 'An anonymous class', 'A nested interface of Map, which is implicitly static'], answer: 3,
      explanation: 'Entry is declared inside interface Map, so it is a member interface, which is implicitly static. HashMap.Node is one implementation of it.',
      whyWrong: ['It is declared inside Map.', 'Map.Entry belongs to the Map interface, not HashMap.', 'It has a name.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Nested class', meaning: 'Any class declared inside another type: static nested or inner.' },
    { term: 'Static nested class', meaning: 'A static member class with no enclosing instance, created with new Outer.Nested().' },
    { term: 'Builder pattern', meaning: 'Building an immutable object step by step via a fluent static nested Builder and build().' },
    { term: 'Nest / nestmates', meaning: 'Java 11: an outer class and its nested classes, allowed by the JVM to access each other\'s private members.' },
    { term: 'Implicitly static', meaning: 'Nested interfaces, enums, records and annotation types are static even without the keyword.' },
  ],
  importantNotes: [
    'Static nested classes do NOT need an outer instance and do NOT hold one.',
    'They can use outer static members directly, but instance members only through a reference.',
    'Outer and nested classes can access each other\'s private members.',
    'Nested interfaces, enums and records are implicitly static.',
    'Default choice: static nested. Use an inner class only when the outer instance is really needed.',
  ],
  quickRevision: [
    'Nested = static nested + inner (member, local, anonymous).',
    'new Outer.Nested() vs outer.new Inner().',
    'Builder = public static class Builder + private target constructor + fluent methods + build().',
    'Map.Entry, HashMap.Node: real JDK static nested types.',
    'Java 11 nestmates: getNestHost(); no more access$ bridge methods.',
  ],
}
