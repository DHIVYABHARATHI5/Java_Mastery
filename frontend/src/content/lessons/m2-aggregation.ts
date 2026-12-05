import type { Lesson } from '../types'

export const aggregation: Lesson = {
  slug: 'm2-aggregation',
  readMinutes: 18,
  kidExplanation:
    'Think of a cricket team. The team "has" players: Ravi, Meena and others. But the players are real people who existed before the team was formed. If the team breaks up at the end of the season, the players do not disappear. They go home, or join another team. Some players even play for two teams at once (school team and club team). A team that "has" players who can live without it is aggregation.',
  simplerExplanation:
    'Aggregation is a "has-a, but can leave" relationship. Your school bag has books, but if the bag tears, the books are still fine and you put them in a new bag. Another example: a WhatsApp group has members. Delete the group and every member still exists with their own phone. The whole (bag, group) just collects parts (books, members) that were made somewhere else.',
  definition:
    'Aggregation is a weak HAS-A relationship: a whole object holds references to part objects, but the parts are created outside the whole, can be shared with other wholes, and keep existing when the whole is gone. It is a special form of association with a whole–part meaning but no ownership of lifecycle. In UML it is drawn with a hollow diamond on the whole\'s side.',
  why: [
    'Models real situations where things are grouped but not owned: Department–Teacher, Team–Player, Playlist–Song, Library–Book.',
    'Lets one part be shared by many wholes without copying (one Teacher in two Departments, one Song in many Playlists).',
    'Keeps lifecycles independent: deleting a Playlist must never delete the Songs.',
    'Encourages loose coupling: the whole receives parts from outside (constructor, setter, add method), which also makes testing easy.',
  ],
  realWorld: {
    title: 'Music app: Playlist and Songs',
    text: 'On a music app, the song "Vande Mataram" lives in the app\'s song library. You add it to your "Morning" playlist and also to your "Patriotic" playlist. Both playlists point at the same song; neither playlist created it. When you delete the "Morning" playlist, the song is still in the library and still in "Patriotic". Playlist HAS songs, but weakly: that is aggregation.',
  },
  internal: [
    'In Java, aggregation looks exactly like association in code: the whole has a field (or collection) holding references to part objects. The difference is the meaning and the lifecycle rule, not a special keyword.',
    'Typical signal: the part is passed IN from outside through a constructor, setter or add method. The whole does not call new for its parts.',
    'Because only references are stored, two wholes can point at the same part object. A change made to the part (e.g. teacher.setName()) is visible through every whole that references it.',
    'When the whole becomes unreachable, the garbage collector can remove it. The parts are removed only if NOTHING else still references them. In aggregation, other references usually exist (local variables, other wholes, a repository), so the parts live on.',
    'If the whole stores the caller\'s collection directly (this.teachers = list), the caller can still change it later. For aggregation that is sometimes fine, but if the whole should control its own list, copy it: this.teachers = new ArrayList<>(list).',
    'In JPA, aggregation is usually a @ManyToOne / @OneToMany or @ManyToMany WITHOUT cascade REMOVE and WITHOUT orphanRemoval, because deleting the whole must not delete the parts.',
  ],
  syntax: {
    code: `class Teacher { /* exists on its own */ }

class Department {
    private final List<Teacher> teachers = new ArrayList<>();

    // part comes from OUTSIDE: weak HAS-A
    void addTeacher(Teacher teacher) {
        teachers.add(teacher);
    }
}

Teacher t = new Teacher("Ravi");   // created independently
Department cs = new Department("CS");
cs.addTeacher(t);                  // linked, not owned`,
    note: 'Aggregation clue: the whole receives an already-existing part and never creates it.',
  },
  example: {
    title: 'Department and Teacher: parts that outlive and are shared by the whole',
    code: `import java.util.ArrayList;
import java.util.List;

class Teacher {
    private final String name;
    Teacher(String name) { this.name = name; }
    String getName() { return name; }
}

class Department {
    private final String title;
    private final List<Teacher> teachers = new ArrayList<>();

    Department(String title) { this.title = title; }

    void addTeacher(Teacher teacher) { teachers.add(teacher); }

    void show() {
        List<String> names = new ArrayList<>();
        for (Teacher t : teachers) names.add(t.getName());
        System.out.println(title + " -> " + names);
    }
}

public class AggregationDemo {
    public static void main(String[] args) {
        Teacher ravi = new Teacher("Ravi");
        Teacher meena = new Teacher("Meena");

        Department cs = new Department("CS");
        Department maths = new Department("Maths");
        cs.addTeacher(ravi);
        cs.addTeacher(meena);
        maths.addTeacher(meena);

        cs.show();
        maths.show();

        cs = null;
        System.out.println("CS closed. " + ravi.getName() + " still exists.");
        maths.show();
    }
}`,
    output: `CS -> [Ravi, Meena]
Maths -> [Meena]
CS closed. Ravi still exists.
Maths -> [Meena]`,
    lineByLine: [
      { lines: '4-8', text: 'Teacher is a complete class on its own. It knows nothing about Department.' },
      { lines: '10-12', text: 'Department (the whole) has a title and a list of Teacher references (the parts).' },
      { lines: '14', text: 'The constructor does NOT create any teachers. A department can start empty.' },
      { lines: '16', text: 'addTeacher receives a Teacher that was created somewhere else. This is the key sign of aggregation.' },
      { lines: '18-22', text: 'show() collects the teachers\' names into a list and prints them with the department title.' },
      { lines: '27-28', text: 'Teachers are created first, independently, in main().' },
      { lines: '30-31', text: 'Two departments are created.' },
      { lines: '32-34', text: 'Ravi and Meena join CS. Meena ALSO joins Maths: the same Teacher object is shared by two wholes.' },
      { lines: '36-37', text: 'Prints both departments.' },
      { lines: '39', text: 'The CS department object is no longer referenced, so it becomes eligible for garbage collection.' },
      { lines: '40', text: 'Ravi is still reachable through the variable ravi, so he is alive and usable.' },
      { lines: '41', text: 'Maths still has Meena. Closing CS did not affect the shared part.' },
    ],
  },
  execution: [
    'main() creates two Teacher objects on the heap: ravi and meena.',
    'Two Department objects are created, each with an empty list.',
    'cs.addTeacher(ravi) and cs.addTeacher(meena) store the two references in CS\'s list. maths.addTeacher(meena) stores the same meena reference in Maths\'s list.',
    'cs.show() prints "CS -> [Ravi, Meena]"; maths.show() prints "Maths -> [Meena]".',
    'cs = null removes the only reference to the CS Department. Its list goes with it, but the Teacher objects are still referenced by ravi, meena and Maths\'s list.',
    'Prints "CS closed. Ravi still exists." because ravi still points to a live Teacher.',
    'maths.show() prints "Maths -> [Meena]" again: the shared Teacher was unaffected.',
  ],
  diagram: {
    title: 'Aggregation: hollow diamond, shared and independent parts',
    ascii: `UML:   Department ◇────────── Teacher
         (whole)    0..*    0..*  (part)
         hollow diamond = weak HAS-A

  BEFORE (cs in use)             AFTER  cs = null
 ┌───────────┐                 ┌───────────┐
 │ Dept "CS" │──┐              │ Dept "CS" │  ✗ unreachable → GC
 └───────────┘  │              └───────────┘
       │        │
       ▼        ▼
  ┌────────┐ ┌─────────┐        ┌────────┐ ┌─────────┐
  │  Ravi  │ │  Meena  │        │  Ravi  │ │  Meena  │  still alive
  └────────┘ └─────────┘        └────────┘ └─────────┘
                 ▲                  ▲          ▲   ▲
 ┌──────────────┐│                ravi     meena   │
 │ Dept "Maths" │┘               ┌──────────────┐  │
 └──────────────┘                │ Dept "Maths" │──┘
                                 └──────────────┘
 Whole removed → parts survive (still referenced elsewhere).`,
  },
  mistakes: [
    { mistake: 'Creating the parts inside the whole (this.teacher = new Teacher(...)) and still calling it aggregation.', fix: 'If the whole creates and owns the part, it is composition. Aggregation receives parts from outside.' },
    { mistake: 'Using cascade = CascadeType.REMOVE or orphanRemoval = true on an aggregation in JPA.', fix: 'Deleting a Department would then delete its Teachers/Employees. Leave cascade REMOVE and orphanRemoval off for aggregation.' },
    { mistake: 'Assuming each whole has its own copy of the part.', fix: 'Only the reference is shared. Changing the part through one whole changes it for all wholes. Use immutable parts or copies if that is not wanted.' },
    { mistake: 'Storing a caller\'s mutable list directly and being surprised when it changes later.', fix: 'Copy it in the constructor (new ArrayList<>(list)) or expose only unmodifiable views.' },
    { mistake: 'Thinking aggregation needs a special Java keyword.', fix: 'There is none. Aggregation is a design meaning expressed through ordinary fields plus a lifecycle rule.' },
  ],
  realTimeUsage: [
    'JPA: Employee has @ManyToOne Department department; Department has @OneToMany(mappedBy = "department") List<Employee> employees with no cascade REMOVE: closing a department reassigns employees instead of deleting them.',
    'JPA @ManyToMany between Playlist and Song, or Student and Course: removing a playlist deletes only rows in the join table, never the songs.',
    'Spring beans: a @Service receives a @Repository through constructor injection. The repository is a singleton created by the Spring container and shared by many services; it outlives any single service. That is aggregation (weak HAS-A).',
    'Shared infrastructure objects such as a DataSource, RestTemplate/RestClient or ObjectMapper are created once and injected into many classes, which hold references but do not own them.',
    'Caches and registries (e.g. a Map<String, User> session registry) hold references to objects that are created and managed elsewhere.',
  ],
  interview: [
    {
      q: 'What is aggregation? Give a real example.',
      a: 'Aggregation is a weak HAS-A relationship where the whole holds references to parts, but the parts are created independently, can be shared, and survive when the whole is destroyed. Example: a Department has Teachers; if the department is closed, the teachers still exist and can join another department.',
      followUps: ['How do you show aggregation in code?', 'How is it drawn in UML?'],
    },
    {
      q: 'Aggregation vs composition: what is the difference?',
      a: 'Both are HAS-A. In aggregation the part has an independent lifecycle, is usually passed in from outside, and can be shared (Department–Teacher, hollow diamond). In composition the whole creates and owns the part, the part is not shared, and it dies with the whole (House–Room, filled diamond). Quick test: "If I delete the whole, should the part be deleted too?" Yes → composition, No → aggregation.',
      followUps: ['Is Car–Engine aggregation or composition?', 'How would you map each in JPA?'],
    },
    {
      q: 'How do you implement aggregation in JPA?',
      a: 'Use @ManyToOne on the part side and optionally @OneToMany(mappedBy = ...) on the whole side, or @ManyToMany with a join table, but do not use cascade REMOVE or orphanRemoval. Deleting the whole should not delete the parts; you either reassign them or set their foreign key to null first (or the database will reject the delete because of the foreign key constraint).',
      followUps: ['What does orphanRemoval do?', 'What happens if you delete a Department that still has Employees?'],
    },
    {
      q: 'Is a Spring service that receives a repository through its constructor using aggregation or composition?',
      a: 'Aggregation. The service HAS-A repository, but the repository is created and managed by the Spring container, is a shared singleton used by other beans, and does not die when the service object is discarded. The service only holds a reference.',
      followUps: ['Why does Spring prefer constructor injection?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Aggregation is best described as:',
      options: ['An IS-A relationship', 'A weak HAS-A relationship where parts can exist without the whole', 'A strong HAS-A relationship where parts die with the whole', 'A relationship between two packages'], answer: 1,
      explanation: 'Aggregation is a whole–part relationship with independent lifecycles.',
      whyWrong: ['IS-A is inheritance.', '', 'That is composition.', 'Aggregation is about objects, not packages.'],
    },
    {
      difficulty: 'BASIC', question: 'Which pair is the best example of aggregation?',
      options: ['House – Room', 'Dog – Animal', 'Human – Heart', 'Department – Teacher'], answer: 3,
      explanation: 'A teacher exists before and after a department and can belong to more than one.',
      whyWrong: ['A room does not exist without its house (composition).', 'Dog IS-A Animal (inheritance).', 'A heart belongs to one body and shares its lifecycle (composition).', ''],
    },
    {
      difficulty: 'BASIC', question: 'How is aggregation drawn in a UML class diagram?',
      options: ['A line with a hollow (empty) diamond at the whole\'s end', 'A line with a filled (black) diamond at the whole\'s end', 'A line with a hollow triangle at the parent\'s end', 'A dashed line with an open arrow'], answer: 0,
      explanation: 'Hollow diamond = aggregation; filled diamond = composition.',
      whyWrong: ['', 'Filled diamond is composition.', 'Hollow triangle is inheritance (generalisation).', 'Dashed arrow is dependency.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `class Player { String name; Player(String n) { name = n; } }
class Team { List<Player> players = new ArrayList<>(); }

Player p = new Player("Kohli");
Team a = new Team();
Team b = new Team();
a.players.add(p);
b.players.add(p);
p.name = "Virat";
a = null;
System.out.println(b.players.get(0).name);`,
      options: ['Kohli', 'null', 'Virat', 'NullPointerException'], answer: 2,
      explanation: 'Both teams share the SAME Player object. Renaming it is visible through team b, and setting a to null does not affect b or the player.',
      whyWrong: ['The list holds a reference, not a copy, so the change is visible.', 'The player is still referenced by p and by b\'s list.', '', 'b is not null; only a was set to null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which constructor shows aggregation (not composition)?',
      options: ['Library(List<Book> books) { this.books = books; }', 'Library() { this.books = List.of(new Book("A"), new Book("B")); }', 'Library() { this.shelf = new Shelf(); }', 'Library extends Building'], answer: 0,
      explanation: 'Books are created outside and passed in, so they can live on without the Library.',
      whyWrong: ['', 'The library creates its own books: composition-style.', 'The library creates its own shelf: composition.', 'extends is IS-A, not HAS-A.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In the lesson example, after "cs = null;", what happens to the Teacher object Meena?',
      options: ['It is deleted immediately', 'It becomes null', 'It is removed from the Maths department too', 'It stays alive because meena and the Maths list still reference it'], answer: 3,
      explanation: 'Only the CS Department lost its reference. Meena is still reachable, so the GC cannot collect it.',
      whyWrong: ['Java never deletes reachable objects, and setting cs to null does not delete anything immediately.', 'Objects cannot "become null"; only variables can hold null.', 'Maths has its own list with its own reference.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `class Teacher { String name; Teacher(String n) { name = n; } }
class Department {
    private final List<Teacher> teachers;
    Department(List<Teacher> teachers) { this.teachers = teachers; }
    int count() { return teachers.size(); }
}

List<Teacher> list = new ArrayList<>();
list.add(new Teacher("Ravi"));
Department d = new Department(list);
list.add(new Teacher("Meena"));
System.out.println(d.count());`,
      options: ['1', '0', '2', 'Compilation error'], answer: 2,
      explanation: 'The department stored the caller\'s list reference, not a copy. Adding to list later also changes the department\'s list. Copy it (new ArrayList<>(teachers)) if the whole should control its own collection.',
      whyWrong: ['final makes the reference fixed, not the list contents.', 'The list already had Ravi when it was passed.', '', 'The code is valid.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A @Service class receives a @Repository bean through its constructor. Which relationship is this?',
      options: ['Inheritance', 'Composition, because the service creates the repository', 'Aggregation, because the repository is created by Spring, shared and outlives the service', 'No relationship'], answer: 2,
      explanation: 'The service only holds a reference to a container-managed singleton. It does not create or own it.',
      whyWrong: ['The service does not extend the repository.', 'The service does not call new; Spring creates the bean.', '', 'There is a HAS-A field, so there is a relationship.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the key difference between aggregation and composition?',
      options: ['Aggregation uses interfaces, composition uses classes', 'In composition the part\'s lifecycle depends on the whole; in aggregation it does not', 'Composition is only possible with inner classes', 'Aggregation is faster at runtime'], answer: 1,
      explanation: 'Ownership and lifecycle: composed parts are created/owned by the whole and die with it; aggregated parts are independent and shareable.',
      whyWrong: ['Both can use classes or interfaces.', '', 'Inner classes are one option but not required.', 'Performance is not the difference.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Department has @OneToMany(mappedBy = "department") List<Employee> employees. Which setting would be WRONG for this aggregation?',
      options: ['fetch = FetchType.LAZY', 'mappedBy = "department"', 'Using a List', 'cascade = CascadeType.REMOVE with orphanRemoval = true'], answer: 3,
      explanation: 'Cascade REMOVE/orphanRemoval would delete employees when the department is deleted, turning aggregation into composition.',
      whyWrong: ['LAZY is the default and a fine choice.', 'mappedBy correctly marks the inverse side.', 'A List (or Set) is fine for a collection.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Aggregation', meaning: 'Weak HAS-A: the whole references parts that are created independently and survive without it.' },
    { term: 'Whole / part', meaning: 'The container object (Department) and the contained object (Teacher).' },
    { term: 'Shared part', meaning: 'One part object referenced by more than one whole at the same time.' },
    { term: 'Hollow diamond (◇)', meaning: 'UML symbol for aggregation, placed at the whole\'s end of the line.' },
    { term: 'Independent lifecycle', meaning: 'The part is created and destroyed regardless of the whole.' },
  ],
  importantNotes: [
    'Aggregation is a special kind of association with whole–part meaning.',
    'Parts are passed in from outside; the whole does not create them.',
    'Parts can be shared; changes through one whole are visible to all.',
    'Deleting the whole must not delete the parts: no cascade REMOVE / orphanRemoval in JPA.',
    'Java has no keyword for it; it is a design decision.',
  ],
  quickRevision: [
    'Aggregation = weak HAS-A = hollow diamond ◇.',
    'Examples: Department–Teacher, Team–Player, Playlist–Song, Library–Book.',
    'Test: delete the whole → part survives? Yes → aggregation.',
    'Spring constructor-injected singletons are aggregation.',
  ],
}
