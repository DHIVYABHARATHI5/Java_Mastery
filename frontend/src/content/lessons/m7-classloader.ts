import type { Lesson } from '../types'

export const classLoader: Lesson = {
  slug: 'm7-classloader',
  javaVersion: 'Java 9+ (platform class loader, named loaders)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a school library with three librarians. When you ask for a book, the youngest librarian does not run to the shelves straight away. She first asks the senior librarian, and he first asks the head librarian. The head librarian keeps the most important books (the Java core classes). Only if the head librarian and the senior librarian both say "I don\'t have it" does the youngest one look on her own shelf (your project\'s classes). This way nobody can sneak in a fake copy of an important book. Java\'s class loaders work exactly like these librarians.',
  simplerExplanation:
    'Think of a family asking for permission. A child wants a toy, but first asks Dad, and Dad first asks Grandpa. If Grandpa already has it, the child gets Grandpa\'s toy. Only if nobody above has it does the child go and get their own. Second example: a company with head office, regional office and local office. The local office sends every request up first; the head office answers for anything official (java.lang.String), so a local office can never invent its own "official" String. And a book is only opened and read (initialized) when somebody really needs it, not just because it is sitting on the shelf.',
  definition:
    'A class loader is an object that finds the bytes of a class (from the JDK modules, a JAR, a folder or the network) and turns them into a Class object in the JVM. Every class goes through Loading → Linking (Verify, Prepare, Resolve) → Initialization. Java has three built-in loaders: Bootstrap (native, loads core java.base classes; shown as null), Platform (formerly Extension, loads some Java SE/JDK modules) and Application/System (loads your classpath/module path). They use the parent delegation model: a loader first asks its parent and only loads a class itself if the parent cannot.',
  why: [
    'Explains errors you will meet in real projects: ClassNotFoundException, NoClassDefFoundError, ClassCastException "X cannot be cast to X", and LinkageError.',
    'Parent delegation is a security feature: application code cannot replace core classes such as java.lang.String or java.lang.Object.',
    'Knowing exactly when a class is initialized (its static blocks run) explains surprising output order and lazy-initialization idioms like the holder-class Singleton.',
    'Tomcat, Spring Boot executable JARs, Spring DevTools restarts, plugin systems and OSGi all rely on custom class loaders.',
    'A favourite interview topic for experienced developers, together with JVM memory and GC.',
  ],
  realWorld: {
    title: 'Customs at an airport',
    text: 'A parcel (a class name) arrives at the local post office (application loader). The rule is: send it up to the regional office (platform loader), which sends it up to the national office (bootstrap loader). If the national office recognises it as an official government item, it handles it and nobody below can substitute their own version. Only unrecognised parcels come back down to the local office, which looks in its own warehouse (the classpath). After a parcel is accepted, it is inspected (verify), given a shelf with empty boxes (prepare), labelled with real addresses (resolve) and finally opened and used (initialization), but only when someone actually asks for its contents.',
  },
  internal: [
    'LOADING: the loader finds the binary data (e.g. com/shop/Order.class inside a JAR), parses it and creates a java.lang.Class object on the heap; the class metadata goes into Metaspace. A class is identified by its fully-qualified name PLUS its defining class loader, so the same name loaded by two loaders gives two different classes.',
    'LINKING – VERIFY: the bytecode verifier checks the class is well-formed and type-safe (no stack overflows of the operand stack, no jumping into the middle of an instruction, correct types for every instruction). A failure gives VerifyError.',
    'LINKING – PREPARE: memory for static fields is created and set to DEFAULT values (0, false, null). No user code runs. (static final compile-time constants such as static final int VERSION = 3 get their value directly from the constant pool.)',
    'LINKING – RESOLVE: symbolic references in the constant pool (names like "java/util/List.add") are replaced with direct references. HotSpot resolves lazily, the first time each reference is used.',
    'INITIALIZATION: the class\'s <clinit> method runs: static field initializers and static blocks, top to bottom. The superclass is initialized first. The JVM guarantees this happens exactly once and is thread-safe (other threads wait), which is why the holder-class Singleton idiom works.',
    'WHEN INITIALIZATION HAPPENS (first "active use"): new X(), calling a static method, reading/writing a static field that is not a compile-time constant, Class.forName("X") (initialize = true), reflection calls, initializing a subclass, or X being the main class. NOT triggered by: reading a static final compile-time constant (it is inlined by javac), creating an array X[], using X.class, or Class.forName("X", false, loader).',
    'BUILT-IN LOADERS (Java 9+): Bootstrap loader, written in native code inside the JVM, loads java.base and other core modules; getClassLoader() returns null for its classes. Platform loader (named "platform") loads modules such as java.sql; it replaced the Java 8 Extension loader and the jre/lib/ext folder was removed. Application loader (named "app", also ClassLoader.getSystemClassLoader()) loads classes from -classpath / -cp and the module path.',
    'PARENT DELEGATION: loadClass(name) does: (1) findLoadedClass, return it if already loaded; (2) otherwise ask the parent; (3) only if the parent throws ClassNotFoundException, call its own findClass(name). Benefits: core classes always come from the bootstrap loader (security), every class is loaded once by the highest possible loader (no duplicate String classes), and lower loaders can see classes of higher ones but not the other way round. Additionally, only the bootstrap loader may define classes in java.* packages; trying otherwise gives SecurityException: Prohibited package name.',
    'ERRORS: ClassNotFoundException is a checked exception thrown when code asks for a class BY NAME at runtime (Class.forName, loadClass) and no loader finds it. NoClassDefFoundError is an Error thrown when a class that existed at compile time cannot be found when the JVM tries to link against it (a missing JAR at runtime), or when an earlier static initializer failed: the first attempt throws ExceptionInInitializerError, later attempts throw NoClassDefFoundError.',
    'CUSTOM LOADERS: extend ClassLoader and override findClass (not loadClass, to keep delegation), then call defineClass(bytes). Tomcat gives each web app its own WebappClassLoader which, as the Servlet spec allows, looks in WEB-INF/classes and WEB-INF/lib BEFORE delegating for non-core classes (child-first), so apps can use different library versions. Spring Boot executable JARs use LaunchedURLClassLoader (from spring-boot-loader) to read the nested JARs in BOOT-INF/lib. Spring Boot DevTools uses a "restart" class loader for your changing classes and keeps libraries in a base loader, so a restart only throws away and recreates the small restart loader.',
  ],
  syntax: {
    code: `// Which loader loaded a class?
ClassLoader cl = MyClass.class.getClassLoader();   // app
ClassLoader p  = cl.getParent();                   // platform
String.class.getClassLoader();                     // null = bootstrap

// Load by name
Class<?> a = Class.forName("com.shop.Order");                    // load + initialize
Class<?> b = Class.forName("com.shop.Order", false, cl);         // load, NO init
Class<?> c = cl.loadClass("com.shop.Order");                     // load, NO init

// Minimal custom loader
class MyLoader extends ClassLoader {
    MyLoader(ClassLoader parent) { super(parent); }
    @Override
    protected Class<?> findClass(String name) throws ClassNotFoundException {
        byte[] bytes = readBytesFor(name);        // from disk, DB, network ...
        return defineClass(name, bytes, 0, bytes.length);
    }
}

// See loading as it happens
java -verbose:class -cp app.jar com.shop.Main
java -Xlog:class+load=info -cp app.jar com.shop.Main`,
    note: 'Override findClass, not loadClass, so the parent delegation model keeps working.',
  },
  example: {
    title: 'The loader hierarchy and exactly when a class is initialized',
    code: `public class LoaderDemo {
    static class Config {
        static final int VERSION = 3;            // compile-time constant
        static String env = load();
        static String load() {
            System.out.println("  [Config static init runs]");
            return "prod";
        }
    }

    public static void main(String[] args) throws Exception {
        ClassLoader app = LoaderDemo.class.getClassLoader();
        System.out.println("LoaderDemo  -> " + app.getName());
        System.out.println("parent      -> " + app.getParent().getName());
        System.out.println("grandparent -> " + app.getParent().getParent());
        System.out.println("String      -> " + String.class.getClassLoader());
        System.out.println("java.sql    -> "
                + java.sql.Date.class.getClassLoader().getName());

        System.out.println("1. Read constant VERSION = " + Config.VERSION);
        Config[] arr = new Config[5];
        System.out.println("2. Created Config[" + arr.length + "]");
        Class<?> c = Class.forName("LoaderDemo$Config", false, app);
        System.out.println("3. Loaded " + c.getSimpleName() + " without initializing");
        System.out.println("4. First active use: env = " + Config.env);
        System.out.println("5. Second use:       env = " + Config.env);

        try {
            Class.forName("com.example.Missing");
        } catch (ClassNotFoundException e) {
            System.out.println("ClassNotFoundException: " + e.getMessage());
        }
    }
}`,
    output: `LoaderDemo  -> app
parent      -> platform
grandparent -> null
String      -> null
java.sql    -> platform
1. Read constant VERSION = 3
2. Created Config[5]
3. Loaded Config without initializing
  [Config static init runs]
4. First active use: env = prod
5. Second use:       env = prod
ClassNotFoundException: com.example.Missing`,
    lineByLine: [
      { lines: '2-9', text: 'A nested class with a compile-time constant (VERSION), a normal static field (env) and a static method whose print tells us exactly when initialization happens.' },
      { lines: '3', text: 'static final int with a constant value: javac copies the value 3 into every place that uses it, so reading it never touches the Config class at runtime.' },
      { lines: '4', text: 'env is NOT a constant (its value comes from a method call). It is set to null during Prepare and to "prod" during Initialization.' },
      { lines: '12-13', text: 'Our own class was loaded from the classpath by the application loader, whose name (Java 9+) is "app".' },
      { lines: '14', text: 'Its parent is the platform loader, "platform".' },
      { lines: '15', text: 'The platform loader\'s parent is the bootstrap loader. It is not a Java object, so getParent() returns null.' },
      { lines: '16', text: 'String lives in java.base and is loaded by the bootstrap loader, so getClassLoader() returns null.' },
      { lines: '17-18', text: 'java.sql is one of the modules mapped to the platform loader, so java.sql.Date reports "platform".' },
      { lines: '20', text: 'Reading the constant does not initialize Config: no "[Config static init runs]" line appears.' },
      { lines: '21-22', text: 'Creating an array of Config is not an active use of Config either. (The JVM creates a separate array class, LoaderDemo$Config[].)' },
      { lines: '23-24', text: 'Class.forName with initialize = false loads (and may link) the class but does not run its static initializers. Note the binary name with $ for a nested class.' },
      { lines: '25', text: 'Reading a non-constant static field IS an active use. Config.env is evaluated before println prints, so the init line appears first, then "4. First active use: env = prod".' },
      { lines: '26', text: 'Initialization happens only once per class loader: the second read prints no init line.' },
      { lines: '28-32', text: 'Asking for a class by name that no loader can find throws the checked ClassNotFoundException; its message is the class name.' },
    ],
  },
  execution: [
    'java LoaderDemo: the bootstrap loader has already loaded the core classes (Object, String, System ...).',
    'The application loader is asked for LoaderDemo. It delegates to platform, which delegates to bootstrap; neither finds it, so app loads it from the classpath, links it and initializes it (it is the main class).',
    'Lines 13–18 print the hierarchy: app → platform → null (bootstrap), String → null, java.sql.Date → platform.',
    'Config.VERSION was inlined to 3 by javac, so line 20 prints without loading or initializing Config.',
    'new Config[5] creates an array object; Config is not initialized.',
    'Class.forName("LoaderDemo$Config", false, app) loads Config through the delegation chain (found by app) but skips <clinit>.',
    'Line 25 reads Config.env: first active use. The JVM runs <clinit>: env = load() prints "[Config static init runs]" and sets "prod". Then line 4 prints.',
    'Line 26: Config is already initialized, so it simply reads "prod".',
    'Class.forName("com.example.Missing"): app → platform → bootstrap, nobody finds it, ClassNotFoundException is thrown and caught.',
  ],
  animation: 'jvm-flow',
  diagram: {
    title: 'Parent delegation and the class lifecycle',
    ascii: `  REQUEST: loadClass("com.shop.Order")

 ┌──────────────────────────────┐
 │ BOOTSTRAP  (native, "null")  │  ③ looks in java.base ... → not found
 │ String, Object, List, Thread │─────────────────────────────┐
 └──────────────────────────────┘                             │
            ▲ ② ask parent                                    ▼
 ┌──────────────────────────────┐
 │ PLATFORM   ("platform")      │  ④ looks in java.sql ... → not found
 │ java.sql, java.xml.crypto    │─────────────────────────────┐
 └──────────────────────────────┘                             │
            ▲ ① ask parent                                    ▼
 ┌──────────────────────────────┐
 │ APPLICATION ("app")          │  ⑤ findClass(): searches -cp → FOUND
 │ your code, Spring, Hibernate │     defineClass → Class object
 └──────────────────────────────┘
            ▲ ask parent
 ┌──────────────────────────────┐
 │ CUSTOM (optional)            │  Tomcat WebappClassLoader, Spring Boot
 │                              │  LaunchedURLClassLoader, DevTools restart
 └──────────────────────────────┘

  REQUEST: loadClass("java.lang.String") → ① ② bootstrap finds it at ③ and
  returns it. A fake String on the classpath is never even looked at.

 CLASS LIFECYCLE
 ┌──────────┐   ┌──────────────────── LINKING ────────────────────┐   ┌────────────────┐
 │ LOADING  │──▶│ VERIFY ──▶ PREPARE ──▶ RESOLVE                   │──▶│ INITIALIZATION │
 │ find     │   │ bytecode   statics =   symbolic → direct refs    │   │ static inits & │
 │ bytes →  │   │ is safe    0/null/     (lazy in HotSpot)         │   │ static blocks, │
 │ Class    │   │            false                                 │   │ once, on first │
 └──────────┘   └──────────────────────────────────────────────────┘   │ ACTIVE use     │
                                                                       └────────────────┘`,
  },
  mistakes: [
    { mistake: 'Treating ClassNotFoundException and NoClassDefFoundError as the same thing.', fix: 'ClassNotFoundException (checked): you asked for a class by name (Class.forName, loadClass) and it was not found. NoClassDefFoundError (Error): the code was compiled against the class but at runtime it is missing (a JAR not packaged, a "provided" dependency) or its static initializer failed earlier.' },
    { mistake: 'Expecting Class.forName(name, false, loader) or reading a static final constant to run static blocks.', fix: 'Neither is an active use. Static blocks run on the first new, static method call, non-constant static field access, Class.forName(name) or subclass initialization.' },
    { mistake: 'Overriding loadClass() in a custom class loader and loading everything yourself.', fix: 'Override findClass() and let loadClass() keep the parent delegation. Breaking delegation can load a second copy of a framework class and cause "X cannot be cast to X" or LinkageError.' },
    { mistake: 'Throwing an exception from a static initializer and then wondering why later calls give NoClassDefFoundError.', fix: 'The first failure throws ExceptionInInitializerError and marks the class as unusable; every later use throws NoClassDefFoundError "Could not initialize class X". Look for the FIRST error in the log and fix the static initializer.' },
    { mistake: 'Putting your own java.lang.String (or any java.* class) on the classpath expecting it to be used.', fix: 'Delegation means bootstrap\'s String always wins, and defining a class in a java.* package from a non-bootstrap loader is rejected with SecurityException: Prohibited package name.' },
  ],
  realTimeUsage: [
    'Tomcat gives each deployed WAR its own WebappClassLoader (child-first for application classes), so two apps on one server can use different versions of the same library, and an app can be undeployed by dropping its loader.',
    'Spring Boot executable JARs contain nested JARs in BOOT-INF/lib, which the standard application loader cannot read. The JarLauncher main class creates a LaunchedURLClassLoader (spring-boot-loader) that can, then calls your @SpringBootApplication main class through it.',
    'Spring Boot DevTools uses two loaders: a base loader for third-party JARs and a restart loader for your project classes. On a code change it discards only the restart loader, which is why restarts are fast. A known side effect: a class loaded by both loaders gives "ClassCastException: X cannot be cast to X".',
    'Spring and Hibernate load classes by name at runtime (Class.forName, ClassUtils.forName with the thread context class loader) for component scanning, JDBC drivers, entity proxies and ServiceLoader-based plugins.',
    'Hot redeploys that leak class loaders (a ThreadLocal or a JDBC driver registered from the web app that is never deregistered) are the classic cause of "OutOfMemoryError: Metaspace" on app servers.',
  ],
  interview: [
    {
      q: 'Explain the parent delegation model. Why does Java use it?',
      a: 'When a class loader is asked to load a class, it first checks whether it already loaded it, then delegates to its parent (application → platform → bootstrap). Only if the parent cannot find the class does the loader search its own sources with findClass. Reasons: security (core classes like java.lang.String always come from the bootstrap loader and cannot be replaced by application code), consistency (a class is loaded once by the highest loader that can see it, so there are no duplicate core classes), and visibility (child loaders can see parent classes, not the other way round).',
      followUps: ['Which servers break delegation, and why?', 'What is the thread context class loader?'],
    },
    {
      q: 'Describe the class loading phases.',
      a: 'Loading: find the bytes and create the Class object (metadata in Metaspace). Linking: Verify checks that the bytecode is valid and type-safe; Prepare allocates static fields with default values; Resolve turns symbolic references into direct ones (lazily in HotSpot). Initialization: runs <clinit>, i.e. static field initializers and static blocks in source order, after the superclass is initialized. It happens once, is thread-safe, and only on the first active use of the class.',
      followUps: ['Does reading a static final int trigger initialization?', 'Why is the holder-class Singleton thread-safe without synchronization?'],
    },
    {
      q: 'What is the difference between ClassNotFoundException and NoClassDefFoundError?',
      a: 'ClassNotFoundException is a checked exception from code that loads a class by name at runtime (Class.forName, ClassLoader.loadClass) when no loader finds it; for example a JDBC driver class name with no driver JAR. NoClassDefFoundError is an Error raised when the JVM needs a class that was present at compile time but is missing at runtime, or when the class\'s static initialization already failed (first ExceptionInInitializerError, then NoClassDefFoundError "Could not initialize class").',
      followUps: ['How would you troubleshoot a NoClassDefFoundError in a Spring Boot fat JAR?', 'What does -verbose:class show?'],
    },
    {
      q: 'Where are custom class loaders used, and what can go wrong?',
      a: 'App servers (Tomcat WebappClassLoader per web app), Spring Boot fat JARs (LaunchedURLClassLoader for nested JARs), Spring DevTools (restart loader), plugin systems, OSGi, and bytecode-generating libraries that define proxy classes. Problems: the same class loaded by two loaders becomes two different types, giving ClassCastException "X cannot be cast to X" or LinkageError; and leaked loaders (still referenced by a thread, ThreadLocal or static registry) keep all their classes alive, causing Metaspace OutOfMemoryError after redeploys.',
      followUps: ['How do you write a custom class loader correctly?', 'How is a class identified at runtime?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which class loader loads java.lang.String?',
      options: ['Application class loader', 'Platform class loader', 'Bootstrap class loader', 'A custom class loader'], answer: 2,
      explanation: 'Core classes in java.base are loaded by the native bootstrap loader.',
      whyWrong: ['The application loader loads classpath classes such as yours.', 'The platform loader loads some other modules, such as java.sql.', '', 'Core classes always come from bootstrap because of delegation.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the correct order of the class lifecycle phases?',
      options: ['Loading → Linking → Initialization', 'Linking → Loading → Initialization', 'Initialization → Loading → Linking', 'Loading → Initialization → Linking'], answer: 0,
      explanation: 'A class is loaded, then linked (verify, prepare, resolve), then initialized.',
      whyWrong: ['', 'You cannot link bytes you have not loaded.', 'Initialization runs code of a class that must already be loaded and linked.', 'Static initializers run only after verification and preparation.'],
    },
    {
      difficulty: 'BASIC', question: 'What does this print?',
      code: `System.out.println(String.class.getClassLoader());`,
      options: ['app', 'platform', 'bootstrap', 'null'], answer: 3,
      explanation: 'Classes loaded by the bootstrap loader report null, because the bootstrap loader is native code, not a ClassLoader object.',
      whyWrong: ['That is the name of the application loader, which does not load String.', 'The platform loader does not load java.base.', 'There is no Java object named "bootstrap" to print.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The application class loader is asked to load com.shop.Order for the first time. What does it do FIRST (after checking its own cache)?',
      options: ['Searches the classpath', 'Delegates the request to its parent (platform) loader', 'Throws ClassNotFoundException', 'Asks every custom loader in the JVM'], answer: 1,
      explanation: 'Parent delegation: ask the parent first; search its own classpath only if the parents cannot find the class.',
      whyWrong: ['It searches its own sources only after the parents fail.', '', 'It only throws if nobody, including itself, finds the class.', 'Loaders only ask their parent chain, not other loaders.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this print?',
      code: `public class Q {
    static class X {
        static { System.out.print("X-init "); }
    }
    public static void main(String[] args) throws Exception {
        ClassLoader cl = Q.class.getClassLoader();
        Class.forName("Q$X", false, cl);
        System.out.print("A ");
        Class.forName("Q$X");
        System.out.println("B");
    }
}`,
      options: ['X-init A B', 'A B', 'A X-init B', 'X-init A X-init B'], answer: 2,
      explanation: 'forName(name, false, loader) loads without initializing. The one-argument forName initializes the class, so the static block runs between A and B, only once.',
      whyWrong: ['initialize = false skips the static block.', 'The one-argument forName does initialize the class.', '', 'A class is initialized only once.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In the PREPARE phase of linking, what happens to static int count = 5;?',
      options: ['count is set to 5', 'count is allocated and set to the default value 0', 'The static block runs', 'count is moved to the stack'], answer: 1,
      explanation: 'Prepare only allocates static storage and sets defaults. The value 5 is assigned during Initialization (<clinit>).',
      whyWrong: ['5 is assigned later, in Initialization (only compile-time static final constants are set early).', '', 'Static blocks run in Initialization.', 'Static fields never live on a thread stack.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does this print?',
      code: `public class Q {
    static class K {
        static final int MAX = 10;
        static { System.out.print("K-init "); }
    }
    static class X {
        static { System.out.print("X-init "); }
    }
    public static void main(String[] args) {
        System.out.print(K.MAX + " ");
        X[] xs = new X[3];
        System.out.print(xs.length + " ");
        new X();
        System.out.println("done");
    }
}`,
      options: ['K-init 10 3 X-init done', '10 3 X-init done', 'K-init 10 X-init 3 done', '10 X-init 3 done'], answer: 1,
      explanation: 'K.MAX is a compile-time constant inlined by javac, so K is never initialized. Creating an X[] array does not initialize X; new X() does.',
      whyWrong: ['Reading a compile-time constant does not initialize K.', '', 'Neither the constant nor the array creation is an active use.', 'Array creation does not initialize X.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A class\'s static initializer throws an exception. What do the first and second attempts to use the class throw?',
      code: `static class Bad { static int v = 1 / 0; }

try { System.out.println(Bad.v); } catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }
try { System.out.println(Bad.v); } catch (Throwable t) { System.out.println(t.getClass().getSimpleName()); }`,
      options: ['ArithmeticException, then ArithmeticException', 'ClassNotFoundException, then NoClassDefFoundError', 'NoClassDefFoundError, then ExceptionInInitializerError', 'ExceptionInInitializerError, then NoClassDefFoundError'], answer: 3,
      explanation: 'The ArithmeticException is wrapped in ExceptionInInitializerError the first time, and the class is marked as failed. Every later use throws NoClassDefFoundError: Could not initialize class.',
      whyWrong: ['The original exception is wrapped, and initialization is not retried.', 'The class was found; ClassNotFoundException is only for lookups by name.', 'The order is the other way round.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A developer puts their own java/lang/String.class on the classpath. What happens when the app uses String?',
      options: ['The bootstrap loader\'s String is used, because delegation reaches bootstrap first; defining java.* classes from other loaders is also prohibited', 'Their String replaces the JDK one', 'The JVM refuses to start', 'Both Strings are used randomly'], answer: 0,
      explanation: 'Parent delegation makes bootstrap answer first, and only the bootstrap loader may define classes in java.* packages (SecurityException: Prohibited package name).',
      whyWrong: ['', 'This is exactly what delegation prevents.', 'The JVM starts normally and simply ignores the fake class.', 'Class resolution is deterministic, never random.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'With Spring Boot DevTools enabled, a cached object fails with "ClassCastException: com.shop.Cart cannot be cast to com.shop.Cart". Why?',
      options: ['Cart has two different serialVersionUIDs', 'The JIT compiled Cart twice', 'Cart was loaded by two class loaders (base and restart), and a class is identified by name plus defining loader', 'Generics were erased'], answer: 2,
      explanation: 'An object created by the old restart loader (or the base loader) is a different type from Cart loaded by the new restart loader, even though the names match.',
      whyWrong: ['serialVersionUID affects serialization, not casts between loaded classes.', 'JIT compilation does not create new classes.', '', 'Type erasure produces unchecked warnings, not this message with the same class name.'],
    },
  ],
  keyDefinitions: [
    { term: 'Class loader', meaning: 'Object that finds class bytes and defines a Class object in the JVM.' },
    { term: 'Bootstrap loader', meaning: 'Native loader for core modules such as java.base; represented as null.' },
    { term: 'Platform loader', meaning: 'Java 9+ loader for some Java SE/JDK modules (e.g. java.sql); replaced the Extension loader.' },
    { term: 'Application (system) loader', meaning: 'Loads classes from the classpath and module path; named "app".' },
    { term: 'Parent delegation', meaning: 'A loader asks its parent first and loads a class itself only if the parent cannot.' },
    { term: 'Linking', meaning: 'Verify (bytecode safe), Prepare (static defaults), Resolve (symbolic → direct references).' },
    { term: 'Initialization', meaning: 'Running <clinit> (static initializers and blocks) once, on the first active use.' },
  ],
  importantNotes: [
    'Bootstrap → Platform → Application → (custom). getClassLoader() returns null for bootstrap classes.',
    'Delegation protects core classes and avoids duplicates; override findClass, not loadClass.',
    'Initialization is lazy: compile-time constants, X[] arrays, X.class and forName(name, false, cl) do not trigger it.',
    'A class = name + defining loader. Same name, two loaders → two types.',
    'ClassNotFoundException = lookup by name failed. NoClassDefFoundError = needed at runtime but missing, or init failed earlier.',
  ],
  quickRevision: [
    'Loading → Linking (Verify, Prepare, Resolve) → Initialization.',
    'Prepare = default values; Initialization = your values and static blocks.',
    'Ask parent first; load yourself only if the parent fails.',
    'Tomcat: per-app loader. Spring Boot fat JAR: LaunchedURLClassLoader. DevTools: restart loader.',
    'Metaspace OOM after redeploys = class loader leak.',
  ],
}
