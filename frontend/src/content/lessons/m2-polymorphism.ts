import type { Lesson } from '../types'

export const polymorphism: Lesson = {
  slug: 'm2-polymorphism',
  javaVersion: '21',
  readMinutes: 22,
  kidExplanation:
    'Think about the word "open". If you open a door, it swings. If you open a book, the pages turn. If you open a water bottle, the cap twists off. You use the same word, but each thing knows its own way of opening. Polymorphism means "many forms": you give one simple instruction, and every object does it in its own way. You do not need to know exactly what the thing is. You just say "open!" and it does the right thing.',
  simplerExplanation:
    'Your teacher says to the whole class: "Everyone, make an animal sound!" The child holding a dog toy says "Woof", the one holding a cat says "Meow", the one with a cow says "Moo". The teacher used ONE instruction for everyone and did not need to ask each child which toy they had. Another example: a "Pay" button in a shopping app. Whether you chose card, UPI or wallet, you press the same button, and the app does the right kind of payment behind the scenes. The button only knows "some payment"; the payment itself knows how to pay.',
  definition:
    'Polymorphism ("many forms") is the ability of one reference type or one method name to work with objects of many different types, with each object responding in its own way. In Java the main form is subtype polymorphism: a variable of a parent type (class or interface) can refer to any child object (upcasting), and calling an overridden method on it runs the child\'s version. To use child-only features you downcast, safely, with instanceof or pattern matching.',
  why: [
    'Write code once against a general type (Payment, List, Shape) and it works for every current and future subtype. Adding a new WalletPayment needs no change to checkout code.',
    'It removes long if-else / switch chains on "type" fields. Each class carries its own behaviour instead.',
    'It is the basis of "program to an interface, not an implementation": List<String> names = new ArrayList<>(); lets you switch to LinkedList by changing one line.',
    'Dependency injection in Spring is polymorphism in action: your service depends on an interface, and Spring plugs in the real implementation (or a mock in tests).',
    'It is one of the four OOP pillars (with encapsulation, inheritance and abstraction) and comes up in nearly every Java interview.',
  ],
  realWorld: {
    title: 'A universal phone charger socket',
    text: 'The wall socket in your house is a "parent type": it only promises "I give power". You can plug in a phone charger, a laptop charger or a kettle. The socket does not know or care which device it is; each device uses the power in its own way. If you buy a new device next year, the same socket still works. In Java, the socket is a Payment reference and the devices are CardPayment, UpiPayment and so on. If you need something special that only one device has (like the laptop\'s battery level), you first have to check "is this a laptop?" before you can use it. That check is instanceof and downcasting.',
  },
  internal: [
    'Two types matter for every variable: the reference (declared, static) type, which the compiler sees, and the object (runtime) type, which is what new actually created. In Payment p = new CardPayment(); the reference type is Payment and the object type is CardPayment.',
    'The reference type decides WHAT you are allowed to call. The compiler only lets you call methods that exist in Payment. p.askOtp() fails to compile even though the object has that method.',
    'The object type decides WHICH version of an overridden method runs. p.pay(500) runs CardPayment.pay() because the object is a CardPayment. (How the JVM does this is covered in the next lesson.)',
    'Upcasting (child → parent) is always safe and automatic: every CardPayment IS-A Payment. No cast syntax is needed, and the object itself does not change. Only the "view" through the reference changes.',
    'Downcasting (parent → child) needs an explicit cast: (CardPayment) p. The compiler allows it only if it is possible (the types are related). At runtime the JVM checks the real object; if it is not a CardPayment, it throws ClassCastException.',
    'Casting between two unrelated classes (Dog to Cat, both subclasses of Animal) is rejected at compile time ("incompatible types"), because no object can be both. Casting a non-final class to an interface it does not implement compiles, since some subclass might implement it, and fails only at runtime.',
    'instanceof checks the object type at runtime and returns false for null. Since Java 16, pattern matching for instanceof combines the check and the cast: if (p instanceof CardPayment card) { card.askOtp(); }. The variable card exists only where the check is true.',
    'Since Java 21, switch supports type patterns: case CardPayment c -> ... with optional guards (case Integer i when i > 40). Cases are checked top to bottom, and a case that can never match because an earlier case already covers it is a compile error ("dominated"). With sealed hierarchies the compiler can even prove the switch is exhaustive.',
  ],
  syntax: {
    code: `// Upcasting: automatic, always safe
Payment p = new CardPayment();

p.pay(500);              // runs CardPayment.pay()  (object decides)
// p.askOtp();           // compile error           (reference decides what is visible)

// Downcasting: explicit, checked at runtime
CardPayment c1 = (CardPayment) p;      // may throw ClassCastException

// Safe downcast with instanceof pattern (Java 16+)
if (p instanceof CardPayment c2) {
    c2.askOtp();
}

// Type patterns in switch (Java 21+)
String label = switch (p) {
    case CardPayment c -> "card";
    case UpiPayment u  -> "upi";
    default            -> "other";
};`,
    note: 'Parent reference, child object. The reference type controls what you can call; the object type controls which overridden version runs.',
  },
  example: {
    title: 'One checkout() for every payment type: upcasting, downcasting, instanceof and switch patterns',
    code: `class Payment {
    void pay(double amount) {
        System.out.println("Paying " + amount);
    }
}

class CardPayment extends Payment {
    @Override
    void pay(double amount) {
        System.out.println("Card charged: " + amount);
    }

    void askOtp() {
        System.out.println("OTP sent to phone");
    }
}

class UpiPayment extends Payment {
    String upiId = "asha@okbank";

    @Override
    void pay(double amount) {
        System.out.println("UPI transfer: " + amount);
    }
}

public class PolymorphismDemo {
    static void checkout(Payment p, double amount) {
        p.pay(amount);
        if (p instanceof CardPayment card) {
            card.askOtp();
        }
    }

    public static void main(String[] args) {
        Payment[] payments = { new Payment(), new CardPayment(), new UpiPayment() };
        for (Payment p : payments) {
            checkout(p, 500.0);
        }

        Payment p = new UpiPayment();
        UpiPayment upi = (UpiPayment) p;
        System.out.println("UPI id: " + upi.upiId);

        String label = switch (p) {
            case CardPayment c -> "card";
            case UpiPayment u -> "upi:" + u.upiId;
            default -> "plain payment";
        };
        System.out.println(label);

        try {
            CardPayment wrong = (CardPayment) p;
            wrong.askOtp();
        } catch (ClassCastException ex) {
            System.out.println("ClassCastException: UpiPayment is not a CardPayment");
        }
    }
}`,
    output: `Paying 500.0
Card charged: 500.0
OTP sent to phone
UPI transfer: 500.0
UPI id: asha@okbank
upi:asha@okbank
ClassCastException: UpiPayment is not a CardPayment`,
    lineByLine: [
      { lines: '1-5', text: 'The general (parent) type. Every payment can pay().' },
      { lines: '7-11', text: 'CardPayment IS-A Payment and overrides pay() with its own behaviour.' },
      { lines: '13-15', text: 'askOtp() exists only in CardPayment. A Payment reference cannot see it.' },
      { lines: '18-24', text: 'UpiPayment is another form of Payment, with its own field upiId and its own pay().' },
      { lines: '28', text: 'checkout() accepts ANY Payment. It is written once and works for every subtype, even ones created in the future.' },
      { lines: '29', text: 'Polymorphic call: the actual object decides which pay() runs.' },
      { lines: '30-32', text: 'Pattern matching for instanceof: if p really is a CardPayment, it is cast into the new variable card, and the child-only method askOtp() can be called.' },
      { lines: '36', text: 'An array of the parent type holding three different object types. Each new CardPayment() / new UpiPayment() is upcast to Payment automatically.' },
      { lines: '37-39', text: 'The same checkout call runs three different behaviours.' },
      { lines: '41', text: 'Upcasting: a UpiPayment object viewed through a Payment reference.' },
      { lines: '42', text: 'Downcasting with an explicit cast. Safe here because the object really is a UpiPayment.' },
      { lines: '43', text: 'After the downcast, the child-only field upiId is accessible.' },
      { lines: '45-49', text: 'Java 21 switch with type patterns: each case tests the runtime type and binds a typed variable (c, u). default handles plain Payment objects.' },
      { lines: '52-54', text: 'A wrong downcast: the object is a UpiPayment, not a CardPayment. It compiles (the types are related) but fails at runtime.' },
      { lines: '55-57', text: 'ClassCastException is caught and a message is printed. In real code you would check with instanceof instead of catching.' },
    ],
  },
  execution: [
    'The array holds a Payment, a CardPayment and a UpiPayment, all through Payment references.',
    'Iteration 1: the object is a plain Payment, so pay() prints "Paying 500.0". instanceof CardPayment is false, so no OTP.',
    'Iteration 2: the object is a CardPayment, so CardPayment.pay() prints "Card charged: 500.0". instanceof is true, card.askOtp() prints "OTP sent to phone".',
    'Iteration 3: the object is a UpiPayment, so UpiPayment.pay() prints "UPI transfer: 500.0". instanceof CardPayment is false.',
    'p = new UpiPayment() (upcast). (UpiPayment) p passes the runtime check, so upi.upiId prints "UPI id: asha@okbank".',
    'switch (p): case CardPayment does not match; case UpiPayment matches, binds u, and the result "upi:asha@okbank" is printed.',
    '(CardPayment) p: the JVM checks the real object, finds UpiPayment, and throws ClassCastException. The catch block prints the message.',
  ],
  diagram: {
    title: 'Parent reference, child object: what you can call vs what runs',
    ascii: `               Payment                ◀── reference type: decides WHAT you can call
              ┌─────────┐
              │ pay()   │
              └────┬────┘
          ┌────────┴─────────┐
   ┌──────┴───────┐   ┌──────┴───────┐
   │ CardPayment  │   │ UpiPayment   │  ◀── object type: decides WHICH pay() runs
   │ pay()        │   │ pay()        │
   │ askOtp()     │   │ upiId        │
   └──────────────┘   └──────────────┘

   Payment p = new CardPayment();      UPCAST   (automatic, always safe)

       STACK                HEAP
   ┌───────────┐       ┌──────────────────┐
   │ p:Payment ├──────▶│ CardPayment obj  │
   └───────────┘       └──────────────────┘
   p.pay(500)   ✔ compiles, runs CardPayment.pay()
   p.askOtp()   ✗ compile error (Payment has no askOtp)

   DOWNCAST:  (CardPayment) p        explicit, checked at RUNTIME
              p instanceof CardPayment c  → safe check + cast in one step
              wrong type                  → ClassCastException`,
  },
  mistakes: [
    { mistake: 'Calling a child-only method on a parent reference: Payment p = new CardPayment(); p.askOtp();', fix: 'The compiler only knows p is a Payment. Downcast first, preferably with if (p instanceof CardPayment c) c.askOtp();' },
    { mistake: 'Downcasting blindly: CardPayment c = (CardPayment) p; when p might be a UpiPayment.', fix: 'Check with instanceof (or use a type-pattern switch) before casting, otherwise you get ClassCastException at runtime.' },
    { mistake: 'Writing long chains of if (p instanceof CardPayment) ... else if (p instanceof UpiPayment) ... for core behaviour.', fix: 'Put the behaviour in an overridden method (p.pay()) so each class handles itself. Use instanceof only for genuinely type-specific extras.' },
    { mistake: 'Declaring variables with the concrete type everywhere: ArrayList<String> list = new ArrayList<>();', fix: 'Use the interface type (List<String>) in fields, parameters and return types so implementations can be swapped.' },
    { mistake: 'Thinking upcasting changes the object or "loses" the child data.', fix: 'The object is unchanged on the heap. Only the reference\'s view is narrower; overridden methods still run the child version and a downcast gets everything back.' },
    { mistake: 'Ordering switch type patterns from general to specific (case Payment p before case CardPayment c).', fix: 'The later case is dominated and the compiler rejects it. Put specific types and guarded cases first.' },
  ],
  realTimeUsage: [
    'Spring dependency injection: a controller depends on PaymentService (an interface). Spring injects CardPaymentService or UpiPaymentService, and tests inject a Mockito mock. The controller code never changes.',
    'Strategy pattern with Spring: inject List<PaymentProcessor> or Map<String, PaymentProcessor> (bean name → bean) and pick the processor at runtime, e.g. processors.get(request.type()).process(request).',
    'Collections everywhere: List<Employee> list = repository.findAll(); You do not care whether JPA gives back an ArrayList or another List implementation.',
    'JPA inheritance mapping (@Inheritance with SINGLE_TABLE or JOINED): a query on Payment returns CardPayment and UpiPayment entities in one List<Payment>, and each behaves according to its real class.',
    'Spring Security and Servlet APIs work through interfaces like Authentication, UserDetails and HttpServletRequest. Your code receives whatever implementation the framework created.',
    'Exception handling: catch (DataAccessException ex) in Spring catches every subclass (DuplicateKeyException, DataIntegrityViolationException, ...) polymorphically.',
  ],
  interview: [
    {
      q: 'What is polymorphism? What types does Java support?',
      a: 'Polymorphism means one interface, many implementations: the same call behaves differently depending on the object. Java has compile-time (static) polymorphism through method overloading and runtime (dynamic) polymorphism through method overriding with a parent reference pointing to a child object. Generics are sometimes called parametric polymorphism. In interviews, "polymorphism" usually means runtime polymorphism.',
      followUps: ['Give a real example from a project.', 'Is operator overloading supported in Java?', 'How is polymorphism related to inheritance and interfaces?'],
    },
    {
      q: 'What is upcasting and downcasting? When can downcasting fail?',
      a: 'Upcasting is treating a child object as its parent type (Payment p = new CardPayment();). It is implicit and always safe. Downcasting goes the other way and needs an explicit cast ((CardPayment) p). The compiler checks that the cast is possible; the JVM checks at runtime that the object really is that type and throws ClassCastException if not. Use instanceof (or pattern matching) before downcasting.',
      followUps: ['Why does casting Dog to Cat fail at compile time but casting Animal to Cat fails only at runtime?', 'What does instanceof return for null?'],
    },
    {
      q: 'With Payment p = new CardPayment(); what can you call on p, and which version runs?',
      a: 'You can only call members declared in Payment (or its supertypes), because the compiler uses the reference type. For overridden instance methods, the version in CardPayment runs, because the JVM uses the object type at runtime. Fields and static methods are not polymorphic; they follow the reference type.',
      followUps: ['What if CardPayment adds a new overload pay(double, String)?', 'What does p.getClass() return?'],
    },
    {
      q: 'What is pattern matching for instanceof and for switch?',
      a: 'Pattern matching for instanceof (final in Java 16) lets you test and cast in one step: if (obj instanceof String s) { use s }. The binding variable is in scope only where the match is definitely true, and it can be combined with && (obj instanceof String s && s.length() > 3). Pattern matching for switch (final in Java 21) lets case labels be type patterns, optionally with when guards, and with sealed types the compiler checks the switch is exhaustive, so no default is needed.',
      followUps: ['What is a dominated case label?', 'How do sealed classes help with exhaustive switches?', 'What happens in a pattern switch if the selector is null?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does "polymorphism" mean in Java?',
      options: ['A class having many constructors', 'Hiding data using private fields', 'One reference or method name working with many object types, each behaving in its own way', 'Creating many objects of the same class'], answer: 2,
      explanation: 'Poly = many, morph = forms. The same call (p.pay()) behaves differently depending on the actual object.',
      whyWrong: ['That is constructor overloading, only one small form of it.', 'That is encapsulation.', '', 'Creating objects is instantiation.'],
    },
    {
      difficulty: 'BASIC', question: 'Which line is an example of upcasting? (Dog extends Animal)',
      options: ['Dog d = (Dog) animal;', 'Animal a = new Dog();', 'Dog d = new Animal();', 'Dog d = new Dog();'], answer: 1,
      explanation: 'A child object (Dog) is assigned to a parent reference (Animal). This is automatic and always safe.',
      whyWrong: ['That is downcasting.', '', 'Does not compile: an Animal is not necessarily a Dog.', 'No conversion happens; types are the same.'],
    },
    {
      difficulty: 'BASIC', question: 'What happens?',
      code: `class Animal { }
class Dog extends Animal {
    void bark() { System.out.println("Woof"); }
}

Animal a = new Dog();
a.bark();`,
      options: ['Woof', 'ClassCastException at runtime', 'Nothing is printed', 'Compilation error: cannot find symbol bark()'], answer: 3,
      explanation: 'The compiler only looks at the reference type Animal, which has no bark() method. You would need ((Dog) a).bark() or an instanceof pattern.',
      whyWrong: ['The object can bark, but the compiler does not allow the call through an Animal reference.', 'No cast is performed, so no ClassCastException.', 'The code does not compile at all.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class Animal { }
class Dog extends Animal { }
class Cat extends Animal { }

Animal a = new Cat();
Dog d = (Dog) a;
System.out.println("done");`,
      options: ['Compilation error', 'ClassCastException at runtime', 'Prints done; d refers to the Cat', 'Prints done; d is null'], answer: 1,
      explanation: 'Animal → Dog is a legal downcast at compile time, because an Animal could be a Dog. At runtime the object is a Cat, so the JVM throws ClassCastException.',
      whyWrong: ['Animal and Dog are related, so the compiler allows the cast.', '', 'A Cat can never be treated as a Dog.', 'A failed cast throws; it never produces null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Object o = "Java";
if (o instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
} else {
    System.out.println("no");
}`,
      options: ['no', 'Java', 'JAVA', 'Compilation error: s is not in scope'], answer: 2,
      explanation: 'o is a String, so s is bound. With &&, s is in scope on the right side. "Java".length() is 4 > 3, so "JAVA" is printed.',
      whyWrong: ['Both conditions are true.', 'toUpperCase() is applied.', '', 'With &&, the pattern variable is definitely matched on the right-hand side, so it is in scope.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `Animal a = null;
System.out.println(a instanceof Animal);`,
      options: ['false', 'true', 'NullPointerException', 'Compilation error'], answer: 0,
      explanation: 'instanceof always returns false for null. This is why it is a safe check before casting.',
      whyWrong: ['', 'null is not an instance of any type.', 'instanceof never throws for null.', 'The code is legal.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `class Animal { }
class Dog extends Animal { }
class Cat extends Animal { }

Dog d = new Dog();
Cat c = (Cat) d;`,
      options: ['Compilation error: incompatible types: Dog cannot be converted to Cat', 'ClassCastException at runtime', 'Works, c refers to the Dog', 'c becomes null'], answer: 0,
      explanation: 'Dog and Cat are sibling classes; neither is a subtype of the other, so no object can be both. The compiler rejects the cast. (Casting to an interface would compile if the class is not final.)',
      whyWrong: ['', 'The compiler catches it first, so the code never runs.', 'The cast is impossible.', 'Casts never turn objects into null.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens? (Java 21)',
      code: `Object o = 42;
String r = switch (o) {
    case Integer i -> "int";
    case Integer i when i > 40 -> "big";
    default -> "other";
};
System.out.println(r);`,
      options: ['int', 'big', 'Compilation error: this case label is dominated by a preceding case label', 'other'], answer: 2,
      explanation: 'case Integer i already matches every Integer, so the guarded case below it can never be reached. javac rejects it. Swapping the two cases would print "big".',
      whyWrong: ['It would print "int" only if it compiled.', 'Would print "big" only if the guarded case came first.', '', 'An Integer would never reach default.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is List<String> names = new ArrayList<>(); preferred over ArrayList<String> names = new ArrayList<>();?',
      options: ['List is faster than ArrayList', 'ArrayList cannot be used as a variable type', 'It uses less memory', 'Code depends only on the List interface, so the implementation can be changed without touching the rest of the code'], answer: 3,
      explanation: 'Programming to an interface is polymorphism in practice: callers rely on the List contract, and you can switch to LinkedList or an immutable list later.',
      whyWrong: ['The object is the same ArrayList either way, so speed is identical.', 'It can; it is just less flexible.', 'Memory use is identical.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring controller has a constructor parameter PaymentService service. There are two @Service beans implementing PaymentService, with no @Primary, no @Qualifier, and the parameter name does not match either bean name. What happens?',
      options: ['Spring picks the first bean it finds', 'Application startup fails with NoUniqueBeanDefinitionException', 'Spring injects both beans, one after the other', 'The controller gets null'], answer: 1,
      explanation: 'Injection by type finds two candidates and cannot choose. Fix it with @Primary, @Qualifier("cardPaymentService"), a matching parameter name, or inject List<PaymentService> to use them all polymorphically.',
      whyWrong: ['Spring does not guess between equal candidates.', '', 'A single PaymentService parameter can hold only one bean (inject a List to get all).', 'Required dependencies are never silently null; startup fails.'],
    },
  ],
  keyDefinitions: [
    { term: 'Polymorphism', meaning: 'One reference type or method name working with many object types, each responding in its own way.' },
    { term: 'Reference type vs object type', meaning: 'The declared type of the variable (checked by the compiler) vs the class actually created with new (used at runtime).' },
    { term: 'Upcasting', meaning: 'Treating a child object as its parent type. Implicit and always safe.' },
    { term: 'Downcasting', meaning: 'Converting a parent reference to a child type with an explicit cast; checked at runtime.' },
    { term: 'Pattern matching', meaning: 'instanceof / switch syntax that tests a type and binds a typed variable in one step (Java 16 / Java 21).' },
    { term: 'ClassCastException', meaning: 'Runtime exception thrown when an object is cast to a type it is not.' },
  ],
  importantNotes: [
    'Reference type → what you can call. Object type → which overridden method runs.',
    'Upcasting is automatic; downcasting needs a cast and can throw ClassCastException.',
    'Casting between unrelated classes is a compile error; between related ones it is checked at runtime.',
    'instanceof returns false for null.',
    'Prefer overridden methods over instanceof chains; use instanceof for genuinely type-specific extras.',
  ],
  quickRevision: [
    'Payment p = new CardPayment(); → parent reference, child object.',
    'p.pay() runs CardPayment.pay(); p.askOtp() does not compile.',
    'if (p instanceof CardPayment c) c.askOtp(); → safe downcast.',
    'switch (p) { case CardPayment c -> ...; case UpiPayment u -> ...; default -> ... } (Java 21).',
    'Spring DI = polymorphism: depend on interfaces, let the container choose the implementation.',
  ],
}
