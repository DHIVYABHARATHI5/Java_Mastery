import type { Lesson } from '../types'

export const association: Lesson = {
  slug: 'm2-association',
  readMinutes: 20,
  kidExplanation:
    'You know your friend Ravi, and Ravi knows you. You are two separate children: you live in different houses, you eat your own lunch, and if Ravi moves to another city you still exist. But you can call each other and play together. That "knowing each other" is association. In Java, two objects are associated when one object keeps a link (a reference) to the other so it can talk to it, but neither one owns the other.',
  simplerExplanation:
    'Association just means "is connected to". A child is connected to a school bus: the child rides it every day, but the child is not part of the bus and the bus is not part of the child. Another example: a customer and a shop. The customer visits the shop and the shop remembers the customer\'s orders. Both exist on their own; they are simply linked. In code, the link is a variable inside one class that points to an object of the other class.',
  definition:
    'Association is a relationship between two classes in which objects of one class hold a reference to objects of the other so they can use them. Each object has its own lifecycle, and neither owns the other. Association is described by multiplicity (one-to-one, one-to-many, many-to-one, many-to-many) and by direction (unidirectional or bidirectional). Aggregation and composition are special, stronger kinds of association.',
  why: [
    'Real systems are made of objects that work together: a Customer places Orders, a Student enrolls in Courses, an Employee belongs to a Department.',
    'It lets each class stay small and focused (single responsibility) while still cooperating through references.',
    'Multiplicity and direction decide your Java fields (a single reference or a collection) and, in JPA, your database tables and foreign keys.',
    'It is the base idea behind aggregation and composition, and behind JPA annotations like @OneToOne, @OneToMany, @ManyToOne and @ManyToMany.',
  ],
  realWorld: {
    title: 'Online shopping: Customer and Orders',
    text: 'On a shopping site, one customer (Asha) can place many orders, and every order belongs to exactly one customer. The customer\'s "My Orders" page lists her orders (Customer → Orders), and each order\'s invoice shows the customer name (Order → Customer). That is a one-to-many, bidirectional association. Asha\'s account existed before any order, and an old order record can remain for accounting even if she stops shopping. They are linked, not glued together.',
  },
  internal: [
    'An association is nothing more than a field. "private Customer customer;" inside Order stores the memory address (reference) of a Customer object on the heap. No copy of the Customer is made.',
    'One-to-one: a single reference on one or both sides (Person → Passport). One-to-many: a collection on the "one" side (Customer has List<Order>). Many-to-one: a single reference on the "many" side (Order has Customer). Many-to-many: a collection on both sides (Student has Set<Course>, Course has Set<Student>).',
    'Unidirectional: only one class holds the reference, so you can navigate only one way. Bidirectional: both classes hold references to each other, so you can navigate both ways, but you must keep both sides in sync yourself.',
    'Java does nothing automatically for bidirectional links. If you add an Order to customer.getOrders() but forget order.setCustomer(customer), the two sides disagree. That is why a helper method like addOrder() updates both sides.',
    'Because the objects only point at each other, each one becomes eligible for garbage collection only when nothing (no variable, no other object) references it any more.',
    'In a relational database, one-to-many is stored as a foreign key column on the "many" table (orders.customer_id). Many-to-many needs a separate join table (student_course with student_id and course_id).',
  ],
  syntax: {
    code: `// Unidirectional many-to-one: Order knows its Customer
class Order {
    private Customer customer;
}

// Bidirectional one-to-many: both sides know each other
class Customer {
    private List<Order> orders = new ArrayList<>();
}

// Many-to-many: a collection on both sides
class Student { private Set<Course> courses = new HashSet<>(); }
class Course  { private Set<Student> students = new HashSet<>(); }`,
    note: 'A single reference = "one". A collection = "many". A field on both sides = bidirectional.',
  },
  example: {
    title: 'Customer and Order: a bidirectional one-to-many association',
    code: `import java.util.ArrayList;
import java.util.List;

class Customer {
    private final String name;
    private final List<Order> orders = new ArrayList<>();

    Customer(String name) { this.name = name; }

    void addOrder(Order order) {
        orders.add(order);
        order.setCustomer(this);
    }

    String getName() { return name; }
    List<Order> getOrders() { return orders; }
}

class Order {
    private final int id;
    private Customer customer;

    Order(int id) { this.id = id; }

    void setCustomer(Customer customer) { this.customer = customer; }
    Customer getCustomer() { return customer; }
    int getId() { return id; }
}

public class AssociationDemo {
    public static void main(String[] args) {
        Customer asha = new Customer("Asha");
        Order o1 = new Order(101);
        Order o2 = new Order(102);

        asha.addOrder(o1);
        asha.addOrder(o2);

        System.out.println(asha.getName() + " has " + asha.getOrders().size() + " orders");
        for (Order o : asha.getOrders()) {
            System.out.println("Order " + o.getId() + " -> " + o.getCustomer().getName());
        }
    }
}`,
    output: `Asha has 2 orders
Order 101 -> Asha
Order 102 -> Asha`,
    lineByLine: [
      { lines: '1-2', text: 'Imports for the list that holds the "many" side.' },
      { lines: '4-6', text: 'Customer has a name and a List<Order>. The list is the "one-to-many" side of the association.' },
      { lines: '8', text: 'Constructor sets only the name. A Customer can exist with zero orders, so orders are not needed to create it.' },
      { lines: '10-13', text: 'Helper method that keeps BOTH sides in sync: it adds the order to the list and tells the order who its customer is.' },
      { lines: '15-16', text: 'Getters used by main() to navigate from Customer to its Orders.' },
      { lines: '19-21', text: 'Order has an id and a reference back to its Customer. This is the "many-to-one" side.' },
      { lines: '23', text: 'An Order is created on its own; it is linked to a customer later.' },
      { lines: '25-27', text: 'setCustomer stores the reference; getCustomer lets us navigate from Order back to Customer.' },
      { lines: '32-34', text: 'Three independent objects are created on the heap. None of them creates the others.' },
      { lines: '36-37', text: 'addOrder links each order to Asha in both directions.' },
      { lines: '39', text: 'Navigates Customer → Orders and prints the size of the list (2).' },
      { lines: '40-42', text: 'Navigates back Order → Customer for each order. This works only because the association is bidirectional.' },
    ],
  },
  execution: [
    'JVM starts main() in AssociationDemo.',
    'new Customer("Asha") creates a Customer on the heap with an empty orders list; the reference goes into asha.',
    'new Order(101) and new Order(102) create two Orders whose customer field is null for now.',
    'asha.addOrder(o1): o1 is added to Asha\'s list, then o1.setCustomer(asha) stores Asha\'s reference inside o1. Same for o2.',
    'Now Asha → [o1, o2] and o1 → Asha, o2 → Asha. The objects point at each other; nothing was copied.',
    'Line 39 prints "Asha has 2 orders".',
    'The loop visits o1 and o2. For each, getCustomer() returns the same Asha object, so it prints "Order 101 -> Asha" and "Order 102 -> Asha".',
  ],
  diagram: {
    title: 'Multiplicity and direction',
    ascii: `ONE-TO-ONE             Person ──────────── Passport
                         1                   1

ONE-TO-MANY (bi-dir)   Customer ◀─────────▶ Order
                         1                   *
   Customer.orders : List<Order>   Order.customer : Customer

MANY-TO-MANY           Student  ◀─────────▶ Course
                         *                   *
   DB:  student ──< student_course >── course   (join table)

UNIDIRECTIONAL         Order ─────────────▶ Product
   Order knows Product; Product does not know Order.

  HEAP after the example:
  ┌───────────────┐  orders[0] ┌─────────────┐
  │ Customer Asha │───────────▶│ Order 101   │
  │               │◀───────────│  customer   │
  │               │  orders[1] ├─────────────┤
  │               │───────────▶│ Order 102   │
  │               │◀───────────│  customer   │
  └───────────────┘            └─────────────┘`,
  },
  mistakes: [
    { mistake: 'Adding to one side only: customer.getOrders().add(order) without order.setCustomer(customer).', fix: 'Write a helper like addOrder()/removeOrder() that updates both sides of a bidirectional link every time.' },
    { mistake: 'Generating toString(), equals() or hashCode() (for example with Lombok @Data) that includes both sides of a bidirectional link.', fix: 'Each side calls the other forever and you get StackOverflowError. Exclude the back-reference (e.g. @ToString.Exclude) or print only an id.' },
    { mistake: 'Making every association bidirectional "just in case".', fix: 'Start unidirectional. Add the reverse direction only when you really navigate that way; every extra side is extra syncing code.' },
    { mistake: 'Thinking a many-to-many can be stored with a single foreign key column.', fix: 'Many-to-many always needs a join table in the database (and a collection on each side in Java).' },
    { mistake: 'Calling every link "composition".', fix: 'Plain association has no ownership. Only call it composition when the part is created and owned by the whole and dies with it.' },
  ],
  realTimeUsage: [
    'JPA one-to-many: in Customer, @OneToMany(mappedBy = "customer") private List<Order> orders; in Order, @ManyToOne @JoinColumn(name = "customer_id") private Customer customer;. The @ManyToOne side owns the foreign key.',
    'JPA many-to-many: @ManyToMany @JoinTable(name = "student_course", joinColumns = @JoinColumn(name = "student_id"), inverseJoinColumns = @JoinColumn(name = "course_id")) private Set<Course> courses;.',
    'JPA one-to-one: User and UserProfile with @OneToOne and @JoinColumn(name = "profile_id"), or @MapsId to share the primary key.',
    'Spring Data JPA queries walk associations: findByCustomerName(String name) in OrderRepository follows Order → Customer.',
    'REST APIs often return DTOs instead of entities so that bidirectional associations do not cause infinite JSON (Jackson\'s @JsonManagedReference / @JsonBackReference or @JsonIgnore are the alternatives).',
  ],
  interview: [
    {
      q: 'What is association in Java? Give an example.',
      a: 'Association is a relationship where one object holds a reference to another to use it, and both have independent lifecycles. Example: Order has a reference to Customer. It can be one-to-one, one-to-many, many-to-one or many-to-many, and unidirectional or bidirectional. Aggregation and composition are specialised forms of association that add ownership.',
      followUps: ['How is association different from aggregation?', 'How is association different from inheritance?'],
    },
    {
      q: 'What is the difference between a unidirectional and a bidirectional association?',
      a: 'In a unidirectional association only one class holds the reference (Order → Customer), so navigation goes one way. In a bidirectional association both classes hold references (Customer has List<Order>, Order has Customer). Bidirectional is more convenient for navigation but you must keep both sides consistent, usually with helper methods, and you must avoid infinite recursion in toString/equals/JSON.',
      followUps: ['In JPA, what does mappedBy mean?', 'Which side is the owning side?'],
    },
    {
      q: 'How do you map a one-to-many association in JPA, and which side owns it?',
      a: 'Put @ManyToOne with @JoinColumn on the child (Order.customer) and @OneToMany(mappedBy = "customer") on the parent (Customer.orders). The @ManyToOne side is the owning side because its table holds the foreign key; mappedBy marks the inverse side, which Hibernate does not use to write the foreign key. Defaults: @OneToMany and @ManyToMany are LAZY; @ManyToOne and @OneToOne are EAGER.',
      followUps: ['What is the N+1 select problem?', 'Why is FetchType.LAZY usually preferred on @ManyToOne too?'],
    },
    {
      q: 'How is a many-to-many association stored in a database and in Java?',
      a: 'In the database it needs a join table holding two foreign keys (student_id, course_id). In Java each side has a collection (Set<Course> in Student, Set<Student> in Course). In JPA one side declares @ManyToMany with @JoinTable and the other uses mappedBy. If the link itself needs data (enrolled date, grade), model the join table as its own entity with two @ManyToOne associations.',
      followUps: ['Why is Set often preferred over List for @ManyToMany?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which statement best describes association?',
      options: ['Two classes are linked through a reference, and each object has its own independent lifecycle', 'One class extends another class', 'One class is created inside another and dies with it', 'Two classes are in the same package'], answer: 0,
      explanation: 'Association means objects know and use each other through references, with no ownership.',
      whyWrong: ['', 'That is inheritance (IS-A).', 'That is composition, a special strong form of association.', 'Packages organise code; they do not create object relationships.'],
    },
    {
      difficulty: 'BASIC', question: 'One Customer can place many Orders, and each Order belongs to one Customer. What is this multiplicity from the Customer\'s side?',
      options: ['One-to-one', 'Many-to-many', 'One-to-many', 'None, it is inheritance'], answer: 2,
      explanation: 'One customer → many orders is one-to-many (from the Order side it is many-to-one).',
      whyWrong: ['A customer can have more than one order.', 'Each order has only one customer.', '', 'Order is not a kind of Customer.'],
    },
    {
      difficulty: 'BASIC', question: 'In a unidirectional association from Order to Product, which is true?',
      options: ['Product has a field referring to Order', 'Both classes must refer to each other', 'Neither class has a field of the other type', 'Order has a field referring to Product, but Product has none referring to Order'], answer: 3,
      explanation: 'Unidirectional means only one side holds the reference, so navigation goes one way.',
      whyWrong: ['The direction is reversed.', 'That is bidirectional.', 'Then there would be no association at all.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Using the Customer and Order classes from the example, what is printed?',
      code: `Customer c = new Customer("Asha");
Order o = new Order(1);
c.getOrders().add(o);
System.out.println(o.getCustomer());`,
      options: ['Asha', 'null', 'Compilation error', 'NullPointerException'], answer: 1,
      explanation: 'The order was added to the list directly, bypassing addOrder(), so setCustomer() was never called. The back-reference is still null; printing null is fine.',
      whyWrong: ['Java does not sync the other side automatically.', '', 'The code is valid; getOrders() returns the list.', 'Printing a null reference prints "null"; no method is called on it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'How is a Student–Course many-to-many association normally represented in Java classes?',
      options: ['Student extends Course', 'A single Course field in Student only', 'A collection of Courses in Student and a collection of Students in Course', 'An int courseId in Student'], answer: 2,
      explanation: 'Many on both sides means a collection on both sides (if you need to navigate both ways).',
      whyWrong: ['A student is not a kind of course.', 'A single field allows only one course per student.', '', 'One id can point to only one course.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In JPA, Customer has @OneToMany(mappedBy = "customer") and Order has @ManyToOne @JoinColumn(name = "customer_id"). Which side owns the relationship?',
      options: ['Order (the @ManyToOne side), because its table has the foreign key', 'Customer, because it has the list', 'Both sides equally', 'Neither; Hibernate creates a join table'], answer: 0,
      explanation: 'The owning side is the one that maps the foreign key. mappedBy marks the inverse (non-owning) side.',
      whyWrong: ['', 'mappedBy means "I am the inverse side".', 'JPA has exactly one owning side for a bidirectional relationship.', 'With @JoinColumn and mappedBy, no join table is created.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens when this runs?',
      code: `class Customer {
    String name = "Asha";
    List<Order> orders = new ArrayList<>();
    public String toString() { return name + orders; }
}
class Order {
    Customer customer;
    public String toString() { return "Order of " + customer; }
}
// in main:
Customer c = new Customer();
Order o = new Order();
c.orders.add(o);
o.customer = c;
System.out.println(c);`,
      options: ['Asha[Order of Asha]', 'Asha[]', 'Compilation error', 'StackOverflowError'], answer: 3,
      explanation: 'Customer.toString prints its orders, each Order.toString prints its customer, which prints its orders again... The bidirectional link causes endless recursion.',
      whyWrong: ['The recursion never stops at one level.', 'The list is not empty.', 'The code compiles fine.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about association, aggregation and composition is correct?',
      options: ['They are three unrelated concepts', 'Aggregation and composition are special kinds of association that add ownership', 'Composition is weaker than association', 'Association always means the part dies with the whole'], answer: 1,
      explanation: 'Association is the general "uses/knows" link. Aggregation adds a weak whole–part (HAS-A) meaning; composition adds strong ownership and a shared lifecycle.',
      whyWrong: ['They form a hierarchy: association ⊃ aggregation ⊃ composition.', '', 'Composition is the strongest form.', 'Shared lifecycle is the rule for composition only.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What are the default fetch types in JPA?',
      options: ['All associations are EAGER', 'All associations are LAZY', '@OneToMany and @ManyToMany are LAZY; @ManyToOne and @OneToOne are EAGER', '@ManyToOne is LAZY; @OneToMany is EAGER'], answer: 2,
      explanation: 'By the JPA spec, "to-many" defaults to LAZY and "to-one" defaults to EAGER. Many teams set @ManyToOne(fetch = FetchType.LAZY) explicitly to avoid unwanted joins.',
      whyWrong: ['To-many associations are LAZY by default.', 'To-one associations are EAGER by default.', '', 'It is the other way round.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How is a many-to-many association stored in a relational database?',
      options: ['With a join table holding two foreign keys', 'With a foreign key column in only one of the tables', 'By duplicating every row in both tables', 'Relational databases cannot store it'], answer: 0,
      explanation: 'A join table such as student_course(student_id, course_id) links the two tables. JPA creates/uses it via @JoinTable.',
      whyWrong: ['', 'One column can hold only one value, which gives one-to-many at most.', 'Duplicating data breaks normalisation and is not how it is done.', 'Join tables are the standard solution.'],
    },
  ],
  keyDefinitions: [
    { term: 'Association', meaning: 'A link between two classes through a reference; both objects have independent lifecycles.' },
    { term: 'Multiplicity', meaning: 'How many objects take part on each side: 1–1, 1–many, many–1, many–many.' },
    { term: 'Unidirectional', meaning: 'Only one class holds the reference; navigation is one way.' },
    { term: 'Bidirectional', meaning: 'Both classes hold references to each other; both sides must be kept in sync.' },
    { term: 'Owning side (JPA)', meaning: 'The side that maps the foreign key (@JoinColumn / @JoinTable); the other side uses mappedBy.' },
    { term: 'Join table', meaning: 'A table with two foreign keys used to store a many-to-many relationship.' },
  ],
  importantNotes: [
    'Association = "knows / uses". No ownership, independent lifecycles.',
    'Single reference = one; collection = many.',
    'Bidirectional links are not synced automatically: use helper methods.',
    'Never include both sides of a bidirectional link in toString/equals/hashCode or JSON.',
    'Aggregation and composition are special cases of association.',
  ],
  quickRevision: [
    '1–1: Person–Passport. 1–many: Customer–Order. many–many: Student–Course.',
    'JPA: @OneToOne, @OneToMany(mappedBy), @ManyToOne + @JoinColumn, @ManyToMany + @JoinTable.',
    'Owning side = foreign key side (@ManyToOne in one-to-many).',
    'To-many defaults LAZY; to-one defaults EAGER.',
  ],
}
