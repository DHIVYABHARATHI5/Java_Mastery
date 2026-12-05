import type { Lesson } from '../types'

export const encapsulation: Lesson = {
  slug: 'm2-encapsulation',
  javaVersion: 'Records: Java 16+',
  readMinutes: 20,
  kidExplanation:
    'Think of a piggy bank. The coins are inside, and you cannot just reach in and grab them. There is one slot to put coins in, and the only way to take money out is to open it with the key. The piggy bank keeps the coins safe and decides how they go in and out. Encapsulation is the same: an object keeps its data locked inside (private) and gives you only a few safe "slots" (methods) to put data in or read it.',
  simplerExplanation:
    'Think of a medicine capsule. The medicine powder is inside the capsule cover, so it does not spill and nobody touches it directly. You just swallow the capsule. That is where the word "encapsulation" comes from: putting things inside a capsule. Another example: an ATM. The cash is locked inside the machine. You cannot open the box and take money; you must use the screen, enter your PIN and an amount, and the machine checks that you have enough balance before giving you cash. The ATM methods (withdraw, check balance) protect the cash (the data).',
  definition:
    'Encapsulation is the OOP principle of bundling data (fields) and the methods that work on that data into a single unit (a class), and restricting direct access to the data. In Java this is done by making fields private and exposing controlled public methods (getters, setters with validation, or business methods like deposit()). The class stays in charge of its own state and can guarantee that it is always valid.',
  why: [
    'Data protection: nobody outside can set balance = -5000 or age = -3, because every change goes through a method that validates it.',
    'Keeps objects valid (class invariants): an account balance is never negative, an email always contains "@".',
    'Freedom to change internals: you can rename a field, change its type, or calculate a value on the fly without breaking the code that calls your methods.',
    'Read-only or write-only control: provide only a getter (read-only) or only a business method (no direct setter).',
    'Easier debugging and thread-safety: all changes pass through a few methods, so you can log, validate or synchronise in one place.',
  ],
  realWorld: {
    title: 'A bank locker room',
    text: 'Customers cannot walk into the bank vault and open lockers by themselves. A staff member checks your ID, verifies your key and signature, records the visit in a register, and only then opens your locker. The vault is the private data, the staff member\'s procedure is the public method, and the register is the history the object keeps. Because every visit goes through the procedure, the bank can guarantee safety.',
  },
  internal: [
    'private is enforced by the compiler: code in any other class that writes acc.balance gets "balance has private access in BankAccount". The check is per class, not per object, so one BankAccount method can read another BankAccount\'s private fields.',
    'A getter returns the value of a field (getBalance()). For boolean fields the convention is isActive(). A setter changes a field (setSalary(double)) and is the right place for validation. These JavaBean naming conventions are what frameworks like Spring, Jackson and Hibernate look for.',
    'Not every field needs a setter. Fields that must never change (accountNo) are declared final, set once in the constructor, and have only a getter. State changes like balance should happen through business methods (deposit/withdraw), not a generic setBalance().',
    'Returning a mutable object from a getter leaks your internal state: the caller can modify the list you return. Return an unmodifiable view (Collections.unmodifiableList), a copy (List.copyOf / new ArrayList<>(list)), or an immutable type.',
    'final on a reference field only stops reassignment of the reference. "private final List<String> history" can still be modified with add(). final does not make the object immutable.',
    'An immutable class: declare it final (no subclass can add mutable behaviour), make all fields private final, set them in the constructor, provide no setters, make defensive copies of mutable inputs and outputs, and return new objects for "changes" (like String.toUpperCase()). String, Integer, LocalDate and BigDecimal are immutable.',
    'Records (Java 16+): "record EmployeeDto(Long id, String name)" generates private final fields, a canonical constructor, accessors named id() and name() (not getId()), equals(), hashCode() and toString(). A compact constructor can validate or copy inputs. Records are shallowly immutable: a List component can still be changed unless you copy it with List.copyOf.',
  ],
  syntax: {
    code: `// 1. Encapsulated mutable class
class Employee {
    private String name;
    private double salary;

    public String getName() { return name; }
    public double getSalary() { return salary; }
    public void setSalary(double salary) {
        if (salary < 0) throw new IllegalArgumentException("salary < 0");
        this.salary = salary;
    }
}

// 2. Immutable class
final class Money {
    private final long paise;
    public Money(long paise) { this.paise = paise; }
    public long getPaise() { return paise; }
    public Money add(Money other) { return new Money(paise + other.paise); }
}

// 3. Record (Java 16+) with a compact constructor
record EmployeeDto(Long id, String name, List<String> skills) {
    EmployeeDto {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name required");
        skills = List.copyOf(skills);      // defensive, unmodifiable copy
    }
}`,
    note: 'private fields + public methods that protect them. Prefer immutability where possible.',
  },
  example: {
    title: 'A BankAccount that protects its balance and history',
    code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class BankAccount {
    private final String accountNo;
    private double balance;
    private final List<String> history = new ArrayList<>();

    public BankAccount(String accountNo, double openingBalance) {
        if (openingBalance < 0) {
            throw new IllegalArgumentException("Opening balance cannot be negative");
        }
        this.accountNo = accountNo;
        this.balance = openingBalance;
        history.add("OPEN " + openingBalance);
    }

    public String getAccountNo() {
        return accountNo;
    }

    public double getBalance() {
        return balance;
    }

    public List<String> getHistory() {
        return Collections.unmodifiableList(history);
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Deposit must be positive");
        }
        balance += amount;
        history.add("DEP " + amount);
    }

    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            history.add("FAILED " + amount);
            return false;
        }
        balance -= amount;
        history.add("WD " + amount);
        return true;
    }

    public static void main(String[] args) {
        BankAccount acc = new BankAccount("SB-101", 500);
        acc.deposit(200);
        System.out.println(acc.withdraw(1000));
        System.out.println(acc.withdraw(300));
        System.out.println(acc.getAccountNo() + " balance: " + acc.getBalance());
        System.out.println(acc.getHistory());

        try {
            acc.getHistory().add("HACK");
        } catch (UnsupportedOperationException e) {
            System.out.println("History is read-only");
        }

        try {
            acc.deposit(-50);
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}`,
    output: `false
true
SB-101 balance: 400.0
[OPEN 500.0, DEP 200.0, FAILED 1000.0, WD 300.0]
History is read-only
Error: Deposit must be positive`,
    lineByLine: [
      { lines: '1-3', text: 'Imports for the list that stores the transaction history.' },
      { lines: '6', text: 'private final: the account number can be read but never changed after construction.' },
      { lines: '7', text: 'private: nobody outside can write acc.balance = 1000000. It changes only through deposit() and withdraw().' },
      { lines: '8', text: 'The history list is private and final. final only stops reassignment; the list itself can still grow inside this class.' },
      { lines: '10-17', text: 'The constructor validates the opening balance, so an invalid object can never be created.' },
      { lines: '19-25', text: 'Getters give read-only access. There is deliberately NO setBalance() and NO setAccountNo().' },
      { lines: '27-29', text: 'Returns an unmodifiable VIEW of the list. Callers can read the history but cannot add, remove or clear entries.' },
      { lines: '31-37', text: 'A business method instead of a setter. It rejects zero or negative deposits by throwing an exception, then updates balance and history together.' },
      { lines: '39-47', text: 'Withdraw protects the rule "balance never goes negative". On failure it records the attempt and returns false.' },
      { lines: '50-51', text: 'Opens the account with 500 and deposits 200, so the balance is 700.' },
      { lines: '52', text: '1000 is more than 700, so the withdrawal is refused: prints false.' },
      { lines: '53', text: '300 is allowed: prints true and the balance becomes 400.' },
      { lines: '54-55', text: 'Reads state only through getters.' },
      { lines: '57-61', text: 'Trying to modify the returned history throws UnsupportedOperationException. The internal list is safe.' },
      { lines: '63-67', text: 'An invalid deposit is rejected with a clear error message.' },
    ],
  },
  execution: [
    'new BankAccount("SB-101", 500): 500 is not negative, so the fields are set and history becomes [OPEN 500.0].',
    'deposit(200): valid → balance 700.0, history adds "DEP 200.0".',
    'withdraw(1000): 1000 > 700 → history adds "FAILED 1000.0", returns false. Prints false.',
    'withdraw(300): valid → balance 400.0, history adds "WD 300.0", returns true. Prints true.',
    'Prints "SB-101 balance: 400.0", then the history list via its toString().',
    'getHistory().add("HACK"): the unmodifiable view throws UnsupportedOperationException, which is caught → "History is read-only".',
    'deposit(-50): validation fails → IllegalArgumentException caught → "Error: Deposit must be positive". The balance is still 400.0.',
  ],
  diagram: {
    title: 'The capsule: private data, public doors',
    ascii: `                 OUTSIDE WORLD (other classes)
     acc.balance = -999   ✘ compile error (private)
          │            │              │
     deposit(200)  withdraw(300)  getHistory()
          │            │              │
 ┌────────▼────────────▼──────────────▼────────┐
 │  BankAccount           public methods        │
 │  ┌────────────────────────────────────────┐ │
 │  │ validate → update → record history     │ │
 │  └───────────────────┬────────────────────┘ │
 │          ┌───────────▼───────────┐          │
 │          │ private accountNo     │  final   │
 │          │ private balance       │          │
 │          │ private history (List)│──▶ read-only view out
 │          └───────────────────────┘          │
 └─────────────────────────────────────────────┘
   Data + methods bundled; state changes only through the doors`,
  },
  mistakes: [
    { mistake: 'Making fields public "to save time": public double balance;', fix: 'Make fields private and expose only the operations that make sense. Public fields allow invalid state and cannot be changed later without breaking callers.' },
    { mistake: 'Generating a getter AND a setter for every field automatically.', fix: 'That is encapsulation in name only. Add setters only where change is allowed, put validation in them, and prefer business methods (deposit) over raw setters (setBalance).' },
    { mistake: 'Returning an internal mutable list or Date from a getter.', fix: 'Return Collections.unmodifiableList(list), List.copyOf(list), or a copy. Use java.time types, which are immutable, instead of Date.' },
    { mistake: 'Assuming final makes an object immutable: private final List<String> items.', fix: 'final only stops reassignment. The list contents can still change. Use an unmodifiable or copied list.' },
    { mistake: 'Calling record accessors with getter names: dto.getName().', fix: 'Records generate name(), not getName(). (Jackson and Spring understand record accessors.)' },
    { mistake: 'Returning JPA entities straight from REST controllers.', fix: 'Map them to DTOs (often records) that expose only the fields the client should see. This hides sensitive fields like passwordHash and avoids lazy-loading surprises.' },
  ],
  realTimeUsage: [
    'JPA entities keep fields private and are accessed through getters/setters (often generated by Lombok @Getter/@Setter). Hibernate can use field access or property access depending on where @Id is placed.',
    'Spring Boot REST APIs use records as request/response DTOs: record CreateEmployeeRequest(@NotBlank String name, @Email String email). Bean Validation (@Valid) and Jackson work with records.',
    'Spring @ConfigurationProperties can bind application.yml settings into an immutable record or a class with private fields.',
    'Immutable value objects in domain code: Money, LocalDate, BigDecimal. They are thread-safe and safe to use as HashMap keys.',
    'Entities expose business methods (order.addItem(item), account.withdraw(amount)) instead of public setters for collections, so invariants such as "total = sum of items" stay correct.',
  ],
  interview: [
    {
      q: 'What is encapsulation and how do you achieve it in Java?',
      a: 'Encapsulation is bundling data and the methods that operate on it into one class while hiding the data from direct outside access. In Java: declare fields private, expose public methods (getters, validated setters, business methods), avoid setters for values that must not change (use final fields set in the constructor), and never leak references to internal mutable objects.',
      followUps: ['Is a class with public getters and setters for every field well encapsulated?', 'How is encapsulation different from abstraction?'],
    },
    {
      q: 'How do you create an immutable class in Java?',
      a: 'Declare the class final; make all fields private and final; set them only in the constructor; provide no setters; make defensive copies of mutable constructor arguments and of mutable values returned by getters; and return a new object for any "modification". For simple data carriers, a record does most of this automatically, but you still need List.copyOf (or similar) for mutable components.',
      followUps: ['Why is String immutable?', 'Why are immutable objects thread-safe?', 'Why do immutable objects make good HashMap keys?'],
    },
    {
      q: 'What is a record and is it fully immutable?',
      a: 'A record (Java 16+) is a concise immutable data carrier. "record Point(int x, int y)" generates private final fields, a canonical constructor, accessors x() and y(), and equals/hashCode/toString based on all components. It cannot extend another class and its fields cannot be reassigned. It is only shallowly immutable: if a component is a mutable List, the list contents can still change, so copy it in a compact constructor with List.copyOf.',
      followUps: ['Can a record have extra methods or static fields?', 'Can a record be a JPA entity?', 'What is a compact constructor?'],
    },
    {
      q: 'Why do we use getters and setters instead of public fields?',
      a: 'Methods let the class validate input, keep related fields consistent, make a field read-only, compute values lazily, add logging or events, and change the internal representation later without breaking callers. Frameworks such as Spring, Jackson and Hibernate also rely on the JavaBean getter/setter conventions.',
      followUps: ['What problems does Lombok @Data cause on JPA entities?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which best describes encapsulation?',
      options: ['A class inheriting fields from a parent', 'Bundling data with the methods that use it, and restricting direct access to the data', 'Hiding which implementation of an interface is used', 'Writing many methods with the same name'], answer: 1,
      explanation: 'Encapsulation = data + methods in one unit, with the data hidden (usually private).',
      whyWrong: ['That is inheritance.', '', 'That is abstraction.', 'That is overloading.'],
    },
    {
      difficulty: 'BASIC', question: 'For good encapsulation, fields should usually be declared:',
      options: ['public', 'protected', 'static', 'private'], answer: 3,
      explanation: 'private fields can be accessed only inside the class, so all access goes through controlled methods.',
      whyWrong: ['Anyone could change them directly.', 'Subclasses and the whole package could change them directly.', 'static is about class-level sharing, not hiding.', ''],
    },
    {
      difficulty: 'BASIC', question: 'By JavaBean convention, what is the getter for the field "private boolean active;"?',
      options: ['isActive()', 'getActive()', 'active()', 'fetchActive()'], answer: 0,
      explanation: 'For primitive boolean fields the convention is isXxx(). Frameworks such as Jackson and Spring recognise it.',
      whyWrong: ['', 'Allowed for the Boolean wrapper, but the boolean convention is isActive().', 'That is the record accessor style, not the JavaBean style.', 'Not a recognised convention.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Person {
    private int age;
    void setAge(int age) { if (age >= 0) this.age = age; }
    int getAge() { return age; }
}

Person p = new Person();
p.setAge(25);
p.setAge(-5);
System.out.println(p.getAge());`,
      options: ['-5', '0', '25', 'IllegalArgumentException'], answer: 2,
      explanation: 'The setter ignores the invalid value -5, so age stays 25.',
      whyWrong: ['The validation rejects negative values.', 'age was set to 25 first.', '', 'This setter ignores bad input silently; it does not throw.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Team {
    private final List<String> members = new ArrayList<>();
    List<String> getMembers() { return members; }
}

Team t = new Team();
t.getMembers().add("Ravi");
System.out.println(t.getMembers().size());`,
      options: ['1', '0', 'Compilation error: members is final', 'UnsupportedOperationException'], answer: 0,
      explanation: 'The getter returns the real internal list, so outside code can modify it. final only stops reassigning the field. This is an encapsulation leak.',
      whyWrong: ['', 'The add() changed the same list the getter returns.', 'final does not stop add(); it only stops members = new ...', 'An ArrayList is modifiable; nothing wraps it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `record Point(int x, int y) {}

Point pt = new Point(1, 2);
System.out.println(pt.x() + " " + pt);`,
      options: ['1 Point@1b6d3586', 'Compilation error: no method x()', '1 (1, 2)', '1 Point[x=1, y=2]'], answer: 3,
      explanation: 'Records generate accessor x() and a toString() in the form Point[x=1, y=2].',
      whyWrong: ['Records override toString(); you do not see a hash code.', 'x() is generated automatically.', 'That is not the record toString() format.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `record Age(int value) {
    Age {
        if (value < 0) throw new IllegalArgumentException("negative");
    }
}

try {
    new Age(-1);
    System.out.println("created");
} catch (IllegalArgumentException e) {
    System.out.println("rejected: " + e.getMessage());
}`,
      options: ['created', 'rejected: negative', 'Compilation error: records cannot have constructors', 'created, then rejected: negative'], answer: 1,
      explanation: 'The compact constructor runs before the fields are assigned and throws for -1, so "created" is never printed.',
      whyWrong: ['The constructor throws before that line.', '', 'Records support compact constructors for validation.', 'Execution jumps to catch as soon as the exception is thrown.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `record Squad(List<String> members) {}

List<String> names = new ArrayList<>(List.of("A"));
Squad s = new Squad(names);
names.add("B");
s.members().add("C");
System.out.println(s.members());`,
      options: ['[A]', 'UnsupportedOperationException', '[A, B, C]', 'Compilation error: record fields are final'], answer: 2,
      explanation: 'Records are only shallowly immutable. The record stores the same list reference, so changes through names and through members() are both visible. Fix: members = List.copyOf(members) in a compact constructor.',
      whyWrong: ['The record shares the original list; it is not a copy.', 'The stored list is a normal ArrayList.', '', 'final stops reassigning the field, not changing the list.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Boot endpoint returns the User JPA entity directly, and the JSON includes passwordHash. What is the best fix?',
      options: ['Return a UserResponse DTO (for example, a record) containing only the fields the client needs', 'Make passwordHash public', 'Remove the getter and make the field static', 'Encrypt the whole JSON response'], answer: 0,
      explanation: 'A DTO hides internal fields and decouples the API contract from the database model. (@JsonIgnore works too, but DTOs are the cleaner design.)',
      whyWrong: ['', 'That exposes it even more.', 'static fields are not persisted per row, so this breaks the entity.', 'The client would still receive the hash once decrypted.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which change makes this class properly immutable? "public final class Order { private final List<Item> items; public Order(List<Item> items) { this.items = items; } public List<Item> getItems() { return items; } }"',
      options: ['Remove final from the class', 'Add a setItems() method', 'Make items public', 'Store List.copyOf(items) in the constructor (and return it from the getter)'], answer: 3,
      explanation: 'Right now the caller still holds the original list and can change it, and the getter exposes it. A defensive, unmodifiable copy closes both leaks.',
      whyWrong: ['A non-final class can be subclassed with mutable behaviour.', 'Setters are the opposite of immutability.', 'Public fields break encapsulation.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Encapsulation', meaning: 'Bundling data and methods in a class and hiding the data behind controlled access.' },
    { term: 'Getter / Setter', meaning: 'Methods that read (getX/isX) or change (setX) a private field, with validation in setters.' },
    { term: 'Class invariant', meaning: 'A rule that must always hold for an object, e.g. balance >= 0.' },
    { term: 'Defensive copy', meaning: 'A copy of a mutable object made on input or output so outsiders cannot change internal state.' },
    { term: 'Immutable object', meaning: 'An object whose state cannot change after construction (String, LocalDate, records with immutable components).' },
    { term: 'Record', meaning: 'Java 16+ concise, shallowly immutable data class with generated constructor, accessors, equals, hashCode and toString.' },
  ],
  importantNotes: [
    'private fields + public methods = encapsulation.',
    'Validate in constructors and setters so objects are always valid.',
    'final reference ≠ immutable object.',
    'Never return internal mutable collections; return unmodifiable views or copies.',
    'Record accessors are name(), not getName(). Records are shallowly immutable.',
  ],
  quickRevision: [
    'Capsule: data inside, methods are the doors.',
    'Prefer business methods (deposit/withdraw) over raw setters.',
    'Immutable class: final class, private final fields, no setters, defensive copies.',
    'Spring: records for DTOs, entities with private fields, never expose entities directly.',
  ],
}
