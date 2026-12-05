import type { Lesson } from '../types'

export const stringImmutability: Lesson = {
  slug: 'm3-string-immutability',
  javaVersion: '17+',
  readMinutes: 20,
  kidExplanation:
    'Think of a word carved into a stone. Once "CAT" is carved, nobody can rub out the C and turn it into "BAT". If you want "BAT", you take a new stone and carve "BAT" on it. The old "CAT" stone stays exactly the same. Java Strings are stones like that: once made, they never change. When it looks like you changed one, Java actually carved a new stone and pointed your finger at it.',
  simplerExplanation:
    'Immutable just means "cannot be changed". A String\'s letters are fixed forever. Second example: a printed newspaper. If there is a mistake, the publisher cannot change the copies already in people\'s homes. They print a new edition. Your variable is like your hand: you can drop the old newspaper and pick up the new edition, but the old paper itself never changed.',
  definition:
    'An immutable object is one whose state cannot change after it is constructed. java.lang.String is immutable: every method that seems to modify a String (concat, replace, toUpperCase, substring, trim...) returns a new String and leaves the original untouched. The variable that holds a String reference can still be reassigned to a different String unless it is declared final; immutability is about the object, not the variable.',
  why: [
    'Safe String pool: thousands of variables can share one "SUCCESS" object only because nobody can change it under the others.',
    'Security: Strings carry file paths, URLs, class names, database usernames and hostnames. If a String could change after a security check, an attacker could pass a check with a safe value and then switch it.',
    'Cached hashCode: String computes its hash code once and stores it in a private field. Because the content never changes, the cached value is always correct, which makes Strings fast HashMap / HashSet keys.',
    'Thread safety: an immutable object can be shared between threads with no locks, because no thread can see it "half changed".',
    'Reliable map keys: if a key\'s content could change after being put in a HashMap, its hash bucket would be wrong and the entry would be lost.',
  ],
  realWorld: {
    title: 'A signed contract',
    text: 'Once a contract is signed, nobody edits the signed paper. If terms change, a new contract (an amendment) is drawn up and signed. Everybody who holds a copy of the original can trust it says exactly what it said on signing day. Java treats Strings the same way, which is why security-sensitive APIs are happy to accept them.',
  },
  internal: [
    'Inside String the characters are held in "private final byte[] value". The field is private, so outside code cannot reach the array, and final, so it always points to the same array.',
    'No String method ever writes into value after construction. Methods like toUpperCase() build a new byte[] and wrap it in a new String.',
    'When a String is built from a char[] or byte[] you pass in, the constructor copies the data, so changing your array later does not affect the String. Its getters (toCharArray(), getBytes()) also return copies.',
    'The class is final, so no subclass can add mutable fields or override methods to break these rules.',
    'hashCode is cached in "private int hash" (plus a "hashIsZero" flag since Java 13 for strings whose hash really is 0). The first call computes it; later calls just return the field.',
    '"Modifying" a String variable (s = s + "x") does three things: builds a new String with the combined text, stores the new reference in s, and leaves the old object unchanged. If nothing else refers to the old object, it becomes eligible for garbage collection.',
    'Immutability has a cost: building text step by step creates many short-lived objects. That is why StringBuilder exists (next lesson).',
  ],
  syntax: {
    code: `// Recipe for your own immutable class
public final class Money {                    // 1. final class (no subclasses)
    private final String currency;            // 2. private final fields
    private final long amountInPaise;

    public Money(String currency, long amountInPaise) {
        this.currency = currency;             // 3. set everything in the constructor
        this.amountInPaise = amountInPaise;
    }

    public String getCurrency() { return currency; }   // 4. getters only, no setters
    public long getAmountInPaise() { return amountInPaise; }

    public Money add(long paise) {            // 5. "modify" = return a NEW object
        return new Money(currency, amountInPaise + paise);
    }
}
// 6. For mutable fields (List, Date, arrays): copy in the constructor, never expose the original.
// Java 16+: record Money(String currency, long amountInPaise) {} gives 1-4 automatically.`,
    note: 'final class + private final fields + no setters + defensive copies of mutable parts + "with/add" methods that return new objects.',
  },
  example: {
    title: 'What "modifying" a String really does, and an immutable class of our own',
    code: `import java.util.ArrayList;
import java.util.List;

public class ImmutabilityDemo {
    public static void main(String[] args) {
        String name = "java";
        name.concat(" rocks");
        String upper = name.toUpperCase();
        System.out.println(name);
        System.out.println(upper);

        String original = name;
        name = name + " 21";
        System.out.println(original);
        System.out.println(name);

        List<String> skills = new ArrayList<>();
        skills.add("SQL");
        Employee e = new Employee(1, "Asha", skills);
        skills.add("Hacking");
        System.out.println(e.name() + " " + e.skills());
        try {
            e.skills().add("More");
        } catch (UnsupportedOperationException ex) {
            System.out.println("Cannot modify skills");
        }
    }
}

final class Employee {
    private final int id;
    private final String name;
    private final List<String> skills;

    Employee(int id, String name, List<String> skills) {
        this.id = id;
        this.name = name;
        this.skills = List.copyOf(skills);
    }

    int id() { return id; }
    String name() { return name; }
    List<String> skills() { return skills; }
}`,
    output: `java
JAVA
java
java 21
Asha [SQL]
Cannot modify skills`,
    lineByLine: [
      { lines: '6', text: 'name refers to the String "java".' },
      { lines: '7', text: 'concat() builds a new String "java rocks", but the result is not stored anywhere, so it is simply thrown away. name is untouched.' },
      { lines: '8', text: 'toUpperCase() also returns a new String. This time we keep it in upper.' },
      { lines: '9-10', text: 'Prints "java" (unchanged original) and "JAVA" (the new object).' },
      { lines: '12', text: 'original now holds the same reference as name: both point at "java".' },
      { lines: '13', text: 'name + " 21" creates a new String "java 21" and name is re-pointed to it. The object "java" did not change.' },
      { lines: '14-15', text: 'original still prints "java", proving the old object was never modified. Only the variable name moved.' },
      { lines: '17-19', text: 'We create a mutable list and pass it to the Employee constructor.' },
      { lines: '20', text: 'We change our own list after constructing the Employee...' },
      { lines: '21', text: '...but the Employee still shows only [SQL], because the constructor made its own copy.' },
      { lines: '22-26', text: 'Trying to change the list returned by the getter throws UnsupportedOperationException, because List.copyOf returns an unmodifiable list.' },
      { lines: '30', text: 'final class: no subclass can add setters or mutable state.' },
      { lines: '31-33', text: 'All fields are private and final: set once, never reassigned, not visible outside.' },
      { lines: '38', text: 'Defensive copy: List.copyOf creates an unmodifiable copy, cutting the link to the caller\'s list.' },
      { lines: '41-43', text: 'Only getters, no setters. Returning skills is safe because the list itself cannot be modified.' },
    ],
  },
  execution: [
    'Line 6: name → "java" (pooled literal).',
    'Line 7: a new object "java rocks" is created and immediately becomes garbage. name still → "java".',
    'Line 8: a new object "JAVA" is created; upper → "JAVA".',
    'Line 12: original and name both → "java".',
    'Line 13: a new object "java 21" is created; name → "java 21"; original still → "java".',
    'Lines 17-19: the Employee constructor copies ["SQL"] into a new unmodifiable list.',
    'Line 20: the caller\'s list becomes ["SQL", "Hacking"], but the Employee\'s copy is still ["SQL"].',
    'Line 23: add() on the unmodifiable list throws UnsupportedOperationException, which is caught and reported.',
  ],
  diagram: {
    title: 'Reassigning a variable vs changing an object',
    ascii: `  BEFORE  name = name + " 21";

   STACK                  HEAP
  ┌───────────┐       ┌──────────────┐
  │ original ─┼──┬───▶│   "java"     │
  │ name ─────┼──┘    └──────────────┘
  └───────────┘

  AFTER

   STACK                  HEAP
  ┌───────────┐       ┌──────────────┐
  │ original ─┼──────▶│   "java"     │   ← untouched
  │           │       └──────────────┘
  │ name ─────┼──┐    ┌──────────────┐
  └───────────┘  └───▶│  "java 21"   │   ← brand-new object
                      └──────────────┘
  The arrow moved. The object "java" never changed.

  Ignored results:  name.concat(" rocks")  →  "java rocks"  (no reference → garbage)`,
  },
  mistakes: [
    { mistake: 'Calling s.trim(), s.replace(...) or s.toUpperCase() and expecting s to change.', fix: 'Assign the result: s = s.trim(); Most IDEs and tools like SonarLint warn when the return value is ignored.' },
    { mistake: 'Thinking "final String s" means the same as "String is immutable".', fix: 'final stops the variable from being reassigned. Immutability means the object cannot change. A final List can still be modified with add().' },
    { mistake: 'Writing an "immutable" class that stores the caller\'s List or Date directly.', fix: 'Make a defensive copy in the constructor (List.copyOf, new Date(d.getTime())) and do not return the internal mutable object from getters.' },
    { mistake: 'Building large text with s = s + piece inside a loop.', fix: 'Each iteration creates a new String and copies all previous characters. Use StringBuilder for loops.' },
    { mistake: 'Storing passwords in String.', fix: 'A String cannot be wiped and stays in memory until garbage collected (and literals stay pooled). Use char[] and overwrite it after use, as JPasswordField.getPassword() and KeyStore APIs do.' },
  ],
  realTimeUsage: [
    'Spring Boot @ConfigurationProperties classes are often written as immutable records or constructor-bound classes so configuration cannot change after startup.',
    'DTOs for REST requests/responses are commonly Java records (record OrderResponse(Long id, String status)), which are shallowly immutable.',
    'Strings as HashMap keys everywhere: caches (Spring Cache keys), header maps, JSON field names. Immutability plus cached hashCode makes them fast and safe.',
    'Value objects in Domain-Driven Design (Money, Email, Address) are immutable; operations such as money.add(...) return new instances.',
    'java.time (LocalDate, Instant, Duration) is immutable, which is why it replaced the mutable java.util.Date/Calendar in modern Spring applications.',
    'JDBC URLs, usernames and file paths from application.properties are passed as Strings to DataSource and file APIs after validation; immutability guarantees the value that was validated is the value that is used.',
  ],
  interview: [
    {
      q: 'Why is String immutable in Java?',
      a: 'Four main reasons. 1) String pool: literals are shared, which is only safe if nobody can change them. 2) Security: Strings carry paths, URLs, usernames and class names; a value checked for permission must not change afterwards. 3) hashCode caching: the hash is computed once and stored, which makes String an efficient and reliable HashMap key. 4) Thread safety: immutable objects can be shared across threads without synchronisation. The design is enforced by a final class, a private final byte[] that is never modified, and defensive copying of input arrays.',
      followUps: ['If String is immutable, how does s = s + "x" work?', 'Can reflection break String immutability?', 'What is the cost of immutability?'],
    },
    {
      q: 'How do you create your own immutable class?',
      a: 'Declare the class final (or make the constructor private with a factory). Make all fields private and final. Set them only in the constructor. Provide no setters. For fields of mutable types (List, Date, arrays), copy them in the constructor and either return copies or unmodifiable views from getters. Methods that "change" the object return a new instance. Since Java 16, a record gives you private final fields, a canonical constructor and accessors, but you still need defensive copies for mutable components.',
      followUps: ['Is a record deeply immutable?', 'Why should the class be final?', 'What is the difference between Collections.unmodifiableList and List.copyOf?'],
    },
    {
      q: 'What is the difference between final and immutable?',
      a: 'final applies to a variable (it cannot be reassigned), a method (cannot be overridden) or a class (cannot be extended). Immutable describes an object whose state cannot change. final List<String> list = new ArrayList<>(); list.add("x"); is allowed because the object is mutable even though the variable is final. Conversely a non-final String variable can be reassigned, but the String object it points to is still immutable.',
      followUps: ['Is a final array immutable?', 'Give an example of a final but mutable object.'],
    },
    {
      q: 'Why is char[] preferred over String for passwords?',
      a: 'A String cannot be cleared: its content stays in memory until the garbage collector reclaims it (and literals live in the pool), so it may show up in heap dumps or memory scans. It is also easy to log by accident. A char[] can be overwritten with zeros (Arrays.fill(pwd, \'\\0\')) as soon as it is no longer needed. That is why Swing\'s JPasswordField.getPassword() and the KeyStore APIs use char[].',
      followUps: ['Does this fully protect the password?', 'How does Spring Security store passwords?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `String s = "a";
s.concat("b");
System.out.println(s);`,
      options: ['ab', 'a', 'b', 'null'], answer: 1,
      explanation: 'concat() returns a new String "ab", but the result is ignored. s still refers to "a".',
      whyWrong: ['That would need s = s.concat("b").', '', 'concat appends; it does not replace.', 's was never null.'],
    },
    {
      difficulty: 'BASIC', question: 'What does "String is immutable" mean?',
      options: ['A String variable can never be reassigned', 'The String class cannot be extended', 'Strings are always stored in the pool', 'A String object\'s content cannot change after it is created'], answer: 3,
      explanation: 'Immutability is about the object: its characters are fixed for its whole life.',
      whyWrong: ['Variables can be reassigned unless declared final.', 'That is what "final class" means; related, but not the definition of immutable.', 'Only literals, constants and interned Strings are pooled.', ''],
    },
    {
      difficulty: 'BASIC', question: 'What happens when this line runs?',
      code: `s = s + "b";   // s was "a"`,
      options: ['A new String "ab" is created and s now refers to it; the old "a" object is unchanged', 'The existing "a" object is changed to "ab"', 'Compilation error because String is immutable', 'UnsupportedOperationException is thrown'], answer: 0,
      explanation: 'The variable is re-pointed to a new object. The original object is never modified.',
      whyWrong: ['', 'No String object is ever modified.', 'Reassigning a variable is perfectly legal.', 'That exception is for unmodifiable collections.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String s = "Java";
s.toUpperCase();
s.replace('J', 'L');
System.out.println(s);`,
      options: ['LAVA', 'JAVA', 'Java', 'Lava'], answer: 2,
      explanation: 'Both method results are discarded. s still refers to the original "Java".',
      whyWrong: ['Neither result was assigned.', 'toUpperCase() result was not assigned.', '', 'replace() result was not assigned.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which of these is NOT a benefit of String immutability?',
      options: ['Concatenation in loops becomes faster', 'Strings can be shared safely between threads', 'hashCode can be cached', 'Literals can be safely shared through the String pool'], answer: 0,
      explanation: 'Immutability actually makes repeated concatenation slower, because each step creates a new String. That is why StringBuilder exists.',
      whyWrong: ['', 'This is a real benefit: no locks are needed.', 'This is a real benefit: the hash cannot become stale.', 'This is a real benefit: shared objects cannot be altered.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void change(String s) { s = s + "!"; }

String str = "Hello";
change(str);
System.out.println(str);`,
      options: ['Hello!', 'Compilation error', 'null', 'Hello'], answer: 3,
      explanation: 'Java passes a copy of the reference. Inside change(), s is re-pointed to a new String, but str in the caller still refers to "Hello".',
      whyWrong: ['The new String is assigned only to the local parameter s.', 'The code is valid.', 'Nothing sets str to null.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `final List<String> list = new ArrayList<>();
list.add("x");
System.out.println(list.size());`,
      options: ['Compilation error: list is final', '1', 'UnsupportedOperationException', '0'], answer: 1,
      explanation: 'final only stops list from being reassigned. The ArrayList object itself is mutable, so add() works.',
      whyWrong: ['final does not forbid calling methods on the object.', '', 'ArrayList is modifiable; only lists like List.of(...) throw this.', 'The element was added.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is this class NOT truly immutable?',
      code: `final class Team {
    private final List<String> members;
    Team(List<String> members) { this.members = members; }
    List<String> getMembers() { return members; }
}`,
      options: ['The class must not be final', 'The field must be public', 'The caller\'s list is stored and returned without copying, so others can change the contents', 'It is immutable; there is no problem'], answer: 2,
      explanation: 'Anyone holding the original list, or the list returned by getMembers(), can add or remove members. Fix: this.members = List.copyOf(members);',
      whyWrong: ['final is part of the recipe for immutability.', 'Public fields would make things worse.', '', 'The List itself is mutable and shared.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is char[] preferred over String for holding a password?',
      options: ['char[] operations are faster', 'char[] is automatically encrypted by the JVM', 'String cannot hold special characters', 'A String cannot be wiped and stays in memory until GC; a char[] can be overwritten right after use'], answer: 3,
      explanation: 'You can zero out a char[] after use. An immutable String lingers until collected and may appear in heap dumps or logs.',
      whyWrong: ['Speed is not the reason.', 'There is no automatic encryption.', 'Strings can hold any Unicode character.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which step is NOT required to make a class immutable?',
      options: ['Provide a public no-argument constructor', 'Make all fields private and final', 'Do not provide setter methods', 'Defensively copy mutable fields'], answer: 0,
      explanation: 'An immutable class needs all state set at construction, usually via a constructor that takes every value. A no-arg constructor is not part of the recipe.',
      whyWrong: ['', 'Required: fields must not change or leak.', 'Required: setters would change state.', 'Required: otherwise outside code can change internal objects.'],
    },
  ],
  keyDefinitions: [
    { term: 'Immutable object', meaning: 'An object whose state cannot change after construction.' },
    { term: 'Defensive copy', meaning: 'Copying a mutable input or output so outside code cannot change internal state.' },
    { term: 'hashCode caching', meaning: 'String stores its computed hash in a field so it is calculated only once.' },
    { term: 'final variable', meaning: 'A variable that cannot be reassigned; says nothing about whether the object is mutable.' },
    { term: 'Record', meaning: 'Java 16+ class form with private final fields, constructor and accessors; shallowly immutable.' },
  ],
  importantNotes: [
    'String methods never change the original; they return a new String (or the same one when nothing changes).',
    'Reassigning a variable moves the reference; it does not modify the object.',
    'Reasons: pool, security, hashCode caching, thread safety.',
    'final ≠ immutable. A final reference to a mutable object can still be modified.',
    'Immutable class recipe: final class, private final fields, no setters, constructor sets all, defensive copies, return new objects for changes.',
    'Records are shallowly immutable: copy List/array components in the compact constructor.',
  ],
  quickRevision: [
    's.concat("x") alone does nothing useful; write s = s.concat("x").',
    'Immutability enables: pool + security + cached hash + thread safety.',
    'Passwords → char[] (wipeable), not String.',
    'Own immutable class → final, private final, no setters, defensive copies.',
    'Cost of immutability → many temporary objects → use StringBuilder for building text.',
  ],
}
