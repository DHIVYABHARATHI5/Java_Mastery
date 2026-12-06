import type { Lesson } from '../types'

export const serialization: Lesson = {
  slug: 'm7-serialization',
  javaVersion: 'Java 1.1+ (@Serial annotation Java 14+, the example uses Java 11+ APIs)',
  readMinutes: 20,
  kidExplanation:
    'You built a big LEGO castle and now you have to move to a new house. You cannot carry the castle as it is, so you take it apart, put the bricks in a box in a special order and write a note saying how they fit. At the new house someone can rebuild the same castle from the box. Serialization is the "take it apart and pack it in a box" step: Java turns an object into a row of bytes so it can be saved or sent somewhere.',
  simplerExplanation:
    'An object lives only in the computer\'s memory, and memory is wiped when the program stops. Serialization writes the object\'s data down as bytes, like writing a recipe on paper so the dish can be cooked again later. Another example: a WhatsApp voice note. Your voice (the object) is turned into a file of bytes, sent over the network, and played again on your friend\'s phone. The "turning into bytes" part is serialization; playing it back is deserialization (the next lesson).',
  definition:
    'Serialization is the process of converting an object\'s state (its non-static, non-transient field values, plus every object it refers to) into a stream of bytes. In Java\'s built-in mechanism, the class must implement java.io.Serializable, and ObjectOutputStream.writeObject() produces the bytes. The reverse process is deserialization.',
  why: [
    'Persistence: save an object\'s state to a file or database and restore it after a restart.',
    'Communication: send objects over the network between JVMs (classic Java RMI, older EJB remoting, some messaging systems).',
    'Caching and sessions: put objects into a distributed cache or HTTP session store that lives outside the JVM (Redis, Hazelcast, a clustered Tomcat).',
    'Deep copy: serializing and immediately deserializing an object graph gives an independent copy (simple but slow).',
  ],
  realWorld: {
    title: 'Packing a parcel with a packing list',
    text: 'A courier packs your sofa, chairs and table into boxes and sticks a packing list with a version number on each box. Things marked "do not ship" (like the TV remote that you keep, i.e. transient fields) are left behind. The common items of the building (like the lift, i.e. static fields) are never packed because they do not belong to your flat. If one item cannot be packed at all (an item not marked Serializable), the courier refuses the whole parcel: NotSerializableException.',
  },
  internal: [
    'Serializable is a MARKER interface: it has no methods. It only tells ObjectOutputStream "this class agrees to be serialized". If the object is not Serializable, writeObject throws NotSerializableException (a subclass of IOException).',
    'ObjectOutputStream writes a stream header (the magic number 0xACED followed by the version 0x0005), then a class descriptor (class name, serialVersionUID, field names and types), then the field values.',
    'Only instance fields are saved. static fields belong to the class, not the object, so they are not written. Fields marked transient are skipped on purpose (passwords, caches, open connections).',
    'The whole object graph is written: if User refers to Address, Address is serialized too, recursively. Every object in the graph must be Serializable, or be null, or be in a transient field.',
    'Each object is written once per stream. If the same object is reached twice (or written twice), the second time only a back-reference handle is written. This keeps shared references and cycles intact, but it also means changing an object and writing it again on the same stream writes the OLD state unless you call reset().',
    'serialVersionUID is the version number of the class. If you do not declare it, the JVM computes one from the class structure (name, fields, methods...), so even a harmless change, or a different compiler, can change it and make old bytes unreadable (InvalidClassException during deserialization).',
    'Inheritance: if a parent class is Serializable, all children are too. If the parent is NOT Serializable, its fields are not saved, and when the object is deserialized the parent\'s no-arg constructor runs to initialise them (shown in the Deserialization lesson). That parent must have an accessible no-arg constructor.',
    'Externalizable (extends Serializable) gives full control: you write writeExternal/readExternal yourself, and the class needs a public no-arg constructor. Custom private writeObject/readObject methods are a lighter way to customise Serializable classes.',
  ],
  syntax: {
    code: `class User implements Serializable {
    @Serial                                   // Java 14+, optional, lets the compiler check it
    private static final long serialVersionUID = 1L;

    String name;              // saved
    transient String password; // NOT saved
    static String appName;     // NOT saved (belongs to the class)
}

ByteArrayOutputStream bos = new ByteArrayOutputStream();   // or FileOutputStream
try (ObjectOutputStream out = new ObjectOutputStream(bos)) {
    out.writeObject(user);                // object graph → bytes
}
byte[] bytes = bos.toByteArray();`,
    note: 'Always declare serialVersionUID in a Serializable class. Use try-with-resources so the stream is flushed and closed.',
  },
  example: {
    title: 'Serialize a User into a byte array and inspect what was (and was not) saved',
    code: `import java.io.*;
import java.nio.charset.StandardCharsets;

public class SerializationDemo {
    static class Address implements Serializable {
        private static final long serialVersionUID = 1L;
        String city;
        Address(String city) { this.city = city; }
    }

    static class User implements Serializable {
        private static final long serialVersionUID = 1L;
        static String appName = "JavaMastery";
        String name;
        transient String password;
        Address address;
        User(String name, String password, Address address) {
            this.name = name; this.password = password; this.address = address;
        }
    }

    static class Wallet { int balance = 500; }

    static class Customer implements Serializable {
        private static final long serialVersionUID = 1L;
        String name = "Ravi";
        Wallet wallet = new Wallet();
    }

    static byte[] toBytes(Object obj) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(bos)) {
            out.writeObject(obj);
        }
        return bos.toByteArray();
    }

    public static void main(String[] args) throws IOException {
        User user = new User("asha", "s3cret", new Address("Chennai"));
        byte[] bytes = toBytes(user);
        System.out.printf("Stream header: %02X %02X%n", bytes[0], bytes[1]);

        String raw = new String(bytes, StandardCharsets.ISO_8859_1);
        System.out.println("contains name 'asha'?        " + raw.contains("asha"));
        System.out.println("contains city 'Chennai'?     " + raw.contains("Chennai"));
        System.out.println("contains transient password? " + raw.contains("s3cret"));
        System.out.println("contains static appName?     " + raw.contains("JavaMastery"));
        System.out.println("UID = " + ObjectStreamClass.lookup(User.class).getSerialVersionUID());

        try {
            toBytes(new Customer());
        } catch (NotSerializableException e) {
            System.out.println("Failed: NotSerializableException -> " + e.getMessage());
        }
    }
}`,
    output: `Stream header: AC ED
contains name 'asha'?        true
contains city 'Chennai'?     true
contains transient password? false
contains static appName?     false
UID = 1
Failed: NotSerializableException -> SerializationDemo$Wallet`,
    lineByLine: [
      { lines: '1-2', text: 'java.io has the Object streams and Serializable. StandardCharsets is used only to peek into the bytes as text.' },
      { lines: '5-9', text: 'Address implements Serializable and declares serialVersionUID = 1L. It will be serialized as part of User\'s object graph.' },
      { lines: '11-12', text: 'User is Serializable with an explicit version number.' },
      { lines: '13', text: 'static field: belongs to the class, so it is never written into the stream.' },
      { lines: '14-16', text: 'name is a normal field (saved), password is transient (skipped), address is a reference to another Serializable object (saved recursively).' },
      { lines: '17-19', text: 'An ordinary constructor. Serialization does not need any special constructor on the writing side.' },
      { lines: '22', text: 'Wallet does NOT implement Serializable.' },
      { lines: '24-28', text: 'Customer is Serializable, but it holds a non-null Wallet. Serializing it will fail.' },
      { lines: '30-36', text: 'A helper that serializes any object into memory: ObjectOutputStream wraps a ByteArrayOutputStream. try-with-resources closes (and flushes) the stream, then we take the bytes. No file is created.' },
      { lines: '39-40', text: 'Create a User with an Address and turn the whole graph into bytes.' },
      { lines: '41', text: 'The first two bytes are the serialization magic number AC ED. Every Java serialization stream starts with it.' },
      { lines: '43', text: 'Decode the bytes as ISO-8859-1 just to search for text. Strings are stored in a modified UTF-8 form, so ASCII text is visible.' },
      { lines: '44-45', text: '"asha" and "Chennai" are inside the bytes: the normal field and the referenced Address object were saved.' },
      { lines: '46-47', text: 'The transient password and the static appName are NOT in the bytes.' },
      { lines: '48', text: 'ObjectStreamClass.lookup describes how a class is serialized; getSerialVersionUID returns our declared 1.' },
      { lines: '50-54', text: 'Serializing Customer reaches the Wallet field, which is not Serializable, so writeObject throws NotSerializableException. Its message is the offending class name.' },
    ],
  },
  execution: [
    'main creates User("asha", "s3cret", Address("Chennai")). appName is "JavaMastery" in the class, not in the object.',
    'toBytes wraps a ByteArrayOutputStream in an ObjectOutputStream, which immediately writes the header AC ED 00 05.',
    'writeObject(user) writes User\'s class descriptor (name, UID 1, fields name and address; password is excluded because it is transient), then the value "asha", then descends into Address and writes its descriptor and "Chennai".',
    'The stream is closed, and bytes holds the complete object graph.',
    'The text checks confirm: name and city present, password and appName absent. The UID lookup prints 1.',
    'toBytes(new Customer()) starts writing Customer, reaches the Wallet object, sees it is not Serializable and throws NotSerializableException("SerializationDemo$Wallet"). The catch block prints the message.',
  ],
  diagram: {
    title: 'What goes into the byte stream',
    ascii: `        HEAP                                           byte[] (stream)
 ┌───────────────────────────┐            ┌──────────────────────────────────────┐
 │ User                      │            │ AC ED 00 05          header            │
 │  name     = "asha"     ───┼── saved ──▶│ class desc User, UID=1, fields         │
 │  password = "s3cret"   ✗  │ transient  │ "asha"                                 │
 │  address  ─────┐          │            │ class desc Address, UID=1              │
 └────────────────┼──────────┘            │ "Chennai"                              │
                  ▼                        └──────────────────────────────────────┘
 ┌───────────────────────────┐
 │ Address  city="Chennai" ──┼── saved (object graph is followed)
 └───────────────────────────┘
 User.appName (static) ✗ belongs to the class, never written

 Customer ──▶ Wallet (not Serializable) ══▶ NotSerializableException`,
  },
  mistakes: [
    { mistake: 'Not declaring serialVersionUID, then adding a field and finding old cached/serialized data can no longer be read.', fix: 'Declare private static final long serialVersionUID = 1L; and change it only when you deliberately make old data incompatible.' },
    { mistake: 'Marking the class Serializable but forgetting a field type (e.g. a Logger, a DB connection or a custom helper) that is not Serializable.', fix: 'Make that type Serializable, mark the field transient, or redesign the class so it only holds plain data.' },
    { mistake: 'Expecting a static field (a counter or a config value) to be saved with the object.', fix: 'static fields are never serialized. Save the value in an instance field if it belongs to the object.' },
    { mistake: 'Storing passwords, tokens or card numbers in a serialized object.', fix: 'Mark them transient (or do not keep them in the object at all). Serialized bytes are not encrypted.' },
    { mistake: 'Writing the same object twice to one ObjectOutputStream after changing it, and getting the old state back.', fix: 'The second write is just a back-reference. Call out.reset() between writes, or write a new object.' },
    { mistake: 'Using Java serialization as the public format of a REST API or for data from untrusted sources.', fix: 'Use JSON (Jackson) or another schema-based format such as Protobuf. Java deserialization of untrusted data is a known security risk.' },
  ],
  realTimeUsage: [
    'Spring Boot REST APIs do NOT use Java serialization for request/response bodies: Jackson converts objects to JSON. "Serialization" in a Spring context often means JSON serialization, so clarify which one an interviewer means.',
    'Spring Session with Redis: the default RedisSessionRepository/RedisIndexedSessionRepository setup uses JdkSerializationRedisSerializer, so every session attribute must be Serializable. Many teams switch to a JSON serializer (GenericJackson2JsonRedisSerializer) instead.',
    'Spring Data Redis RedisTemplate defaults to JDK serialization for values; Spring Cache with Redis (RedisCacheManager) also defaults to JDK serialization unless you configure a JSON serializer, so cached DTOs need to be Serializable in that default setup.',
    'Servlet containers (Tomcat) can persist or replicate HTTP sessions across restarts or cluster nodes using Java serialization, which is why session attributes should be Serializable.',
    'JPA: the specification says entity classes "must implement Serializable" only if they are passed by value (for example through a remote interface); composite key classes (@IdClass / @Embeddable ids) must be Serializable. Hibernate itself does not require it for ordinary entities.',
    'Messaging: Kafka and RabbitMQ applications usually configure JSON or Avro serializers. Some old JMS setups sent ObjectMessage (Java serialization), which is now discouraged for security reasons.',
  ],
  interview: [
    {
      q: 'What is serialization and how do you make a class serializable?',
      a: 'Serialization converts an object\'s state into a byte stream so it can be stored or sent and later rebuilt. In Java\'s built-in mechanism the class implements java.io.Serializable (a marker interface with no methods), and you write the object with ObjectOutputStream.writeObject(). All non-static, non-transient fields are saved, and every referenced object must also be Serializable (or null or transient), otherwise NotSerializableException is thrown.',
      followUps: ['Why is Serializable a marker interface and not an annotation?', 'What happens to static and transient fields?', 'What is the object graph?'],
    },
    {
      q: 'What is serialVersionUID and why should you declare it?',
      a: 'It is a long version number stored in the stream with the class descriptor. During deserialization the stream\'s UID must equal the local class\'s UID, otherwise InvalidClassException is thrown. If you do not declare one, the JVM computes it from the class structure, so recompiling or making a compatible change (like adding a method or field) may change it and break reading old data. Declaring it explicitly gives you control over compatibility.',
      followUps: ['Which changes are compatible (adding a field) and which are not (changing a field type)?', 'What does the @Serial annotation do?'],
    },
    {
      q: 'What is the difference between Serializable and Externalizable?',
      a: 'Serializable is a marker interface: the JVM serializes fields automatically, and you can customise with private writeObject/readObject. Externalizable extends Serializable and declares writeExternal(ObjectOutput) and readExternal(ObjectInput); you must write and read every field yourself, and the class must have a public no-arg constructor, which is called during deserialization. Externalizable can be faster and more compact but is more work and easier to get wrong.',
      followUps: ['Is the constructor called when deserializing a Serializable class?', 'When would you choose Externalizable?'],
    },
    {
      q: 'Why do modern applications prefer JSON over Java serialization?',
      a: 'Java serialization is Java-only, tightly coupled to class internals and versions, verbose, and dangerous with untrusted input (deserialization gadget-chain attacks have caused many real vulnerabilities). JSON with Jackson is language-neutral, human-readable, works with any client (JavaScript, mobile), and maps to explicit DTOs. For high-performance internal communication teams use Protobuf, Avro or similar schema-based formats instead of Java serialization.',
      followUps: ['How does Spring Boot convert a @RestController return value to JSON?', 'What did Java 9 add to make deserialization safer?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What kind of interface is java.io.Serializable?',
      options: ['A marker interface with no methods', 'A functional interface with one abstract method', 'An interface with abstract writeObject() and readObject() methods', 'It is an abstract class, not an interface'], answer: 0,
      explanation: 'Serializable declares no methods. Implementing it only marks the class as allowed to be serialized.',
      whyWrong: ['', 'It has no abstract method at all.', 'writeObject/readObject are optional private hooks, not interface methods.', 'It is an interface.'],
    },
    {
      difficulty: 'BASIC', question: 'Which class converts an object into a byte stream?',
      options: ['FileWriter', 'BufferedOutputStream', 'ObjectOutputStream', 'DataInputStream'], answer: 2,
      explanation: 'ObjectOutputStream.writeObject(obj) serializes an object graph to the underlying OutputStream (a file, a socket or a ByteArrayOutputStream).',
      whyWrong: ['FileWriter writes characters, not objects.', 'BufferedOutputStream only buffers raw bytes.', '', 'DataInputStream reads primitives; it is an input stream.'],
    },
    {
      difficulty: 'BASIC', question: 'Which keyword marks an instance field that should NOT be serialized?',
      options: ['volatile', 'transient', 'final', 'synchronized'], answer: 1,
      explanation: 'transient fields are skipped during serialization and get default values (null, 0, false) after deserialization.',
      whyWrong: ['volatile is about thread visibility.', '', 'final fields are still serialized.', 'synchronized cannot be used on fields.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the result of writing a Customer?',
      code: `class Wallet { int balance; }          // not Serializable

class Customer implements Serializable {
    String name = "Ravi";
    Wallet wallet = null;
}

ObjectOutputStream out = new ObjectOutputStream(new ByteArrayOutputStream());
out.writeObject(new Customer());
System.out.println("OK");`,
      options: ['NotSerializableException: Wallet', 'Compilation error: Wallet must implement Serializable', 'NullPointerException', 'Prints OK'], answer: 3,
      explanation: 'The check happens on actual objects at runtime. wallet is null, so there is no Wallet object to write; null is simply recorded. It would fail only if wallet referred to a real Wallet.',
      whyWrong: ['No Wallet object exists to serialize.', 'The compiler does not check field types for Serializable.', 'A null field is written as a null marker.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which fields of Item are written into the serialization stream?',
      code: `class Item implements Serializable {
    int a = 1;
    transient int b = 2;
    static int c = 3;
    final int d = 4;
}`,
      options: ['a and d', 'a, b, c and d', 'a, c and d', 'only a'], answer: 0,
      explanation: 'transient (b) and static (c) fields are not serialized. final instance fields (d) are serialized normally. ObjectStreamClass.lookup(Item.class).getFields() lists exactly a and d.',
      whyWrong: ['', 'b is transient and c is static.', 'c is static, so it belongs to the class.', 'final instance fields are saved too.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Why should you declare serialVersionUID explicitly?',
      options: ['It makes serialization faster', 'Otherwise the JVM computes it from the class structure, and small changes can make old serialized data unreadable', 'It is required, or the class does not compile', 'It encrypts the serialized bytes'], answer: 1,
      explanation: 'The computed UID depends on class details and even on compiler-generated members, so it can change unexpectedly and cause InvalidClassException when old data is read.',
      whyWrong: ['Speed is not the purpose.', '', 'It compiles without it (javac -Xlint:serial only warns).', 'Serialization never encrypts anything.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about Externalizable is true?',
      options: ['It is a marker interface like Serializable', 'transient fields are still skipped automatically', 'The class needs a public no-arg constructor, and you write every field yourself in writeExternal/readExternal', 'It cannot be used with ObjectOutputStream'], answer: 2,
      explanation: 'Externalizable declares writeExternal and readExternal. On deserialization the public no-arg constructor is called, then readExternal fills the fields.',
      whyWrong: ['It declares two methods.', 'Nothing is automatic; transient has no effect because you choose what to write.', '', 'It is used with the same Object streams.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class User implements Serializable { String name = "A"; }

ByteArrayOutputStream bos = new ByteArrayOutputStream();
ObjectOutputStream out = new ObjectOutputStream(bos);
User u = new User();
out.writeObject(u);
u.name = "B";
out.writeObject(u);
out.flush();

ObjectInputStream in = new ObjectInputStream(
        new ByteArrayInputStream(bos.toByteArray()));
User r1 = (User) in.readObject();
User r2 = (User) in.readObject();
System.out.println(r1.name + " " + r2.name);`,
      options: ['A B', 'B B', 'Throws an exception', 'A A'], answer: 3,
      explanation: 'An ObjectOutputStream writes each object only once. The second writeObject(u) writes just a back-reference to the first copy, so both reads give the same object with name "A". Call out.reset() before the second write to send the new state.',
      whyWrong: ['The changed state is never written.', 'The first write happened before the change.', 'Writing the same object twice is legal.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do Spring Boot REST APIs use JSON (Jackson) instead of Java serialization for request and response bodies?',
      options: ['Java serialization cannot handle collections', 'JSON is language-neutral and readable, and Java deserialization of untrusted input is a security risk', 'Jackson is the only library Spring can load', 'Java serialization was removed in Java 17'], answer: 1,
      explanation: 'Clients may be JavaScript, mobile or other services, and accepting Java-serialized bytes from the internet has led to remote code execution vulnerabilities.',
      whyWrong: ['Collections serialize fine.', '', 'Spring supports Gson, JSON-B, XML and more.', 'Java serialization still exists (it is discouraged for untrusted data, not removed).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'With Spring Session on Redis using the default JDK serializer, what happens if you store a non-Serializable object in the HTTP session?',
      options: ['Saving the session fails with a serialization error', 'Spring silently converts it to JSON', 'The attribute is stored only in the local JVM', 'Redis stores the object reference'], answer: 0,
      explanation: 'JdkSerializationRedisSerializer uses Java serialization, so a non-Serializable attribute fails when the session is written (a SerializationException wrapping NotSerializableException). Fix: make it Serializable or configure a JSON serializer.',
      whyWrong: ['', 'No automatic JSON fallback exists.', 'The session lives in Redis, not only in memory.', 'Redis stores bytes; Java references are meaningless outside the JVM.'],
    },
  ],
  keyDefinitions: [
    { term: 'Serialization', meaning: 'Converting an object graph into a byte stream.' },
    { term: 'Serializable', meaning: 'Marker interface that allows a class to be serialized by the Object streams.' },
    { term: 'ObjectOutputStream', meaning: 'Stream whose writeObject() serializes objects to an underlying OutputStream.' },
    { term: 'transient', meaning: 'Field modifier: the field is skipped during serialization.' },
    { term: 'serialVersionUID', meaning: 'Version number of a Serializable class; must match when reading the bytes back.' },
    { term: 'NotSerializableException', meaning: 'Thrown when an object in the graph does not implement Serializable.' },
    { term: 'Externalizable', meaning: 'Sub-interface of Serializable where the class writes and reads its own state; needs a public no-arg constructor.' },
  ],
  importantNotes: [
    'static and transient fields are never written.',
    'The entire object graph is serialized; one non-Serializable object (non-null, non-transient) fails the whole write.',
    'A child of a Serializable parent is Serializable automatically.',
    'Always declare serialVersionUID (javac -Xlint:serial warns when it is missing).',
    'Serialized bytes are not encrypted or compressed.',
    'Never deserialize untrusted bytes; prefer JSON/Protobuf for APIs and messaging.',
  ],
  quickRevision: [
    'implements Serializable + ObjectOutputStream.writeObject(obj).',
    'Stream starts with AC ED (magic) 00 05 (version).',
    'transient → skipped; static → not part of the object.',
    'Object graph followed; NotSerializableException for a non-Serializable member.',
    'Declare serialVersionUID = 1L.',
    'Externalizable = manual control + public no-arg constructor.',
    'Spring: Jackson for REST; JDK serialization by default in Spring Session/Redis caches.',
  ],
}
