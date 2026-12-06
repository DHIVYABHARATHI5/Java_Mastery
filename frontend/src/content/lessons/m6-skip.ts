import type { Lesson } from '../types'

export const skipOperation: Lesson = {
  slug: 'm6-skip',
  javaVersion: 'Java 8+',
  readMinutes: 16,
  kidExplanation:
    'You are reading a storybook, but you have already read the first 2 pages yesterday. So today you flip past pages 1 and 2 without reading them and start from page 3. skip(2) does the same thing with a stream: it quietly throws away the first 2 items and gives you everything after them.',
  simplerExplanation:
    'Imagine a queue at an ice-cream truck. The seller says: "The first 4 people already got free samples, so skip them; everyone after them gets a sample now." Those 4 people are passed over, and the rest are served in their normal order. Another example: when you watch a series again, you press "skip intro" to jump past the first 30 seconds. skip(n) is the "skip intro" button for streams: it jumps past the first n items.',
  definition:
    'skip(long n) is a stateful intermediate operation that returns a stream with the first n elements discarded, in encounter order. If the stream has n or fewer elements, the result is an empty stream (no exception). A negative n throws IllegalArgumentException. skip() is the opposite of limit(): limit keeps the first n, skip removes the first n.',
  why: [
    'To ignore a header or the first few rows of data, for example the column-name line of a CSV file.',
    'To build simple pagination over an in-memory list: skip(page * size).limit(size).',
    'To process "everything except the first n", for example all log lines after the first 100 already processed.',
    'It helps you understand how databases paginate (OFFSET and LIMIT), which is a common interview topic with Spring Data Pageable.',
  ],
  realWorld: {
    title: 'Page 2 of search results',
    text: 'A job portal shows 10 jobs per page. When you click "Page 3", the site skips the first 20 jobs (pages 1 and 2) and shows the next 10. In memory that is jobs.stream().skip(20).limit(10). A real site does this in the database with OFFSET 20 LIMIT 10 so it never loads the skipped rows.',
  },
  internal: [
    'skip(n) adds a stage with a counter that starts at n. Each element arriving while the counter is above 0 is dropped and the counter goes down. After that, every element is passed downstream.',
    'skip() is lazy like all intermediate operations: nothing is skipped until a terminal operation pulls elements.',
    'It is NOT short-circuiting: it must still read the skipped elements from the source to throw them away. On an infinite stream skip() never ends the stream; you still need limit() or a short-circuiting terminal operation.',
    'It is stateful because it remembers how many elements it has dropped. On an ordered parallel stream, skipping exactly the first n in encounter order needs coordination between threads, which can be expensive; unordered() relaxes this.',
    'skip(n) works the same way on IntStream, LongStream and DoubleStream.',
    'skip(0) returns the same elements; skip(n) with n >= size returns an empty stream.',
  ],
  syntax: {
    code: `Stream<T> skip(long n)

// drop the first element (e.g. a header)
lines.stream().skip(1)

// pagination: 0-based page number
int offset = page * size;
list.stream().skip(offset).limit(size)

// Java 9+: drop while a condition holds
nums.stream().dropWhile(n -> n < 5)`,
    note: 'n must be >= 0. skip then limit = pagination. Cast to long ((long) page * size) to avoid int overflow for very large pages.',
  },
  example: {
    title: 'Skipping a header, paging with skip + limit, and skip vs dropWhile',
    code: `import java.util.List;
import java.util.stream.Collectors;

public class SkipDemo {
    static List<String> page(List<String> all, int pageNo, int size) {
        return all.stream()
                .skip((long) pageNo * size)   // offset = page * size
                .limit(size)
                .collect(Collectors.toList());
    }

    public static void main(String[] args) {
        List<String> csv = List.of("id,name", "1,Asha", "2,Ravi", "3,Meena");
        csv.stream()
                .skip(1)                      // drop the header row
                .forEach(line -> System.out.println("Row: " + line));

        List<String> orders = List.of("O1", "O2", "O3", "O4", "O5", "O6", "O7");
        int size = 3;
        int totalPages = (orders.size() + size - 1) / size;
        for (int p = 0; p < totalPages; p++) {
            System.out.println("Page " + p + ": " + page(orders, p, size));
        }
        System.out.println("Page 5: " + page(orders, 5, size));

        System.out.println("skip(10) : " + List.of(1, 2, 3).stream()
                .skip(10).collect(Collectors.toList()));

        List<Integer> nums = List.of(1, 2, 3, 10, 4, 5);
        System.out.println("skip(2)      : " + nums.stream().skip(2).collect(Collectors.toList()));
        System.out.println("dropWhile(<5): " + nums.stream()
                .dropWhile(n -> n < 5).collect(Collectors.toList()));
        System.out.println("filter(>=5)  : " + nums.stream()
                .filter(n -> n >= 5).collect(Collectors.toList()));
    }
}`,
    output: `Row: 1,Asha
Row: 2,Ravi
Row: 3,Meena
Page 0: [O1, O2, O3]
Page 1: [O4, O5, O6]
Page 2: [O7]
Page 5: []
skip(10) : []
skip(2)      : [3, 10, 4, 5]
dropWhile(<5): [10, 4, 5]
filter(>=5)  : [10, 5]`,
    lineByLine: [
      { lines: '5-10', text: 'A reusable page() helper. pageNo is 0-based (like Spring Data). The offset is pageNo * size, cast to long so huge values cannot overflow int. skip(offset) drops earlier pages; limit(size) keeps one page.' },
      { lines: '13', text: 'Lines of a CSV file. The first line is a header, not data.' },
      { lines: '14-16', text: 'skip(1) drops the header, so only the 3 data rows are printed.' },
      { lines: '18-19', text: '7 orders, 3 per page.' },
      { lines: '20', text: 'Ceiling division: (7 + 3 - 1) / 3 = 3 pages. This is how total pages are computed for a page response.' },
      { lines: '21-23', text: 'Prints pages 0, 1 and 2. The last page is partial ([O7]) because limit(3) gets only one remaining element.' },
      { lines: '24', text: 'Page 5 would need offset 15, but there are only 7 orders. skip(15) gives an empty stream, so the page is [] with no exception.' },
      { lines: '26-27', text: 'skip(10) on 3 elements: an empty list, not an error.' },
      { lines: '29-30', text: 'skip(2) is count-based: drop exactly 2 elements, keep the rest: [3, 10, 4, 5].' },
      { lines: '31-32', text: 'dropWhile (Java 9) is condition-based: drop while n < 5 (1, 2, 3), stop dropping at 10, then keep EVERYTHING after it, even 4, which is < 5.' },
      { lines: '33-34', text: 'filter checks every element: only 10 and 5 pass. Compare the three results.' },
    ],
  },
  execution: [
    'csv.stream().skip(1).forEach(...): forEach pulls "id,name"; skip\'s counter is 1, so it is dropped and the counter becomes 0. "1,Asha", "2,Ravi", "3,Meena" pass and are printed.',
    'totalPages = (7 + 2) / 3 = 3 (integer division).',
    'page(orders, 0, 3): skip(0) drops nothing, limit(3) keeps O1, O2, O3 and short-circuits.',
    'page(orders, 1, 3): skip(3) drops O1 to O3; limit keeps O4 to O6.',
    'page(orders, 2, 3): skip(6) drops six; only O7 is left; limit(3) passes it, then the source is empty.',
    'page(orders, 5, 3): skip(15) drops all 7 elements; the stream is empty, so collect returns [].',
    'skip(2) on [1, 2, 3, 10, 4, 5] gives [3, 10, 4, 5].',
    'dropWhile(n < 5): 1, 2, 3 are dropped; 10 fails the condition so dropping stops for good; 10, 4, 5 are kept.',
    'filter(n >= 5) tests each element independently: [10, 5].',
  ],
  animation: 'stream',
  diagram: {
    title: 'skip + limit = one page',
    ascii: `  SOURCE                       INTERMEDIATE                    TERMINAL
  O1 O2 O3 O4 O5 O6 O7 ──▶ skip(3) ──▶ limit(3) ──▶ collect(toList())

  index:   0   1   2 │ 3   4   5 │ 6
           O1  O2  O3│ O4  O5  O6│ O7
           └ skipped ┘ └ page 1 ┘ (not pulled)

  page p, size s  →  skip(p * s).limit(s)
  page 1, size 3  →  skip(3).limit(3)    →  [O4, O5, O6]
  same idea in SQL:  ... ORDER BY id LIMIT 3 OFFSET 3`,
  },
  mistakes: [
    {
      mistake: 'Using 1-based page numbers with the 0-based formula: page 1 → skip(1 * 10), which actually skips the first page.',
      fix: 'Decide one convention. With 0-based pages (Spring Data Pageable), offset = page * size. With 1-based pages from the UI, offset = (page - 1) * size.',
    },
    {
      mistake: 'Paginating a database table in Java: repository.findAll().stream().skip(offset).limit(size).',
      fix: 'This loads every row on every request. Use Spring Data Pageable (findAll(PageRequest.of(page, size))) so the database applies LIMIT/OFFSET.',
    },
    {
      mistake: 'Calling limit() before skip() for pagination: stream.limit(size).skip(offset).',
      fix: 'That takes the first page and then skips into it, usually returning empty or partial results. Always skip first, then limit.',
    },
    {
      mistake: 'Expecting skip() to stop an infinite stream: Stream.iterate(1, n -> n + 1).skip(5).collect(toList()).',
      fix: 'skip() is not short-circuiting; the stream is still infinite. Add limit() after skip().',
    },
    {
      mistake: 'Paginating an unsorted collection (for example a HashSet) and expecting stable pages.',
      fix: 'Pages only make sense with a fixed order. Sort first (sorted(...)) or use an ordered source like a List; in SQL, always add ORDER BY.',
    },
  ],
  realTimeUsage: [
    'Spring Data JPA: Page<Order> page = orderRepository.findAll(PageRequest.of(2, 20, Sort.by("createdAt").descending())). Pages are 0-based, and Hibernate generates SQL with a limit and an offset of page * size = 40. The concept is the same as skip(40).limit(20), but done by the database.',
    'Reading files with Files.lines(path).skip(1) to drop the header row of a CSV before mapping lines to DTOs in a batch import job.',
    'In-memory pagination of small, cached lists (e.g. a list of countries or configuration items held in a Spring @Cacheable bean) with skip(page * size).limit(size).',
    'Spring Batch or custom jobs that resume processing: lines.skip(alreadyProcessedCount) to continue after the last committed record (for files; databases use keys or offsets in SQL).',
    'Large tables often use keyset pagination (WHERE id > :lastId ORDER BY id LIMIT :size) instead of OFFSET, because a big OFFSET makes the database read and throw away many rows, just like skip() does.',
  ],
  interview: [
    {
      q: 'How do you implement pagination using streams? What is the formula?',
      a: 'With a 0-based page number: list.stream().skip((long) page * size).limit(size).collect(toList()). skip removes all earlier pages and limit keeps one page. Total pages = (totalElements + size - 1) / size. A page number beyond the end returns an empty list, not an exception. This is fine for data already in memory; for database data use Spring Data Pageable so the database applies LIMIT/OFFSET.',
      followUps: [
        'What changes if the UI sends 1-based page numbers?',
        'Why must the data be sorted for pagination to make sense?',
        'Why cast page * size to long?',
      ],
    },
    {
      q: 'What is the difference between skip() and dropWhile()?',
      a: 'skip(n) is count-based: it always drops exactly the first n elements (or all of them if there are fewer). dropWhile(predicate), added in Java 9, is condition-based: it drops elements from the start while the predicate is true, and once one element fails, it keeps that element and every element after it, without checking the predicate again. filter() is different again: it checks every element.',
      followUps: ['What does dropWhile return if the first element already fails the predicate?', 'How do takeWhile and dropWhile relate?'],
    },
    {
      q: 'How does Spring Data Pageable compare to skip/limit on a stream?',
      a: 'They express the same idea: PageRequest.of(page, size) means offset = page * size and limit = size, with 0-based pages. The difference is where the work happens. Pageable is translated into SQL (LIMIT/OFFSET or the database equivalent), and a Page result also carries the total element count (via an extra count query) and the total pages. skip/limit on a stream runs in Java after all data is already loaded, so it is only suitable for small in-memory collections.',
      followUps: ['What is the difference between Page and Slice?', 'Why can large OFFSET values be slow, and what is keyset pagination?'],
    },
    {
      q: 'Is skip() a short-circuiting operation? What happens with skip() on an infinite stream?',
      a: 'No. skip() still has to pull and discard the first n elements, and after that it passes everything, so it never ends a stream by itself. On an infinite stream, skip(n) followed by a terminal operation like collect() or forEach() never finishes. You need limit() afterwards or a short-circuiting terminal operation such as findFirst() or anyMatch().',
      followUps: ['Which operations ARE short-circuiting?', 'Is skip() stateful or stateless?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC',
      question: 'What is the result of Stream.of("a", "b", "c", "d").skip(2) collected into a list?',
      options: ['[a, b]', '[c, d]', '[b, c, d]', '[a, b, c, d]'],
      answer: 1,
      explanation: 'skip(2) discards the first 2 elements ("a", "b") and keeps the rest.',
      whyWrong: [
        'That is limit(2): it keeps the first two.',
        '',
        'That would be skip(1).',
        'skip(2) removes two elements.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'What happens if you call skip(10) on a stream with 3 elements?',
      options: [
        'IllegalArgumentException',
        'IndexOutOfBoundsException',
        'You get an empty stream',
        'You get all 3 elements',
      ],
      answer: 2,
      explanation: 'Skipping more elements than exist simply leaves nothing. Only a negative argument throws.',
      whyWrong: [
        'Only a negative n throws IllegalArgumentException.',
        'Streams do not use indexes, so there is no index exception.',
        '',
        'All 3 elements are skipped.',
      ],
    },
    {
      difficulty: 'BASIC',
      question: 'Which pair best describes skip()?',
      options: [
        'Terminal, short-circuiting',
        'Intermediate, stateless',
        'Terminal, returns void',
        'Intermediate, stateful',
      ],
      answer: 3,
      explanation: 'skip() returns a Stream (intermediate) and keeps a counter of how many elements it has dropped (stateful).',
      whyWrong: [
        'It is not terminal and does not short-circuit.',
        'It must remember how many elements it has dropped.',
        'It returns a Stream, not void.',
        '',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'Using 0-based pages of size 10, how many elements must be skipped to show page 2?',
      options: ['20', '10', '2', '30'],
      answer: 0,
      explanation: 'offset = page * size = 2 * 10 = 20. Pages 0 and 1 (elements 0 to 19) are skipped.',
      whyWrong: [
        '',
        'That would show page 1 in 0-based numbering.',
        'skip counts elements, not pages.',
        'That would show page 3.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.of(1, 2, 3, 4, 5, 6)
          .skip(2)
          .limit(2)
          .collect(Collectors.toList()));`,
      options: ['[1, 2]', '[3, 4, 5, 6]', '[3, 4]', '[5, 6]'],
      answer: 2,
      explanation: 'skip(2) drops 1 and 2; limit(2) keeps the next two: 3 and 4.',
      whyWrong: [
        'These are the skipped elements.',
        'limit(2) keeps only two of them.',
        '',
        'Only 2 elements are skipped, not 4.',
      ],
    },
    {
      difficulty: 'INTERMEDIATE',
      question: 'What is printed?',
      code: `System.out.println(
    Stream.of(1, 2, 3, 4, 5, 6)
          .limit(2)
          .skip(1)
          .collect(Collectors.toList()));`,
      options: ['[2]', '[2, 3]', '[]', '[1]'],
      answer: 0,
      explanation: 'limit(2) leaves [1, 2]; skip(1) drops 1, so [2] remains. Order of operations matters.',
      whyWrong: [
        '',
        'Only 1 and 2 survive limit(2), so 3 never arrives.',
        'One element is left after skipping one of two.',
        'skip(1) drops 1, not 2.',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What is printed? (Java 9+)',
      code: `System.out.println(
    Stream.of(1, 3, 5, 2, 7)
          .dropWhile(n -> n % 2 == 1)
          .collect(Collectors.toList()));`,
      options: ['[2]', '[1, 3, 5]', '[7]', '[2, 7]'],
      answer: 3,
      explanation: 'dropWhile drops 1, 3, 5 (odd). At 2 the predicate fails, so 2 and everything after it (including the odd 7) are kept.',
      whyWrong: [
        'After dropping stops, all remaining elements are kept, including 7.',
        'Those are the dropped elements (that would be takeWhile).',
        'dropWhile does not filter: 2 stops the dropping and is kept.',
        '',
      ],
    },
    {
      difficulty: 'ADVANCED',
      question: 'What happens with Stream.of(1, 2, 3).skip(-1)?',
      options: [
        'Returns [1, 2, 3]',
        'Throws IllegalArgumentException when skip() is called',
        'Returns [3]',
        'Returns an empty stream',
      ],
      answer: 1,
      explanation: 'A negative skip count is invalid and is rejected immediately, before any terminal operation.',
      whyWrong: [
        'Negative values are not treated as 0.',
        '',
        'skip never counts from the end.',
        'It throws instead of returning an empty stream.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'Why is repository.findAll().stream().skip(page * size).limit(size) a poor pagination approach in Spring Boot?',
      options: [
        'skip() does not compile on lists from repositories',
        'It returns pages in random order',
        'It loads every row from the database on each request; Pageable pushes LIMIT/OFFSET into SQL instead',
        'Streams cannot be used inside @Service classes',
      ],
      answer: 2,
      explanation: 'The stream runs after the whole table is in memory. PageRequest.of(page, size) lets the database return only one page.',
      whyWrong: [
        'It compiles; findAll() returns a List, which has stream().',
        'The order is whatever findAll returns; the real problem is loading everything.',
        '',
        'Streams work anywhere in Java code.',
      ],
    },
    {
      difficulty: 'INTERVIEW',
      question: 'PageRequest.of(3, 20) in Spring Data JPA corresponds to which skip/limit?',
      options: ['skip(60).limit(20)', 'skip(3).limit(20)', 'skip(40).limit(20)', 'skip(80).limit(20)'],
      answer: 0,
      explanation: 'Spring Data pages are 0-based: offset = page * size = 3 * 20 = 60.',
      whyWrong: [
        '',
        'The page number is multiplied by the size.',
        'That treats the page as 1-based ((3 - 1) * 20).',
        'That would be page 4.',
      ],
    },
  ],
  keyDefinitions: [
    { term: 'skip(n)', meaning: 'Stateful intermediate operation that discards the first n elements.' },
    { term: 'Offset', meaning: 'How many elements to skip before a page starts: page * size (0-based).' },
    { term: 'Pagination', meaning: 'Splitting results into fixed-size pages; skip(offset).limit(size) in memory, LIMIT/OFFSET in SQL.' },
    { term: 'dropWhile (Java 9)', meaning: 'Drops elements while a predicate is true, then keeps the first failing element and all after it.' },
    { term: 'Pageable', meaning: 'Spring Data interface (e.g. PageRequest.of(page, size, sort)) describing a page request, translated to SQL.' },
  ],
  importantNotes: [
    'skip(n) with n >= size → empty stream, no exception. Negative n → IllegalArgumentException.',
    'skip is not short-circuiting; on an infinite stream add limit().',
    'Pagination order: skip first, then limit. offset = page * size (0-based).',
    'Sort before paginating so pages are stable.',
    'For database data use Spring Data Pageable, not findAll().stream().skip().limit().',
  ],
  quickRevision: [
    'stream.skip(n) → everything after the first n elements.',
    'Files.lines(p).skip(1) → drop a CSV header.',
    'page(p, s) = skip(p * s).limit(s); totalPages = (total + s - 1) / s.',
    'skip = count-based; dropWhile (9) = condition-based; filter = checks every element.',
    'PageRequest.of(3, 20) ≈ skip(60).limit(20), done in SQL.',
  ],
}
