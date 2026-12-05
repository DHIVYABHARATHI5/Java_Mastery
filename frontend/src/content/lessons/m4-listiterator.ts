import type { Lesson } from '../types'

export const listIterator: Lesson = {
  slug: 'm4-listiterator',
  javaVersion: 'Java 1.2+',
  readMinutes: 18,
  kidExplanation:
    'Remember the attendance finger from the Iterator lesson? That finger could only move forward. Now imagine a magic finger that can move forward AND backward, can tell you "I am between child number 2 and child number 3", can change a name on the list, and can even squeeze a new child into the line right where it is pointing. That magic finger is a ListIterator. It works only on lists, because only lists have positions like 1st, 2nd, 3rd.',
  simplerExplanation:
    'Think of the cursor in a text editor: the blinking line that sits BETWEEN letters. You can press the right arrow (next) or the left arrow (previous). You can type a new letter where the cursor is (add), replace the letter you just moved over (set), or delete it (remove). Another example: a TV channel list with both Up and Down buttons, plus a button to rename the channel you just landed on. A plain Iterator only has the Up button. ListIterator has both buttons and the editing keys.',
  definition:
    'java.util.ListIterator<E> extends Iterator<E> and is available only for List implementations, through list.listIterator() or list.listIterator(index). It allows traversal in both directions (hasNext/next and hasPrevious/previous), reports positions (nextIndex/previousIndex), and can modify the list during iteration with remove(), set(e) and add(e). Its cursor always lies between two elements, never on one.',
  why: [
    'You need to walk a list backwards, or forward and back again, without index arithmetic.',
    'You need to replace elements in place while iterating (set), for example trimming or masking every string in a list.',
    'You need to insert new elements while iterating (add). A plain Iterator cannot add, and adding inside a for-each throws ConcurrentModificationException.',
    'Interviewers love the comparison table Iterator vs ListIterator vs Enumeration.',
  ],
  realWorld: {
    title: 'Editing a playlist on your phone',
    text: 'You scroll down through your playlist, rename a song (set), insert a new song right after the one you are on (add), delete a song you dislike (remove), then scroll back up to check your changes (previous). The phone always knows your position number in the list. That is exactly what a ListIterator gives you over a List.',
  },
  internal: [
    'A ListIterator\'s cursor is a position BETWEEN elements. For a list of n elements there are n + 1 cursor positions: 0 (before the first) to n (after the last).',
    'next() returns the element right after the cursor and moves the cursor forward. previous() returns the element right before the cursor and moves it backward. So calling next() then previous() returns the SAME element twice.',
    'nextIndex() returns the index of the element that next() would return (equals the cursor; equals size() at the end). previousIndex() returns cursor - 1 (equals -1 at the start).',
    'list.listIterator(index) starts with the cursor at index, so the first next() returns element index and the first previous() returns element index - 1. listIterator(list.size()) is the usual way to start at the end for backward traversal.',
    'The iterator remembers lastRet, the element most recently returned by next() or previous(). set(e) replaces that element; remove() deletes it. Both throw IllegalStateException if neither next() nor previous() has been called, or if add() or remove() was called after the last next()/previous().',
    'add(e) inserts the new element immediately before the cursor (at index nextIndex()) and moves the cursor past it. A following next() is unaffected (it returns the element that would have come next anyway), while a following previous() would return the new element.',
    'For ArrayList the ListIterator (inner class ListItr) extends the plain Itr: add and remove shift array elements (O(n)), set is O(1). For LinkedList, add and remove just relink nodes (O(1)), which is where LinkedList shines.',
    'Like Iterator, ListIterator is fail-fast: changes made to the list directly (not through this iterator) cause ConcurrentModificationException on the next operation. Changes made through the iterator update expectedModCount and are safe.',
  ],
  syntax: {
    code: `ListIterator<String> it = list.listIterator();       // cursor at 0
ListIterator<String> end = list.listIterator(list.size()); // cursor at end

// forward
while (it.hasNext()) {
    int i = it.nextIndex();
    String s = it.next();
    it.set(s.trim());      // replace the element just returned
    it.add("new");         // insert before the cursor
    it.remove();           // NOT allowed right after add() → IllegalStateException
}

// backward
while (end.hasPrevious()) {
    String s = end.previous();
}`,
    note: 'Only List has listIterator(). Sets, Queues and Maps do not.',
  },
  example: {
    title: 'Editing a playlist forward, then reading it backward',
    code: `import java.util.ArrayList;
import java.util.List;
import java.util.ListIterator;

public class ListIteratorDemo {
    public static void main(String[] args) {
        List<String> songs = new ArrayList<>(List.of("Intro", "Rock", "Jazz", "Outro"));

        ListIterator<String> it = songs.listIterator();
        while (it.hasNext()) {
            int idx = it.nextIndex();
            String s = it.next();
            System.out.println(idx + ": " + s);
            if (s.equals("Rock")) {
                it.set("ROCK");
            }
            if (s.equals("Jazz")) {
                it.add("Blues");
            }
        }
        System.out.println("After edits: " + songs);

        System.out.print("Backwards: ");
        while (it.hasPrevious()) {
            System.out.print(it.previous() + " ");
        }
        System.out.println();

        ListIterator<String> mid = songs.listIterator(2);
        System.out.println("nextIndex=" + mid.nextIndex() + ", previousIndex=" + mid.previousIndex());
        System.out.println("previous(): " + mid.previous());
        mid.remove();
        System.out.println("Final: " + songs);
    }
}`,
    output: `0: Intro
1: Rock
2: Jazz
4: Outro
After edits: [Intro, ROCK, Jazz, Blues, Outro]
Backwards: Outro Blues Jazz ROCK Intro 
nextIndex=2, previousIndex=1
previous(): ROCK
Final: [Intro, Jazz, Blues, Outro]`,
    lineByLine: [
      { lines: '7', text: 'A modifiable ArrayList copy of an immutable List.of(...).' },
      { lines: '9', text: 'listIterator() with no argument puts the cursor before the first element (position 0).' },
      { lines: '10-12', text: 'nextIndex() tells us the index of the element next() will return; next() returns it and moves the cursor forward.' },
      { lines: '13', text: 'Prints the index and the song. Note there is no "3:" line in the output; see line 18.' },
      { lines: '14-16', text: 'set("ROCK") replaces the element most recently returned by next() ("Rock") in the underlying list.' },
      { lines: '17-19', text: 'add("Blues") inserts before the cursor, i.e. right after "Jazz" at index 3. The cursor jumps past it, so the loop never visits "Blues" and the next index printed is 4.' },
      { lines: '21', text: 'The list now shows both edits: ROCK replaced Rock, and Blues was inserted after Jazz.' },
      { lines: '24-26', text: 'The same iterator is now at the end, so hasPrevious()/previous() walk backward through all five songs. print adds a space after each, including the last one.' },
      { lines: '27', text: 'Ends the "Backwards" line.' },
      { lines: '29', text: 'listIterator(2) creates a new iterator whose cursor sits between index 1 and index 2.' },
      { lines: '30', text: 'nextIndex() = 2 (cursor position) and previousIndex() = 1 (cursor - 1).' },
      { lines: '31', text: 'previous() returns the element before the cursor, index 1: "ROCK".' },
      { lines: '32', text: 'remove() deletes the element last returned (ROCK). This is allowed because previous() was just called.' },
      { lines: '33', text: 'Final list after the removal.' },
    ],
  },
  execution: [
    'songs = [Intro, Rock, Jazz, Outro]; cursor = 0.',
    'nextIndex 0, next() → Intro (cursor 1). Prints "0: Intro".',
    'nextIndex 1, next() → Rock (cursor 2). Prints "1: Rock". set("ROCK") replaces index 1.',
    'nextIndex 2, next() → Jazz (cursor 3). Prints "2: Jazz". add("Blues") inserts at index 3 and moves the cursor to 4. List: [Intro, ROCK, Jazz, Blues, Outro].',
    'nextIndex 4, next() → Outro (cursor 5). Prints "4: Outro". hasNext() is now false.',
    '"After edits" prints the updated list.',
    'Backward loop from cursor 5: previous() returns Outro, Blues, Jazz, ROCK, Intro, each followed by a space. Cursor ends at 0.',
    'mid = listIterator(2): nextIndex 2, previousIndex 1. previous() returns ROCK (cursor 1). remove() deletes ROCK. Final: [Intro, Jazz, Blues, Outro].',
  ],
  diagram: {
    title: 'The cursor sits between elements; comparison table',
    ascii: `  list:        Intro    ROCK    Jazz    Blues    Outro
  index:         0        1       2       3        4
  cursor:    ^0      ^1       ^2      ^3       ^4       ^5
                              │
     listIterator(2) ─────────┘   previous() ◀── ROCK   Jazz ──▶ next()
                                  previousIndex()=1     nextIndex()=2

  ┌──────────────────────┬───────────────┬─────────────────────┬──────────────────────┐
  │ Feature              │ Enumeration   │ Iterator            │ ListIterator         │
  ├──────────────────────┼───────────────┼─────────────────────┼──────────────────────┤
  │ Since                │ Java 1.0      │ Java 1.2            │ Java 1.2             │
  │ Works on             │ Vector,       │ every Collection    │ List only            │
  │                      │ Hashtable...  │                     │                      │
  │ Direction            │ forward       │ forward             │ forward + backward   │
  │ Methods              │ hasMoreElem., │ hasNext, next,      │ + hasPrevious,       │
  │                      │ nextElement   │ remove              │ previous, nextIndex, │
  │                      │               │                     │ previousIndex,set,add│
  │ Remove               │ no            │ yes                 │ yes                  │
  │ Replace / Add        │ no            │ no                  │ yes / yes            │
  │ Fail-fast            │ no (Vector)   │ yes (most colls.)   │ yes                  │
  └──────────────────────┴───────────────┴─────────────────────┴──────────────────────┘`,
  },
  mistakes: [
    {
      mistake: 'Calling set() or remove() right after add().',
      fix: 'After add(), you must call next() or previous() again before set() or remove(); otherwise IllegalStateException.',
    },
    {
      mistake: 'Expecting next() to return the element you just added with add().',
      fix: 'add() inserts BEFORE the cursor, so next() returns the element that was already coming. previous() would return the newly added one.',
    },
    {
      mistake: 'Starting backward traversal with list.listIterator() and calling previous().',
      fix: 'The cursor starts at 0, so hasPrevious() is false and previous() throws NoSuchElementException. Use list.listIterator(list.size()).',
    },
    {
      mistake: 'Modifying the list directly (list.add / list.remove) while a ListIterator is in use.',
      fix: 'Make all changes through the iterator (it.add, it.remove, it.set). Direct changes cause ConcurrentModificationException.',
    },
    {
      mistake: 'Calling set() or add() on a ListIterator of List.of(...) or Collections.unmodifiableList(...).',
      fix: 'Those lists are unmodifiable; set/add/remove throw UnsupportedOperationException. Arrays.asList supports set() but not add() or remove().',
    },
  ],
  realTimeUsage: [
    'Data-cleaning steps in Spring Boot services (trimming strings, masking card numbers or emails in a List<String> before logging) can use ListIterator.set to update in place. Many teams write the same thing as list.replaceAll(s -> mask(s)), which uses the same idea internally in the default List implementation.',
    'The JDK uses ListIterator internally: the default List.sort copies the elements to an array, sorts it, then writes them back with a ListIterator and set(); Collections.reverse uses two ListIterators for non-random-access lists.',
    'Processing a LinkedList-based buffer where items are inserted or removed in the middle while scanning (for example merging adjacent time slots or log entries) is efficient with ListIterator.add/remove, because LinkedList relinks nodes in O(1).',
    'Legacy enterprise code that walks Vector or Hashtable with Enumeration is migrated to Iterator or ListIterator; Enumeration.asIterator() (Java 9) helps bridge old APIs.',
  ],
  interview: [
    {
      q: 'What are the differences between Iterator and ListIterator?',
      a: 'Iterator works on any Collection, moves only forward and supports hasNext, next and remove. ListIterator extends Iterator, works only on Lists, moves in both directions (hasPrevious, previous), reports positions (nextIndex, previousIndex), and can modify the list with set and add as well as remove. You can also start a ListIterator at any index with listIterator(index).',
      followUps: ['Can you get a ListIterator from a Set? Why not?', 'Where is the cursor after listIterator(3)?'],
    },
    {
      q: 'What are the differences between Enumeration, Iterator and ListIterator?',
      a: 'Enumeration (Java 1.0) is legacy: forward only, read only, methods hasMoreElements and nextElement, used by Vector, Hashtable and some old APIs, and Vector\'s Enumeration is not fail-fast. Iterator (Java 1.2) is universal for Collections, forward only, can remove, and is fail-fast for the standard collections. ListIterator (Java 1.2) is List-only, bidirectional, index-aware, and can remove, set and add.',
      followUps: ['How do you convert an Enumeration to an Iterator?', 'Which of them can throw ConcurrentModificationException?'],
    },
    {
      q: 'Explain the cursor position of a ListIterator.',
      a: 'The cursor always sits between elements, never on one. For n elements there are n + 1 positions. next() returns the element after the cursor and advances; previous() returns the element before it and moves back. nextIndex() is the cursor position and previousIndex() is cursor - 1. That is why next() followed by previous() returns the same element.',
      followUps: ['What do nextIndex() and previousIndex() return at the end of the list?', 'What does set() replace if you just called previous()?'],
    },
    {
      q: 'When can set() and remove() be called on a ListIterator?',
      a: 'Only after a call to next() or previous(), and only if neither add() nor remove() has been called since then. They act on the element most recently returned. Violating this throws IllegalStateException. add() has no such restriction.',
      followUps: ['Can you call set() twice in a row?', 'What happens to the cursor after remove() following previous()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'In which directions can a ListIterator traverse a list?',
      options: ['Forward only', 'Both forward and backward', 'Backward only', 'In sorted order'],
      answer: 1,
      explanation: 'ListIterator adds hasPrevious() and previous() to Iterator\'s forward methods.',
      whyWrong: ['That describes Iterator.', '', 'It can also go forward.', 'It follows list order, not sorted order.'],
    },
    {
      difficulty: 'BASIC',
      question: 'How do you obtain a ListIterator?',
      options: ['new ListIterator<>(list)', 'set.listIterator()', 'Iterator.toListIterator()', 'list.listIterator() or list.listIterator(index)'],
      answer: 3,
      explanation: 'The List interface provides listIterator() and listIterator(int index).',
      whyWrong: ['ListIterator is an interface; you cannot instantiate it.', 'Sets have no listIterator().', 'No such method exists.', ''],
    },
    {
      difficulty: 'BASIC',
      question: 'Which collections provide a ListIterator?',
      options: ['Only List implementations', 'All Collections', 'Sets and Lists', 'Maps'],
      answer: 0,
      explanation: 'Only List has a positional order with indexes, so only List declares listIterator().',
      whyWrong: ['', 'Collection only declares iterator().', 'Sets have no indexes.', 'Maps are not even Collections.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
ListIterator<String> it = l.listIterator();
it.next();
it.next();
System.out.println(it.nextIndex() + " " + it.previousIndex());`,
      options: ['1 0', '2 2', '2 1', '3 2'],
      answer: 2,
      explanation: 'After two next() calls the cursor is at 2 (between B and C). nextIndex() = 2, previousIndex() = 1.',
      whyWrong: ['That would be after only one next().', 'previousIndex() is always nextIndex() - 1.', '', 'The cursor has not reached the end.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
ListIterator<String> it = l.listIterator(l.size());
while (it.hasPrevious()) System.out.print(it.previous());`,
      options: ['ABC', 'CBA', 'Nothing', 'NoSuchElementException'],
      answer: 1,
      explanation: 'listIterator(size) starts the cursor at the end, so previous() returns C, B, A.',
      whyWrong: ['previous() moves backward.', '', 'hasPrevious() is true at the end of a non-empty list.', 'hasPrevious() guards each call.'],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What happens?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
ListIterator<String> it = l.listIterator();
it.next();
it.add("X");
it.set("Y");`,
      options: ['The list becomes [A, Y, B, C]', 'The list becomes [Y, X, B, C]', 'ConcurrentModificationException', 'IllegalStateException'],
      answer: 3,
      explanation: 'set() is not allowed after add() until next() or previous() is called again.',
      whyWrong: ['set() cannot target the element added by add().', 'set() is rejected entirely after add().', 'The change was made through the iterator, so modCount is in sync.', ''],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
ListIterator<String> it = l.listIterator();
it.next();
it.add("X");
System.out.println(it.next() + " " + l);`,
      options: ['B [A, X, B, C]', 'X [A, X, B, C]', 'B [X, A, B, C]', 'X [A, B, C, X]'],
      answer: 0,
      explanation: 'add("X") inserts before the cursor (after A) and moves the cursor past X, so next() returns B.',
      whyWrong: ['', 'The added element is not returned by the following next().', 'The cursor was after A, so X goes after A.', 'add() inserts at the cursor, not at the end.'],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed?',
      code: `List<String> l = new ArrayList<>(List.of("A", "B", "C"));
ListIterator<String> it = l.listIterator();
it.next();
String b = it.next();
String p = it.previous();
System.out.println(b + " " + p);`,
      options: ['B A', 'B C', 'B B', 'A B'],
      answer: 2,
      explanation: 'next() moved the cursor past B; previous() moves back over the same element B.',
      whyWrong: ['previous() returns the element just before the cursor, which is B.', 'previous() goes backward, not forward.', '', 'b holds the second next(), which is B.'],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which of these can insert a new element into a List during iteration without ConcurrentModificationException?',
      options: ['Enumeration', 'Iterator', 'A for-each loop calling list.add()', 'ListIterator.add()'],
      answer: 3,
      explanation: 'Only ListIterator has add(); it updates its own state so iteration stays valid.',
      whyWrong: ['Enumeration is read-only.', 'Iterator has only remove().', 'Direct list.add() inside for-each triggers CME.', ''],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Which statement about Enumeration vs Iterator is correct?',
      options: ['Enumeration can remove elements; Iterator cannot', 'Enumeration works with every Collection via collection.enumeration()', 'Iterator adds remove() and has shorter method names; Enumeration is the legacy read-only cursor', 'They are identical; Enumeration is just an alias'],
      answer: 2,
      explanation: 'Iterator (Java 1.2) replaced Enumeration (Java 1.0), adding remove() and the names hasNext()/next().',
      whyWrong: ['It is the opposite: only Iterator can remove.', 'Collection has no enumeration() method (Collections.enumeration(c) is a utility adapter).', '', 'They are different interfaces with different methods.'],
    },
  ],
  keyDefinitions: [
    { term: 'ListIterator', meaning: 'Bidirectional, index-aware iterator for Lists that can also set and add elements.' },
    { term: 'Cursor position', meaning: 'A point between two elements (0 to size); next() reads to the right, previous() to the left.' },
    { term: 'nextIndex / previousIndex', meaning: 'Index of the element next() / previous() would return (cursor and cursor - 1).' },
    { term: 'set(e)', meaning: 'Replaces the element last returned by next() or previous().' },
    { term: 'add(e)', meaning: 'Inserts an element immediately before the cursor and moves the cursor past it.' },
  ],
  importantNotes: [
    'Only List provides listIterator(); start at the end with listIterator(list.size()).',
    'next() then previous() returns the same element.',
    'set()/remove() need a preceding next() or previous(), and no add()/remove() since then.',
    'add() inserts before the cursor; the following next() is not affected.',
    'Fail-fast like Iterator: modify only through the iterator while iterating.',
  ],
  quickRevision: [
    'ListIterator extends Iterator: + hasPrevious, previous, nextIndex, previousIndex, set, add.',
    'Cursor is between elements: n + 1 positions.',
    'Enumeration: legacy, read-only. Iterator: any Collection, forward, remove. ListIterator: List, both ways, remove/set/add.',
    'IllegalStateException for bad set/remove; NoSuchElementException past the ends.',
  ],
}
