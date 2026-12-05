import type { Lesson } from '../types'

export const composition: Lesson = {
  slug: 'm2-composition',
  readMinutes: 20,
  kidExplanation:
    'Think of your own body and your heart. Your heart was made together with you, it works only inside you, and it does not go to live in someone else\'s body. The body owns the heart. That "owned part" idea is composition. A house and its rooms are the same: the builder makes the rooms while building the house, and if the house is knocked down, the kitchen and bedroom are gone too. You cannot carry the kitchen away to another street.',
  simplerExplanation:
    'Composition is a "has-a, and it\'s mine forever" relationship. A book has pages. The pages were printed for that book, and if you burn the book, the pages burn with it. Another example: an order on a food app has order lines ("2 x Dosa", "1 x Coffee"). Those lines are created when you place the order, belong only to that order, and vanish when the order is deleted. The whole makes its parts, keeps them to itself, and they live and die together.',
  definition:
    'Composition is a strong HAS-A relationship: the whole object creates and exclusively owns its part objects, the parts are not shared with any other whole, and their lifecycle is bound to the whole (when the whole is destroyed, so are the parts). It is the strongest form of association. In UML it is drawn with a filled (black) diamond on the whole\'s side.',
  why: [
    'Models real ownership: House–Room, Order–OrderLine, Invoice–InvoiceItem, Car–Engine (when the engine is built into the car).',
    'Protects the whole\'s invariants: if nobody outside can touch the parts, nobody can break them (encapsulation).',
    'Simplifies lifecycle: create the whole and you get its parts; delete the whole and the parts go with it (cascade + orphanRemoval in JPA).',
    'It is the main tool behind the design rule "favour composition over inheritance": build behaviour by combining small objects instead of extending classes.',
  ],
  realWorld: {
    title: 'Food order and its order lines',
    text: 'When you place an order for "2 x Dosa" and "1 x Filter Coffee", the app creates the Order and, inside it, two OrderLine records. Those lines make no sense on their own ("2 x Dosa" for whom?) and are never moved to a different order. If the order is cancelled and purged, its lines are deleted with it. Order HAS order lines strongly: that is composition.',
  },
  internal: [
    'In code, composition usually means the whole calls new for its part inside its constructor or field initialiser: private final Engine engine = new Engine(); or this.engine = new Engine(hp);.',
    'The part reference is kept private (often final) and is never handed out directly. If outside code needs information, the whole returns a value or a copy, not the part object itself.',
    'Java has no destructors. "The part dies with the whole" means: when the whole becomes unreachable, the part becomes unreachable too (nobody else holds it), so the garbage collector can reclaim both. It does not happen at the exact moment you write car = null; it happens whenever the GC runs.',
    'If you leak the part (a getter returning the internal object or the internal list), outside code can hold it or modify it. Then the part may outlive the whole and the whole loses control: the composition is broken.',
    'Field initialisers and instance blocks run before the constructor body, so a part created in a field initialiser exists before the whole\'s constructor body runs.',
    'In JPA, composition is mapped as @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) or with @Embedded/@ElementCollection for value objects. Saving the order saves its lines; removing a line from the list deletes it from the database.',
  ],
  syntax: {
    code: `class Engine { /* only makes sense inside a Car */ }

class Car {
    // part is CREATED and OWNED here: strong HAS-A
    private final Engine engine;

    Car() {
        this.engine = new Engine();
    }
    // no getEngine() that returns the internal object
}`,
    note: 'Composition clue: the whole calls new for the part, keeps it private, and never shares it.',
  },
  example: {
    title: 'Car owns its Engine (composition) but only uses its Driver (aggregation)',
    code: `class Engine {
    private final int horsePower;
    Engine(int horsePower) { this.horsePower = horsePower; }
    void start() { System.out.println("Engine (" + horsePower + " HP) started"); }
}

class Driver {
    private final String name;
    Driver(String name) { this.name = name; }
    String getName() { return name; }
}

class Car {
    private final String model;
    private final Engine engine;
    private Driver driver;

    Car(String model, int horsePower) {
        this.model = model;
        this.engine = new Engine(horsePower);
    }

    void setDriver(Driver driver) { this.driver = driver; }

    void drive() {
        engine.start();
        System.out.println(driver.getName() + " is driving the " + model);
    }
}

public class CompositionDemo {
    public static void main(String[] args) {
        Driver priya = new Driver("Priya");
        Car car = new Car("Nexon", 120);
        car.setDriver(priya);
        car.drive();

        car = null;
        System.out.println(priya.getName() + " still exists; the Engine went with the Car");
    }
}`,
    output: `Engine (120 HP) started
Priya is driving the Nexon
Priya still exists; the Engine went with the Car`,
    lineByLine: [
      { lines: '1-5', text: 'Engine is the part. It is a normal class, but in this design only a Car creates it.' },
      { lines: '7-11', text: 'Driver is an independent class. Drivers exist before and after any car.' },
      { lines: '14', text: 'The Car\'s model name.' },
      { lines: '15', text: 'private final Engine: the Car holds exactly one engine for its whole life, and nobody outside can see it.' },
      { lines: '16', text: 'The driver reference is not final and can change: aggregation.' },
      { lines: '18-21', text: 'The Car\'s constructor CREATES its own Engine with new. This is the key sign of composition.' },
      { lines: '23', text: 'The driver is passed in from outside: weak HAS-A (aggregation), for contrast.' },
      { lines: '25-28', text: 'drive() delegates to the engine (engine.start()) and then uses the driver. The outside world never touches the Engine directly.' },
      { lines: '33', text: 'The Driver is created independently in main().' },
      { lines: '34', text: 'Creating the Car automatically creates its Engine inside it.' },
      { lines: '35-36', text: 'Links the driver and drives.' },
      { lines: '38', text: 'The only reference to the Car is removed. The Engine was referenced only by the Car, so both are now unreachable and can be garbage collected together.' },
      { lines: '39', text: 'The Driver is still referenced by priya, so it survives.' },
    ],
  },
  execution: [
    'main() creates a Driver "Priya" on the heap.',
    'new Car("Nexon", 120): memory for the Car is allocated, then the constructor sets model and calls new Engine(120). The Engine lives on the heap, referenced only by car.engine.',
    'car.setDriver(priya) stores a reference to the existing Driver in the Car.',
    'car.drive() calls engine.start() → prints "Engine (120 HP) started", then prints "Priya is driving the Nexon".',
    'car = null: no variable refers to the Car any more. Since only the Car referred to the Engine, the Engine is unreachable too. The GC may reclaim both later.',
    'The final line prints that Priya still exists: she was aggregated, not composed.',
  ],
  diagram: {
    title: 'Composition: filled diamond, part created and owned by the whole',
    ascii: `UML:   Car ◆────────── Engine        Car ◇────────── Driver
            1         1                    0..*      0..1
       filled diamond = strong HAS-A   hollow diamond = weak HAS-A

  STACK              HEAP
 ┌──────────┐      ┌────────────────────────────┐
 │ car ──X  │      │ Car "Nexon"                │  car = null
 │          │      │   engine ──▶ ┌──────────┐  │  → Car AND Engine
 │          │      │              │ Engine   │  │    unreachable
 │          │      │              │ 120 HP   │  │    → GC together
 │          │      │              └──────────┘  │
 │          │      │   driver ─────────┐        │
 │          │      └───────────────────┼────────┘
 │ priya ───┼──────────────────────────▼
 └──────────┘                    ┌──────────┐
                                 │ Driver   │  still referenced
                                 │ "Priya"  │  → survives
                                 └──────────┘`,
  },
  mistakes: [
    { mistake: 'Returning the internal part or list from a getter (return rooms;).', fix: 'Callers can then modify or keep the part, breaking ownership. Return a copy, List.copyOf(...), or plain values instead.' },
    { mistake: 'Accepting the part through the constructor (Car(Engine e)) and still calling it composition.', fix: 'If the part comes from outside, the caller may still hold it, so it is aggregation unless you defensively copy it.' },
    { mistake: 'Believing car = null destroys the Engine immediately.', fix: 'Java has no destructors. Both become eligible for GC; the GC frees them later. Use try-with-resources/close() for real resources like files or connections.' },
    { mistake: 'Mapping a composition in JPA without cascade/orphanRemoval, then wondering why lines are not saved or removed lines stay in the DB.', fix: 'Use @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) and add/remove through helper methods.' },
    { mistake: 'Using inheritance just to reuse code (class Car extends Engine).', fix: 'A Car is not an Engine. Use composition: Car has an Engine and delegates to it.' },
  ],
  realTimeUsage: [
    'JPA: Order with @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) private List<OrderLine> lines;. Saving the Order saves the lines; order.getLines().remove(line) deletes that row.',
    'JPA value objects: @Embeddable Address embedded in Customer with @Embedded, or @ElementCollection List<String> phoneNumbers. They have no identity of their own and are stored/removed with the owner.',
    'Domain-Driven Design aggregates: the aggregate root (Order) is the only entry point; child entities (OrderLine) are created and changed only through the root.',
    'Immutable classes and records that build their internal collections themselves and expose only copies (e.g. return List.copyOf(items);).',
    'Composition over inheritance in frameworks: Spring prefers wiring small collaborating objects (strategies, handlers) together instead of deep class hierarchies; Java I/O wraps streams (new BufferedReader(new FileReader(file))) instead of subclassing for every combination.',
  ],
  interview: [
    {
      q: 'What is composition? How do you implement it in Java?',
      a: 'Composition is a strong HAS-A relationship where the whole creates and exclusively owns its parts and the parts share its lifecycle. In Java you create the part inside the whole (constructor or field initialiser), keep the reference private (usually final), never expose it directly, and delegate to it. When the whole becomes unreachable, the parts become unreachable too.',
      followUps: ['What breaks composition?', 'How is composition drawn in UML?'],
    },
    {
      q: 'Aggregation vs composition: explain with examples.',
      a: 'Aggregation: weak HAS-A, the part is created outside, can be shared and survives the whole, e.g. Department–Teacher (hollow diamond). Composition: strong HAS-A, the whole creates and owns the part, it is not shared and dies with the whole, e.g. House–Room or Order–OrderLine (filled diamond). In JPA, composition uses cascade ALL + orphanRemoval; aggregation does not cascade REMOVE.',
      followUps: ['Is Car–Engine composition or aggregation?', 'Is Car–Wheel composition if wheels can be replaced?'],
    },
    {
      q: 'What does "favour composition over inheritance" mean and why?',
      a: 'Prefer getting behaviour by holding and delegating to other objects instead of extending a class. Inheritance couples the subclass to the parent\'s implementation details (fragile base class problem), is fixed at compile time, and Java allows only one superclass. Composition is loosely coupled, can change behaviour at runtime by swapping the part (strategy pattern), and lets you combine many behaviours. Use inheritance only for a true IS-A relationship.',
      followUps: ['Give an example where extending a JDK class causes a bug.', 'Which design patterns are based on composition?'],
    },
    {
      q: 'How do you map composition in JPA? What do cascade and orphanRemoval do?',
      a: 'On the parent: @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) List<OrderLine> lines; on the child: @ManyToOne(fetch = FetchType.LAZY) Order order. cascade = ALL propagates persist/merge/remove from the parent to the children. orphanRemoval = true deletes a child row when it is removed from the parent\'s collection. Together they make the children live and die with the parent.',
      followUps: ['What is the difference between CascadeType.REMOVE and orphanRemoval?', 'Why use helper methods addLine/removeLine?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Composition is best described as:',
      options: ['A weak HAS-A where parts are shared', 'An IS-A relationship using extends', 'A strong HAS-A where the whole owns its parts and they die with it', 'Two classes in the same file'], answer: 2,
      explanation: 'Composition means exclusive ownership and a shared lifecycle.',
      whyWrong: ['That is aggregation.', 'That is inheritance.', '', 'File placement has nothing to do with object relationships.'],
    },
    {
      difficulty: 'BASIC', question: 'Which pair is the best example of composition?',
      options: ['House – Room', 'Team – Player', 'Library – Member', 'Teacher – Student'], answer: 0,
      explanation: 'A room is built as part of one house and is destroyed with it.',
      whyWrong: ['', 'Players exist independently and can change teams (aggregation).', 'Members exist without the library (association/aggregation).', 'Teachers and students are independent (association).'],
    },
    {
      difficulty: 'BASIC', question: 'How is composition shown in a UML class diagram?',
      options: ['A hollow diamond at the whole\'s end', 'A filled (black) diamond at the whole\'s end', 'A hollow triangle at the parent\'s end', 'A dotted line'], answer: 1,
      explanation: 'Filled diamond = composition; hollow diamond = aggregation.',
      whyWrong: ['Hollow diamond means aggregation.', '', 'That is inheritance.', 'A dashed arrow is dependency or interface realisation.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Engine { Engine() { System.out.print("E"); } }
class Car {
    private final Engine engine = new Engine();
    Car() { System.out.print("C"); }
}
// in main:
new Car();
new Car();`,
      options: ['CE', 'EC', 'CECE', 'ECEC'], answer: 3,
      explanation: 'Each Car creates its own Engine. Field initialisers run before the constructor body, so every new Car prints E then C.',
      whyWrong: ['The field initialiser runs before the body, and two cars are created.', 'Two cars are created, not one.', 'The Engine is created before the constructor body prints C.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed, and what does it show?',
      code: `class Room { String name; Room(String n) { name = n; } }
class House {
    private final List<Room> rooms = new ArrayList<>();
    House() { rooms.add(new Room("Hall")); rooms.add(new Room("Kitchen")); }
    List<Room> getRooms() { return rooms; }
}
// in main:
House h = new House();
h.getRooms().clear();
System.out.println(h.getRooms().size());`,
      options: ['2', '0', 'UnsupportedOperationException', 'Compilation error'], answer: 1,
      explanation: 'The getter leaks the internal list, so outside code wiped the house\'s rooms. final protects the reference, not the contents. This breaks composition.',
      whyWrong: ['clear() emptied the real internal list.', '', 'ArrayList supports clear().', 'The code is valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which JPA mapping best models Order → OrderLine as composition?',
      options: ['@ManyToMany List<OrderLine> lines', '@OneToMany(mappedBy = "order") with no cascade', '@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)', '@OneToOne OrderLine line'], answer: 2,
      explanation: 'Cascade ALL saves/deletes lines with the order; orphanRemoval deletes a line removed from the collection.',
      whyWrong: ['An order line belongs to one order only.', 'Without cascade, lines are not saved or deleted with the order.', '', 'An order can have many lines.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The getter is changed to "return List.copyOf(rooms);". What happens now when main() calls h.getRooms().clear()?',
      code: `List<Room> getRooms() { return List.copyOf(rooms); }
// in main:
House h = new House();
h.getRooms().clear();`,
      options: ['UnsupportedOperationException is thrown', 'The house\'s rooms are cleared', 'A copy is cleared silently and the house is unchanged', 'Compilation error'], answer: 0,
      explanation: 'List.copyOf returns an unmodifiable list, so any modification throws UnsupportedOperationException. The internal list is protected.',
      whyWrong: ['', 'The caller only got an unmodifiable copy.', 'Unmodifiable lists do not silently ignore changes; they throw.', 'clear() exists on List, so it compiles.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed? (This is why "favour composition over inheritance" exists.)',
      code: `class CountingSet extends HashSet<String> {
    int addCount = 0;
    @Override public boolean add(String s) {
        addCount++; return super.add(s);
    }
    @Override public boolean addAll(Collection<? extends String> c) {
        addCount += c.size(); return super.addAll(c);
    }
}
// in main:
CountingSet s = new CountingSet();
s.addAll(List.of("a", "b", "c"));
System.out.println(s.addCount);`,
      options: ['3', '6', '0', 'Compilation error'], answer: 1,
      explanation: 'HashSet.addAll (inherited from AbstractCollection) internally calls add() for each element, which is our overridden add, so each element is counted twice. The subclass depends on the parent\'s hidden implementation. Wrapping a Set (composition) and delegating avoids this.',
      whyWrong: ['That would be correct only if addAll did not call add internally.', '', 'Both overrides increment the counter.', 'The code is valid.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What does "favour composition over inheritance" mean?',
      options: ['Never use extends in Java', 'Composition is faster than inheritance', 'Interfaces cannot be used with composition', 'Prefer holding and delegating to other objects for reuse; use inheritance only for a true IS-A relationship'], answer: 3,
      explanation: 'Composition gives loose coupling, runtime flexibility and avoids fragile base classes. Inheritance is still right for genuine IS-A.',
      whyWrong: ['Inheritance is fine for a genuine IS-A.', 'The reason is design, not speed.', 'Composition often holds a reference typed as an interface (strategy pattern).', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In the CompositionDemo, when is the Engine object actually freed after "car = null;"?',
      options: ['Immediately on that line', 'When main() calls engine.close()', 'At some later point when the garbage collector runs and finds it unreachable', 'Never, because Engine is final'], answer: 2,
      explanation: 'car = null only makes the Car (and its privately held Engine) unreachable. The GC reclaims them whenever it decides to run.',
      whyWrong: ['Java has no immediate destruction or destructors.', 'Engine has no close() method, and objects are not freed by calling methods.', '', 'The field is final, but that does not stop garbage collection of the object.'],
    },
  ],
  keyDefinitions: [
    { term: 'Composition', meaning: 'Strong HAS-A: the whole creates and exclusively owns its parts; they share its lifecycle.' },
    { term: 'Filled diamond (◆)', meaning: 'UML symbol for composition, at the whole\'s end of the line.' },
    { term: 'Delegation', meaning: 'The whole forwards work to its part (car.drive() calls engine.start()).' },
    { term: 'Defensive copy', meaning: 'Returning or storing a copy so outside code cannot change the internal part.' },
    { term: 'orphanRemoval', meaning: 'JPA option that deletes a child row when it is removed from the parent\'s collection.' },
    { term: 'Fragile base class', meaning: 'A subclass breaks because the parent\'s internal implementation changed or behaved unexpectedly.' },
  ],
  importantNotes: [
    'Composition = the whole creates the part, keeps it private, and never shares it.',
    'Leaking a part through a getter breaks composition; return copies or values.',
    'Java has no destructors: parts "die" by becoming unreachable together with the whole.',
    'JPA composition: cascade = ALL + orphanRemoval = true, or @Embedded / @ElementCollection.',
    'Favour composition over inheritance for code reuse.',
  ],
  quickRevision: [
    'Composition = strong HAS-A = filled diamond ◆.',
    'Examples: House–Room, Order–OrderLine, Human–Heart, Car–Engine (built inside).',
    'Test: delete the whole → part must go too? Yes → composition.',
    'Part created with new inside the whole; private final; no leaking getter.',
  ],
}
