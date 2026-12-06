import type { Lesson } from '../types'

export const deserialization: Lesson = {
  slug: 'm7-deserialization',
  javaVersion: 'Java 1.1+ (ObjectInputFilter Java 9, @Serial Java 14, the example needs Java 14+)',
  readMinutes: 22,
  kidExplanation:
    'Remember the LEGO castle you packed into a box with a note? Now you are at the new house. You open the box, read the note and rebuild the castle brick by brick. It looks exactly like before, but it is a NEW castle built from the old bricks. Deserialization is the unpacking and rebuilding step: Java reads the bytes and builds an object again from them. The bricks you left behind (transient fields) are simply missing, so those spots stay empty.',
  simplerExplanation:
    'Serialization wrote the object down as bytes. Deserialization reads those bytes and creates a fresh object with the same data. Interesting twist: Java does NOT call your constructor to do this; it fills the fields directly from the bytes. Another example: a photocopy of a filled form. The copy has the same answers, but it is a different sheet of paper (a different object), and anything written in invisible ink (transient) does not show up on the copy.',
  definition:
    'Deserialization is the reverse of serialization: reading a byte stream with ObjectInputStream.readObject() and reconstructing the object graph it describes. The method returns Object, so you cast it to the expected type. The class must be on the classpath, and its serialVersionUID must match the one in the stream.',
  why: [
    'Restore saved state: read objects back from a file, cache or session store after a restart.',
    'Receive objects sent from another JVM (classic RMI, some caches and session replication).',
    'Understand framework behaviour: why Hibernate or Jackson need a no-arg constructor, why session objects must be Serializable, and why the constructor does not run.',
    'Security: deserialization of untrusted data is one of the most famous Java vulnerability classes, so every backend developer should know the risk and the defences.',
  ],
  realWorld: {
    title: 'Reassembling flat-pack furniture',
    text: 'An IKEA box arrives with numbered parts and an instruction sheet that carries a model number. If the model number on the sheet does not match the parts you have (serialVersionUID mismatch), you stop: InvalidClassException. If it matches, you assemble the furniture directly from the parts; you do not go back to the factory to build it from raw wood (the constructor is not called). The screws you were told to bring yourself (transient fields) are missing until you add them.',
  },
  internal: [
    'readObject() reads the class descriptor first, loads the class by name, and compares the stream\'s serialVersionUID with the local class\'s UID. A mismatch throws java.io.InvalidClassException, for example: "com.app.Account; local class incompatible: stream classdesc serialVersionUID = 1, local class serialVersionUID = 2".',
    'The object is created WITHOUT running the constructors of the Serializable classes. The JVM finds the first NON-Serializable superclass (often java.lang.Object) and runs only its no-arg constructor. Fields of the Serializable classes are then filled from the stream.',
    'So if a non-Serializable parent class has fields, they are not in the stream; they get whatever that parent\'s no-arg constructor sets. If that parent has no accessible no-arg constructor, deserialization fails with InvalidClassException: "no valid constructor".',
    'transient fields come back with default values (null, 0, false) because nothing was saved and no constructor or field initialiser of the Serializable class runs (so "transient int otp = 1234" comes back as 0).',
    'Custom hooks: a private void readObject(ObjectInputStream in) method in the class is called instead of the default field reading. Call in.defaultReadObject() first, then validate or rebuild transient fields. The matching private writeObject(ObjectOutputStream out) customises writing. Mark them with @Serial (Java 14+) so the compiler checks their signatures.',
    'readResolve(): after an object is deserialized, if its class has a readResolve method, its return value replaces the new object. Singletons use it to return the existing INSTANCE; without it, deserialization creates a second instance. Enums are deserialized by name, so enum singletons are safe automatically.',
    'Security: readObject can instantiate any Serializable class on the classpath and run its readObject/readResolve/hashCode/equals logic. Attackers chain such methods in libraries ("gadget chains", e.g. the Apache Commons Collections exploits of 2015) to execute code. Java 9 added ObjectInputFilter (JEP 290, backported to 8u121) to allow or reject classes, depth and size; Java 17 added context-specific filter factories (JEP 415).',
  ],
  syntax: {
    code: `try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
    in.setObjectInputFilter(                       // Java 9+: allow-list
        ObjectInputFilter.Config.createFilter("com.app.dto.*;java.base/*;!*"));
    Account acc = (Account) in.readObject();       // returns Object → cast
}

class Account implements Serializable {
    @Serial private void readObject(ObjectInputStream in)
            throws IOException, ClassNotFoundException {
        in.defaultReadObject();                    // read normal fields
        // validate, or rebuild transient fields here
    }
}

class Singleton implements Serializable {
    @Serial private Object readResolve() { return INSTANCE; }
}`,
    note: 'readObject throws IOException and ClassNotFoundException (the class in the stream may not exist locally). A JVM-wide filter can also be set with -Djdk.serialFilter=...',
  },
  example: {
    title: 'Round trip through byte arrays: constructors, transient fields, hooks, singletons and filters',
    code: `import java.io.*;

public class DeserializationDemo {
    static class Base {
        String origin;
        Base() { origin = "set by Base()"; System.out.println("  Base() runs"); }
    }

    static class Account extends Base implements Serializable {
        private static final long serialVersionUID = 1L;
        String owner;
        transient int otp = 1234;
        Account(String owner) { this.owner = owner; System.out.println("  Account(String) runs"); }

        @Serial
        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
            in.defaultReadObject();
            if (owner == null || owner.isBlank()) throw new InvalidObjectException("owner missing");
            System.out.println("  readObject hook: owner validated");
        }
    }

    static class Settings implements Serializable {
        private static final long serialVersionUID = 1L;
        static final Settings INSTANCE = new Settings();
        private Settings() { }
    }

    static class SafeSettings implements Serializable {
        private static final long serialVersionUID = 1L;
        static final SafeSettings INSTANCE = new SafeSettings();
        private SafeSettings() { }
        @Serial private Object readResolve() { return INSTANCE; }
    }

    static byte[] toBytes(Object o) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bos)) { out.writeObject(o); }
        return bos.toByteArray();
    }

    static Object fromBytes(byte[] b, ObjectInputFilter filter) throws IOException, ClassNotFoundException {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(b))) {
            if (filter != null) in.setObjectInputFilter(filter);
            return in.readObject();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("1) new Account:");
        Account acc = new Account("asha");
        acc.origin = "changed";
        byte[] bytes = toBytes(acc);

        System.out.println("2) deserialize:");
        Account copy = (Account) fromBytes(bytes, null);
        System.out.println("3) owner=" + copy.owner + ", otp=" + copy.otp + ", origin=" + copy.origin);
        System.out.println("   same object? " + (copy == acc));

        Settings c = (Settings) fromBytes(toBytes(Settings.INSTANCE), null);
        SafeSettings s = (SafeSettings) fromBytes(toBytes(SafeSettings.INSTANCE), null);
        System.out.println("4) Settings singleton kept?     " + (c == Settings.INSTANCE));
        System.out.println("   SafeSettings singleton kept? " + (s == SafeSettings.INSTANCE));

        ObjectInputFilter onlyAccounts = ObjectInputFilter.Config.createFilter("DeserializationDemo$Account;!*");
        try {
            fromBytes(toBytes(SafeSettings.INSTANCE), onlyAccounts);
        } catch (InvalidClassException e) {
            System.out.println("5) blocked: " + e.getMessage());
        }
    }
}`,
    output: `1) new Account:
  Base() runs
  Account(String) runs
2) deserialize:
  Base() runs
  readObject hook: owner validated
3) owner=asha, otp=0, origin=set by Base()
   same object? false
4) Settings singleton kept?     false
   SafeSettings singleton kept? true
5) blocked: filter status: REJECTED`,
    lineByLine: [
      { lines: '4-7', text: 'Base is NOT Serializable. Its no-arg constructor sets origin and prints a message so we can see when it runs.' },
      { lines: '9-10', text: 'Account extends Base and implements Serializable, with an explicit serialVersionUID.' },
      { lines: '11-12', text: 'owner is saved. otp is transient, so it is not saved even though it has an initial value.' },
      { lines: '13', text: 'Account\'s constructor prints a message. Watch whether it runs during deserialization.' },
      { lines: '15-20', text: 'A custom readObject hook. defaultReadObject() reads the normal fields; then we validate the data and refuse an object with no owner (InvalidObjectException). This is where you protect class invariants, because the constructor will not run.' },
      { lines: '23-27', text: 'A classic eager Singleton that is Serializable but has no readResolve.' },
      { lines: '29-34', text: 'The same Singleton with readResolve() returning INSTANCE, so the deserialized copy is replaced by the real instance.' },
      { lines: '36-40', text: 'Serialize to a byte array in memory (covered in the Serialization lesson).' },
      { lines: '42-47', text: 'Deserialize from a byte array. If a filter is given, it is installed before reading. readObject returns Object.' },
      { lines: '50-53', text: 'Creating the Account runs Base() and then Account(String). We change origin to "changed" before serializing.' },
      { lines: '55-56', text: 'Deserialize and cast. Only Base() runs (it is the first non-Serializable superclass); Account(String) does NOT run. Then our readObject hook runs.' },
      { lines: '57', text: 'owner came from the stream ("asha"); otp is 0 (transient → default); origin is "set by Base()" because Base\'s field was never saved and Base() set it again.' },
      { lines: '58', text: 'Deserialization always creates a new object, so the copy is not the original.' },
      { lines: '60-63', text: 'Round-trip both singletons. Without readResolve a second Settings exists (false). With readResolve the original SafeSettings.INSTANCE is returned (true).' },
      { lines: '65-70', text: 'An allow-list filter that accepts only Account and rejects everything else (!*). Reading a SafeSettings stream is refused with InvalidClassException "filter status: REJECTED" before the object is created.' },
    ],
  },
  execution: [
    '"1) new Account:" Creating Account runs the constructor chain: Base() prints first, then Account(String). origin is then changed to "changed".',
    'toBytes serializes owner="asha". otp (transient) and origin (in non-Serializable Base) are not written.',
    '"2) deserialize:" readObject checks the UID (1 = 1), allocates a new Account without calling Account(String), and runs the no-arg constructor of Base, which prints "Base() runs" and sets origin.',
    'The stream then fills owner; the custom readObject hook runs because Account defines it, calls defaultReadObject and prints the validation message.',
    'Line 3 prints owner=asha, otp=0, origin=set by Base(). "same object? false" because it is a brand-new object.',
    'Settings round trip: a second instance is created, so == INSTANCE is false. SafeSettings: readResolve swaps in INSTANCE, so == is true.',
    'The filtered read sees class DeserializationDemo$SafeSettings in the stream, the filter returns REJECTED, and readObject throws InvalidClassException("filter status: REJECTED"). The catch prints it.',
  ],
  diagram: {
    title: 'What readObject() does',
    ascii: ` byte[]  AC ED 00 05 | class desc Account UID=1 | owner="asha"
    │
    ▼  ObjectInputStream.readObject()
 ┌──────────────────────────────────────────────────────────────┐
 │ 1. ObjectInputFilter (if set): class allowed?   no → REJECTED │
 │ 2. load class, compare serialVersionUID   differ → InvalidClass│
 │ 3. allocate object, run no-arg ctor of FIRST non-Serializable │
 │    superclass only            Base()  ✔   Account(String) ✘   │
 │ 4. fill saved fields          owner = "asha"                   │
 │    transient fields           otp   = 0 (default)              │
 │    (custom readObject hook runs here if present)               │
 │ 5. readResolve() if present → may replace the object           │
 └──────────────────────────────────────────────────────────────┘
    │
    ▼  returns Object → (Account) cast → a NEW object (copy != original)`,
  },
  mistakes: [
    { mistake: 'Putting validation or initialisation logic only in the constructor of a Serializable class.', fix: 'The constructor does not run on deserialization. Repeat the checks in a private readObject hook (after defaultReadObject) or use a serialization proxy (writeReplace/readResolve).' },
    { mistake: 'Making a Singleton Serializable without readResolve, and later finding two "singletons" after reading from a session or cache.', fix: 'Add private Object readResolve() { return INSTANCE; } or use an enum singleton.' },
    { mistake: 'Expecting a transient field to keep its initial value ("transient int retries = 3") after deserialization.', fix: 'Field initialisers of Serializable classes do not run. Re-initialise transient fields in readObject or lazily when first used.' },
    { mistake: 'A non-Serializable parent class with no no-arg constructor.', fix: 'Deserialization fails with InvalidClassException "no valid constructor". Add an accessible no-arg constructor to the parent or make it Serializable.' },
    { mistake: 'Calling readObject on bytes received from users, a public endpoint or a message queue anyone can write to.', fix: 'Do not deserialize untrusted data. If you must, install a strict ObjectInputFilter allow-list (and limits on depth and array size). Prefer JSON with explicit DTOs.' },
    { mistake: 'Changing a class (adding a field) without a declared serialVersionUID and then failing to read old cached objects.', fix: 'Declare serialVersionUID. Adding fields is a compatible change: missing fields get default values when old bytes are read.' },
  ],
  realTimeUsage: [
    'Spring Session/Redis and Spring Cache with the default JDK serializer deserialize session attributes and cached values with ObjectInputStream. After a deployment that changes a class without a fixed serialVersionUID, users can hit InvalidClassException on old sessions; this is a common production incident and a reason teams switch to JSON serializers.',
    'Jackson (used by Spring Boot for @RequestBody) is a different kind of deserialization: it creates objects through a constructor. It needs a no-arg constructor plus setters/fields, or a constructor annotated with @JsonCreator and @JsonProperty parameters. Java records are supported since Jackson 2.12, using the canonical constructor. Otherwise it fails with InvalidDefinitionException ("no Creators, like default constructor, exist").',
    'Hibernate/JPA entities need a no-arg constructor for a similar reason: Hibernate creates the object first and then sets fields from the ResultSet.',
    'Security history: the 2015 Apache Commons Collections gadget chain affected WebLogic, WebSphere, JBoss and Jenkins. Jackson had its own family of CVEs when "default typing" (polymorphic type info from JSON) was enabled, which is why enableDefaultTyping was deprecated in favour of activateDefaultTyping with a PolymorphicTypeValidator.',
    'Production hardening: set a JVM-wide filter with -Djdk.serialFilter=... or a filter factory (Java 17, JEP 415), and keep libraries patched.',
  ],
  interview: [
    {
      q: 'Is the constructor called during deserialization?',
      a: 'Not for Serializable classes. The JVM allocates the object and runs only the no-arg constructor of the first non-Serializable superclass (usually Object). Fields of the Serializable classes are filled from the stream, and their constructors, instance initialisers and field initialisers do not run. That is why transient fields come back as default values. For Externalizable classes it is different: the public no-arg constructor IS called, then readExternal runs.',
      followUps: ['What happens if the non-Serializable parent has no no-arg constructor?', 'How do you validate a deserialized object then?'],
    },
    {
      q: 'How does deserialization break the Singleton pattern, and how do you fix it?',
      a: 'readObject always creates a new instance, so serializing and deserializing a singleton gives a second object (copy != INSTANCE). Fix it by adding private Object readResolve() { return INSTANCE; }, which replaces the deserialized object with the real one (also mark instance fields transient so no state leaks in). The simplest robust fix is an enum singleton: enums are serialized by name and resolved to the existing constant, and they are also safe against reflection.',
      followUps: ['What is writeReplace?', 'Why is an enum singleton safe against reflection too?'],
    },
    {
      q: 'What is a deserialization vulnerability, and how do you defend against it?',
      a: 'When an application deserializes attacker-controlled bytes, the attacker chooses which classes are instantiated. By combining classes already on the classpath whose readObject, hashCode or similar methods call further code (a gadget chain), they can achieve remote code execution, even if the cast afterwards would fail. Defences: never deserialize untrusted data; use JSON/Protobuf with explicit DTOs; install an ObjectInputFilter allow-list (Java 9+, jdk.serialFilter or JEP 415 filter factories in 17); limit depth and size; and keep libraries updated.',
      followUps: ['Why does the cast after readObject not protect you?', 'What is JEP 290?'],
    },
    {
      q: 'What happens when the serialVersionUID of the stream does not match the class?',
      a: 'readObject throws java.io.InvalidClassException with a message such as "local class incompatible: stream classdesc serialVersionUID = 1, local class serialVersionUID = 2". If the UIDs match, Java tolerates compatible changes: new fields in the class get default values, and fields that exist only in the stream are ignored. Incompatible changes (changing a field type, a class hierarchy change, switching Serializable/Externalizable) fail even with matching UIDs.',
      followUps: ['Where would you see this in a Spring Boot application?', 'How do you migrate cached data safely?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method reconstructs an object from a Java serialization stream?',
      options: ['read()', 'readLine()', 'readObject()', 'deserialize()'], answer: 2,
      explanation: 'ObjectInputStream.readObject() reads the next object graph from the stream.',
      whyWrong: ['read() returns one byte.', 'readLine() reads text (BufferedReader).', '', 'There is no deserialize() method on ObjectInputStream.'],
    },
    {
      difficulty: 'BASIC', question: 'What does readObject() return?',
      options: ['Object, so you usually cast it', 'The exact class type, no cast needed', 'A byte[]', 'A String in JSON format'], answer: 0,
      explanation: 'readObject is declared to return Object; you cast it, e.g. (Account) in.readObject(). A wrong cast gives ClassCastException.',
      whyWrong: ['', 'It is not generic, so the compiler only knows Object.', 'The bytes are the input, not the output.', 'Java serialization is binary, not JSON.'],
    },
    {
      difficulty: 'BASIC', question: 'A field is declared "transient int otp = 1234;". What is its value after deserialization?',
      options: ['1234', '-1', 'null', '0'], answer: 3,
      explanation: 'transient fields are not saved, and the field initialiser of a Serializable class does not run during deserialization, so the int gets its default value 0.',
      whyWrong: ['The initialiser does not run during deserialization.', 'Java has no such special value.', 'An int cannot be null.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed? (toBytes/fromBytes serialize to and from a byte array.)',
      code: `class Dog implements Serializable {
    Dog() { System.out.print("C"); }
}

Dog d = new Dog();
Dog copy = (Dog) fromBytes(toBytes(d));
System.out.print("|");`,
      options: ['CC|', 'C|', '|', 'C|C'], answer: 1,
      explanation: 'The constructor runs once for new Dog(). Deserializing a Serializable class does not call its constructor (only Object() runs, which prints nothing).',
      whyWrong: ['The Dog constructor is not called during deserialization.', '', 'new Dog() does call the constructor.', 'Nothing runs after the |, and deserialization happens before it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `class Animal {                       // not Serializable
    String type;
    Animal(String type) { this.type = type; }
}
class Cat extends Animal implements Serializable {
    Cat() { super("cat"); }
}

byte[] bytes = toBytes(new Cat());   // line A
fromBytes(bytes);                    // line B`,
      options: ['Both lines work; type is "cat"', 'Line A throws NotSerializableException', 'Line B throws InvalidClassException: no valid constructor', 'Both lines work; type is null'], answer: 2,
      explanation: 'Writing works (Cat is Serializable; Animal\'s field is just not saved). Reading must run the no-arg constructor of the first non-Serializable superclass, Animal, and there is none.',
      whyWrong: ['Deserialization cannot call Cat() or Animal(String).', 'The object itself is Serializable, so writing succeeds.', '', 'It never gets that far.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which exception is thrown when the stream\'s serialVersionUID differs from the local class\'s?',
      options: ['ClassNotFoundException', 'InvalidClassException', 'NotSerializableException', 'ClassCastException'], answer: 1,
      explanation: 'java.io.InvalidClassException: "local class incompatible: stream classdesc serialVersionUID = ..., local class serialVersionUID = ...".',
      whyWrong: ['That means the class is not on the classpath at all.', '', 'That is thrown when writing a non-Serializable object.', 'That comes from a wrong cast after reading.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `enum Cfg { INSTANCE }

Cfg copy = (Cfg) fromBytes(toBytes(Cfg.INSTANCE));
System.out.println(copy == Cfg.INSTANCE);`,
      options: ['true', 'false', 'NotSerializableException', 'InvalidClassException'], answer: 0,
      explanation: 'Enums are serialized by name and resolved with Enum.valueOf on reading, so the existing constant is returned. No readResolve is needed.',
      whyWrong: ['', 'That happens for a class-based singleton without readResolve.', 'All enums are Serializable (java.lang.Enum implements it).', 'No version problem exists here.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does the filter pattern "com.app.dto.*;java.base/*;!*" do?',
      options: ['Rejects classes in com.app.dto and allows everything else', 'Only logs the classes it sees', 'Encrypts the classes listed', 'Allows classes in package com.app.dto and in the java.base module, and rejects every other class'], answer: 3,
      explanation: 'Patterns are checked left to right; the first match wins. "pkg.*" matches classes in that package, "module/*" matches a module, and "!*" rejects anything not matched earlier, making it an allow-list.',
      whyWrong: ['The leading patterns allow; ! means reject.', 'Filters accept or reject; they do not just log.', 'Filters never encrypt.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is deserializing untrusted bytes dangerous even if you cast the result to a harmless type?',
      options: ['Because casting is slow', 'Because the bytes might be too large for the heap only', 'The attacker chooses which classes are created, and their readObject/hashCode logic runs inside readObject(), before your cast', 'It is not dangerous if serialVersionUID is declared'], answer: 2,
      explanation: 'Gadget chains execute during readObject() itself. The ClassCastException comes too late; the damage is already done.',
      whyWrong: ['Speed is not the issue.', 'Resource exhaustion is one risk, but code execution is the serious one.', '', 'serialVersionUID has nothing to do with security.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring Boot @RequestBody of type Employee fails with "Cannot construct instance of Employee (no Creators, like default constructor, exist)". The class has only Employee(String name, int age). What is a correct fix?',
      options: ['Implement Serializable', 'Add a no-arg constructor (plus setters), or annotate the constructor with @JsonCreator and its parameters with @JsonProperty', 'Declare serialVersionUID', 'Mark the fields transient'], answer: 1,
      explanation: 'Jackson needs a way to construct the object: a no-arg constructor or an explicit creator. Converting the class to a record also works with Jackson 2.12+. (Compiling with -parameters plus the jackson-module-parameter-names module is another option.)',
      whyWrong: ['Jackson does not use Java serialization.', '', 'serialVersionUID is irrelevant to JSON.', 'Jackson ignores transient fields, which makes it worse.'],
    },
  ],
  keyDefinitions: [
    { term: 'Deserialization', meaning: 'Rebuilding an object graph from a byte stream (ObjectInputStream.readObject).' },
    { term: 'InvalidClassException', meaning: 'Thrown on UID mismatch, missing valid constructor, or a filter rejection.' },
    { term: 'readObject hook', meaning: 'private void readObject(ObjectInputStream) in the class; customises reading, usually calls defaultReadObject().' },
    { term: 'readResolve', meaning: 'Method whose return value replaces the deserialized object; used for singletons.' },
    { term: 'Gadget chain', meaning: 'A sequence of existing classes whose deserialization side effects an attacker chains to run code.' },
    { term: 'ObjectInputFilter', meaning: 'Java 9+ API (JEP 290) to allow or reject classes, depth and sizes during deserialization.' },
    { term: '@JsonCreator', meaning: 'Jackson annotation marking the constructor or factory to use when creating an object from JSON.' },
  ],
  importantNotes: [
    'Serializable classes: constructors and field initialisers do NOT run; the first non-Serializable superclass\'s no-arg constructor DOES.',
    'Externalizable classes: the public no-arg constructor IS called.',
    'transient fields come back as null / 0 / false.',
    'Deserialized objects are always new objects unless readResolve replaces them (enums are resolved automatically).',
    'readObject throws IOException and ClassNotFoundException; the result must be cast.',
    'Never deserialize untrusted data; use an ObjectInputFilter allow-list if you cannot avoid it.',
  ],
  quickRevision: [
    'Account a = (Account) new ObjectInputStream(in).readObject();',
    'UID mismatch → InvalidClassException.',
    'No constructor of Serializable classes; first non-Serializable parent\'s no-arg constructor runs.',
    'Custom: private readObject → defaultReadObject() → validate.',
    'Singleton: readResolve() { return INSTANCE; } or use an enum.',
    'Security: gadget chains → ObjectInputFilter (Java 9), filter factories (Java 17).',
    'Jackson needs a no-arg constructor or @JsonCreator (records work since 2.12).',
  ],
}
