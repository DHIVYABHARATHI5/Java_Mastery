import type { Lesson } from '../types'

export const accessModifiers: Lesson = {
  slug: 'm2-access-modifiers',
  readMinutes: 20,
  kidExplanation:
    'Think about your house. Your diary is in your own room, and only you can read it (private). The TV in the living room can be used by everyone in your family (default, "family only"). Your bicycle can be used by your family AND by your cousins, even if they live in another city (protected). The front-door doorbell can be pressed by anyone on the street (public). Access modifiers are these rules in Java: they decide WHO is allowed to touch each thing.',
  simplerExplanation:
    'Think of a school. Your answer sheet: only you (private). The class notice board: only students of your class (default / package). The school sports ground: students of your school and also students from partner branch schools that "belong to the family" (protected). The school website: anyone in the world (public). Another example: a company office. The CEO cabin is private, the team room is open to the same team (package), the training room is open to the team plus trainees from sister companies (protected), and the reception is open to all visitors (public).',
  definition:
    'Access modifiers are keywords that control the visibility of classes, constructors, methods and fields. Java has four access levels: private (only inside the same class), default / package-private (no keyword; only inside the same package), protected (same package plus subclasses in other packages), and public (everywhere). Top-level classes can only be public or package-private.',
  why: [
    'They are the tool that makes encapsulation possible: private fields cannot be touched from outside.',
    'They define a clear public API. Everything that is not public can be changed later without breaking other teams\' code.',
    'Package-private lets classes in the same package cooperate without exposing helpers to the whole application.',
    'protected gives subclasses (even in other packages) the hooks they need without opening the member to everyone.',
    'Frameworks behave differently based on visibility (Spring proxies, JPA constructors, JUnit 5 test methods), so it matters in real projects and interviews.',
  ],
  realWorld: {
    title: 'Access cards in an office building',
    text: 'An employee badge decides which doors open. The server room opens only for the IT admin (private). Floor 3 opens for everyone working on floor 3 (package). The training hall opens for floor-3 staff and also for interns from partner companies who are part of the programme (protected). The ground-floor cafeteria opens for everybody, including visitors (public). The building (compiler) checks the badge at every door.',
  },
  internal: [
    'Visibility is checked at compile time. Accessing a member you cannot see gives errors such as "pin has private access in Account" or "branch is not public in Account; cannot be accessed from outside package". The JVM verifies access again when classes are linked.',
    'private: visible only inside the top-level class body where it is declared, including its nested classes. The check is per class, not per object, so a method can read the private fields of another object of the same class (useful in equals()).',
    'default (package-private): written with NO keyword. Visible to every class in the same package, whether or not it is a subclass. Not visible from any other package, not even from subclasses there.',
    'protected: everything default allows, PLUS subclasses in other packages. Across packages, a subclass can access a protected member only through its own type (this, super, or a reference of the subclass type), not through a reference of the parent type.',
    'public: visible everywhere the class itself is visible. A public member of a package-private class is still not reachable from other packages. Since Java 9, a module must also export the package.',
    'Top-level classes can only be public or package-private. Only one public top-level class per file, and its name must match the file name. Nested (member) classes can use all four modifiers.',
    'Overriding rule: an overriding method cannot have weaker access than the method it overrides. public → must stay public; protected → protected or public; default → default, protected or public. Interface methods are public, so implementations must be public.',
    'Private methods are not inherited and cannot be overridden. A method with the same name in a subclass is a completely new method.',
    'Local variables and parameters cannot have access modifiers; their scope is already limited to the block.',
  ],
  syntax: {
    code: `package com.shop.model;

public class Product {                 // visible everywhere
    private double costPrice;          // only inside Product
    String warehouseCode;              // default: only com.shop.model
    protected double basePrice;        // package + subclasses anywhere
    public String name;                // everywhere

    private void audit() { }           // helper, hidden
    void restock() { }                 // package helper
    protected double price() { return basePrice; }   // subclass hook
    public String label() { return name; }           // public API
}

class PriceCache { }                   // package-private top-level class

/*  Visibility table
                 Same class  Same package  Subclass (other pkg)  World
    private          ✔            ✘               ✘               ✘
    default          ✔            ✔               ✘               ✘
    protected        ✔            ✔               ✔ (own type)    ✘
    public           ✔            ✔               ✔               ✔      */`,
    note: 'From most restrictive to least: private → default → protected → public.',
  },
  example: {
    title: 'The same Account fields seen from four places (two packages)',
    code: `// File: com/bank/core/Account.java
package com.bank.core;

public class Account {
    private String pin = "1234";
    String branch = "Chennai";
    protected double balance = 5000;
    public String holder = "Asha";

    public void show() {
        System.out.println("Account itself: " + pin + ", " + branch + ", " + balance + ", " + holder);
    }
}

// File: com/bank/core/Auditor.java
package com.bank.core;

public class Auditor {
    public void audit(Account a) {
        // a.pin -> compile error: pin has private access
        System.out.println("Same package: " + a.branch + ", " + a.balance + ", " + a.holder);
    }
}

// File: com/bank/app/SavingsAccount.java
package com.bank.app;

import com.bank.core.Account;

public class SavingsAccount extends Account {
    public void addInterest() {
        // branch -> compile error: not public, different package
        balance = balance * 1.05;
        System.out.println("Subclass, other package: " + balance + ", " + holder);
    }
}

// File: com/bank/app/Main.java
package com.bank.app;

import com.bank.core.Account;
import com.bank.core.Auditor;

public class Main {
    public static void main(String[] args) {
        Account acc = new Account();
        acc.show();
        new Auditor().audit(acc);
        new SavingsAccount().addInterest();
        // acc.balance -> compile error: Main is not a subclass of Account
        System.out.println("Other package: " + acc.holder);
    }
}`,
    output: `Account itself: 1234, Chennai, 5000.0, Asha
Same package: Chennai, 5000.0, Asha
Subclass, other package: 5250.0, Asha
Other package: Asha`,
    lineByLine: [
      { lines: '1-2', text: 'Four separate files. Account lives in the package com.bank.core. (Compile with: javac -d out com/bank/core/*.java com/bank/app/*.java, run with: java -cp out com.bank.app.Main.)' },
      { lines: '5', text: 'private: only code inside Account can use pin.' },
      { lines: '6', text: 'No keyword = default (package-private): only classes in com.bank.core can use branch.' },
      { lines: '7', text: 'protected: com.bank.core classes AND subclasses of Account in any package.' },
      { lines: '8', text: 'public: every class everywhere.' },
      { lines: '10-12', text: 'Inside the class itself, all four fields are accessible.' },
      { lines: '16-18', text: 'Auditor is in the SAME package as Account, but it is not a subclass.' },
      { lines: '20', text: 'pin is private, so Auditor cannot see it. Uncommenting a use of a.pin gives "pin has private access in Account".' },
      { lines: '21', text: 'branch (default), balance (protected) and holder (public) are all visible in the same package. protected includes package access.' },
      { lines: '26-30', text: 'SavingsAccount is in a DIFFERENT package and extends Account.' },
      { lines: '32', text: 'branch is package-private. Being a subclass does not help in another package: "branch is not public in Account; cannot be accessed from outside package".' },
      { lines: '33', text: 'balance is protected, so the subclass can use its own inherited copy: 5000 * 1.05 = 5250.0.' },
      { lines: '34', text: 'holder is public, so it is always visible.' },
      { lines: '39-44', text: 'Main is in com.bank.app but is NOT a subclass of Account.' },
      { lines: '46-49', text: 'Creates an Account and calls the public methods of the three classes.' },
      { lines: '50', text: 'acc.balance would fail: "balance has protected access in Account". Main is in another package and is not a subclass.' },
      { lines: '51', text: 'Only public members are visible from a different package to a non-subclass.' },
    ],
  },
  execution: [
    'javac compiles all four files. Each field access is checked against the visibility rules; the commented-out lines are exactly the ones that would fail.',
    'main creates an Account; its fields are initialised: pin "1234", branch "Chennai", balance 5000.0, holder "Asha".',
    'acc.show() runs inside Account, so it can read every field, including the private pin.',
    'new Auditor().audit(acc) runs in the same package and reads branch, balance and holder.',
    'new SavingsAccount().addInterest() creates a NEW object (its balance starts at 5000.0), multiplies its own protected balance by 1.05 → 5250.0, and prints it with the public holder.',
    'Finally Main prints acc.holder, the only field of acc that is visible from com.bank.app to a non-subclass.',
  ],
  diagram: {
    title: 'Who can see what: class / package / subclass / world',
    ascii: ` ┌────────────────── package com.bank.core ──────────────────┐
 │ ┌──────────── class Account ─────────────┐                 │
 │ │ private   pin      ◀── only in here     │                 │
 │ │ (default) branch                         │                 │
 │ │ protected balance                        │   class Auditor │
 │ │ public    holder                         │   sees: branch, │
 │ └──────────────────────────────────────────┘   balance,holder│
 └────────────────────────────────────────────────────────────┘
 ┌────────────────── package com.bank.app ───────────────────┐
 │ class SavingsAccount extends Account                        │
 │   sees: balance (protected, own type), holder               │
 │ class Main (not a subclass)                                 │
 │   sees: holder only                                         │
 └────────────────────────────────────────────────────────────┘

              Class   Package   Subclass(other pkg)   World
  private       ✔        ✘             ✘               ✘
  default       ✔        ✔             ✘               ✘
  protected     ✔        ✔             ✔               ✘
  public        ✔        ✔             ✔               ✔`,
  },
  mistakes: [
    { mistake: 'Thinking "no modifier" means public (as in some other languages) or private.', fix: 'No modifier means package-private: visible only inside the same package.' },
    { mistake: 'Thinking protected means "subclasses only".', fix: 'protected also gives access to every class in the same package. It is wider than default, not narrower.' },
    { mistake: 'Accessing a protected member through a parent reference from a subclass in another package: p.value where p is a Parent.', fix: 'Across packages, use this.value, super.value or a reference of the subclass type.' },
    { mistake: 'Reducing visibility when overriding or implementing: void draw() for an interface method.', fix: 'Overriding methods must keep the same or wider access. Interface implementations must be public.' },
    { mistake: 'Declaring a top-level class private or protected.', fix: 'Top-level classes can only be public or package-private. Use nested classes if you need private/protected classes.' },
    { mistake: 'Making everything public "so it works".', fix: 'Start with the most restrictive level (private), and widen only when needed. A smaller public API is easier to maintain.' },
  ],
  realTimeUsage: [
    'JPA requires an entity\'s no-arg constructor to be public or protected. Many teams make it protected (or use Lombok @NoArgsConstructor(access = AccessLevel.PROTECTED)) so Hibernate can use it while application code is pushed toward the meaningful constructor.',
    'Spring\'s @Transactional and other proxy-based AOP annotations are applied by a proxy that intercepts method calls. Private methods are never intercepted; with interface-based (JDK) proxies only public methods are, and since Spring 6 class-based (CGLIB) proxies also handle protected and package-private methods.',
    'JUnit 5 test classes and @Test methods do not need to be public; package-private is the recommended style.',
    'Spring components and configuration can be package-private, which hides implementation classes (e.g. an internal mapper) inside their feature package so only the public service interface is used elsewhere.',
    'Well-designed libraries keep implementation classes package-private and expose only public interfaces and factories (for example, the wrapper classes behind Collections.unmodifiableList() are non-public nested classes; you only see the List interface).',
  ],
  interview: [
    {
      q: 'Explain the four access modifiers with their visibility.',
      a: 'private: only within the same class. Default (no keyword, package-private): within the same package. protected: within the same package and in subclasses in other packages. public: from everywhere. From most to least restrictive: private, default, protected, public. Top-level classes can only be public or default; members and nested classes can use all four.',
      followUps: ['Why can a top-level class not be private?', 'Can a constructor be private or protected? Why would you do that?'],
    },
    {
      q: 'How does protected work across packages? Give a tricky example.',
      a: 'A subclass in another package can access an inherited protected member through this, super, or a reference whose type is the subclass (or its own subclasses). It cannot access it through a reference of the parent type. For example, in package b, class Child extends a.Parent can use this.value or otherChild.value, but parentRef.value does not compile with "value has protected access in Parent". The rule exists so a subclass can use its own inherited state without reading protected state of unrelated Parent objects.',
      followUps: ['Does the same restriction apply within the same package?', 'What about protected constructors across packages?'],
    },
    {
      q: 'Can you reduce or increase visibility when overriding a method?',
      a: 'You can increase it but not reduce it. A protected method can be overridden as public, but a public method cannot be overridden as protected, default or private. This guarantees that code holding a parent reference can always call the method (substitutability). Because interface methods are public, implementing methods must be public.',
      followUps: ['Are private methods overridden?', 'What about static methods with the same signature?'],
    },
    {
      q: 'Why does @Transactional on a private method have no effect in Spring?',
      a: 'In the default proxy mode, Spring wraps the bean in a proxy that starts and commits the transaction around the call. The proxy works by overriding or delegating method calls, and a private method cannot be overridden or called through the proxy, so no transaction is applied. Calling a transactional method from another method of the same class (self-invocation) is also not intercepted. Use public methods on a separate bean, or AspectJ weaving if you really need it.',
      followUps: ['What is the self-invocation problem?', 'Which proxy types does Spring use (JDK vs CGLIB)?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which access modifier is the most restrictive?',
      options: ['default', 'private', 'protected', 'public'], answer: 1,
      explanation: 'private members are visible only inside the class where they are declared.',
      whyWrong: ['default allows the whole package.', '', 'protected allows the package and subclasses.', 'public allows everyone.'],
    },
    {
      difficulty: 'BASIC', question: 'A field is declared as "int count;" (no modifier). Who can access it?',
      options: ['Everyone', 'Only the same class', 'Only classes in the same package', 'Only subclasses'], answer: 2,
      explanation: 'No modifier means package-private (default access).',
      whyWrong: ['That would be public.', 'That would be private.', '', 'Subclasses in other packages cannot access it; non-subclasses in the same package can.'],
    },
    {
      difficulty: 'BASIC', question: 'Which modifiers are allowed on a top-level class?',
      options: ['public or no modifier (package-private)', 'private or public', 'protected or public', 'All four'], answer: 0,
      explanation: '"private class Top {}" and "protected class Top {}" give "modifier ... not allowed here". Nested classes can use all four.',
      whyWrong: ['', 'private is not allowed on a top-level class.', 'protected is not allowed on a top-level class.', 'Only nested classes can use all four.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class A { private int x = 5; }
class B {
    int get(A a) { return a.x; }
}`,
      options: ['Compiles; returns 5', 'Compiles because A and B are in the same file', 'Runtime IllegalAccessError', 'Compilation error: x has private access in A'], answer: 3,
      explanation: 'private members are visible only inside class A, even if B is in the same file and package.',
      whyWrong: ['B cannot see a.x.', 'Being in the same file does not grant access to private members (only nested classes get it).', 'The compiler stops it first.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `public class Box {
    private int v;
    Box(int v) { this.v = v; }
    boolean bigger(Box o) { return this.v > o.v; }

    public static void main(String[] args) {
        System.out.println(new Box(5).bigger(new Box(3)));
    }
}`,
      options: ['true', 'false', 'Compilation error: o.v has private access', 'Runtime exception'], answer: 0,
      explanation: 'private access is checked per class, not per object. Code inside Box can read the private field of any Box object.',
      whyWrong: ['', '5 > 3 is true.', 'o is also a Box, so access is allowed.', 'Nothing fails at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens when this code is compiled?',
      code: `class P { public void m() { } }
class C extends P {
    void m() { }
}`,
      options: ['Compiles; C.m() hides P.m()', 'Compiles; m() becomes package-private for both', 'Compilation error: attempting to assign weaker access privileges', 'Compiles, but throws an exception when m() is called'], answer: 2,
      explanation: 'An overriding method cannot reduce visibility. public must stay public.',
      whyWrong: ['Instance methods are overridden, not hidden, and this override is illegal.', 'Visibility of P.m() is not changed.', '', 'It does not compile.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Parent is in package a with "protected int value = 7;". Which line fails to compile?',
      code: `package b;
import a.Parent;

public class Child extends Parent {
    void test(Parent p, Child c) {
        System.out.println(this.value);  // line X
        System.out.println(c.value);     // line Y
        System.out.println(p.value);     // line Z
    }
}`,
      options: ['Line X', 'Line Z only', 'Lines Y and Z', 'None of them'], answer: 1,
      explanation: 'Across packages, a subclass may access a protected member only through references of its own type (this, a Child). p is typed as Parent, so line Z fails: "value has protected access in Parent".',
      whyWrong: ['this.value is the subclass accessing its own inherited member.', '', 'c has type Child, so line Y is allowed.', 'Line Z does not compile.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `public class Outer {
    private int secret = 42;

    static class Inner {
        private int code = 7;
        int peek(Outer o) { return o.secret; }
    }

    public static void main(String[] args) {
        Inner in = new Inner();
        System.out.println(in.code + in.peek(new Outer()));
    }
}`,
      options: ['Compilation error: code has private access in Inner', '742', '7', '49'], answer: 3,
      explanation: 'A top-level class and its nested classes can access each other\'s private members. 7 + 42 is int addition (no String involved), so 49 is printed.',
      whyWrong: ['Private members are shared within the same top-level class.', 'Both operands are int, so this is addition, not concatenation.', 'peek() adds 42.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'According to the JPA specification, what is the minimum visibility of an entity\'s no-arg constructor?',
      options: ['private', 'package-private', 'protected', 'public only'], answer: 2,
      explanation: 'JPA requires a public or protected no-arg constructor. protected is popular because it lets Hibernate create instances while discouraging application code from creating empty entities.',
      whyWrong: ['private is not allowed by the specification.', 'Package-private is not allowed by the specification (even if some providers tolerate it).', '', 'protected is also allowed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A developer puts @Transactional on a private method in a Spring @Service and the transaction never starts. Why?',
      options: ['@Transactional only works on static methods', 'The Spring proxy cannot intercept private methods, so no transaction advice is applied', 'Private methods always run in their own new transaction', 'Spring Boot disables transactions by default'], answer: 1,
      explanation: 'Proxy-based AOP works by intercepting calls through the proxy. Private methods cannot be overridden or called through it, so the annotation is ignored.',
      whyWrong: ['Static methods are not proxied either.', '', 'No transaction is started at all.', 'Transactions are auto-configured when a DataSource is present.'],
    },
  ],
  keyDefinitions: [
    { term: 'Access modifier', meaning: 'Keyword that controls visibility: private, protected, public (or none for package-private).' },
    { term: 'private', meaning: 'Visible only within the same top-level class (including nested classes).' },
    { term: 'Default / package-private', meaning: 'No keyword; visible to all classes in the same package.' },
    { term: 'protected', meaning: 'Same package plus subclasses in other packages (through their own type).' },
    { term: 'public', meaning: 'Visible from anywhere the class is visible.' },
  ],
  importantNotes: [
    'Order: private < default < protected < public.',
    'No keyword = package-private, not public.',
    'protected ⊃ default: it includes the whole package.',
    'Top-level classes: only public or default.',
    'Overriding can widen access but never narrow it; interface implementations must be public.',
    'Cross-package protected access must go through the subclass type, not a parent reference.',
  ],
  quickRevision: [
    'Table: private (class) | default (+package) | protected (+subclasses anywhere) | public (world).',
    'Start private, widen only when needed.',
    'Private methods: not inherited, not overridden, not proxied by Spring.',
    'JPA no-arg constructor: public or protected. JUnit 5 tests: package-private is fine.',
  ],
}
